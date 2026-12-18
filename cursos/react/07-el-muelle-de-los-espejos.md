# RAMA R07 · El Muelle de los Espejos: hacia React Native

```meta
tipo: tronco
posicion: 7
```

## R07-N01 · El otro lado del espejo: View y Text

```meta
tipo: tema
padre: R06-N08
precio: 10
criatura: goblin
temas: react.native
usa: react.componentes, react.props
```

### Crónica

Vex baja de la Torre del Vidriero con la capa de neón flotando detrás. El camino termina en el **Muelle de los Espejos**, un muelle de vidrio al borde de la nube de Prismalia. Sobre el agua hay espejos parados, rectangulares, con las esquinas redondeadas: la misma forma del hueco de su pecho.

Los espejos no reflejan. **Muestran**: mapas, mensajes, juegos, como pantallas chiquitas. Y abajo, muy lejos, se ven las islas del Archipiélago.

—Cada uno de esos espejos es un **celular** de las islas —dice Jexa—. Allá no arman carteles: arman espejos de bolsillo. Si querés llegar a los planos, tenés que aprender a hablarles.

### Objetivos

- Saber qué es **React Native**: React para hacer apps de celular.
- Escribir una pieza con `View` y `Text`, importadas de `'react-native'`.
- Respetar la regla de oro: **todo texto va en un `Text`**.
- Saber dónde corre la app con `Platform`, y marcar un título para los lectores de pantalla.

### Antes de empezar

- Todo el tronco de React (R00 a R06). Lo que sabés **viaja**: piezas, props, estado, efectos, contexto, el Núcleo de Zustand.

### Explicación

#### React y React Native
**React** es la forma de armar la pantalla con piezas. **React Native** es React para **celulares**: las mismas piezas, el mismo estado, los mismos hooks, pero la pantalla no es una página web: son las piezas **de verdad** del celular (Android o iPhone).

| En Prismalia (la web) | En el Muelle (el celular) |
|---|---|
| `<div>` | `<View>` |
| `<p>`, `<h1>`, `<span>` | `<Text>` |
| `<button onClick>` | `<Pressable onPress>` (R07-N02) |
| `<input onChange>` | `<TextInput onChangeText>` (R07-N02) |
| CSS y `className` | `StyleSheet` (R07-N03) |
| `map` en un `<ul>` | `FlatList` (R07-N04) |
| React Router | una **pila** de pantallas (R07-N04) |

#### El espejo de la caja
Un celular de verdad no se puede meter en la página. Pero hay un **espejo**: *react-native-web*, que dibuja las piezas de React Native con la web. Es lo que usa Expo cuando abrís la app en el navegador. Por eso, cuando el código importa `'react-native'`, la caja muestra un **celular de mentira**. Al final de esta rama (R07-N05) vas a ver cómo llevarla a tu celular de verdad.

#### La regla de oro
```tsx
<View>
  Hola              ✗ texto suelto: en el celular, la app se cae
  <Text>Hola</Text> ✓
</View>
```

#### `nativeID`
En React Native no hay `id`: las piezas tienen `nativeID` (y `testID`, para las pruebas). En la caja, `#titulo` encuentra la pieza con `nativeID="titulo"`.

### Código de ejemplo

```tsx
import type { ReactNode } from 'react';
import { View, Text, Platform } from 'react-native';

function Cartel({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={{ padding: 12, borderWidth: 1, borderColor: '#22d3ee', borderRadius: 8 }}>
      <Text accessibilityRole="header" style={{ fontWeight: 'bold', fontSize: 18 }}>{titulo}</Text>
      {children}
    </View>
  );
}

export default function Muelle() {
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text accessibilityRole="header" style={{ fontSize: 24 }}>Muelle de los Espejos</Text>
      <Text>
        Bienvenida, <Text style={{ fontWeight: 'bold' }}>Vex</Text>
      </Text>
      <Cartel titulo="Mareas">
        <Text>La marea sube a las 18</Text>
      </Cartel>
      <Text>Corre en: {Platform.OS}</Text>
    </View>
  );
}
```

### ¿Para qué sirve?

Con lo que sabés de React, ya casi sabés hacer apps de celular. Muchas apps conocidas están hechas con React Native, y una sola app sirve para Android y para iPhone.

### Errores habituales

**Goblin: `<div>` en React Native.** En el espejo se ve, pero en un celular no existe: usá `View`.

**Texto suelto en un `View`.** Siempre adentro de un `Text`.

**Olvidarse de importar.** `View` y `Text` vienen de `'react-native'`.

### Referencias

- [Conceptos básicos de React Native](https://reactnative.dev/docs/intro-react) (en inglés).
- [Expo](https://docs.expo.dev/) (en inglés): la forma más fácil de empezar.

### Micro-misión R07-N01-P1 · Una pieza del otro lado

```meta
lugar: El Muelle de los Espejos
personajes: Vex, Gheco, Zus
criatura: goblin
carta: View y Text | <div> pasa a ser <View> · todo texto va en <Text> · se importan de 'react-native'
recompensa: xp 10, oro 10
```

#### Escena
Vex baja al Muelle de los Espejos. Los espejos parados sobre el agua no reflejan: **muestran** cosas, como pantallas. Vex le pasa una de sus piezas a un espejo… y el espejo la devuelve en blanco. —Ahí adentro no hay `div` —zumba Zus—. Hablan otro idioma.

#### Gheco sugiere
**React Native** es React para armar aplicaciones de celular: las mismas piezas, el mismo estado y los mismos hooks. Pero en un celular no hay HTML: no hay `<div>` ni `<h1>` ni `<p>`. React Native trae sus propias piezas, que se **importan** de `'react-native'`:

- `View` es una caja (como un `div`);
- `Text` es un texto (como un `p` o un `h1`).

```tsx
import { View, Text } from 'react-native';

<View>
  <Text>Hola</Text>
</View>
```

En vez de `id`, las piezas de React Native tienen `nativeID` (y en la caja sirve igual para encontrarlas).

#### Desafío
Pasá la pieza al idioma de los espejos.

#### Pasos
1. Importá `View` y `Text` de `'react-native'`.
2. Cambiá el `div` por un `View` con `nativeID="pantalla"`.
3. Cambiá el `h1` por un `Text` con `nativeID="titulo"`.
4. Tocá **Ejecutar**: la pieza aparece en el celular.

#### Estado
```
#titulo
```

#### Código inicial
```tsx
export default function Muelle() {
  return (
    <div id="pantalla">
      <h1>Muelle de los Espejos</h1>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
#titulo: Muelle de los Espejos
```

#### Solución
```tsx
import { View, Text } from 'react-native';

export default function Muelle() {
  return (
    <View nativeID="pantalla">
      <Text nativeID="titulo">Muelle de los Espejos</Text>
    </View>
  );
}
```

#### Al superarla
El espejo se enciende con un marco de celular, y adentro, el cartel de Vex: *Muelle de los Espejos*. Zus da una vuelta. —Es la misma pieza —dice—. Cambiaron las palabras, nada más.

#### Imagen
- el Muelle de los Espejos (un muelle de vidrio al borde de la nube de Prismalia, con espejos rectangulares de esquinas redondeadas parados sobre el agua; abajo, a lo lejos, islas); uno de los espejos muestra una pantalla de celular con un cartel.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) da una vuelta; un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N01-P2 · El texto suelto

```meta
lugar: El Muelle de los Espejos
personajes: Vex, Gheco, Zus
carta: Todo texto, en Text | un texto suelto en un View es un error · en el celular, la app se cae · envolvelo en <Text>
recompensa: xp 10, oro 10
```

#### Escena
Vex le suma un saludo a la pieza, escrito suelto adentro del `View`. El espejo tiembla y se pone todo rojo.

#### Gheco sugiere
En React Native, **todo texto va adentro de un `Text`**. Un texto suelto en un `View` es un error: la app **se cae**, en el espejo y en un celular de verdad, y aparece la pantalla roja con `Text strings must be rendered within a <Text> component` («los textos se tienen que dibujar adentro de un `<Text>`»). Envolvelo:

```tsx
<Text nativeID="saludo">Bienvenida, Vex</Text>
```

#### Desafío
Envolvé el saludo en un `Text`.

#### Pasos
1. Tocá **Ejecutar** y leé el aviso de la salida.
2. Envolvé `Bienvenida, Vex` en un `Text` con `nativeID="saludo"`.
3. Tocá **Ejecutar**: el aviso desaparece.

#### Estado
```
#saludo
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function Muelle() {
  return (
    <View nativeID="pantalla">
      <Text nativeID="titulo">Muelle de los Espejos</Text>
      Bienvenida, Vex
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#saludo: Bienvenida, Vex
```

#### Solución
```tsx
import { View, Text } from 'react-native';

export default function Muelle() {
  return (
    <View nativeID="pantalla">
      <Text nativeID="titulo">Muelle de los Espejos</Text>
      <Text nativeID="saludo">Bienvenida, Vex</Text>
    </View>
  );
}
```

#### Al superarla
El espejo se calma y muestra el saludo. Gheco anota en su libreta, con letra grande: *texto suelto: NO*.

#### Imagen
- Un espejo del Muelle que deja de temblar y muestra un saludo.
- Gheco anota en su libreta; Zus (dron redondo de vidrio y latón, un ojo ámbar).
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian).

### Micro-misión R07-N01-P3 · Un nombre en negrita

```meta
lugar: El Muelle de los Espejos
personajes: Vex, Gheco, Zus
criatura: ogre
carta: Text adentro de Text | para resaltar una parte · el de adentro hereda del de afuera · style={{ fontWeight: 'bold' }}
recompensa: xp 15, monedas 3
```

#### Escena
Zus quiere que el nombre de Vex se vea en **negrita**. En la web habría un `<strong>`. Acá no existe.

#### Gheco sugiere
Para resaltar una parte de un texto, se pone un `Text` **adentro** de otro: es el único lugar donde un texto va dentro de un texto, y el de adentro **hereda** el estilo del de afuera y le suma el suyo.

Los estilos se escriben como un **objeto** en `style`, con los nombres en camelCase (como en los estilos en línea de React, R02-N10). Las dobles llaves son una para el JavaScript y otra para el objeto:

```tsx
<Text>
  Bienvenida, <Text nativeID="nombre" style={{ fontWeight: 'bold' }}>Vex</Text>
</Text>
```

#### Desafío
Poné el nombre en negrita.

#### Pasos
1. Dejá `Bienvenida, ` en el `Text` de afuera.
2. Envolvé `Vex` en un `Text` con `nativeID="nombre"` y el estilo de arriba.
3. Tocá **Ejecutar**.

#### Estado
```
#saludo
estilo #nombre { font-weight }
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function Muelle() {
  return (
    <View nativeID="pantalla">
      <Text nativeID="saludo">Bienvenida, Vex</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#saludo: Bienvenida, Vex
estilo #nombre { font-weight }: 700
```

#### Solución
```tsx
import { View, Text } from 'react-native';

export default function Muelle() {
  return (
    <View nativeID="pantalla">
      <Text nativeID="saludo">
        Bienvenida, <Text nativeID="nombre" style={{ fontWeight: 'bold' }}>Vex</Text>
      </Text>
    </View>
  );
}
```

#### Al superarla
*Bienvenida, **Vex***. Zus aprueba con un parpadeo del ojo ámbar.

#### Imagen
- Un espejo con un saludo y el nombre *Vex* en negrita; un ogro de estática con un `<strong>` que no sirve.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) parpadea.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N01-P4 · ¿Dónde estoy?

```meta
lugar: El Muelle de los Espejos
personajes: Vex, Gheco, Zus
carta: Platform | Platform.OS: 'android', 'ios' o 'web' · Platform.select elige según dónde corre · el espejo hace de Android
recompensa: xp 15, monedas 3
```

