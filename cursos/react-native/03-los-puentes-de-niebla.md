# RAMA R03 · Los Puentes de Niebla: una app de verdad

```meta
tipo: tronco
posicion: 3
```

## R03-N01 · Pantallas que se apilan: Expo Router

```meta
tipo: tema
padre: R02-N05
precio: 10
criatura: esqueleto
temas: rn.navegacion
usa: react.native, react.componentes, react.router
```

### Crónica

Pasando el Mercado, las islas se separan y entre una y otra cuelgan **puentes de cuerda** que se pierden en una niebla blanca y espesa. En la punta del primero, sentada sobre una mochila, una chica de campera gris con capucha y bufanda celeste mira su espejo con cara de fastidio.

—Soy **Bruma** —dice, sin que nadie le pregunte—. Llevo mensajes de isla en isla. El problema es que mi espejo tiene **una sola pantalla**: el mensaje, el mapa y la lista de islas, todo amontonado. ¿El tuyo puede tener varias, una encima de la otra, como las hojas de una libreta?

Gheco se pega al vidrio del espejo de Vex. —Puede —dice—. Cada pantalla es un archivo.

### Objetivos

- Entender que en **Expo Router** cada archivo de la carpeta `app/` es una pantalla.
- Ir a otra pantalla con `<Link>` y con `router.push`.
- Volver con `router.back()` y con el botón «atrás» del celular.
- Ponerle título a cada pantalla desde el `_layout.tsx`.
- Reemplazar una pantalla para que «atrás» no vuelva a ella (`router.replace`).

### Antes de empezar

- El Mercado Flotante (R02).
- En React (R07-N04) armaste una pila de pantallas a mano, con un estado. Acá la arma una biblioteca sola.

### Explicación

#### Una pila de pantallas
En un celular no hay barra de direcciones: las pantallas se **apilan**. Cuando abrís algo, la pantalla nueva se pone **encima**; cuando volvés, se saca la de arriba y aparece la de abajo, tal como estaba.

```
Abrir el puente                 Volver
┌──────────────────┐
│ Puente de Niebla │ ← se ve    ┌──────────────────┐
├──────────────────┤            │ Las islas        │ ← se ve
│ Las islas        │            └──────────────────┘
└──────────────────┘
```

#### Expo Router: cada archivo es una pantalla
**Expo Router** es la biblioteca que usa Expo para moverse entre pantallas. Mira la carpeta **`app/`** del proyecto: **cada archivo es una pantalla** y su nombre es la dirección.

| Archivo | Dirección |
|---|---|
| `app/index.tsx` | `/` (la primera pantalla) |
| `app/puente.tsx` | `/puente` |
| `app/faro.tsx` | `/faro` |

Cada pantalla es un componente con `export default`, como el `App` de siempre.

#### `_layout.tsx`: cómo se acomodan
El archivo especial **`app/_layout.tsx`** dice **cómo** se muestran las pantallas de esa carpeta. Con **`<Stack>`** se apilan (la palabra *stack* quiere decir «pila»). Adentro, cada `<Stack.Screen>` le pone opciones a una pantalla, por ejemplo el **título** de la barra de arriba (el **encabezado**):

```tsx
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Las islas' }} />
      <Stack.Screen name="puente" options={{ title: 'Puente de Niebla' }} />
    </Stack>
  );
}
```

`name` es el nombre del archivo sin `.tsx`. Cuando hay una pantalla abajo, el encabezado muestra solo una **flecha para volver**.

#### Ir y volver
| Cómo | Qué hace |
|---|---|
| `<Link href="/puente">Cruzar</Link>` | un texto que se toca y abre `/puente` |
| `router.push('/puente')` | lo mismo, desde una función (por ejemplo, en el `onPress` de un `Pressable`) |
| `router.back()` | saca la pantalla de arriba (vuelve) |
| `router.replace('/islas')` | cambia la pantalla de arriba por otra: «atrás» ya no vuelve a la que se fue |
| el botón **◁** del celular | lo mismo que `router.back()` |

`Link` y `router` se importan de `'expo-router'`.

### Código de ejemplo

`app/_layout.tsx`
```tsx
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Las islas' }} />
      <Stack.Screen name="puente" options={{ title: 'Puente de Niebla' }} />
    </Stack>
  );
}
```

`app/index.tsx`
```tsx
import { View, Text } from 'react-native';
import { Link } from 'expo-router';

export default function Islas() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Estás en la orilla.</Text>
      <Link href="/puente">Cruzar el puente</Link>
    </View>
  );
}
```

`app/puente.tsx`
```tsx
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Puente() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>No se ve nada: pura niebla.</Text>
      <Pressable onPress={() => router.back()} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Volver a la orilla</Text>
      </Pressable>
    </View>
  );
}
```

### ¿Para qué sirve?

Casi toda app tiene más de una pantalla: la lista y el detalle, el carrito y el pago, los ajustes. Con Expo Router cada una vive en su archivo, el botón «atrás» del celular anda solo y las pantallas de abajo no pierden lo que tenían.

### Errores habituales

**Esqueleto: un archivo que no existe.** `href="/puentes"` cuando el archivo es `puente.tsx` lleva a la pantalla de «no existe». El nombre del archivo y la dirección tienen que coincidir.

**Olvidarse del `export default`.** Cada pantalla tiene que exportar su componente con `export default`, o Expo Router no la encuentra.

**`router.push` cuando tenía que ser `replace`.** Después de una pantalla de bienvenida, `push` deja la bienvenida abajo, y «atrás» vuelve a ella.

### Referencias

- [Expo Router: lo básico](https://docs.expo.dev/router/basics/core-concepts/) (en inglés).
- [Navegar entre pantallas](https://docs.expo.dev/router/basics/navigation/) (en inglés).
- [Stack](https://docs.expo.dev/router/advanced/stack/) (en inglés).

### Micro-misión R03-N01-P1 · Del otro lado de la niebla

```meta
lugar: Los Puentes de Niebla, la punta del primer puente
personajes: Vex, Gheco, Bruma
carta: Link | <Link href="/puente">Cruzar</Link> · un texto que se toca y abre otra pantalla · se importa de 'expo-router'
recompensa: xp 10, oro 10
```

#### Escena
Bruma señala la niebla. —El puente ya existe: lo tejió Reacta. Lo que no hay es cómo llegar.

#### Gheco sugiere
La pantalla del puente ya está en `app/puente.tsx` (la ves en **Archivos**). Para llegar desde la orilla, se pone un **`Link`**: un texto que, al tocarlo, abre otra pantalla. Se importa de `'expo-router'`:

```tsx
import { Link } from 'expo-router';

<Link href="/puente">Cruzar el puente</Link>
```

`href` es la dirección: el nombre del archivo, con una barra adelante y sin `.tsx`.

#### Desafío
Agregá un `Link` que lleve a `/puente` con el texto **Cruzar el puente**.

#### Pasos
1. Importá `Link` de `'expo-router'`.
2. Abajo del `Text`, agregá `<Link href="/puente">Cruzar el puente</Link>`.
3. Tocá **Ejecutar**: el dedo toca el enlace.

#### Eventos
```
tocar "Cruzar el puente"
```

#### Estado
```
ruta
pantallas
```

#### Archivos
app/puente.tsx
```tsx
import { View, Text } from 'react-native';

export default function Puente() {
  return (
    <View style={{ padding: 24 }}>
      <Text>No se ve nada: pura niebla.</Text>
    </View>
  );
}
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function Orilla() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Estás en la orilla.</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /puente
pantallas: / › /puente
```

#### Solución
```tsx
import { View, Text } from 'react-native';
import { Link } from 'expo-router';

export default function Orilla() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Estás en la orilla.</Text>
      <Link href="/puente">Cruzar el puente</Link>
    </View>
  );
}
```

#### Al superarla
*Cruzar el puente.* El espejo muestra una pantalla nueva, encima de la orilla, y arriba aparece una flechita. —¡Eso! —dice Bruma—. Y la orilla sigue ahí abajo, esperando.

#### Imagen
- Los Puentes de Niebla: puentes de cuerda colgados entre islas chicas, que se pierden en una niebla blanca y espesa; faros apagados a lo lejos, el mar color pizarra.
- Bruma (chica de 14 años, campera impermeable cerrada gris perla con capucha, bufanda celeste, pantalón de trabajo, botas de goma y una mochila con un espejo atado) señala el puente.
- Vex (androide de vitral con las líneas de neón encendidas, capa larga de neón, hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) toca su espejo; Gheco pegado al vidrio.

### Micro-misión R03-N01-P2 · Volver a la orilla

```meta
lugar: Los Puentes de Niebla, en medio del primer puente
personajes: Vex, Gheco, Bruma
carta: router.back() | saca la pantalla de arriba de la pila · aparece la de abajo, como estaba · lo mismo que el botón ◁ del celular
recompensa: xp 10, oro 10
```

#### Escena
En medio del puente, la niebla se pone tan espesa que Bruma frena. —Mejor volvamos. ¿Cómo se vuelve?

#### Gheco sugiere
Ahora estás escribiendo **la pantalla del puente** (`app/puente.tsx`); la orilla está en **Archivos**. Para volver, se usa **`router`**, que también se importa de `'expo-router'`:

```tsx
import { router } from 'expo-router';

<Pressable onPress={() => router.back()}>
```

`router.back()` saca la pantalla de arriba de la pila, y aparece la de abajo.

#### Desafío
Hacé que **Volver a la orilla** saque la pantalla del puente.

#### Pasos
1. Importá `router` de `'expo-router'`.
2. Al `Pressable`, agregale `onPress={() => router.back()}`.
3. Tocá **Ejecutar**: el dedo cruza y después toca **Volver a la orilla**.

#### Pantalla
app/puente.tsx

#### Eventos
```
tocar "Cruzar el puente"
tocar "Volver a la orilla"
```

#### Estado
```
ruta
pantallas
```

#### Archivos
app/index.tsx
```tsx
import { View, Text } from 'react-native';
import { Link } from 'expo-router';

export default function Orilla() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Estás en la orilla.</Text>
      <Link href="/puente">Cruzar el puente</Link>
    </View>
  );
}
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';

export default function Puente() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>No se ve nada: pura niebla.</Text>
      <Pressable style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Volver a la orilla</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /
pantallas: /
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Puente() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>No se ve nada: pura niebla.</Text>
      <Pressable onPress={() => router.back()} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Volver a la orilla</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Volver a la orilla.* La pantalla del puente se va y vuelve a aparecer la orilla, tal como estaba. Bruma respira. —El ◁ de abajo del espejo hace lo mismo, ¿no? —Lo mismo —dice Gheco.

#### Imagen
- En medio de un puente de cuerda, rodeados de niebla espesa; solo se ven unos metros de tablas.
- Bruma (campera gris perla con capucha, bufanda celeste, mochila con un espejo atado) se agarra de la cuerda y mira para atrás.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) toca su espejo, que muestra la orilla; Gheco.

### Micro-misión R03-N01-P3 · Ponerle nombre al puente

```meta
lugar: Los Puentes de Niebla, el cartel del primer puente
personajes: Vex, Gheco, Bruma
carta: Stack.Screen | en el _layout.tsx: <Stack.Screen name="puente" options={{ title: 'Puente de Niebla' }} /> · name es el archivo sin .tsx · title va en el encabezado
recompensa: xp 10, oro 10
```

#### Escena
Arriba de la pantalla del puente, el espejo dice **puente**, en minúscula, como el nombre del archivo. —Así no lo va a reconocer nadie —protesta Bruma—. Se llama **Puente de Niebla**.

#### Gheco sugiere
Ahora estás escribiendo **`app/_layout.tsx`**, el archivo que dice cómo se acomodan las pantallas. Con `<Stack>` se apilan. Adentro, cada **`<Stack.Screen>`** le pone opciones a una pantalla:

```tsx
<Stack.Screen name="puente" options={{ title: 'Puente de Niebla' }} />
```

- `name`: el archivo de la pantalla, sin `.tsx`.
- `options`: un objeto con las opciones; `title` es el texto del **encabezado** (la barra de arriba).

#### Desafío
Ponele el título **Puente de Niebla** a la pantalla `puente`.

#### Pasos
1. Adentro del `<Stack>`, abajo de la pantalla `index`, agregá `<Stack.Screen name="puente" options={{ title: 'Puente de Niebla' }} />`.
2. Tocá **Ejecutar**: el dedo cruza el puente y se lee el encabezado.

#### Pantalla
app/_layout.tsx

#### Eventos
```
tocar "Cruzar el puente"
```

#### Estado
```
[role="heading"]
```

#### Archivos
app/index.tsx
```tsx
import { View, Text } from 'react-native';
import { Link } from 'expo-router';

export default function Orilla() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Estás en la orilla.</Text>
      <Link href="/puente">Cruzar el puente</Link>
    </View>
  );
}
```

app/puente.tsx
```tsx
import { View, Text } from 'react-native';

export default function Puente() {
  return (
    <View style={{ padding: 24 }}>
      <Text>No se ve nada: pura niebla.</Text>
    </View>
  );
}
```

#### Código inicial
```tsx
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'La orilla' }} />
    </Stack>
  );
}
```

#### Salida esperada
```
── Estado ──
[role="heading"]: Puente de Niebla
```

#### Solución
```tsx
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'La orilla' }} />
      <Stack.Screen name="puente" options={{ title: 'Puente de Niebla' }} />
    </Stack>
  );
}
```

#### Al superarla
*Puente de Niebla.* El encabezado lo dice con letras claras, y al lado, la flechita para volver. Bruma saca una tiza de la mochila y escribe lo mismo en el poste del puente. —Ahora sí.

#### Imagen
- La entrada del primer puente: un poste de madera con un cartel en blanco, la niebla detrás.
- Bruma (campera gris perla con capucha, bufanda celeste) escribe «Puente de Niebla» con tiza en el cartel.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) muestra su espejo con el mismo título arriba; Gheco.

### Micro-misión R03-N01-P4 · Un botón que lleva al faro

```meta
lugar: Los Puentes de Niebla, la orilla
personajes: Vex, Gheco, Bruma
carta: router.push | router.push('/faro') · abre otra pantalla encima, desde una función · sirve en el onPress de cualquier Pressable
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
—El faro de esta isla tiene la lista de mensajes para llevar —dice Bruma—. Pero yo quiero un **botón grande**, no un textito que se toca.

#### Gheco sugiere
`Link` es un texto. Si querés un botón propio (un `Pressable`), se abre la pantalla con **`router.push`** adentro del `onPress`:

```tsx
<Pressable onPress={() => router.push('/faro')}>
```

*Push* quiere decir «empujar»: empuja una pantalla nueva arriba de la pila.

#### Desafío
Hacé que el botón **Ir al faro** abra la pantalla `/faro`.

#### Pasos
1. Importá `router` de `'expo-router'`.
2. Al `Pressable`, agregale `onPress={() => router.push('/faro')}`.
3. Tocá **Ejecutar**.

#### Eventos
```
tocar #ir-faro
```

#### Estado
```
ruta
#mensajes
```

