# RAMA S01 · Senda de las Gemas en el bolsillo: un juego para tocar

```meta
tipo: senda
posicion: 5
```

## S01-N01 · El tablero en el espejo

```meta
tipo: tema
padre: R04-N04
precio: 3
moneda: curso
criatura: goblin
usa: react.native, react.estado, react.listas, rn.flexbox, rn.tocar
```

### Crónica

Una noche, en la playa de las escamas, el espejo de Vex se enciende solo. Del otro lado aparece una cara conocida: una chica de mono oscuro con líneas cian y un visor levantado sobre la frente.

—¡Vex! Soy **Kira**, de Ciudad Arcadia —dice—. Me pasaron tu número de espejo. Allá abajo hicimos un juego, *Junta las Gemas*: un tablero de gemas de colores, y cuando juntás tres iguales en línea, desaparecen y sumás puntos. En Arcadia se juega con teclado. Pero acá todos tienen espejo en el bolsillo… ¿lo hacemos **para tocar**?

Mareo y Ola, que estaban por irse a dormir, se sientan de golpe.

### Objetivos

- Dibujar un tablero de gemas con `map`, en tres columnas (`flexWrap`).
- Tocar una gema y saber cuál fue.
- Cambiar una gema **con una copia** del arreglo.
- Que cada gema tenga nombre para el lector de pantalla.

### Antes de empezar

- La Isla del Dragón hasta La voz del espejo (R04-N04): esta Senda practica todo eso con un juego.
- Si hiciste el curso de Videojuegos, ya conocés a Kira y *Junta las Gemas*. Si no, no importa: acá se explica todo.

### Explicación

#### Las reglas de Junta las Gemas
El tablero tiene **nueve** gemas de colores, en tres filas de tres. Se puede **cambiar** una gema con la de al lado deslizando el dedo. Si con el cambio quedan **tres iguales en línea** (en una fila o en una columna), esas tres se **juntan**: desaparecen y dan puntos.

#### El tablero es un arreglo
```
🔴 🔵 🔴        gemas[0] gemas[1] gemas[2]
🟢 🔴 🔵   →    gemas[3] gemas[4] gemas[5]
🟡 🟢 🔵        gemas[6] gemas[7] gemas[8]
```

Las gemas son **emojis** (dibujitos que se escriben como letras). La gema de la fila `f` y la columna `c` está en `gemas[f * 3 + c]`.

#### Tres columnas con flexbox
En React Native las piezas van **una debajo de otra** (en columna). Para ponerlas en fila y que **bajen de renglón** cuando no entran, el contenedor lleva `flexDirection: 'row'` y `flexWrap: 'wrap'` (*wrap* es «envolver»). Con gemas de 64 de ancho y un contenedor de 192 (tres veces 64), entran tres por fila.

#### Cambiar una gema: con una copia
Como en React, el estado **no se cambia a mano**: se hace una **copia** con `[...gemas]`, se cambia la copia, y se guarda con `setGemas`.

```tsx
const nuevas = [...gemas];
nuevas[i] = '⚪';
setGemas(nuevas);
```

#### Para comprobar
Cada gema tiene `nativeID={`gema-${i}`}` (la primera es `#gema-0`) y el tablero, `nativeID="tablero"`. El Estado `#tablero` muestra las nueve gemas seguidas, de la primera a la última.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [puntos, setPuntos] = useState(0);

  function juntar(i: number) {
    const nuevas = [...gemas];
    nuevas[i] = '⚪';
    setGemas(nuevas);
    setPuntos(puntos + 10);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Puntos: {puntos}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <Pressable key={i} onPress={() => juntar(i)} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
```

### ¿Para qué sirve?

Casi todo juego de celular es un tablero: casillas en una grilla, que se tocan y cambian. Lo mismo sirve para un calendario, una galería de fotos o el teclado de una calculadora.

### Errores habituales

**Goblin: cambiar el arreglo sin copiarlo.** `gemas[i] = '⚪'` cambia el arreglo, pero React no se entera (es el mismo arreglo) y la pantalla no se redibuja.

**Olvidarse de `flexWrap`.** Sin `'wrap'`, las nueve gemas quieren entrar en una sola fila y se salen de la pantalla.

**Olvidarse de la `key`.** Cada gema del `map` lleva `key`. Acá alcanza con la posición, `i`, porque las casillas no cambian de lugar.

### Referencias

- [Flexbox en React Native](https://reactnative.dev/docs/flexbox) (en inglés).
- [Pressable](https://reactnative.dev/docs/pressable) (en inglés).

### Micro-misión S01-N01-P1 · Las gemas de Kira

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Kira
carta: map | gemas.map((gema, i) => <Text key={i}>{gema}</Text>) · una pieza por cada gema del arreglo
recompensa: xp 10, oro 10
```

#### Escena
Kira pasa por el espejo la lista de gemas. —Son nueve —dice—. Primero que se **vean**.

#### Gheco sugiere
Las gemas están en el arreglo `INICIO`, y el estado `gemas` empieza con él. Para dibujarlas, **`map`**: una pieza por cada gema, con su `key`:

```tsx
{gemas.map((gema, i) => (
  <Text key={i} style={{ fontSize: 32 }}>{gema}</Text>
))}
```

`gema` es cada emoji, e `i` su posición (0, 1, 2…).

#### Desafío
Dibujá las nueve gemas adentro del tablero.

#### Pasos
1. Adentro del `View` del tablero, en lugar del comentario, escribí el `map` de arriba.
2. Tocá **Ejecutar** y mirá `#tablero`.

#### Estado
```
#tablero
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero">
        {/* acá: una gema por cada una del arreglo */}
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#tablero: 🔴🔵🔴🟢🔴🔵🟡🟢🔵
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero">
        {gemas.map((gema, i) => (
          <Text key={i} style={{ fontSize: 32 }}>{gema}</Text>
        ))}
      </View>
    </View>
  );
}
```

#### Al superarla
Nueve gemas aparecen en el espejo, brillantes, una debajo de la otra, como una torre de caramelos. Kira se ríe. —Están todas. Ahora, ¿las ponemos como un tablero?

#### Imagen
- La playa de las escamas de noche, con la montaña del Dragón a lo lejos y estrellas sobre el mar.
- En el espejo de Vex, como una videollamada, Kira (versión videojuegos: mono oscuro cerrado con líneas cian, visor levantado, auricular, cinturón de herramientas, brazal con un control de juego) saluda; abajo, una columna de nueve gemas de colores.
- Vex (androide de vitral, capa de hilos de luz, el espejo encajado en el pecho) sostiene un espejo de bolsillo; Gheco pegado al vidrio, mirando las gemas.

### Micro-misión S01-N01-P2 · Tres por fila

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Kira, Mareo
carta: flexWrap | { flexDirection: 'row', flexWrap: 'wrap', width: 192 } · en fila, y bajan de renglón cuando no entran · tres de 64 en 192
recompensa: xp 10, oro 10
```

#### Escena
—Una torre no es un tablero —dice Mareo—. Tienen que ser tres filas de tres.

#### Gheco sugiere
En React Native las piezas van en **columna**. Para ponerlas **en fila** y que **bajen** cuando no entran, el tablero lleva:

```tsx
style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}
```

Cada gema mide 64 de ancho (ya lo tiene su estilo), y en 192 entran justo tres.

#### Desafío
Acomodá las gemas en tres filas de tres.

#### Pasos
1. Agregale al `View` del tablero el `style` de arriba.
2. Tocá **Ejecutar**: `#tablero` sigue mostrando las nueve en orden, y `estilo` muestra el `flex-wrap` (`wrap`: bajan de renglón).

#### Estado
```
#tablero
estilo #tablero { flex-wrap }
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero">
        {gemas.map((gema, i) => (
          <View key={i} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#tablero: 🔴🔵🔴🟢🔴🔵🟡🟢🔵
estilo #tablero { flex-wrap }: wrap
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <View key={i} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
```

#### Al superarla
Las gemas se acomodan en un cuadrado perfecto, tres por tres. Mareo cuenta con el dedo: —Rojo, azul, rojo… ¡Ya parece el de Arcadia!

#### Imagen
- La playa de las escamas de noche, con una fogata chica; la red de los mellizos tendida como mantel.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón) cuenta las gemas del espejo con el dedo; en la pantalla, un tablero de tres por tres.
- Kira (en el espejo, mono oscuro con líneas cian, visor levantado) levanta el pulgar; Vex sostiene el espejo; Gheco imita una gema hecha bolita.

### Micro-misión S01-N01-P3 · ¿Cuál tocaste?

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Ola
carta: tocar una casilla | onPress={() => setElegida(i)} · cada gema sabe su posición · se muestra con i + 1 (las personas cuentan desde 1)
recompensa: xp 10, oro 10
```

#### Escena
Ola toca la gema del medio. No pasa nada. —¿Se rompió, o no sabe que la toqué?

#### Gheco sugiere
Cada gema tiene que ser un **`Pressable`** que, al tocarlo, guarde **cuál** fue en el estado `elegida`:

```tsx
<Pressable key={i} nativeID={`gema-${i}`} onPress={() => setElegida(i)} style={…}>
```

La flecha `() => setElegida(i)` hace falta porque cada gema pasa **su** `i`. Para mostrarla se usa `i + 1`: las personas cuentan desde 1, no desde 0.

#### Desafío
Que al tocar una gema, el cartel diga en qué casilla está.

#### Pasos
1. Cambiá el `View` de cada gema por un `Pressable` (abre y cierra), y agregale `onPress={() => setElegida(i)}`.
2. Agregá `Pressable` al `import`.
3. Tocá **Ejecutar**: Ola toca la gema del medio (`#gema-4`).

#### Eventos
```
tocar #gema-4
```