#### Escena
Vex se pregunta dónde corre su pieza: ¿en un celular de las islas o en el espejo?

#### Gheco sugiere
La misma app de React Native corre en **Android**, en **iPhone** y en la **web**. `Platform.OS` dice dónde: `'android'`, `'ios'` o `'web'`. El espejo de la caja hace de celular **Android** (por dentro dibuja con la web, con *react-native-web*), así que acá dice `'android'`; en un iPhone diría `'ios'`.

`Platform.select` elige un valor según dónde corre; `default` es para todo lo demás:

```tsx
const donde = Platform.select({
  android: 'Estás en un Android',
  ios: 'Estás en un iPhone',
  default: 'Estás en la web',
});
```

#### Desafío
Mostrá dónde corre la pieza.

#### Pasos
1. Cambiá `'???'` por el `Platform.select` de arriba.
2. Tocá **Ejecutar**.

#### Estado
```
#sistema
#donde
```

#### Código inicial
```tsx
import { View, Text, Platform } from 'react-native';

export default function Muelle() {
  const donde = '???';   // acá: Platform.select

  return (
    <View nativeID="pantalla">
      <Text nativeID="sistema">Platform.OS: {Platform.OS}</Text>
      <Text nativeID="donde">{donde}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#sistema: Platform.OS: android
#donde: Estás en un Android
```

#### Solución
```tsx
import { View, Text, Platform } from 'react-native';

export default function Muelle() {
  const donde = Platform.select({
    android: 'Estás en un Android',
    ios: 'Estás en un iPhone',
    default: 'Estás en la web',
  });

  return (
    <View nativeID="pantalla">
      <Text nativeID="sistema">Platform.OS: {Platform.OS}</Text>
      <Text nativeID="donde">{donde}</Text>
    </View>
  );
}
```

#### Al superarla
El espejo contesta: *Estás en un Android*. —Entonces el espejo hace de celular —dice Vex—. En un iPhone, la misma pieza diría *iPhone*.

#### Imagen
- Un espejo con dos líneas de texto; en el reflejo del agua, la misma pantalla en un celular.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) piensa; Zus (dron redondo de vidrio y latón, un ojo ámbar); Gheco.

### Micro-misión R07-N01-P5 · Un título que se nombra

```meta
lugar: El Muelle de los Espejos
personajes: Vex, Gheco, Amancio
carta: accessibilityRole | sin h1, el título se marca · accessibilityRole="header" · en el celular lo leen TalkBack y VoiceOver
recompensa: xp 15, monedas 4
```

#### Escena
Amancio llegó al Muelle con su perro de cristal. Su lector recorre el espejo y dice dos textos iguales: no sabe cuál es el título.

#### Gheco sugiere
Sin `<h1>`, el título hay que **marcarlo**. Las piezas de React Native tienen props de accesibilidad: `accessibilityRole` dice qué es cada cosa. Para un título, `"header"`:

```tsx
<Text nativeID="titulo" accessibilityRole="header">Muelle de los Espejos</Text>
```

En el celular lo leen los lectores de pantalla del sistema (**TalkBack** en Android, **VoiceOver** en iPhone); en el espejo, el de la web.

#### Desafío
Marcá el título.

#### Pasos
1. Agregá `accessibilityRole="header"` al `Text` del título.
2. Tocá **Ejecutar**.

#### Estado
```
#titulo @role
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function Muelle() {
  return (
    <View nativeID="pantalla">
      <Text nativeID="titulo">Muelle de los Espejos</Text>
      <Text nativeID="saludo">Bienvenida, Vex</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#titulo @role: heading
```

#### Solución
```tsx
import { View, Text } from 'react-native';

export default function Muelle() {
  return (
    <View nativeID="pantalla">
      <Text nativeID="titulo" accessibilityRole="header">Muelle de los Espejos</Text>
      <Text nativeID="saludo">Bienvenida, Vex</Text>
    </View>
  );
}
```

#### Al superarla
El lector de Amancio dice *Muelle de los Espejos, encabezado*. Amancio sonríe: —Del otro lado del espejo también me ven.

#### Imagen
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) frente a un espejo del Muelle; su perro guía de cristal mira el reflejo.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N01-P6 · Lo que viaja igual

```meta
lugar: El Muelle de los Espejos
personajes: Vex, Gheco, Zus, Jexa
carta: Lo que no cambia | piezas, props y children · igual que en Prismalia · cambian las piezas de base, no la forma de pensar
recompensa: xp 20, oro 15
```

#### Escena
Zus quiere un cartel con las mareas del Muelle. Vex se da cuenta de que ya sabe hacerlo: es una pieza con props y `children`, como en Prismalia.

#### Gheco sugiere
Las **piezas propias**, las **props** y los **children** funcionan **igual** que en React (R02-N03 y R02-N04). Lo único que cambia son las piezas de base: `View` y `Text` en vez de `div` y `p`. `Cartel` devuelve un `View` con un `Text` para el título y, debajo, lo que recibe en `children`:

```tsx
<View nativeID="cartel">
  <Text nativeID="cartel-titulo" accessibilityRole="header">{titulo}</Text>
  {children}
</View>
```

#### Desafío
Escribí la pieza `Cartel`.

#### Pasos
1. Cambiá el `return null;` de `Cartel` por el `View` de arriba.
2. Tocá **Ejecutar**.

#### Estado
```
#cartel-titulo
#marea
```

#### Código inicial
```tsx
import type { ReactNode } from 'react';
import { View, Text } from 'react-native';

function Cartel({ titulo, children }: { titulo: string; children: ReactNode }) {
  // acá: un View con un Text para el título y los children debajo
  return null;
}

export default function Muelle() {
  return (
    <View nativeID="pantalla">
      <Cartel titulo="Mareas">
        <Text nativeID="marea">La marea sube a las 18</Text>
      </Cartel>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#cartel-titulo: Mareas
#marea: La marea sube a las 18
```

#### Solución
```tsx
import type { ReactNode } from 'react';
import { View, Text } from 'react-native';

function Cartel({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View nativeID="cartel">
      <Text nativeID="cartel-titulo" accessibilityRole="header">{titulo}</Text>
      {children}
    </View>
  );
}

export default function Muelle() {
  return (
    <View nativeID="pantalla">
      <Cartel titulo="Mareas">
        <Text nativeID="marea">La marea sube a las 18</Text>
      </Cartel>
    </View>
  );
}
```

#### Al superarla
El cartel de las mareas aparece en el espejo. Jexa baja desde la nube, despacio. —¿Ves? Lo que aprendiste no se queda en Prismalia —dice—. Las piezas viajan. Del otro lado, solo cambian los nombres de las cosas.

#### Imagen
- Un espejo del Muelle con un cartel de mareas; Jexa (medusa gigante de luz violeta con borde cian) baja desde la nube hasta el muelle.
- Zus (dron redondo de vidrio y latón, un ojo ámbar).
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## R07-N02 · Tocar y escribir: Pressable y TextInput

```meta
tipo: tema
padre: R07-N01
precio: 10
criatura: goblin
temas: react.native
usa: react.estado, react.eventos, react.formularios, react.accesibilidad
```

### Crónica

En el Muelle hay una **boletería**: ahí se compran los pasajes para bajar a las islas. La máquina es un espejo, y Zus quiere hacerla andar. Pero en los espejos no se hace clic, y no hay `<input>`.

### Objetivos

- Tocar con `Pressable` y `onPress`.
- Apagar un botón con `disabled` y nombrarlo con `accessibilityLabel`.
- Escribir con `TextInput` y `onChangeText`.
- Pedir el teclado de números y pasar el texto a número.

### Antes de empezar

- R07-N01, y en React: estado (R02-N05), eventos (R02-N06) y formularios (R02-N09).

### Explicación

#### Tocar
```tsx
<Pressable accessibilityRole="button" accessibilityLabel="Sumar un pasaje" onPress={() => setPasajes(pasajes + 1)}>
  <Text>＋</Text>
</Pressable>
```
- `Pressable` es **lo que se toca**; adentro va lo que se ve (un `Text`, un dibujo).
- `onPress` en vez de `onClick`.
- `accessibilityRole="button"` dice que es un botón, y `accessibilityLabel`, cómo se llama.
- Hay también un `Button` ya armado (`<Button title="Enviar" onPress={…} />`), pero se ve distinto en cada celular y casi no se puede cambiar: por eso casi todos usan `Pressable`.

#### Escribir
```tsx
<TextInput value={nombre} onChangeText={setNombre} placeholder="Tu nombre" keyboardType="default" />
```
| Web | React Native |
|---|---|
| `onChange={(e) => setNombre(e.target.value)}` | `onChangeText={setNombre}` |
| `type="number"` | `keyboardType="number-pad"` (lo escrito sigue siendo texto) |
| enviar el formulario | `onSubmitEditing`, el botón «enviar» del teclado |

En un celular no hay `<form>`: cada campo se guarda en el estado y se envía con un botón.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';

export default function Boleteria() {
  const [nombre, setNombre] = useState('');
  const [pasajes, setPasajes] = useState(1);

  return (
    <View style={{ padding: 16, gap: 8 }}>
      <Text accessibilityRole="header" style={{ fontSize: 22 }}>Boletería del Muelle</Text>
      <TextInput accessibilityLabel="Nombre del pasajero" value={nombre} onChangeText={setNombre} placeholder="Tu nombre" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Sacar un pasaje" disabled={pasajes === 1} onPress={() => setPasajes(pasajes - 1)}>
          <Text>－</Text>
        </Pressable>
        <Text>{pasajes}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Sumar un pasaje" onPress={() => setPasajes(pasajes + 1)}>
          <Text>＋</Text>
        </Pressable>
      </View>
      <Text>{pasajes} pasaje(s) a nombre de {nombre || '…'}</Text>
    </View>
  );
}
```

### ¿Para qué sirve?

Casi toda app es eso: cosas que se tocan y campos que se llenan. Con `Pressable` y `TextInput` ya se arma un formulario de celular, con el mismo estado que en la web.

### Errores habituales

**Goblin: `onClick`.** En React Native es `onPress`, y TypeScript lo avisa.

**`e.target.value`.** `onChangeText` ya da el texto.

**Sumar un texto.** `'4' * 3` da 12 por casualidad, pero `'4' + 3` da `'43'`: pasalo a número con `Number`.

**Botones sin nombre.** Un ＋ no dice nada al lector: `accessibilityLabel`.

### Referencias

- [Pressable](https://reactnative.dev/docs/pressable) y [TextInput](https://reactnative.dev/docs/textinput) (en inglés).

### Micro-misión R07-N02-P1 · Tocar, no hacer clic

```meta
lugar: El Muelle de los Espejos, la boletería
personajes: Vex, Gheco, Zus
criatura: goblin
carta: Pressable | <button> pasa a ser <Pressable> · onClick pasa a ser onPress · en un celular se toca
recompensa: xp 10, oro 10
```

#### Escena
En la boletería del Muelle venden pasajes a las islas. Zus armó la máquina de pasajes, pero el espejo no la deja ni ejecutar: dice que `onClick` no existe.

#### Gheco sugiere
En un celular no se hace **clic**: se **toca**. Lo que se puede tocar es un `Pressable` (de `'react-native'`), y el aviso se llama `onPress`:

```tsx
<Pressable onPress={() => setPasajes(pasajes + 1)}>
  <Text>＋</Text>