#### Archivos
app/faro.tsx
```tsx
import { View, Text } from 'react-native';

export default function Faro() {
  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="mensajes">Hay 3 mensajes para llevar</Text>
    </View>
  );
}
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';

export default function Orilla() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Estás en la orilla.</Text>
      <Pressable testID="ir-faro" style={{ minHeight: 48, padding: 12, borderRadius: 8, backgroundColor: '#0e7490', justifyContent: 'center' }}>
        <Text style={{ color: 'white' }}>Ir al faro</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /faro
#mensajes: Hay 3 mensajes para llevar
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Orilla() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Estás en la orilla.</Text>
      <Pressable testID="ir-faro" onPress={() => router.push('/faro')} style={{ minHeight: 48, padding: 12, borderRadius: 8, backgroundColor: '#0e7490', justifyContent: 'center' }}>
        <Text style={{ color: 'white' }}>Ir al faro</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Hay 3 mensajes para llevar.* Bruma los anota en la palma de la mano. —Tres. Uno para cada isla. Vamos.

#### Imagen
- La orilla de una isla chica con un faro de piedra blanca, la puerta abierta y una luz tenue arriba; la niebla alrededor.
- Bruma (campera gris perla con capucha, bufanda celeste, mochila con un espejo atado) corre hacia la puerta del faro.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) la sigue, con el espejo en la mano; Gheco en su hombro.

### Micro-misión R03-N01-P5 · La bienvenida no vuelve

```meta
lugar: Los Puentes de Niebla, la casilla de Bruma
personajes: Vex, Gheco, Bruma
carta: router.replace | router.replace('/islas') · cambia la pantalla de arriba por otra · «atrás» ya no vuelve a la que se fue
recompensa: xp 10, oro 10
```

#### Escena
Bruma armó en su espejo una pantalla de **bienvenida** con un botón **Empezar**. Pero cada vez que aprieta ◁ en la lista de islas, la bienvenida vuelve a aparecer. —¡Ya sé que me das la bienvenida! —le grita al espejo.

#### Gheco sugiere
Con `router.push`, la bienvenida queda **abajo** en la pila, y «atrás» vuelve a ella. Con **`router.replace`**, la pantalla nueva **reemplaza** a la de arriba: la bienvenida sale de la pila.

```
push('/islas')        replace('/islas')
┌────────────┐        ┌────────────┐
│ Islas      │        │ Islas      │
├────────────┤        └────────────┘
│ Bienvenida │
└────────────┘
```

#### Desafío
Cambiá `push` por `replace`, para que «atrás» no vuelva a la bienvenida.

#### Pasos
1. En el `onPress`, cambiá `router.push('/islas')` por `router.replace('/islas')`.
2. Tocá **Ejecutar**: el dedo toca **Empezar** y después el botón ◁ del celular.

#### Eventos
```
tocar "Empezar"
atrás
```

#### Estado
```
pantallas
```

#### Archivos
app/islas.tsx
```tsx
import { View, Text } from 'react-native';

export default function Islas() {
  return (
    <View style={{ padding: 24 }}>
      <Text>Isla Gaviota · Isla Coral · Isla del Faro</Text>
    </View>
  );
}
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Bienvenida() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>¡Bienvenida, Bruma!</Text>
      <Pressable onPress={() => router.push('/islas')} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Empezar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantallas: /islas
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Bienvenida() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>¡Bienvenida, Bruma!</Text>
      <Pressable onPress={() => router.replace('/islas')} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Empezar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Una sola pantalla en la pila.* Bruma aprieta ◁ y el espejo avisa que la app se cerraría, en vez de saludarla otra vez. —Por fin —dice—. Me saludaba más que mi abuela.

#### Imagen
- Una casilla de madera al pie de un puente, con un farol colgado y la niebla afuera.
- Bruma (campera gris perla con capucha, bufanda celeste) se ríe mirando su espejo.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) apoyada en la puerta; Gheco en el marco de la ventana.

### Micro-misión R03-N01-P6 · El enlace con forma de botón

```meta
lugar: Los Puentes de Niebla, el faro
personajes: Vex, Gheco, Bruma
carta: Link asChild | <Link href="/mapa" asChild><Pressable>…</Pressable></Link> · el Link le pasa su toque al Pressable de adentro · el botón es el tuyo
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
En el faro, Bruma quiere un botón **Ver el mapa** con su color. —Con `router.push` anda —dice—, pero leí que hay otra forma.

#### Gheco sugiere
Un `Link` puede **prestarle su toque** a un botón tuyo. Con **`asChild`**, el `Link` no dibuja su texto: usa lo que tiene adentro (*as child* quiere decir «como el hijo»):

```tsx
<Link href="/mapa" asChild>
  <Pressable style={…}>
    <Text>Ver el mapa</Text>
  </Pressable>
</Link>
```

Adentro tiene que haber **un solo** elemento que se pueda tocar.

#### Desafío
Envolvé el `Pressable` en un `Link` con `href="/mapa"` y `asChild`.

#### Pasos
1. Importá `Link` de `'expo-router'`.
2. Poné `<Link href="/mapa" asChild>` antes del `Pressable` y `</Link>` después.
3. Tocá **Ejecutar**.

#### Eventos
```
tocar "Ver el mapa"
```

#### Estado
```
ruta
pantallas
```

#### Archivos
app/mapa.tsx
```tsx
import { View, Text } from 'react-native';

export default function Mapa() {
  return (
    <View style={{ padding: 24 }}>
      <Text>Gaviota → Coral → Faro</Text>
    </View>
  );
}
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';

export default function Faro() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>El faro de la primera isla</Text>
      <Pressable style={{ minHeight: 48, padding: 12, borderRadius: 8, backgroundColor: '#7c3aed', justifyContent: 'center' }}>
        <Text style={{ color: 'white' }}>Ver el mapa</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /mapa
pantallas: / › /mapa
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { Link } from 'expo-router';

export default function Faro() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>El faro de la primera isla</Text>
      <Link href="/mapa" asChild>
        <Pressable style={{ minHeight: 48, padding: 12, borderRadius: 8, backgroundColor: '#7c3aed', justifyContent: 'center' }}>
          <Text style={{ color: 'white' }}>Ver el mapa</Text>
        </Pressable>
      </Link>
    </View>
  );
}
```

#### Al superarla
*Gaviota → Coral → Faro.* El mapa aparece encima del faro, con la flecha para volver. Bruma lo mira con la nariz pegada al vidrio. —Ese es mi recorrido de todos los días.

#### Imagen
- Adentro del faro: una escalera de caracol de piedra, ventanas redondas con niebla, una mesa con mapas de papel arrugados por la humedad.
- Bruma (campera gris perla con capucha, bufanda celeste) se inclina sobre el espejo de Vex.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) muestra en su espejo un mapa de tres islas unidas por líneas; Gheco sobre la mesa.

## R03-N02 · Una pantalla para cada isla: parámetros y modales

```meta
tipo: tema
padre: R03-N01
precio: 10
criatura: esqueleto
temas: rn.navegacion
usa: react.native, react.componentes, react.router
```

### Crónica

Bruma tiene que llevar mensajes a **doce islas**. —¿Hago doce pantallas? —pregunta, espantada—. ¿`coral.tsx`, `gaviota.tsx`, `faro.tsx`…?

Reacta aparece colgada de un hilo, entre la niebla, con sus ocho patas de cristal moviéndose despacio. —Una sola —dice, y se ríe bajito—. Una pantalla con un **hueco** en el nombre. En el hueco entra la isla que quieras.

### Objetivos

- Hacer una pantalla para muchas cosas con un nombre entre corchetes: `app/isla/[nombre].tsx`.
- Leer el parámetro con `useLocalSearchParams`.
- Abrir la pantalla con `router.push` y un objeto con `pathname` y `params`.
- Cambiar el título del encabezado desde la pantalla.
- Abrir una pantalla como **modal** y mostrar una pantalla propia de «no existe».

### Antes de empezar

- Pantallas que se apilan (R03-N01).
- En React viste las rutas con parámetros de React Router (`/libros/:id`, R05): la idea es la misma.

### Explicación

#### Un hueco en el nombre del archivo
Un archivo con el nombre **entre corchetes** atiende muchas direcciones:

| Archivo | Atiende | El parámetro |
|---|---|---|
| `app/isla/[nombre].tsx` | `/isla/coral`, `/isla/gaviota`… | `nombre` vale `'coral'`, `'gaviota'`… |

Adentro, la pantalla lee lo que vino en el hueco con **`useLocalSearchParams`** (un hook de `'expo-router'`):

```tsx
const { nombre } = useLocalSearchParams<{ nombre: string }>();
```

Entre `< >` va la forma de los parámetros, para que TypeScript sepa que `nombre` es un texto.

#### Abrirla con un objeto
`router.push` también acepta un objeto: `pathname` es el archivo (con los corchetes) y `params`, lo que va en cada hueco. Lo que no tiene hueco viaja después de un `?`:

```tsx
router.push({ pathname: '/isla/[nombre]', params: { nombre: 'coral', mensajes: 2 } });
// la dirección queda: /isla/coral?mensajes=2
```

Los parámetros siempre llegan como **texto**: `mensajes` llega como `'2'`. Si necesitás un número, `Number(mensajes)`.

#### El título desde la pantalla
Una pantalla puede ponerse su propio título con un `<Stack.Screen>` **adentro**, sin `name`:

```tsx
<Stack.Screen options={{ title: `Isla ${nombre}` }} />
```

#### Modal
Un **modal** es una pantalla que sube desde abajo, para algo corto (escribir un mensaje, confirmar). Se marca en el `_layout.tsx` con `presentation: 'modal'`; en vez de la flecha, tiene una ✕ para cerrarla:

```tsx
<Stack.Screen name="escribir" options={{ presentation: 'modal', title: 'Mensaje nuevo' }} />
```

#### «Esa isla no existe»
Si alguien va a una dirección sin archivo, Expo Router muestra la pantalla de **`app/+not-found.tsx`** (si no la hay, una en inglés: *Unmatched Route*).

### Código de ejemplo

`app/index.tsx`
```tsx
import { View, Pressable, Text } from 'react-native';
import { router } from 'expo-router';

const ISLAS = ['coral', 'gaviota', 'faro'];

export default function Islas() {
  return (
    <View style={{ padding: 24, gap: 8 }}>
      {ISLAS.map((isla) => (
        <Pressable key={isla} onPress={() => router.push({ pathname: '/isla/[nombre]', params: { nombre: isla } })} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>Isla {isla}</Text>
        </Pressable>
      ))}
    </View>
  );
}
```

`app/isla/[nombre].tsx`
```tsx
import { Text } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

export default function Isla() {
  const { nombre } = useLocalSearchParams<{ nombre: string }>();

  return (
    <>
      <Stack.Screen options={{ title: `Isla ${nombre}` }} />
      <Text style={{ padding: 24 }}>Llevás un mensaje a la isla {nombre}.</Text>
    </>
  );
}
```

### ¿Para qué sirve?

Una tienda con mil productos no tiene mil pantallas: tiene **una** pantalla de producto con un hueco para cuál. Lo mismo un chat, un perfil o una isla.

### Errores habituales

**Esqueleto: usar el parámetro como número.** `useLocalSearchParams` da textos: `'2' + 1` da `'21'`. Pasalo con `Number()`.

**Olvidar los corchetes en `pathname`.** `pathname: '/isla/nombre'` busca un archivo que se llama `nombre.tsx`. Va `'/isla/[nombre]'`.

### Referencias

- [Rutas con parámetros](https://docs.expo.dev/router/reference/url-parameters/) (en inglés).
- [Modales](https://docs.expo.dev/router/advanced/modals/) (en inglés).
- [Pantalla de «no existe»](https://docs.expo.dev/router/error-handling/#unmatched-routes) (en inglés).

### Micro-misión R03-N02-P1 · ¿A qué isla vamos?

```meta
lugar: Los Puentes de Niebla, el hilo de Reacta
personajes: Vex, Gheco, Bruma, Reacta
carta: useLocalSearchParams | const { nombre } = useLocalSearchParams<{ nombre: string }>() · lee lo que vino en el hueco [nombre] del archivo · siempre es texto
recompensa: xp 10, oro 10
```

#### Escena
La pantalla `app/isla/[nombre].tsx` ya existe, pero dice siempre lo mismo: *Llevás un mensaje a la isla ???*. —Le falta mirar el hueco —dice Reacta.

#### Gheco sugiere
Estás escribiendo **`app/isla/[nombre].tsx`**. Lo que vino en el hueco `[nombre]` se lee con **`useLocalSearchParams`**, de `'expo-router'`:

```tsx
const { nombre } = useLocalSearchParams<{ nombre: string }>();
```

Si se abrió `/isla/coral`, `nombre` vale `'coral'`.

#### Desafío
Mostrá el nombre de la isla en vez de `???`.

#### Pasos
1. Importá `useLocalSearchParams` de `'expo-router'`.
2. Adentro del componente, antes del `return`, agregá `const { nombre } = useLocalSearchParams<{ nombre: string }>();`.
3. Cambiá `???` por `{nombre}`.
4. Tocá **Ejecutar**: el dedo toca **Isla coral**.

#### Pantalla
app/isla/[nombre].tsx

#### Eventos
```
tocar "Isla coral"
```

#### Estado
```
ruta
#isla
```

#### Archivos
app/index.tsx
```tsx
import { View } from 'react-native';
import { Link } from 'expo-router';

export default function Islas() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Link href="/isla/coral">Isla coral</Link>
      <Link href="/isla/gaviota">Isla gaviota</Link>
    </View>
  );
}
```

#### Código inicial
```tsx
import { Text } from 'react-native';

export default function Isla() {
  return <Text nativeID="isla" style={{ padding: 24 }}>Llevás un mensaje a la isla ???</Text>;
}
```

#### Salida esperada
```
── Estado ──
ruta: /isla/coral
#isla: Llevás un mensaje a la isla coral
```

#### Solución
```tsx
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function Isla() {
  const { nombre } = useLocalSearchParams<{ nombre: string }>();

  return <Text nativeID="isla" style={{ padding: 24 }}>Llevás un mensaje a la isla {nombre}</Text>;
}
```

#### Al superarla
*Llevás un mensaje a la isla coral.* Bruma prueba con gaviota: anda también. —Una pantalla para todas —dice—. Reacta, sos un genio. —Una araña —corrige Reacta, contenta.

#### Imagen
- Entre la niebla, un hilo de luz celeste cuelga desde arriba; de él baja Reacta (una araña tejedora de cristal celeste translúcido, del tamaño de un carro, redondeada como una gota, ocho patas finas como agujas de tejer, ojos grandes y redondos como anteojos, un chal de hilos de luz sobre el lomo), amable.
- Bruma (campera gris perla con capucha, bufanda celeste, mochila con un espejo atado) la mira con la boca abierta.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) muestra su espejo con una pantalla que dice «coral»; Gheco.

### Micro-misión R03-N02-P2 · Doce islas, un botón cada una

```meta
lugar: Los Puentes de Niebla, el primer puente
personajes: Vex, Gheco, Bruma
carta: router.push con objeto | router.push({ pathname: '/isla/[nombre]', params: { nombre: isla } }) · pathname con los corchetes · params, lo que va en cada hueco
recompensa: xp 10, oro 10
```

#### Escena
Bruma hizo una lista con botones para cada isla, pero no abren nada. —¿Cómo le digo a cuál?

#### Gheco sugiere
`router.push` acepta un **objeto**: en `pathname` va el archivo **con los corchetes**, y en `params`, qué va en el hueco:

```tsx
router.push({ pathname: '/isla/[nombre]', params: { nombre: isla } })
```

#### Desafío
Hacé que cada botón abra la pantalla de su isla.

#### Pasos
1. Al `Pressable`, agregale `onPress={() => router.push({ pathname: '/isla/[nombre]', params: { nombre: isla } })}`.
2. Tocá **Ejecutar**: el dedo toca **Isla gaviota**.

#### Eventos
```
tocar "Isla gaviota"
```

#### Estado
```
ruta
#isla
```

#### Archivos
app/isla/[nombre].tsx
```tsx
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function Isla() {
  const { nombre } = useLocalSearchParams<{ nombre: string }>();

  return <Text nativeID="isla" style={{ padding: 24 }}>Llevás un mensaje a la isla {nombre}</Text>;
}
```

#### Código inicial
```tsx
import { View, Pressable, Text } from 'react-native';
import { router } from 'expo-router';

const ISLAS = ['coral', 'gaviota', 'faro'];

