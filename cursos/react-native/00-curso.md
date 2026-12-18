# CURSO

```meta
slug: react-native
titulo: React Native: el Archipiélago de los Espejos
lenguaje: react
nivel: intermedio
descripcion_corta: Apps de celular con React Native y Expo: la pantalla del celular, tocar y escribir, listas, navegación, sin señal, sensores y publicar.
precio_raiz: 10
dias_abono: 30
destacado: no
proximamente: no
publicado: no
micromisiones_completan: si
requiere: react:R07-N01
```

### Descripción

Aprendé a hacer **aplicaciones de celular** con **React Native** y **Expo**: lo mismo que se usa para muchas apps de verdad, en Android y en iPhone, con una sola forma de escribirlas.

Hace falta haber llegado al **Muelle de los Espejos** del curso de React (Prismalia): ahí se ven las piezas básicas de React Native. Acá se sigue desde ese punto, y lo que se usa de React se muestra y se enlaza.

Abajo de la nube de Prismalia está **el Archipiélago de los Espejos**: islas unidas por puentes, donde cada habitante lleva un **espejo de bolsillo**. Lo que se ve en un espejo no se pinta: **se teje**, y cuando algo cambia, se vuelve a tejer solo. **Vex**, la androide de Prismalia, baja en barca a buscar lo único que le falta: lo que va en el hueco de su pecho.

Cada app corre acá mismo, en tu navegador, en un **celular de mentira**, el Espejo: se toca, se escribe, se gira, tiene botón de atrás, se queda sin señal y simula la cámara, la ubicación, la vibración y los sensores. Las micro-misiones se comprueban solas y te dan **perlas** para abrir el siguiente nodo. Cada isla termina con un **jefe**.

> Qué hace falta: nada para empezar. Para llevar la app a tu celular, **Node.js** en la compu y la app **Expo Go** en el celular (Android o iPhone). Se explica en la Clase 0.

### Temario

- Del navegador al celular: Expo, Expo Go y la primera app entera
- La pantalla del celular: zona segura, barra de arriba, girar, Flexbox a fondo, imágenes, listas que se deslizan y ventanas
- Tocar y escribir: botones de verdad, formularios de celular, listas grandes y por qué se vuelven lentas
- Una app de verdad: navegación con Expo Router, guardar en el celular y funcionar sin señal
- Lo que hace distinto a un celular: animaciones, gestos, vibrar, voz, permisos, cámara y ubicación, avisos, pruebas y publicar

# DICCIONARIO