#### Estado
```
#elegida
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [elegida, setElegida] = useState<number | null>(null);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <View key={i} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </View>
        ))}
      </View>
      <Text nativeID="elegida">{elegida === null ? 'Tocá una gema' : `Elegiste la casilla ${elegida + 1}`}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#elegida: Elegiste la casilla 5
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [elegida, setElegida] = useState<number | null>(null);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <Pressable key={i} nativeID={`gema-${i}`} onPress={() => setElegida(i)} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </Pressable>
        ))}
      </View>
      <Text nativeID="elegida">{elegida === null ? 'Tocá una gema' : `Elegiste la casilla ${elegida + 1}`}</Text>
    </View>
  );
}
```

#### Al superarla
*Elegiste la casilla 5.* Ola toca otra y otra, y el espejo le contesta cada vez. —Ahora sí me hace caso.

#### Imagen
- La playa de las escamas de noche, junto a la fogata.
- Ola (chica de 10 años, buzo de lana cerrado naranja, gorro con pompón) toca con un dedo la gema del medio del tablero del espejo, que brilla.
- Vex sostiene el espejo; Gheco señala el número 5 en el cartel.

### Micro-misión S01-N01-P4 · Juntar una gema

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Kira, Ola
carta: cambiar una casilla | const nuevas = [...gemas]; nuevas[i] = '⚪'; setGemas(nuevas) · primero la copia, después el cambio
recompensa: xp 15, monedas 5
```

#### Escena
—Para probar —dice Kira—, que tocar una gema la **junte**: que quede un hueco blanco y sume diez puntos. Después hacemos lo de las tres en línea.

#### Gheco sugiere
El arreglo de gemas **no se cambia a mano**: se hace una **copia** con `[...gemas]`, se cambia la copia y se guarda:

```tsx
function juntar(i: number) {
  const nuevas = [...gemas];
  nuevas[i] = '⚪';
  setGemas(nuevas);
  setPuntos(puntos + 10);
}
```

`'⚪'` es el hueco: una gema vacía.

#### Desafío
Que al tocar una gema, quede un hueco y sume 10 puntos.

#### Pasos
1. Escribí la función `juntar` de arriba, debajo de los estados.
2. En el `Pressable` de cada gema, `onPress={() => juntar(i)}`.
3. Tocá **Ejecutar**: Ola toca dos gemas.

#### Eventos
```
tocar #gema-0
tocar #gema-4
```

#### Estado
```
#tablero
#puntos
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [puntos, setPuntos] = useState(0);

  // acá: la función juntar

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="puntos">Puntos: {puntos}</Text>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <Pressable key={i} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#tablero: ⚪🔵🔴🟢⚪🔵🟡🟢🔵
#puntos: Puntos: 20
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [puntos, setPuntos] = useState(0);

  function juntar(i: number) {
    const nuevas = [...gemas];
    nuevas[i] = '⚪';
    setGemas(nuevas);
    setPuntos(puntos + 10);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="puntos">Puntos: {puntos}</Text>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <Pressable key={i} nativeID={`gema-${i}`} onPress={() => juntar(i)} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
```

#### Al superarla
Dos huecos blancos y *Puntos: 20*. —Así se ve un tablero que se juega —dice Kira, y anota algo en su brazal.

#### Imagen
- La playa de las escamas de noche; la fogata ilumina el espejo.
- Ola (buzo naranja cerrado, gorro con pompón) toca gemas; en el tablero del espejo quedan dos huecos blancos y el contador marca 20.
- Kira (en el espejo, mono oscuro con líneas cian, visor levantado, brazal con un control) anota en el brazal; Vex sonríe; Gheco aplaude.

### Micro-misión S01-N01-P5 · Gemas con nombre

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Anselmo
carta: nombre para TalkBack | accessibilityLabel={`${NOMBRES[gema]}, casilla ${i + 1}`} · un emoji solo no dice nada · accessibilityRole="button"
recompensa: xp 15, monedas 5
```

#### Escena
Anselmo se acerca a la fogata. Prende TalkBack para jugar y el espejo dice: *botón, botón, botón…* —¿Botón qué? —pregunta—. Yo no veo los colores.

#### Gheco sugiere
TalkBack no sabe leer un emoji de color. Cada gema necesita un **nombre** con **`accessibilityLabel`**. Los nombres ya están en `NOMBRES` (`NOMBRES['🔴']` es `'Gema roja'`), y se suma la casilla:

```tsx
accessibilityRole="button"
accessibilityLabel={`${NOMBRES[gema]}, casilla ${i + 1}`}
```

#### Desafío
Que cada gema diga su color y su casilla.

#### Pasos
1. En el `Pressable` de cada gema, agregá las dos propiedades de arriba.
2. Tocá **Ejecutar** y mirá qué dice `accesible`.

#### Estado
```
accesible
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const NOMBRES: Record<string, string> = { '🔴': 'Gema roja', '🔵': 'Gema azul', '🟢': 'Gema verde', '🟡': 'Gema amarilla', '⚪': 'Hueco' };

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <Pressable key={i} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
accesible: botón "Gema roja, casilla 1"
accesible: botón "Gema azul, casilla 2"
accesible: botón "Gema roja, casilla 3"
accesible: botón "Gema verde, casilla 4"
accesible: botón "Gema roja, casilla 5"
accesible: botón "Gema azul, casilla 6"
accesible: botón "Gema amarilla, casilla 7"
accesible: botón "Gema verde, casilla 8"
accesible: botón "Gema azul, casilla 9"
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const NOMBRES: Record<string, string> = { '🔴': 'Gema roja', '🔵': 'Gema azul', '🟢': 'Gema verde', '🟡': 'Gema amarilla', '⚪': 'Hueco' };

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <Pressable key={i} nativeID={`gema-${i}`} accessibilityRole="button" accessibilityLabel={`${NOMBRES[gema]}, casilla ${i + 1}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
```

#### Al superarla
*Gema roja, casilla 1. Gema azul, casilla 2…* Anselmo escucha con los ojos cerrados y señala sin mirar. —Roja en la uno, roja en la tres, roja en la cinco. Ya sé dónde están todas.

#### Imagen
- La playa de las escamas de noche, junto a la fogata.
- Anselmo (señor de unos 70 años, barba blanca corta, gorra de lana azul, impermeable amarillo cerrado) escucha el espejo con los ojos cerrados y un dedo en el aire, señalando casillas.
- Vex sostiene el espejo cerca de su oreja; Gheco sostiene una gema roja de verdad.

## S01-N02 · Cambiar con el dedo

```meta
tipo: tema
padre: S01-N01
precio: 10
moneda: curso
criatura: goblin
usa: react.native, react.estado, rn.tocar
```

### Crónica

—Ahora lo importante —dice Kira desde el espejo—: en Arcadia las gemas se cambian con las flechas. Acá, con el **dedo**: apoyás en una gema y la arrastrás un poquito hacia la de al lado, y cambian de lugar.

Mareo ya está con el dedo arriba del espejo, listo. —¿Para cualquier lado?

—Para cualquier lado —dice Kira—. Menos para afuera del tablero.

### Objetivos

- Que cada gema escuche el dedo con su propio `PanResponder`, en un componente aparte.
- Saber para qué lado deslizó el dedo (derecha, izquierda, arriba, abajo).
- Cambiar dos gemas de lugar, sin salirse del tablero.
- Ver si con el cambio quedaron tres iguales en línea; si no, deshacerlo.

### Antes de empezar

- El tablero en el espejo (S01-N01).
- Arrastrar con el dedo (R04-N02).

### Explicación

#### Una gema, un componente
Cada gema necesita su `PanResponder`. Para no repetirlo nueve veces, va en un **componente** `Gema` que recibe su posición `i` y una función `alDeslizar` para avisarle al tablero:

```tsx
function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (gesto.dx > 30) alDeslizar(i, 'derecha');
    },
  })).current;
  return <View {...dedo.panHandlers} …>…</View>;
}
```

#### Para qué lado
El dedo casi nunca va derecho: siempre se mueve un poco en las dos direcciones. Gana la **más grande**: si `Math.abs(dx)` es mayor que `Math.abs(dy)`, fue de costado (derecha si `dx` es positivo); si no, fue vertical (abajo si `dy` es positivo).

#### La vecina
En un tablero de tres columnas, la gema de al lado de `i` es:

| Lado | Vecina | No hay vecina si… |
|---|---|---|
| derecha | `i + 1` | está en la última columna (`i % 3 === 2`) |
| izquierda | `i - 1` | está en la primera (`i % 3 === 0`) |
| abajo | `i + 3` | está en la última fila (`i + 3 > 8`) |
| arriba | `i - 3` | está en la primera (`i - 3 < 0`) |

`%` es el **resto** de dividir: `5 % 3` es 2, así que la casilla 5 está en la última columna.

#### Cambiar dos de lugar
Con una copia, y un cambio en una sola línea:

```tsx
[nuevas[i], nuevas[j]] = [nuevas[j], nuevas[i]];
```

Se lee: «en `i` y `j`, poné lo que había en `j` y en `i`». Las dos cambian a la vez.

#### Un detalle: el estado de antes
El `PanResponder` se crea **una sola vez**, así que la función `alDeslizar` que recuerda es la del primer dibujo, con las gemas **de entonces**. Para trabajar siempre con las gemas de ahora, `setGemas` recibe una **función** que recibe el estado actual:

```tsx
setGemas((actuales) => { const nuevas = [...actuales]; …; return nuevas; });
```

### Código de ejemplo

```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) alDeslizar(i, gesto.dx > 0 ? 'derecha' : 'izquierda');
      else alDeslizar(i, gesto.dy > 0 ? 'abajo' : 'arriba');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  function deslizar(i: number, lado: string) {
    const j = { derecha: i + 1, izquierda: i - 1, abajo: i + 3, arriba: i - 3 }[lado] ?? i;
    setGemas((actuales) => {
      const nuevas = [...actuales];
      [nuevas[i], nuevas[j]] = [nuevas[j], nuevas[i]];
      return nuevas;
    });
  }

  return (
    <View style={{ padding: 24, flexDirection: 'row', flexWrap: 'wrap', width: 240 }}>
      {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
    </View>
  );
}
```

### ¿Para qué sirve?

Deslizar para cambiar, para ordenar o para borrar está en un montón de apps: las listas que se reordenan arrastrando, los juegos de fichas, los mensajes que se archivan deslizándolos. Saber **para qué lado** fue el dedo es el primer paso de todos.

### Errores habituales

**Goblin: la vecina que no existe.** Deslizar a la derecha desde la última columna lleva a `i + 1`, que es la primera de la fila de **abajo**: cambia una gema que no estaba al lado. Hay que preguntar antes.

**El estado viejo.** Sin la función en `setGemas`, el `PanResponder` trabaja siempre con el tablero del principio y los cambios se pisan.

**Un dedo nervioso.** Sin un mínimo (por ejemplo, 30 puntos), un toque apenas movido ya cuenta como deslizar.

### Referencias

- [PanResponder](https://reactnative.dev/docs/panresponder) (en inglés).
- [Actualizar el estado con una función (React)](https://es.react.dev/reference/react/useState#updating-state-based-on-the-previous-state).

### Micro-misión S01-N02-P1 · Deslizar a la derecha

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Mareo
carta: cambiar con la vecina | [nuevas[i], nuevas[i + 1]] = [nuevas[i + 1], nuevas[i]] · las dos cambian de lugar a la vez
recompensa: xp 10, oro 10
```