export default function Islas() {
  return (
    <View style={{ padding: 24, gap: 8 }}>
      {ISLAS.map((isla) => (
        <Pressable key={isla} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>Isla {isla}</Text>
        </Pressable>
      ))}
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /isla/gaviota
#isla: Llevás un mensaje a la isla gaviota
```

#### Solución
```tsx
import { View, Pressable, Text } from 'react-native';
import { router } from 'expo-router';

const ISLAS = ['coral', 'gaviota', 'faro'];

export default function Islas() {
  return (
    <View style={{ padding: 24, gap: 8 }}>
      {ISLAS.map((isla) => (
        <Pressable key={isla} onPress={() => router.push({ pathname: '/isla/[nombre]', params: { nombre: isla } })} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>Isla {isla}</Text>
        </Pressable>
      ))}
    </View>
  );
}
```

#### Al superarla
*Llevás un mensaje a la isla gaviota.* Bruma agrega nueve islas más a la lista, una atrás de la otra, sin tocar la pantalla de la isla. —Ni una pantalla nueva —dice, orgullosa.

#### Imagen
- Un puente largo de cuerda con carteles colgados que señalan islas distintas, perdiéndose en la niebla.
- Bruma (campera gris perla con capucha, bufanda celeste) cuenta los carteles con el dedo.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) con el espejo, que muestra una lista de botones; Gheco en la cuerda.

### Micro-misión R03-N02-P3 · El nombre arriba

```meta
lugar: Los Puentes de Niebla, la Isla Gaviota
personajes: Vex, Gheco, Bruma
carta: Stack.Screen adentro | <Stack.Screen options={{ title: `Isla ${nombre}` }} /> · sin name, adentro de la pantalla · el título cambia con el parámetro
recompensa: xp 10, oro 10
```

#### Escena
Arriba de la pantalla de cada isla, el encabezado dice **isla/[nombre]**, así, con corchetes. —Eso no lo entiende nadie —dice Bruma.

#### Gheco sugiere
Una pantalla puede ponerse su título con un **`<Stack.Screen>` adentro**, sin `name` (ya sabe que es ella):

```tsx
<Stack.Screen options={{ title: `Isla ${nombre}` }} />
```

Las comillas invertidas `` ` `` arman un texto con un valor adentro, `${nombre}` (lo viste en JavaScript). Como el componente devuelve dos cosas, van envueltas en `<>` y `</>` (un **fragmento**).

#### Desafío
Poné el título **Isla gaviota** (con el nombre de la isla que se abrió).

#### Pasos
1. Importá también `Stack` de `'expo-router'`.
2. Envolvé lo que devuelve en `<>` y `</>`, y arriba del `Text` poné `<Stack.Screen options={{ title: `Isla ${nombre}` }} />`.
3. Tocá **Ejecutar**.

#### Pantalla
app/isla/[nombre].tsx

#### Eventos
```
tocar "Isla gaviota"
```

#### Estado
```
[role="heading"]
```

#### Archivos
app/index.tsx
```tsx
import { View } from 'react-native';
import { Link } from 'expo-router';

export default function Islas() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Link href="/isla/coral">Isla coral</Link>
      <Link href="/isla/gaviota">Isla gaviota</Link>
    </View>
  );
}
```

app/_layout.tsx
```tsx
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Las islas' }} />
    </Stack>
  );
}
```

#### Código inicial
```tsx
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function Isla() {
  const { nombre } = useLocalSearchParams<{ nombre: string }>();

  return <Text style={{ padding: 24 }}>Llevás un mensaje a la isla {nombre}</Text>;
}
```

#### Salida esperada
```
── Estado ──
[role="heading"]: Isla gaviota
```

#### Solución
```tsx
import { Text } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

export default function Isla() {
  const { nombre } = useLocalSearchParams<{ nombre: string }>();

  return (
    <>
      <Stack.Screen options={{ title: `Isla ${nombre}` }} />
      <Text style={{ padding: 24 }}>Llevás un mensaje a la isla {nombre}</Text>
    </>
  );
}
```

#### Al superarla
*Isla gaviota*, dice el encabezado. Una gaviota de verdad se posa en la baranda del puente, como si la hubieran llamado.

#### Imagen
- La Isla Gaviota: rocas blancas llenas de gaviotas, un muelle chico de madera, la niebla abriéndose un poco.
- Bruma (campera gris perla con capucha, bufanda celeste) se ríe de una gaviota que se le posó en la mochila.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) con el espejo que dice arriba «Isla gaviota»; Gheco.

### Micro-misión R03-N02-P4 · Cuántos mensajes

```meta
lugar: Los Puentes de Niebla, la Isla Coral
personajes: Vex, Gheco, Bruma
carta: params extra | lo que no tiene hueco viaja después del ? (/isla/coral?mensajes=2) · llega como texto: Number(mensajes) para hacer cuentas
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
—A coral le llevo 2 mensajes, y cuando los entregue, le dejo uno más de vuelta —calcula Bruma—. ¿El espejo puede sumar?

#### Gheco sugiere
En `params` puede ir algo **sin hueco**: viaja después de un `?` en la dirección (`/isla/coral?mensajes=2`) y se lee igual, con `useLocalSearchParams`.

Pero **llega como texto**: `'2'`. Y `'2' + 1` da `'21'` (pega los textos). Para sumar, pasalo a número con **`Number()`**:

```tsx
Number(mensajes) + 1   // 3
```

#### Desafío
Mostrá cuántos mensajes van a quedar: los que llegaron **más uno**.

#### Pasos
1. Cambiá `{mensajes + 1}` por `{Number(mensajes) + 1}`.
2. Tocá **Ejecutar**.

#### Pantalla
app/isla/[nombre].tsx

#### Eventos
```
tocar "Ir a coral"
```

#### Estado
```
ruta
#cuenta
```

#### Archivos
app/index.tsx
```tsx
import { View, Pressable, Text } from 'react-native';
import { router } from 'expo-router';

export default function Islas() {
  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={() => router.push({ pathname: '/isla/[nombre]', params: { nombre: 'coral', mensajes: 2 } })} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Ir a coral</Text>
      </Pressable>
    </View>
  );
}
```

#### Código inicial
```tsx
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function Isla() {
  const { nombre, mensajes } = useLocalSearchParams<{ nombre: string; mensajes: string }>();

  return <Text nativeID="cuenta" style={{ padding: 24 }}>En {nombre} vas a tener {mensajes + 1} mensajes</Text>;
}
```

#### Salida esperada
```
── Estado ──
ruta: /isla/coral?mensajes=2
#cuenta: En coral vas a tener 3 mensajes
```

#### Solución
```tsx
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function Isla() {
  const { nombre, mensajes } = useLocalSearchParams<{ nombre: string; mensajes: string }>();

  return <Text nativeID="cuenta" style={{ padding: 24 }}>En {nombre} vas a tener {Number(mensajes) + 1} mensajes</Text>;
}
```

#### Al superarla
*En coral vas a tener 3 mensajes.* —No 21 —dice Bruma, aliviada—. Con 21 no me alcanzaba la mochila.

#### Imagen
- La Isla Coral: rocas rosadas y anaranjadas de coral fuera del agua, casitas de madera pintadas, la niebla baja.
- Bruma (campera gris perla con capucha, bufanda celeste) saca dos sobres de la mochila.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) muestra el espejo con un 3 grande; Gheco.

### Micro-misión R03-N02-P5 · Un mensaje que sube desde abajo

```meta
lugar: Los Puentes de Niebla, el faro de Coral
personajes: Vex, Gheco, Bruma
carta: presentation: 'modal' | en el _layout: <Stack.Screen name="escribir" options={{ presentation: 'modal' }} /> · sube desde abajo · una ✕ la cierra
recompensa: xp 10, oro 10
```

#### Escena
Para escribir un mensaje nuevo, Bruma no quiere irse de la lista: quiere una hojita que suba, escribir y cerrarla.

#### Gheco sugiere
Eso es un **modal**: una pantalla para algo corto, que sube desde abajo y se cierra con una **✕**. Se marca en el **`_layout.tsx`**, con la opción `presentation`:

```tsx
<Stack.Screen name="escribir" options={{ presentation: 'modal', title: 'Mensaje nuevo' }} />
```

#### Desafío
Hacé que la pantalla `escribir` se abra como modal, con el título **Mensaje nuevo**.

#### Pasos
1. Agregá `<Stack.Screen name="escribir" options={{ presentation: 'modal', title: 'Mensaje nuevo' }} />` adentro del `<Stack>`.
2. Tocá **Ejecutar**: el dedo abre el modal.

#### Pantalla
app/_layout.tsx

#### Eventos
```
tocar "Escribir un mensaje"
```

#### Estado
```
[role="heading"]
[aria-label="Cerrar"]
```

#### Archivos
app/index.tsx
```tsx
import { View, Text } from 'react-native';
import { Link } from 'expo-router';

export default function Mensajes() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>3 mensajes para llevar</Text>
      <Link href="/escribir">Escribir un mensaje</Link>
    </View>
  );
}
```

app/escribir.tsx
```tsx
import { TextInput } from 'react-native';

export default function Escribir() {
  return <TextInput placeholder="Tu mensaje" style={{ margin: 24, borderWidth: 1, padding: 12 }} />;
}
```

#### Código inicial
```tsx
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Mensajes' }} />
    </Stack>
  );
}
```

#### Salida esperada
```
── Estado ──
[role="heading"]: Mensaje nuevo
[aria-label="Cerrar"]: ✕
```

#### Solución
```tsx
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Mensajes' }} />
      <Stack.Screen name="escribir" options={{ presentation: 'modal', title: 'Mensaje nuevo' }} />
    </Stack>
  );
}
```

#### Al superarla
*Mensaje nuevo*, con una ✕ en la punta. Bruma escribe «llego al mediodía» y la cierra. —Como una hojita de la libreta —dice.

#### Imagen
- Adentro del faro de Coral: una mesa de madera con sobres, un farol encendido, la ventana con niebla.
- Bruma (campera gris perla con capucha, bufanda celeste) escribe en el espejo de Vex con la punta del dedo.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) sostiene el espejo, donde una hojita sube desde abajo; Gheco.

### Micro-misión R03-N02-P6 · La isla que no existe

```meta
lugar: Los Puentes de Niebla, el borde del mapa
personajes: Vex, Gheco, Bruma
criatura: esqueleto
carta: +not-found.tsx | app/+not-found.tsx se muestra cuando la dirección no tiene archivo · sin ella, sale «Unmatched Route», en inglés
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Un mensaje viene dirigido a la **isla Bruma** (es una broma de alguien). Bruma toca el enlace y el espejo muestra, en inglés, *Unmatched Route*. —¿Qué es esto? Ni sé qué dice.

#### Gheco sugiere
Cuando una dirección **no tiene archivo**, Expo Router busca **`app/+not-found.tsx`** y muestra esa pantalla. Si no existe, muestra la suya, en inglés: *Unmatched Route* («ruta sin pareja»).

Estás escribiendo `app/+not-found.tsx`. Es una pantalla como cualquier otra, con `export default`.

#### Desafío
Hacé que la pantalla de «no existe» diga **Esa isla no está en el mapa** y tenga un enlace para volver a `/`.

#### Pasos
1. Cambiá el texto del `Text` por `Esa isla no está en el mapa`.
2. Abajo, agregá `<Link href="/">Volver a las islas</Link>` (importá `Link` de `'expo-router'`).
3. Tocá **Ejecutar**: el dedo toca el enlace a la isla que no existe.

#### Pantalla
app/+not-found.tsx

#### Eventos
```
tocar "Isla bruma"
```

#### Estado
```
#aviso
```

#### Archivos
app/index.tsx
```tsx
import { View } from 'react-native';
import { Link } from 'expo-router';

export default function Islas() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Link href="/coral">Isla coral</Link>
      <Link href="/bruma">Isla bruma</Link>
    </View>
  );
}
```

app/coral.tsx
```tsx
import { Text } from 'react-native';

export default function Coral() {
  return <Text style={{ padding: 24 }}>La Isla Coral</Text>;
}
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function NoExiste() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="aviso">???</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#aviso: Esa isla no está en el mapa
```

#### Solución
```tsx
import { View, Text } from 'react-native';
import { Link } from 'expo-router';

export default function NoExiste() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="aviso">Esa isla no está en el mapa</Text>
      <Link href="/">Volver a las islas</Link>
    </View>
  );
}
```

#### Al superarla
*Esa isla no está en el mapa.* Bruma se ríe. —Isla Bruma. Muy gracioso. Igual, si algún día la hacen, la quiero con faro.

Un esqueleto de niebla, que se había armado en el borde del mapa con huesos de direcciones perdidas, se deshace en el aire.

#### Imagen
- El borde del mapa: el último puente termina en el aire, sobre el mar, con un cartel que dice «???»; huesos de niebla flotan alrededor.
- Un esqueleto hecho de niebla blanca se deshace en jirones.
- Bruma (campera gris perla con capucha, bufanda celeste) y Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) miran desde la última tabla; Gheco.

## R03-N03 · Pestañas, puertas cerradas y lo que hay debajo

```meta
tipo: tema
padre: R03-N02
precio: 10
criatura: orco
temas: rn.navegacion
usa: react.native, react.componentes, react.router
```

### Crónica

En la tercera isla está la **casa de postas**, donde Bruma deja y busca mensajes. Su espejo ya tiene muchas pantallas, pero para pasar de los mensajes al mapa tiene que volver, volver y volver. —En la casa de postas el espejo grande tiene **solapas abajo** —dice—, como las de un fichero. Tocás una y estás ahí.

Y en la puerta de atrás hay un cartel: *Solo carteros*. —Ahí no entra cualquiera —explica Bruma—. Si no dijiste quién sos, te manda a anotarte.

### Objetivos

- Poner **pestañas** abajo con `<Tabs>` en el `_layout.tsx`.
- Mostrar un número en una pestaña con `tabBarBadge`.
- Mandar a otra pantalla con `<Redirect>` cuando falta algo (una «ruta protegida»).
- Conocer **React Navigation**, la biblioteca que Expo Router usa por debajo, y moverse con `navigation.navigate`.

### Antes de empezar

- Pantallas que se apilan y parámetros (R03-N01 y R03-N02).

### Explicación

#### Pestañas
Con **`<Tabs>`** en vez de `<Stack>`, las pantallas de la carpeta se muestran con una **barra de pestañas abajo** (*tabs*, en inglés). Cada pestaña es un archivo, igual que antes:

```tsx
import { Tabs } from 'expo-router';

export default function Layout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="mensajes" options={{ title: 'Mensajes', tabBarBadge: 3 }} />
    </Tabs>
  );
}
```

`tabBarBadge` pone un **globito** con un número arriba de la pestaña. En Android, «atrás» en una pestaña que no es la primera vuelve a la primera.

#### Puertas cerradas: `Redirect`
**`<Redirect href="/entrar" />`** es un componente que no dibuja nada: apenas aparece, **manda a otra pantalla** (reemplaza a la de ahora). Sirve para las **rutas protegidas**, las que necesitan algo antes:

```tsx
if (!cartero) {
  return <Redirect href="/entrar" />;
}
```

#### Lo que hay debajo: React Navigation
Expo Router está construido sobre **React Navigation**, una biblioteca más vieja donde las pantallas no son archivos sino componentes que se anotan a mano:

```tsx
const Pila = createNativeStackNavigator();

<NavigationContainer>
  <Pila.Navigator>
    <Pila.Screen name="Islas" component={Islas} />
    <Pila.Screen name="Faro" component={Faro} />
  </Pila.Navigator>
</NavigationContainer>
```

Cada pantalla recibe **`navigation`** (para moverse: `navigation.navigate('Faro')`, `navigation.goBack()`) y **`route`** (sus parámetros: `route.params`). Muchas apps que vas a encontrar están hechas así. En este curso usamos Expo Router, pero conviene reconocerlo.

### Código de ejemplo

`app/_layout.tsx`
```tsx
import { Tabs } from 'expo-router';

export default function Layout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#0e7490' }}>
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="mensajes" options={{ title: 'Mensajes', tabBarBadge: 3 }} />
    </Tabs>
  );
}
```

`app/index.tsx`
```tsx
import { Text } from 'react-native';

export default function Inicio() {
  return <Text style={{ padding: 24 }}>La casa de postas</Text>;
}
```

`app/mensajes.tsx`
```tsx
import { Text } from 'react-native';

export default function Mensajes() {
  return <Text style={{ padding: 24 }}>3 mensajes sin entregar</Text>;
}
```

### ¿Para qué sirve?

Casi todas las apps grandes tienen pestañas abajo (inicio, buscar, perfil) y pantallas que piden entrar primero. Con `Tabs` y `Redirect` se arman en pocas líneas.