| clave | singular | plural | género | descripción | historia | ámbito |
|---|---|---|---|---|---|---|
| coin.course | perla | perlas | f | La moneda del Archipiélago: una perla chiquita que guarda adentro un hilo de luz. Se gana superando las micro-misiones más difíciles y abre los nodos del curso. | | curso |
| mentor.name | Reacta | | f | La Tejedora de Espejos: una araña de cristal celeste que teje con hilos de luz los espejos de todas las islas. | Reacta es una araña del tamaño de un carro, de cristal celeste, redondeada y amable, con ojos grandes como anteojos y ocho patas finas como agujas de tejer. Vive en el centro del Archipiélago y teje los espejos de bolsillo de todas las islas. Hace años tiene prestados los *Planos de piezas* de la Biblioteca de Prismalia, y cada tanto se acuerda con vergüenza. Repite siempre lo mismo: **no se pinta: se teje**. | curso |
| world.region | el Archipiélago de los Espejos | | m | La región del mundo cuya lengua arcana es React Native. | | curso |
| story.course_intro | Bienvenida al Archipiélago | | f | | La barca toca el muelle de madera del Faro y se queda quieta. {heroe} baja, con la capa de neón mojada por el rocío. Arriba, en el cielo, el resplandor de Prismalia se despide. En el pecho, el hueco rectangular sigue vacío.<br><br>Un farero viejo le da un **marco de espejo** vacío. —Acá todos llevan uno —dice—. Lo que se ve en el espejo no se pinta: se teje. Desde el centro de las islas llega volando un hilo de luz celeste, se enreda en el marco y escribe una palabra: *Hola*. Es {mentor}, la Tejedora. —Cada isla te va a dar un hilo —le dice—. Las micro-misiones más difíciles te dan perlas para cruzar a la siguiente. | curso |
| story.branch_completed | ¡La isla se enciende! | | f | | Los faros de la isla se prenden uno detrás del otro. {mentor} estira una pata y teje un hilo nuevo en el espejo del bolsillo de {heroe}. —Este no lo tenías —dice. El espejo brilla un poco más. | curso |
| story.course_completed | ¡Dominaste la lengua de las islas! | | f | | El Dragón del Archipiélago baja la cabeza y deja en la mano de {heroe} el espejo terminado. {heroe} lo acerca al pecho: entra justo en el hueco y se enciende como una pantalla. Por primera vez, se siente completa. {mentor} le teje una capa nueva, corta, de hilos de luz. —Ahora sí —dice—. Andá a devolver los planos, que me van a cobrar la multa. | curso |
| story.portal_piece | El portal que refleja | | m | La pieza del misterio del portal que se lee al terminar este curso (Mis Crónicas). | Cuando el espejo entra en el pecho de Vex, el plano grabado en su espalda se enciende entero. Y el portal, por primera vez, **refleja**: del otro lado se ve una mano que sostiene un espejo de bolsillo igual al suyo. Nadie sabe de quién es. | curso |
| beast.slime | slime | slimes | m | Nace de la escritura del JSX: una etiqueta sin cerrar, dos piezas sueltas en el `return`. | Los slimes del Archipiélago son gotas de agua de mar con espuma, que se meten entre las piezas cuando una etiqueta queda sin cerrar. El compilador los ve antes que nadie. | curso |
| beast.goblin | goblin | goblins | m | Nace de lo que está en el lugar equivocado: un texto suelto fuera de un `Text`, un tipo que no encaja. | Los goblins del Archipiélago son pescadores de algas que dejan las cosas donde no van: un texto tirado en el medio de una caja. En el celular, eso tira la app (`Text strings must be rendered within a <Text> component`). | curso |
| beast.skeleton | esqueleto | esqueletos | m | Nace de lo que no existe: una pieza que no se importó o un nombre mal escrito. | Los esqueletos del Archipiélago son de coral blanco: piezas que alguien nombra pero que nunca llegaron a la isla (`Element type is invalid… got: undefined`). | curso |
| beast.orc | orco | orcos | m | Nace de las listas: sin `key` o sin `keyExtractor`, leer adentro de algo que no está. | Los orcos del Archipiélago reman en fila. Cuando las filas de una lista no tienen nombre propio, la lista no sabe cuál es cuál y el orco las mezcla. | curso |
| beast.ogre | ogro | ogros | m | Nace del estado mal tratado: modificarlo en vez de copiarlo, y la pantalla no cambia. | El ogro del Archipiélago cambia las redes a escondidas. La pieza cambió, pero nadie avisó, y el espejo sigue mostrando lo de antes. | curso |
| beast.troll | troll | trolls | m | Nace de los dibujos sin fin: `Too many re-renders`, efectos que no se limpian. | El troll del Archipiélago es una ola que no para de romper: la pantalla se teje, se desteje y se vuelve a tejer, sin descanso. | curso |
| beast.dragon | dragón | dragones | m | Guardián de los jefes: una app entera que hay que arreglar truco por truco. | Los jefes del Archipiélago no se vencen de un golpe: se arreglan hilo por hilo, y cuando el último se teje bien, se calman. | curso |

## R00-N01 · Clase 0 · Hola, Archipiélago

```meta
tipo: raiz
criatura: goblin
temas: rn.expo, react.native
usa: react.componentes, react.estado, react.eventos
```

### Crónica

La barca toca el muelle de madera y se queda quieta. Vex baja con cuidado: la capa de neón está mojada por el rocío y Vatio, el lince de cristal, salta detrás de ella. Arriba, en el cielo, el resplandor de Prismalia se ve chiquito. Jexa baja un tentáculo por última vez, le toca la frente y se va.

En la punta del muelle hay un **faro** blanco. Lo cuida **Anselmo**, un farero de barba blanca y gorra de lana, que la mira sin sorprenderse. —Otra que baja de las nubes —dice—. Tomá. Acá todos llevan uno. Le da un **marco de espejo** vacío, rectangular, de esquinas redondeadas: la misma forma que el hueco de su pecho.