#### Escena
Mareo apoya el dedo en la primera gema y lo arrastra a la derecha. La gema no se mueve. —Kira, tu juego no anda.

#### Gheco sugiere
`Gema` ya escucha el dedo y, si va a la derecha, llama a `alDeslizar(i, 'derecha')`, que es la función `deslizar` del tablero. Falta que `deslizar` **cambie** la gema con la de al lado (`i + 1`), con una copia:

```tsx
setGemas((actuales) => {
  const nuevas = [...actuales];
  [nuevas[i], nuevas[i + 1]] = [nuevas[i + 1], nuevas[i]];
  return nuevas;
});
```

La línea del medio se lee «en `i` e `i + 1`, poné lo que había en `i + 1` y en `i`». Y `setGemas` recibe una función con las gemas **actuales** (el `PanResponder` se creó una sola vez, y si no, usaría siempre el tablero del principio).

#### Desafío
Que deslizar una gema a la derecha la cambie con su vecina.

#### Pasos
1. Adentro de `deslizar`, en lugar del comentario, escribí el `setGemas` de arriba.
2. Tocá **Ejecutar**: Mareo desliza la primera gema a la derecha.

#### Eventos
```
arrastrar #gema-0 60 0
```

#### Estado
```
#tablero
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (gesto.dx > 30) alDeslizar(i, 'derecha');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  function deslizar(i: number, lado: string) {
    // acá: cambiá la gema i con la de su derecha
  }

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#tablero: 🔵🔴🔴🟢🔴🔵🟡🟢🔵
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (gesto.dx > 30) alDeslizar(i, 'derecha');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  function deslizar(i: number, lado: string) {
    setGemas((actuales) => {
      const nuevas = [...actuales];
      [nuevas[i], nuevas[i + 1]] = [nuevas[i + 1], nuevas[i]];
      return nuevas;
    });
  }

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
      </View>
    </View>
  );
}
```

#### Al superarla
La gema roja y la azul se cambian de lugar. Mareo lo hace de nuevo, y de nuevo, ida y vuelta. —Ahora sí anda —admite.

#### Imagen
- La playa de las escamas de noche; la fogata y el mar oscuro detrás.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón) desliza el dedo sobre el espejo; dos gemas, una roja y una azul, se cambian de lugar con una estela de luz.
- Vex sostiene el espejo; Gheco sigue el dedo con la mirada.

### Micro-misión S01-N02-P2 · Para los cuatro lados

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Mareo, Ola
carta: para qué lado | if (Math.abs(dx) > Math.abs(dy)) → de costado; si no, vertical · gana el movimiento más grande
recompensa: xp 10, oro 10
```

#### Escena
Ola desliza una gema **para abajo** y no pasa nada. —¿Solo se juega para la derecha? Eso es medio juego.

#### Gheco sugiere
Al soltar, la `Gema` tiene que ver **para qué lado** fue el dedo. Gana el movimiento más grande: si `Math.abs(dx)` (de costado) es mayor que `Math.abs(dy)` (vertical), fue de costado:

```tsx
onPanResponderRelease: (evento, gesto) => {
  if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) alDeslizar(i, gesto.dx > 0 ? 'derecha' : 'izquierda');
  else alDeslizar(i, gesto.dy > 0 ? 'abajo' : 'arriba');
},
```

`condición ? a : b` elige `a` si la condición se cumple, y `b` si no. Y `deslizar`, en el tablero, ya sabe buscar la vecina de cada lado (lo ves en `VECINA`).

#### Desafío
Que la gema avise el lado correcto en los cuatro sentidos.

#### Pasos
1. En `Gema`, cambiá el `onPanResponderRelease` por el de arriba.
2. Tocá **Ejecutar**: Ola desliza la gema 4 para abajo y la gema 0 para la derecha.

#### Eventos
```
arrastrar #gema-4 5 60
arrastrar #gema-0 60 -5
```

#### Estado
```
#tablero
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const VECINA: Record<string, number> = { derecha: 1, izquierda: -1, abajo: 3, arriba: -3 };

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (gesto.dx > 30) alDeslizar(i, 'derecha');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  function deslizar(i: number, lado: string) {
    const j = i + VECINA[lado];
    setGemas((actuales) => {
      const nuevas = [...actuales];
      [nuevas[i], nuevas[j]] = [nuevas[j], nuevas[i]];
      return nuevas;
    });
  }

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#tablero: 🔵🔴🔴🟢🟢🔵🟡🔴🔵
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const VECINA: Record<string, number> = { derecha: 1, izquierda: -1, abajo: 3, arriba: -3 };

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) alDeslizar(i, gesto.dx > 0 ? 'derecha' : 'izquierda');
      else alDeslizar(i, gesto.dy > 0 ? 'abajo' : 'arriba');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);

  function deslizar(i: number, lado: string) {
    const j = i + VECINA[lado];
    setGemas((actuales) => {
      const nuevas = [...actuales];
      [nuevas[i], nuevas[j]] = [nuevas[j], nuevas[i]];
      return nuevas;
    });
  }

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
      </View>
    </View>
  );
}
```

#### Al superarla
La gema del medio baja, la de abajo sube. Ola prueba para arriba, para la izquierda, en diagonal (gana el lado más largo). —Ahora sí es un juego entero.

#### Imagen
- La playa de las escamas de noche.
- Ola (chica de 10 años, buzo de lana cerrado naranja, gorro con pompón) desliza el dedo hacia abajo sobre el espejo; en la pantalla, cuatro flechitas de luz marcan los cuatro lados.
- Mareo (buzo verde cerrado) mira por encima de su hombro; Vex sostiene el espejo; Gheco hace de brújula con los brazos.

### Micro-misión S01-N02-P3 · Sin salirse del tablero

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Kira
carta: el borde | i % 3 === 2: última columna · % es el resto de dividir · si no hay vecina, no se cambia
recompensa: xp 10, oro 10
```

#### Escena
Kira hace una prueba maliciosa: desliza a la derecha la gema de la **punta** de la primera fila. La gema salta a la fila de abajo. —¡Ajá! —dice—. Ese error lo tuvo Arcadia en la primera versión.

#### Gheco sugiere
Desde la última columna no hay vecina a la derecha: `i + 1` ya es la primera de la fila de **abajo**. La última columna se reconoce con **`%`**, el **resto** de dividir: `2 % 3` es 2, `5 % 3` es 2, `8 % 3` es 2. Se pregunta antes de cambiar:

```tsx
function hayVecina(i: number, lado: string) {
  if (lado === 'derecha') return i % 3 !== 2;
  if (lado === 'izquierda') return i % 3 !== 0;
  if (lado === 'abajo') return i + 3 <= 8;
  return i - 3 >= 0;
}
```

Y en `deslizar`, al principio: si no hay vecina, se avisa y se corta con `return`.

#### Desafío
Que deslizar hacia afuera del tablero no cambie nada y el cartel diga **Ahí no hay gema**.

#### Pasos
1. Arriba de `Tablero`, escribí la función `hayVecina`.
2. Al principio de `deslizar`, escribí `if (!hayVecina(i, lado)) { setCartel('Ahí no hay gema'); return; }`.
3. Tocá **Ejecutar**: Kira desliza la gema 2 a la derecha.

#### Eventos
```
arrastrar #gema-2 60 0
```