</Pressable>
```

`onClick` no existe en React Native, y TypeScript lo dice antes de ejecutar. El estado (`useState`) es **el mismo** de siempre. (En el código, `testID` es un nombre para encontrar la pieza en las pruebas, como un `id`.)

#### Desafío
Hacé que los botones respondan al tocarlos.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá los dos `onClick` por `onPress`.
3. Tocá **Ejecutar**: se toca tres veces el **＋** y una el **－**.

#### Eventos
```
click [data-testid=mas]
click [data-testid=mas]
click [data-testid=mas]
click [data-testid=menos]
```

#### Estado
```
#pasajes
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Boleteria() {
  const [pasajes, setPasajes] = useState(0);

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <Text nativeID="pasajes">Pasajes: {pasajes}</Text>
      <Pressable testID="menos" accessibilityRole="button" onClick={() => setPasajes(pasajes - 1)}>
        <Text>－</Text>
      </Pressable>
      <Pressable testID="mas" accessibilityRole="button" onClick={() => setPasajes(pasajes + 1)}>
        <Text>＋</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#pasajes: Pasajes: 2
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Boleteria() {
  const [pasajes, setPasajes] = useState(0);

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <Text nativeID="pasajes">Pasajes: {pasajes}</Text>
      <Pressable testID="menos" accessibilityRole="button" onPress={() => setPasajes(pasajes - 1)}>
        <Text>－</Text>
      </Pressable>
      <Pressable testID="mas" accessibilityRole="button" onPress={() => setPasajes(pasajes + 1)}>
        <Text>＋</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
La máquina cuenta: *Pasajes: 2*. Zus está feliz: —¡Ida y vuelta!

#### Imagen
- Una boletería de vidrio en el Muelle de los Espejos (un muelle de vidrio al borde de la nube de Prismalia, con espejos rectangulares de esquinas redondeadas parados sobre el agua; abajo, a lo lejos, islas); un espejo muestra una máquina de pasajes con **＋** y **－**.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con dos boletos de luz; un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N02-P2 · Menos que cero

```meta
lugar: El Muelle de los Espejos, la boletería
personajes: Vex, Gheco, Bru
carta: disabled | un Pressable se puede apagar · disabled={pasajes === 0} · no se toca y el lector dice que está deshabilitado
recompensa: xp 10, oro 10
```

#### Escena
Bru, que vino de paseo, toca el **－** muchas veces: la máquina dice *Pasajes: -3*.

#### Gheco sugiere
Un `Pressable` se puede **deshabilitar** con `disabled`: no responde y el lector avisa que está deshabilitado. Con cero pasajes, el **－** no tiene sentido:

```tsx
<Pressable … disabled={pasajes === 0} onPress={…}>
```

#### Desafío
Apagá el **－** cuando no hay pasajes.

#### Pasos
1. Agregá `disabled={pasajes === 0}` al **－**.
2. Tocá **Ejecutar**: se toca el **－** dos veces.

#### Eventos
```
click [data-testid=menos]
click [data-testid=menos]
```

#### Estado
```
#pasajes
[data-testid=menos] @aria-disabled
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Boleteria() {
  const [pasajes, setPasajes] = useState(0);

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <Text nativeID="pasajes">Pasajes: {pasajes}</Text>
      <Pressable testID="menos" accessibilityRole="button" onPress={() => setPasajes(pasajes - 1)}>
        <Text>－</Text>
      </Pressable>
      <Pressable testID="mas" accessibilityRole="button" onPress={() => setPasajes(pasajes + 1)}>
        <Text>＋</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#pasajes: Pasajes: 0
[data-testid=menos] @aria-disabled: true
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Boleteria() {
  const [pasajes, setPasajes] = useState(0);

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <Text nativeID="pasajes">Pasajes: {pasajes}</Text>
      <Pressable testID="menos" accessibilityRole="button" disabled={pasajes === 0} onPress={() => setPasajes(pasajes - 1)}>
        <Text>－</Text>
      </Pressable>
      <Pressable testID="mas" accessibilityRole="button" onPress={() => setPasajes(pasajes + 1)}>
        <Text>＋</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
El **－** se apaga. Bru prueba igual, por las dudas. No pasa nada.

#### Imagen
- Un botón **－** apagado en la máquina de pasajes; Bru (chico de 8, campera amarilla y una linterna de juguete) lo toca con la linterna.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N02-P3 · Botones que se nombran

```meta
lugar: El Muelle de los Espejos, la boletería
personajes: Vex, Gheco, Amancio
criatura: ogre
carta: accessibilityLabel | un botón con un dibujo necesita un nombre · accessibilityLabel="Sumar un pasaje" · es el aria-label del celular
recompensa: xp 15, monedas 3
```

#### Escena
Amancio quiere un pasaje. Su lector dice *botón, más; botón, menos*, y no sabe qué suma ni qué saca.

#### Gheco sugiere
Los botones tienen solo un **dibujo** (＋ y －). `accessibilityLabel` les da un **nombre** para el lector, como `aria-label` en la web (R05-N06):

```tsx
<Pressable … accessibilityLabel="Sumar un pasaje" …>
```

#### Desafío
Nombrá los dos botones.

#### Pasos
1. Agregá `accessibilityLabel="Sacar un pasaje"` al **－** y `accessibilityLabel="Sumar un pasaje"` al **＋**.
2. Tocá **Ejecutar**.

#### Estado
```
[data-testid=mas] @aria-label
[data-testid=menos] @aria-label
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Boleteria() {
  const [pasajes, setPasajes] = useState(0);

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <Text nativeID="pasajes">Pasajes: {pasajes}</Text>
      <Pressable testID="menos" accessibilityRole="button" disabled={pasajes === 0} onPress={() => setPasajes(pasajes - 1)}>
        <Text>－</Text>
      </Pressable>
      <Pressable testID="mas" accessibilityRole="button" onPress={() => setPasajes(pasajes + 1)}>
        <Text>＋</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
[data-testid=mas] @aria-label: Sumar un pasaje
[data-testid=menos] @aria-label: Sacar un pasaje
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Boleteria() {
  const [pasajes, setPasajes] = useState(0);

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <Text nativeID="pasajes">Pasajes: {pasajes}</Text>
      <Pressable testID="menos" accessibilityRole="button" accessibilityLabel="Sacar un pasaje" disabled={pasajes === 0} onPress={() => setPasajes(pasajes - 1)}>
        <Text>－</Text>
      </Pressable>
      <Pressable testID="mas" accessibilityRole="button" accessibilityLabel="Sumar un pasaje" onPress={() => setPasajes(pasajes + 1)}>
        <Text>＋</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
El lector dice *Sumar un pasaje, botón*. Amancio compra uno para él y otro para su perro de cristal.

#### Imagen
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con dos boletos de luz; su perro guía de cristal.
- Un ogro de estática con carteles sin letras.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N02-P4 · El nombre del pasajero

```meta
lugar: El Muelle de los Espejos, la boletería
personajes: Vex, Gheco, Lía
carta: TextInput | <input> pasa a ser <TextInput> · onChangeText da el texto directo · sin e.target.value
recompensa: xp 15, monedas 3
```

#### Escena
Cada pasaje lleva un nombre. Lía escribe el suyo en el campo… y el espejo no lo deja ejecutar: `onChange` con `e.target.value` no anda.

#### Gheco sugiere
El campo de texto es un `TextInput`. Para saber qué se escribió, `onChangeText` da el **texto mismo** (no un evento): se le puede pasar directamente `setNombre`, porque `setNombre` recibe un texto:

```tsx
<TextInput value={nombre} onChangeText={setNombre} />
```

Es el campo controlado de siempre (R02-N09), con un aviso más simple.

#### Desafío
Hacé que el campo guarde lo que se escribe.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá el `onChange` por `onChangeText={setNombre}`.
3. Tocá **Ejecutar**: se escribe *Lía*.

#### Eventos
```
escribir [data-testid=nombre] Lía
```

#### Estado
```
#boleto
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

export default function Pasaje() {
  const [nombre, setNombre] = useState('');

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <Text>¿A nombre de quién?</Text>
      <TextInput testID="nombre" accessibilityLabel="Nombre del pasajero" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre" />
      <Text nativeID="boleto">Pasaje a nombre de {nombre || '…'}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#boleto: Pasaje a nombre de Lía
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

export default function Pasaje() {
  const [nombre, setNombre] = useState('');

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <Text>¿A nombre de quién?</Text>
      <TextInput testID="nombre" accessibilityLabel="Nombre del pasajero" value={nombre} onChangeText={setNombre} placeholder="Tu nombre" />
      <Text nativeID="boleto">Pasaje a nombre de {nombre || '…'}</Text>
    </View>
  );
}
```

#### Al superarla
*Pasaje a nombre de Lía*. Lía lo guarda en el brazalete, junto a su foto del Arcade.

#### Imagen
- Un espejo con un campo de texto y un boleto que dice *Lía*.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) escribe en el espejo.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N02-P5 · Cuántos pasajes

```meta
lugar: El Muelle de los Espejos, la boletería
personajes: Vex, Gheco, Zus
carta: keyboardType | keyboardType="number-pad" muestra el teclado de números · lo escrito igual es texto · Number(texto)
recompensa: xp 15, monedas 4
```

#### Escena
Zus pide cuatro pasajes, para todo el grupo. El campo ya muestra el teclado de números, pero el total dice siempre *0 prismas*.

#### Gheco sugiere
`keyboardType="number-pad"` hace que el celular muestre el teclado de **números**. Pero lo que llega igual es un **texto** (`'4'`). Pasalo a número con `Number` (si no es un número, da `NaN`, y `|| 0` lo cambia por 0):

```tsx
const total = (Number(cantidad) || 0) * PRECIO;
```

#### Desafío
Calculá el total.

#### Pasos
1. Cambiá la línea de `total` por la de arriba.
2. Tocá **Ejecutar**: se escribe *4*.

#### Eventos
```
escribir [data-testid=cantidad] 4
```

#### Estado
```
#total
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

const PRECIO = 3;   // prismas por pasaje

export default function Pasaje() {
  const [cantidad, setCantidad] = useState('');
  const total = 0;   // acá: el texto pasado a número, por el precio

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <Text>¿Cuántos pasajes?</Text>
      <TextInput testID="cantidad" accessibilityLabel="Cantidad de pasajes" keyboardType="number-pad" value={cantidad} onChangeText={setCantidad} />
      <Text nativeID="total">Total: {total} prismas</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#total: Total: 12 prismas
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

const PRECIO = 3;   // prismas por pasaje

export default function Pasaje() {
  const [cantidad, setCantidad] = useState('');
  const total = (Number(cantidad) || 0) * PRECIO;

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <Text>¿Cuántos pasajes?</Text>
      <TextInput testID="cantidad" accessibilityLabel="Cantidad de pasajes" keyboardType="number-pad" value={cantidad} onChangeText={setCantidad} />
      <Text nativeID="total">Total: {total} prismas</Text>
    </View>
  );
}
```

#### Al superarla
*Total: 12 prismas*. Zus paga con un tintineo.

#### Imagen
- Un espejo con un teclado de números y el total *12 prismas*; Zus (dron redondo de vidrio y latón, un ojo ámbar) paga con prismas de luz.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N02-P6 · Recados para las islas

```meta
lugar: El Muelle de los Espejos
personajes: Vex, Gheco, Jexa, Zus
carta: Todo junto | TextInput, Pressable y un arreglo en el estado · onSubmitEditing: el botón «enviar» del teclado · lo de siempre, con otras piezas
recompensa: xp 20, oro 15
```

#### Escena
Desde el Muelle se pueden mandar recados a las islas. Jexa quiere mandar uno, pero el botón **Enviar** no hace nada.

#### Gheco sugiere
Es lo mismo que en Prismalia: un campo controlado y un arreglo en el estado (R02-N08). Al enviar, si hay texto (`trim()` saca los espacios de las puntas), se suma una **copia** con el recado nuevo y se vacía el campo:

```tsx
function enviar() {
  const texto = recado.trim();
  if (!texto) return;
  setRecados([...recados, texto]);
  setRecado('');
}
```

`onSubmitEditing` en el `TextInput` llama a `enviar` cuando se toca el botón de enviar **del teclado** del celular.

#### Desafío
Escribí `enviar`.

#### Pasos
1. Completá `enviar` con las líneas de arriba.
2. Tocá **Ejecutar**: se manda un recado y se intenta mandar uno vacío.

#### Eventos
```
escribir [data-testid=recado] Voy para allá
click [data-testid=enviar]
click [data-testid=enviar]
```

#### Estado
```
#cuantos
[data-testid=un-recado]
[data-testid=recado] @value
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';

export default function Recados() {
  const [recado, setRecado] = useState('');
  const [recados, setRecados] = useState<string[]>([]);

  function enviar() {
    // acá: si hay texto, sumalo a recados y vaciá el campo
  }

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <TextInput testID="recado" accessibilityLabel="Recado" value={recado} onChangeText={setRecado} onSubmitEditing={enviar} />
      <Pressable testID="enviar" accessibilityRole="button" onPress={enviar}>
        <Text>Enviar</Text>
      </Pressable>
      <Text nativeID="cuantos">Recados: {recados.length}</Text>
      {recados.map((r, i) => <Text key={i} testID="un-recado">{r}</Text>)}
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#cuantos: Recados: 1
[data-testid=un-recado]: Voy para allá
[data-testid=recado] @value: (vacío)
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';

export default function Recados() {
  const [recado, setRecado] = useState('');
  const [recados, setRecados] = useState<string[]>([]);

  function enviar() {
    const texto = recado.trim();
    if (!texto) return;
    setRecados([...recados, texto]);
    setRecado('');
  }

  return (
    <View nativeID="pantalla" style={{ padding: 16, gap: 8 }}>
      <TextInput testID="recado" accessibilityLabel="Recado" value={recado} onChangeText={setRecado} onSubmitEditing={enviar} />
      <Pressable testID="enviar" accessibilityRole="button" onPress={enviar}>
        <Text>Enviar</Text>
      </Pressable>
      <Text nativeID="cuantos">Recados: {recados.length}</Text>
      {recados.map((r, i) => <Text key={i} testID="un-recado">{r}</Text>)}
    </View>
  );
}
```

#### Al superarla
El recado de Jexa se va volando del espejo hacia las islas, como un pájaro de luz. Un rato después, de las islas vuelve un hilo celeste, finito, que se enrosca en la baranda del muelle. Jexa lo mira y sonríe. —Contestaron.

#### Imagen
- Un recado de luz que sale volando de un espejo del Muelle hacia las islas; un hilo celeste que vuelve y se enrosca en la baranda.
- Jexa (medusa gigante de luz violeta con borde cian) sonríe; Zus (dron redondo de vidrio y latón, un ojo ámbar).
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## R07-N03 · Estilos sin CSS: StyleSheet y Flexbox

```meta
tipo: tema
padre: R07-N02
precio: 10
criatura: goblin
temas: react.native
usa: react.estilos, css.flexbox
```

### Crónica

En el Muelle hay un espejo grande con el **mapa de las islas**. Zus lo quiere ordenado: el título arriba, las islas en fila, el destino en el medio. Pero en los espejos no hay CSS.

### Objetivos

- Escribir estilos con `StyleSheet.create`, sin unidades.
- Usar Flexbox, que en React Native arranca **en columna**.
- Ocupar el lugar que queda con `flex: 1` y centrar.
- Saber que los estilos **no se heredan** (salvo de `Text` a `Text`) y combinar estilos con un arreglo.

### Antes de empezar

- R07-N02, los estilos de React (R02-N10) y Flexbox, que se enseña en los Talleres (HTML y CSS).

### Explicación

#### Estilos como objetos
```tsx
const estilos = StyleSheet.create({
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  fila: { flexDirection: 'row', gap: 8 },
});
```
| CSS (web) | React Native |
|---|---|
| `font-size: 24px;` | `fontSize: 24` |
| `class="titulo"` | `style={estilos.titulo}` |
| el color baja a los hijos | no baja: va en cada `Text` |
| `display: block` | todo `View` es flex, **en columna** |
| varias clases | un arreglo: `[estilos.a, estilos.b]` |

#### Flexbox en columna
```
flexDirection: 'column' (el de siempre)     flexDirection: 'row'
┌──────────┐                                ┌──────────────────┐
│ Arena    │                                │ Arena Coral Faro │
│ Coral    │                                └──────────────────┘
│ Faro     │
└──────────┘
```
`justifyContent` acomoda a lo largo de la dirección; `alignItems`, a lo ancho. `flex: 1` ocupa lo que queda.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

### ¿Para qué sirve?

Toda pantalla de celular se arma así: cajas en columna y en fila, una que ocupa el resto y estilos con nombre. Lo que aprendiste de Flexbox en los Talleres se usa todos los días.

### Errores habituales

**Goblin: `'24px'`.** Los tamaños son números.

**El color en el `View`.** No existe: va en el `Text`.

**Esperar una fila.** Arranca en columna: `flexDirection: 'row'`.

**`flex: 1` sin lugar arriba.** La caja de arriba también tiene que ocupar todo.

### Referencias

- [Estilos](https://reactnative.dev/docs/style) y [Flexbox](https://reactnative.dev/docs/flexbox) en React Native (en inglés).

### Micro-misión R07-N03-P1 · Estilos con nombre

```meta
lugar: El Muelle de los Espejos, el mapa de las islas
personajes: Vex, Gheco, Zus
criatura: goblin
carta: StyleSheet.create | un objeto con un estilo por nombre · style={estilos.titulo} · los números van sin px
recompensa: xp 10, oro 10
```

#### Escena
En el Muelle hay un espejo con el mapa de las islas. Zus le escribió los estilos, pero el espejo no lo deja ejecutar: el tamaño del título dice `'24px'`.

#### Gheco sugiere
En React Native **no hay CSS**: los estilos son objetos de JavaScript, con los nombres en camelCase. Se juntan con `StyleSheet.create`, que los revisa y les da nombre:

```tsx
const estilos = StyleSheet.create({
  titulo: { fontSize: 24, fontWeight: 'bold' },
});

<Text style={estilos.titulo}>Las islas</Text>
```

Los tamaños van **sin unidades**: `24`, no `'24px'`. Son puntos del celular, que se ven igual en pantallas chicas y grandes.

#### Desafío
Pasá los estilos a `StyleSheet.create` y arreglá el tamaño.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Envolvé el objeto `estilos` con `StyleSheet.create( … )`.
3. Cambiá `'24px'` por `24`.
4. Tocá **Ejecutar**.

#### Estado
```
estilo #titulo { font-size }
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = {
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: '24px', fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
};   // acá: StyleSheet.create
```

#### Salida esperada
```
── Estado ──
estilo #titulo { font-size }: 24px
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Al superarla
El mapa se ve con su título grande. Zus guarda el papelito de `'24px'` en un bolsillo, como recuerdo.

#### Imagen
- Un espejo del Muelle con un mapa de tres islas.
- Zus (dron redondo de vidrio y latón, un ojo ámbar); un goblin de estática con una regla de píxeles que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N03-P2 · Las islas en fila

```meta
lugar: El Muelle de los Espejos, el mapa de las islas
personajes: Vex, Gheco, Zus
carta: Flexbox en columna | todo View es flex · arranca en columna · flexDirection: 'row' para una fila
recompensa: xp 10, oro 10
```

#### Escena
Las tres islas tendrían que ir una al lado de la otra, como en el mapa. Pero en el espejo salen **una debajo de la otra**.

#### Gheco sugiere
En React Native, **todo `View` es una caja flex** (**Flexbox**, la forma de acomodar cosas en fila o en columna que se ve en los Talleres de CSS), y a diferencia de la web, **arranca en columna**: las cosas van una debajo de la otra. Es lo natural en un celular, que es alto y angosto. Para ponerlas en fila:

```tsx
fila: { flexDirection: 'row', gap: 8 },
```
`flexDirection` es la dirección (`'row'`, fila; `'column'`, columna) y `gap`, el espacio entre una cosa y la otra.

#### Desafío
Poné las islas en fila.

#### Pasos
1. En `estilos.fila`, agregá `flexDirection: 'row'`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #fila { flex-direction }
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Salida esperada
```
── Estado ──
estilo #fila { flex-direction }: row
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Al superarla
Las tres islas se acomodan en fila: Arena, Coral, Faro.

#### Imagen
- El mapa de las islas en un espejo, con tres botones en fila.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) los cuenta.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N03-P3 · Que ocupe el resto

```meta
lugar: El Muelle de los Espejos, el mapa de las islas
personajes: Vex, Gheco, Jexa
criatura: ogre
carta: flex: 1 | ocupa todo el lugar que queda · el encabezado, lo justo · el contenido, el resto
recompensa: xp 15, monedas 3
```

#### Escena
El mapa tendría que llenar el espejo, pero el contenido queda apretado arriba y abajo hay un hueco negro.

#### Gheco sugiere
`flex: 1` hace que una caja **ocupe todo el lugar que queda** en la de arriba. El encabezado ocupa lo justo; el contenido, con `flex: 1`, el resto de la pantalla:

```tsx
contenido: { flex: 1, padding: 12 },
```

Para que funcione, la caja de arriba también tiene que ocupar todo (ya tiene `flex: 1`).

#### Desafío
Hacé que el contenido ocupe el resto de la pantalla.

#### Pasos
1. En `estilos.contenido`, agregá `flex: 1`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #contenido { flex-grow }
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Salida esperada
```
── Estado ──
estilo #contenido { flex-grow }: 1
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Al superarla
El mapa llena el espejo de punta a punta. Jexa asiente: —Un celular no tiene scroll de página. Lo que no entra, se acomoda.

#### Imagen
- El mapa de las islas llenando todo un espejo; un ogro de estática empujando un hueco negro que se achica.
- Jexa (medusa gigante de luz violeta con borde cian).
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N03-P4 · El color que no baja

```meta
lugar: El Muelle de los Espejos, el mapa de las islas
personajes: Vex, Gheco, Zus
carta: Sin herencia | el color va en el Text, no en el View · un View no tiene color de letra · los estilos no bajan
recompensa: xp 15, monedas 3
```

#### Escena
Zus le puso color claro al encabezado para que el título se lea sobre el fondo oscuro. El espejo no lo deja ejecutar: dice que un `View` no tiene `color`.

#### Gheco sugiere
En la web, el color de letra de una caja **baja** a todo lo de adentro (se hereda). En React Native **no**: un `View` no tiene color de letra, y TypeScript lo dice. El color va en el **`Text`**:

```tsx
titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
```

La única herencia es de un `Text` a otro `Text` de adentro (R07-N01).

#### Desafío
Pasá el color al título.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Sacá `color` de `encabezado` y ponelo en `titulo`.
3. Tocá **Ejecutar**.

#### Estado
```
estilo #titulo { color }
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b', color: '#f8fafc' },
  titulo: { fontSize: 24, fontWeight: 'bold' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Salida esperada
```
── Estado ──
estilo #titulo { color }: rgb(248, 250, 252)
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Al superarla
El título se lee clarito sobre el fondo oscuro. Zus anota: *los estilos no bajan*.

#### Imagen
- El encabezado del mapa con el título en letras claras.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) anota.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N03-P5 · La isla elegida

```meta
lugar: El Muelle de los Espejos, el mapa de las islas
personajes: Vex, Gheco, Lía
carta: Combinar estilos | style={[estilos.isla, elegida && estilos.elegida]} · un arreglo de estilos · el último gana
recompensa: xp 15, monedas 4
```

#### Escena
Lía elige la isla **Faro**, pero en el mapa no se nota cuál está elegida.

#### Gheco sugiere
`style` puede recibir un **arreglo** de estilos: se aplican en orden, y si dos dicen lo mismo, gana el **último**. Un `false` en el arreglo no hace nada, así que se puede sumar un estilo solo si se cumple algo:

```tsx
style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}
```

Es como sumar una clase en la web (R02-N10).

#### Desafío
Resaltá la isla elegida.

#### Pasos
1. En los tres `Pressable`, cambiá `style={estilos.isla}` por el arreglo de arriba (cada uno con su nombre).
2. Tocá **Ejecutar**: se elige *Faro*.

#### Eventos
```
click [data-testid=isla-faro]
```

#### Estado
```
#destino
estilo [data-testid=isla-faro] { background-color }
estilo [data-testid=isla-arena] { background-color }
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={estilos.isla}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={estilos.isla}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={estilos.isla}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Salida esperada
```
── Estado ──
#destino: Destino: Faro
estilo [data-testid=isla-faro] { background-color }: rgb(34, 211, 238)
estilo [data-testid=isla-arena] { background-color }: rgb(51, 65, 85)
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Al superarla
La isla Faro se enciende cian. Lía la marca con el dedo: —Ahí quiero ir.

#### Imagen
- El mapa con la isla *Faro* encendida en cian.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) señala.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N03-P6 · En el medio

```meta
lugar: El Muelle de los Espejos, el mapa de las islas
personajes: Vex, Gheco, Zus, Jexa
carta: Centrar | justifyContent: a lo largo (en columna, de arriba abajo) · alignItems: a lo ancho · los dos en 'center'
recompensa: xp 20, oro 15
```

#### Escena
El cartel del destino quedó pegado arriba a la izquierda. Zus lo quiere en el **centro** del espejo.

#### Gheco sugiere
Con Flexbox se centra con dos propiedades:

- `justifyContent` acomoda **a lo largo** de la dirección (en columna, de arriba abajo);
- `alignItems` acomoda **a lo ancho**.

```tsx
pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
```

Es lo mismo que en la web, pero acá la dirección de arranque es la columna.

#### Desafío
Centrá el destino.

#### Pasos
1. En `estilos.pantalla`, agregá `justifyContent: 'center'` y `alignItems: 'center'`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #pantalla { justify-content }
estilo #pantalla { align-items }
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Salida esperada
```
── Estado ──
estilo #pantalla { justify-content }: center
estilo #pantalla { align-items }: center
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Mapa() {
  const [elegida, setElegida] = useState('Arena');

  return (
    <View nativeID="todo" style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="titulo" style={estilos.titulo}>Las islas</Text>
      </View>
      <View nativeID="contenido" style={estilos.contenido}>
        <View nativeID="fila" style={estilos.fila}>
          <Pressable key="Arena" testID="isla-arena" accessibilityRole="button" onPress={() => setElegida('Arena')} style={[estilos.isla, elegida === 'Arena' && estilos.elegida]}>
            <Text>Arena</Text>
          </Pressable>
          <Pressable key="Coral" testID="isla-coral" accessibilityRole="button" onPress={() => setElegida('Coral')} style={[estilos.isla, elegida === 'Coral' && estilos.elegida]}>
            <Text>Coral</Text>
          </Pressable>
          <Pressable key="Faro" testID="isla-faro" accessibilityRole="button" onPress={() => setElegida('Faro')} style={[estilos.isla, elegida === 'Faro' && estilos.elegida]}>
            <Text>Faro</Text>
          </Pressable>
        </View>
        <View nativeID="pantalla" style={estilos.pantalla}>
          <Text nativeID="destino" style={{ color: '#f8fafc' }}>Destino: {elegida}</Text>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0b1020' },
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  contenido: { flex: 1, padding: 12 },
  fila: { flexDirection: 'row', gap: 8 },
  isla: { padding: 8, borderRadius: 8, backgroundColor: '#334155' },
  elegida: { backgroundColor: '#22d3ee' },
});
```

#### Al superarla
El destino queda en el medio del espejo, brillando. Jexa mira el mapa completo. —Ya sabés armar una pantalla de celular —dice—. Ahora, varias.

#### Imagen
- El mapa de las islas completo en un espejo, con el destino en el centro.
- Jexa (medusa gigante de luz violeta con borde cian) y Zus (dron redondo de vidrio y latón, un ojo ámbar) miran.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## R07-N04 · Listas y pantallas: FlatList y la pila

```meta
tipo: tema
padre: R07-N03
precio: 10
criatura: goblin
temas: react.native
usa: react.listas, react.estado, react.store
```

### Crónica

Los viajeros que bajan a las islas preguntan siempre lo mismo: ¿cuáles hay?, ¿cuánto se tarda?, ¿cuál me conviene? Zus propone una **guía de las islas** en un espejo: una lista, el detalle de cada una y las favoritas.

### Objetivos

- Mostrar una lista con `FlatList` y avisar cuando está vacía.
- Pasar de una pantalla a otra con una **pila** de pantallas, y volver.
- Guardar en un Núcleo de Zustand lo que tiene que quedar entre pantallas.

### Antes de empezar

- R07-N03, las listas con `key` (R02-N08), las uniones de tipos (R01-N02) y el Núcleo de Zustand (R04).

### Explicación

#### FlatList
```tsx
<FlatList
  data={islas}
  keyExtractor={(isla) => isla.id}
  renderItem={({ item }) => <Text>{item.nombre}</Text>}
  ListEmptyComponent={<Text>No hay islas</Text>}
/>
```
En la web, una lista es un `map`. En un celular, la memoria es poca y la pantalla, chica: `FlatList` dibuja **solo lo que se ve** y desliza sola.

#### La pila de pantallas
```
abrir('coral')                  volver()
┌──────────────┐
│ Isla Coral   │  ← se ve         ┌──────────────┐
├──────────────┤                  │ Lista        │  ← se ve
│ Lista        │                  └──────────────┘
└──────────────┘
```
```tsx
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };
const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
const actual = pila[pila.length - 1];

{actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
```
Gracias a la unión de tipos, adentro del `: ` TypeScript sabe que `actual` es un detalle y que tiene `id`.

En la web hay direcciones (React Router, R05); en un celular, pilas. En el curso de React Native se usa una biblioteca que la arma sola (con el botón atrás de Android y el gesto de iPhone), pero por dentro es esto.

#### Lo que se pierde y lo que queda
Una pantalla que se saca de la pila **se va con su estado**. Lo que tiene que durar va en un Núcleo de Zustand, que es **el mismo** en React Native.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';
import { create } from 'zustand';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

// Las islas favoritas, en un Núcleo: viven afuera de las pantallas
const useFavoritas = create<{ ids: string[]; alternar: (id: string) => void }>()((set) => ({
  ids: [],
  alternar: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
}));

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const favoritas = useFavoritas((s) => s.ids);
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}{favoritas.includes(item.id) ? ' ★' : ''}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const favorita = useFavoritas((s) => s.ids.includes(id));
  const alternar = useFavoritas((s) => s.alternar);

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => alternar(id)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve
  const cuantas = useFavoritas((s) => s.ids.length);

  function abrir(id: string) {
    setPila([...pila, { nombre: 'detalle', id }]);   // apila una pantalla nueva arriba
  }

  function volver() {
    setPila(pila.slice(0, -1));   // saca la de arriba: queda la de abajo
  }

  return (
    <View style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="cuantas" style={{ color: '#f8fafc' }}>Favoritas: {cuantas}</Text>
      </View>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

### ¿Para qué sirve?

Lista, detalle y favoritos: así son la mayoría de las apps (contactos, música, compras). Con esto ya podés armar una app de verdad.

### Errores habituales

**Goblin: un `map` con mil elementos.** En un celular se traba: `FlatList`.

**Cambiar la pila sin copiar.** `pila.push` no redibuja: `[...pila, nueva]`.

**Guardar en la pantalla lo que tiene que quedar.** Se pierde al volver: va en un Núcleo.

### Referencias

- [FlatList](https://reactnative.dev/docs/flatlist) (en inglés).
- [React Navigation](https://reactnavigation.org/) (en inglés): la biblioteca de pilas que se usa en el curso de React Native.

### Micro-misión R07-N04-P1 · Una lista que se desliza

```meta
lugar: El Muelle de los Espejos, la guía de las islas
personajes: Vex, Gheco, Zus
criatura: goblin
carta: FlatList | data: los datos · renderItem: cómo se ve cada uno · keyExtractor: su key · dibuja solo lo que se ve
recompensa: xp 10, oro 10
```

#### Escena
Zus arma una **guía de las islas** para los viajeros. Tiene los datos, pero la lista no aparece.

#### Gheco sugiere
En React Native, una lista se arma con `FlatList`. Recibe tres cosas:

- `data`: el arreglo;
- `renderItem` («dibujar elemento»): una función que dibuja **uno**; recibe un objeto con el elemento en `item`;
- `keyExtractor` («sacar la key»): de dónde sale la `key` de cada uno (como en `map`, R02-N08).

```tsx
<FlatList
  data={encontradas}
  keyExtractor={(isla) => isla.id}
  renderItem={({ item }) => (
    <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
      <Text>{item.nombre}</Text>
    </Pressable>
  )}
/>
```

Con mil elementos, `FlatList` dibuja **solo los que se ven** y los demás a medida que se desliza: en un celular, eso es mucho.

#### Desafío
Mostrá las islas con una `FlatList`.

#### Pasos
1. Importá `FlatList`.
2. Donde dice `// acá`, escribí la `FlatList` de arriba.
3. Tocá **Ejecutar**.

#### Estado
```
[data-testid^=fila] #
[data-testid=fila-faro]
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet } from 'react-native';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      {/* acá: una FlatList con las islas encontradas */}
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const [favorita, setFavorita] = useState(false);   // se pierde al volver a la lista

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => setFavorita(!favorita)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    // acá: apilá la pantalla del detalle
  }

  function volver() {
    // acá: sacá la pantalla de arriba
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Salida esperada
```
── Estado ──
[data-testid^=fila] #: 3
[data-testid=fila-faro]: Isla Faro
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const [favorita, setFavorita] = useState(false);   // se pierde al volver a la lista

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => setFavorita(!favorita)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    // acá: apilá la pantalla del detalle
  }

  function volver() {
    // acá: sacá la pantalla de arriba
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Al superarla
Tres islas aparecen en la guía, una debajo de la otra. Zus desliza el dedo… bueno, el ojo: —Si un día son cien, igual va a andar liviana.

#### Imagen
- Un espejo con una guía de tres islas en lista.
- Zus (dron redondo de vidrio y latón, un ojo ámbar); un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N04-P2 · Ninguna isla

```meta
lugar: El Muelle de los Espejos, la guía de las islas
personajes: Vex, Gheco, Bru
carta: ListEmptyComponent | lo que muestra la lista cuando no hay nada · un mensaje en vez de un hueco
recompensa: xp 10, oro 10
```

#### Escena
Bru busca la *Isla Pirata*. La lista queda **en blanco**, y Bru no sabe si se rompió o si no existe.

#### Gheco sugiere
`FlatList` tiene un lugar para cuando **no hay nada**: `ListEmptyComponent` («pieza para la lista vacía»). Le das una pieza y la muestra en vez del hueco:

```tsx
ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
```

#### Desafío
Avisá cuando la búsqueda no encuentra nada.

#### Pasos
1. Agregá `ListEmptyComponent` a la `FlatList`.
2. Tocá **Ejecutar**: se busca *pirata*.

#### Eventos
```
escribir [data-testid=buscar] pirata
```

#### Estado
```
#vacio
[data-testid^=fila] #
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const [favorita, setFavorita] = useState(false);   // se pierde al volver a la lista

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => setFavorita(!favorita)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    // acá: apilá la pantalla del detalle
  }

  function volver() {
    // acá: sacá la pantalla de arriba
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Salida esperada
```
── Estado ──
#vacio: No hay islas con ese nombre
[data-testid^=fila] #: 0
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const [favorita, setFavorita] = useState(false);   // se pierde al volver a la lista

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => setFavorita(!favorita)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    // acá: apilá la pantalla del detalle
  }

  function volver() {
    // acá: sacá la pantalla de arriba
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Al superarla
*No hay islas con ese nombre*. Bru se encoge de hombros. —Por ahora.

#### Imagen
- La guía de las islas con un mensaje en vez de la lista; Bru (chico de 8, campera amarilla y una linterna de juguete) con la linterna apuntando a un mapa vacío.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N04-P3 · Una pantalla encima de otra

```meta
lugar: El Muelle de los Espejos, la guía de las islas
personajes: Vex, Gheco, Jexa
criatura: ogre
carta: La pila de pantallas | abrir: apila una pantalla nueva · se ve la de arriba · como cartas una sobre otra
recompensa: xp 15, monedas 3
```

#### Escena
Vex toca *Isla Coral* para ver el detalle… y no pasa nada. En un celular no hay direcciones como en la web: ¿cómo se va de una pantalla a otra?

#### Gheco sugiere
En un celular, las pantallas se **apilan**, como cartas: al abrir algo, va una pantalla **encima**; al volver, se saca la de arriba y aparece la de abajo. Eso es una **pila**: un arreglo en el estado, y la que se ve es la última:

```tsx
const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
const actual = pila[pila.length - 1];
```

Abrir es sumar una al final (con una copia, como siempre):

```tsx
setPila([...pila, { nombre: 'detalle', id }]);
```

#### Desafío
Hacé que tocar una isla abra su detalle.

#### Pasos
1. En `abrir`, donde dice `// acá`, escribí la línea de arriba.
2. Tocá **Ejecutar**: se toca *Isla Coral*.

#### Eventos
```
click [data-testid=fila-coral]
```

#### Estado
```
#detalle-nombre
#detalle-viaje
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const [favorita, setFavorita] = useState(false);   // se pierde al volver a la lista

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => setFavorita(!favorita)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    // acá: apilá la pantalla del detalle
  }

  function volver() {
    // acá: sacá la pantalla de arriba
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Salida esperada
```
── Estado ──
#detalle-nombre: Isla Coral
#detalle-viaje: 35 minutos en barca
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const [favorita, setFavorita] = useState(false);   // se pierde al volver a la lista

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => setFavorita(!favorita)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    setPila([...pila, { nombre: 'detalle', id }]);   // apila una pantalla nueva arriba
  }

  function volver() {
    // acá: sacá la pantalla de arriba
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Al superarla
La pantalla de la Isla Coral aparece encima de la guía. Jexa explica: —En las islas, cada app es una pila de cartas. Y el celular tiene un botón para sacar la de arriba.

#### Imagen
- Pantallas de un celular apiladas como cartas de luz; arriba, la de *Isla Coral*; un ogro de estática con un mazo desordenado.
- Jexa (medusa gigante de luz violeta con borde cian).
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N04-P4 · Atrás

```meta
lugar: El Muelle de los Espejos, la guía de las islas
personajes: Vex, Gheco, Zus
carta: Volver | slice(0, -1): todas menos la última · se saca la de arriba · y aparece la de abajo, como estaba
recompensa: xp 15, monedas 3
```

#### Escena
Desde el detalle de la isla, Zus toca **‹ Atrás**… y se queda ahí, atrapado en la Isla Coral.

#### Gheco sugiere
Volver es **sacar la de arriba**. `slice(0, -1)` da una copia con todos los elementos **menos el último** (el `-1` cuenta desde el final):

```tsx
setPila(pila.slice(0, -1));
```

En Android, el botón **atrás** del celular hace esto mismo. En el curso de React Native se usa una biblioteca de navegación que arma la pila sola, pero la idea es esta.

#### Desafío
Hacé que **Atrás** vuelva a la lista.

#### Pasos
1. En `volver`, donde dice `// acá`, escribí la línea de arriba.
2. Tocá **Ejecutar**: se abre *Isla Coral* y se vuelve.

#### Eventos
```
click [data-testid=fila-coral]
click [data-testid=atras]
```

#### Estado
```
#detalle-nombre
[data-testid^=fila] #
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const [favorita, setFavorita] = useState(false);   // se pierde al volver a la lista

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => setFavorita(!favorita)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    setPila([...pila, { nombre: 'detalle', id }]);   // apila una pantalla nueva arriba
  }

  function volver() {
    // acá: sacá la pantalla de arriba
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Salida esperada
```
── Estado ──
#detalle-nombre: (no hay)
[data-testid^=fila] #: 3
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const [favorita, setFavorita] = useState(false);   // se pierde al volver a la lista

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => setFavorita(!favorita)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    setPila([...pila, { nombre: 'detalle', id }]);   // apila una pantalla nueva arriba
  }

  function volver() {
    setPila(pila.slice(0, -1));   // saca la de arriba: queda la de abajo
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Al superarla
Zus vuelve a la guía, aliviado. —Pensé que vivía en Coral para siempre.

#### Imagen
- Una carta de luz que se levanta y deja ver la guía de las islas debajo.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) aliviado.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N04-P5 · La favorita que se olvida

```meta
lugar: El Muelle de los Espejos, la guía de las islas
personajes: Vex, Gheco, Zus, Lía
carta: El Núcleo viaja | al sacar una pantalla, se pierde su estado · lo que tiene que quedar, en un Núcleo de Zustand · igual que en Prismalia
recompensa: xp 15, monedas 4
```

#### Escena
Lía marca *Isla Coral* como **favorita**, vuelve a la guía… y la estrella no está. Vuelve a entrar: tampoco.

#### Gheco sugiere
Cuando se saca una pantalla de la pila, la pieza **se va**, y con ella su estado (`useState`). Lo que tiene que **quedar** entre pantallas va afuera, en un **Núcleo** de Zustand (R04). Zustand es **el mismo** en React Native. El Núcleo ya está arriba (`useFavoritas`); usalo en `Detalle`:

```tsx
const favorita = useFavoritas((s) => s.ids.includes(id));
const alternar = useFavoritas((s) => s.alternar);
```

y en el botón, `onPress={() => alternar(id)}`. La lista ya muestra la ★ de las favoritas.

#### Desafío
Guardá las favoritas en el Núcleo.

#### Pasos
1. En `Detalle`, cambiá el `useState` por las dos líneas de arriba.
2. Cambiá el `onPress` del botón.
3. Tocá **Ejecutar**: se marca *Coral* y se vuelve.

#### Eventos
```
click [data-testid=fila-coral]
click [data-testid=favorita]
click [data-testid=atras]
```

#### Estado
```
[data-testid=fila-coral]
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';
import { create } from 'zustand';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

// Las islas favoritas, en un Núcleo: viven afuera de las pantallas
const useFavoritas = create<{ ids: string[]; alternar: (id: string) => void }>()((set) => ({
  ids: [],
  alternar: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
}));

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const favoritas = useFavoritas((s) => s.ids);
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}{favoritas.includes(item.id) ? ' ★' : ''}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const [favorita, setFavorita] = useState(false);   // se pierde al volver a la lista

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => setFavorita(!favorita)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    setPila([...pila, { nombre: 'detalle', id }]);   // apila una pantalla nueva arriba
  }

  function volver() {
    setPila(pila.slice(0, -1));   // saca la de arriba: queda la de abajo
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Salida esperada
```
── Estado ──
[data-testid=fila-coral]: Isla Coral ★
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';
import { create } from 'zustand';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

// Las islas favoritas, en un Núcleo: viven afuera de las pantallas
const useFavoritas = create<{ ids: string[]; alternar: (id: string) => void }>()((set) => ({
  ids: [],
  alternar: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
}));

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const favoritas = useFavoritas((s) => s.ids);
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}{favoritas.includes(item.id) ? ' ★' : ''}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const favorita = useFavoritas((s) => s.ids.includes(id));
  const alternar = useFavoritas((s) => s.alternar);

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => alternar(id)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    setPila([...pila, { nombre: 'detalle', id }]);   // apila una pantalla nueva arriba
  }

  function volver() {
    setPila(pila.slice(0, -1));   // saca la de arriba: queda la de abajo
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Al superarla
La estrella queda en la guía: *Isla Coral ★*. Zus, que vive en el Núcleo de Prismalia, se infla de orgullo: —¡Del otro lado del espejo también me usan!

#### Imagen
- La guía de las islas con una estrella al lado de *Isla Coral*.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) inflado de orgullo; Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces).
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N04-P6 · Cuántas favoritas