Desde el centro de las islas llega volando un hilo de luz celeste. Se enreda en el marco y, adentro, aparece una palabra: *Hola*. —Es Reacta, la Tejedora —dice Anselmo—. Te está esperando. Pero primero, aprendé a tejer.

Sobre el marco se enciende un gecko de luz con antiparras: **Gheco**. —Lo que sabés de Prismalia viaja —dice—. Arranquemos por ahí.

### Objetivos

- Repasar lo del Muelle de los Espejos (React, R07): `View`, `Text`, `Pressable`, `TextInput`, `StyleSheet` y el estado.
- Saber qué son **Expo** y **Expo Go**, y cómo se lleva la app al celular de verdad.
- Escribir la primera app entera del Archipiélago, en un archivo `.tsx`.
- Leer la **pantalla roja** del celular cuando algo se rompe.

### Antes de empezar

- El Muelle de los Espejos del curso de React (R07): ahí se ven `View` y `Text`, tocar y escribir, los estilos, las listas y la pila de pantallas. Acá se repasan rápido.

### Explicación

#### Lo que ya sabés
Una app de **React Native** es React: piezas, props, estado y hooks. Lo que cambia son las piezas de la pantalla, que se importan de `'react-native'`:

| En la web | En el celular | Lo viste en |
|---|---|---|
| `<div>` | `<View>` | React, R07-N01 |
| `<p>`, `<h1>`, `<span>` | `<Text>` (todo texto va adentro de un `Text`) | React, R07-N01 |
| `<button onClick>` | `<Pressable onPress>` | React, R07-N02 |
| `<input onChange>` | `<TextInput onChangeText>` | React, R07-N02 |
| CSS | `StyleSheet.create` y Flexbox (en columna) | React, R07-N03 |
| `map` en un `<ul>` | `FlatList` | React, R07-N04 |

#### Expo y Expo Go
**Expo** es un conjunto de herramientas que arma el proyecto de React Native por vos: no hace falta instalar Android Studio ni nada de iPhone para empezar. **Expo Go** es una app gratis que se baja en el celular (de Google Play o del App Store): escanea un código QR que muestra la compu y abre tu app en el celular, al instante.

#### Requisitos: qué instalar para llevar la app al celular
Para hacer las micro-misiones **no hace falta instalar nada**: todo corre en el navegador. Esto es **para cuando quieras abrir tu app en tu propio celular** (con el botón **Llevala a tu celular**) o crear un proyecto tuyo. Son dos cosas:

**1. Node.js en la compu** (versión 22 o más nueva). Node.js es el programa que hace andar las herramientas de Expo en tu compu; trae **npm** y **npx**, los comandos que bajan e instalan lo que el proyecto necesita.
- **Windows:** entrá a [nodejs.org](https://nodejs.org), bajá la versión **LTS** (el instalador `.msi`) e instalala dejando todo lo que viene marcado.
- **Linux:** en [nodejs.org/es/download](https://nodejs.org/es/download) elegí Linux y **nvm**, y copiá en la terminal los comandos que aparecen. (Ojo: `sudo apt install nodejs` en Ubuntu instala una versión vieja que no alcanza.)
- **Para comprobar que quedó:** abrí **PowerShell** (Windows) o la **terminal** (Linux) y escribí `node -v`. Tiene que aparecer un número como `v22.…` o más alto.

**2. Expo Go en el celular** (gratis). Es la app que abre tu proyecto en el celular sin publicarlo.
- **Android:** buscá **Expo Go** en Google Play. **iPhone:** en el App Store. También está en [expo.dev/go](https://expo.dev/go).
- La compu y el celular tienen que estar **en la misma red wifi**.

**Para crear un proyecto tuyo**, con todo eso instalado, en PowerShell o en la terminal:

```bash
npx create-expo-app@latest mi-app
cd mi-app
npx expo start
```

- `npx create-expo-app@latest mi-app` arma una carpeta `mi-app` con un proyecto de React Native listo (la primera vez tarda unos minutos y necesita internet).
- `cd mi-app` entra a esa carpeta.
- `npx expo start` arranca el proyecto y muestra un **código QR**. Lo escaneás con Expo Go (en Android) o con la cámara (en iPhone), y la app se abre en tu celular.

Si la red de la escuela no deja conectar el celular con la compu, probá `npx expo start --tunnel`.

#### El Espejo
Acá no hace falta nada de eso: la app corre en el **Espejo**, un celular Android de mentira, al lado del editor. Tiene botón **◁ Atrás**, **⟳ Girar** y **📶 Señal**, y simula la cámara, la ubicación y los sensores. Más adelante, con **Llevala a tu celular**, te bajás el proyecto armado para abrirlo con Expo Go.

#### La pantalla roja
Cuando algo se rompe, el celular muestra una **pantalla roja** con el error (en Expo se ve igual). El Espejo te dice además qué criatura es y qué quiere decir, en castellano.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Faro() {
  const [barcas, setBarcas] = useState(0);

  return (
    <View style={estilos.pantalla}>
      <Text style={estilos.titulo}>El Faro del Muelle</Text>
      <Text>Barcas amarradas: {barcas}</Text>
      <Pressable style={estilos.boton} onPress={() => setBarcas(barcas + 1)}>
        <Text style={estilos.botonTexto}>Llegó una barca</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 24, gap: 12, backgroundColor: '#e0f2fe' },
  titulo: { fontSize: 24, fontWeight: 'bold' },
  boton: { padding: 12, borderRadius: 8, backgroundColor: '#0369a1' },
  botonTexto: { color: 'white', textAlign: 'center' },
});
```

### ¿Para qué sirve?

Con React Native se hacen apps de celular de verdad, para Android y iPhone a la vez, con lo que ya sabés de React. Muchas apps conocidas están hechas así.

### Errores habituales

**Goblin: texto suelto.** En un celular, un texto afuera de un `Text` tira la app: `Text strings must be rendered within a <Text> component`.

**Esqueleto: una pieza sin importar.** Si usás `Pressable` y no lo importaste de `'react-native'`, el compilador avisa que no existe.

**`onClick` en vez de `onPress`.** En el celular no se hace clic: se toca.

### Referencias

- [Expo: crear tu primera app](https://docs.expo.dev/get-started/create-a-project/) (en inglés).
- [Expo Go](https://expo.dev/go) (en inglés): la app para probar en el celular.
- [React Native: conceptos básicos](https://reactnative.dev/docs/getting-started) (en inglés).

### Micro-misión R00-N01-P1 · El marco vacío

```meta
lugar: El Faro del Muelle
personajes: Vex, Gheco, Anselmo
carta: La primera app | export default function App() · View y Text de 'react-native' · todo texto en un Text
recompensa: xp 10, oro 10
```

#### Escena
Anselmo le da a Vex un marco de espejo vacío. —Escribile algo —dice—. Lo que escribas, el espejo lo teje.

#### Gheco sugiere
Una app de React Native es una pieza de React que se **exporta** con `export default`: es la que el celular muestra primero. Las piezas de la pantalla vienen de `'react-native'`:

```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View>
      <Text>Hola</Text>
    </View>
  );
}
```

`View` es una caja (como un `div`) y `Text` es un texto. Lo viste en el Muelle de los Espejos (React, R07-N01). `nativeID` es el nombre de una pieza, como el `id` de la web.

#### Desafío
Hacé que el espejo diga *Hola, Archipiélago*.

#### Pasos
1. Adentro del `Text`, en lugar de `___`, escribí `Hola, Archipiélago`.
2. Tocá **Ejecutar**: el texto aparece en el celular.

#### Estado
```
#saludo
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="saludo">___</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#saludo: Hola, Archipiélago
```

#### Solución
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="saludo">Hola, Archipiélago</Text>
    </View>
  );
}
```

#### Al superarla
El marco se llena de luz y aparece la frase, tejida con hilos finísimos. Anselmo asiente. —Así se empieza —dice.

#### Imagen
- El Faro del Muelle: un muelle de madera con barcas amarradas, un faro blanco y el mar color pizarra; arriba, en el cielo, el resplandor de Prismalia.
- Anselmo (farero de unos 70 años, barba blanca corta, gorra de lana azul, pulóver de cuello alto e impermeable amarillo cerrado) le da a Vex un marco de espejo.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) con el marco en la mano, que muestra un «Hola»; Gheco y Vatio (lince de cristal).