#### Estado
```
#tablero
#cartel
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const VECINA: Record<string, number> = { derecha: 1, izquierda: -1, abajo: 3, arriba: -3 };

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) alDeslizar(i, gesto.dx > 0 ? 'derecha' : 'izquierda');
      else alDeslizar(i, gesto.dy > 0 ? 'abajo' : 'arriba');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

// acá: la función hayVecina

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [cartel, setCartel] = useState('');

  function deslizar(i: number, lado: string) {
    // acá: si no hay vecina, avisá y cortá
    const j = i + VECINA[lado];
    setGemas((actuales) => {
      const nuevas = [...actuales];
      [nuevas[i], nuevas[j]] = [nuevas[j], nuevas[i]];
      return nuevas;
    });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
      </View>
      <Text nativeID="cartel">{cartel}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#tablero: 🔴🔵🔴🟢🔴🔵🟡🟢🔵
#cartel: Ahí no hay gema
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const VECINA: Record<string, number> = { derecha: 1, izquierda: -1, abajo: 3, arriba: -3 };

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) alDeslizar(i, gesto.dx > 0 ? 'derecha' : 'izquierda');
      else alDeslizar(i, gesto.dy > 0 ? 'abajo' : 'arriba');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

function hayVecina(i: number, lado: string) {
  if (lado === 'derecha') return i % 3 !== 2;
  if (lado === 'izquierda') return i % 3 !== 0;
  if (lado === 'abajo') return i + 3 <= 8;
  return i - 3 >= 0;
}

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [cartel, setCartel] = useState('');

  function deslizar(i: number, lado: string) {
    if (!hayVecina(i, lado)) {
      setCartel('Ahí no hay gema');
      return;
    }
    const j = i + VECINA[lado];
    setGemas((actuales) => {
      const nuevas = [...actuales];
      [nuevas[i], nuevas[j]] = [nuevas[j], nuevas[i]];
      return nuevas;
    });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
      </View>
      <Text nativeID="cartel">{cartel}</Text>
    </View>
  );
}
```

#### Al superarla
*Ahí no hay gema.* El tablero no se mueve. Kira aplaude desde el espejo. —Mejor que la primera versión de Arcadia. No se lo digas.

#### Imagen
- La playa de las escamas de noche.
- Kira (en el espejo de Vex, mono oscuro con líneas cian, visor levantado) aplaude, con una sonrisa cómplice.
- Vex sostiene el espejo; Gheco hace de pared en el borde del tablero, con los brazos abiertos.

### Micro-misión S01-N02-P4 · ¿Tres en línea?

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Mareo, Ola
carta: hayTres | for (const [a, b, c] of LINEAS) if (g[a] !== '⚪' && g[a] === g[b] && g[b] === g[c]) return true · las líneas son tres filas y tres columnas
recompensa: xp 15, monedas 5
```

#### Escena
Mareo junta tres rojas en una fila y espera aplausos. El tablero no dice nada. —¡Eran tres! —protesta.

#### Gheco sugiere
Hay que **revisar** si quedaron tres iguales en línea. Las líneas posibles están en `LINEAS`: cada una son tres posiciones (las tres filas y las tres columnas). La función `hayTres` las recorre con `for … of`:

```tsx
function hayTres(g: string[]) {
  for (const [a, b, c] of LINEAS) {
    if (g[a] !== '⚪' && g[a] === g[b] && g[b] === g[c]) return true;
  }
  return false;
}
```

`const [a, b, c]` saca las tres posiciones de cada línea. Los huecos (`⚪`) no cuentan. Y en `deslizar`, después de armar `nuevas`, si `hayTres(nuevas)`, se avisa.

#### Desafío
Que al formar tres iguales en línea, el cartel diga **¡Tres en línea!**.

#### Pasos
1. Arriba de `Tablero`, escribí la función `hayTres`.
2. En `deslizar`, adentro del `setGemas`, antes del `return nuevas;`, escribí `if (hayTres(nuevas)) setCartel('¡Tres en línea!');`.
3. Tocá **Ejecutar**: Mareo desliza para abajo la gema azul del medio de la fila de arriba (`#gema-1`): se cambia con la roja de abajo, y arriba quedan tres rojas.

#### Eventos
```
arrastrar #gema-1 5 60
```

#### Estado
```
#tablero
#cartel
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const VECINA: Record<string, number> = { derecha: 1, izquierda: -1, abajo: 3, arriba: -3 };
const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) alDeslizar(i, gesto.dx > 0 ? 'derecha' : 'izquierda');
      else alDeslizar(i, gesto.dy > 0 ? 'abajo' : 'arriba');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

// acá: la función hayTres

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [cartel, setCartel] = useState('');

  function deslizar(i: number, lado: string) {
    const j = i + VECINA[lado];
    setGemas((actuales) => {
      const nuevas = [...actuales];
      [nuevas[i], nuevas[j]] = [nuevas[j], nuevas[i]];
      // acá: si hay tres en línea, avisá
      return nuevas;
    });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
      </View>
      <Text nativeID="cartel">{cartel}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#tablero: 🔴🔴🔴🟢🔵🔵🟡🟢🔵
#cartel: ¡Tres en línea!
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const VECINA: Record<string, number> = { derecha: 1, izquierda: -1, abajo: 3, arriba: -3 };
const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) alDeslizar(i, gesto.dx > 0 ? 'derecha' : 'izquierda');
      else alDeslizar(i, gesto.dy > 0 ? 'abajo' : 'arriba');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

function hayTres(g: string[]) {
  for (const [a, b, c] of LINEAS) {
    if (g[a] !== '⚪' && g[a] === g[b] && g[b] === g[c]) return true;
  }
  return false;
}

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [cartel, setCartel] = useState('');

  function deslizar(i: number, lado: string) {
    const j = i + VECINA[lado];
    setGemas((actuales) => {
      const nuevas = [...actuales];
      [nuevas[i], nuevas[j]] = [nuevas[j], nuevas[i]];
      if (hayTres(nuevas)) setCartel('¡Tres en línea!');
      return nuevas;
    });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
      </View>
      <Text nativeID="cartel">{cartel}</Text>
    </View>
  );
}
```

#### Al superarla
*¡Tres en línea!* En la fila de arriba: rojo, rojo, rojo. Mareo levanta los brazos. —¡Te dije que eran tres!

#### Imagen
- La playa de las escamas de noche; la fogata chisporrotea.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón) levanta los brazos, triunfal; en el espejo, tres gemas rojas en fila brillan juntas.
- Ola (buzo naranja cerrado) aplaude; Vex sostiene el espejo; Gheco con un cartelito que dice «3».

### Micro-misión S01-N02-P5 · Si no junta, vuelve

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Kira
carta: deshacer un cambio | if (!hayTres(nuevas)) return actuales · se devuelve el tablero de antes, sin el cambio
recompensa: xp 15, monedas 5
```

#### Escena
—Última regla de Arcadia —dice Kira—: si un cambio **no** junta tres, no vale. Las gemas vuelven a su lugar. Si no, cualquiera mueve todo el tablero hasta ganar.

#### Gheco sugiere
`setGemas` con una función guarda **lo que esa función devuelve**. Si el cambio no forma tres en línea, se devuelve el tablero **de antes** (`actuales`), sin tocar:

```tsx
if (!hayTres(nuevas)) {
  setCartel('Ese cambio no junta nada');
  return actuales;
}
setCartel('¡Tres en línea!');
return nuevas;
```

#### Desafío
Si el cambio no junta tres, que las gemas vuelvan y el cartel diga **Ese cambio no junta nada**.

#### Pasos
1. En `deslizar`, cambiá el `if (hayTres(nuevas)) …` y el `return nuevas;` por el código de arriba.
2. Tocá **Ejecutar**: Kira hace un cambio que no junta nada (la 4 a la derecha).

#### Eventos
```
arrastrar #gema-4 60 0
```

#### Estado
```
#tablero
#cartel
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const VECINA: Record<string, number> = { derecha: 1, izquierda: -1, abajo: 3, arriba: -3 };
const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) alDeslizar(i, gesto.dx > 0 ? 'derecha' : 'izquierda');
      else alDeslizar(i, gesto.dy > 0 ? 'abajo' : 'arriba');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

function hayTres(g: string[]) {
  for (const [a, b, c] of LINEAS) {
    if (g[a] !== '⚪' && g[a] === g[b] && g[b] === g[c]) return true;
  }
  return false;
}

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [cartel, setCartel] = useState('');

  function deslizar(i: number, lado: string) {
    const j = i + VECINA[lado];
    setGemas((actuales) => {
      const nuevas = [...actuales];
      [nuevas[i], nuevas[j]] = [nuevas[j], nuevas[i]];
      if (hayTres(nuevas)) setCartel('¡Tres en línea!');
      return nuevas;
    });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
      </View>
      <Text nativeID="cartel">{cartel}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#tablero: 🔴🔵🔴🟢🔴🔵🟡🟢🔵
#cartel: Ese cambio no junta nada
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

const INICIO = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const VECINA: Record<string, number> = { derecha: 1, izquierda: -1, abajo: 3, arriba: -3 };
const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];