```meta
lugar: El Muelle de los Espejos, la guía de las islas
personajes: Vex, Gheco, Jexa, Zus
carta: Un selector arriba de todo | useFavoritas((s) => s.ids.length) · el encabezado se entera solo · en cualquier pantalla
recompensa: xp 20, oro 15
```

#### Escena
Jexa quiere ver, arriba de todo, cuántas islas favoritas hay, en cualquier pantalla.

#### Gheco sugiere
Con un **selector** (R04-N03), el encabezado toma del Núcleo solo lo que necesita: la cantidad. Se redibuja solo cuando cambia:

```tsx
const cuantas = useFavoritas((s) => s.ids.length);
```

Y arriba de la pantalla actual:

```tsx
<View nativeID="encabezado" style={estilos.encabezado}>
  <Text nativeID="cuantas" style={{ color: '#f8fafc' }}>Favoritas: {cuantas}</Text>
</View>
```

#### Desafío
Mostrá cuántas favoritas hay.

#### Pasos
1. En `Islas`, agregá `cuantas`.
2. Agregá el encabezado arriba de la pantalla actual.
3. Tocá **Ejecutar**: se marcan *Coral* y *Faro*.

#### Eventos
```
click [data-testid=fila-coral]
click [data-testid=favorita]
click [data-testid=atras]
click [data-testid=fila-faro]
click [data-testid=favorita]
```