### Micro-misión R00-N01-P2 · El texto que se cae

```meta
lugar: El Faro del Muelle
personajes: Vex, Gheco, Anselmo
criatura: goblin
carta: La pantalla roja | Text strings must be rendered within a <Text> component · el texto suelto tira la app · se mete en un Text
recompensa: xp 10, oro 10
```

#### Escena
Vex escribe el cartel del faro. El espejo se pone **rojo** de golpe. Un goblin pescador de algas se ríe en el borde del marco: dejó un texto tirado en el medio de la caja.

#### Gheco sugiere
En un celular, **todo texto va adentro de un `Text`**. Un texto suelto en un `View` tira la app, y aparece la **pantalla roja**:

```
Text strings must be rendered within a <Text> component
```

(«Los textos tienen que ir adentro de un componente `Text`».) Se arregla envolviéndolo:

```tsx
<View>
  <Text>Faro encendido</Text>
</View>
```

#### Desafío
Arreglá el cartel para que la app no se caiga.

#### Pasos
1. Tocá **Ejecutar** y mirá la pantalla roja.
2. Envolvé el texto suelto en un `<Text nativeID="estado">`.
3. Ejecutá de nuevo.

#### Estado
```
#estado
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, gap: 8 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold' }}>El Faro del Muelle</Text>
      Faro encendido
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#estado: Faro encendido
```

#### Solución
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, gap: 8 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold' }}>El Faro del Muelle</Text>
      <Text nativeID="estado">Faro encendido</Text>
    </View>
  );
}
```

#### Al superarla
La pantalla roja se apaga y el cartel aparece. El goblin se tira al agua, ofendido. —En las islas, cada cosa en su lugar —dice Anselmo.

#### Imagen
- El marco de espejo pasa de rojo a encendido; un goblin pescador de algas (criatura de estática verde con un sombrero de paja) se tira al agua desde el borde del muelle.
- Anselmo (farero de barba blanca, gorra azul e impermeable amarillo cerrado) se ríe.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho, chaqueta obsidiana) y Gheco.

### Micro-misión R00-N01-P3 · Las barcas del muelle

```meta
lugar: El Faro del Muelle
personajes: Vex, Gheco, Anselmo
carta: Tocar | Pressable con onPress · el estado con useState · testID para encontrarlo
recompensa: xp 10, oro 10
```

#### Escena
Anselmo cuenta las barcas que amarran con palitos en la pared del faro. —¿Y si el espejo las contara? —pregunta Vex.

#### Gheco sugiere
Para algo que se **toca**, en React Native se usa `Pressable`, con `onPress` (en el celular no hay clic). Lo que cambia se guarda en el **estado**, con `useState`, como en Prismalia:

```tsx
const [barcas, setBarcas] = useState(0);

<Pressable testID="llego" onPress={() => setBarcas(barcas + 1)}>
  <Text>Llegó una barca</Text>
</Pressable>
```

`testID` es el nombre del botón para las pruebas (y para tocarlo desde la comprobación). Lo viste en React, R07-N02.

#### Desafío
Hacé que el botón sume una barca cada vez que se toca.

#### Pasos
1. En `onPress`, en lugar de `___`, escribí `() => setBarcas(barcas + 1)`.
2. Tocá **Ejecutar**: llegan tres barcas.

#### Eventos
```
tocar #llego
tocar #llego
tocar #llego
```

#### Estado
```
#barcas
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [barcas, setBarcas] = useState(0);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="barcas">Barcas amarradas: {barcas}</Text>
      <Pressable testID="llego" onPress={___} style={{ padding: 12, backgroundColor: '#0369a1', borderRadius: 8 }}>
        <Text style={{ color: 'white' }}>Llegó una barca</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#barcas: Barcas amarradas: 3
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [barcas, setBarcas] = useState(0);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="barcas">Barcas amarradas: {barcas}</Text>
      <Pressable testID="llego" onPress={() => setBarcas(barcas + 1)} style={{ padding: 12, backgroundColor: '#0369a1', borderRadius: 8 }}>
        <Text style={{ color: 'white' }}>Llegó una barca</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