function Gema({ gema, i, alDeslizar }: { gema: string; i: number; alDeslizar: (i: number, lado: string) => void }) {
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) alDeslizar(i, gesto.dx > 0 ? 'derecha' : 'izquierda');
      else alDeslizar(i, gesto.dy > 0 ? 'abajo' : 'arriba');
    },
  })).current;
  return (
    <View {...dedo.panHandlers} nativeID={`gema-${i}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32 }}>{gema}</Text>
    </View>
  );
}

function hayTres(g: string[]) {
  for (const [a, b, c] of LINEAS) {
    if (g[a] !== '⚪' && g[a] === g[b] && g[b] === g[c]) return true;
  }
  return false;
}

export default function Tablero() {
  const [gemas, setGemas] = useState(INICIO);
  const [cartel, setCartel] = useState('');

  function deslizar(i: number, lado: string) {
    const j = i + VECINA[lado];
    setGemas((actuales) => {
      const nuevas = [...actuales];
      [nuevas[i], nuevas[j]] = [nuevas[j], nuevas[i]];
      if (!hayTres(nuevas)) {
        setCartel('Ese cambio no junta nada');
        return actuales;
      }
      setCartel('¡Tres en línea!');
      return nuevas;
    });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => <Gema key={i} gema={gema} i={i} alDeslizar={deslizar} />)}
      </View>
      <Text nativeID="cartel">{cartel}</Text>
    </View>
  );
}
```

#### Al superarla
*Ese cambio no junta nada.* Las gemas vuelven a su lugar. Kira asiente. —Ahora es *Junta las Gemas* de verdad. Le falta una sola cosa: que se **sienta**.

#### Imagen
- La playa de las escamas de noche; la marea sube despacio cerca de la fogata.
- Kira (en el espejo, mono oscuro con líneas cian, visor levantado, brazal con un control de juego) explica con las manos; en el tablero, dos gemas vuelven a su lugar con una flechita curva.
- Vex escucha; Gheco devuelve una gema a su casilla con las dos manos.

## S01-N03 · Que se sienta

```meta
tipo: tema
padre: S01-N02
precio: 10
moneda: curso
criatura: ogro
usa: react.native, react.estado, react.efectos, rn.guardar, rn.nativo
```

### Crónica

Los mellizos juegan una partida tras otra, turnándose el espejo. Kira los mira desde el otro lado y frunce la nariz.

—Anda —dice—. Pero está **mudo**. En Arcadia, cuando juntás tres, el gabinete brilla, suena y tiembla. Y tu récord queda escrito en la máquina para siempre, para que el que viene después lo vea y rabie.

—El espejo puede brillar, vibrar y hablar —dice Vex—. Y guardar.

### Objetivos

- Que el juego conteste: una animación al juntar (`Animated.spring`), un toque de éxito o de error (`expo-haptics`).
- Guardar el **récord** en el celular (`AsyncStorage`) para que no se pierda al cerrar.
- Decir en voz alta el récord nuevo (`expo-speech`).

### Antes de empezar

- Cambiar con el dedo (S01-N02).
- Animated (R04-N01), vibrar (R04-N03), la voz (R04-N04) y AsyncStorage (R03-N04).

### Explicación

#### Lo que hace que un juego se sienta
Un juego no es solo reglas: es lo que pasa **cuando** algo pasa. Los que hacen juegos le dicen *jugo* (en inglés, *juice*): el brillo, el saltito, el temblor, el sonido. No cambian las reglas, pero sin eso el juego parece de papel.

En este nodo, todo se dispara desde un solo lugar: el momento en que se juntan tres (o en que el cambio no vale).

#### El récord guardado
El récord tiene que **sobrevivir** a cerrar la app. Se guarda con AsyncStorage, que guarda **textos**:

```tsx
useEffect(() => {
  AsyncStorage.getItem('record').then((guardado) => setRecord(Number(guardado ?? 0)));
}, []);
```

- Al abrir, se lee (`getItem`) y se pasa a número con `Number` (si no había nada, `?? 0`).
- Cuando los puntos pasan el récord, se guarda el nuevo con `setItem('record', String(puntos))`.

#### Para comprobar
En este nodo, para jugar más rápido, **tocar** el botón «Juntar» simula que se juntaron tres (suma 30 puntos), y «Cambio inválido», un cambio que no vale. La lógica del dedo ya la armaste en el nodo anterior.

### Código de ejemplo

```tsx
import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Marcador() {
  const [puntos, setPuntos] = useState(0);
  const [record, setRecord] = useState(0);
  const salto = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    AsyncStorage.getItem('record').then((guardado) => setRecord(Number(guardado ?? 0)));
  }, []);

  function juntar() {
    const nuevos = puntos + 30;
    setPuntos(nuevos);
    salto.setValue(1.4);
    Animated.spring(salto, { toValue: 1, useNativeDriver: true }).start();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (nuevos > record) {
      setRecord(nuevos);
      AsyncStorage.setItem('record', String(nuevos));
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Animated.Text style={{ fontSize: 24, transform: [{ scale: salto }] }}>Puntos: {puntos}</Animated.Text>
      <Text>Récord: {record}</Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
    </View>
  );
}
```

### ¿Para qué sirve?

Esto no es solo para juegos: una app de compras que vibra al agregar al carrito, un botón que salta al darle «me gusta», una app que recuerda tu última búsqueda. Lo que **contesta** y lo que **recuerda** hace que una app se sienta cuidada.

### Errores habituales

**Ogro: guardar un número.** AsyncStorage guarda textos: `setItem('record', 90)` falla. Va `String(90)`, y al leer, `Number(…)`.

**Leer el récord cada vez que se dibuja.** El `getItem` va en un `useEffect` con `[]`, una sola vez al abrir. Si no, se lee y se redibuja sin parar.

**Demasiado jugo.** Si todo vibra, salta y habla, nada se destaca. Se guarda para los momentos importantes.

### Referencias

- [Animated.spring](https://reactnative.dev/docs/animated#spring) (en inglés).
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/docs/usage) (en inglés).

### Micro-misión S01-N03-P1 · El saltito de los puntos

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Kira
carta: un saltito | salto.setValue(1.4); Animated.spring(salto, { toValue: 1, useNativeDriver: true }).start() · crece de golpe y vuelve rebotando
recompensa: xp 10, oro 10
```

#### Escena
—Primero, el brillo —dice Kira—. Cuando sumás, el número tiene que **saltar**, para que el ojo lo vea.

#### Gheco sugiere
El texto de los puntos es un `Animated.Text` con `scale: salto`. Para el saltito: se lo agranda **de golpe** con `setValue` y se lo deja volver con un **resorte**:

```tsx
salto.setValue(1.4);
Animated.spring(salto, { toValue: 1, useNativeDriver: true }).start();
```

#### Desafío
Que al juntar, los puntos den un saltito.

#### Pasos
1. Adentro de `juntar`, debajo del `setPuntos`, escribí las dos líneas de arriba.
2. Tocá **Ejecutar**: se toca **Juntar** y se mira el tamaño enseguida (todavía grande).

#### Eventos
```
tocar "Juntar"
esperar 50
```

#### Estado
```
#puntos
estilo #puntos { transform }
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Marcador() {
  const [puntos, setPuntos] = useState(0);
  const salto = useRef(new Animated.Value(1)).current;

  function juntar() {
    setPuntos(puntos + 30);
    // acá: el saltito
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Animated.Text nativeID="puntos" style={{ fontSize: 24, transform: [{ scale: salto }] }}>Puntos: {puntos}</Animated.Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#puntos: Puntos: 30
estilo #puntos { transform }: matrix(1.32122, 0, 0, 1.32122, 0, 0)
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Marcador() {
  const [puntos, setPuntos] = useState(0);
  const salto = useRef(new Animated.Value(1)).current;

  function juntar() {
    setPuntos(puntos + 30);
    salto.setValue(1.4);
    Animated.spring(salto, { toValue: 1, useNativeDriver: true }).start();
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Animated.Text nativeID="puntos" style={{ fontSize: 24, transform: [{ scale: salto }] }}>Puntos: {puntos}</Animated.Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Puntos: 30*, y el número salta, grande, y se acomoda rebotando. Ola se ríe sola. —Dan ganas de sumar más.

#### Imagen
- La playa de las escamas de noche; la fogata ilumina las caras.
- Ola (chica de 10 años, buzo de lana cerrado naranja, gorro con pompón) mira el espejo, donde el número 30 salta grande con chispas.
- Kira (en el espejo, mono oscuro con líneas cian, visor levantado) asiente; Vex sostiene el espejo; Gheco salta al mismo tiempo que el número.

### Micro-misión S01-N03-P2 · Bien y mal, en la mano

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Mareo
carta: el toque según el resultado | Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) al juntar · …Error cuando el cambio no vale
recompensa: xp 10, oro 10
```

#### Escena
Mareo juega con el espejo adentro del bolsillo del buzo, sin mirar, solo con el dedo. —Quiero saber si junté o no, **sin mirar**.

#### Gheco sugiere
Un toque de **éxito** al juntar y uno de **error** cuando el cambio no vale. Cada uno en su función:

```tsx
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); // en juntar
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);   // en noVale
```

#### Desafío
Que juntar dé el toque de éxito y un cambio inválido, el de error.

#### Pasos
1. Arriba, `import * as Haptics from 'expo-haptics';`.
2. Adentro de `juntar`, el toque de éxito; adentro de `noVale`, el de error.
3. Tocá **Ejecutar**: Mareo hace un cambio inválido y después junta.

#### Eventos
```
tocar "Cambio inválido"
tocar "Juntar"
```

#### Estado
```
vibró
#puntos
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Marcador() {
  const [puntos, setPuntos] = useState(0);

  function juntar() {
    setPuntos(puntos + 30);
    // acá: el toque de éxito
  }

  function noVale() {
    // acá: el toque de error
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="puntos">Puntos: {puntos}</Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
      <Pressable onPress={noVale} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Cambio inválido</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
vibró: aviso de error, aviso de éxito
#puntos: Puntos: 30
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function Marcador() {
  const [puntos, setPuntos] = useState(0);

  function juntar() {
    setPuntos(puntos + 30);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function noVale() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="puntos">Puntos: {puntos}</Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
      <Pressable onPress={noVale} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Cambio inválido</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Trrr*: no valió. *Tirín*: ¡juntó! Mareo juega una partida entera con el espejo en el bolsillo, con los ojos cerrados y una sonrisa enorme.

#### Imagen
- La playa de las escamas de noche.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón) con una mano metida en el bolsillo del buzo y los ojos cerrados, sonriendo; del bolsillo sale un brillo.
- Vex lo mira divertida; Gheco imita la vibración, temblando.

### Micro-misión S01-N03-P3 · El récord que no se borra

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Ola
carta: leer el récord | useEffect(() => { AsyncStorage.getItem('record').then((g) => setRecord(Number(g ?? 0))) }, []) · al abrir, una sola vez · Number: de texto a número
recompensa: xp 10, oro 10
```

#### Escena
Ola hizo 90 puntos ayer. Hoy abre el juego y dice *Récord: 0*. —¡Mentira! ¿Dónde están mis 90?

#### Gheco sugiere
El récord de ayer **está guardado** en el celular (`record`). Falta **leerlo** al abrir, una sola vez, en un `useEffect` con `[]`:

```tsx
useEffect(() => {
  AsyncStorage.getItem('record').then((guardado) => setRecord(Number(guardado ?? 0)));
}, []);
```

`getItem` tarda, así que se usa `.then`: lo de adentro pasa cuando llega. AsyncStorage guarda **textos**: `Number(…)` lo pasa a número, y `?? 0` es «si no había nada, 0».

#### Desafío
Que al abrir el juego, el récord diga lo que estaba guardado.

#### Pasos
1. Adentro del `useEffect`, en lugar del comentario, escribí la línea del `getItem`.
2. Tocá **Ejecutar**: en el celular ya estaba guardado `record = 90`.

#### Almacenamiento
```
local record = 90
```

#### Eventos
```
esperar 100
```

#### Estado
```
#record
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Marcador() {
  const [record, setRecord] = useState(0);

  useEffect(() => {
    // acá: leé el récord guardado
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="record">Récord: {record}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#record: Récord: 90
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Marcador() {
  const [record, setRecord] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem('record').then((guardado) => setRecord(Number(guardado ?? 0)));
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="record">Récord: {record}</Text>
    </View>
  );
}
```

#### Al superarla
*Récord: 90.* Ola cruza los brazos, satisfecha. —Ahí están. Que nadie los toque.

#### Imagen
- La playa de las escamas de noche; la marea ya llega cerca de la fogata.
- Ola (chica de 10 años, buzo de lana cerrado naranja, gorro con pompón) de brazos cruzados frente al espejo, que muestra «Récord: 90» con letras doradas.
- Vex sostiene el espejo; Gheco custodia el número, con cara seria.

### Micro-misión S01-N03-P4 · Un récord nuevo

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Mareo, Ola
carta: guardar el récord | if (nuevos > record) { setRecord(nuevos); AsyncStorage.setItem('record', String(nuevos)); } · String: de número a texto
recompensa: xp 15, monedas 5
```

#### Escena
Mareo junta y junta, decidido a pasar a su hermana. Llega a 120, cierra el juego para festejar, lo abre… y dice *Récord: 90*.

#### Gheco sugiere
Cuando los puntos **pasan** el récord, hay que cambiarlo en la pantalla y **guardarlo** en el celular. AsyncStorage guarda textos: `String(nuevos)` pasa el número a texto:

```tsx
if (nuevos > record) {
  setRecord(nuevos);
  AsyncStorage.setItem('record', String(nuevos));
}
```

#### Desafío
Que al pasar el récord, se cambie y se guarde.

#### Pasos
1. Adentro de `juntar`, debajo del `setPuntos(nuevos)`, escribí el `if` de arriba.
2. Tocá **Ejecutar**: el récord guardado es 90, y Mareo junta cuatro veces (120).

#### Almacenamiento
```
local record = 90
```

#### Eventos
```
esperar 100
tocar "Juntar"
tocar "Juntar"
tocar "Juntar"
tocar "Juntar"
```

#### Estado
```
#record
guardado record
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Marcador() {
  const [puntos, setPuntos] = useState(0);
  const [record, setRecord] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem('record').then((guardado) => setRecord(Number(guardado ?? 0)));
  }, []);

  function juntar() {
    const nuevos = puntos + 30;
    setPuntos(nuevos);
    // acá: si pasaste el récord, cambialo y guardalo
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Puntos: {puntos}</Text>
      <Text nativeID="record">Récord: {record}</Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#record: Récord: 120
guardado record: 120
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Marcador() {
  const [puntos, setPuntos] = useState(0);
  const [record, setRecord] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem('record').then((guardado) => setRecord(Number(guardado ?? 0)));
  }, []);

  function juntar() {
    const nuevos = puntos + 30;
    setPuntos(nuevos);
    if (nuevos > record) {
      setRecord(nuevos);
      AsyncStorage.setItem('record', String(nuevos));
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Puntos: {puntos}</Text>
      <Text nativeID="record">Récord: {record}</Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Récord: 120*, y guardado. Mareo cierra el juego, lo abre: 120. Le muestra el espejo a Ola en la cara. Ola agarra el espejo sin decir nada y empieza una partida nueva.

#### Imagen
- La playa de las escamas de noche; la fogata casi apagada, brasas.
- Mareo (buzo verde cerrado, gorro con pompón) le muestra el espejo con «Récord: 120» a Ola (buzo naranja cerrado), que ya se lo está sacando de la mano, decidida.
- Vex se ríe; Gheco tapa los ojos, sin querer ver la pelea.

### Micro-misión S01-N03-P5 · ¡Nuevo récord!

```meta
lugar: La Isla del Dragón, la playa de las escamas, de noche
personajes: Vex, Gheco, Anselmo, Kira
carta: decirlo en voz alta | Speech.speak(`¡Nuevo récord: ${nuevos}!`, { language: 'es-AR' }) · solo cuando se pasa el récord, no en cada punto
recompensa: xp 15, monedas 5
```

#### Escena
Anselmo juega con TalkBack, sin ver los números. —¿Cómo sé si pasé el récord? —pregunta—. Que me lo **diga**. Pero solo cuando pase, eh: no me cuente cada punto.

#### Gheco sugiere
Adentro del `if` del récord (que solo se cumple cuando se pasa), se dice en voz alta:

```tsx
Speech.speak(`¡Nuevo récord: ${nuevos}!`, { language: 'es-AR' });
```

Así habla **solo** cuando hay récord, no en cada jugada.

#### Desafío
Que al pasar el récord, el espejo lo diga en voz alta.

#### Pasos
1. Arriba, `import * as Speech from 'expo-speech';`.
2. Adentro del `if (nuevos > record)`, escribí el `Speech.speak` de arriba.
3. Tocá **Ejecutar**: el récord es 60; Anselmo junta tres veces (30, 60, 90). Solo el último lo pasa.

#### Almacenamiento
```
local record = 60
```

#### Eventos
```
esperar 100
tocar "Juntar"
tocar "Juntar"
tocar "Juntar"
```

#### Estado
```
voz
guardado record
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Marcador() {
  const [puntos, setPuntos] = useState(0);
  const [record, setRecord] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem('record').then((guardado) => setRecord(Number(guardado ?? 0)));
  }, []);

  function juntar() {
    const nuevos = puntos + 30;
    setPuntos(nuevos);
    if (nuevos > record) {
      setRecord(nuevos);
      AsyncStorage.setItem('record', String(nuevos));
      // acá: decilo en voz alta
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Puntos: {puntos}</Text>
      <Text nativeID="record">Récord: {record}</Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
voz: ¡Nuevo récord: 90!
guardado record: 90
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';

export default function Marcador() {
  const [puntos, setPuntos] = useState(0);
  const [record, setRecord] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem('record').then((guardado) => setRecord(Number(guardado ?? 0)));
  }, []);

  function juntar() {
    const nuevos = puntos + 30;
    setPuntos(nuevos);
    if (nuevos > record) {
      setRecord(nuevos);
      AsyncStorage.setItem('record', String(nuevos));
      Speech.speak(`¡Nuevo récord: ${nuevos}!`, { language: 'es-AR' });
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Puntos: {puntos}</Text>
      <Text nativeID="record">Récord: {record}</Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*¡Nuevo récord: 90!* Anselmo levanta el puño, el bastón en la otra mano. Los mellizos lo miran con la boca abierta: el farero les ganó a los dos.

Kira, desde el espejo, se ríe tanto que se le cae el visor. Pero de golpe se pone seria. —Esperen —dice—. ¿Qué es eso que se mueve en el agua?

#### Imagen
- La playa de las escamas de noche; en el mar, muy cerca de la orilla, ocho brazos brillantes asoman del agua.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado, bastón) levanta el puño, festejando; Mareo y Ola, con sus buzos y gorros, lo miran boquiabiertos.
- Kira (en el espejo de Vex, mono oscuro con líneas cian) señala el agua, alarmada; Vex se da vuelta; Gheco con los pelos de punta.

## S01-N04 · Jefe: el Pulpo de las Gemas Locas

```meta
tipo: jefe
padre: S01-N03
precio: 10
criatura: dragon
insignia: Joyera del Bolsillo
insignia_descripcion: Venciste al Pulpo de las Gemas Locas: tu juego se toca, se desliza, contesta, tiene nombres para todos y recuerda el récord.
usa: react.native, react.estado, react.efectos, rn.tocar, rn.guardar, rn.nativo
```

### Crónica

Del mar sale el **Pulpo de las Gemas Locas**: un pulpo enorme de cristal violeta, con una gema distinta brillando en la punta de cada uno de sus ocho brazos. Con los brazos estira el espejo de Vex como si fuera de goma y **revuelve** el tablero: las gemas se mezclan, los nombres se borran, el récord tiembla.

—¡Lo conozco! —grita Kira—. Se metió en Arcadia el año pasado. No es malo: le **encantan** las gemas, y quiere jugar. Pero juega a lo bruto.

Vex levanta el espejo. —Entonces le enseñamos las reglas —dice—. Un brazo por vez.

### Objetivos

- Juntar todo lo de la Senda: el tablero, el dedo, las reglas, lo que se siente y lo que se guarda.

### Antes de empezar

- Los tres nodos de la Senda de las Gemas.

### Explicación

#### Un brazo por vez
Cada micro-misión le enseña al Pulpo una regla:

1. sacudir el espejo para ordenar el tablero (el acelerómetro);
2. los nombres de las gemas, para TalkBack (`accessibilityLabel`);
3. la tinta que oscurece el tablero, y que se limpia con una animación (`Animated.timing`);
4. el récord con el nombre de quien lo hizo (un objeto con `JSON.stringify` y `JSON.parse`);
5. la partida entera: tocar, juntar, vibrar, guardar y decir el récord.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Accelerometer } from 'expo-sensors';

const ORDEN = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(['🔵', '🟢', '🔴', '🔴', '🟡', '🔵', '🔴', '🟢', '🔵']);

  useEffect(() => {
    let ordenado = false;
    const escucha = Accelerometer.addListener(({ x }) => {
      if (!ordenado && Math.abs(x) > 1.8) {
        ordenado = true;
        setGemas(ORDEN);
      }
    });
    return () => escucha.remove();
  }, []);

  return <View style={{ padding: 24 }}><Text>{gemas.join(' ')}</Text></View>;
}
```

### Micro-misión S01-N04-P1 · El primer brazo: el tablero revuelto

```meta
lugar: La Isla del Dragón, la orilla, de noche
personajes: Vex, Gheco, Kira
carta: sacudir para ordenar | if (!ordenado && Math.abs(x) > 1.8) { ordenado = true; setGemas(ORDEN); } · una sola vez
recompensa: xp 10, oro 10
```

#### Escena
El Pulpo revolvió el tablero: las gemas quedaron en cualquier lado. —En Arcadia —dice Kira— lo ordenábamos **sacudiendo** el gabinete. El Pulpo se marea y suelta las gemas.

#### Gheco sugiere
Como con el espejo dormido: el acelerómetro, una variable para que pase **una sola vez**, y si lo sacuden, el tablero vuelve al `ORDEN`:

```tsx
if (!ordenado && Math.abs(x) > 1.8) {
  ordenado = true;
  setGemas(ORDEN);
}
```

#### Desafío
Que al sacudir el espejo, el tablero vuelva a su orden.

#### Pasos
1. Adentro de la escucha del acelerómetro, en lugar del comentario, escribí el `if` de arriba.
2. Tocá **Ejecutar**: el espejo se sacude.

#### Eventos
```
sacudir
```

#### Estado
```
#tablero
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Accelerometer } from 'expo-sensors';

const ORDEN = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const REVUELTO = ['🔵', '🟢', '🔴', '🔴', '🟡', '🔵', '🔴', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(REVUELTO);

  useEffect(() => {
    let ordenado = false;
    const escucha = Accelerometer.addListener(({ x }) => {
      // acá: si lo sacuden (una sola vez), volvé al ORDEN
    });
    return () => escucha.remove();
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <View key={i} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#tablero: 🔴🔵🔴🟢🔴🔵🟡🟢🔵
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Accelerometer } from 'expo-sensors';

const ORDEN = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const REVUELTO = ['🔵', '🟢', '🔴', '🔴', '🟡', '🔵', '🔴', '🟢', '🔵'];

export default function Tablero() {
  const [gemas, setGemas] = useState(REVUELTO);

  useEffect(() => {
    let ordenado = false;
    const escucha = Accelerometer.addListener(({ x }) => {
      if (!ordenado && Math.abs(x) > 1.8) {
        ordenado = true;
        setGemas(ORDEN);
      }
    });
    return () => escucha.remove();
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <View key={i} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
```

#### Al superarla
Vex sacude el espejo con fuerza. El Pulpo se marea, suelta las gemas y caen en su lugar, ordenadas. El primer brazo se queda quieto, enroscado, como si pensara.

#### Imagen
- La orilla de la Isla del Dragón de noche; del mar sale el Pulpo de las Gemas Locas (un pulpo enorme de cristal violeta, con una gema distinta brillando en la punta de cada uno de sus ocho brazos), con un brazo enroscado y quieto.
- Vex (androide de vitral, capa de hilos de luz, el espejo encajado en el pecho) sacude su espejo de bolsillo con fuerza.
- Kira (en el espejo, mono oscuro con líneas cian, visor bajado) da instrucciones; Gheco agarrado del borde del espejo para no salir volando.

### Micro-misión S01-N04-P2 · El segundo brazo: los nombres borrados

```meta
lugar: La Isla del Dragón, la orilla, de noche
personajes: Vex, Gheco, Anselmo
carta: nombres para TalkBack | accessibilityRole="button" · accessibilityLabel={`${NOMBRES[gema]}, casilla ${i + 1}`}
recompensa: xp 10, oro 10
```

#### Escena
Con el segundo brazo, el Pulpo borra los nombres de las gemas. Anselmo prende TalkBack: *botón sin nombre, botón sin nombre…* —Me dejó ciego otra vez —dice.

#### Gheco sugiere
Cada gema vuelve a necesitar su nombre, como en el primer nodo:

```tsx
accessibilityRole="button"
accessibilityLabel={`${NOMBRES[gema]}, casilla ${i + 1}`}
```

#### Desafío
Devolvele el nombre a cada gema.

#### Pasos
1. En el `Pressable` de cada gema, agregá las dos propiedades de arriba.
2. Tocá **Ejecutar** y mirá `accesible`.

#### Estado
```
accesible
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const ORDEN = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const NOMBRES: Record<string, string> = { '🔴': 'Gema roja', '🔵': 'Gema azul', '🟢': 'Gema verde', '🟡': 'Gema amarilla', '⚪': 'Hueco' };

export default function Tablero() {
  const [gemas, setGemas] = useState(ORDEN);

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <Pressable key={i} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }} accessible={false}>{gema}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
accesible: botón "Gema roja, casilla 1"
accesible: botón "Gema azul, casilla 2"
accesible: botón "Gema roja, casilla 3"
accesible: botón "Gema verde, casilla 4"
accesible: botón "Gema roja, casilla 5"
accesible: botón "Gema azul, casilla 6"
accesible: botón "Gema amarilla, casilla 7"
accesible: botón "Gema verde, casilla 8"
accesible: botón "Gema azul, casilla 9"
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const ORDEN = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const NOMBRES: Record<string, string> = { '🔴': 'Gema roja', '🔵': 'Gema azul', '🟢': 'Gema verde', '🟡': 'Gema amarilla', '⚪': 'Hueco' };

export default function Tablero() {
  const [gemas, setGemas] = useState(ORDEN);

  return (
    <View style={{ padding: 24 }}>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${NOMBRES[gema]}, casilla ${i + 1}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }} accessible={false}>{gema}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
```

#### Al superarla
*Gema roja, casilla 1…* Anselmo vuelve a jugar, tranquilo. El segundo brazo del Pulpo se enrosca también, y el Pulpo inclina la cabeza, curioso, escuchando los nombres.

#### Imagen
- La orilla de noche; el Pulpo de las Gemas Locas con dos brazos enroscados y quietos, la cabeza inclinada, escuchando.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) con el espejo junto a la oreja, sonriendo.
- Vex a su lado; Gheco le lee los nombres al Pulpo, señalando cada gema.

### Micro-misión S01-N04-P3 · El tercer brazo: la tinta

```meta
lugar: La Isla del Dragón, la orilla, de noche
personajes: Vex, Gheco, Mareo, Ola
carta: limpiar la tinta | Animated.timing(claridad, { toValue: 1, duration: 500, useNativeDriver: true }).start() · el tablero vuelve a verse, de a poco
recompensa: xp 10, oro 10
```

#### Escena
El Pulpo larga **tinta** violeta sobre el espejo y el tablero casi no se ve. Mareo frota la pantalla con la manga. —¡No sale!

#### Gheco sugiere
El tablero es un `Animated.View` con `opacity: claridad`, y la tinta lo dejó en 0.2. Para **limpiarla de a poco**, una animación hasta 1:

```tsx
Animated.timing(claridad, { toValue: 1, duration: 500, useNativeDriver: true }).start();
```

#### Desafío
Que al tocar **Limpiar la tinta**, el tablero vuelva a verse en medio segundo.

#### Pasos
1. Adentro de `limpiar`, en lugar del comentario, escribí el `Animated.timing` de arriba.
2. Tocá **Ejecutar**: se toca **Limpiar la tinta** y se espera.

#### Eventos
```
tocar "Limpiar la tinta"
esperar 600
```

#### Estado
```
estilo #tablero { opacity }
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

const ORDEN = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas] = useState(ORDEN);
  const claridad = useRef(new Animated.Value(0.2)).current;

  function limpiar() {
    // acá: llevá la claridad hasta 1 en 500 ms
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Animated.View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192, opacity: claridad }}>
        {gemas.map((gema, i) => (
          <View key={i} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </View>
        ))}
      </Animated.View>
      <Pressable onPress={limpiar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Limpiar la tinta</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #tablero { opacity }: 1
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

const ORDEN = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];

export default function Tablero() {
  const [gemas] = useState(ORDEN);
  const claridad = useRef(new Animated.Value(0.2)).current;

  function limpiar() {
    Animated.timing(claridad, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Animated.View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192, opacity: claridad }}>
        {gemas.map((gema, i) => (
          <View key={i} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </View>
        ))}
      </Animated.View>
      <Pressable onPress={limpiar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Limpiar la tinta</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
La tinta se aclara, despacio, y las gemas vuelven a brillar. Ola le saca la lengua al Pulpo. El Pulpo, para sorpresa de todos, le saca la lengua también: es la primera vez que **juega** en lugar de revolver.

#### Imagen
- La orilla de noche; el Pulpo de las Gemas Locas, con tres brazos quietos, le saca la lengua a Ola, juguetón; manchas de tinta violeta en la arena.
- Ola (buzo naranja cerrado, gorro con pompón) le saca la lengua al Pulpo; Mareo (buzo verde cerrado) se limpia la manga manchada de tinta.
- Vex sostiene el espejo, que se aclara; Gheco con la cara manchada de violeta.

### Micro-misión S01-N04-P4 · El cuarto brazo: el récord con nombre

```meta
lugar: La Isla del Dragón, la orilla, de noche
personajes: Vex, Gheco, Anselmo, Mareo, Ola
carta: guardar un objeto | AsyncStorage.setItem('record', JSON.stringify({ nombre, puntos })) · al leer, JSON.parse(…) · el récord con el nombre de quien lo hizo
recompensa: xp 15, monedas 5
```

#### Escena
El Pulpo tiembla y el récord dice *150*… pero ¿de quién? —Mío —dice Mareo. —¡Mío! —dice Ola. —Mío —dice Anselmo, tranquilo. Nadie se acuerda.

#### Gheco sugiere
El récord tiene que guardar **quién** lo hizo. AsyncStorage guarda textos, así que un **objeto** se pasa a texto con **`JSON.stringify`** y se vuelve a armar con **`JSON.parse`** (como en R03):

```tsx
AsyncStorage.setItem('record', JSON.stringify({ nombre, puntos: nuevos }));
```

Y al leer, `JSON.parse(guardado)` da el objeto de vuelta, con su `nombre` y sus `puntos`.

#### Desafío
Guardá el récord con el nombre de quien lo hizo.

#### Pasos
1. Adentro del `if` de `juntar`, cambiá el `setItem` para que guarde `JSON.stringify({ nombre, puntos: nuevos })`.
2. Tocá **Ejecutar**: Ola escribe su nombre y junta dos veces (60). El récord guardado era de Mareo, con 30.

#### Almacenamiento
```
local record = {"nombre":"Mareo","puntos":30}
```

#### Eventos
```
esperar 100
escribir #nombre Ola
tocar "Juntar"
tocar "Juntar"
```

#### Estado
```
#record
guardado record
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Record = { nombre: string; puntos: number };

export default function Marcador() {
  const [nombre, setNombre] = useState('');
  const [puntos, setPuntos] = useState(0);
  const [record, setRecord] = useState<Record>({ nombre: 'nadie', puntos: 0 });

  useEffect(() => {
    AsyncStorage.getItem('record').then((guardado) => {
      if (guardado) setRecord(JSON.parse(guardado));
    });
  }, []);

  function juntar() {
    const nuevos = puntos + 30;
    setPuntos(nuevos);
    if (nuevos > record.puntos) {
      setRecord({ nombre, puntos: nuevos });
      AsyncStorage.setItem('record', String(nuevos)); // acá: guardá el objeto con JSON.stringify
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput nativeID="nombre" value={nombre} onChangeText={setNombre} placeholder="Tu nombre" style={{ borderWidth: 1, padding: 12 }} />
      <Text>Puntos: {puntos}</Text>
      <Text nativeID="record">Récord: {record.puntos}, de {record.nombre}</Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#record: Récord: 60, de Ola
guardado record: {"nombre":"Ola","puntos":60}
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Record = { nombre: string; puntos: number };

export default function Marcador() {
  const [nombre, setNombre] = useState('');
  const [puntos, setPuntos] = useState(0);
  const [record, setRecord] = useState<Record>({ nombre: 'nadie', puntos: 0 });

  useEffect(() => {
    AsyncStorage.getItem('record').then((guardado) => {
      if (guardado) setRecord(JSON.parse(guardado));
    });
  }, []);

  function juntar() {
    const nuevos = puntos + 30;
    setPuntos(nuevos);
    if (nuevos > record.puntos) {
      setRecord({ nombre, puntos: nuevos });
      AsyncStorage.setItem('record', JSON.stringify({ nombre, puntos: nuevos }));
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput nativeID="nombre" value={nombre} onChangeText={setNombre} placeholder="Tu nombre" style={{ borderWidth: 1, padding: 12 }} />
      <Text>Puntos: {puntos}</Text>
      <Text nativeID="record">Récord: {record.puntos}, de {record.nombre}</Text>
      <Pressable onPress={juntar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Récord: 60, de Ola.* Escrito y guardado. Ola se lo muestra a Mareo, que suspira. —Bueno. Es justo.

El cuarto brazo del Pulpo se enrosca, y el Pulpo **aplaude** con los cuatro que le quedan sueltos.

#### Imagen
- La orilla de noche; el Pulpo de las Gemas Locas aplaude con cuatro brazos, los otros cuatro enroscados y quietos.
- Ola (buzo naranja cerrado) muestra el espejo con «Récord: 60, de Ola»; Mareo (buzo verde cerrado) suspira; Anselmo (impermeable amarillo cerrado) les pone una mano en la cabeza a cada uno.
- Vex se ríe; Gheco escribe «Ola» en la arena con la cola.

### Micro-misión S01-N04-P5 · Los últimos brazos: la partida entera

```meta
lugar: La Isla del Dragón, la orilla, al amanecer
personajes: Vex, Gheco, Kira, el Pulpo de las Gemas Locas
carta: la partida entera | tocar → juntar → vibrar → guardar el récord → decirlo · todo junto, cada cosa en su lugar
recompensa: xp 50, oro 50, monedas 1
item: Gema del Pulpo
```

#### Escena
—Le falta lo último —dice Kira—: jugar **una partida entera**, como se debe. Si la juega bien, se queda tranquilo.

El Pulpo estira un brazo hacia el espejo, despacio, esperando.

#### Gheco sugiere
Al tocar una gema, `juntar` tiene que hacer **todo** lo que armaste en la Senda, en orden:

```tsx
function juntar(i: number) {
  const nuevas = [...gemas];
  nuevas[i] = '⚪';
  setGemas(nuevas);
  const nuevos = puntos + 10;
  setPuntos(nuevos);
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  if (nuevos > record) {
    setRecord(nuevos);
    AsyncStorage.setItem('record', String(nuevos));
    Speech.speak(`¡Nuevo récord: ${nuevos}!`, { language: 'es-AR' });
  }
}
```

#### Desafío
Completá `juntar` para que la partida tenga todo.

#### Pasos
1. Adentro de `juntar`, debajo del `setGemas`, sumá los puntos, el toque de éxito y el `if` del récord.
2. Tocá **Ejecutar**: el récord es 10, y el Pulpo toca dos gemas (20 puntos).

#### Almacenamiento
```
local record = 10
```

#### Eventos
```
esperar 100
tocar #gema-0
tocar #gema-4
```

#### Estado
```
#tablero
#puntos
vibró
guardado record
voz
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ORDEN = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const NOMBRES: Record<string, string> = { '🔴': 'Gema roja', '🔵': 'Gema azul', '🟢': 'Gema verde', '🟡': 'Gema amarilla', '⚪': 'Hueco' };

export default function Tablero() {
  const [gemas, setGemas] = useState(ORDEN);
  const [puntos, setPuntos] = useState(0);
  const [record, setRecord] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem('record').then((guardado) => setRecord(Number(guardado ?? 0)));
  }, []);

  function juntar(i: number) {
    const nuevas = [...gemas];
    nuevas[i] = '⚪';
    setGemas(nuevas);
    // acá: los puntos, el toque de éxito y el récord (guardarlo y decirlo)
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="puntos">Puntos: {puntos} · Récord: {record}</Text>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <Pressable key={i} nativeID={`gema-${i}`} onPress={() => juntar(i)} accessibilityRole="button" accessibilityLabel={`${NOMBRES[gema]}, casilla ${i + 1}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#tablero: ⚪🔵🔴🟢⚪🔵🟡🟢🔵
#puntos: Puntos: 20 · Récord: 20
vibró: aviso de éxito, aviso de éxito
guardado record: 20
voz: ¡Nuevo récord: 20!
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ORDEN = ['🔴', '🔵', '🔴', '🟢', '🔴', '🔵', '🟡', '🟢', '🔵'];
const NOMBRES: Record<string, string> = { '🔴': 'Gema roja', '🔵': 'Gema azul', '🟢': 'Gema verde', '🟡': 'Gema amarilla', '⚪': 'Hueco' };

export default function Tablero() {
  const [gemas, setGemas] = useState(ORDEN);
  const [puntos, setPuntos] = useState(0);
  const [record, setRecord] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem('record').then((guardado) => setRecord(Number(guardado ?? 0)));
  }, []);

  function juntar(i: number) {
    const nuevas = [...gemas];
    nuevas[i] = '⚪';
    setGemas(nuevas);
    const nuevos = puntos + 10;
    setPuntos(nuevos);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (nuevos > record) {
      setRecord(nuevos);
      AsyncStorage.setItem('record', String(nuevos));
      Speech.speak(`¡Nuevo récord: ${nuevos}!`, { language: 'es-AR' });
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="puntos">Puntos: {puntos} · Récord: {record}</Text>
      <View nativeID="tablero" style={{ flexDirection: 'row', flexWrap: 'wrap', width: 192 }}>
        {gemas.map((gema, i) => (
          <Pressable key={i} nativeID={`gema-${i}`} onPress={() => juntar(i)} accessibilityRole="button" accessibilityLabel={`${NOMBRES[gema]}, casilla ${i + 1}`} style={{ width: 64, height: 64, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 32 }}>{gema}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
```

#### Al superarla
El Pulpo toca una gema: *tirín*, diez puntos. Toca otra: *tirín*, veinte, y el espejo dice *¡Nuevo récord: 20!* El Pulpo se queda quieto un segundo… y se pone a **bailar**, con los ocho brazos, en la orilla, mientras sale el sol.

Kira, desde el espejo, aplaude. —Se queda acá —dice—. En Arcadia nunca jugó tan contento. Y Vex: la próxima vez que bajes, *Junta las Gemas* va a estar en todos los gabinetes. Con tu versión **de bolsillo**.

#### Imagen
- La orilla de la Isla del Dragón al amanecer, con el cielo rosado; el Pulpo de las Gemas Locas baila feliz con sus ocho brazos, cada gema de la punta brillando.
- Mareo y Ola (buzos verde y naranja cerrados, gorros con pompón) bailan con él; Anselmo (impermeable amarillo cerrado) aplaude apoyado en el bastón.
- Vex (androide de vitral, capa de hilos de luz, el espejo encajado en el pecho) sostiene en alto el espejo de bolsillo con el tablero de gemas; Kira, en el espejo, aplaude; Gheco baila arriba de una roca.