#### Estado
```
#cuantas
#detalle-nombre
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';
import { create } from 'zustand';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

// Las islas favoritas, en un Núcleo: viven afuera de las pantallas
const useFavoritas = create<{ ids: string[]; alternar: (id: string) => void }>()((set) => ({
  ids: [],
  alternar: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
}));

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const favoritas = useFavoritas((s) => s.ids);
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}{favoritas.includes(item.id) ? ' ★' : ''}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const favorita = useFavoritas((s) => s.ids.includes(id));
  const alternar = useFavoritas((s) => s.alternar);

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => alternar(id)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve

  function abrir(id: string) {
    setPila([...pila, { nombre: 'detalle', id }]);   // apila una pantalla nueva arriba
  }

  function volver() {
    setPila(pila.slice(0, -1));   // saca la de arriba: queda la de abajo
  }

  return (
    <View style={{ flex: 1 }}>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Salida esperada
```
── Estado ──
#cuantas: Favoritas: 2
#detalle-nombre: Isla Faro
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';
import { create } from 'zustand';

type Isla = { id: string; nombre: string; viaje: number };   // viaje: minutos en barca

const ISLAS: Isla[] = [
  { id: 'arena', nombre: 'Isla Arena', viaje: 20 },
  { id: 'coral', nombre: 'Isla Coral', viaje: 35 },
  { id: 'faro', nombre: 'Isla Faro', viaje: 50 },
];