El espejo cuenta: *3*. Anselmo mira los palitos de la pared, después el espejo, y guarda la tiza en el bolsillo. —Bueno —dice—. Esto es más cómodo.

#### Imagen
- La pared del faro llena de palitos de tiza; tres barcas que amarran en el muelle.
- Anselmo (farero de barba blanca, gorra azul e impermeable amarillo cerrado) guarda la tiza.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) con el marco que muestra un contador; Gheco.

### Micro-misión R00-N01-P4 · El nombre en la bitácora

```meta
lugar: El Faro del Muelle
personajes: Vex, Gheco, Anselmo
carta: Escribir | TextInput con value y onChangeText · el texto queda en el estado · placeholder
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Anselmo anota en la bitácora el nombre de cada barca que llega, pero la humedad le corre la tinta. Vex quiere que el espejo lo anote.

#### Gheco sugiere
Para escribir, `TextInput`. El texto se guarda en el estado: `value` es lo que muestra y `onChangeText` recibe el texto nuevo cada vez que cambia (directamente el texto, sin `event.target.value`):

```tsx
const [nombre, setNombre] = useState('');

<TextInput value={nombre} onChangeText={setNombre} placeholder="Nombre de la barca" />
```

`placeholder` es el texto gris que se ve cuando el campo está vacío. Lo viste en React, R07-N02.

#### Desafío
Hacé que el cartel muestre el nombre que se escribe.

#### Pasos
1. En el `TextInput`, agregá `value={nombre}` y `onChangeText={setNombre}`.
2. Tocá **Ejecutar**: se escribe *La Gaviota*.

#### Eventos
```
escribir #nombre La Gaviota
```

#### Estado
```
#anotada
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

export default function App() {
  const [nombre, setNombre] = useState('');

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput testID="nombre" placeholder="Nombre de la barca" style={{ borderWidth: 1, padding: 8, borderRadius: 8 }} />
      <Text nativeID="anotada">Anotada: {nombre}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#anotada: Anotada: La Gaviota
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

export default function App() {
  const [nombre, setNombre] = useState('');

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput testID="nombre" value={nombre} onChangeText={setNombre} placeholder="Nombre de la barca" style={{ borderWidth: 1, padding: 8, borderRadius: 8 }} />
      <Text nativeID="anotada">Anotada: {nombre}</Text>
    </View>
  );
}
```

#### Al superarla
*Anotada: La Gaviota.* La tinta del espejo no se corre con la humedad. Anselmo cierra la bitácora de papel y la mira con un poco de pena.

#### Imagen
- La bitácora de papel de Anselmo, con la tinta corrida por la humedad, sobre una mesa del faro.
- Anselmo (farero de barba blanca, gorra azul e impermeable amarillo cerrado) mira el espejo.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) escribe en el marco: *La Gaviota*; Gheco.

### Micro-misión R00-N01-P5 · Estilos con nombre

```meta
lugar: El Faro del Muelle
personajes: Vex, Gheco, Anselmo
carta: StyleSheet | StyleSheet.create({ nombre: { … } }) · style={estilos.nombre} · números sin px
recompensa: xp 10, oro 10
```

#### Escena
El cartel del faro se ve chiquito y gris. —De noche no lo lee nadie —dice Anselmo.

#### Gheco sugiere
En React Native no hay CSS: los estilos son objetos, y se ordenan con **`StyleSheet.create`**, cada uno con su nombre. Las medidas son **números**, sin `px`, y los nombres van en camelCase (`fontSize`, `backgroundColor`):

```tsx
const estilos = StyleSheet.create({
  titulo: { fontSize: 28, fontWeight: 'bold', color: '#fde047' },
});

<Text style={estilos.titulo}>Faro</Text>
```

Lo viste en React, R07-N03.

#### Desafío
Completá el estilo del título: tamaño 28, en negrita y amarillo `#fde047`.