### Errores habituales

**Orco: un `name` que no coincide.** `<Tabs.Screen name="mensaje">` cuando el archivo es `mensajes.tsx` no le pone el título a nadie y suma una pestaña rara. El `name` es el archivo sin `.tsx`.

**Redirigir siempre.** Un `Redirect` sin `if` manda a otra pantalla siempre, y si esa pantalla también redirige, quedan dando vueltas.

### Referencias

- [Pestañas en Expo Router](https://docs.expo.dev/router/advanced/tabs/) (en inglés).
- [Redirect y rutas protegidas](https://docs.expo.dev/router/advanced/authentication/) (en inglés).
- [React Navigation](https://reactnavigation.org/docs/getting-started) (en inglés).

### Micro-misión R03-N03-P1 · Solapas como las de un fichero

```meta
lugar: Los Puentes de Niebla, la casa de postas
personajes: Vex, Gheco, Bruma
carta: Tabs | en el _layout: <Tabs> en vez de <Stack> · cada archivo es una pestaña de la barra de abajo · se importa de 'expo-router'
recompensa: xp 10, oro 10
```

#### Escena
—Inicio y mensajes —dice Bruma—. Dos solapas abajo, y que se toquen.

#### Gheco sugiere
Estás escribiendo **`app/_layout.tsx`**. Hoy dice `<Stack>`: las pantallas se apilan. Si lo cambiás por **`<Tabs>`**, las pantallas de la carpeta pasan a ser **pestañas** en una barra abajo:

```tsx
import { Tabs } from 'expo-router';

<Tabs>
  <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
</Tabs>
```

#### Desafío
Cambiá la pila por pestañas.

#### Pasos
1. En el `import`, cambiá `Stack` por `Tabs`.
2. Cambiá `<Stack>` y `</Stack>` por `<Tabs>` y `</Tabs>`, y los dos `Stack.Screen` por `Tabs.Screen`.
3. Tocá **Ejecutar**: el dedo toca la pestaña **Mensajes**.

#### Pantalla
app/_layout.tsx

#### Eventos
```
tocar "Mensajes"
```

#### Estado
```
ruta
[role="tab"][aria-selected="true"]
```

#### Archivos
app/index.tsx
```tsx
import { Text } from 'react-native';

export default function Inicio() {
  return <Text style={{ padding: 24 }}>La casa de postas</Text>;
}
```

app/mensajes.tsx
```tsx
import { Text } from 'react-native';

export default function Mensajes() {
  return <Text style={{ padding: 24 }}>3 mensajes sin entregar</Text>;
}
```

#### Código inicial
```tsx
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Inicio' }} />
      <Stack.Screen name="mensajes" options={{ title: 'Mensajes' }} />
    </Stack>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /mensajes
[role="tab"][aria-selected="true"]: Mensajes
```

#### Solución
```tsx
import { Tabs } from 'expo-router';

export default function Layout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="mensajes" options={{ title: 'Mensajes' }} />
    </Tabs>
  );
}
```

#### Al superarla
Abajo del espejo aparecen dos solapas, **Inicio** y **Mensajes**, y la que se toca se pinta. Bruma salta de una a la otra diez veces seguidas, nada más que porque puede.

#### Imagen
- La casa de postas: un galpón de madera sobre pilotes, con casilleros de mensajes en la pared y un fichero enorme con solapas de colores.
- Bruma (chica de 14 años, campera gris perla con capucha, bufanda celeste, botas de goma, mochila con un espejo atado) toca las solapas del fichero.
- Vex (androide de vitral con las líneas de neón encendidas, capa larga de neón, hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) muestra su espejo con dos pestañas abajo; Gheco.

### Micro-misión R03-N03-P2 · El globito rojo

```meta
lugar: Los Puentes de Niebla, la casa de postas
personajes: Vex, Gheco, Bruma
carta: tabBarBadge | options={{ tabBarBadge: 3 }} · un globito con un número arriba de la pestaña · para avisar que hay algo nuevo
recompensa: xp 10, oro 10
```

#### Escena
—Y que la solapa de mensajes avise cuántos hay —pide Bruma—. Si no, me olvido.

#### Gheco sugiere
En las opciones de una pestaña, **`tabBarBadge`** pone un **globito** con un número (o un texto corto) arriba de ella:

```tsx
<Tabs.Screen name="mensajes" options={{ title: 'Mensajes', tabBarBadge: 3 }} />
```

*Badge* quiere decir «chapita».

#### Desafío
Mostrá un globito con un **3** en la pestaña **Mensajes**.

#### Pasos
1. En las `options` de la pestaña `mensajes`, agregá `tabBarBadge: 3`.
2. Tocá **Ejecutar**.

#### Pantalla
app/_layout.tsx

#### Estado
```
[role="tab"]
```

#### Archivos
app/index.tsx
```tsx
import { Text } from 'react-native';

export default function Inicio() {
  return <Text style={{ padding: 24 }}>La casa de postas</Text>;
}
```

app/mensajes.tsx
```tsx
import { Text } from 'react-native';

export default function Mensajes() {
  return <Text style={{ padding: 24 }}>3 mensajes sin entregar</Text>;
}
```

#### Código inicial
```tsx
import { Tabs } from 'expo-router';

export default function Layout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="mensajes" options={{ title: 'Mensajes' }} />
    </Tabs>
  );
}
```

#### Salida esperada
```
── Estado ──
[role="tab"]: Inicio
[role="tab"]: Mensajes3
```

#### Solución
```tsx
import { Tabs } from 'expo-router';

export default function Layout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="mensajes" options={{ title: 'Mensajes', tabBarBadge: 3 }} />
    </Tabs>
  );
}
```

#### Al superarla
Un globito rojo con un **3** aparece arriba de **Mensajes**. —Ahora sí no me olvido —dice Bruma, y se pone a entregar.

#### Imagen
- Los casilleros de la casa de postas, uno con tres sobres asomando y una chapita roja clavada.
- Bruma (campera gris perla con capucha, bufanda celeste) saca los tres sobres.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) con el espejo, donde una pestaña tiene un globito rojo; Gheco.

### Micro-misión R03-N03-P3 · Solo carteros

```meta
lugar: Los Puentes de Niebla, la puerta de atrás de la casa de postas
personajes: Vex, Gheco, Bruma
carta: Redirect | <Redirect href="/entrar" /> · no dibuja nada: manda a otra pantalla apenas aparece · con un if, para las rutas protegidas
recompensa: xp 10, oro 10
```

#### Escena
La pantalla de **mensajes** muestra los mensajes de todos. —Eso no puede ser —dice Bruma—. Si no dijiste quién sos, tiene que mandarte a anotarte.

#### Gheco sugiere
**`<Redirect href="/entrar" />`** (de `'expo-router'`) es un componente que no dibuja nada: apenas aparece, **manda a otra pantalla**. Con un `if`, la pantalla se protege:

```tsx
if (!cartero) {
  return <Redirect href="/entrar" />;
}
```

`cartero` viene de `sesion.ts` (lo ves en **Archivos**): todavía nadie se anotó, así que vale `null`. `!cartero` se lee «no hay cartero».

#### Desafío
Si no hay cartero, mandá a `/entrar`.

#### Pasos
1. Importá `Redirect` de `'expo-router'`.
2. Antes del `return`, agregá `if (!cartero) { return <Redirect href="/entrar" />; }`.
3. Tocá **Ejecutar**.

#### Estado
```
ruta
pantallas
```

#### Archivos
sesion.ts
```tsx
export const cartero: string | null = null;
```

app/entrar.tsx
```tsx
import { Text } from 'react-native';

export default function Entrar() {
  return <Text style={{ padding: 24 }}>¿Quién sos? Anotate para ver los mensajes.</Text>;
}
```

#### Código inicial
```tsx
import { Text } from 'react-native';
import { cartero } from '../sesion';

export default function Mensajes() {
  return <Text style={{ padding: 24 }}>Mensajes de toda la isla</Text>;
}
```

#### Salida esperada
```
── Estado ──
ruta: /entrar
pantallas: /entrar
```

#### Solución
```tsx
import { Text } from 'react-native';
import { Redirect } from 'expo-router';
import { cartero } from '../sesion';

export default function Mensajes() {
  if (!cartero) {
    return <Redirect href="/entrar" />;
  }

  return <Text style={{ padding: 24 }}>Mensajes de toda la isla</Text>;
}
```

#### Al superarla
El espejo ni muestra los mensajes: salta directo a *¿Quién sos?*. Bruma asiente. —Así me gusta. Que la puerta pregunte.

Un orco de niebla que espiaba los mensajes por la ventana se va, refunfuñando.

#### Imagen
- La puerta de atrás de la casa de postas, con un cartel pintado a mano: «Solo carteros»; la niebla en el muelle.
- Un orco grandote hecho de niebla gris se aleja refunfuñando, con un sobre que no pudo abrir.
- Bruma (campera gris perla con capucha, bufanda celeste) cruzada de brazos en la puerta; Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) con el espejo; Gheco.

### Micro-misión R03-N03-P4 · Lo que hay debajo

```meta
lugar: Los Puentes de Niebla, el sótano de la casa de postas
personajes: Vex, Gheco, Bruma, Reacta
carta: navigation.navigate | React Navigation: cada pantalla recibe navigation · navigation.navigate('Faro') abre la pantalla que se llama Faro · las pantallas se anotan con Pila.Screen
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
En el sótano de la casa de postas hay un espejo viejísimo, de los primeros que tejió Reacta. —Este es de antes de los archivos —dice ella, sacudiéndole el polvo con una pata—. Acá las pantallas se anotaban a mano.

#### Gheco sugiere
Esto es **React Navigation**, lo que Expo Router usa por debajo. Las pantallas no son archivos: se anotan en un **navegador** con su nombre y su componente:

```tsx
<Pila.Screen name="Faro" component={Faro} />
```

Cada pantalla recibe **`navigation`**, para moverse. Para abrir otra, se usa su **nombre**:

```tsx
navigation.navigate('Faro')
```

En este código, `Islas` ya recibe `navigation` (está en sus props).

#### Desafío
Hacé que el botón **Ir al faro** abra la pantalla **Faro**.

#### Pasos
1. Al `Pressable`, agregale `onPress={() => navigation.navigate('Faro')}`.
2. Tocá **Ejecutar**.

#### Eventos
```
tocar "Ir al faro"
```

#### Estado
```
ruta
pantallas
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack';

type Pantallas = { Islas: undefined; Faro: undefined };
const Pila = createNativeStackNavigator<Pantallas>();

function Islas({ navigation }: NativeStackScreenProps<Pantallas, 'Islas'>) {
  return (
    <View style={{ padding: 24 }}>
      <Pressable style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Ir al faro</Text>
      </Pressable>
    </View>
  );
}

function Faro() {
  return <Text style={{ padding: 24 }}>El faro viejo</Text>;
}

export default function App() {
  return (
    <NavigationContainer>
      <Pila.Navigator>
        <Pila.Screen name="Islas" component={Islas} />
        <Pila.Screen name="Faro" component={Faro} />
      </Pila.Navigator>
    </NavigationContainer>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: Faro
pantallas: Islas › Faro
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack';

type Pantallas = { Islas: undefined; Faro: undefined };
const Pila = createNativeStackNavigator<Pantallas>();

function Islas({ navigation }: NativeStackScreenProps<Pantallas, 'Islas'>) {
  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={() => navigation.navigate('Faro')} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Ir al faro</Text>
      </Pressable>
    </View>
  );
}

function Faro() {
  return <Text style={{ padding: 24 }}>El faro viejo</Text>;
}

export default function App() {
  return (
    <NavigationContainer>
      <Pila.Navigator>
        <Pila.Screen name="Islas" component={Islas} />
        <Pila.Screen name="Faro" component={Faro} />
      </Pila.Navigator>
    </NavigationContainer>
  );
}
```

#### Al superarla
*El faro viejo*, encima de las islas, con su flecha para volver. —Igual que con los archivos —dice Vex. —Igual —sonríe Reacta—. Los archivos son esto, pero ordenado solo.

#### Imagen
- El sótano de la casa de postas: estantes con espejos viejos tejidos a mano, telarañas de luz celeste, un farol.
- Reacta (araña tejedora de cristal celeste translúcido, redondeada, ocho patas finas como agujas de tejer, ojos grandes como anteojos, chal de hilos de luz) le sacude el polvo a un espejo antiguo con una pata.
- Bruma (campera gris perla con capucha, bufanda celeste) y Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) miran; Gheco.

### Micro-misión R03-N03-P5 · Un paquete para el faro

```meta
lugar: Los Puentes de Niebla, el sótano de la casa de postas
personajes: Vex, Gheco, Bruma, Reacta
carta: route.params | navigation.navigate('Faro', { paquetes: 2 }) manda datos · la pantalla los lee en route.params.paquetes · el tipo dice qué parámetros tiene cada una
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
—Y para decirle al faro cuántos paquetes llevás —pregunta Bruma—, ¿cómo se hacía en los espejos viejos?

#### Gheco sugiere
`navigation.navigate` acepta un segundo valor: los **parámetros**, en un objeto:

```tsx
navigation.navigate('Faro', { paquetes: 2 })
```

La otra pantalla los lee en **`route.params`**:

```tsx
function Faro({ route }: NativeStackScreenProps<Pantallas, 'Faro'>) {
  return <Text>{route.params.paquetes}</Text>;
}
```

El tipo `Pantallas` dice qué parámetros tiene cada pantalla: `Faro: { paquetes: number }`. A diferencia de Expo Router, acá los números llegan como números.

#### Desafío
Mostrá en el faro cuántos paquetes llegaron.

#### Pasos
1. En `Faro`, cambiá `???` por `{route.params.paquetes}`.
2. Tocá **Ejecutar**.

#### Eventos
```
tocar "Llevar 2 paquetes"
```

#### Estado
```
#paquetes
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack';

type Pantallas = { Islas: undefined; Faro: { paquetes: number } };
const Pila = createNativeStackNavigator<Pantallas>();

function Islas({ navigation }: NativeStackScreenProps<Pantallas, 'Islas'>) {
  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={() => navigation.navigate('Faro', { paquetes: 2 })} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Llevar 2 paquetes</Text>
      </Pressable>
    </View>
  );
}

function Faro({ route }: NativeStackScreenProps<Pantallas, 'Faro'>) {
  return <Text nativeID="paquetes" style={{ padding: 24 }}>Llegaron ??? paquetes</Text>;
}

export default function App() {
  return (
    <NavigationContainer>
      <Pila.Navigator>
        <Pila.Screen name="Islas" component={Islas} />
        <Pila.Screen name="Faro" component={Faro} />
      </Pila.Navigator>
    </NavigationContainer>
  );
}
```

#### Salida esperada
```
── Estado ──
#paquetes: Llegaron 2 paquetes
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack';

type Pantallas = { Islas: undefined; Faro: { paquetes: number } };
const Pila = createNativeStackNavigator<Pantallas>();

function Islas({ navigation }: NativeStackScreenProps<Pantallas, 'Islas'>) {
  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={() => navigation.navigate('Faro', { paquetes: 2 })} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Llevar 2 paquetes</Text>
      </Pressable>
    </View>
  );
}

function Faro({ route }: NativeStackScreenProps<Pantallas, 'Faro'>) {
  return <Text nativeID="paquetes" style={{ padding: 24 }}>Llegaron {route.params.paquetes} paquetes</Text>;
}

export default function App() {
  return (
    <NavigationContainer>
      <Pila.Navigator>
        <Pila.Screen name="Islas" component={Islas} />
        <Pila.Screen name="Faro" component={Faro} />
      </Pila.Navigator>
    </NavigationContainer>
  );
}
```

#### Al superarla
*Llegaron 2 paquetes.* Reacta vuelve a poner el espejo viejo en su estante, con cuidado. —Los dos caminos llegan al mismo faro —dice—. Elegí el que te quede más cómodo. —Los archivos —dice Bruma, sin dudar.

#### Imagen
- El sótano de la casa de postas, con el espejo antiguo encendido sobre una mesa: muestra un faro y el número 2.
- Bruma (campera gris perla con capucha, bufanda celeste) deja dos paquetes atados con cuerda sobre la mesa.
- Reacta (araña de cristal celeste, ocho patas como agujas de tejer, ojos como anteojos) y Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho); Gheco.

## R03-N04 · Lo que el espejo recuerda: AsyncStorage y persist

```meta
tipo: tema
padre: R03-N03
precio: 10
criatura: ogro
temas: rn.guardar
usa: react.native, react.estado, react.efectos, react.store
```

### Crónica

A la mañana, Bruma abre su espejo y grita. —¡Se olvidó de todo! Mi nombre, los mensajes que entregué, todo. Anoche lo cerré y hoy está vacío.

Reacta baja por su hilo, despacio. —Un espejo que solo muestra se olvida cuando se cierra —dice—. Hay que enseñarle a **recordar**. Te tejo un hilo nuevo.

Del hueco de una de sus patas sale un hilo plateado que se enrosca en el espejo de Vex. Es el cuarto hilo: **la memoria**.

### Objetivos

- Guardar un texto en el celular con **AsyncStorage** (`setItem`) y leerlo al abrir la app (`getItem`).
- Guardar listas y objetos pasándolos a texto con `JSON.stringify`, y volverlos atrás con `JSON.parse`.
- Borrar lo guardado con `removeItem`.
- Hacer que un Núcleo de Zustand se guarde solo con **`persist`**.

### Antes de empezar

- Los efectos (`useEffect`) y Zustand, del curso de React (R04).
- En la web guardabas con `localStorage` (JavaScript). AsyncStorage es lo mismo, pero en el celular.

### Explicación

#### El estado se borra al cerrar
Todo lo que está en `useState` vive **mientras la app está abierta**. Cuando se cierra, se pierde. Para que algo dure, hay que **guardarlo en el celular**.

#### AsyncStorage
**AsyncStorage** es un cajón del celular donde se guardan **textos** con un **nombre** (la *clave*). Se importa de `'@react-native-async-storage/async-storage'`:

| Qué | Cómo |
|---|---|
| guardar | `await AsyncStorage.setItem('cartero', 'Bruma')` |
| leer | `const nombre = await AsyncStorage.getItem('cartero')` (da `null` si no hay nada) |
| borrar | `await AsyncStorage.removeItem('cartero')` |

*Async* quiere decir que **tarda un poquito**: el celular tiene que ir a buscar al cajón. Por eso cada cosa devuelve una **promesa** y se espera con **`await`**, adentro de una función **`async`** (lo viste en JavaScript con `fetch`).

#### Leer al abrir: `useEffect`
Para leer apenas se abre la pantalla, se usa un efecto que corre una vez (`[]`). La función del efecto no puede ser `async`, así que adentro se hace una:

```tsx
useEffect(() => {
  async function leer() {
    const guardado = await AsyncStorage.getItem('cartero');
    if (guardado) setNombre(guardado);
  }
  leer();
}, []);
```

#### Listas y objetos: JSON
AsyncStorage solo guarda **textos**. Una lista se pasa a texto con **`JSON.stringify`** y se vuelve atrás con **`JSON.parse`**:

```tsx
await AsyncStorage.setItem('mensajes', JSON.stringify(['coral', 'faro']));   // '["coral","faro"]'
const lista = JSON.parse((await AsyncStorage.getItem('mensajes')) ?? '[]');  // ['coral', 'faro']
```

`?? '[]'` quiere decir: si no había nada (`null`), usá una lista vacía.

#### Un Núcleo que se guarda solo: `persist`
Con Zustand no hace falta nada de esto: el envoltorio **`persist`** (de `'zustand/middleware'`) guarda el Núcleo cada vez que cambia y lo lee al abrir. Hay que decirle **dónde**: en el celular, AsyncStorage.

```tsx
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useCartero = create<Cartero>()(
  persist(
    (set) => ({ entregas: 0, entregar: () => set((s) => ({ entregas: s.entregas + 1 })) }),
    { name: 'cartero', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
```

- `name`: la clave con la que se guarda.
- `storage`: dónde; `createJSONStorage` lo pasa a JSON solo.
- Ojo con el `()` de más después de `create<Cartero>`: con `persist`, TypeScript lo necesita.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [nombre, setNombre] = useState('');

  useEffect(() => {
    async function leer() {
      const guardado = await AsyncStorage.getItem('cartero');
      if (guardado) setNombre(guardado);
    }
    leer();
  }, []);

  async function guardar() {
    await AsyncStorage.setItem('cartero', nombre);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput value={nombre} onChangeText={setNombre} placeholder="Tu nombre" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={guardar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Guardar</Text>
      </Pressable>
    </View>
  );
}
```

### ¿Para qué sirve?

El nombre de quien usa la app, la lista de compras, el récord de un juego, si ya vio la bienvenida: todo lo que tiene que seguir ahí mañana se guarda en el celular.

### Errores habituales

**Ogro: guardar una lista sin JSON.** `setItem('mensajes', lista)` falla: AsyncStorage solo guarda textos. Pasala con `JSON.stringify`.

**Olvidar el `await`.** Sin `await`, `getItem` da una promesa (algo que todavía no llegó), no el texto.

**Leer con `JSON.parse(null)`.** Si no había nada guardado, `getItem` da `null`. Usá `?? '[]'` (o `?? '{}'`).

### Referencias

- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/docs/usage/) (en inglés).
- [persist de Zustand](https://zustand.docs.pmnd.rs/integrations/persisting-store-data) (en inglés).

### Micro-misión R03-N04-P1 · Anotar el nombre

```meta
lugar: Los Puentes de Niebla, la casilla de Bruma, a la mañana
personajes: Vex, Gheco, Bruma, Reacta
carta: AsyncStorage.setItem | await AsyncStorage.setItem('cartero', nombre) · guarda un texto en el celular con una clave · dura aunque se cierre la app
recompensa: xp 10, oro 10
```

#### Escena
—Primero, mi nombre —dice Bruma—. Que no se lo olvide nunca más.

#### Gheco sugiere
**AsyncStorage** guarda un **texto** en el celular, con un nombre (la **clave**):

```tsx
await AsyncStorage.setItem('cartero', nombre);
```

Tarda un poquito, por eso va con **`await`**, adentro de una función **`async`**. La función `guardar` ya es `async`: falta lo de adentro.

#### Desafío
Guardá el nombre con la clave **cartero**.

#### Pasos
1. Adentro de `guardar`, agregá `await AsyncStorage.setItem('cartero', nombre);`.
2. Tocá **Ejecutar**: el dedo escribe *Bruma* y toca **Guardar**.

#### Eventos
```
escribir #nombre Bruma
tocar "Guardar"
esperar 10
```

#### Estado
```
guardado cartero
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [nombre, setNombre] = useState('');

  async function guardar() {
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput testID="nombre" value={nombre} onChangeText={setNombre} placeholder="Tu nombre" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={guardar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Guardar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
guardado cartero: Bruma
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [nombre, setNombre] = useState('');

  async function guardar() {
    await AsyncStorage.setItem('cartero', nombre);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput testID="nombre" value={nombre} onChangeText={setNombre} placeholder="Tu nombre" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={guardar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Guardar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*cartero: Bruma*, en el cajón del espejo. El hilo plateado de Reacta brilla un segundo. —Anotado —dice Gheco—. Ahora falta que lo lea cuando se abre.

#### Imagen
- La casilla de Bruma a la mañana: luz gris entrando por la ventana, la niebla afuera más clara, una taza humeante sobre la mesa.
- Bruma (chica de 14 años, campera gris perla con capucha, bufanda celeste, botas de goma) escribe su nombre en el espejo de Vex.
- Vex (androide de vitral con las líneas de neón encendidas, capa larga de neón, hueco oscuro en el pecho) sostiene el espejo, del que sale un hilo plateado; Reacta (araña de cristal celeste, ocho patas como agujas de tejer) cuelga del techo; Gheco.

### Micro-misión R03-N04-P2 · Buen día, Bruma

```meta
lugar: Los Puentes de Niebla, la casilla de Bruma
personajes: Vex, Gheco, Bruma
carta: AsyncStorage.getItem | const guardado = await AsyncStorage.getItem('cartero') · da el texto, o null si no había nada · en un useEffect con [], al abrir
recompensa: xp 10, oro 10
```

#### Escena
Al día siguiente, Bruma abre el espejo. Su nombre está guardado (el cajón ya lo tiene), pero la pantalla dice *Buen día, ¿quién sos?*. —Lo tiene y no lo usa —se queja.

#### Gheco sugiere
Para leer al abrir, va un **`useEffect`** con `[]` (corre una vez, cuando aparece la pantalla). Adentro, una función `async` que lee con **`getItem`**:

```tsx
useEffect(() => {
  async function leer() {
    const guardado = await AsyncStorage.getItem('cartero');
    if (guardado) setNombre(guardado);
  }
  leer();
}, []);
```

`getItem` da el texto guardado, o `null` si no había nada: por eso el `if`.

#### Desafío
Leé el nombre guardado al abrir la app.

#### Pasos
1. Adentro del `useEffect`, escribí la función `leer` como arriba y llamala con `leer();`.
2. Tocá **Ejecutar**: el cajón ya tiene `cartero = Bruma`.

#### Almacenamiento
```
local cartero = Bruma
```

#### Eventos
```
esperar 10
```

#### Estado
```
#saludo
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [nombre, setNombre] = useState('¿quién sos?');

  useEffect(() => {
  }, []);

  return <Text nativeID="saludo" style={{ padding: 24 }}>Buen día, {nombre}</Text>;
}
```

#### Salida esperada
```
── Estado ──
#saludo: Buen día, Bruma
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [nombre, setNombre] = useState('¿quién sos?');

  useEffect(() => {
    async function leer() {
      const guardado = await AsyncStorage.getItem('cartero');
      if (guardado) setNombre(guardado);
    }
    leer();
  }, []);

  return <Text nativeID="saludo" style={{ padding: 24 }}>Buen día, {nombre}</Text>;
}
```

#### Al superarla
*Buen día, Bruma.* Bruma cierra el espejo, lo abre, lo cierra, lo abre. Cada vez la saluda por su nombre. —Me reconoce —dice, emocionada.

#### Imagen
- La casilla de Bruma, la cama deshecha, la mochila colgada de un clavo, la ventana con niebla.
- Bruma (campera gris perla con capucha, bufanda celeste) recién levantada, sonríe mirando el espejo que dice su nombre.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) apoyada en la pared; Gheco sobre la mochila.

### Micro-misión R03-N04-P3 · La lista de entregas

```meta
lugar: Los Puentes de Niebla, el puente a Coral
personajes: Vex, Gheco, Bruma
criatura: ogro
carta: JSON.stringify | AsyncStorage solo guarda textos · JSON.stringify(lista) pasa la lista a texto: '["coral","faro"]' · sin eso, falla
recompensa: xp 10, oro 10
```

#### Escena
Bruma quiere guardar las islas donde ya entregó, pero el espejo ni arranca: un **ogro** de niebla se sienta encima del cajón. *Argument of type 'string[]' is not assignable to parameter of type 'string'*: le están dando una lista donde va un texto.

#### Gheco sugiere
AsyncStorage guarda **textos**, y `entregadas` es una **lista**. Se pasa a texto con **`JSON.stringify`**:

```tsx
JSON.stringify(['coral', 'faro'])   // '["coral","faro"]'
```

#### Desafío
Guardá la lista pasada a texto.

#### Pasos
1. En `setItem`, cambiá `nuevas` por `JSON.stringify(nuevas)`.
2. Tocá **Ejecutar**: el dedo entrega en coral y en faro.

#### Eventos
```
tocar "Entregar en coral"
tocar "Entregar en faro"
esperar 10
```

#### Estado
```
guardado entregadas
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [entregadas, setEntregadas] = useState<string[]>([]);

  async function entregar(isla: string) {
    const nuevas = [...entregadas, isla];
    setEntregadas(nuevas);
    await AsyncStorage.setItem('entregadas', nuevas);
  }

  return (
    <View style={{ padding: 24, gap: 8 }}>
      {['coral', 'faro'].map((isla) => (
        <Pressable key={isla} onPress={() => entregar(isla)} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>Entregar en {isla}</Text>
        </Pressable>
      ))}
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
guardado entregadas: ["coral","faro"]
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [entregadas, setEntregadas] = useState<string[]>([]);

  async function entregar(isla: string) {
    const nuevas = [...entregadas, isla];
    setEntregadas(nuevas);
    await AsyncStorage.setItem('entregadas', JSON.stringify(nuevas));
  }

  return (
    <View style={{ padding: 24, gap: 8 }}>
      {['coral', 'faro'].map((isla) => (
        <Pressable key={isla} onPress={() => entregar(isla)} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>Entregar en {isla}</Text>
        </Pressable>
      ))}
    </View>
  );
}
```

#### Al superarla
*entregadas: ["coral","faro"]*. El ogro se levanta del cajón, confundido, y se va caminando por el puente. —Era un ogro de listas sin envolver —explica Gheco.

#### Imagen
- Un puente de cuerda hacia la Isla Coral, la niebla rosada por el coral de abajo.
- Un ogro grandote de niebla gris, sentado sobre un cajón de madera, se levanta confundido.
- Bruma (campera gris perla con capucha, bufanda celeste) envuelve una lista de papel en un sobre; Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) con el espejo; Gheco.

### Micro-misión R03-N04-P4 · Desenvolver la lista

```meta
lugar: Los Puentes de Niebla, la casilla de Bruma, a la noche
personajes: Vex, Gheco, Bruma
carta: JSON.parse | JSON.parse('["coral","faro"]') vuelve a ser una lista · ?? '[]' por si no había nada guardado (null)
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
A la noche, Bruma quiere contar cuántas entregas hizo. La lista está guardada, pero como **texto**: el espejo dice que entregó en *17* islas (cuenta las letras).

#### Gheco sugiere
Lo que se guardó con `JSON.stringify` se desenvuelve con **`JSON.parse`**, y vuelve a ser una lista:

```tsx
const lista = JSON.parse(guardado ?? '[]');
```

`?? '[]'`: si `guardado` es `null` (no había nada), usa una lista vacía.

#### Desafío
Desenvolvé la lista antes de guardarla en el estado.

#### Pasos
1. Cambiá `setEntregadas(guardado ?? '')` por `setEntregadas(JSON.parse(guardado ?? '[]'))`.
2. Tocá **Ejecutar**.

#### Almacenamiento
```
local entregadas = ["coral","faro"]
```

#### Eventos
```
esperar 10
```

#### Estado
```
#cuenta
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [entregadas, setEntregadas] = useState<string[] | string>([]);

  useEffect(() => {
    async function leer() {
      const guardado = await AsyncStorage.getItem('entregadas');
      setEntregadas(guardado ?? '');
    }
    leer();
  }, []);

  return <Text nativeID="cuenta" style={{ padding: 24 }}>Entregaste en {entregadas.length} islas</Text>;
}
```

#### Salida esperada
```
── Estado ──
#cuenta: Entregaste en 2 islas
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [entregadas, setEntregadas] = useState<string[] | string>([]);

  useEffect(() => {
    async function leer() {
      const guardado = await AsyncStorage.getItem('entregadas');
      setEntregadas(JSON.parse(guardado ?? '[]'));
    }
    leer();
  }, []);

  return <Text nativeID="cuenta" style={{ padding: 24 }}>Entregaste en {entregadas.length} islas</Text>;
}
```

#### Al superarla
*Entregaste en 2 islas.* —Dos, no diecisiete —dice Bruma, y se ríe—. Diecisiete me hubiera gustado, igual.

#### Imagen
- La casilla de Bruma a la noche: un farol encendido, la niebla negra afuera, la mochila en el piso.
- Bruma (campera gris perla con capucha, bufanda celeste) sentada en la cama, cuenta con los dedos: dos.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) muestra el espejo con un 2; Gheco.

### Micro-misión R03-N04-P5 · Empezar de cero

```meta
lugar: Los Puentes de Niebla, la casa de postas
personajes: Vex, Gheco, Bruma
carta: AsyncStorage.removeItem | await AsyncStorage.removeItem('cartero') · borra lo guardado con esa clave · getItem va a dar null
recompensa: xp 10, oro 10
```

#### Escena
Bruma le presta el espejo a su primo, que también es cartero. —Pero que no aparezca mi nombre —dice—. Tiene que haber un botón para **olvidarme**.

#### Gheco sugiere
**`removeItem`** borra lo guardado con una clave:

```tsx
await AsyncStorage.removeItem('cartero');
```

Después, `getItem('cartero')` da `null`, como si nunca se hubiera guardado.

#### Desafío
Hacé que **Olvidarme** borre la clave **cartero**.

#### Pasos
1. Adentro de `olvidar`, agregá `await AsyncStorage.removeItem('cartero');` antes de `setNombre('')`.
2. Tocá **Ejecutar**.

#### Almacenamiento
```
local cartero = Bruma
```

#### Eventos
```
tocar "Olvidarme"
esperar 10
```

#### Estado
```
guardado cartero
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [nombre, setNombre] = useState('Bruma');

  async function olvidar() {
    setNombre('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Cartero: {nombre || 'nadie'}</Text>
      <Pressable onPress={olvidar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Olvidarme</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
guardado cartero: (no hay)
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [nombre, setNombre] = useState('Bruma');

  async function olvidar() {
    await AsyncStorage.removeItem('cartero');
    setNombre('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Cartero: {nombre || 'nadie'}</Text>
      <Pressable onPress={olvidar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Olvidarme</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
El cajón queda vacío. *Cartero: nadie.* Bruma le pasa el espejo a su primo. —Es tuyo. Pero devolvémelo.

#### Imagen
- La casa de postas, con la puerta abierta al muelle y la niebla.
- Bruma (campera gris perla con capucha, bufanda celeste) le pasa el espejo a un chico un poco más grande, de campera impermeable verde oscura cerrada y gorro de lana.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) mira; Gheco en un casillero.

### Micro-misión R03-N04-P6 · Un Núcleo que recuerda

```meta
lugar: Los Puentes de Niebla, la casa de postas
personajes: Vex, Gheco, Bruma, Reacta
carta: persist | create<T>()(persist((set) => ({…}), { name: 'cartero', storage: createJSONStorage(() => AsyncStorage) })) · el Núcleo se guarda solo cada vez que cambia
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
—Guardar y leer a mano cada cosa es mucho trabajo —dice Vex—. En Prismalia el Núcleo de Zus guardaba todo. —Acá también —dice Reacta—. Envolvelo.

#### Gheco sugiere
Con el envoltorio **`persist`** de Zustand, el Núcleo **se guarda solo** cada vez que cambia, y se lee solo al abrir. Se envuelve la función del Núcleo y se le dice el **nombre** y **dónde** guardar:

```tsx
const useCartero = create<Cartero>()(
  persist(
    (set) => ({ … lo de siempre … }),
    { name: 'cartero', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
```

- `persist` y `createJSONStorage` vienen de `'zustand/middleware'` (ya están importados).
- Fijate en el **`()`** de más después de `create<Cartero>`: con `persist`, TypeScript lo necesita.

#### Desafío
Envolvé el Núcleo con `persist`, con el nombre **cartero** y AsyncStorage.

#### Pasos
1. Cambiá `create<Cartero>((set) => ({ … }))` por `create<Cartero>()(persist((set) => ({ … }), { name: 'cartero', storage: createJSONStorage(() => AsyncStorage) }))`.
2. Tocá **Ejecutar**: el dedo entrega dos veces.

#### Eventos
```
tocar "Entregar"
tocar "Entregar"
esperar 10
```

#### Estado
```
guardado cartero
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Cartero = { entregas: number; entregar: () => void };

const useCartero = create<Cartero>((set) => ({
  entregas: 0,
  entregar: () => set((s) => ({ entregas: s.entregas + 1 })),
}));

export default function App() {
  const entregas = useCartero((s) => s.entregas);
  const entregar = useCartero((s) => s.entregar);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Entregas: {entregas}</Text>
      <Pressable onPress={entregar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Entregar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
guardado cartero: {"state":{"entregas":2},"version":0}
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Cartero = { entregas: number; entregar: () => void };

const useCartero = create<Cartero>()(
  persist(
    (set) => ({
      entregas: 0,
      entregar: () => set((s) => ({ entregas: s.entregas + 1 })),
    }),
    { name: 'cartero', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export default function App() {
  const entregas = useCartero((s) => s.entregas);
  const entregar = useCartero((s) => s.entregar);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Entregas: {entregas}</Text>
      <Pressable onPress={entregar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Entregar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
En el cajón aparece *cartero* con las entregas adentro, guardado solo. Reacta tira del hilo plateado y lo anuda en el borde del espejo de Vex. —Ya tiene **memoria** —dice—. Lo que pase, aunque no haya señal, lo va a guardar.

#### Imagen
- La casa de postas, con los casilleros llenos de sobres y la luz de un farol.
- Reacta (araña de cristal celeste translúcido, ocho patas como agujas de tejer, ojos como anteojos, chal de hilos de luz) anuda un hilo plateado en el borde del espejo de Vex.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) sostiene el espejo, que se ilumina; Bruma (campera gris perla con capucha, bufanda celeste) aplaude; Gheco.

### Micro-misión R03-N04-P7 · Abrir y que siga ahí

```meta
lugar: Los Puentes de Niebla, el muelle, al otro día
personajes: Vex, Gheco, Bruma
carta: persist al abrir | el Núcleo con persist lee solo lo guardado al abrir · si el name no coincide, empieza de cero
recompensa: xp 10, oro 10
```

#### Escena
Al otro día, Bruma abre el espejo: el cajón tiene sus 5 entregas, pero el espejo dice **0**. Alguien escribió mal el nombre del Núcleo.

#### Gheco sugiere
`persist` lee lo guardado **con el `name`** que le diste. Si el `name` no es el mismo con el que se guardó, no encuentra nada y empieza de cero. Lo guardado está con el nombre **cartero**.

#### Desafío
Arreglá el `name` para que el Núcleo lea las entregas guardadas.

#### Pasos
1. Cambiá `name: 'carteros'` por `name: 'cartero'`.
2. Tocá **Ejecutar**.

#### Almacenamiento
```
local cartero = {"state":{"entregas":5},"version":0}
```

#### Eventos
```
esperar 10
```

#### Estado
```
#entregas
```

#### Código inicial
```tsx
import { Text } from 'react-native';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Cartero = { entregas: number; entregar: () => void };

const useCartero = create<Cartero>()(
  persist(
    (set) => ({
      entregas: 0,
      entregar: () => set((s) => ({ entregas: s.entregas + 1 })),
    }),
    { name: 'carteros', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export default function App() {
  const entregas = useCartero((s) => s.entregas);

  return <Text nativeID="entregas" style={{ padding: 24 }}>Entregas: {entregas}</Text>;
}
```

#### Salida esperada
```
── Estado ──
#entregas: Entregas: 5
```

#### Solución
```tsx
import { Text } from 'react-native';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Cartero = { entregas: number; entregar: () => void };

const useCartero = create<Cartero>()(
  persist(
    (set) => ({
      entregas: 0,
      entregar: () => set((s) => ({ entregas: s.entregas + 1 })),
    }),
    { name: 'cartero', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export default function App() {
  const entregas = useCartero((s) => s.entregas);

  return <Text nativeID="entregas" style={{ padding: 24 }}>Entregas: {entregas}</Text>;
}
```

#### Al superarla
*Entregas: 5.* Bruma suelta el aire. —Pensé que había perdido una semana de trabajo.

#### Imagen
- El muelle de la isla a la mañana, botes atados, la niebla levantándose.
- Bruma (campera gris perla con capucha, bufanda celeste) mira aliviada el espejo de Vex, que muestra un 5.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho; un hilo plateado brilla en el borde de su espejo); Gheco.

## R03-N05 · Sin señal en medio del puente

```meta
tipo: tema
padre: R03-N04
precio: 10
criatura: troll
temas: rn.senal
usa: react.native, react.estado, react.efectos, react.datos
```

### Crónica

En el puente más largo, a mitad de camino, el espejo de Bruma se apaga. No del todo: muestra la pantalla, pero los mensajes no salen ni llegan. Desde el fondo de la niebla se oye un **canto** largo y triste.

—Es ella —dice Bruma, bajito—. La que canta en la niebla. Cuando canta, los espejos se quedan **sin señal**.

En el espejo de Vex aparece una cara conocida, con sobre en la mano: **Elefa**, la cartera del Puerto. —Te escucho cortado —dice—. Desde el Puerto contestamos los pedidos de todas las islas, pero si no hay señal, no llegan. Una buena app **no se rompe**: avisa, espera y reintenta. Y lo que no pudo mandar, lo **guarda** para después.

### Objetivos

- Atrapar el error de un pedido sin señal con `try` y `catch`, y avisarlo.
- Saber si hay señal con **NetInfo** (`useNetInfo`).
- Ofrecer **reintentar** y no dejar mandar mientras no hay señal.
- Guardar lo que no salió y mandarlo **solo** cuando vuelve la señal.

### Antes de empezar

- Guardar en el espejo (R03-N04).
- Pedir datos con `fetch`, `try` y `catch` (React, R04). En la caja, `fetch('/puerto/…')` le habla al **Puerto de Elefa**, que tarda un poquito en contestar.

### Explicación

#### Sin señal, `fetch` falla
En un celular la señal va y viene: un túnel, un ascensor, un puente con niebla. Sin señal, `fetch` **no devuelve nada**: tira un error, *Network request failed* («el pedido de red falló»). Si nadie lo atrapa, la app se queda trabada en «cargando».

```tsx
try {
  const res = await fetch('/puerto/mensajes');
  const lista = await res.json();
  setEstado(`Llegaron ${lista.length} mensajes`);
} catch {
  setEstado('Sin señal: probá de nuevo');
}
```

#### ¿Hay señal? NetInfo
**NetInfo** (de `'@react-native-community/netinfo'`) dice si el celular está conectado. El hook **`useNetInfo`** da un objeto que se actualiza solo:

```tsx
const red = useNetInfo();
red.isConnected   // true, false, o null mientras averigua
```

Para enterarse **cuando cambia** (fuera de lo que se dibuja), está `NetInfo.addEventListener`, que devuelve la función para dejar de escuchar (va en la limpieza del efecto):

```tsx
useEffect(() => {
  const dejar = NetInfo.addEventListener((estado) => {
    if (estado.isConnected) mandarPendientes();
  });
  return dejar;
}, []);
```

#### Guardar y mandar después
Lo que no se pudo mandar se guarda (con AsyncStorage) en una lista de **pendientes**. Cuando vuelve la señal, se saca la lista y se manda cada uno. Ojo: en un celular de verdad, NetInfo suele avisar «hay señal» **varias veces seguidas**; si cada aviso manda la lista, el mismo mensaje sale repetido. Por eso se usa un aviso, `mandando`, que está en `true` mientras se manda: si llega otro aviso en ese momento, no hace nada. Así funciona el WhatsApp cuando te quedás sin señal: el mensaje queda con el relojito y sale solo.

En el Espejo, los botones **📶** del celular y los eventos `sin-señal` y `con-señal` cortan y devuelven la señal.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';

export default function App() {
  const red = useNetInfo();
  const [estado, setEstado] = useState('');

  async function buscar() {
    setEstado('Buscando…');
    try {
      const res = await fetch('/puerto/mensajes');
      const lista = await res.json();
      setEstado(`Llegaron ${lista.length} mensajes`);
    } catch {
      setEstado('Sin señal: probá de nuevo');
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      {red.isConnected === false && <Text style={{ color: '#b91c1c' }}>Sin señal</Text>}
      <Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Buscar mensajes</Text>
      </Pressable>
      <Text>{estado}</Text>
    </View>
  );
}
```

### ¿Para qué sirve?

Una app que se traba sin señal parece rota. Una que avisa, deja reintentar y guarda lo pendiente se siente sólida, aunque el celular esté en medio del campo.

### Errores habituales

**Troll: pedir sin parar.** Un `useEffect` que reintenta cada vez que cambia algo, sin condición, pide y pide. Reintentá cuando lo pide la persona o cuando vuelve la señal.

**Olvidar la limpieza.** `addEventListener` sin devolver la función para dejar de escuchar suma un escuchador nuevo cada vez que se monta la pantalla.

**Pensar que `isConnected` siempre es `true` o `false`.** Al principio puede ser `null` (todavía no sabe). Preguntá `=== false`.

### Referencias

- [NetInfo](https://github.com/react-native-netinfo/react-native-netinfo) (en inglés).
- [Pedir datos en React Native](https://reactnative.dev/docs/network) (en inglés).

### Micro-misión R03-N05-P1 · El pedido que no vuelve

```meta
lugar: Los Puentes de Niebla, el puente más largo
personajes: Vex, Gheco, Bruma, Elefa
carta: try / catch | sin señal, fetch tira «Network request failed» · catch lo atrapa · avisá en vez de quedarte en «Buscando…»
recompensa: xp 10, oro 10
```

#### Escena
Bruma toca **Buscar mensajes** en medio del puente. El espejo dice *Buscando…* y se queda así, para siempre.

#### Gheco sugiere
Sin señal, `fetch` **tira un error**. Si nadie lo atrapa, `setEstado` nunca cambia. Con **`try`** (intentá) y **`catch`** (si falla, atrapalo) se avisa:

```tsx
try {
  // lo que puede fallar
} catch {
  setEstado('Sin señal: probá de nuevo');
}
```

#### Desafío
Envolvé el pedido en `try` y avisá **Sin señal: probá de nuevo** si falla.

#### Pasos
1. Poné las tres líneas del pedido adentro de `try { … }`.
2. Abajo, agregá `catch { setEstado('Sin señal: probá de nuevo'); }`.
3. Tocá **Ejecutar**: se corta la señal y el dedo toca **Buscar mensajes**.

#### Eventos
```
sin-señal
tocar "Buscar mensajes"
esperar 400
```

#### Estado
```
#estado
pedidos
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [estado, setEstado] = useState('');

  async function buscar() {
    setEstado('Buscando…');
    const res = await fetch('/puerto/mensajes');
    const lista = await res.json();
    setEstado(`Llegaron ${lista.length} mensajes`);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Buscar mensajes</Text>
      </Pressable>
      <Text nativeID="estado">{estado}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#estado: Sin señal: probá de nuevo
pedidos: GET /puerto/mensajes → sin señal
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [estado, setEstado] = useState('');

  async function buscar() {
    setEstado('Buscando…');
    try {
      const res = await fetch('/puerto/mensajes');
      const lista = await res.json();
      setEstado(`Llegaron ${lista.length} mensajes`);
    } catch {
      setEstado('Sin señal: probá de nuevo');
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Buscar mensajes</Text>
      </Pressable>
      <Text nativeID="estado">{estado}</Text>
    </View>
  );
}
```

#### Al superarla
*Sin señal: probá de nuevo.* —Por lo menos me avisa —dice Bruma—. Antes me quedaba mirando el *Buscando…* hasta que se me congelaban los dedos.

#### Imagen
- El puente más largo, en el medio, sin orilla a la vista: solo cuerda, tablas y niebla espesa; ondas de sonido azuladas atraviesan la niebla.
- Bruma (chica de 14 años, campera gris perla con capucha, bufanda celeste, botas de goma, mochila con un espejo atado) mira su espejo con cara de frío.
- Vex (androide de vitral con las líneas de neón encendidas, capa larga de neón, hueco oscuro en el pecho; un hilo plateado en el borde del espejo) y Gheco; en el espejo de Vex, chiquita, la cara de Elefa.

### Micro-misión R03-N05-P2 · El cartel de «sin señal»

```meta
lugar: Los Puentes de Niebla, el puente más largo
personajes: Vex, Gheco, Bruma, Elefa
carta: useNetInfo | const red = useNetInfo() · red.isConnected es true, false o null (todavía no sabe) · se actualiza solo cuando cambia
recompensa: xp 10, oro 10
```

#### Escena
—Mejor que el espejo avise **antes** de que toque nada —dice Elefa desde el espejo—. Un cartel arriba: *Sin señal*.

#### Gheco sugiere
**`useNetInfo`** (de `'@react-native-community/netinfo'`) da un objeto que dice si hay señal, y se actualiza solo:

```tsx
const red = useNetInfo();
{red.isConnected === false && <Text>Sin señal</Text>}
```

`isConnected` es `true`, `false`, o `null` mientras averigua: por eso se pregunta `=== false`. El `&&` muestra el cartel solo si es verdad lo de la izquierda (lo viste en React).

#### Desafío
Mostrá el cartel **Sin señal** cuando no hay señal.

#### Pasos
1. Importá `useNetInfo` de `'@react-native-community/netinfo'`.
2. Adentro del componente, agregá `const red = useNetInfo();`.
3. Cambiá `{false && …}` por `{red.isConnected === false && …}`.
4. Tocá **Ejecutar**: se corta la señal.

#### Eventos
```
sin-señal
esperar 10
```

#### Estado
```
#aviso
señal
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      {false && <Text nativeID="aviso" style={{ color: '#b91c1c' }}>Sin señal</Text>}
      <Text>Mensajes de Bruma</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#aviso: Sin señal
señal: no
```

#### Solución
```tsx
import { View, Text } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';

export default function App() {
  const red = useNetInfo();

  return (
    <View style={{ padding: 24, gap: 12 }}>
      {red.isConnected === false && <Text nativeID="aviso" style={{ color: '#b91c1c' }}>Sin señal</Text>}
      <Text>Mensajes de Bruma</Text>
    </View>
  );
}
```

#### Al superarla
Apenas se corta, arriba aparece *Sin señal*, en rojo. —Así sé que no es culpa mía —dice Bruma.

#### Imagen
- El puente en la niebla; a lo lejos, entre la niebla, una silueta azul oscura con cola de pez sobre una roca.
- Bruma (campera gris perla con capucha, bufanda celeste) señala su espejo, que muestra un cartel rojo.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) con Elefa chiquita en el espejo (cartera del Puerto, con un sobre en la mano); Gheco.

### Micro-misión R03-N05-P3 · Probar de nuevo

```meta
lugar: Los Puentes de Niebla, el puente más largo
personajes: Vex, Gheco, Bruma, Elefa
carta: reintentar | si el pedido falló, un botón Reintentar llama otra vez a la misma función · cuando vuelve la señal, anda
recompensa: xp 10, oro 10
```

#### Escena
El canto de la niebla para un momento. La señal vuelve. Pero el espejo de Bruma sigue diciendo *Sin señal: probá de nuevo*, y no hay dónde tocar para probar de nuevo.

#### Gheco sugiere
Si falló, mostrá un botón **Reintentar** que llame **otra vez a la misma función**:

```tsx
{fallo && (
  <Pressable onPress={buscar}>
    <Text>Reintentar</Text>
  </Pressable>
)}
```

`fallo` es un estado que ya está: se pone en `true` en el `catch` y en `false` al empezar a buscar.

#### Desafío
Agregá el botón **Reintentar** cuando falló.

#### Pasos
1. Abajo del `Text` del estado, agregá `{fallo && (<Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}><Text>Reintentar</Text></Pressable>)}`.
2. Tocá **Ejecutar**: sin señal falla, vuelve la señal y el dedo toca **Reintentar**.

#### Eventos
```
sin-señal
tocar "Buscar mensajes"
esperar 400
con-señal
tocar "Reintentar"
esperar 400
```

#### Estado
```
#estado
pedidos
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [estado, setEstado] = useState('');
  const [fallo, setFallo] = useState(false);

  async function buscar() {
    setEstado('Buscando…');
    setFallo(false);
    try {
      const res = await fetch('/puerto/mensajes');
      const lista = await res.json();
      setEstado(`Llegaron ${lista.length} mensajes`);
    } catch {
      setEstado('Sin señal: probá de nuevo');
      setFallo(true);
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Buscar mensajes</Text>
      </Pressable>
      <Text nativeID="estado">{estado}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#estado: Llegaron 2 mensajes
pedidos: GET /puerto/mensajes → sin señal
pedidos: GET /puerto/mensajes → 200
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [estado, setEstado] = useState('');
  const [fallo, setFallo] = useState(false);

  async function buscar() {
    setEstado('Buscando…');
    setFallo(false);
    try {
      const res = await fetch('/puerto/mensajes');
      const lista = await res.json();
      setEstado(`Llegaron ${lista.length} mensajes`);
    } catch {
      setEstado('Sin señal: probá de nuevo');
      setFallo(true);
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Buscar mensajes</Text>
      </Pressable>
      <Text nativeID="estado">{estado}</Text>
      {fallo && (
        <Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>Reintentar</Text>
        </Pressable>
      )}
    </View>
  );
}
```

#### Al superarla
*Llegaron 2 mensajes.* —¡Ahí están! —dice Elefa, que los mandó hace rato desde el Puerto—. Uno de Sila y uno de Tizón, de la Feria. Viajan lejos.

#### Imagen
- El puente con la niebla abriéndose un poco; un rayo de sol pálido.
- Bruma (campera gris perla con capucha, bufanda celeste) abraza dos sobres que salen del espejo.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho), con Elefa sonriente en el espejo; Gheco.

### Micro-misión R03-N05-P4 · No mandar al vacío

```meta
lugar: Los Puentes de Niebla, el puente más largo
personajes: Vex, Gheco, Bruma
carta: disabled sin señal | disabled={red.isConnected === false} · el botón no anda mientras no hay señal · ningún pedido sale al vacío
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Bruma toca **Enviar** tres veces sin señal. Tres pedidos salen al vacío y se pierden en la niebla.

#### Gheco sugiere
Mientras no hay señal, que el botón **no ande**. Ya conocés **`disabled`** (R02-N01). La condición es la de NetInfo:

```tsx
<Pressable disabled={red.isConnected === false} …>
```

#### Desafío
Desactivá **Enviar** cuando no hay señal.

#### Pasos
1. Al `Pressable` de **Enviar**, agregale `disabled={red.isConnected === false}`.
2. Tocá **Ejecutar**: sin señal, el dedo toca **Enviar**.

#### Eventos
```
sin-señal
esperar 10
tocar "Enviar"
esperar 400
```

#### Estado
```
pedidos
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';

export default function App() {
  const red = useNetInfo();

  async function enviar() {
    try {
      await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto: 'Llego al mediodía' }) });
    } catch {
      // sin señal
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={enviar} style={{ minHeight: 48, padding: 12, borderRadius: 8, justifyContent: 'center', backgroundColor: red.isConnected === false ? '#64748b' : '#0e7490' }}>
        <Text style={{ color: 'white' }}>Enviar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pedidos: (ninguno)
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';

export default function App() {
  const red = useNetInfo();

  async function enviar() {
    try {
      await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto: 'Llego al mediodía' }) });
    } catch {
      // sin señal
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable disabled={red.isConnected === false} onPress={enviar} style={{ minHeight: 48, padding: 12, borderRadius: 8, justifyContent: 'center', backgroundColor: red.isConnected === false ? '#64748b' : '#0e7490' }}>
        <Text style={{ color: 'white' }}>Enviar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*pedidos: (ninguno).* El botón se pone gris y no deja tocar. —Que espere —dice Bruma—. Como yo, que espero que se levante la niebla.

#### Imagen
- El puente en la niebla espesa; sobres de papel cayendo al agua, perdidos.
- Bruma (campera gris perla con capucha, bufanda celeste) guarda un sobre en la mochila en vez de soltarlo.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) muestra un botón gris en su espejo; Gheco.

### Micro-misión R03-N05-P5 · Los pendientes

```meta
lugar: Los Puentes de Niebla, el puente más largo
personajes: Vex, Gheco, Bruma, Elefa
carta: guardar lo pendiente | sin señal, el mensaje no se pierde: se suma a una lista guardada (AsyncStorage, con JSON) · sale después
recompensa: xp 10, oro 10
```

#### Escena
—Que no se pierda —dice Elefa—. Lo que no sale, se guarda en una bolsa. Cuando hay señal, la bolsa sale entera.

#### Gheco sugiere
En el `catch`, en vez de perder el mensaje, sumalo a la lista de **pendientes** y guardala (como en R03-N04):

```tsx
const nuevos = [...pendientes, texto];
setPendientes(nuevos);
await AsyncStorage.setItem('pendientes', JSON.stringify(nuevos));
```

#### Desafío
Si no hay señal, guardá el mensaje en **pendientes**.

#### Pasos
1. Adentro del `catch`, escribí las tres líneas de arriba.
2. Tocá **Ejecutar**: sin señal, el dedo escribe y toca **Enviar** dos veces.

#### Eventos
```
sin-señal
escribir #texto Llego al mediodía
tocar "Enviar"
esperar 10
escribir #texto Traigo pan
tocar "Enviar"
esperar 10
```

#### Estado
```
guardado pendientes
#cuantos
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [texto, setTexto] = useState('');
  const [pendientes, setPendientes] = useState<string[]>([]);

  async function enviar() {
    try {
      await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
    } catch {
    }
    setTexto('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput testID="texto" value={texto} onChangeText={setTexto} placeholder="Tu mensaje" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={enviar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Enviar</Text>
      </Pressable>
      <Text nativeID="cuantos">Pendientes: {pendientes.length}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
guardado pendientes: ["Llego al mediodía","Traigo pan"]
#cuantos: Pendientes: 2
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [texto, setTexto] = useState('');
  const [pendientes, setPendientes] = useState<string[]>([]);

  async function enviar() {
    try {
      await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
    } catch {
      const nuevos = [...pendientes, texto];
      setPendientes(nuevos);
      await AsyncStorage.setItem('pendientes', JSON.stringify(nuevos));
    }
    setTexto('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput testID="texto" value={texto} onChangeText={setTexto} placeholder="Tu mensaje" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={enviar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Enviar</Text>
      </Pressable>
      <Text nativeID="cuantos">Pendientes: {pendientes.length}</Text>
    </View>
  );
}
```

#### Al superarla
*Pendientes: 2.* Los dos mensajes quedan guardados en la bolsa del espejo, con un relojito al lado. —Como cuando le escribo a mi abuela y no tiene señal —dice Bruma.

#### Imagen
- El puente en la niebla; Bruma (campera gris perla con capucha, bufanda celeste) guarda dos sobres en una bolsita de tela atada a su mochila.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho; el hilo plateado de la memoria brilla en su espejo) muestra dos mensajes con un relojito.
- Gheco sobre la cuerda del puente.

### Micro-misión R03-N05-P6 · Cuando vuelve la señal

```meta
lugar: Los Puentes de Niebla, la otra orilla
personajes: Vex, Gheco, Bruma, Elefa
carta: NetInfo.addEventListener | avisa cada vez que cambia la señal · en un useEffect, y se devuelve la función que deja de escuchar · con señal, mandar los pendientes
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
La niebla se levanta en la otra orilla. Hay señal. Pero la bolsa de pendientes sigue llena: nadie le dijo al espejo que la mande.

#### Gheco sugiere
**`NetInfo.addEventListener`** llama a tu función **cada vez que cambia la señal** (y una vez al empezar). Devuelve otra función, para **dejar de escuchar**: esa va en la limpieza del efecto:

```tsx
useEffect(() => {
  const dejar = NetInfo.addEventListener((estado) => {
    if (estado.isConnected) mandarPendientes();
  });
  return dejar;
}, []);
```

`mandarPendientes` ya está escrita: saca los mensajes de la bolsa y manda cada uno. Arriba tiene un aviso, `mandando`: en un celular de verdad NetInfo puede avisar «hay señal» varias veces seguidas, y sin ese aviso el mismo mensaje saldría varias veces.

#### Desafío
Cuando haya señal, mandá los pendientes.

#### Pasos
1. Adentro del `useEffect`, escribí lo de arriba.
2. Tocá **Ejecutar**: la bolsa ya tiene dos mensajes y hay señal.

#### Almacenamiento
```
local pendientes = ["Llego al mediodía","Traigo pan"]
```

#### Eventos
```
esperar 1000
```

#### Estado
```
pedidos
guardado pendientes
```

#### Código inicial
```tsx
import { useEffect } from 'react';
import { Text } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';

// En un celular, NetInfo puede avisar «hay señal» varias veces seguidas: mientras manda, no empieza otra vez.
let mandando = false;

async function mandarPendientes() {
  if (mandando) return;
  mandando = true;
  const pendientes: string[] = JSON.parse((await AsyncStorage.getItem('pendientes')) ?? '[]');
  await AsyncStorage.removeItem('pendientes');
  for (const texto of pendientes) {
    await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
  }
  mandando = false;
}

export default function App() {
  useEffect(() => {
  }, []);

  return <Text style={{ padding: 24 }}>Mensajes de Bruma</Text>;
}
```

#### Salida esperada
```
── Estado ──
pedidos: POST /puerto/mensajes → 201
pedidos: POST /puerto/mensajes → 201
guardado pendientes: (no hay)
```

#### Solución
```tsx
import { useEffect } from 'react';
import { Text } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';

// En un celular, NetInfo puede avisar «hay señal» varias veces seguidas: mientras manda, no empieza otra vez.
let mandando = false;

async function mandarPendientes() {
  if (mandando) return;
  mandando = true;
  const pendientes: string[] = JSON.parse((await AsyncStorage.getItem('pendientes')) ?? '[]');
  await AsyncStorage.removeItem('pendientes');
  for (const texto of pendientes) {
    await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
  }
  mandando = false;
}

export default function App() {
  useEffect(() => {
    const dejar = NetInfo.addEventListener((estado) => {
      if (estado.isConnected) mandarPendientes();
    });
    return dejar;
  }, []);

  return <Text style={{ padding: 24 }}>Mensajes de Bruma</Text>;
}
```

#### Al superarla
Los dos mensajes salen solos, uno atrás del otro, y la bolsa queda vacía. En el Puerto, Elefa los recibe. —*Llego al mediodía. Traigo pan.* Llegaron los dos —dice—. Así se trabaja en las islas.

Desde la niebla, el canto se oye más bajito, como si alguien escuchara.

#### Imagen
- La otra orilla del puente, la niebla levantándose, sol pálido; dos sobres de luz vuelan hacia el horizonte.
- Bruma (campera gris perla con capucha, bufanda celeste) los mira irse con la mano en alto.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) con Elefa en el espejo, que recibe los sobres; Gheco.

## R03-N06 · Jefe: la Sirena Desconectada

```meta
tipo: jefe
padre: R03-N05
precio: 10
criatura: dragon
insignia: Canto de la Sirena
insignia_descripcion: Calmaste a la Sirena Desconectada: tu app tiene pantallas, recuerda lo que pasa y no se rompe sin señal.
temas: rn.navegacion, rn.guardar, rn.senal
usa: react.native, react.estado, react.efectos, react.store
```

### Crónica

En el último puente, sobre una roca en medio del mar, está ella: la **Sirena Desconectada**, de cristal azul oscuro, con escamas que la cubren hasta el cuello y un manto tejido de algas. Canta, y con cada nota los espejos de las islas se apagan: los mensajes no salen, las pantallas se mezclan, lo guardado se pierde.

—No es mala —dice Bruma, agarrada de la cuerda—. Pero cuando canta, no hay quien cruce.

Vex levanta su espejo, con el hilo plateado brillando en el borde. —Entonces le enseñamos a la app a no romperse —dice—. Una nota por vez.

### Objetivos

- Juntar todo lo de los Puentes de Niebla: pantallas, parámetros, guardar y funcionar sin señal.

### Antes de empezar

- Los cinco nodos de los Puentes de Niebla.

### Explicación

#### Una nota por vez
Cada nota del canto apaga algo del espejo. En cada micro-misión se calla una:

1. la pantalla que no lleva a ningún lado (`router.push`);
2. el parámetro que llega como texto (`Number`);
3. el Núcleo que se olvida (`persist`);
4. el pedido que se traba sin señal (`try` y `catch`);
5. los mensajes que se pierden (los pendientes y `NetInfo`).

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';

export default function Roca() {
  const red = useNetInfo();
  const [estado, setEstado] = useState('');

  async function cantar() {
    try {
      const res = await fetch('/puerto/mensajes');
      const lista = await res.json();
      setEstado(`La Sirena escucha ${lista.length} mensajes`);
    } catch {
      setEstado('Sin señal: la Sirena canta más fuerte');
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      {red.isConnected === false && <Text>Sin señal</Text>}
      <Pressable onPress={cantar} disabled={red.isConnected === false} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Escuchar el canto</Text>
      </Pressable>
      <Text>{estado}</Text>
    </View>
  );
}
```

### ¿Para qué sirve?

Una app de verdad tiene muchas pantallas, recuerda lo que pasó y aguanta que se corte la señal. Con eso, ya podés hacer apps que la gente use todos los días.

### Errores habituales

**Arreglar todo junto.** Cuando algo no anda, cambiá una cosa por vez y probá. Una nota por vez.

### Referencias

- [Expo Router](https://docs.expo.dev/router/introduction/) (en inglés).
- [Apps que funcionan sin conexión](https://docs.expo.dev/guides/local-first/) (en inglés).

### Micro-misión R03-N06-P1 · La primera nota: la pantalla perdida

```meta
lugar: Los Puentes de Niebla, la roca de la Sirena
personajes: Vex, Gheco, Bruma
criatura: dragon
carta: router.push | router.push('/roca') abre la pantalla de arriba de la pila · desde el onPress de un Pressable
recompensa: xp 15, oro 10
```

#### Escena
La primera nota de la Sirena borra el camino: el botón **Ir a la roca** del espejo de Bruma no abre nada.

#### Gheco sugiere
Es como en R03-N01-P4: el `onPress` tiene que **empujar** la pantalla nueva con `router.push`.

#### Desafío
Hacé que **Ir a la roca** abra `/roca`.

#### Pasos
1. Al `Pressable`, agregale `onPress={() => router.push('/roca')}`.
2. Tocá **Ejecutar**.

#### Eventos
```
tocar "Ir a la roca"
```

#### Estado
```
ruta
pantallas
```

#### Archivos
app/roca.tsx
```tsx
import { Text } from 'react-native';

export default function Roca() {
  return <Text style={{ padding: 24 }}>La roca de la Sirena</Text>;
}
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Puente() {
  return (
    <View style={{ padding: 24 }}>
      <Pressable style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Ir a la roca</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /roca
pantallas: / › /roca
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Puente() {
  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={() => router.push('/roca')} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Ir a la roca</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
La pantalla de la roca aparece encima del puente. La Sirena deja de cantar un segundo y gira la cabeza, sorprendida.

#### Imagen
- Una roca negra en medio del mar gris, rodeada de niebla; sobre ella, la Sirena Desconectada: una sirena de cristal azul oscuro, con escamas que la cubren hasta el cuello y un manto tejido de algas, cantando con los ojos cerrados; ondas de sonido azuladas.
- En el último puente, Bruma (chica de 14 años, campera gris perla con capucha, bufanda celeste) se agarra de la cuerda.
- Vex (androide de vitral con las líneas de neón encendidas, capa larga de neón, hueco oscuro en el pecho; un hilo plateado en el borde de su espejo) levanta el espejo hacia la roca; Gheco.

### Micro-misión R03-N06-P2 · La segunda nota: el número que es texto

```meta
lugar: Los Puentes de Niebla, la roca de la Sirena
personajes: Vex, Gheco, Bruma
criatura: dragon
carta: Number() | los parámetros de Expo Router llegan como texto · Number(notas) para hacer cuentas
recompensa: xp 15, oro 10
```

#### Escena
La Sirena canta **3** notas, y el espejo calcula que faltan *31* para que se calle. —No puede ser —dice Bruma—. Siempre son cuatro.

#### Gheco sugiere
Como en R03-N02-P4: lo que llega por `useLocalSearchParams` es **texto**, y `'3' + 1` da `'31'`. Pasalo con **`Number()`**.

#### Desafío
Hacé la cuenta con números.

#### Pasos
1. Cambiá `{notas + 1}` por `{Number(notas) + 1}`.
2. Tocá **Ejecutar**.

#### Pantalla
app/roca.tsx

#### Eventos
```
tocar "Ir a la roca"
```

#### Estado
```
#notas
```

#### Archivos
app/index.tsx
```tsx
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';

export default function Puente() {
  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={() => router.push({ pathname: '/roca', params: { notas: 3 } })} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Ir a la roca</Text>
      </Pressable>
    </View>
  );
}
```

#### Código inicial
```tsx
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function Roca() {
  const { notas } = useLocalSearchParams<{ notas: string }>();

  return <Text nativeID="notas" style={{ padding: 24 }}>La canción termina en la nota {notas + 1}</Text>;
}
```

#### Salida esperada
```
── Estado ──
#notas: La canción termina en la nota 4
```

#### Solución
```tsx
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function Roca() {
  const { notas } = useLocalSearchParams<{ notas: string }>();

  return <Text nativeID="notas" style={{ padding: 24 }}>La canción termina en la nota {Number(notas) + 1}</Text>;
}
```

#### Al superarla
*La canción termina en la nota 4.* La Sirena canta la cuarta nota y, por primera vez, se queda callada. La niebla se mueve, inquieta.

#### Imagen
- La roca de la Sirena, la niebla moviéndose en remolinos; cuatro notas de luz azul flotan en el aire, la última apagándose.
- La Sirena (cristal azul oscuro, escamas hasta el cuello, manto de algas) con la boca cerrada, mirando a Vex.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) y Bruma (campera gris perla con capucha, bufanda celeste) en el puente; Gheco.

### Micro-misión R03-N06-P3 · La tercera nota: el Núcleo que olvida

```meta
lugar: Los Puentes de Niebla, la roca de la Sirena
personajes: Vex, Gheco, Bruma, Reacta
criatura: dragon
carta: persist | create<T>()(persist((set) => ({…}), { name, storage: createJSONStorage(() => AsyncStorage) })) · el Núcleo se guarda solo
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
La tercera nota borra la memoria: el Núcleo que cuenta los puentes cruzados vuelve a **0** cada vez que se cierra el espejo.

#### Gheco sugiere
Como en R03-N04-P6: envolvé el Núcleo con **`persist`**, con el nombre **puentes** y AsyncStorage. No te olvides del `()` de más después de `create<Puentes>`.

#### Desafío
Hacé que el Núcleo se guarde solo, con el nombre **puentes**.

#### Pasos
1. Cambiá `create<Puentes>((set) => ({ … }))` por `create<Puentes>()(persist((set) => ({ … }), { name: 'puentes', storage: createJSONStorage(() => AsyncStorage) }))`.
2. Tocá **Ejecutar**: el dedo cruza un puente.

#### Eventos
```
tocar "Cruzar"
esperar 10
```

#### Estado
```
guardado puentes
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Puentes = { cruzados: number; cruzar: () => void };

const usePuentes = create<Puentes>((set) => ({
  cruzados: 0,
  cruzar: () => set((s) => ({ cruzados: s.cruzados + 1 })),
}));

export default function App() {
  const cruzados = usePuentes((s) => s.cruzados);
  const cruzar = usePuentes((s) => s.cruzar);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Puentes cruzados: {cruzados}</Text>
      <Pressable onPress={cruzar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Cruzar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
guardado puentes: {"state":{"cruzados":1},"version":0}
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Puentes = { cruzados: number; cruzar: () => void };

const usePuentes = create<Puentes>()(
  persist(
    (set) => ({
      cruzados: 0,
      cruzar: () => set((s) => ({ cruzados: s.cruzados + 1 })),
    }),
    { name: 'puentes', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export default function App() {
  const cruzados = usePuentes((s) => s.cruzados);
  const cruzar = usePuentes((s) => s.cruzar);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Puentes cruzados: {cruzados}</Text>
      <Pressable onPress={cruzar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Cruzar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
El hilo plateado del espejo de Vex brilla fuerte. La tercera nota rebota en el vidrio y vuelve a la Sirena, que se tapa los oídos, sorprendida: el espejo recuerda.

#### Imagen
- La roca de la Sirena; un hilo plateado de luz sale del espejo de Vex y hace rebotar una nota azul.
- Reacta (araña de cristal celeste, ocho patas como agujas de tejer, ojos como anteojos) cuelga de un hilo sobre el puente, orgullosa.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho), Bruma (campera gris perla con capucha, bufanda celeste) y Gheco.

### Micro-misión R03-N06-P4 · La cuarta nota: el silencio que traba

```meta
lugar: Los Puentes de Niebla, la roca de la Sirena
personajes: Vex, Gheco, Bruma, Elefa
criatura: dragon
carta: try / catch | sin señal, fetch tira un error · catch lo atrapa y avisa · y un botón para reintentar
recompensa: xp 15, oro 10
```

#### Escena
La cuarta nota corta la señal. El espejo de Bruma pide los mensajes del Puerto y se queda en *Escuchando…*, trabado.

#### Gheco sugiere
Como en R03-N05-P1: envolvé el pedido en **`try`** y, en el **`catch`**, avisá **Sin señal: la Sirena canta**.

#### Desafío
Que sin señal avise en vez de trabarse.

#### Pasos
1. Poné las tres líneas del pedido adentro de `try { … }`.
2. Agregá `catch { setEstado('Sin señal: la Sirena canta'); }`.
3. Tocá **Ejecutar**.

#### Eventos
```
sin-señal
tocar "Escuchar el Puerto"
esperar 400
```

#### Estado
```
#estado
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [estado, setEstado] = useState('');

  async function escuchar() {
    setEstado('Escuchando…');
    const res = await fetch('/puerto/mensajes');
    const lista = await res.json();
    setEstado(`El Puerto mandó ${lista.length} mensajes`);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={escuchar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Escuchar el Puerto</Text>
      </Pressable>
      <Text nativeID="estado">{estado}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#estado: Sin señal: la Sirena canta
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [estado, setEstado] = useState('');

  async function escuchar() {
    setEstado('Escuchando…');
    try {
      const res = await fetch('/puerto/mensajes');
      const lista = await res.json();
      setEstado(`El Puerto mandó ${lista.length} mensajes`);
    } catch {
      setEstado('Sin señal: la Sirena canta');
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={escuchar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Escuchar el Puerto</Text>
      </Pressable>
      <Text nativeID="estado">{estado}</Text>
    </View>
  );
}
```

#### Al superarla
*Sin señal: la Sirena canta.* El espejo no se traba: avisa, tranquilo. La Sirena lo mira con la cabeza ladeada, como si fuera la primera vez que alguien le contesta algo.

#### Imagen
- La roca de la Sirena; la Sirena (cristal azul oscuro, escamas hasta el cuello, manto de algas) inclina la cabeza, curiosa, mirando el espejo de Vex.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) muestra el espejo con un aviso tranquilo, sin rojo.
- Bruma (campera gris perla con capucha, bufanda celeste) y Gheco; Elefa chiquita en el espejo.

### Micro-misión R03-N06-P5 · La última nota: el mensaje que nadie contestaba

```meta
lugar: Los Puentes de Niebla, la roca de la Sirena
personajes: Vex, Gheco, Bruma, Elefa, Reacta
criatura: dragon
carta: pendientes + NetInfo | sin señal, el mensaje va a la bolsa (AsyncStorage) · NetInfo.addEventListener lo manda cuando vuelve la señal
recompensa: xp 25, oro 20, monedas 5
item: Caracola de la Sirena
```

#### Escena
La Sirena canta la última nota, la más larga. Y entonces Bruma entiende: es un **pedido**. La Sirena canta porque manda mensajes que nunca llegan, y nadie le contesta.

—Le contesto yo —dice Bruma—. Aunque no haya señal. Que quede guardado y salga cuando se pueda.

#### Gheco sugiere
Es lo de R03-N05: sin señal, el mensaje va a la bolsa de **pendientes**. La parte de guardar ya está. Falta **mandarlos cuando vuelve la señal**, con `NetInfo.addEventListener` en un efecto (y devolver la función que deja de escuchar).

#### Desafío
Mandá los pendientes cuando vuelve la señal.

#### Pasos
1. En el `useEffect`, agregá `const dejar = NetInfo.addEventListener((estado) => { if (estado.isConnected) mandarPendientes(); });` y `return dejar;`.
2. Tocá **Ejecutar**: sin señal, Bruma escribe; después vuelve la señal.

#### Eventos
```
sin-señal
esperar 10
escribir #texto Te escuchamos, Sirena
tocar "Contestar"
esperar 10
con-señal
esperar 1000
```

#### Estado
```
pedidos
guardado pendientes
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';

// En un celular, NetInfo puede avisar «hay señal» varias veces seguidas: mientras manda, no empieza otra vez.
let mandando = false;

async function mandarPendientes() {
  if (mandando) return;
  mandando = true;
  const pendientes: string[] = JSON.parse((await AsyncStorage.getItem('pendientes')) ?? '[]');
  await AsyncStorage.removeItem('pendientes');
  for (const texto of pendientes) {
    await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
  }
  mandando = false;
}

export default function App() {
  const [texto, setTexto] = useState('');

  useEffect(() => {
  }, []);

  async function contestar() {
    try {
      await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
    } catch {
      const pendientes: string[] = JSON.parse((await AsyncStorage.getItem('pendientes')) ?? '[]');
      await AsyncStorage.setItem('pendientes', JSON.stringify([...pendientes, texto]));
    }
    setTexto('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput testID="texto" value={texto} onChangeText={setTexto} placeholder="Tu respuesta" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={contestar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Contestar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pedidos: POST /puerto/mensajes → sin señal
pedidos: POST /puerto/mensajes → 201
guardado pendientes: (no hay)
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';

// En un celular, NetInfo puede avisar «hay señal» varias veces seguidas: mientras manda, no empieza otra vez.
let mandando = false;

async function mandarPendientes() {
  if (mandando) return;
  mandando = true;
  const pendientes: string[] = JSON.parse((await AsyncStorage.getItem('pendientes')) ?? '[]');
  await AsyncStorage.removeItem('pendientes');
  for (const texto of pendientes) {
    await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
  }
  mandando = false;
}

export default function App() {
  const [texto, setTexto] = useState('');

  useEffect(() => {
    const dejar = NetInfo.addEventListener((estado) => {
      if (estado.isConnected) mandarPendientes();
    });
    return dejar;
  }, []);

  async function contestar() {
    try {
      await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
    } catch {
      const pendientes: string[] = JSON.parse((await AsyncStorage.getItem('pendientes')) ?? '[]');
      await AsyncStorage.setItem('pendientes', JSON.stringify([...pendientes, texto]));
    }
    setTexto('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput testID="texto" value={texto} onChangeText={setTexto} placeholder="Tu respuesta" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={contestar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Contestar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
La señal vuelve y el mensaje sale solo: *Te escuchamos, Sirena.* El canto se corta en el medio. La Sirena abre los ojos, mira el espejo de Bruma y, despacio, **sonríe**. Cantaba porque nadie le contestaba.

La niebla se levanta sobre todos los puentes a la vez. Elefa, desde el Puerto, confirma: —Llegó. Y la Sirena mandó otro: *Gracias.*

Reacta baja por su hilo y le toca el espejo a Vex con una pata. —El cuarto hilo ya está firme —dice—. Tu espejo **recuerda**. Falta poco.

#### Imagen
- Los Puentes de Niebla con la niebla levantándose de golpe: se ven todos los puentes de cuerda, las islas y los faros, el mar plateado.
- Sobre su roca, la Sirena Desconectada (cristal azul oscuro, escamas hasta el cuello, manto de algas) sonríe con los ojos abiertos, sosteniendo un sobre de luz.
- Bruma (campera gris perla con capucha, bufanda celeste) saluda con la mano; Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho; el hilo plateado de su espejo brilla fuerte); Reacta (araña de cristal celeste, ocho patas como agujas de tejer) cuelga de un hilo; Gheco.