// Las pantallas posibles: la lista, o el detalle de una isla
type Pantalla = { nombre: 'lista' } | { nombre: 'detalle'; id: string };

// Las islas favoritas, en un Núcleo: viven afuera de las pantallas
const useFavoritas = create<{ ids: string[]; alternar: (id: string) => void }>()((set) => ({
  ids: [],
  alternar: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
}));

function Lista({ abrir }: { abrir: (id: string) => void }) {
  const [buscar, setBuscar] = useState('');
  const favoritas = useFavoritas((s) => s.ids);
  const encontradas = ISLAS.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <View style={{ flex: 1 }}>
      <TextInput testID="buscar" accessibilityLabel="Buscar isla" value={buscar} onChangeText={setBuscar} placeholder="Buscar" style={estilos.buscar} />
      <FlatList
        data={encontradas}
        keyExtractor={(isla) => isla.id}
        renderItem={({ item }) => (
          <Pressable testID={`fila-${item.id}`} accessibilityRole="button" onPress={() => abrir(item.id)} style={estilos.fila}>
            <Text>{item.nombre}{favoritas.includes(item.id) ? ' ★' : ''}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text nativeID="vacio">No hay islas con ese nombre</Text>}
      />
    </View>
  );
}

function Detalle({ id, volver }: { id: string; volver: () => void }) {
  const isla = ISLAS.find((i) => i.id === id);
  const favorita = useFavoritas((s) => s.ids.includes(id));
  const alternar = useFavoritas((s) => s.alternar);

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Pressable testID="atras" accessibilityRole="button" accessibilityLabel="Volver a la lista" onPress={volver}>
        <Text>‹ Atrás</Text>
      </Pressable>
      <Text nativeID="detalle-nombre" accessibilityRole="header" style={estilos.titulo}>{isla?.nombre}</Text>
      <Text nativeID="detalle-viaje">{isla?.viaje} minutos en barca</Text>
      <Pressable testID="favorita" accessibilityRole="button" onPress={() => alternar(id)}>
        <Text>{favorita ? '★ Favorita' : '☆ Marcar como favorita'}</Text>
      </Pressable>
    </View>
  );
}