#### Pasos
1. En `titulo`, escribí `fontSize: 28, fontWeight: 'bold', color: '#fde047'`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #titulo { font-size }
estilo #titulo { color }
```

#### Código inicial
```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={estilos.pantalla}>
      <Text nativeID="titulo" style={estilos.titulo}>El Faro del Muelle</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 24, backgroundColor: '#0c1a2e' },
  titulo: { },
});
```

#### Salida esperada
```
── Estado ──
estilo #titulo { font-size }: 28px
estilo #titulo { color }: rgb(253, 224, 71)
```

#### Solución
```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={estilos.pantalla}>
      <Text nativeID="titulo" style={estilos.titulo}>El Faro del Muelle</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 24, backgroundColor: '#0c1a2e' },
  titulo: { fontSize: 28, fontWeight: 'bold', color: '#fde047' },
});
```

#### Al superarla
El cartel brilla amarillo sobre el azul de la noche, como la luz del faro. Desde el mar, una barca hace sonar la bocina: lo vio.

#### Imagen
- El faro de noche, con la luz encendida; una barca en el mar que hace sonar la bocina.
- Anselmo (farero de barba blanca, gorra azul e impermeable amarillo cerrado) levanta la linterna.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) con el marco que muestra un cartel amarillo; Gheco.

### Micro-misión R00-N01-P6 · La barra de arriba

```meta
lugar: El Faro del Muelle
personajes: Vex, Gheco, Anselmo
carta: StatusBar | import { StatusBar } from 'expo-status-bar' · style="light": letras claras · style="dark": oscuras
recompensa: xp 10, oro 10
```

#### Escena
Arriba de todo, en el espejo, la hora y la batería se ven negras sobre el fondo oscuro: no se leen.

#### Gheco sugiere
La **barra de estado** es la franja de arriba del celular, con la hora, la señal y la batería. Con Expo se controla con `StatusBar`, que viene de `'expo-status-bar'` (una biblioteca de Expo):

```tsx
import { StatusBar } from 'expo-status-bar';

<StatusBar style="light" />
```

`style="light"` pone las letras **claras** (para un fondo oscuro) y `style="dark"`, **oscuras** (para un fondo claro). Se pone una vez, en cualquier lugar de la pantalla.

#### Desafío
Poné las letras de la barra claras.

#### Pasos
1. Importá `StatusBar` de `'expo-status-bar'`.
2. Adentro del `View`, agregá `<StatusBar style="light" />`.
3. Tocá **Ejecutar** y mirá la hora arriba.

#### Estado
```
barra
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ flex: 1, padding: 24, backgroundColor: '#0c1a2e' }}>
      <Text style={{ color: '#fde047', fontSize: 22 }}>El Faro del Muelle</Text>
    </View>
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
import { View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  return (
    <View style={{ flex: 1, padding: 24, backgroundColor: '#0c1a2e' }}>
      <StatusBar style="light" />
      <Text style={{ color: '#fde047', fontSize: 22 }}>El Faro del Muelle</Text>
    </View>
  );
}
```

#### Al superarla
La hora aparece blanca arriba del espejo. Anselmo saca un reloj de bolsillo, lo compara y asiente: van iguales.

#### Imagen
- Primer plano del marco de espejo: arriba, una barra con la hora y la batería en blanco sobre el azul de la noche.
- Anselmo (farero de barba blanca, gorra azul e impermeable amarillo cerrado) compara con un reloj de bolsillo.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R00-N01-P7 · El hilo de Reacta

```meta
lugar: El Faro del Muelle, al atardecer
personajes: Vex, Gheco, Anselmo, Reacta
carta: Todo junto | una app entera: estado, TextInput, Pressable, StyleSheet y StatusBar · lo de Prismalia viaja
recompensa: xp 20, oro 15, monedas 5
```

#### Escena
Un hilo celeste vuelve a llegar al marco y escribe: *¿Quién sos?*. Es Reacta. Vex quiere contestarle con una app: un campo para escribir, un botón para mandar y la respuesta debajo.

#### Gheco sugiere
Es todo lo de esta clase junto. Al tocar **Mandar**, guardá lo escrito en `enviado` y vaciá el campo:

```tsx
function mandar() {
  setEnviado(texto);
  setTexto('');
}
```

Fijate que el botón ya tiene `testID="mandar"` y el campo, `testID="texto"`.

#### Desafío
Completá `mandar` para que la respuesta se envíe y el campo quede vacío.

#### Pasos
1. En `mandar`, donde dice `// acá`, escribí las dos líneas de arriba.
2. Tocá **Ejecutar**: Vex escribe y manda.

#### Eventos
```
escribir #texto Soy Vex, de Prismalia.
tocar #mandar
```

#### Estado
```
#enviado
#vacio
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  const [texto, setTexto] = useState('');
  const [enviado, setEnviado] = useState('');

  function mandar() {
    // acá
  }

  return (
    <View style={estilos.pantalla}>
      <StatusBar style="light" />
      <Text style={estilos.titulo}>¿Quién sos?</Text>
      <TextInput testID="texto" value={texto} onChangeText={setTexto} placeholder="Tu respuesta" placeholderTextColor="#64748b" style={estilos.campo} />
      <Pressable testID="mandar" onPress={mandar} style={estilos.boton}>
        <Text style={estilos.botonTexto}>Mandar</Text>
      </Pressable>
      <Text nativeID="enviado" style={estilos.texto}>{enviado ? `Enviado: ${enviado}` : 'Nada enviado'}</Text>
      <Text nativeID="vacio" style={estilos.texto}>{texto === '' ? 'Campo vacío' : 'Escribiendo…'}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 24, gap: 12, backgroundColor: '#0c1a2e' },
  titulo: { fontSize: 22, fontWeight: 'bold', color: '#67e8f9' },
  campo: { borderWidth: 1, borderColor: '#334155', borderRadius: 8, padding: 10, color: '#e2e8f0' },
  boton: { padding: 12, borderRadius: 8, backgroundColor: '#22d3ee' },
  botonTexto: { color: '#0c1a2e', fontWeight: 'bold', textAlign: 'center' },
  texto: { color: '#e2e8f0' },
});
```

#### Salida esperada
```
── Estado ──
#enviado: Enviado: Soy Vex, de Prismalia.
#vacio: Campo vacío
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  const [texto, setTexto] = useState('');
  const [enviado, setEnviado] = useState('');

  function mandar() {
    setEnviado(texto);
    setTexto('');
  }

  return (
    <View style={estilos.pantalla}>
      <StatusBar style="light" />
      <Text style={estilos.titulo}>¿Quién sos?</Text>
      <TextInput testID="texto" value={texto} onChangeText={setTexto} placeholder="Tu respuesta" placeholderTextColor="#64748b" style={estilos.campo} />
      <Pressable testID="mandar" onPress={mandar} style={estilos.boton}>
        <Text style={estilos.botonTexto}>Mandar</Text>
      </Pressable>
      <Text nativeID="enviado" style={estilos.texto}>{enviado ? `Enviado: ${enviado}` : 'Nada enviado'}</Text>
      <Text nativeID="vacio" style={estilos.texto}>{texto === '' ? 'Campo vacío' : 'Escribiendo…'}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 24, gap: 12, backgroundColor: '#0c1a2e' },
  titulo: { fontSize: 22, fontWeight: 'bold', color: '#67e8f9' },
  campo: { borderWidth: 1, borderColor: '#334155', borderRadius: 8, padding: 10, color: '#e2e8f0' },
  boton: { padding: 12, borderRadius: 8, backgroundColor: '#22d3ee' },
  botonTexto: { color: '#0c1a2e', fontWeight: 'bold', textAlign: 'center' },
  texto: { color: '#e2e8f0' },
});
```

#### Al superarla
La respuesta sale del marco como un hilo de luz y vuela hacia el centro de las islas. Un rato después vuelve otro hilo, celeste, que se enrosca en el marco y lo deja un poco más brillante.

*«Te estaba esperando, Vex. Cruzá a la Isla de los Telares. Ahí te tejo el primer hilo.»*

Anselmo le señala un puente de cuerda que se pierde en la bruma. —Por ahí —dice—. Y no te olvides de volver a contarme.

#### Imagen
- El Faro del Muelle al atardecer; un puente de cuerda que sale del muelle y se pierde en la bruma hacia otra isla.
- Un hilo de luz celeste que llega volando y se enrosca en el marco de espejo.
- Anselmo (farero de barba blanca, gorra azul e impermeable amarillo cerrado) señala el puente.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho, chaqueta obsidiana) con el marco encendido; Gheco y Vatio (lince de cristal).