export default function Islas() {
  const [pila, setPila] = useState<Pantalla[]>([{ nombre: 'lista' }]);
  const actual = pila[pila.length - 1];   // la de arriba es la que se ve
  const cuantas = useFavoritas((s) => s.ids.length);

  function abrir(id: string) {
    setPila([...pila, { nombre: 'detalle', id }]);   // apila una pantalla nueva arriba
  }

  function volver() {
    setPila(pila.slice(0, -1));   // saca la de arriba: queda la de abajo
  }

  return (
    <View style={{ flex: 1 }}>
      <View nativeID="encabezado" style={estilos.encabezado}>
        <Text nativeID="cuantas" style={{ color: '#f8fafc' }}>Favoritas: {cuantas}</Text>
      </View>
      {actual.nombre === 'lista' ? <Lista abrir={abrir} /> : <Detalle id={actual.id} volver={volver} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  encabezado: { padding: 12, backgroundColor: '#1e293b' },
  buscar: { margin: 12, padding: 8, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8 },
  fila: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  titulo: { fontSize: 22, fontWeight: 'bold' },
});
```

#### Al superarla
*Favoritas: 2*. Jexa mira la guía terminada. —Una lista, pantallas que se apilan, un Núcleo que las une —dice—. Ya sabés hacer una app de celular. Falta una sola cosa: llevarla a un celular de verdad.

#### Imagen
- La guía de las islas terminada en un espejo, con *Favoritas: 2* arriba.
- Jexa (medusa gigante de luz violeta con borde cian) y Zus (dron redondo de vidrio y latón, un ojo ámbar) miran.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## R07-N05 · Del espejo al bolsillo: Expo

```meta
tipo: tema
padre: R07-N04
precio: 10
criatura: goblin
temas: react.native
usa: react.estado, react.listas
```

### Crónica

El hilo celeste que volvió de las islas sigue enroscado en la baranda del Muelle. Cada tanto, vibra.

—Allá no hay espejos parados —dice Jexa—. Cada uno lleva el suyo en el **bolsillo**. Y para llevar una app a ese espejo, las islas usan una herramienta: **Expo**.

### Objetivos

- Pasar una pieza de la web a React Native.
- Usar el `Switch` del celular.
- Saber qué es **Expo**, qué es **Expo Go** y cómo se prueba una app en tu celular.
- Armar una app entera con todo lo de la rama.

### Antes de empezar

- R07-N01 a R07-N04.

### Explicación

#### Expo
Hacer una app de celular «a mano» pide programas enormes (Android Studio, Xcode). **Expo** lo simplifica: arma el proyecto, lo corre y lo manda a tu celular.

1. En la compu (Linux o Windows), con Node instalado, se crea el proyecto:
   ```
   npx create-expo-app@latest mi-app
   cd mi-app
   npx expo start
   ```
2. En el celular se instala **Expo Go** (gratis, en la tienda de Android o de iPhone).
3. `npx expo start` muestra un **código QR**. Lo escaneás con Expo Go (en iPhone, con la cámara), y la app se abre **en tu celular**. La compu y el celular tienen que estar en la misma red wifi.
4. Cada vez que guardás un cambio en la compu, la app del celular se actualiza sola.

Con `npx expo start --web`, la misma app se abre en el navegador, con *react-native-web*: el mismo espejo que usa la caja.

#### Lo que viene
En el curso de **React Native**, en el Archipiélago, vas a usar todo esto en tu celular de verdad, con la navegación de verdad, la cámara, el almacenamiento del celular y más.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';

type Linea = { id: string; texto: string };

export default function Carta() {
  const [linea, setLinea] = useState('');
  const [lineas, setLineas] = useState<Linea[]>([]);

  function enviar() {
    const texto = linea.trim();
    if (!texto) return;
    setLineas([...lineas, { id: String(lineas.length + 1), texto }]);
    setLinea('');
  }

  return (
    <View style={estilos.pantalla}>
      <Text nativeID="para" accessibilityRole="header" style={estilos.titulo}>Para la Tejedora de las islas</Text>
      <FlatList
        data={lineas}
        keyExtractor={(l) => l.id}
        renderItem={({ item }) => <Text testID="linea" style={estilos.linea}>{item.texto}</Text>}
        ListEmptyComponent={<Text nativeID="vacia" style={estilos.linea}>La carta está vacía</Text>}
        style={{ flex: 1 }}
      />
      <View style={estilos.fila}>
        <TextInput testID="escribir" accessibilityLabel="Escribir una línea" value={linea} onChangeText={setLinea} onSubmitEditing={enviar} placeholder="Escribí una línea" style={estilos.campo} />
        <Pressable testID="sumar" accessibilityRole="button" accessibilityLabel="Sumar la línea" onPress={enviar} style={estilos.boton}>
          <Text style={estilos.botonTexto}>＋</Text>
        </Pressable>
      </View>
      <Text nativeID="firma" style={estilos.linea}>{lineas.length} líneas · Vex</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 16, gap: 8, backgroundColor: '#0b1020' },
  titulo: { fontSize: 20, fontWeight: 'bold', color: '#67e8f9' },
  linea: { color: '#e2e8f0', paddingVertical: 4 },
  fila: { flexDirection: 'row', gap: 8 },
  campo: { flex: 1, padding: 8, borderWidth: 1, borderColor: '#334155', borderRadius: 8, color: '#e2e8f0' },
  boton: { paddingHorizontal: 16, justifyContent: 'center', borderRadius: 8, backgroundColor: '#22d3ee' },
  botonTexto: { color: '#0b1020', fontWeight: 'bold' },
});
```

### ¿Para qué sirve?

Para llevar lo que aprendiste al aparato que todos tienen en el bolsillo. Una sola app, escrita una vez, anda en Android, en iPhone y en la web.

### Errores habituales

**Goblin: la pieza a medio pasar.** Un `div` o un `onClick` que quedaron: TypeScript (o el espejo) los avisa.

**El celular en otra red.** Expo Go no encuentra la compu: misma wifi.

**Sin `export default` en `App.tsx`.** Expo no tiene con qué arrancar.

### Referencias

- [Crear tu primera app con Expo](https://docs.expo.dev/tutorial/create-your-first-app/) (en inglés).
- [Expo Go](https://expo.dev/go) (en inglés).

### Micro-misión R07-N05-P1 · Una pieza de Prismalia, al espejo

```meta
lugar: El Muelle de los Espejos
personajes: Vex, Gheco, Tomi
criatura: goblin
carta: Pasar una pieza | div → View · p → Text · button → Pressable · onClick → onPress · className → style
recompensa: xp 10, oro 10
```

#### Escena
Tomi bajó al Muelle con su primer contador, el de Prismalia, y quiere verlo en un espejo. Pero está escrito para la web: el espejo no lo muestra en el celular.

#### Gheco sugiere
Pasar una pieza de la web a React Native es cambiar las piezas de base, como en la tabla de R07-N01:

- `div` → `View`, `p` → `Text`, `button` → `Pressable` (con un `Text` adentro);
- `onClick` → `onPress`, `id` → `nativeID` (o `testID`);
- `className` → `style`, con `StyleSheet.create`.

El estado (`useState`) **no se toca**.

#### Desafío
Pasá el contador de Tomi a React Native.

#### Pasos
1. Importá `View`, `Text`, `Pressable` y `StyleSheet` de `'react-native'`.
2. Cambiá cada pieza de la web por la suya: el `p` con `nativeID="cuenta"` y el botón con `testID="sumar"`.
3. Pasá el `className` a un estilo `contador: { padding: 16, gap: 8 }`.
4. Tocá **Ejecutar**: se toca **Sumar** dos veces.

#### Eventos
```
click [data-testid=sumar]
click [data-testid=sumar]
```

#### Estado
```
#cuenta
.celular #
```

#### Código inicial
```tsx
import { useState } from 'react';

// El contador de Tomi, como se escribió en Prismalia (la web)
export default function Contador() {
  const [cuenta, setCuenta] = useState(0);

  return (
    <div className="contador">
      <p id="cuenta">Cuenta: {cuenta}</p>
      <button id="sumar" onClick={() => setCuenta(cuenta + 1)}>Sumar</button>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
#cuenta: Cuenta: 2
.celular #: 1
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

// El mismo contador, en el idioma de los espejos
export default function Contador() {
  const [cuenta, setCuenta] = useState(0);

  return (
    <View style={estilos.contador}>
      <Text nativeID="cuenta">Cuenta: {cuenta}</Text>
      <Pressable testID="sumar" accessibilityRole="button" onPress={() => setCuenta(cuenta + 1)}>
        <Text>Sumar</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  contador: { padding: 16, gap: 8 },
});
```

#### Al superarla
El contador de Tomi aparece en el celular del espejo y cuenta igual que siempre. —¡Es el mío! —grita Tomi—. ¡En un celular!

#### Imagen
- Un espejo del Muelle con el contador de Tomi adentro de un celular.
- Tomi (chico de 11, buzo celeste con capucha y auriculares) salta; un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N05-P2 · Modo noche

```meta
lugar: El Muelle de los Espejos
personajes: Vex, Gheco, Zus
carta: Switch | el interruptor del celular · value y onValueChange · como una casilla, pero con forma de llave
recompensa: xp 10, oro 10
```

#### Escena
Cae la noche sobre el Muelle y los espejos encandilan. Zus quiere un interruptor de **modo noche**.

#### Gheco sugiere
Los celulares tienen una pieza para prender y apagar: el `Switch` (un interruptor). Funciona como un campo controlado: `value` es si está prendido y `onValueChange` avisa el valor nuevo (`true` o `false`), así que se le puede pasar `setNoche` directo:

```tsx
<View style={estilos.fila}>
  <Text style={[estilos.texto, noche && estilos.textoNoche]}>Modo noche</Text>
  <Switch testID="noche" accessibilityLabel="Modo noche" value={noche} onValueChange={setNoche} />
</View>
```

#### Desafío
Agregá el interruptor del modo noche.

#### Pasos
1. Importá `Switch`.
2. Donde dice `// acá`, escribí la fila de arriba.
3. Tocá **Ejecutar**: se prende el interruptor.

#### Eventos
```
click [data-testid=noche] input
```

#### Estado
```
#modo
estilo #pantalla { background-color }
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';

export default function Ajustes() {
  const [noche, setNoche] = useState(false);

  return (
    <View nativeID="pantalla" style={[estilos.pantalla, noche && estilos.pantallaNoche]}>
      {/* acá: un Switch para el modo noche */}
      <Text nativeID="modo" style={[estilos.texto, noche && estilos.textoNoche]}>{noche ? 'De noche en el Muelle' : 'De día en el Muelle'}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 16, gap: 12, backgroundColor: '#f8fafc' },
  pantallaNoche: { backgroundColor: '#0b1020' },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  texto: { color: '#0f172a' },
  textoNoche: { color: '#e2e8f0' },
});
```

#### Salida esperada
```
── Estado ──
#modo: De noche en el Muelle
estilo #pantalla { background-color }: rgb(11, 16, 32)
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';

export default function Ajustes() {
  const [noche, setNoche] = useState(false);

  return (
    <View nativeID="pantalla" style={[estilos.pantalla, noche && estilos.pantallaNoche]}>
      <View style={estilos.fila}>
        <Text style={[estilos.texto, noche && estilos.textoNoche]}>Modo noche</Text>
        <Switch testID="noche" accessibilityLabel="Modo noche" value={noche} onValueChange={setNoche} />
      </View>
      <Text nativeID="modo" style={[estilos.texto, noche && estilos.textoNoche]}>{noche ? 'De noche en el Muelle' : 'De día en el Muelle'}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 16, gap: 12, backgroundColor: '#f8fafc' },
  pantallaNoche: { backgroundColor: '#0b1020' },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  texto: { color: '#0f172a' },
  textoNoche: { color: '#e2e8f0' },
});
```

#### Al superarla
Los espejos bajan el brillo. Zus suspira, aliviado: —Mis ojos de vidrio te lo agradecen.

#### Imagen
- el Muelle de los Espejos (un muelle de vidrio al borde de la nube de Prismalia, con espejos rectangulares de esquinas redondeadas parados sobre el agua; abajo, a lo lejos, islas) de noche, con los espejos en modo oscuro; un interruptor de luz prendido.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) aliviado.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N05-P3 · La pieza con la que arranca

```meta
lugar: El Muelle de los Espejos
personajes: Vex, Gheco, Jexa
criatura: ogre
carta: App.tsx | Expo arranca por App.tsx · su export default es la app · como el App.tsx de Vite
recompensa: xp 15, monedas 3
```

#### Escena
Jexa le muestra a Vex cómo se arma una app de las islas desde cero. Hay un archivo `App.tsx` con una pieza… pero el espejo dice que no hay nada para dibujar.

#### Gheco sugiere
Con **Expo** (la herramienta para armar y probar apps de React Native en tu compu y en tu celular; está abajo, en la explicación), una app nueva arranca por el archivo `App.tsx`: su `export default` **es** la app, como en los proyectos de Vite. Si la pieza no se exporta, Expo no tiene qué mostrar:

```tsx
export default function App() {
  …
}
```

#### Desafío
Hacé que la app tenga con qué arrancar.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Agregá `export default` delante de `function App()`.
3. Tocá **Ejecutar**.

#### Estado
```
#hola
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

// App.tsx: la pieza con la que arranca una app de Expo
function App() {
  return (
    <View nativeID="pantalla" style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text nativeID="hola">Hola desde mi celular</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#hola: Hola desde mi celular
```

#### Solución
```tsx
import { View, Text } from 'react-native';

// App.tsx: la pieza con la que arranca una app de Expo
export default function App() {
  return (
    <View nativeID="pantalla" style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text nativeID="hola">Hola desde mi celular</Text>
    </View>
  );
}
```

#### Al superarla
El espejo muestra *Hola desde mi celular*. —Así empieza cada app de las islas —dice Jexa—. Con una pieza y un `export default`.

#### Imagen
- Un espejo con un *Hola* en el centro; un ogro de estática con un archivo sin firmar.
- Jexa (medusa gigante de luz violeta con borde cian) señala el espejo.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R07-N05-P4 · La carta para las islas

```meta
lugar: El Muelle de los Espejos, al amanecer
personajes: Vex, Gheco, Jexa, Zus, Reacta
carta: Todo junto | View, Text, TextInput, Pressable, FlatList y StyleSheet · el estado de siempre · una app entera de celular
recompensa: xp 30, oro 20
```

#### Escena
Vex quiere escribirle a quien tiene los *Planos de piezas*, del otro lado. Arma una app para escribir la carta, línea por línea. Todo está, salvo lo que hace el botón **＋**.

#### Gheco sugiere
Es lo de siempre, con las piezas del celular: si hay texto, sumá una línea **nueva** (una copia del arreglo, con un `id` para la `key` de la `FlatList`) y vaciá el campo:

```tsx
function enviar() {
  const texto = linea.trim();
  if (!texto) return;
  setLineas([...lineas, { id: String(lineas.length + 1), texto }]);
  setLinea('');
}
```

#### Desafío
Hacé que la carta sume sus líneas.

#### Pasos
1. Completá `enviar`.
2. Tocá **Ejecutar**: Vex escribe dos líneas.

#### Eventos
```
escribir [data-testid=escribir] Soy Vex, de Prismalia.
click [data-testid=sumar]
escribir [data-testid=escribir] Creo que tenés algo mío.
click [data-testid=sumar]
```

#### Estado
```
[data-testid=linea] #
#firma
#vacia
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';

type Linea = { id: string; texto: string };

export default function Carta() {
  const [linea, setLinea] = useState('');
  const [lineas, setLineas] = useState<Linea[]>([]);

  function enviar() {
    // acá: si hay texto, sumá la línea a la carta y vaciá el campo
  }

  return (
    <View style={estilos.pantalla}>
      <Text nativeID="para" accessibilityRole="header" style={estilos.titulo}>Para la Tejedora de las islas</Text>
      <FlatList
        data={lineas}
        keyExtractor={(l) => l.id}
        renderItem={({ item }) => <Text testID="linea" style={estilos.linea}>{item.texto}</Text>}
        ListEmptyComponent={<Text nativeID="vacia" style={estilos.linea}>La carta está vacía</Text>}
        style={{ flex: 1 }}
      />
      <View style={estilos.fila}>
        <TextInput testID="escribir" accessibilityLabel="Escribir una línea" value={linea} onChangeText={setLinea} onSubmitEditing={enviar} placeholder="Escribí una línea" style={estilos.campo} />
        <Pressable testID="sumar" accessibilityRole="button" accessibilityLabel="Sumar la línea" onPress={enviar} style={estilos.boton}>
          <Text style={estilos.botonTexto}>＋</Text>
        </Pressable>
      </View>
      <Text nativeID="firma" style={estilos.linea}>{lineas.length} líneas · Vex</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 16, gap: 8, backgroundColor: '#0b1020' },
  titulo: { fontSize: 20, fontWeight: 'bold', color: '#67e8f9' },
  linea: { color: '#e2e8f0', paddingVertical: 4 },
  fila: { flexDirection: 'row', gap: 8 },
  campo: { flex: 1, padding: 8, borderWidth: 1, borderColor: '#334155', borderRadius: 8, color: '#e2e8f0' },
  boton: { paddingHorizontal: 16, justifyContent: 'center', borderRadius: 8, backgroundColor: '#22d3ee' },
  botonTexto: { color: '#0b1020', fontWeight: 'bold' },
});
```

#### Salida esperada
```
── Estado ──
[data-testid=linea] #: 2
#firma: 2 líneas · Vex
#vacia: (no hay)
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';

type Linea = { id: string; texto: string };

export default function Carta() {
  const [linea, setLinea] = useState('');
  const [lineas, setLineas] = useState<Linea[]>([]);

  function enviar() {
    const texto = linea.trim();
    if (!texto) return;
    setLineas([...lineas, { id: String(lineas.length + 1), texto }]);
    setLinea('');
  }

  return (
    <View style={estilos.pantalla}>
      <Text nativeID="para" accessibilityRole="header" style={estilos.titulo}>Para la Tejedora de las islas</Text>
      <FlatList
        data={lineas}
        keyExtractor={(l) => l.id}
        renderItem={({ item }) => <Text testID="linea" style={estilos.linea}>{item.texto}</Text>}
        ListEmptyComponent={<Text nativeID="vacia" style={estilos.linea}>La carta está vacía</Text>}
        style={{ flex: 1 }}
      />
      <View style={estilos.fila}>
        <TextInput testID="escribir" accessibilityLabel="Escribir una línea" value={linea} onChangeText={setLinea} onSubmitEditing={enviar} placeholder="Escribí una línea" style={estilos.campo} />
        <Pressable testID="sumar" accessibilityRole="button" accessibilityLabel="Sumar la línea" onPress={enviar} style={estilos.boton}>
          <Text style={estilos.botonTexto}>＋</Text>
        </Pressable>
      </View>
      <Text nativeID="firma" style={estilos.linea}>{lineas.length} líneas · Vex</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 16, gap: 8, backgroundColor: '#0b1020' },
  titulo: { fontSize: 20, fontWeight: 'bold', color: '#67e8f9' },
  linea: { color: '#e2e8f0', paddingVertical: 4 },
  fila: { flexDirection: 'row', gap: 8 },
  campo: { flex: 1, padding: 8, borderWidth: 1, borderColor: '#334155', borderRadius: 8, color: '#e2e8f0' },
  boton: { paddingHorizontal: 16, justifyContent: 'center', borderRadius: 8, backgroundColor: '#22d3ee' },
  botonTexto: { color: '#0b1020', fontWeight: 'bold' },
});
```

#### Al superarla
Vex toca el último **＋** y la carta se dobla sola, como un pájaro de luz, y baja volando hacia las islas.

Al rato, el espejo más grande del Muelle se enciende. Del otro lado, entre las islas, alguien teje: una figura celeste, de espaldas, con hilos de luz que van y vienen entre los espejos. No se da vuelta. Pero los hilos escriben, en el espejo, una sola línea:

*«Los planos los tengo yo. Lo que te falta no se fabrica: se lleva en el bolsillo. Te espero en el Archipiélago.»*

Vex se toca el hueco del pecho. Tiene la forma exacta del espejo.

Jexa la abraza con todos los tentáculos. —Fuiste mi mejor pieza —le dice—. Andá. La luz baja; los avisos suben… y vos, ahora, cruzás.

#### Imagen
- el Muelle de los Espejos (un muelle de vidrio al borde de la nube de Prismalia, con espejos rectangulares de esquinas redondeadas parados sobre el agua; abajo, a lo lejos, islas) al amanecer; en el espejo más grande, del otro lado, una figura celeste de espaldas que teje hilos de luz entre las islas.
- Una carta de luz que vuela hacia las islas.
- Jexa (medusa gigante de luz violeta con borde cian) abraza a Vex con los tentáculos; Zus (dron redondo de vidrio y latón, un ojo ámbar) y Gheco miran.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian), con la mano en el hueco del pecho, que tiene la forma del espejo.
