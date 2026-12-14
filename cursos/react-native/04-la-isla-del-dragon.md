# RAMA R04 · La Isla del Dragón: lo que solo hace un celular

```meta
tipo: tronco
posicion: 4
```

## R04-N01 · Escamas que se mueven: Animated

```meta
tipo: tema
padre: R03-N06
precio: 10
criatura: goblin
temas: rn.nativo
usa: react.native, react.estado, react.efectos
```

### Crónica

Pasando los Puentes de Niebla, el mar se pone verde y aparece la última isla: una montaña negra con la punta cubierta de nubes. En la playa hay escamas tiradas, grandes como platos, y cada una es **un espejo**. Mareo y Ola, los mellizos de la Isla de los Telares, llegaron antes en su bote y juntan escamas en una red.

—Miren —dice Ola, y levanta una—. Esta muestra un pez. Pero el pez está **quieto**: es una foto.

—Allá arriba vive el dueño —dice Mareo, y señala la montaña. Entre las nubes se ve algo enorme, de escamas que brillan todas distintas, que se mueve **a tirones**, como una película que se traba.

Reacta baja por su hilo y se para en el borde del espejo de Vex. —El **Dragón del Archipiélago** —dice—. Cuida algo tuyo. Pero para llegar a él, tu espejo tiene que aprender lo que solo hace un celular: **moverse suave**, sentir el dedo, vibrar, hablar. Empecemos por moverse.

### Objetivos

- Entender qué es una **animación**: muchos dibujos seguidos, cada uno un poquito distinto.
- Mover algo con **`Animated`**: un valor que cambia solo con el tiempo (`Animated.Value` y `Animated.timing`).
- Hacer aparecer, mover y agrandar una pieza (`opacity`, `translateX`, `scale`).
- Encadenar animaciones (`Animated.sequence`), hacerlas rebotar (`Animated.spring`) y repetirlas (`Animated.loop`).

### Antes de empezar

- Los Puentes de Niebla (R03).
- `useRef` (React, R04): guarda algo que **no** se pierde cuando el componente se vuelve a dibujar.

### Explicación

#### Muchos dibujos seguidos
Una **animación** es lo mismo que un dibujo animado: muchas imágenes por segundo, cada una apenas distinta de la anterior. Si una escama va de transparente a visible en medio segundo, el celular la dibuja unas 30 veces, cada vez un poco más visible, y el ojo ve que **aparece despacio**.

Con un estado (`useState`) también se podría, pero habría que cambiarlo 30 veces y React redibujaría todo 30 veces. React Native trae algo hecho para eso: **`Animated`**.

#### Un valor que se mueve solo
`Animated` trabaja con **valores animados**: números que cambian solos con el tiempo. Se crean una vez y se guardan con `useRef` (así no se pierden al redibujar):

```tsx
import { useRef } from 'react';
import { Animated } from 'react-native';

const brillo = useRef(new Animated.Value(0)).current;
```

`new Animated.Value(0)` es un valor animado que **empieza en 0**. `.current` es lo que guardó `useRef`.

#### Animated.View: la pieza que se mueve
Un `View` común no sabe leer valores animados. Para eso está **`Animated.View`** (y `Animated.Text`, `Animated.Image`): son iguales, pero aceptan un valor animado en el estilo.

```tsx
<Animated.View style={{ width: 80, height: 80, opacity: brillo }} />
```

**`opacity`** es cuánto se ve: 0 es invisible, 1 se ve entero, 0.5 a medias.

#### Animated.timing: de acá hasta allá, en tanto tiempo
Para que el valor cambie, se le arma una **animación** y se la arranca con **`.start()`**:

```tsx
Animated.timing(brillo, { toValue: 1, duration: 500, useNativeDriver: true }).start();
```

- `toValue`: hasta dónde llega (1, visible).
- `duration`: cuánto tarda, en **milisegundos** (500 ms es medio segundo).
- `useNativeDriver: true`: que la mueva el celular por su cuenta, sin esperar a JavaScript. Va casi siempre (salvo en algunos casos que se ven en el nodo que sigue).

#### Moverse y agrandarse: transform
Para **mover** o **agrandar** se usa `transform`, una lista de cambios:

```tsx
<Animated.View style={{ transform: [{ translateX: x }, { scale: tamaño }] }} />
```

- `translateX`: cuánto se corre a la derecha (en puntos; negativo, a la izquierda). `translateY`, para abajo.
- `scale`: el tamaño (1 normal, 2 el doble, 0.5 la mitad).

#### Cuando termina, encadenar y repetir
- `.start(() => …)`: lo de adentro pasa **cuando la animación termina**.
- `Animated.sequence([a, b])`: primero `a` y después `b`.
- `Animated.spring(valor, { toValue: 1.5, useNativeDriver: true })`: llega **rebotando**, como un resorte (*spring* quiere decir «resorte»); no lleva `duration`.
- `Animated.loop(animación, { iterations: 3 })`: la repite (*loop* es «vuelta»; `iterations`, cuántas veces; sin `iterations`, para siempre).

#### Para comprobar: nativeID y el estilo
En las micro-misiones, la pieza animada lleva `nativeID="escama"` (un nombre para encontrarla) y el Estado mira su estilo al final, por ejemplo `estilo #escama { opacity }`. El movimiento sale como `matrix(1, 0, 0, 1, 120, 0)`: los dos últimos números son cuánto se corrió a la derecha y para abajo; los dos primeros con 1.5 quieren decir que está agrandada 1.5 veces.

### Código de ejemplo

```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Playa() {
  const brillo = useRef(new Animated.Value(0)).current;
  const x = useRef(new Animated.Value(0)).current;

  function despertar() {
    Animated.sequence([
      Animated.timing(brillo, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }),
    ]).start(() => console.log('La escama llegó'));
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', opacity: brillo, transform: [{ translateX: x }] }} />
      <Pressable onPress={despertar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Despertar la escama</Text>
      </Pressable>
    </View>
  );
}
```

### ¿Para qué sirve?

Las animaciones cortas dicen **qué pasó** sin palabras: un botón que se achica al tocarlo, una tarjeta que se va de costado al borrarla, un corazón que late al darle «me gusta». Una app sin animaciones se siente trabada, como el Dragón.

### Errores habituales

**Goblin: el valor nuevo en cada dibujo.** `const x = new Animated.Value(0)` sin `useRef` crea un valor nuevo cada vez que React redibuja, y la animación vuelve a empezar de cero. Va con `useRef(…).current`.

**Un `View` común.** `<View style={{ opacity: brillo }}>` no se anima: tiene que ser `<Animated.View>`.

**Olvidarse de `.start()`.** `Animated.timing(…)` solo **arma** la animación; si no se arranca, no pasa nada.

**`useNativeDriver` con `width` o `height`.** El celular por su cuenta solo sabe animar `opacity` y `transform`. Para el tamaño de verdad, `useNativeDriver: false` (o, mejor, `scale`).

### Referencias

- [Animaciones en React Native](https://reactnative.dev/docs/animations) (en inglés).
- [Animated](https://reactnative.dev/docs/animated) (en inglés).

### Micro-misión R04-N01-P1 · La escama que aparece

```meta
lugar: La Isla del Dragón, la playa de las escamas
personajes: Vex, Gheco, Ola
carta: Animated.timing | Animated.timing(valor, { toValue: 1, duration: 500, useNativeDriver: true }).start() · lleva un valor animado hasta otro número, en ese tiempo
recompensa: xp 10, oro 10
```

#### Escena
Ola pone una escama en el espejo de Vex. Está invisible: `opacity` en 0. —Que aparezca despacio —pide—, como el sol cuando sale.

#### Gheco sugiere
El valor `brillo` ya está creado con `new Animated.Value(0)` (`new` crea uno **nuevo**, que empieza en 0) y la escama ya lo usa en su `opacity`. Falta **moverlo** hasta 1 cuando se toca el botón. Adentro de `despertar`:

```tsx
Animated.timing(brillo, { toValue: 1, duration: 500, useNativeDriver: true }).start();
```

`toValue: 1` es «hasta que se vea entera» y `duration: 500`, en medio segundo. Sin el `.start()` del final, la animación queda armada pero no arranca.

#### Desafío
Hacé que la escama aparezca en medio segundo al tocar **Despertar**.

#### Pasos
1. Adentro de `despertar`, en lugar del comentario, escribí el `Animated.timing` de arriba.
2. No te olvides del `.start()`.
3. Tocá **Ejecutar**: el dedo toca el botón y se espera un poco más de medio segundo.

#### Eventos
```
tocar "Despertar"
esperar 600
```

#### Estado
```
estilo #escama { opacity }
```

#### Código inicial
```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Playa() {
  const brillo = useRef(new Animated.Value(0)).current;

  function despertar() {
    // acá: llevá brillo hasta 1 en 500 ms
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', opacity: brillo }} />
      <Pressable onPress={despertar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Despertar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #escama { opacity }: 1
```

#### Solución
```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Playa() {
  const brillo = useRef(new Animated.Value(0)).current;

  function despertar() {
    Animated.timing(brillo, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', opacity: brillo }} />
      <Pressable onPress={despertar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Despertar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
La escama se enciende de a poco, celeste, y en el espejo aparece el pez: ahora **nada**. —¡Se movió! —grita Ola, y casi se le cae la red.

#### Imagen
- La Isla del Dragón: una playa de arena oscura con escamas-espejo grandes como platos tiradas por todos lados; al fondo, una montaña negra con la punta entre nubes y, entre las nubes, el brillo de algo enorme.
- Ola (chica de 10 años, buzo de lana cerrado naranja, gorro con pompón, una red al hombro) sostiene una escama que se enciende celeste.
- Vex (androide de vitral con las líneas de neón encendidas, capa larga de neón, hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) mira su espejo; Gheco pegado al vidrio.

### Micro-misión R04-N01-P2 · Correrse de lugar

```meta
lugar: La Isla del Dragón, la playa de las escamas
personajes: Vex, Gheco, Mareo
carta: translateX | style={{ transform: [{ translateX: x }] }} · corre la pieza a la derecha (negativo, a la izquierda) · translateY, para abajo
recompensa: xp 10, oro 10
```

#### Escena
Mareo pone la escama al borde de la red. —Tiene que **nadar** hasta el otro lado —dice—. Ciento veinte pasos a la derecha.

#### Gheco sugiere
Para **correr** una pieza se usa `transform` con **`translateX`**: cuántos puntos se corre a la derecha. El valor `x` ya está creado (empieza en 0) y la escama ya lo usa:

```tsx
style={{ transform: [{ translateX: x }] }}
```

Falta la animación, igual que la anterior pero con `x` y hasta **120**:

```tsx
Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }).start();
```

#### Desafío
Al tocar **Nadar**, llevá la escama 120 puntos a la derecha en 400 ms.

#### Pasos
1. Adentro de `nadar`, escribí el `Animated.timing` de `x` hasta 120, con `duration: 400`.
2. Tocá **Ejecutar**. En el Estado, `matrix(1, 0, 0, 1, 120, 0)` quiere decir «corrida 120 a la derecha y 0 para abajo».

#### Eventos
```
tocar "Nadar"
esperar 500
```

#### Estado
```
estilo #escama { transform }
```

#### Código inicial
```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Red() {
  const x = useRef(new Animated.Value(0)).current;

  function nadar() {
    // acá: llevá x hasta 120 en 400 ms
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: [{ translateX: x }] }} />
      <Pressable onPress={nadar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Nadar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #escama { transform }: matrix(1, 0, 0, 1, 120, 0)
```

#### Solución
```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Red() {
  const x = useRef(new Animated.Value(0)).current;

  function nadar() {
    Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }).start();
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: [{ translateX: x }] }} />
      <Pressable onPress={nadar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Nadar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
La escama se desliza por el espejo, suave, hasta el otro borde. Mareo aplaude. —Ni un tirón. El Dragón debería aprender de vos.

#### Imagen
- La playa de las escamas, con la red de los mellizos tendida sobre la arena y escamas-espejo adentro.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón) señala el otro borde de la red.
- Vex sostiene su espejo, donde una escama celeste cruza de un lado al otro; Gheco sigue la escama con la mirada.

### Micro-misión R04-N01-P3 · Avisar cuando llega

```meta
lugar: La Isla del Dragón, la playa de las escamas
personajes: Vex, Gheco, Ola
carta: .start(() => …) | lo de adentro pasa cuando la animación termina · sirve para avisar, o para arrancar otra cosa · Date.now(): la hora en milisegundos
recompensa: xp 10, oro 10
```

#### Escena
Ola puso un cartel que anota **a cuántos milisegundos** llegó la escama. Dice *¡Llegó a los 0 ms!*, pero la escama todavía está en el medio. —Así no vale: dice que llegó apenas salió.

#### Gheco sugiere
`.start()` puede recibir una **función** que se ejecuta **cuando la animación termina**:

```tsx
Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }).start(() => setCartel(`¡Llegó a los ${Date.now() - salida} ms!`));
```

Ahora el cartel se cambia en `nadar` apenas se toca, y por eso dice 0 ms. `Date.now()` es la hora en milisegundos: `Date.now() - salida` es cuánto pasó desde que salió. Movelo **adentro** del `.start(…)`, y va a decir cuánto tardó de verdad.

#### Desafío
Hacé que el cartel se escriba recién cuando la escama termina de nadar (va a decir unos 400 ms).

#### Pasos
1. Borrá el renglón del `setCartel` que está suelto adentro de `nadar` (copialo antes).
2. Cambiá `.start()` por `.start(() => setCartel(…))`, con ese mismo `setCartel` adentro.
3. Tocá **Ejecutar**: el dedo toca **Nadar** y se espera a que llegue.

#### Eventos
```
tocar "Nadar"
esperar 600
```

#### Estado
```
#cartel
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Red() {
  const x = useRef(new Animated.Value(0)).current;
  const [cartel, setCartel] = useState('Nadando…');

  function nadar() {
    const salida = Date.now();
    Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }).start();
    setCartel(`¡Llegó a los ${Date.now() - salida} ms!`);
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: [{ translateX: x }] }} />
      <Text nativeID="cartel">{cartel}</Text>
      <Pressable onPress={nadar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Nadar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#cartel: ¡Llegó a los 400 ms!
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Red() {
  const x = useRef(new Animated.Value(0)).current;
  const [cartel, setCartel] = useState('Nadando…');

  function nadar() {
    const salida = Date.now();
    Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }).start(() => setCartel(`¡Llegó a los ${Date.now() - salida} ms!`));
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: [{ translateX: x }] }} />
      <Text nativeID="cartel">{cartel}</Text>
      <Pressable onPress={nadar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Nadar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
Ahora el cartel espera, y cuando la escama toca el borde dice cuánto tardó de verdad. —Ahora sí —dice Ola—. Primero se llega, después se avisa.

#### Imagen
- La playa de las escamas; un cartelito de madera clavado en la arena, al lado de la red.
- Ola (buzo naranja cerrado, gorro con pompón) escribe un número en el cartel con un dedo lleno de arena.
- Vex mira la escama del espejo que termina de cruzar; Gheco levanta el pulgar.

### Micro-misión R04-N01-P4 · Primero aparecer, después nadar

```meta
lugar: La Isla del Dragón, la playa de las escamas
personajes: Vex, Gheco, Mareo, Ola
carta: Animated.sequence | Animated.sequence([a, b]).start() · primero a, cuando termina b · Animated.parallel([a, b]), las dos juntas
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Los mellizos discuten. —Primero tiene que aparecer —dice Ola. —¡No, primero nadar! —dice Mareo. Ahora hace las dos cosas a la vez y no se entiende nada.

#### Gheco sugiere
Ola tiene razón: primero aparecer, **después** nadar. Para eso está **`Animated.sequence`** (*sequence* es «secuencia», una cosa detrás de otra): recibe una **lista** de animaciones **sin** arrancar, y se arranca toda junta con un solo `.start()`:

```tsx
Animated.sequence([
  Animated.timing(brillo, { toValue: 1, duration: 300, useNativeDriver: true }),
  Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }),
]).start();
```

Si algún día querés que vayan **juntas**, es `Animated.parallel([…])` (*parallel*, «al mismo tiempo»).

#### Desafío
Encadená las dos animaciones: primero aparece (300 ms) y después nada hasta 120 (400 ms).

#### Pasos
1. Sacales el `.start()` a las dos animaciones de `despertar`.
2. Ponelas, separadas por una coma, adentro de `Animated.sequence([ … ])`.
3. Arrancá la secuencia con `.start()` al final.
4. Tocá **Ejecutar**: a los 300 ms la escama ya se ve entera, pero todavía no se movió.

#### Eventos
```
tocar "Despertar"
esperar 300
```

#### Estado
```
estilo #escama { opacity }
estilo #escama { transform }
```

#### Código inicial
```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Playa() {
  const brillo = useRef(new Animated.Value(0)).current;
  const x = useRef(new Animated.Value(0)).current;

  function despertar() {
    Animated.timing(brillo, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }).start();
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', opacity: brillo, transform: [{ translateX: x }] }} />
      <Pressable onPress={despertar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Despertar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #escama { opacity }: 1
estilo #escama { transform }: matrix(1, 0, 0, 1, 0, 0)
```

#### Solución
```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Playa() {
  const brillo = useRef(new Animated.Value(0)).current;
  const x = useRef(new Animated.Value(0)).current;

  function despertar() {
    Animated.sequence([
      Animated.timing(brillo, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }),
    ]).start();
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', opacity: brillo, transform: [{ translateX: x }] }} />
      <Pressable onPress={despertar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Despertar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
La escama se enciende, se queda un instante quieta, y recién después sale nadando. Los mellizos se miran. —Bueno —dice Mareo—. Tenías razón.

#### Imagen
- La playa de las escamas al atardecer, con la montaña del Dragón detrás.
- Mareo (buzo verde cerrado) y Ola (buzo naranja cerrado), con sus gorros con pompón, cruzados de brazos uno frente al otro, a punto de reírse.
- Vex muestra el espejo a los dos: la escama primero brilla y después nada; Gheco entre los mellizos, como árbitro.

### Micro-misión R04-N01-P5 · Un saltito de resorte

```meta
lugar: La Isla del Dragón, la playa de las escamas
personajes: Vex, Gheco, Reacta
carta: Animated.spring | Animated.spring(valor, { toValue: 1.5, useNativeDriver: true }) · llega rebotando, como un resorte · no lleva duration
recompensa: xp 10, oro 10
```

#### Escena
Reacta toca la escama con una pata. —Cuando algo se toca —dice—, tiene que **contestar**. Un saltito: crecer un poco y quedarse ahí, como si respirara.

#### Gheco sugiere
**`Animated.spring`** mueve el valor como un **resorte**: se pasa un poquito, vuelve, y se queda en `toValue`. Queda más vivo que `timing`, y no lleva `duration` (el resorte tarda lo que tarda).

El tamaño se cambia con **`scale`** en el `transform` (1 es el tamaño normal, 1.5 es una vez y media). El valor `tamaño` ya está, y la escama ya lo usa:

```tsx
Animated.spring(tamaño, { toValue: 1.5, useNativeDriver: true }).start();
```

#### Desafío
Al tocar **Tocar la escama**, que crezca con un resorte hasta 1.5.

#### Pasos
1. Adentro de `saltar`, escribí el `Animated.spring` de `tamaño` hasta 1.5.
2. Tocá **Ejecutar**: se espera un segundo y medio, hasta que el resorte se queda quieto. En el Estado, `matrix(1.5, 0, 0, 1.5, 0, 0)` quiere decir «una vez y media de ancho y de alto».

#### Eventos
```
tocar "Tocar la escama"
esperar 1500
```

#### Estado
```
estilo #escama { transform }
```

#### Código inicial
```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Escama() {
  const tamaño = useRef(new Animated.Value(1)).current;

  function saltar() {
    // acá: un resorte hasta 1.5
  }

  return (
    <View style={{ padding: 40, gap: 40, alignItems: 'center' }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: [{ scale: tamaño }] }} />
      <Pressable onPress={saltar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Tocar la escama</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #escama { transform }: matrix(1.5, 0, 0, 1.5, 0, 0)
```

#### Solución
```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Escama() {
  const tamaño = useRef(new Animated.Value(1)).current;

  function saltar() {
    Animated.spring(tamaño, { toValue: 1.5, useNativeDriver: true }).start();
  }

  return (
    <View style={{ padding: 40, gap: 40, alignItems: 'center' }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: [{ scale: tamaño }] }} />
      <Pressable onPress={saltar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Tocar la escama</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
La escama crece, se pasa un poquito, vuelve y se queda grande, como si hubiera tomado aire. Reacta asiente con todas las patas. —Eso es contestar.

#### Imagen
- La orilla de la playa, con olas chicas que traen más escamas.
- Reacta (araña de cristal celeste, ocho patas como agujas de tejer) apoya una pata sobre una escama-espejo que crece con un brillo.
- Vex observa con su espejo en la mano; Gheco salta al mismo tiempo que la escama.

### Micro-misión R04-N01-P6 · El latido

```meta
lugar: La Isla del Dragón, la playa de las escamas
personajes: Vex, Gheco, Reacta
carta: Animated.loop | Animated.loop(animación, { iterations: 3 }).start() · la repite esas veces · sin iterations, para siempre
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
Desde la montaña llega un ruido grave: *bum… bum…*. —Es el corazón del Dragón —dice Reacta—. Tu espejo puede latir igual. Crecer, achicarse, y otra vez.

#### Gheco sugiere
Un **latido** es una secuencia que se repite: crecer hasta 1.2 y volver a 1. Para repetir está **`Animated.loop`** (*loop* es «vuelta»): recibe una animación y la repite. Con `{ iterations: 3 }` la repite **3 veces** y termina (sin `iterations`, sigue para siempre):

```tsx
Animated.loop(
  Animated.sequence([
    Animated.timing(tamaño, { toValue: 1.2, duration: 200, useNativeDriver: true }),
    Animated.timing(tamaño, { toValue: 1, duration: 200, useNativeDriver: true }),
  ]),
  { iterations: 3 },
).start(() => setLatidos('Latió 3 veces'));
```

La secuencia ya está armada en `latido`. Falta envolverla en el `loop` y arrancarla.

#### Desafío
Hacé latir la escama 3 veces y, al terminar, que el cartel diga **Latió 3 veces**.

#### Pasos
1. Adentro de `latir`, escribí `Animated.loop(latido, { iterations: 3 })`.
2. Arrancalo con `.start(() => setLatidos('Latió 3 veces'))`.
3. Tocá **Ejecutar**: tres latidos son 1200 ms; se espera un poco más.

#### Eventos
```
tocar "Latir"
esperar 1400
```

#### Estado
```
#latidos
estilo #escama { transform }
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Corazon() {
  const tamaño = useRef(new Animated.Value(1)).current;
  const [latidos, setLatidos] = useState('Quieto');

  function latir() {
    const latido = Animated.sequence([
      Animated.timing(tamaño, { toValue: 1.2, duration: 200, useNativeDriver: true }),
      Animated.timing(tamaño, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]);
    // acá: repetí el latido 3 veces y avisá al terminar
  }

  return (
    <View style={{ padding: 40, gap: 40, alignItems: 'center' }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#f472b6', transform: [{ scale: tamaño }] }} />
      <Text nativeID="latidos">{latidos}</Text>
      <Pressable onPress={latir} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Latir</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#latidos: Latió 3 veces
estilo #escama { transform }: matrix(1, 0, 0, 1, 0, 0)
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Corazon() {
  const tamaño = useRef(new Animated.Value(1)).current;
  const [latidos, setLatidos] = useState('Quieto');

  function latir() {
    const latido = Animated.sequence([
      Animated.timing(tamaño, { toValue: 1.2, duration: 200, useNativeDriver: true }),
      Animated.timing(tamaño, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]);
    Animated.loop(latido, { iterations: 3 }).start(() => setLatidos('Latió 3 veces'));
  }

  return (
    <View style={{ padding: 40, gap: 40, alignItems: 'center' }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#f472b6', transform: [{ scale: tamaño }] }} />
      <Text nativeID="latidos">{latidos}</Text>
      <Pressable onPress={latir} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Latir</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Bum, bum, bum.* La escama late tres veces, al mismo ritmo que la montaña, y se queda quieta. Allá arriba, una sola escama del Dragón deja de temblar y brilla tranquila. —Una —cuenta Reacta—. Faltan miles.

#### Imagen
- La playa de las escamas de noche; en la montaña, entre las nubes, el contorno enorme del Dragón del Archipiélago (un dragón de escamas de espejo, cada escama mostrando algo distinto) con una sola escama brillando tranquila.
- Reacta (araña de cristal celeste) cuelga de un hilo frente al espejo de Vex, donde late un círculo rosado.
- Vex (capa larga de neón, hueco oscuro en el pecho) mira hacia la montaña; Gheco con una mano en el pecho, siguiendo el latido.

## R04-N02 · Arrastrar con el dedo: PanResponder

```meta
tipo: tema
padre: R04-N01
precio: 10
criatura: goblin
temas: rn.nativo
usa: react.native, react.estado
```

### Crónica

Subiendo por la ladera, el camino está cortado: escamas sueltas tapan una puerta de piedra con una cerradura rara, un **hueco con forma de escama**. Ola trata de empujar una escama con el dedo, pero en su espejo la escama no la sigue: se queda quieta, o salta de golpe al final.

—En un celular las cosas se **arrastran** —dice Reacta—. El dedo apoya, se mueve y suelta, y la pieza tiene que ir pegada al dedo todo el tiempo. Para eso hay que escuchar el dedo.

### Objetivos

- Escuchar el dedo con **`PanResponder`**: cuándo apoya, cuánto se movió y cuándo suelta.
- Hacer que una pieza siga al dedo (`Animated.ValueXY` y `Animated.event`).
- Decidir qué pasa al soltar: volver al lugar con un resorte o quedarse donde la dejaron.
- Reconocer un **deslizamiento** de costado (*swipe*) para pasar a la siguiente.

### Antes de empezar

- Escamas que se mueven: Animated (R04-N01).

### Explicación

#### Un gesto: apoyar, mover, soltar
Arrastrar es un **gesto** (un movimiento del dedo) en tres partes: el dedo **apoya**, se **mueve** y **suelta**. React Native trae **`PanResponder`**, que escucha esas tres partes (*pan* es arrastrar por la pantalla; *responder*, «el que contesta»).

```tsx
const dedo = useRef(PanResponder.create({
  onStartShouldSetPanResponder: () => true,
  onPanResponderMove: (evento, gesto) => { … },
  onPanResponderRelease: (evento, gesto) => { … },
})).current;
```

- `onStartShouldSetPanResponder: () => true`: «sí, este gesto es mío» (si no, no escucha nada).
- `onPanResponderMove`: pasa **muchas veces** mientras el dedo se mueve.
- `onPanResponderRelease`: pasa **una vez**, cuando el dedo suelta (*release*).

Cada una recibe el **`gesto`**, con `gesto.dx` y `gesto.dy`: cuántos puntos se movió el dedo **desde que apoyó**, a la derecha y para abajo.

Para que una pieza escuche, se le ponen las **manijas** del `PanResponder` con `{...dedo.panHandlers}` (los tres puntos *esparcen* todas sus propiedades en la pieza, como en React):

```tsx
<Animated.View {...dedo.panHandlers} style={…} />
```

#### Seguir al dedo
Para mover la pieza en dos direcciones hay un valor doble, **`Animated.ValueXY`**, con `.x` y `.y`. Y para copiar `gesto.dx` y `gesto.dy` en ese valor está **`Animated.event`**:

```tsx
const lugar = useRef(new Animated.ValueXY()).current;
onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }),
```

La lista dice «del primer dato (el evento), nada; del segundo (el gesto), `dx` va a `lugar.x` y `dy` a `lugar.y`». Acá `useNativeDriver` va en **`false`**: el dedo lo lee JavaScript, así que el celular no puede moverlo solo.

En el estilo, `lugar.getTranslateTransform()` arma el `transform` con `translateX` y `translateY`.

#### Al soltar
En `onPanResponderRelease` se decide: con `Animated.spring(lugar, { toValue: { x: 0, y: 0 }, useNativeDriver: false })` vuelve a su lugar, o con un `if` sobre `gesto.dx` se ve si llegó lejos.

#### Para comprobar: arrastrar
El evento `arrastrar #escama 120 -40` apoya el dedo en el medio de la escama, lo lleva 120 puntos a la derecha y 40 para arriba, y lo suelta.

### Código de ejemplo

```tsx
import { useRef } from 'react';
import { View, Animated, PanResponder } from 'react-native';

export default function Puerta() {
  const lugar = useRef(new Animated.ValueXY()).current;
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }),
    onPanResponderRelease: () => {
      Animated.spring(lugar, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
    },
  })).current;

  return (
    <View style={{ padding: 40 }}>
      <Animated.View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: lugar.getTranslateTransform() }} />
    </View>
  );
}
```

### ¿Para qué sirve?

Arrastrar está en todos lados: ordenar una lista, deslizar una tarjeta para borrarla, mover una ficha en un juego, cerrar una ventana tirándola para abajo. Es lo que hace que una app se sienta **de celular** y no de compu.

### Errores habituales

**Goblin: sin `onStartShouldSetPanResponder`.** Si no dice `() => true`, la pieza no toma el gesto y nada de lo demás pasa.

**Olvidarse de `{...dedo.panHandlers}`.** El `PanResponder` está creado, pero ninguna pieza lo escucha.

**`useNativeDriver: true` con `Animated.event` del dedo.** Lo que viene del dedo lo maneja JavaScript: va con `false`.

**Crear el `PanResponder` sin `useRef`.** Se crea uno nuevo en cada dibujo y el gesto se corta en el medio.

### Referencias

- [PanResponder](https://reactnative.dev/docs/panresponder) (en inglés).
- [Gestos en React Native](https://reactnative.dev/docs/gesture-responder-system) (en inglés).

### Micro-misión R04-N02-P1 · Sentir el dedo

```meta
lugar: La Isla del Dragón, la puerta de piedra
personajes: Vex, Gheco, Ola
carta: PanResponder | PanResponder.create({ onStartShouldSetPanResponder: () => true, onPanResponderRelease: (e, gesto) => … }) · escucha el dedo · gesto.dx y gesto.dy: cuánto se movió
recompensa: xp 10, oro 10
```

#### Escena
Antes de mover nada, Ola quiere saber **cuánto** movió el dedo. —Si no sé cuánto empujé, no sé si llegué.

#### Gheco sugiere
El `PanResponder` ya está creado y la escama ya tiene sus manijas (`{...dedo.panHandlers}`). Falta decir qué pasa **al soltar**: mostrar cuánto se movió el dedo. Se agrega `onPanResponderRelease`, que recibe el `gesto`:

```tsx
onPanResponderRelease: (evento, gesto) => {
  setMovida(`Te moviste ${gesto.dx} a la derecha`);
},
```

`gesto.dx` es cuántos puntos se movió el dedo a la derecha desde que apoyó.

#### Desafío
Al soltar, que el cartel diga **Te moviste 100 a la derecha** (con el número que corresponda).

#### Pasos
1. Adentro de `PanResponder.create({ … })`, debajo de `onStartShouldSetPanResponder`, agregá `onPanResponderRelease`.
2. Que llame a `setMovida` con el texto y `gesto.dx`.
3. Tocá **Ejecutar**: el dedo arrastra la escama 100 puntos a la derecha.

#### Eventos
```
arrastrar #escama 100 0
```

#### Estado
```
#movida
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

export default function Puerta() {
  const [movida, setMovida] = useState('Apoyá el dedo en la escama');
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    // acá: al soltar, mostrá gesto.dx
  })).current;

  return (
    <View style={{ padding: 40, gap: 24 }}>
      <View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee' }} />
      <Text nativeID="movida">{movida}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#movida: Te moviste 100 a la derecha
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

export default function Puerta() {
  const [movida, setMovida] = useState('Apoyá el dedo en la escama');
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      setMovida(`Te moviste ${gesto.dx} a la derecha`);
    },
  })).current;

  return (
    <View style={{ padding: 40, gap: 24 }}>
      <View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee' }} />
      <Text nativeID="movida">{movida}</Text>
    </View>
  );
}
```

#### Al superarla
*Te moviste 100 a la derecha.* Ola mira su dedo, después el espejo. —Ahora el espejo me **siente** —dice—. Pero la escama sigue quieta.

#### Imagen
- La ladera de la montaña del Dragón: una puerta de piedra con un hueco en forma de escama, rodeada de escamas-espejo sueltas.
- Ola (chica de 10 años, buzo de lana cerrado naranja, gorro con pompón) apoya un dedo sobre el espejo de Vex, concentrada.
- Vex sostiene el espejo, donde aparece un cartel con un número; Gheco mide la distancia con las patas.

### Micro-misión R04-N02-P2 · Pegada al dedo

```meta
lugar: La Isla del Dragón, la puerta de piedra
personajes: Vex, Gheco, Ola
carta: Animated.event | onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }) · copia el movimiento del dedo en un valor animado
recompensa: xp 10, oro 10
```

#### Escena
—Ahora que la escama **venga** conmigo —pide Ola—, pegada al dedo, todo el camino.

#### Gheco sugiere
Para mover en dos direcciones está **`Animated.ValueXY`** (ya creado: `lugar`). Mientras el dedo se mueve, `onPanResponderMove` tiene que copiar `dx` y `dy` en `lugar`. Eso lo hace **`Animated.event`**:

```tsx
onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }),
```

El `null` es «del evento, nada»; lo segundo, «del gesto, `dx` a `lugar.x` y `dy` a `lugar.y`». Va con `useNativeDriver: false` porque el dedo lo lee JavaScript.

La escama ya es un `Animated.View` con `transform: lugar.getTranslateTransform()`, que arma el `translateX` y el `translateY`.

#### Desafío
Hacé que la escama siga al dedo.

#### Pasos
1. En `PanResponder.create`, en lugar del comentario, escribí el `onPanResponderMove` de arriba.
2. Tocá **Ejecutar**: el dedo arrastra la escama 120 a la derecha y 40 para arriba.

#### Eventos
```
arrastrar #escama 120 -40
```

#### Estado
```
estilo #escama { transform }
```

#### Código inicial
```tsx
import { useRef } from 'react';
import { View, Animated, PanResponder } from 'react-native';

export default function Puerta() {
  const lugar = useRef(new Animated.ValueXY()).current;
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    // acá: que lugar siga al dedo
  })).current;

  return (
    <View style={{ padding: 40, paddingTop: 120 }}>
      <Animated.View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: lugar.getTranslateTransform() }} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #escama { transform }: matrix(1, 0, 0, 1, 120, -40)
```

#### Solución
```tsx
import { useRef } from 'react';
import { View, Animated, PanResponder } from 'react-native';

export default function Puerta() {
  const lugar = useRef(new Animated.ValueXY()).current;
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }),
  })).current;

  return (
    <View style={{ padding: 40, paddingTop: 120 }}>
      <Animated.View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: lugar.getTranslateTransform() }} />
    </View>
  );
}
```

#### Al superarla
La escama va pegada a la yema del dedo de Ola, para donde ella la lleve. —¡Ahora sí! —dice, y la pasea por todo el espejo.

#### Imagen
- La puerta de piedra en la ladera; el hueco con forma de escama brilla apenas.
- Ola (buzo naranja cerrado) arrastra con el dedo una escama celeste por el espejo de Vex, con la lengua afuera de la concentración.
- Vex sostiene el espejo con las dos manos; Gheco corre al lado de la escama.

### Micro-misión R04-N02-P3 · Volver a casa

```meta
lugar: La Isla del Dragón, la puerta de piedra
personajes: Vex, Gheco, Mareo
carta: volver al soltar | onPanResponderRelease: () => Animated.spring(lugar, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start() · la pieza vuelve rebotando
recompensa: xp 10, oro 10
```

#### Escena
Mareo arrastra la escama, la suelta en cualquier lado y ahí se queda, tirada. —Así se pierden —se queja—. Si no la llevo al hueco, que **vuelva** sola.

#### Gheco sugiere
Al soltar (`onPanResponderRelease`), un **resorte** lleva `lugar` de vuelta a `{ x: 0, y: 0 }`, su lugar de siempre:

```tsx
onPanResponderRelease: () => {
  Animated.spring(lugar, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
},
```

Con `ValueXY`, `toValue` lleva las dos coordenadas juntas.

#### Desafío
Al soltar la escama, que vuelva rebotando a su lugar.

#### Pasos
1. En `PanResponder.create`, debajo de `onPanResponderMove`, agregá `onPanResponderRelease` con el resorte de arriba.
2. Tocá **Ejecutar**: el dedo la arrastra, la suelta, y se espera a que vuelva.

#### Eventos
```
arrastrar #escama 120 -40
esperar 1500
```

#### Estado
```
estilo #escama { transform }
```

#### Código inicial
```tsx
import { useRef } from 'react';
import { View, Animated, PanResponder } from 'react-native';

export default function Puerta() {
  const lugar = useRef(new Animated.ValueXY()).current;
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }),
    // acá: al soltar, que vuelva a { x: 0, y: 0 }
  })).current;

  return (
    <View style={{ padding: 40, paddingTop: 120 }}>
      <Animated.View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: lugar.getTranslateTransform() }} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #escama { transform }: matrix(1, 0, 0, 1, 0, 0)
```

#### Solución
```tsx
import { useRef } from 'react';
import { View, Animated, PanResponder } from 'react-native';

export default function Puerta() {
  const lugar = useRef(new Animated.ValueXY()).current;
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }),
    onPanResponderRelease: () => {
      Animated.spring(lugar, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
    },
  })).current;

  return (
    <View style={{ padding: 40, paddingTop: 120 }}>
      <Animated.View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: lugar.getTranslateTransform() }} />
    </View>
  );
}
```

#### Al superarla
Mareo suelta la escama en una punta y la escama vuelve sola, con un rebote, a su lugar. Él la suelta otra vez, y otra. —Esto es mejor que un yoyó.

#### Imagen
- La puerta de piedra en la ladera, con escamas sueltas alrededor.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón) suelta la escama del espejo y la mira volver, divertido.
- Vex sostiene el espejo; Gheco imita el rebote con el cuerpo.

### Micro-misión R04-N02-P4 · Al hueco de la puerta

```meta
lugar: La Isla del Dragón, la puerta de piedra
personajes: Vex, Gheco, Mareo, Ola
carta: decidir al soltar | if (gesto.dx > 100) { … } else { … } · según cuánto se movió el dedo, se queda o vuelve
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
El hueco de la puerta está a la derecha, lejos. —Si la llevo hasta el hueco, que **se quede** —dice Ola—. Si no llego, que vuelva.

#### Gheco sugiere
Al soltar, el `gesto` dice cuánto se movió el dedo. Con un **`if`** se decide:

```tsx
onPanResponderRelease: (evento, gesto) => {
  if (gesto.dx > 100) {
    setPuerta('¡Encajó en la puerta!');
  } else {
    Animated.spring(lugar, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
  }
},
```

Si pasó los 100 puntos a la derecha, se queda y la puerta avisa; si no, vuelve como antes.

#### Desafío
Si la escama se suelta más de 100 puntos a la derecha, que se quede y el cartel diga **¡Encajó en la puerta!**; si no, que vuelva.

#### Pasos
1. Agregale a `onPanResponderRelease` los dos datos: `(evento, gesto)`.
2. Envolvé el resorte en el `else` de un `if (gesto.dx > 100)`.
3. Adentro del `if`, `setPuerta('¡Encajó en la puerta!')`.
4. Tocá **Ejecutar**: el dedo arrastra la escama 150 a la derecha.

#### Eventos
```
arrastrar #escama 150 0
esperar 1500
```

#### Estado
```
#puerta
estilo #escama { transform }
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, Animated, PanResponder } from 'react-native';

export default function Puerta() {
  const lugar = useRef(new Animated.ValueXY()).current;
  const [puerta, setPuerta] = useState('La puerta espera');
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }),
    onPanResponderRelease: () => {
      Animated.spring(lugar, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
    },
  })).current;

  return (
    <View style={{ padding: 40, paddingTop: 120, gap: 24 }}>
      <Animated.View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: lugar.getTranslateTransform() }} />
      <Text nativeID="puerta">{puerta}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#puerta: ¡Encajó en la puerta!
estilo #escama { transform }: matrix(1, 0, 0, 1, 150, 0)
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, Animated, PanResponder } from 'react-native';

export default function Puerta() {
  const lugar = useRef(new Animated.ValueXY()).current;
  const [puerta, setPuerta] = useState('La puerta espera');
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }),
    onPanResponderRelease: (evento, gesto) => {
      if (gesto.dx > 100) {
        setPuerta('¡Encajó en la puerta!');
      } else {
        Animated.spring(lugar, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      }
    },
  })).current;

  return (
    <View style={{ padding: 40, paddingTop: 120, gap: 24 }}>
      <Animated.View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#22d3ee', transform: lugar.getTranslateTransform() }} />
      <Text nativeID="puerta">{puerta}</Text>
    </View>
  );
}
```

#### Al superarla
*Clac.* La escama entra en el hueco y la puerta de piedra se abre con un ruido de siglos. Del otro lado sigue el camino, hacia arriba. Los mellizos chocan las manos.

#### Imagen
- La puerta de piedra abriéndose en la ladera, con la escama encajada en su hueco y una luz celeste que sale de las grietas; detrás, el camino que sube entre rocas.
- Mareo (buzo verde cerrado) y Ola (buzo naranja cerrado), con gorros con pompón, chocan las manos.
- Vex con el espejo en alto; Gheco trepado a la puerta.

### Micro-misión R04-N02-P5 · Deslizar para pasar

```meta
lugar: La Isla del Dragón, el camino de la ladera
personajes: Vex, Gheco, Reacta
carta: deslizar (swipe) | if (gesto.dx < -50) siguiente() · un movimiento rápido de costado para pasar a la que sigue · como las fotos de la galería
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
En el camino hay un mural con escamas pintadas, una al lado de la otra. Reacta lo pasa al espejo. —En un celular las fotos se pasan **deslizando** el dedo a la izquierda —dice—. Probá.

#### Gheco sugiere
**Deslizar** (en inglés, *swipe*) es un arrastre corto de costado. No hace falta que la pieza siga al dedo: alcanza con mirar, al soltar, si el dedo fue **a la izquierda** (un `dx` negativo):

```tsx
onPanResponderRelease: (evento, gesto) => {
  if (gesto.dx < -50) setNumero((n) => n + 1);
},
```

`dx < -50` es «más de 50 puntos a la izquierda». Se usa `setNumero((n) => n + 1)` (con la función) porque el `PanResponder` se creó una sola vez y `numero`, ahí adentro, se quedaría siempre en 1.

#### Desafío
Al deslizar a la izquierda, pasá a la escama siguiente.

#### Pasos
1. En `PanResponder.create`, en lugar del comentario, agregá `onPanResponderRelease` con el `if` de arriba.
2. Tocá **Ejecutar**: el dedo desliza dos veces a la izquierda y una a la derecha (esa no cuenta).

#### Eventos
```
arrastrar #mural -80 0
arrastrar #mural -80 0
arrastrar #mural 80 0
```

#### Estado
```
#numero
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

export default function Mural() {
  const [numero, setNumero] = useState(1);
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    // acá: si el dedo fue más de 50 a la izquierda, pasá a la siguiente
  })).current;

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <View {...dedo.panHandlers} nativeID="mural" style={{ height: 200, borderRadius: 16, backgroundColor: '#0e7490', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 48 }}>🐉</Text>
      </View>
      <Text nativeID="numero">Escama {numero} de 5</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#numero: Escama 3 de 5
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, PanResponder } from 'react-native';

export default function Mural() {
  const [numero, setNumero] = useState(1);
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evento, gesto) => {
      if (gesto.dx < -50) setNumero((n) => n + 1);
    },
  })).current;

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <View {...dedo.panHandlers} nativeID="mural" style={{ height: 200, borderRadius: 16, backgroundColor: '#0e7490', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 48 }}>🐉</Text>
      </View>
      <Text nativeID="numero">Escama {numero} de 5</Text>
    </View>
  );
}
```

#### Al superarla
*Escama 3 de 5.* Cada escama del mural muestra un pedazo del Dragón: la cola, un ala, un ojo. Reacta las mira con atención. —No es un monstruo —dice, bajito—. Está **desordenado**.

#### Imagen
- El camino de la ladera; en la roca, un mural largo con escamas pintadas una al lado de la otra, cada una con un pedazo del Dragón (una cola, un ala, un ojo).
- Reacta (araña de cristal celeste, ocho patas como agujas de tejer) estudia el mural colgada de un hilo.
- Vex desliza el dedo sobre su espejo; Gheco señala el ojo pintado.

## R04-N03 · El espejo que vibra y siente

```meta
tipo: tema
padre: R04-N02
precio: 10
criatura: ogro
temas: rn.nativo
usa: react.native, react.estado, react.efectos
```

### Crónica

Del otro lado de la puerta, el camino bordea un lago quieto, de agua negra. Mareo ya tiró una línea de pesca. —Acá pican peces de espejo —dice—. El problema es que no te das cuenta: el espejo no avisa, hay que estar mirándolo todo el tiempo.

Reacta se acerca a la orilla. —Un celular tiene **un motorcito adentro** que vibra —dice—. Y también **siente** cómo lo tenés: si lo inclinás, si lo sacudís. Un espejo que vibra y siente ya casi está **vivo**.

### Objetivos

- Hacer vibrar el celular con **`Vibration`**: una vez, o con un patrón.
- Dar toquecitos más finos con **`expo-haptics`** (un toque al apretar, un aviso de éxito o de error).
- Leer el **acelerómetro** (`expo-sensors`): para dónde está inclinado el celular y si lo sacudieron.
- Dejar de escuchar al sensor cuando la pantalla se cierra (`remove` en la limpieza del `useEffect`).

### Antes de empezar

- Arrastrar con el dedo (R04-N02).
- `useEffect` con su limpieza (React, R04): lo que se devuelve se ejecuta al cerrar.

### Explicación

#### Vibrar
**`Vibration`** viene con React Native:

```tsx
import { Vibration } from 'react-native';

Vibration.vibrate(200);                 // vibra 200 ms
Vibration.vibrate([0, 100, 100, 300]);  // un patrón
```

Un **patrón** es una lista de tiempos en milisegundos que se turnan: **esperar, vibrar, esperar, vibrar…** `[0, 100, 100, 300]` es «no esperes, vibrá 100, pará 100, vibrá 300»: un *bzz… bzzzzz*.

#### Toquecitos: expo-haptics
La palabra **háptico** quiere decir «del tacto». Los celulares nuevos tienen un motor más fino que hace **toquecitos** (como cuando apretás una tecla del teclado del celular). Expo los trae en **`expo-haptics`**:

```tsx
import * as Haptics from 'expo-haptics';

Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);          // un toque suave
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); // «salió bien»
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);   // «salió mal»
```

`import * as Haptics` trae **todo** lo del módulo junto, con el nombre `Haptics` adelante.

#### Sentir: el acelerómetro
El **acelerómetro** es un sensor que mide para dónde tira la gravedad. Con eso, el celular sabe si está acostado, parado o inclinado. Expo lo trae en **`expo-sensors`**:

```tsx
import { Accelerometer } from 'expo-sensors';

useEffect(() => {
  const escucha = Accelerometer.addListener(({ x, y, z }) => { … });
  return () => escucha.remove();
}, []);
```

- `addListener` llama a la función **muchas veces por segundo**, cada vez con una lectura nueva.
- `x` es el costado: positivo si el borde derecho está más bajo (inclinado a la derecha), negativo a la izquierda. Acostado sobre la mesa es 0.
- `escucha.remove()` deja de escuchar. Va en la **limpieza** del `useEffect`: si no, el sensor sigue andando (y gastando batería) aunque la pantalla ya no esté.

Cuando se **sacude** el celular, `x` salta mucho para un lado y para el otro (más de 1.8, o menos de -1.8). Con `Math.abs(x)`, que es el número **sin el signo** (`Math.abs(-2.5)` es 2.5), alcanza con una sola pregunta.

#### Para comprobar
En la caja no hay motor: lo que vibró queda anotado en `vibró`. El celular de mentira se inclina con el evento `inclinar derecha` (o `izquierda`, `adelante`, `atrás`, `plano`) y se sacude con `sacudir`; `acelerómetro`, en el Estado, dice cómo quedó y si alguien lo escucha.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Accelerometer } from 'expo-sensors';

export default function Lago() {
  const [lado, setLado] = useState('Derecho');

  useEffect(() => {
    const escucha = Accelerometer.addListener(({ x }) => {
      if (Math.abs(x) > 1.8) Vibration.vibrate(300);
      else if (x > 0.5) setLado('Inclinado a la derecha');
      else if (x < -0.5) setLado('Inclinado a la izquierda');
      else setLado('Derecho');
    });
    return () => escucha.remove();
  }, []);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>{lado}</Text>
      <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Tirar la línea</Text>
      </Pressable>
    </View>
  );
}
```

### ¿Para qué sirve?

La vibración avisa sin que mires: llegó un mensaje, picó un pez, te equivocaste de clave. Los toquecitos hacen que los botones se **sientan**. Y el acelerómetro está en los juegos que se manejan inclinando el celular, en los podómetros que cuentan pasos y en «sacudí para deshacer».

### Errores habituales

**Ogro: el sensor que nunca se apaga.** Sin `return () => escucha.remove()`, cada vez que la pantalla se abre se suma otra escucha, y ninguna se va. El celular se pone lento y la batería se acaba.

**Vibrar en cada lectura.** El acelerómetro manda muchas lecturas por segundo: si cada una vibra, el celular no para nunca. Se vibra solo cuando **cambia** algo (o cuando se pasa un límite).

**Confundir el patrón.** `[100, 300]` no es «vibrá 100 y después 300»: es «esperá 100 y vibrá 300». El primero siempre es una espera.

### Referencias

- [Vibration](https://reactnative.dev/docs/vibration) (en inglés).
- [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) (en inglés).
- [Expo Accelerometer](https://docs.expo.dev/versions/latest/sdk/accelerometer/) (en inglés).

### Micro-misión R04-N03-P1 · ¡Picó!

```meta
lugar: La Isla del Dragón, el lago negro
personajes: Vex, Gheco, Mareo
carta: Vibration.vibrate | Vibration.vibrate(200) · el celular vibra 200 ms · se importa de 'react-native'
recompensa: xp 10, oro 10
```

#### Escena
Mareo mira el agua. —Cuando pica, el espejo pone *¡Picó!*. Pero yo estoy mirando el lago, no el espejo.

#### Gheco sugiere
Que **vibre**. `Vibration` viene con React Native (se suma al `import` de `'react-native'`), y vibra los milisegundos que le digas:

```tsx
Vibration.vibrate(200);
```

200 ms es una vibración corta, que se siente en la mano sin asustar.

#### Desafío
Cuando pica, que además del cartel el espejo vibre 200 ms.

#### Pasos
1. Agregá `Vibration` al `import` de `'react-native'`.
2. Adentro de `picar`, debajo del `setCartel`, escribí `Vibration.vibrate(200);`.
3. Tocá **Ejecutar**: en la caja no hay motor, así que lo que vibró queda en `vibró`.

#### Eventos
```
tocar "Esperar un pez"
```

#### Estado
```
#cartel
vibró
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Pesca() {
  const [cartel, setCartel] = useState('Nada todavía');

  function picar() {
    setCartel('¡Picó!');
    // acá: vibrá 200 ms
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="cartel">{cartel}</Text>
      <Pressable onPress={picar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Esperar un pez</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#cartel: ¡Picó!
vibró: 200 ms
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, Vibration } from 'react-native';

export default function Pesca() {
  const [cartel, setCartel] = useState('Nada todavía');

  function picar() {
    setCartel('¡Picó!');
    Vibration.vibrate(200);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="cartel">{cartel}</Text>
      <Pressable onPress={picar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Esperar un pez</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Bzz.* El espejo tiembla en el bolsillo de Mareo, que tira de la línea sin mirar y saca un pez de espejo que brilla como una moneda. —¡Lo sentí!

#### Imagen
- La Isla del Dragón: un lago quieto de agua negra al pie de la montaña, con piedras planas en la orilla y reflejos de las escamas del Dragón en el agua.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón) tira de una línea de pesca y saca un pez de espejo brillante; un espejo tiembla en su bolsillo.
- Vex (capa larga de neón, hueco oscuro en el pecho) a su lado; Gheco en una piedra, con los ojos como platos.

### Micro-misión R04-N03-P2 · Un patrón para cada pez

```meta
lugar: La Isla del Dragón, el lago negro
personajes: Vex, Gheco, Mareo
carta: patrón de vibración | Vibration.vibrate([0, 100, 100, 300]) · esperar, vibrar, esperar, vibrar… en milisegundos · el primero siempre es una espera
recompensa: xp 10, oro 10
```

#### Escena
—Hay peces chicos y hay **el grande** —dice Mareo—. Cuando pica el grande, quiero que vibre distinto: *bzz… bzzzzz*.

#### Gheco sugiere
`Vibration.vibrate` también acepta una **lista**: un **patrón** de tiempos que se turnan, empezando por una **espera**:

```tsx
Vibration.vibrate([0, 100, 100, 300]);
```

Se lee «esperá 0, vibrá 100, pará 100, vibrá 300». Corto, pausa, largo.

#### Desafío
Cuando pica el grande, que vibre con el patrón `[0, 100, 100, 300]`.

#### Pasos
1. Adentro de `picaElGrande`, cambiá `Vibration.vibrate(200)` por `Vibration.vibrate([0, 100, 100, 300])`.
2. Tocá **Ejecutar**: en `vibró`, el patrón sale con guiones.

#### Eventos
```
tocar "Pez chico"
tocar "El grande"
```

#### Estado
```
vibró
```

#### Código inicial
```tsx
import { View, Text, Pressable, Vibration } from 'react-native';

export default function Pesca() {
  function picaUnChico() {
    Vibration.vibrate(200);
  }

  function picaElGrande() {
    Vibration.vibrate(200); // acá: el patrón 0, 100, 100, 300
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={picaUnChico} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Pez chico</Text>
      </Pressable>
      <Pressable onPress={picaElGrande} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>El grande</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
vibró: 200 ms, patrón 0-100-100-300
```

#### Solución
```tsx
import { View, Text, Pressable, Vibration } from 'react-native';

export default function Pesca() {
  function picaUnChico() {
    Vibration.vibrate(200);
  }

  function picaElGrande() {
    Vibration.vibrate([0, 100, 100, 300]);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={picaUnChico} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Pez chico</Text>
      </Pressable>
      <Pressable onPress={picaElGrande} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>El grande</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Bzz… bzzzzz.* Mareo se pone pálido. —El grande. —Tira con todas sus fuerzas y sale una escama enorme, de las del Dragón, enganchada al anzuelo.

#### Imagen
- El lago negro; del agua sale una escama-espejo enorme, del tamaño de una puerta, enganchada en un anzuelo.
- Mareo (buzo verde cerrado, gorro con pompón) tira de la caña con las dos manos, los pies clavados en la orilla.
- Vex ayuda a tirar de la línea; Gheco agarrado de la gorra de Mareo.

### Micro-misión R04-N03-P3 · Un toquecito al apretar

```meta
lugar: La Isla del Dragón, el lago negro
personajes: Vex, Gheco, Ola
carta: Haptics.impactAsync | Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light) · un toquecito fino, como el de una tecla · de 'expo-haptics'
recompensa: xp 10, oro 10
```

#### Escena
Ola arma una botonera para el bote: *Remar*, *Frenar*, *Girar*. —Cuando aprieto, no sé si apreté —dice—. Quiero que haga **tic**, como el teclado.

#### Gheco sugiere
Para un **toquecito** fino (más corto que una vibración) está **`expo-haptics`** (*háptico* quiere decir «del tacto»). Se importa entero con un nombre:

```tsx
import * as Haptics from 'expo-haptics';
```

Y el toque suave es:

```tsx
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
```

`ImpactFeedbackStyle` dice qué tan fuerte: `Light` (suave), `Medium` o `Heavy` (fuerte). Los tres botones llaman a la misma función `apretar`, así que alcanza con ponerlo ahí una vez.

#### Desafío
Que cada botón haga un toque suave al apretarlo.

#### Pasos
1. Arriba, `import * as Haptics from 'expo-haptics';`.
2. Adentro de `apretar`, escribí `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);`.
3. Tocá **Ejecutar**: el dedo aprieta los tres botones.

#### Eventos
```
tocar "Remar"
tocar "Frenar"
tocar "Girar"
```

#### Estado
```
vibró
#ultimo
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Botonera() {
  const [ultimo, setUltimo] = useState('Nada');

  function apretar(orden: string) {
    // acá: un toque suave
    setUltimo(orden);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      {['Remar', 'Frenar', 'Girar'].map((orden) => (
        <Pressable key={orden} onPress={() => apretar(orden)} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>{orden}</Text>
        </Pressable>
      ))}
      <Text nativeID="ultimo">Última orden: {ultimo}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
vibró: impacto suave, impacto suave, impacto suave
#ultimo: Última orden: Girar
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function Botonera() {
  const [ultimo, setUltimo] = useState('Nada');

  function apretar(orden: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUltimo(orden);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      {['Remar', 'Frenar', 'Girar'].map((orden) => (
        <Pressable key={orden} onPress={() => apretar(orden)} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>{orden}</Text>
        </Pressable>
      ))}
      <Text nativeID="ultimo">Última orden: {ultimo}</Text>
    </View>
  );
}
```

#### Al superarla
*Tic, tic, tic.* Ola aprieta los botones uno detrás de otro, con los ojos cerrados. —Ahora sé cuál apreté sin mirar.

#### Imagen
- Un bote chico amarrado en la orilla del lago negro, con un espejo atado al banco como botonera.
- Ola (chica de 10 años, buzo de lana cerrado naranja, gorro con pompón) aprieta botones en el espejo con los ojos cerrados, sonriendo.
- Vex sentada en la proa; Gheco hace «tic» con la cola sobre el borde del bote.

### Micro-misión R04-N03-P4 · Acertar la escama

```meta
lugar: La Isla del Dragón, el lago negro
personajes: Vex, Gheco, Mareo, Ola
carta: Haptics.notificationAsync | Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) · el toque de «salió bien» · Error: el de «salió mal»
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
En la orilla hay tres escamas y solo una es del Dragón. —Si elijo bien, que el espejo me felicite —dice Ola—. Y si elijo mal, que me lo diga en la mano, sin que se entere Mareo.

#### Gheco sugiere
`expo-haptics` tiene toques que **avisan** cómo salió algo:

```tsx
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); // bien
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);   // mal
```

Con un `if` sobre la escama elegida, se usa uno o el otro.

#### Desafío
Si la escama es la **dorada**, el aviso de éxito; si no, el de error.

#### Pasos
1. Adentro de `elegir`, en el `if`, escribí `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);`.
2. En el `else`, el mismo con `Error`.
3. Tocá **Ejecutar**: el dedo elige primero la azul y después la dorada.

#### Eventos
```
tocar "Escama azul"
tocar "Escama dorada"
```

#### Estado
```
vibró
#resultado
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function Escamas() {
  const [resultado, setResultado] = useState('Elegí una');

  function elegir(color: string) {
    if (color === 'dorada') {
      setResultado('¡Es del Dragón!');
      // acá: el aviso de éxito
    } else {
      setResultado('Esa no');
      // acá: el aviso de error
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      {['azul', 'dorada', 'verde'].map((color) => (
        <Pressable key={color} onPress={() => elegir(color)} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>Escama {color}</Text>
        </Pressable>
      ))}
      <Text nativeID="resultado">{resultado}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
vibró: aviso de error, aviso de éxito
#resultado: ¡Es del Dragón!
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function Escamas() {
  const [resultado, setResultado] = useState('Elegí una');

  function elegir(color: string) {
    if (color === 'dorada') {
      setResultado('¡Es del Dragón!');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setResultado('Esa no');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      {['azul', 'dorada', 'verde'].map((color) => (
        <Pressable key={color} onPress={() => elegir(color)} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>Escama {color}</Text>
        </Pressable>
      ))}
      <Text nativeID="resultado">{resultado}</Text>
    </View>
  );
}
```

#### Al superarla
Con la azul, un *trrr* seco; con la dorada, un *tirín* alegre. Ola levanta la escama dorada: adentro se ve el ojo del Dragón, que parpadea **despacio**, sin tirones.

#### Imagen
- La orilla del lago negro con tres escamas-espejo apoyadas en la arena: una azul, una dorada, una verde.
- Ola (buzo naranja cerrado) levanta la escama dorada, donde se ve un ojo de dragón parpadeando; Mareo (buzo verde cerrado) espía por encima de su hombro.
- Vex sostiene el espejo; Gheco aplaude.

### Micro-misión R04-N03-P5 · Para dónde se inclina

```meta
lugar: La Isla del Dragón, el lago negro
personajes: Vex, Gheco, Reacta
carta: Accelerometer | Accelerometer.addListener(({ x }) => …) · el celular dice para dónde está inclinado · x > 0, a la derecha · se deja de escuchar con remove()
recompensa: xp 10, oro 10
```

#### Escena
El bote se mueve con el viento. Reacta se agarra del borde. —Tu espejo puede saber para dónde se **inclina** el bote —dice—. Así avisa antes de que se dé vuelta.

#### Gheco sugiere
El **acelerómetro** (de `expo-sensors`) avisa muchas veces por segundo cómo está el celular. Se lo escucha en un `useEffect`, y en la **limpieza** se deja de escuchar:

```tsx
useEffect(() => {
  const escucha = Accelerometer.addListener(({ x }) => {
    if (x > 0.5) setLado('Inclinado a la derecha');
    else if (x < -0.5) setLado('Inclinado a la izquierda');
    else setLado('Derecho');
  });
  return () => escucha.remove();
}, []);
```

`x` es el costado: positivo si se inclina a la derecha, negativo a la izquierda, cerca de 0 si está derecho. El `({ x })` saca `x` de la lectura (que también trae `y` y `z`).

#### Desafío
Mostrá para dónde está inclinado el celular.

#### Pasos
1. Adentro del `useEffect`, en lugar del comentario, escribí la escucha de arriba con su `return`.
2. Tocá **Ejecutar**: el celular se inclina a la derecha y se espera un momento.

#### Eventos
```
inclinar derecha
esperar 200
```

#### Estado
```
#lado
acelerómetro
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Accelerometer } from 'expo-sensors';

export default function Bote() {
  const [lado, setLado] = useState('Sin datos');

  useEffect(() => {
    // acá: escuchá el acelerómetro y dejá de escucharlo en la limpieza
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="lado">{lado}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#lado: Inclinado a la derecha
acelerómetro: derecha (x 0.7, y 0, z -0.7)
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Accelerometer } from 'expo-sensors';

export default function Bote() {
  const [lado, setLado] = useState('Sin datos');

  useEffect(() => {
    const escucha = Accelerometer.addListener(({ x }) => {
      if (x > 0.5) setLado('Inclinado a la derecha');
      else if (x < -0.5) setLado('Inclinado a la izquierda');
      else setLado('Derecho');
    });
    return () => escucha.remove();
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="lado">{lado}</Text>
    </View>
  );
}
```

#### Al superarla
El bote se ladea y el espejo, enseguida: *Inclinado a la derecha*. Reacta se pasa al otro lado y el bote se endereza. —Ahora el espejo **siente** —dice.

#### Imagen
- El bote en medio del lago negro, inclinado hacia un costado por el viento; la montaña del Dragón al fondo.
- Reacta (araña de cristal celeste, ocho patas como agujas de tejer) se agarra con cuatro patas del borde y con otras cuatro hace equilibrio.
- Vex sostiene el espejo, que muestra una flecha inclinada; Gheco abrazado al mástil.

### Micro-misión R04-N03-P6 · Sacudir para despertar

```meta
lugar: La Isla del Dragón, el lago negro
personajes: Vex, Gheco, Reacta, Mareo, Ola
carta: sacudir | if (!despierto && Math.abs(x) > 1.8) … · al sacudir, x salta mucho para un lado y para el otro · Math.abs: el número sin el signo · una vez sola, con una variable
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
En el fondo del bote hay un espejo dormido: la pantalla negra. —Los espejos viejos se despertaban **sacudiéndolos** —dice Mareo—. Mi abuela lo hacía así.

#### Gheco sugiere
Al **sacudir**, el acelerómetro marca `x` muy grande para un lado (más de 1.8) y para el otro (menos de -1.8). **`Math.abs(x)`** da el número **sin el signo** (`Math.abs(-2.5)` es 2.5), así una sola pregunta sirve para los dos lados.

Pero una sacudida manda **varias** lecturas seguidas, y cada una vibraría. Para despertarlo **una sola vez** está la variable `despierto`, ya creada con **`let`** (como `const`, pero se le puede cambiar el valor después): empieza en `false`, se pregunta por ella y se pone en `true` al despertar:

```tsx
if (!despierto && Math.abs(x) > 1.8) {
  despierto = true;
  setEspejo('¡Despierto!');
  Vibration.vibrate(300);
}
```

`!despierto` se lee «todavía no está despierto».

#### Desafío
Si sacuden el celular, que el espejo diga **¡Despierto!** y vibre 300 ms, una sola vez.

#### Pasos
1. Adentro de la escucha del acelerómetro, en lugar del comentario, escribí el `if` de arriba.
2. Tocá **Ejecutar**: el celular se inclina (eso no lo despierta) y después se sacude. En `vibró` tiene que haber **una** vibración.

#### Eventos
```
inclinar derecha
esperar 200
sacudir
```

#### Estado
```
#espejo
vibró
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Vibration } from 'react-native';
import { Accelerometer } from 'expo-sensors';

export default function EspejoDormido() {
  const [espejo, setEspejo] = useState('Zzz…');

  useEffect(() => {
    let despierto = false;
    const escucha = Accelerometer.addListener(({ x }) => {
      // acá: si lo sacuden y no estaba despierto, despertalo y vibrá 300 ms
    });
    return () => escucha.remove();
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="espejo">{espejo}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#espejo: ¡Despierto!
vibró: 300 ms
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Vibration } from 'react-native';
import { Accelerometer } from 'expo-sensors';

export default function EspejoDormido() {
  const [espejo, setEspejo] = useState('Zzz…');

  useEffect(() => {
    let despierto = false;
    const escucha = Accelerometer.addListener(({ x }) => {
      if (!despierto && Math.abs(x) > 1.8) {
        despierto = true;
        setEspejo('¡Despierto!');
        Vibration.vibrate(300);
      }
    });
    return () => escucha.remove();
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="espejo">{espejo}</Text>
    </View>
  );
}
```

#### Al superarla
El espejo dormido se sacude, vibra y se enciende: *¡Despierto!* Y en ese momento, el espejo de Vex también **late**: vibra en su mano, solo, como un corazón.

Reacta baja por su hilo y teje, alrededor del borde, una vuelta nueva que brilla rosada. —El quinto hilo —dice—. Ya se mueve, siente y vibra. Tu espejo tiene **latido**.

Vex lo aprieta contra el pecho, justo encima del hueco, y siente que algo, adentro, contesta.

#### Imagen
- El bote en la orilla del lago negro, de noche; en el cielo, el Dragón del Archipiélago se ve más cerca, con varias escamas brillando quietas.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) aprieta contra el pecho su espejo de bolsillo, que late con una luz rosada; Reacta (araña de cristal celeste) teje un hilo rosado alrededor del borde del espejo.
- Mareo (buzo verde cerrado) y Ola (buzo naranja cerrado), con gorros con pompón, sostienen el espejo viejo recién despierto; Gheco mira el espejo de Vex con una pata en el pecho.

## R04-N04 · La voz del espejo

```meta
tipo: tema
padre: R04-N03
precio: 10
criatura: esqueleto
temas: rn.nativo
usa: react.native, react.estado, react.accesibilidad
```

### Crónica

En la ladera, sentado en una piedra con su impermeable amarillo, está Anselmo, el farero. Subió en el bote de los mellizos para ver al Dragón de cerca. Tiene su espejo en la mano y lo aleja y lo acerca a los ojos.

—Ya no veo bien de cerca —dice, sin fastidio—. Las letras del espejo son hormigas. En el faro tengo una radio: esa me cuenta las cosas.

Gheco se pega al vidrio. —El espejo también puede **hablar** —dice—. Y puede decir qué hay en la pantalla, para el que no la ve.

### Objetivos

- Hacer que la app hable con **`expo-speech`** (`Speech.speak`).
- Decir en voz alta algo que cambia (un estado), y saber **cuándo terminó** de hablar (`onDone`).
- Repasar lo que lee el **lector de pantalla** (TalkBack): una imagen con descripción (`accessibilityLabel`) y un botón desactivado (`disabled`).

### Antes de empezar

- El espejo que vibra y siente (R04-N03).
- `accessibilityLabel` y el estado `accesible` (R02).

### Explicación

#### Dos formas de oír el celular
1. **La app habla sola**, con una voz: lee un mensaje, cuenta los pasos de una receta, dice el puntaje. Eso se programa con **`expo-speech`**.
2. **El lector de pantalla** (en Android se llama **TalkBack**): una ayuda del celular para quien no ve bien, que lee en voz alta lo que se toca. Para que lea bien, cada pieza tiene que decir **qué es** (eso ya lo viste en R02 con `accessibilityLabel`).

#### Speech.speak
```tsx
import * as Speech from 'expo-speech';

Speech.speak('Bienvenidos a la Isla del Dragón');
Speech.speak(`Juntaste ${escamas} escamas`, { language: 'es-AR', rate: 0.9, onDone: () => setHablando(false) });
```

- El primer dato es **lo que dice**.
- Las opciones: `language` es el idioma (`'es-AR'`, español de Argentina); `rate`, la velocidad (1 normal, menos de 1 más lento); `onDone`, una función que pasa **cuando terminó de hablar**.

Hablar **tarda**: mientras habla, la app sigue andando. Por eso `onDone` sirve para saber cuándo terminó, por ejemplo para no empezar a hablar encima.

#### Una imagen que se describe
Para TalkBack, una `Image` sin descripción es «imagen» y nada más. Con **`accessibilityLabel`** dice qué muestra:

```tsx
<Image source={…} accessibilityLabel="El faro rojo del muelle" />
```

#### Un botón que no se puede tocar
Con **`disabled`**, el `Pressable` no hace nada al tocarlo, y TalkBack dice que está **desactivado**. Así no se aprieta dos veces lo que todavía está pasando.

#### Para comprobar
En la caja, lo que se dijo en voz alta queda en `voz` (en vivo, con la voz de la compu, si tiene). Cada palabra tarda unos 60 ms por letra, con el reloj de la caja. El estado `accesible` lee lo que leería TalkBack.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Speech from 'expo-speech';

export default function Faro() {
  const [hablando, setHablando] = useState(false);

  function leer() {
    setHablando(true);
    Speech.speak('La marea sube a las seis', { language: 'es-AR', onDone: () => setHablando(false) });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>La marea sube a las seis</Text>
      <Pressable onPress={leer} disabled={hablando} accessibilityLabel="Leer en voz alta" style={{ minWidth: 48, minHeight: 48, justifyContent: 'center' }}>
        <Text>🔊</Text>
      </Pressable>
    </View>
  );
}
```

### ¿Para qué sirve?

Para que la app la pueda usar **todo el mundo**: quien no ve bien, quien está manejando, quien todavía no lee rápido, quien está cocinando con las manos sucias. Una app que habla y que se deja leer llega a mucha más gente.

### Errores habituales

**Esqueleto: hablar encima.** Si se toca dos veces, `Speech.speak` empieza otra vez antes de terminar. Con un estado (`hablando`) y `disabled`, el botón espera.

**Olvidarse del idioma.** Sin `language`, el celular habla con la voz que tenga puesta, que puede ser en inglés.

**Imágenes mudas.** Una imagen que importa sin `accessibilityLabel` es un agujero para quien usa TalkBack. (Una imagen que solo adorna se puede esconder con `accessible={false}`.)

### Referencias

- [Expo Speech](https://docs.expo.dev/versions/latest/sdk/speech/) (en inglés).
- [Accesibilidad en React Native](https://reactnative.dev/docs/accessibility) (en inglés).

### Micro-misión R04-N04-P1 · La primera palabra

```meta
lugar: La Isla del Dragón, la piedra de Anselmo
personajes: Vex, Gheco, Anselmo
carta: Speech.speak | Speech.speak('Hola') · la app lo dice en voz alta · import * as Speech from 'expo-speech'
recompensa: xp 10, oro 10
```

#### Escena
Anselmo le pasa su espejo a Vex. —Que me salude —dice—. Si me habla, lo oigo.

#### Gheco sugiere
Con **`expo-speech`** la app habla. Se importa entero, como `Haptics`:

```tsx
import * as Speech from 'expo-speech';
```

Y lo que va entre comillas es lo que dice:

```tsx
Speech.speak('Buen día, Anselmo');
```

#### Desafío
Al tocar **Saludar**, que el espejo diga **Buen día, Anselmo**.

#### Pasos
1. Arriba, `import * as Speech from 'expo-speech';`.
2. Adentro de `saludar`, escribí `Speech.speak('Buen día, Anselmo');`.
3. Tocá **Ejecutar**: lo que se dijo queda en `voz` (y si tu compu tiene voz, se escucha).

#### Eventos
```
tocar "Saludar"
```

#### Estado
```
voz
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';

export default function Saludo() {
  function saludar() {
    // acá: decí «Buen día, Anselmo»
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={saludar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Saludar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
voz: Buen día, Anselmo
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import * as Speech from 'expo-speech';

export default function Saludo() {
  function saludar() {
    Speech.speak('Buen día, Anselmo');
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={saludar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Saludar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Buen día, Anselmo.* El farero levanta las cejas y se ríe despacio. —Mirá vos. Tiene mejor voz que mi radio.

#### Imagen
- La ladera de la montaña del Dragón, con una piedra grande al lado del camino y el lago negro abajo.
- Anselmo (señor de unos 70 años, barba blanca corta, gorra de lana azul, pulóver grueso de cuello alto y un impermeable amarillo cerrado, una linterna de faro colgada del cinturón) sentado en la piedra, escuchando con la mano detrás de la oreja.
- Vex sostiene el espejo, que sale con ondas de sonido dibujadas; Gheco sentado en la gorra de Anselmo.

### Micro-misión R04-N04-P2 · Contar en voz alta

```meta
lugar: La Isla del Dragón, la piedra de Anselmo
personajes: Vex, Gheco, Anselmo, Ola
carta: decir un estado | Speech.speak(`Juntaste ${escamas} escamas`) · con las comillas invertidas se arma el texto con lo que vale ahora
recompensa: xp 10, oro 10
```

#### Escena
Ola junta escamas en la red y Anselmo quiere saber cuántas lleva. —No me las muestres —dice—: decímelas.

#### Gheco sugiere
Lo que se dice puede tener **lo que vale un estado**. Se arma con las **comillas invertidas** (`` ` ``) y `${…}`, como en cualquier texto de JavaScript:

```tsx
Speech.speak(`Juntaste ${escamas} escamas`);
```

Si `escamas` vale 2, dice *Juntaste 2 escamas*.

#### Desafío
Al tocar **Decir cuántas**, que el espejo diga cuántas escamas juntó Ola.

#### Pasos
1. Adentro de `decir`, escribí el `Speech.speak` de arriba.
2. Tocá **Ejecutar**: Ola junta dos escamas y después toca **Decir cuántas**.

#### Eventos
```
tocar "Juntar una escama"
tocar "Juntar una escama"
tocar "Decir cuántas"
```

#### Estado
```
voz
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Speech from 'expo-speech';

export default function Red() {
  const [escamas, setEscamas] = useState(0);

  function decir() {
    // acá: decí cuántas escamas hay
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Escamas: {escamas}</Text>
      <Pressable onPress={() => setEscamas(escamas + 1)} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar una escama</Text>
      </Pressable>
      <Pressable onPress={decir} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Decir cuántas</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
voz: Juntaste 2 escamas
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Speech from 'expo-speech';

export default function Red() {
  const [escamas, setEscamas] = useState(0);

  function decir() {
    Speech.speak(`Juntaste ${escamas} escamas`);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Escamas: {escamas}</Text>
      <Pressable onPress={() => setEscamas(escamas + 1)} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Juntar una escama</Text>
      </Pressable>
      <Pressable onPress={decir} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Decir cuántas</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Juntaste 2 escamas.* Anselmo asiente. —Dos. Anotado —y lo escribe en su bitácora de papel, que de tan húmeda ya casi no sirve.

#### Imagen
- La piedra de Anselmo en la ladera; una red con dos escamas-espejo apoyada a su lado.
- Ola (chica de 10 años, buzo de lana cerrado naranja, gorro con pompón) muestra los dedos en «dos»; Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) escribe en una libreta de papel arrugada por la humedad.
- Vex sostiene el espejo que habla; Gheco cuenta con los dedos.

### Micro-misión R04-N04-P3 · Cuando termina de hablar

```meta
lugar: La Isla del Dragón, la piedra de Anselmo
personajes: Vex, Gheco, Anselmo
carta: onDone | Speech.speak(texto, { language: 'es-AR', onDone: () => … }) · lo de onDone pasa cuando terminó de hablar · language: el idioma
recompensa: xp 10, oro 10
```

#### Escena
Anselmo escucha el parte de la marea. —¿Ya terminó, o está pensando? —pregunta—. Que me avise cuando termina.

#### Gheco sugiere
Hablar **tarda**. `Speech.speak` acepta, después del texto, unas **opciones**: `language` (el idioma, `'es-AR'`) y **`onDone`**, una función que pasa **cuando terminó de hablar**:

```tsx
Speech.speak('La marea sube a las seis', {
  language: 'es-AR',
  onDone: () => setEstado('Listo'),
});
```

Mientras habla, el cartel dice *Hablando…*; con `onDone`, cambia a *Listo*.

#### Desafío
Cuando el espejo termine de leer el parte, que el cartel diga **Listo**.

#### Pasos
1. En el `Speech.speak` de `leer`, agregá las opciones con `language: 'es-AR'` y `onDone: () => setEstado('Listo')`.
2. Tocá **Ejecutar**: se toca **Leer el parte** y se espera a que termine de hablar.

#### Eventos
```
tocar "Leer el parte"
esperar 3000
```

#### Estado
```
voz
#estado
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Speech from 'expo-speech';

export default function Parte() {
  const [estado, setEstado] = useState('Callado');

  function leer() {
    setEstado('Hablando…');
    Speech.speak('La marea sube a las seis');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="estado">{estado}</Text>
      <Pressable onPress={leer} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Leer el parte</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
voz: La marea sube a las seis
#estado: Listo
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Speech from 'expo-speech';

export default function Parte() {
  const [estado, setEstado] = useState('Callado');

  function leer() {
    setEstado('Hablando…');
    Speech.speak('La marea sube a las seis', {
      language: 'es-AR',
      onDone: () => setEstado('Listo'),
    });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="estado">{estado}</Text>
      <Pressable onPress={leer} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Leer el parte</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*La marea sube a las seis.* Y enseguida, en el espejo: *Listo*. Anselmo asiente. —Así se habla. Cuando uno termina, avisa.

#### Imagen
- La piedra de Anselmo al atardecer; abajo, el mar que empieza a subir entre las rocas.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado, linterna de faro en el cinturón) escucha con los ojos cerrados.
- Vex sostiene el espejo, que muestra la palabra «Listo»; Gheco con un reloj de arena chiquito.

### Micro-misión R04-N04-P4 · El faro que nadie veía

```meta
lugar: La Isla del Dragón, la piedra de Anselmo
personajes: Vex, Gheco, Anselmo
carta: imagen con descripción | <Image source={…} accessibilityLabel="El faro rojo del muelle" /> · TalkBack la lee · sin descripción, solo dice «imagen»
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
En el espejo de Anselmo hay dos fotos. Él activa **TalkBack**, el lector de pantalla, y el espejo dice: *imagen… imagen sin descripción*. —¿Y qué hay en la segunda? —pregunta.

#### Gheco sugiere
TalkBack lee el **`accessibilityLabel`** de cada pieza. La primera foto ya lo tiene; a la segunda le falta. Se agrega igual que en un botón:

```tsx
<Image source={{ uri: FARO }} style={…} accessibilityLabel="El faro rojo del muelle" />
```

El texto dice **qué muestra** la foto, corto, como se lo contarías a alguien por teléfono.

#### Desafío
Agregale a la foto del faro la descripción **El faro rojo del muelle**.

#### Pasos
1. En la segunda `Image`, agregá `accessibilityLabel="El faro rojo del muelle"`.
2. Tocá **Ejecutar** y mirá qué dice `accesible`.

#### Estado
```
accesible
```

#### Código inicial
```tsx
import { View, Image } from 'react-native';

const BARCA = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="%230369a1"/></svg>';
const FARO = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="%23ef4444"/></svg>';

export default function Fotos() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Image source={{ uri: BARCA }} style={{ width: 120, height: 80 }} accessibilityLabel="La barca de los mellizos" />
      <Image source={{ uri: FARO }} style={{ width: 120, height: 80 }} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
accesible: imagen "La barca de los mellizos"
accesible: imagen "El faro rojo del muelle"
```

#### Solución
```tsx
import { View, Image } from 'react-native';

const BARCA = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="%230369a1"/></svg>';
const FARO = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="%23ef4444"/></svg>';

export default function Fotos() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Image source={{ uri: BARCA }} style={{ width: 120, height: 80 }} accessibilityLabel="La barca de los mellizos" />
      <Image source={{ uri: FARO }} style={{ width: 120, height: 80 }} accessibilityLabel="El faro rojo del muelle" />
    </View>
  );
}
```

#### Al superarla
*Imagen: el faro rojo del muelle.* Anselmo sonríe, y por primera vez en la tarde parece contento de verdad. —Mi faro —dice—. Hace años que no lo veía en un espejo.

#### Imagen
- La piedra de Anselmo; a lo lejos, sobre el mar, apenas se ve el Faro del Muelle, rojo y blanco.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) acerca el espejo a la oreja, emocionado; en el espejo, la foto de un faro rojo.
- Vex agachada a su lado; Gheco señala el faro de verdad, allá lejos.

### Micro-misión R04-N04-P5 · No hablar encima

```meta
lugar: La Isla del Dragón, la piedra de Anselmo
personajes: Vex, Gheco, Anselmo, Mareo
carta: disabled mientras habla | disabled={hablando} · el botón no hace nada hasta que onDone lo vuelve a habilitar · TalkBack dice «desactivado»
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
Mareo toca **Leer** dos veces seguidas y el espejo empieza a decir el parte dos veces, una encima de la otra. Anselmo se tapa las orejas. —¡De a uno, que no es una feria!

#### Gheco sugiere
Mientras habla, el botón tiene que **esperar**. El estado `hablando` ya está: se pone en `true` al empezar y en `false` en `onDone`. Falta que el `Pressable` lo use con **`disabled`**:

```tsx
<Pressable onPress={leer} disabled={hablando} …>
```

Con `disabled` en `true`, tocarlo no hace nada (y TalkBack dice que está desactivado).

#### Desafío
Que el botón **Leer** no se pueda tocar mientras el espejo habla.

#### Pasos
1. En el `Pressable`, agregá `disabled={hablando}`.
2. Tocá **Ejecutar**: Mareo toca **Leer**, otra vez enseguida, y otra cuando ya terminó. En `voz` tiene que haber **dos** partes, no tres.

#### Eventos
```
tocar "Leer"
esperar 100
tocar "Leer"
esperar 3000
tocar "Leer"
```

#### Estado
```
voz
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Speech from 'expo-speech';

export default function Parte() {
  const [hablando, setHablando] = useState(false);

  function leer() {
    setHablando(true);
    Speech.speak('Viento del sur', { language: 'es-AR', onDone: () => setHablando(false) });
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={leer} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Leer</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
voz: Viento del sur
voz: Viento del sur
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Speech from 'expo-speech';

export default function Parte() {
  const [hablando, setHablando] = useState(false);

  function leer() {
    setHablando(true);
    Speech.speak('Viento del sur', { language: 'es-AR', onDone: () => setHablando(false) });
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={leer} disabled={hablando} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Leer</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Viento del sur.* Mareo toca otra vez, apurado, y el espejo no le hace caso hasta terminar. Recién después: *Viento del sur*. Anselmo se destapa las orejas. —Así sí. Este espejo tiene modales.

Le devuelve el espejo a Vex y señala la cumbre. —El Dragón no habla —dice—. Pero escucha. Seguí subiendo.

#### Imagen
- La piedra de Anselmo en la ladera, con la cumbre de la montaña entre nubes y el brillo del Dragón cada vez más cerca.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón) aprieta el espejo con impaciencia; Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) le apoya una mano en el hombro, tranquilo.
- Vex mira hacia la cumbre; Gheco hace «shhh» con un dedo.

## R04-N05 · Pedir permiso: la cámara y la ubicación

```meta
tipo: tema
padre: R04-N04
precio: 10
criatura: orco
temas: rn.nativo
usa: react.native, react.estado, js.fetch
```

### Crónica

Más arriba, el camino se abre en una explanada llena de escamas caídas. Bruma está ahí, con la mochila a la espalda: cruzó los puentes para alcanzarlos. —¡Llegué! —dice, sin aire—. Traigo un encargo: los de las islas quieren saber **dónde** está el Dragón y **cómo** es. Fotos y un mapa.

Levanta su espejo para sacar una foto, y en la pantalla aparece un cartel: *¿Permitir que la app use la cámara?*

—Siempre pregunta —se queja—. ¿No puede sacar la foto y listo?

—No —dice Reacta—. La cámara y el lugar donde estás son **tuyos**. Una app no los toca sin pedir permiso. Y si le dicen que no, tiene que seguir andando igual.

### Objetivos

- Entender qué es un **permiso** y por qué el celular pregunta antes de dar la cámara o la ubicación.
- Pedir permiso (`requestCameraPermissionsAsync`, `requestForegroundPermissionsAsync`) y hacer algo distinto si dicen que no.
- Sacar una foto con **`expo-image-picker`** y mostrarla, y no romperse si la cancelan.
- Saber dónde está el celular con **`expo-location`** y pasar las coordenadas a un nombre de lugar.

### Antes de empezar

- La voz del espejo (R04-N04).
- `async` y `await` (R03): esperar algo que tarda, como un pedido al Puerto.

### Explicación

#### Los permisos
Hay cosas del celular que son **privadas**: la cámara, el micrófono, las fotos, el lugar donde estás, los avisos. Antes de usarlas, la app **pide permiso**, y el celular le muestra a la persona un cartel con dos botones: **Permitir** y **No permitir**. Lo que conteste queda guardado; la próxima vez no vuelve a preguntar.

Pedir un permiso **tarda** (hay que esperar que la persona toque un botón), así que se usa `await` adentro de una función `async`:

```tsx
const { status } = await ImagePicker.requestCameraPermissionsAsync();
if (status === 'granted') { … } else { … }
```

- `status` es la respuesta: `'granted'` es «permitido» (*granted*, «concedido»); `'denied'`, «no permitido».
- `const { status } = …` saca `status` de lo que devuelve (que trae más datos).

**Si dicen que no**, la app no se rompe: explica para qué lo necesitaba y sigue andando con lo demás.

#### La cámara: expo-image-picker
```tsx
import * as ImagePicker from 'expo-image-picker';

const resultado = await ImagePicker.launchCameraAsync();
if (!resultado.canceled) setFoto(resultado.assets[0].uri);
```

- `launchCameraAsync` abre la cámara y espera.
- Si la persona se arrepiente, `resultado.canceled` es `true` (*canceled*, «cancelado») y no hay foto.
- Si no, `resultado.assets` es una lista de fotos (*assets*, «archivos»); la primera es `assets[0]`, y su **`uri`** es la dirección de la foto, para ponerla en un `<Image source={{ uri: foto }} />`.

#### La ubicación: expo-location
```tsx
import * as Location from 'expo-location';

const { status } = await Location.requestForegroundPermissionsAsync();
const posicion = await Location.getCurrentPositionAsync();
posicion.coords.latitude   // -29.4131
posicion.coords.longitude  // -66.8558
```

La **latitud** y la **longitud** son dos números que dicen dónde estás en el planeta (como las coordenadas de una batalla naval). `requestForegroundPermissionsAsync` pide permiso para saber la ubicación **mientras la app está abierta** (*foreground*, «en primer plano»).

Con **`Location.reverseGeocodeAsync(posicion.coords)`** esos números se pasan a una **dirección** (calle, ciudad, país). Devuelve una **lista** de lugares; el primero es el más cercano.

#### Para comprobar
En la caja, los carteles de permiso aparecen en el celular de mentira y se tocan con `tocar "Permitir"` o `tocar "No permitir"`. La cámara saca siempre la misma foto, la de un faro (se toca `"Sacar foto"` o `"Cancelar"`). La ubicación es siempre la misma: la **plaza 25 de Mayo de La Rioja**, del otro lado del espejo. El Estado `permisos` dice qué se pidió y qué contestaron.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function Explanada() {
  const [foto, setFoto] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');

  async function sacar() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      setAviso('Sin la cámara no puedo sacar la foto del Dragón');
      return;
    }
    const resultado = await ImagePicker.launchCameraAsync();
    if (!resultado.canceled) setFoto(resultado.assets[0].uri);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={sacar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Abrir la cámara</Text>
      </Pressable>
      {foto && <Image source={{ uri: foto }} style={{ width: 150, height: 200 }} accessibilityLabel="La foto que sacaste" />}
      <Text>{aviso}</Text>
    </View>
  );
}
```

### ¿Para qué sirve?

Casi toda app usa algo privado: las de mensajes, la cámara y el micrófono; las de mapas y delivery, la ubicación; las de fotos, la galería. Pedir permiso bien (en el momento justo, explicando para qué) hace que la gente **confíe** en la app. Y una app que se rompe cuando le dicen que no, la desinstalan.

### Errores habituales

**Orco: usar antes de pedir.** `launchCameraAsync` sin haber pedido el permiso falla. Primero `request…PermissionsAsync`, después la cámara.

**Suponer que dijeron que sí.** Si no se mira `status`, la app sigue como si tuviera la cámara y se rompe más adelante. Siempre un `if` con su `else`.

**Olvidarse de `canceled`.** Si la persona cierra la cámara, `assets` es `null`, y `assets[0]` rompe la app.

**Pedir todo al abrir.** Pedir la cámara, la ubicación y los avisos apenas abre la app asusta. Se pide **cuando hace falta**: la cámara, al tocar «Sacar foto».

### Referencias

- [Permisos en Expo](https://docs.expo.dev/guides/permissions/) (en inglés).
- [Expo ImagePicker](https://docs.expo.dev/versions/latest/sdk/imagepicker/) (en inglés).
- [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/) (en inglés).

### Micro-misión R04-N05-P1 · ¿Puedo usar la cámara?

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Bruma
carta: pedir un permiso | const { status } = await ImagePicker.requestCameraPermissionsAsync() · 'granted' es «permitido» · se pide antes de usar la cámara
recompensa: xp 10, oro 10
```

#### Escena
Bruma tiene el espejo listo. —Primero preguntale —dice Reacta—. Con educación.

#### Gheco sugiere
Se pide el permiso con **`requestCameraPermissionsAsync`**, de `expo-image-picker`. Tarda (hay que esperar que Bruma conteste), así que va con **`await`**, y la función tiene que ser **`async`**:

```tsx
async function pedir() {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status === 'granted') setCamara('Cámara lista');
}
```

`status` es la respuesta: `'granted'` quiere decir «permitido».

#### Desafío
Al tocar **Pedir la cámara**, pedí el permiso y, si lo dan, que el cartel diga **Cámara lista**.

#### Pasos
1. Agregale `async` a `function pedir()`: `async function pedir()`.
2. Adentro, en lugar del comentario, escribí las dos líneas de arriba.
3. Tocá **Ejecutar**: aparece el cartel del permiso y Bruma toca **Permitir**.

#### Eventos
```
tocar "Pedir la cámara"
tocar "Permitir"
```

#### Estado
```
permisos
#camara
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function Explanada() {
  const [camara, setCamara] = useState('Sin cámara');

  function pedir() {
    // acá: pedí el permiso de la cámara y, si lo dan, «Cámara lista»
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={pedir} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Pedir la cámara</Text>
      </Pressable>
      <Text nativeID="camara">{camara}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
permisos: cámara sí
#camara: Cámara lista
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function Explanada() {
  const [camara, setCamara] = useState('Sin cámara');

  async function pedir() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status === 'granted') setCamara('Cámara lista');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={pedir} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Pedir la cámara</Text>
      </Pressable>
      <Text nativeID="camara">{camara}</Text>
    </View>
  );
}
```

#### Al superarla
*¿Permitir que la app use la cámara?* Bruma toca **Permitir** y el espejo contesta *Cámara lista*. —Bueno —admite—. Así es más amable.

#### Imagen
- La Isla del Dragón: una explanada en lo alto de la montaña, cubierta de escamas-espejo caídas, con la cumbre y las nubes muy cerca.
- Bruma (chica de 14 años, campera impermeable cerrada gris perla con capucha, bufanda celeste, botas de goma, una mochila con un espejo atado) mira su espejo, donde aparece un cartel con dos botones.
- Vex a su lado (capa larga de neón, hueco oscuro en el pecho, el espejo latiendo rosado en la mano); Gheco señala el botón «Permitir».

### Micro-misión R04-N05-P2 · Si dicen que no

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Bruma, Reacta
carta: permiso negado | if (status === 'granted') { … } else { setCamara('Sin la cámara no hay foto, pero podés seguir') } · la app explica y sigue andando
recompensa: xp 10, oro 10
```

#### Escena
—¿Y si le digo que **no**? —pregunta Bruma, y toca **No permitir**. El espejo se queda callado: el cartel sigue diciendo *Sin cámara*, sin explicar nada.

#### Gheco sugiere
Si no dan el permiso, la app tiene que **decir algo**: para qué lo quería y que se puede seguir sin eso. Va en el **`else`** del `if`:

```tsx
if (status === 'granted') {
  setCamara('Cámara lista');
} else {
  setCamara('Sin la cámara no hay foto, pero podés seguir');
}
```

#### Desafío
Si dicen que no, que el cartel diga **Sin la cámara no hay foto, pero podés seguir**.

#### Pasos
1. Pasá el `if` a llaves `{ … }` y agregale el `else` de arriba.
2. Tocá **Ejecutar**: esta vez Bruma toca **No permitir**.

#### Eventos
```
tocar "Pedir la cámara"
tocar "No permitir"
```

#### Estado
```
permisos
#camara
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function Explanada() {
  const [camara, setCamara] = useState('Sin cámara');

  async function pedir() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status === 'granted') setCamara('Cámara lista');
    // acá: y si no, explicá
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={pedir} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Pedir la cámara</Text>
      </Pressable>
      <Text nativeID="camara">{camara}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
permisos: cámara no
#camara: Sin la cámara no hay foto, pero podés seguir
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function Explanada() {
  const [camara, setCamara] = useState('Sin cámara');

  async function pedir() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status === 'granted') {
      setCamara('Cámara lista');
    } else {
      setCamara('Sin la cámara no hay foto, pero podés seguir');
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={pedir} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Pedir la cámara</Text>
      </Pressable>
      <Text nativeID="camara">{camara}</Text>
    </View>
  );
}
```

#### Al superarla
*Sin la cámara no hay foto, pero podés seguir.* Bruma asiente, conforme. —Eso. Que no me ruegue, pero que me diga para qué era.

#### Imagen
- La explanada de las escamas, con viento que levanta la bufanda de Bruma.
- Bruma (campera gris perla cerrada, bufanda celeste) con el dedo sobre el botón «No permitir», mirando a Reacta con una ceja levantada; Reacta (araña de cristal celeste) asiente.
- Vex sostiene el espejo con el cartel explicando; Gheco con los brazos cruzados, de acuerdo.

### Micro-misión R04-N05-P3 · La foto del Dragón

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Bruma
carta: sacar una foto | const resultado = await ImagePicker.launchCameraAsync() · if (!resultado.canceled) setFoto(resultado.assets[0].uri) · <Image source={{ uri: foto }} />
recompensa: xp 10, oro 10
```

#### Escena
Con el permiso dado, Bruma apunta a la cumbre. Entre las nubes se ve una escama gigante. —Ahora sí: la foto.

#### Gheco sugiere
**`launchCameraAsync`** abre la cámara y espera la foto. Lo que devuelve trae una lista, **`assets`**; la primera foto es `assets[0]`, y su **`uri`** es la dirección para mostrarla.

Pero si la persona cierra la cámara sin sacar nada, **no hay** lista (`assets` vale `null`) y `assets[0]` rompería la app. TypeScript no te deja olvidarlo: hay que preguntar antes si **no** la cancelaron (`!` quiere decir «no»):

```tsx
const resultado = await ImagePicker.launchCameraAsync();
if (!resultado.canceled) setFoto(resultado.assets[0].uri);
```

La `Image` de abajo ya muestra `foto` cuando tiene algo (`{foto && …}`).

#### Desafío
Después del permiso, abrí la cámara y guardá la foto en `foto`.

#### Pasos
1. Adentro del `if` de `sacar`, en lugar del comentario, escribí las dos líneas de arriba.
2. Tocá **Ejecutar**: Bruma toca **Abrir la cámara**, **Permitir** y después **Sacar foto**.

#### Eventos
```
tocar "Abrir la cámara"
tocar "Permitir"
tocar "Sacar foto"
```

#### Estado
```
accesible
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function Explanada() {
  const [foto, setFoto] = useState<string | null>(null);

  async function sacar() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status === 'granted') {
      // acá: abrí la cámara y guardá la foto
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={sacar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Abrir la cámara</Text>
      </Pressable>
      {foto && <Image source={{ uri: foto }} style={{ width: 150, height: 200 }} accessibilityLabel="La foto del Dragón" />}
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
accesible: botón "Abrir la cámara"
accesible: imagen "La foto del Dragón"
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function Explanada() {
  const [foto, setFoto] = useState<string | null>(null);

  async function sacar() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status === 'granted') {
      const resultado = await ImagePicker.launchCameraAsync();
      if (!resultado.canceled) setFoto(resultado.assets[0].uri);
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={sacar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Abrir la cámara</Text>
      </Pressable>
      {foto && <Image source={{ uri: foto }} style={{ width: 150, height: 200 }} accessibilityLabel="La foto del Dragón" />}
    </View>
  );
}
```

#### Al superarla
*Clic.* En el espejo aparece la foto. Bruma la mira, extrañada: es un **faro**. —¿Un faro? Yo apunté al Dragón… —Las escamas del Dragón son espejos —dice Reacta—: muestran lo que el Dragón **cuida**.

#### Imagen
- La explanada; en lo alto, entre las nubes, una escama gigante del Dragón refleja la imagen de un faro rojo y blanco.
- Bruma (campera gris perla cerrada, bufanda celeste) apunta el espejo hacia arriba; en su pantalla, la foto de un faro.
- Vex mira la escama gigante con atención; Gheco se rasca la cabeza.

### Micro-misión R04-N05-P4 · La foto que no se sacó

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Bruma
carta: canceled | if (resultado.canceled) { … } else { … } · la persona cerró la cámara sin sacar foto · la app lo dice
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Bruma abre la cámara, se arrepiente y toca **Cancelar**. El espejo no dice nada. —¿Y? ¿Sacó o no sacó? —pregunta—. No sé si me arrepentí a tiempo.

#### Gheco sugiere
(Arriba, `status !== 'granted'` quiere decir «el permiso es **distinto** de permitido»: si no lo dan, `return` corta ahí.)

Si la persona **cancela**, `resultado.canceled` es `true`. Ahora la app no hace nada en ese caso, y Bruma se queda sin saber. Con un `if` y su `else`, cada caso hace lo suyo:

```tsx
if (resultado.canceled) {
  setAviso('No sacaste ninguna foto');
} else {
  setFoto(resultado.assets[0].uri);
}
```

#### Desafío
Si cancelan, que el aviso diga **No sacaste ninguna foto**.

#### Pasos
1. Cambiá el `if (!resultado.canceled) setFoto(…)` por el `if` con su `else` de arriba.
2. Tocá **Ejecutar**: Bruma abre la cámara, permite y toca **Cancelar**.

#### Eventos
```
tocar "Abrir la cámara"
tocar "Permitir"
tocar "Cancelar"
```

#### Estado
```
#aviso
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function Explanada() {
  const [foto, setFoto] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');

  async function sacar() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (!resultado.canceled) setFoto(resultado.assets[0].uri);
    // acá: y si canceló, avisá
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={sacar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Abrir la cámara</Text>
      </Pressable>
      {foto && <Image source={{ uri: foto }} style={{ width: 150, height: 200 }} accessibilityLabel="La foto del Dragón" />}
      <Text nativeID="aviso">{aviso}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#aviso: No sacaste ninguna foto
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function Explanada() {
  const [foto, setFoto] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');

  async function sacar() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (resultado.canceled) {
      setAviso('No sacaste ninguna foto');
    } else {
      setFoto(resultado.assets[0].uri);
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={sacar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Abrir la cámara</Text>
      </Pressable>
      {foto && <Image source={{ uri: foto }} style={{ width: 150, height: 200 }} accessibilityLabel="La foto del Dragón" />}
      <Text nativeID="aviso">{aviso}</Text>
    </View>
  );
}
```

#### Al superarla
*No sacaste ninguna foto.* Bruma se ríe. —Ahora me puedo arrepentir tranquila, y el espejo me lo dice.

#### Imagen
- La explanada de las escamas, con nubes bajas que pasan rozando el suelo.
- Bruma (campera gris perla cerrada, bufanda celeste) se ríe con el espejo en la mano, donde se lee un aviso tranquilo.
- Vex sonríe; Gheco le guiña un ojo.

### Micro-misión R04-N05-P5 · ¿Dónde estamos?

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Bruma
carta: Location.getCurrentPositionAsync | const posicion = await Location.getCurrentPositionAsync() · posicion.coords.latitude y longitude · antes, requestForegroundPermissionsAsync
recompensa: xp 10, oro 10
```

#### Escena
—Ahora el mapa —dice Bruma—. Las islas quieren saber dónde está el Dragón. Mi espejo tiene **GPS**, pero nunca lo usé.

#### Gheco sugiere
El **GPS** dice dónde está el celular con dos números: la **latitud** y la **longitud**. Con `expo-location`, primero el permiso (como la cámara) y después la posición:

```tsx
const { status } = await Location.requestForegroundPermissionsAsync();
if (status !== 'granted') return;
const posicion = await Location.getCurrentPositionAsync();
setLugar(`Estamos en ${posicion.coords.latitude.toFixed(2)}, ${posicion.coords.longitude.toFixed(2)}`);
```

**`toFixed(2)`** deja el número con **dos decimales** (`-29.4131` pasa a `-29.41`): para un mapa alcanza.

#### Desafío
Al tocar **Dónde estamos**, que el cartel diga la latitud y la longitud con dos decimales.

#### Pasos
1. Adentro de `buscar`, en lugar del comentario, escribí las cuatro líneas de arriba.
2. Tocá **Ejecutar**: Bruma toca **Dónde estamos** y **Permitir**.

#### Eventos
```
tocar "Dónde estamos"
tocar "Permitir"
```

#### Estado
```
permisos
#lugar
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Location from 'expo-location';

export default function Mapa() {
  const [lugar, setLugar] = useState('Sin ubicación');

  async function buscar() {
    // acá: el permiso, la posición y el cartel
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Dónde estamos</Text>
      </Pressable>
      <Text nativeID="lugar">{lugar}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
permisos: ubicación sí
#lugar: Estamos en -29.41, -66.86
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Location from 'expo-location';

export default function Mapa() {
  const [lugar, setLugar] = useState('Sin ubicación');

  async function buscar() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const posicion = await Location.getCurrentPositionAsync();
    setLugar(`Estamos en ${posicion.coords.latitude.toFixed(2)}, ${posicion.coords.longitude.toFixed(2)}`);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Dónde estamos</Text>
      </Pressable>
      <Text nativeID="lugar">{lugar}</Text>
    </View>
  );
}
```

#### Al superarla
*Estamos en -29.41, -66.86.* Bruma lo anota en su mapa de papel y frunce la frente. —Qué raro. Esos números no son del Archipiélago.

#### Imagen
- La explanada de las escamas; Bruma tiene un mapa de papel desplegado sobre una piedra, sujeto con escamas para que no se vuele.
- Bruma (campera gris perla cerrada, bufanda celeste, botas de goma) anota números en el mapa con un lápiz, con la frente fruncida.
- Vex sostiene el espejo con dos números en la pantalla; Gheco sostiene una punta del mapa.

### Micro-misión R04-N05-P6 · El lugar con nombre

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Bruma, Reacta
carta: Location.reverseGeocodeAsync | const [direccion] = await Location.reverseGeocodeAsync(posicion.coords) · de números a calle, ciudad y país · devuelve una lista: el primero es el más cercano
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
—Con números no lo entiende nadie en las islas —dice Bruma—. ¿El espejo no sabe el **nombre** del lugar?

#### Gheco sugiere
**`reverseGeocodeAsync`** pasa las coordenadas a una **dirección** (calle, ciudad, país). Devuelve una **lista**, y con `const [direccion] = …` se toma la primera (la más cercana):

```tsx
const [direccion] = await Location.reverseGeocodeAsync(posicion.coords);
setLugar(`Estamos en ${direccion.name}, ${direccion.city}`);
```

`name` es el nombre del lugar y `city`, la ciudad.

#### Desafío
Que el cartel diga el nombre del lugar y la ciudad.

#### Pasos
1. Debajo de `getCurrentPositionAsync`, escribí el `reverseGeocodeAsync` de arriba.
2. Cambiá el `setLugar` por el nuevo, con `direccion.name` y `direccion.city`.
3. Tocá **Ejecutar**.

#### Eventos
```
tocar "Dónde estamos"
tocar "Permitir"
```

#### Estado
```
#lugar
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Location from 'expo-location';

export default function Mapa() {
  const [lugar, setLugar] = useState('Sin ubicación');

  async function buscar() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const posicion = await Location.getCurrentPositionAsync();
    // acá: pasá las coordenadas a una dirección
    setLugar(`Estamos en ${posicion.coords.latitude.toFixed(2)}, ${posicion.coords.longitude.toFixed(2)}`);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Dónde estamos</Text>
      </Pressable>
      <Text nativeID="lugar">{lugar}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#lugar: Estamos en Plaza 25 de Mayo, La Rioja
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Location from 'expo-location';

export default function Mapa() {
  const [lugar, setLugar] = useState('Sin ubicación');

  async function buscar() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const posicion = await Location.getCurrentPositionAsync();
    const [direccion] = await Location.reverseGeocodeAsync(posicion.coords);
    setLugar(`Estamos en ${direccion.name}, ${direccion.city}`);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={buscar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Dónde estamos</Text>
      </Pressable>
      <Text nativeID="lugar">{lugar}</Text>
    </View>
  );
}
```

#### Al superarla
*Estamos en Plaza 25 de Mayo, La Rioja.* Bruma se queda mirando. —¿La Rioja? No hay ninguna isla que se llame así.

Reacta sonríe con todos los ojos. —Las escamas del Dragón son espejos —dice—. Y del otro lado de **todos** los espejos hay alguien que los está mirando. Quizás, ahora mismo, desde una plaza.

#### Imagen
- La explanada de las escamas; en una escama-espejo grande, como en una ventana, se ve una plaza con palmeras y una catedral, de día.
- Bruma (campera gris perla cerrada, bufanda celeste) mira la escama con la boca abierta; Reacta (araña de cristal celeste) cuelga a su lado, divertida.
- Vex toca el vidrio de la escama con la punta de los dedos; Gheco saluda hacia la plaza.

## R04-N06 · Avisos que llegan solos

```meta
tipo: tema
padre: R04-N05
precio: 10
criatura: troll
temas: rn.nativo
usa: react.native, react.estado, react.efectos, js.fetch
```

### Crónica

Anselmo alcanza al grupo en la explanada, apoyado en un bastón de madera de barco. Mira el mar, allá abajo, y se pone serio. —La marea sube rápido en esta isla —dice—. Si no bajamos a tiempo, el bote se va solo. En el faro tengo una campana que suena cuando la marea está alta. Acá no tengo nada.

—Tu espejo puede ser la campana —dice Vex—. Aunque esté guardado en el bolsillo.

—Eso es un **aviso** —dice Reacta—. Los que aparecen arriba de todo, con la app cerrada.

### Objetivos

- Mostrar un **aviso** (una notificación) con **`expo-notifications`**, después de pedir permiso.
- Programarlo para **más tarde** (en tantos segundos).
- No avisar si no dieron permiso, y **cancelar** un aviso que ya no hace falta.
- Enterarse, adentro de la app, de que llegó un aviso.

### Antes de empezar

- Pedir permiso (R04-N05).
- `useRef` (React, R04) y `useEffect` con su limpieza.

### Explicación

#### Qué es un aviso
Un **aviso** (en inglés, *notification*) es el cartelito que aparece arriba de la pantalla del celular: *Tenés un mensaje*, *Tu pedido está en camino*. Aparece **aunque la app esté cerrada**. Como molesta, también necesita **permiso**.

Hay dos clases:
- **Locales**: los programa la misma app en el celular («avisame en 10 minutos»). Son los de este nodo.
- **Remotos** (*push*): los manda un servidor desde lejos («te escribió Bruma»). Se arman con lo mismo, más un servidor.

#### Programar un aviso
```tsx
import * as Notifications from 'expo-notifications';

const { status } = await Notifications.requestPermissionsAsync();
if (status !== 'granted') return;

const id = await Notifications.scheduleNotificationAsync({
  content: { title: 'Marea alta', body: 'Subí el bote' },
  trigger: null,
});
```

- `content` es lo que dice el aviso: `title` (el título) y `body` (el texto).
- `trigger` es **cuándo** (*trigger*, «gatillo»): con `null`, ya. Para más tarde:

```tsx
trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
```

(`TIME_INTERVAL` quiere decir «dentro de un rato»: los segundos que diga `seconds`.)

- `scheduleNotificationAsync` devuelve un **`id`** (un nombre para ese aviso). Con él se puede **cancelar** antes de que llegue: `Notifications.cancelScheduledNotificationAsync(id)`.

#### Enterarse de que llegó
Si la app está abierta, puede **escuchar** los avisos que llegan, igual que el acelerómetro:

```tsx
useEffect(() => {
  const escucha = Notifications.addNotificationReceivedListener((aviso) => {
    setUltimo(aviso.request.content.title);
  });
  return () => escucha.remove();
}, []);
```

#### Para comprobar
En la caja, los avisos aparecen arriba del celular de mentira. El Estado `notificaciones` dice cuáles llegaron (*título: texto*) y cuántos están **esperando**.

### Código de ejemplo

```tsx
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Campana() {
  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Marea alta', body: 'Subí el bote' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
    });
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisame en 5 segundos</Text>
      </Pressable>
    </View>
  );
}
```

### ¿Para qué sirve?

Los avisos traen a la gente de vuelta a la app en el momento justo: el despertador, el recordatorio de un remedio, *tu turno es mañana*, *se termina la oferta*. Bien usados, ayudan; usados de más, la gente los apaga (o borra la app).

### Errores habituales

**Troll: avisar de más.** Un aviso cada cinco minutos es spam. Se avisa poco y cuando importa.

**No pedir permiso.** Sin permiso, el aviso no aparece (y la app no se entera, si no mira `status`).

**Perder el `id`.** Si no se guarda lo que devuelve `scheduleNotificationAsync`, después no hay forma de cancelar ese aviso.

**Escuchar sin dejar de escuchar.** Como con el acelerómetro: `addNotificationReceivedListener` va con su `remove()` en la limpieza.

### Referencias

- [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) (en inglés).
- [Avisos locales y remotos](https://docs.expo.dev/push-notifications/overview/) (en inglés).

### Micro-misión R04-N06-P1 · La campana del bolsillo

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Anselmo
carta: scheduleNotificationAsync | Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: null }) · un aviso arriba de la pantalla · null: ya
recompensa: xp 10, oro 10
```

#### Escena
—Probemos la campana —dice Anselmo—. Que suene ahora, para ver cómo es.

#### Gheco sugiere
El permiso ya se pide en `avisar`. Si lo dan, se **programa** el aviso con `scheduleNotificationAsync`, con su `content` (título y texto) y su `trigger` (cuándo; `null` es ya):

```tsx
await Notifications.scheduleNotificationAsync({
  content: { title: 'Marea alta', body: 'Subí el bote' },
  trigger: null,
});
```

#### Desafío
Después del permiso, mostrá el aviso **Marea alta** con el texto **Subí el bote**.

#### Pasos
1. Adentro de `avisar`, debajo del `if`, escribí el `scheduleNotificationAsync` de arriba.
2. Tocá **Ejecutar**: Anselmo toca **Probar la campana** y **Permitir**.

#### Eventos
```
tocar "Probar la campana"
tocar "Permitir"
esperar 100
```

#### Estado
```
permisos
notificaciones
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Campana() {
  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    // acá: el aviso «Marea alta», «Subí el bote», ya
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Probar la campana</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
permisos: avisos sí
notificaciones: Marea alta: Subí el bote
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Campana() {
  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Marea alta', body: 'Subí el bote' },
      trigger: null,
    });
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Probar la campana</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
Arriba del espejo baja un cartelito: **Marea alta** · *Subí el bote*. Anselmo lo mira con los ojos entrecerrados y asiente. —Suena más bajito que mi campana. Pero suena.

#### Imagen
- La explanada de las escamas; abajo, lejos, el mar y el bote de los mellizos amarrado en la playa.
- Anselmo (señor de unos 70 años, barba blanca corta, gorra de lana azul, pulóver de cuello alto, impermeable amarillo cerrado, bastón de madera de barco) mira de cerca un espejo con un cartelito arriba de la pantalla.
- Vex sostiene el espejo; Gheco hace sonar una campanita imaginaria.

### Micro-misión R04-N06-P2 · Avisame más tarde

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Anselmo
carta: aviso para más tarde | trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 } · llega dentro de 5 segundos, aunque la app esté cerrada
recompensa: xp 10, oro 10
```

#### Escena
—Una campana que suena ahora no me sirve —dice Anselmo—. Quiero que suene **cuando** suba la marea. En la isla, eso es dentro de un rato.

#### Gheco sugiere
Para que llegue **más tarde**, el `trigger` dice cuánto esperar:

```tsx
trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
```

`TIME_INTERVAL` es «dentro de un rato» y `seconds`, cuántos segundos. (En el Archipiélago la marea sube en 5 segundos: en la caja el tiempo pasa rápido.)

#### Desafío
Programá el aviso para dentro de 5 segundos.

#### Pasos
1. Cambiá `trigger: null` por el `trigger` de arriba.
2. Tocá **Ejecutar**: a los 3 segundos, el aviso todavía tiene que estar **esperando**.

#### Eventos
```
tocar "Avisar con la marea"
tocar "Permitir"
esperar 3000
```

#### Estado
```
notificaciones
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Campana() {
  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Marea alta', body: 'Subí el bote' },
      trigger: null,
    });
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisar con la marea</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
notificaciones: 1 esperando
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Campana() {
  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Marea alta', body: 'Subí el bote' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
    });
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisar con la marea</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
El espejo se queda tranquilo: *1 esperando*. Anselmo se lo guarda en el bolsillo del impermeable y se sienta a mirar el mar. Al rato, desde el bolsillo: *tilín*. **Marea alta.** —Ahí está —dice, y se levanta.

#### Imagen
- La explanada al atardecer; abajo, el mar sube y empieza a tapar la playa.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) sentado en una piedra, con un espejo que brilla en el bolsillo del impermeable.
- Vex de pie a su lado, mirando el mar; Gheco con la oreja pegada al bolsillo de Anselmo.

### Micro-misión R04-N06-P3 · Sin permiso, sin campana

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Anselmo, Mareo
carta: avisos sin permiso | if (status !== 'granted') { setCartel('…'); return; } · sin permiso el aviso no aparece: la app tiene que decirlo
recompensa: xp 10, oro 10
```

#### Escena
Mareo, que no confía en nada, toca **No permitir**. La app no dice nada, y Anselmo se queda esperando una campana que nunca va a sonar.

#### Gheco sugiere
Sin permiso, el aviso **no aparece**. Si la app se queda callada, Anselmo cree que sí. Antes del `return`, hay que **avisar en la pantalla**:

```tsx
if (status !== 'granted') {
  setCartel('Sin permiso no puedo avisarte de la marea');
  return;
}
```

#### Desafío
Si no dan permiso, que el cartel diga **Sin permiso no puedo avisarte de la marea**.

#### Pasos
1. Pasá el `if` a llaves y agregá el `setCartel` antes del `return`.
2. Tocá **Ejecutar**: Mareo toca **No permitir**.

#### Eventos
```
tocar "Avisar con la marea"
tocar "No permitir"
```

#### Estado
```
#cartel
notificaciones
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Campana() {
  const [cartel, setCartel] = useState('');

  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Marea alta', body: 'Subí el bote' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
    });
    setCartel('Te aviso cuando suba');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisar con la marea</Text>
      </Pressable>
      <Text nativeID="cartel">{cartel}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#cartel: Sin permiso no puedo avisarte de la marea
notificaciones: (ninguna)
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Campana() {
  const [cartel, setCartel] = useState('');

  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      setCartel('Sin permiso no puedo avisarte de la marea');
      return;
    }
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Marea alta', body: 'Subí el bote' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
    });
    setCartel('Te aviso cuando suba');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisar con la marea</Text>
      </Pressable>
      <Text nativeID="cartel">{cartel}</Text>
    </View>
  );
}
```

#### Al superarla
*Sin permiso no puedo avisarte de la marea.* Anselmo mira a Mareo por encima de los anteojos. Mareo, colorado, vuelve a abrir el espejo y esta vez toca **Permitir**.

#### Imagen
- La explanada; el mar sigue subiendo, allá abajo.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón), colorado, con el dedo sobre el espejo; Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) lo mira con paciencia.
- Vex se aguanta la risa; Gheco señala el botón «Permitir».

### Micro-misión R04-N06-P4 · Falsa alarma

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Anselmo
carta: cancelar un aviso | const id = await Notifications.scheduleNotificationAsync(…) · después, Notifications.cancelScheduledNotificationAsync(id) · se guarda el id con useRef
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Anselmo mira el cielo. —Cambió el viento: hoy la marea no sube. Si la campana suena igual, voy a bajar corriendo para nada.

#### Gheco sugiere
`scheduleNotificationAsync` devuelve el **`id`** del aviso (su nombre). Si se guarda, después se puede **cancelar** antes de que llegue. Se guarda con `useRef`, porque no hace falta que se vea en la pantalla:

```tsx
aviso.current = await Notifications.scheduleNotificationAsync({ … });
```

Y para cancelarlo:

```tsx
await Notifications.cancelScheduledNotificationAsync(aviso.current);
```

#### Desafío
Guardá el `id` del aviso y, al tocar **Falsa alarma**, cancelalo.

#### Pasos
1. En `avisar`, poné `aviso.current = ` adelante del `await Notifications.scheduleNotificationAsync(…)`.
2. En `cancelar`, en lugar del comentario, escribí el `cancelScheduledNotificationAsync` de arriba.
3. Tocá **Ejecutar**: se programa, se cancela al segundo, y se espera más de 5 segundos. No tiene que llegar nada.

#### Eventos
```
tocar "Avisar con la marea"
tocar "Permitir"
esperar 1000
tocar "Falsa alarma"
esperar 6000
```

#### Estado
```
notificaciones
```

#### Código inicial
```tsx
import { useRef } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Campana() {
  const aviso = useRef('');

  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Marea alta', body: 'Subí el bote' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
    });
  }

  async function cancelar() {
    // acá: cancelá el aviso guardado
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisar con la marea</Text>
      </Pressable>
      <Pressable onPress={cancelar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Falsa alarma</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
notificaciones: (ninguna)
```

#### Solución
```tsx
import { useRef } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Campana() {
  const aviso = useRef('');

  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    aviso.current = await Notifications.scheduleNotificationAsync({
      content: { title: 'Marea alta', body: 'Subí el bote' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
    });
  }

  async function cancelar() {
    await Notifications.cancelScheduledNotificationAsync(aviso.current);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisar con la marea</Text>
      </Pressable>
      <Pressable onPress={cancelar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Falsa alarma</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
Pasan los cinco segundos y la campana no suena. Anselmo se acomoda en la piedra. —Bien. Una campana que sabe callarse vale el doble.

#### Imagen
- La explanada con el cielo despejándose; abajo, el mar quieto.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) se acomoda en la piedra, tranquilo, con el espejo apagado en la mano.
- Vex guarda su espejo; Gheco tapa con las dos manos una campanita imaginaria.

### Micro-misión R04-N06-P5 · Lo que trajo la marea

```meta
lugar: La Isla del Dragón, la explanada de las escamas
personajes: Vex, Gheco, Anselmo, Reacta
carta: addNotificationReceivedListener | Notifications.addNotificationReceivedListener((aviso) => …) · la app abierta se entera de que llegó un aviso · aviso.request.content.title · remove() en la limpieza
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
—Cuando suena la campana —dice Anselmo—, quiero que el espejo **anote** qué aviso llegó, para que quede escrito. Mi bitácora de papel ya no da más.

#### Gheco sugiere
Con la app abierta, se pueden **escuchar** los avisos que llegan, igual que el acelerómetro: en un `useEffect`, y dejando de escuchar en la limpieza:

```tsx
useEffect(() => {
  const escucha = Notifications.addNotificationReceivedListener((aviso) => {
    setUltimo(`Llegó: ${aviso.request.content.title}`);
  });
  return () => escucha.remove();
}, []);
```

El título del aviso está en `aviso.request.content.title` (adentro del aviso, el pedido; adentro del pedido, el contenido).

#### Desafío
Cuando llegue un aviso, que la bitácora diga **Llegó:** y su título.

#### Pasos
1. Adentro del `useEffect`, en lugar del comentario, escribí la escucha de arriba con su `return`.
2. Tocá **Ejecutar**: se programa el aviso y se espera a que llegue.

#### Eventos
```
tocar "Avisar con la marea"
tocar "Permitir"
esperar 6000
```

#### Estado
```
notificaciones
#ultimo
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Bitacora() {
  const [ultimo, setUltimo] = useState('Nada todavía');

  useEffect(() => {
    // acá: escuchá los avisos que llegan
  }, []);

  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Marea alta', body: 'Subí el bote' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
    });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisar con la marea</Text>
      </Pressable>
      <Text nativeID="ultimo">{ultimo}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
notificaciones: Marea alta: Subí el bote
#ultimo: Llegó: Marea alta
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Bitacora() {
  const [ultimo, setUltimo] = useState('Nada todavía');

  useEffect(() => {
    const escucha = Notifications.addNotificationReceivedListener((aviso) => {
      setUltimo(`Llegó: ${aviso.request.content.title}`);
    });
    return () => escucha.remove();
  }, []);

  async function avisar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Marea alta', body: 'Subí el bote' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
    });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={avisar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisar con la marea</Text>
      </Pressable>
      <Text nativeID="ultimo">{ultimo}</Text>
    </View>
  );
}
```

#### Al superarla
*Tilín.* **Marea alta.** Y en el espejo, quedó escrito: *Llegó: Marea alta*. Anselmo guarda su bitácora de papel en el bolsillo, quizás para siempre.

Arriba, en la cumbre, las nubes se abren. El Dragón del Archipiélago está ahí, enorme, enroscado alrededor de la punta de la montaña, con miles de escamas que muestran cosas distintas, todas a la vez. Se mueve a tirones. Y mira, fijo, el espejo de Vex.

—Ya casi —dice Reacta—. Falta una cosa: **probar** que tu espejo hace lo que dice, antes de dárselo a nadie.

#### Imagen
- La cumbre de la montaña con las nubes abriéndose: el Dragón del Archipiélago (un dragón enorme de escamas de espejo, cada escama mostrando algo distinto) enroscado alrededor de la punta, moviéndose a tirones, mirando hacia abajo.
- En la explanada, Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) guarda una libreta de papel en el bolsillo; Reacta (araña de cristal celeste) señala la cumbre con una pata.
- Vex (capa larga de neón, hueco oscuro en el pecho, el espejo latiendo rosado en la mano) levanta la vista hacia el Dragón; Gheco escondido detrás de su pierna.

## R04-N07 · Probar antes de publicar

```meta
tipo: tema
padre: R04-N06
precio: 10
criatura: esqueleto
temas: rn.publicar
usa: react.native, react.pruebas, react.estado, js.fetch
```

### Crónica

Al pie de la cumbre hay un banco de piedra largo, con espejos chicos apoyados uno al lado del otro, como en un taller. Cada uno tiene una etiqueta: *Escama*, *Red*, *Campana*. Reacta se sube al banco.

—Antes de entregarle un espejo a alguien —dice—, lo **pruebo**. No a mano, tocando cada botón cada vez: escribo una **prueba** que toca por mí y me dice si todo sigue andando. En Prismalia ya lo hiciste con las páginas. En un celular es lo mismo, con otro nombre.

Vex se acuerda del Banco de Ensayos del Borde, allá arriba en la ciudad de neón, y sonríe.

### Objetivos

- Escribir pruebas de una app de React Native con la **Testing Library de React Native** y **Jest**.
- Dibujar un componente en la prueba (`render`) y buscar en la pantalla (`screen.getByText`, `queryByText`, `findByText`).
- Tocar (`fireEvent.press`) y escribir (`fireEvent.changeText`) desde la prueba.
- Comprobar que alguien llamó a una función con una **función espía** (`jest.fn`).
- Saber cómo se **publica** una app de Expo en las tiendas (**EAS**).

### Antes de empezar

- Avisos que llegan solos (R04-N06).
- Las pruebas de React (R05-N07): `describe`, `it`, `expect`, buscar en la página.

### Explicación

#### Lo mismo que en React, con nombres de celular
En Prismalia usaste **Testing Library** con `vitest`. En una app de Expo se usan:
- **Jest**, que corre las pruebas (es como `vitest`: de hecho, `vitest` se hizo copiando a Jest). `describe`, `it`, `expect` se importan de **`'@jest/globals'`**.
- La **Testing Library de React Native** (`'@testing-library/react-native'`), que dibuja el componente y busca en la pantalla.

```tsx
import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react-native';
import Red from './Red';

describe('Red', () => {
  it('cuenta los peces', () => {
    render(<Red />);
    fireEvent.press(screen.getByText('Tirar la red'));
    expect(screen.getByText('Peces: 1')).toBeOnTheScreen();
  });
});
```

- **`render(<Red />)`** dibuja el componente (en la caja, adentro del celular de mentira).
- **`screen.getByText('…')`** busca el texto **entero**; si no está, la prueba falla y dice qué hay en la pantalla.
- **`fireEvent.press(pieza)`** la toca, como un dedo (*fire event* es «disparar un evento»). **`fireEvent.changeText(campo, 'Ola')`** escribe en un `TextInput`.
- **`expect(…).toBeOnTheScreen()`**: «está en la pantalla».

#### Buscar lo que no está, y lo que tarda
- **`screen.queryByText('…')`** es como `getBy`, pero si no lo encuentra devuelve **`null`** en lugar de fallar. Sirve para comprobar que algo **no** se ve: `expect(screen.queryByText('Error')).toBeNull()`.
- **`await screen.findByText('…')`** **espera** a que aparezca (por ejemplo, después de un pedido al Puerto). La prueba tiene que ser `async`.

#### La función espía: jest.fn
A veces lo que hay que comprobar es que el componente **llamó** a una función que le pasaron. Para eso se le pasa una **espía**, `jest.fn()`, que anota cada vez que la llaman:

```tsx
const alPescar = jest.fn();
render(<Red alPescar={alPescar} />);
fireEvent.press(screen.getByText('Tirar la red'));
expect(alPescar).toHaveBeenCalledTimes(1);
```

#### Cómo se ve el resultado
Cada prueba sale con **✓** (bien) o **✗** (mal, con lo que se esperaba y lo que había), y al final el resumen: *3 pruebas: 3 bien*.

#### Después de probar: publicar con EAS
Cuando las pruebas pasan, la app está lista para **publicarse**. Expo tiene un servicio para eso: **EAS** (*Expo Application Services*, «los servicios de Expo»). Desde la terminal de la compu:

| Comando | Qué hace |
|---|---|
| `npx eas-cli login` | entrar con tu cuenta de Expo (gratis) |
| `npx eas-cli build --platform android` | arma la app en las compus de Expo y te da el archivo para instalar (un **APK** o un **AAB**) |
| `npx eas-cli submit --platform android` | la sube a Google Play (hace falta una cuenta de desarrollador, que se paga una vez) |
| `npx eas-cli update` | manda un arreglo chico a las apps ya instaladas, sin pasar otra vez por la tienda |

Para iPhone es lo mismo con `--platform ios` (y la cuenta de Apple, que se paga por año). El nombre de la app, su ícono y su versión van en el archivo **`app.json`** del proyecto. En la caja no se puede publicar (no sale a internet): eso se hace con el proyecto en tu compu.

### Código de ejemplo

En un proyecto, `Red` estaría en su archivo (`Red.tsx`) y la prueba en otro (`Red.test.tsx`). Acá van juntos para verlos de una vez.

```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react-native';

function Red({ alPescar }: { alPescar: () => void }) {
  const [peces, setPeces] = useState(0);
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Peces: {peces}</Text>
      <Pressable onPress={() => { setPeces(peces + 1); alPescar(); }} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Tirar la red</Text>
      </Pressable>
    </View>
  );
}

describe('Red', () => {
  it('empieza sin peces', () => {
    render(<Red alPescar={() => {}} />);
    expect(screen.getByText('Peces: 0')).toBeOnTheScreen();
  });

  it('avisa cada vez que pesca', () => {
    const alPescar = jest.fn();
    render(<Red alPescar={alPescar} />);
    fireEvent.press(screen.getByText('Tirar la red'));
    fireEvent.press(screen.getByText('Tirar la red'));
    expect(screen.getByText('Peces: 2')).toBeOnTheScreen();
    expect(alPescar).toHaveBeenCalledTimes(2);
  });
});
```

### ¿Para qué sirve?

Una app crece: cada arreglo puede romper algo que andaba. Las pruebas tocan todos los botones en un segundo, cada vez que cambiás algo, y te avisan **antes** de que la app llegue al celular de nadie. Las tiendas no revisan si tu app anda bien: eso es trabajo tuyo.

### Errores habituales

**Esqueleto: `getBy` para lo que no está.** `getByText` **falla** si no encuentra nada. Para comprobar que algo no se ve, `queryByText` con `toBeNull()`.

**Olvidarse del `await` en `findBy`.** Sin `await`, la prueba sigue sin esperar y compara una promesa, no la pieza.

**Buscar un pedazo del texto.** `getByText('Peces')` no encuentra *Peces: 2*: busca el texto entero, con mayúsculas y todo.

**Probar cómo está hecho, no lo que hace.** Las buenas pruebas tocan y leen como una persona («toco *Tirar la red* y dice *Peces: 1*»), no miran el estado de adentro.

### Referencias

- [Testing Library de React Native](https://callstack.github.io/react-native-testing-library/) (en inglés).
- [Pruebas con Jest en Expo](https://docs.expo.dev/develop/unit-testing/) (en inglés).
- [Publicar con EAS Build](https://docs.expo.dev/build/introduction/) (en inglés).

### Micro-misión R04-N07-P1 · La primera prueba

```meta
lugar: La Isla del Dragón, el banco de pruebas de la cumbre
personajes: Vex, Gheco, Reacta
carta: render y getByText | render(<Escama />) · expect(screen.getByText('…')).toBeOnTheScreen() · de '@testing-library/react-native'
recompensa: xp 10, oro 10
```

#### Escena
Reacta empuja hacia Vex el espejo con la etiqueta *Escama*. —Primero, lo más simple —dice—: que al encenderlo diga lo que tiene que decir.

#### Gheco sugiere
El componente `Escama` está en **Archivos**. Como en Prismalia, **`describe`** junta las pruebas de una pieza e **`it`** es cada prueba, con su nombre. La prueba lo **dibuja** con `render` y **busca** el texto en la pantalla con `screen`:

```tsx
it('muestra su nombre', () => {
  render(<Escama />);
  expect(screen.getByText('Escama del Dragón')).toBeOnTheScreen();
});
```

`toBeOnTheScreen()` quiere decir «está en la pantalla».

#### Desafío
Escribí la prueba **muestra su nombre**.

#### Pasos
1. Adentro del `describe`, en lugar del comentario, escribí el `it` de arriba.
2. Tocá **Ejecutar**: tiene que salir una prueba con ✓.

#### Archivos
Escama.tsx
```tsx
import { View, Text } from 'react-native';

export default function Escama() {
  return (
    <View style={{ padding: 24 }}>
      <Text>Escama del Dragón</Text>
    </View>
  );
}
```

#### Código inicial
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import Escama from './Escama';

describe('Escama', () => {
  // acá: la prueba «muestra su nombre»
});
```

#### Salida esperada
```
✓ Escama › muestra su nombre

1 prueba: 1 bien
```

#### Solución
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import Escama from './Escama';

describe('Escama', () => {
  it('muestra su nombre', () => {
    render(<Escama />);
    expect(screen.getByText('Escama del Dragón')).toBeOnTheScreen();
  });
});
```

#### Al superarla
*✓ Escama › muestra su nombre.* Una lucecita verde se prende sobre el espejo. Reacta mueve una pata, satisfecha. —Uno probado.

#### Imagen
- La cumbre de la Isla del Dragón: un banco de piedra largo con espejos chicos apoyados uno al lado del otro, cada uno con una etiqueta de papel y una lucecita arriba; nubes alrededor.
- Reacta (araña de cristal celeste, ocho patas como agujas de tejer) parada sobre el banco, al lado de un espejo con la luz verde encendida.
- Vex (capa larga de neón, hueco oscuro en el pecho) escribe en su espejo; Gheco mira la luz verde.

### Micro-misión R04-N07-P2 · Tocar desde la prueba

```meta
lugar: La Isla del Dragón, el banco de pruebas de la cumbre
personajes: Vex, Gheco, Mareo
carta: fireEvent.press | fireEvent.press(screen.getByText('Tirar la red')) · la prueba toca como un dedo
recompensa: xp 10, oro 10
```

#### Escena
Mareo trae el espejo *Red*. —Este cuenta los peces. Yo lo pruebo tocando cien veces —dice—. ¿Puede tocar la prueba por mí?

#### Gheco sugiere
**`fireEvent.press`** toca una pieza, como un dedo. Primero se la busca con `screen.getByText`:

```tsx
it('cuenta dos peces', () => {
  render(<Red />);
  fireEvent.press(screen.getByText('Tirar la red'));
  fireEvent.press(screen.getByText('Tirar la red'));
  expect(screen.getByText('Peces: 2')).toBeOnTheScreen();
});
```

#### Desafío
Escribí la prueba **cuenta dos peces**: que dibuje la `Red`, toque dos veces **Tirar la red** y compruebe que diga **Peces: 2**.

#### Pasos
1. Sumá `fireEvent` al `import` de `'@testing-library/react-native'`.
2. Debajo de la primera prueba, en lugar del comentario, escribí el `it` de arriba.
3. Tocá **Ejecutar**: dos pruebas con ✓.

#### Archivos
Red.tsx
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Red() {
  const [peces, setPeces] = useState(0);
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Peces: {peces}</Text>
      <Pressable onPress={() => setPeces(peces + 1)} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Tirar la red</Text>
      </Pressable>
    </View>
  );
}
```

#### Código inicial
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import Red from './Red';

describe('Red', () => {
  it('empieza sin peces', () => {
    render(<Red />);
    expect(screen.getByText('Peces: 0')).toBeOnTheScreen();
  });

  // acá: la prueba «cuenta dos peces»
});
```

#### Salida esperada
```
✓ Red › empieza sin peces
✓ Red › cuenta dos peces

2 pruebas: 2 bien
```

#### Solución
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react-native';
import Red from './Red';

describe('Red', () => {
  it('empieza sin peces', () => {
    render(<Red />);
    expect(screen.getByText('Peces: 0')).toBeOnTheScreen();
  });

  it('cuenta dos peces', () => {
    render(<Red />);
    fireEvent.press(screen.getByText('Tirar la red'));
    fireEvent.press(screen.getByText('Tirar la red'));
    expect(screen.getByText('Peces: 2')).toBeOnTheScreen();
  });
});
```

#### Al superarla
Dos luces verdes. Mareo se mira el dedo, que ya no le duele. —Cien veces, en un segundo —dice—. La prueba es mejor pescadora que yo.

#### Imagen
- El banco de pruebas de la cumbre, con el espejo *Red* y dos lucecitas verdes encendidas arriba.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón) se sopla el dedo índice, aliviado.
- Vex escribe en su espejo; Gheco sostiene un pez de espejo chiquito.

### Micro-misión R04-N07-P3 · Escribir desde la prueba

```meta
lugar: La Isla del Dragón, el banco de pruebas de la cumbre
personajes: Vex, Gheco, Ola
carta: fireEvent.changeText | fireEvent.changeText(screen.getByPlaceholderText('Tu nombre'), 'Ola') · escribe en un TextInput · getByPlaceholderText busca el campo por su texto gris
recompensa: xp 10, oro 10
```

#### Escena
Ola trae el espejo *Saludo*: escribís tu nombre y te saluda. —Una vez puse mi nombre y me dijo *Hola, Mareo* —dice, ofendida—. Quiero estar segura de que no se equivoca.

#### Gheco sugiere
Para **escribir** en un `TextInput` está **`fireEvent.changeText`**. El campo se busca por su texto gris (el `placeholder`) con **`getByPlaceholderText`**:

```tsx
it('saluda por el nombre', () => {
  render(<Saludo />);
  fireEvent.changeText(screen.getByPlaceholderText('Tu nombre'), 'Ola');
  expect(screen.getByText('Hola, Ola')).toBeOnTheScreen();
});
```

#### Desafío
Escribí la prueba **saluda por el nombre**: que escriba **Ola** y compruebe **Hola, Ola**.

#### Pasos
1. Sumá `fireEvent` al `import`.
2. Adentro del `describe`, en lugar del comentario, escribí el `it` de arriba.
3. Tocá **Ejecutar**.

#### Archivos
Saludo.tsx
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

export default function Saludo() {
  const [nombre, setNombre] = useState('');
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput value={nombre} onChangeText={setNombre} placeholder="Tu nombre" style={{ borderWidth: 1, padding: 12 }} />
      {nombre !== '' && <Text>Hola, {nombre}</Text>}
    </View>
  );
}
```

#### Código inicial
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import Saludo from './Saludo';

describe('Saludo', () => {
  // acá: la prueba «saluda por el nombre»
});
```

#### Salida esperada
```
✓ Saludo › saluda por el nombre

1 prueba: 1 bien
```

#### Solución
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react-native';
import Saludo from './Saludo';

describe('Saludo', () => {
  it('saluda por el nombre', () => {
    render(<Saludo />);
    fireEvent.changeText(screen.getByPlaceholderText('Tu nombre'), 'Ola');
    expect(screen.getByText('Hola, Ola')).toBeOnTheScreen();
  });
});
```

#### Al superarla
*✓ Saludo › saluda por el nombre.* Ola asiente, conforme. —Ahora, si alguien lo rompe y me dice *Mareo*, la luz se pone roja antes de que yo me entere.

#### Imagen
- El banco de pruebas de la cumbre; el espejo *Saludo* con un campo de texto y la palabra «Hola» en la pantalla.
- Ola (chica de 10 años, buzo de lana cerrado naranja, gorro con pompón) con los brazos cruzados, mirando la luz verde con cara de «más te vale».
- Vex escribe; Gheco tiene un cartelito con el nombre «Ola».

### Micro-misión R04-N07-P4 · La espía

```meta
lugar: La Isla del Dragón, el banco de pruebas de la cumbre
personajes: Vex, Gheco, Anselmo
carta: jest.fn | const alSonar = jest.fn() · una función espía que anota cada vez que la llaman · expect(alSonar).toHaveBeenCalledTimes(1)
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Anselmo trae el espejo *Campana*: al tocar **Sonar**, le avisa al faro. —¿Cómo sé que de verdad avisó? —pregunta—. El faro está lejos.

#### Gheco sugiere
`Campana` recibe una función, `alSonar`, y la llama al tocar el botón. En la prueba se le pasa una **espía**: **`jest.fn()`**, una función que no hace nada pero **anota** cada vez que la llaman:

```tsx
it('avisa al faro', () => {
  const alSonar = jest.fn();
  render(<Campana alSonar={alSonar} />);
  fireEvent.press(screen.getByText('Sonar'));
  expect(alSonar).toHaveBeenCalledTimes(1);
});
```

`toHaveBeenCalledTimes(1)` es «la llamaron una vez».

#### Desafío
Escribí la prueba **avisa al faro**: que la espía quede llamada una vez.

#### Pasos
1. Sumá `jest` al `import` de `'@jest/globals'`.
2. Adentro del `describe`, en lugar del comentario, escribí el `it` de arriba.
3. Tocá **Ejecutar**.

#### Archivos
Campana.tsx
```tsx
import { View, Text, Pressable } from 'react-native';

export default function Campana({ alSonar }: { alSonar: () => void }) {
  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={alSonar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Sonar</Text>
      </Pressable>
    </View>
  );
}
```

#### Código inicial
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react-native';
import Campana from './Campana';

describe('Campana', () => {
  // acá: la prueba «avisa al faro»
});
```

#### Salida esperada
```
✓ Campana › avisa al faro

1 prueba: 1 bien
```

#### Solución
```tsx
import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react-native';
import Campana from './Campana';

describe('Campana', () => {
  it('avisa al faro', () => {
    const alSonar = jest.fn();
    render(<Campana alSonar={alSonar} />);
    fireEvent.press(screen.getByText('Sonar'));
    expect(alSonar).toHaveBeenCalledTimes(1);
  });
});
```

#### Al superarla
*✓ Campana › avisa al faro.* Anselmo se rasca la barba. —O sea que la espía es como el ayudante que se queda en el faro y anota: *sonó una vez, a tal hora*. —Exacto —dice Gheco.

#### Imagen
- El banco de pruebas de la cumbre; al lado del espejo *Campana*, una figurita chiquita de un vigía con una libreta, que anota.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado, linterna de faro en el cinturón) mira la figurita con curiosidad.
- Vex sonríe; Gheco con una lupa de detective.

### Micro-misión R04-N07-P5 · Lo que no tiene que estar

```meta
lugar: La Isla del Dragón, el banco de pruebas de la cumbre
personajes: Vex, Gheco, Bruma
carta: queryByText | expect(screen.queryByText('Sin señal')).toBeNull() · si no lo encuentra devuelve null (getBy fallaría) · para probar que algo no se ve
recompensa: xp 10, oro 10
```

#### Escena
Bruma trae el espejo *Puente*: con señal, no tiene que mostrar el cartel rojo de *Sin señal*. —Una vez lo mostraba siempre —dice—. Asusté a media isla.

#### Gheco sugiere
`getByText` **falla** si no encuentra el texto, así que no sirve para probar que algo **no** está. Para eso está **`queryByText`**: si no lo encuentra, devuelve **`null`**, y se compara con **`toBeNull()`**:

```tsx
it('con señal no asusta', () => {
  render(<Puente conSenal={true} />);
  expect(screen.queryByText('Sin señal')).toBeNull();
});
```

#### Desafío
Escribí la prueba **con señal no asusta**: que el cartel *Sin señal* no esté.

#### Pasos
1. Debajo de la primera prueba, en lugar del comentario, escribí el `it` de arriba.
2. Tocá **Ejecutar**: dos pruebas con ✓.

#### Archivos
Puente.tsx
```tsx
import { View, Text } from 'react-native';

export default function Puente({ conSenal }: { conSenal: boolean }) {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Puente de Niebla</Text>
      {!conSenal && <Text style={{ color: '#b91c1c' }}>Sin señal</Text>}
    </View>
  );
}
```

#### Código inicial
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import Puente from './Puente';

describe('Puente', () => {
  it('sin señal avisa', () => {
    render(<Puente conSenal={false} />);
    expect(screen.getByText('Sin señal')).toBeOnTheScreen();
  });

  // acá: la prueba «con señal no asusta»
});
```

#### Salida esperada
```
✓ Puente › sin señal avisa
✓ Puente › con señal no asusta

2 pruebas: 2 bien
```

#### Solución
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import Puente from './Puente';

describe('Puente', () => {
  it('sin señal avisa', () => {
    render(<Puente conSenal={false} />);
    expect(screen.getByText('Sin señal')).toBeOnTheScreen();
  });

  it('con señal no asusta', () => {
    render(<Puente conSenal={true} />);
    expect(screen.queryByText('Sin señal')).toBeNull();
  });
});
```

#### Al superarla
Dos luces verdes. Bruma respira. —Ahora, si alguien lo vuelve a romper, se entera la prueba y no media isla.

#### Imagen
- El banco de pruebas de la cumbre; el espejo *Puente* con un puente de cuerda dibujado, sin ningún cartel rojo.
- Bruma (chica de 14 años, campera impermeable cerrada gris perla con capucha, bufanda celeste) se lleva una mano al pecho, aliviada.
- Vex escribe; Gheco tacha con una cruz un cartelito rojo que dice «Sin señal».

### Micro-misión R04-N07-P6 · Esperar la respuesta

```meta
lugar: La Isla del Dragón, el banco de pruebas de la cumbre
personajes: Vex, Gheco, Reacta
carta: findByText | expect(await screen.findByText('2 mensajes')).toBeOnTheScreen() · espera a que aparezca (un pedido que tarda) · la prueba va con async
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
El último espejo del banco es el *Buzón*: le pregunta al Puerto cuántos mensajes hay. Reacta lo prueba con `getByText` y la luz se pone roja. —Pero anda —dice Vex—. Lo vi andar.

#### Gheco sugiere
El Puerto **tarda** en contestar. `getByText` busca **ya**, cuando todavía dice *Preguntando…*. Para **esperar** a que aparezca está **`findByText`**, que se usa con **`await`** (y la prueba tiene que ser `async`):

```tsx
it('cuenta los mensajes del Puerto', async () => {
  render(<Buzon />);
  expect(await screen.findByText('2 mensajes')).toBeOnTheScreen();
});
```

#### Desafío
Arreglá la prueba para que espere la respuesta del Puerto.

#### Pasos
1. Agregá `async` antes de `() =>` en el `it`.
2. Cambiá `screen.getByText('2 mensajes')` por `await screen.findByText('2 mensajes')`.
3. Tocá **Ejecutar**: la prueba tiene que pasar de ✗ a ✓.

#### Archivos
Buzon.tsx
```tsx
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';

export default function Buzon() {
  const [cuantos, setCuantos] = useState<number | null>(null);

  useEffect(() => {
    fetch('/puerto/mensajes')
      .then((res) => res.json())
      .then((lista) => setCuantos(lista.length));
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <Text>{cuantos === null ? 'Preguntando…' : `${cuantos} mensajes`}</Text>
    </View>
  );
}
```

#### Código inicial
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import Buzon from './Buzon';

describe('Buzon', () => {
  it('cuenta los mensajes del Puerto', () => {
    render(<Buzon />);
    expect(screen.getByText('2 mensajes')).toBeOnTheScreen();
  });
});
```

#### Salida esperada
```
✓ Buzon › cuenta los mensajes del Puerto

1 prueba: 1 bien
```

#### Solución
```tsx
import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import Buzon from './Buzon';

describe('Buzon', () => {
  it('cuenta los mensajes del Puerto', async () => {
    render(<Buzon />);
    expect(await screen.findByText('2 mensajes')).toBeOnTheScreen();
  });
});
```

#### Al superarla
*✓ Buzon › cuenta los mensajes del Puerto.* Todas las luces del banco están verdes. Reacta junta los espejos, uno por uno, y los ata con un hilo.

—Probados —dice—. Ahora sí se pueden publicar: el día que quieras darle tu app a todo el Archipiélago, **EAS** la arma y la sube a las tiendas. Pero antes… —y mira para arriba.

El Dragón bajó de la cumbre. Está enroscado alrededor del banco, enorme, y todas sus escamas tiemblan a la vez.

#### Imagen
- El banco de pruebas de la cumbre con todas las lucecitas verdes encendidas; enroscado alrededor del banco y de la cumbre, el cuerpo enorme del Dragón del Archipiélago, de escamas de espejo que tiemblan.
- Reacta (araña de cristal celeste) ata los espejos del banco con un hilo plateado, sin mirar al Dragón.
- Vex (capa larga de neón, hueco oscuro en el pecho, el espejo latiendo rosado en la mano) levanta la vista; Gheco con los ojos como platos.

## R04-N08 · Jefe: el Dragón del Archipiélago

```meta
tipo: jefe
padre: R04-N07
precio: 10
criatura: dragon
insignia: Guardián del Espejo
insignia_descripcion: Calmaste al Dragón del Archipiélago: tu app se mueve suave, siente el dedo, vibra, habla, pide permiso, avisa y tiene sus pruebas.
temas: rn.nativo, rn.publicar
usa: react.native, react.estado, react.efectos, react.pruebas
```

### Crónica

El **Dragón del Archipiélago** llena el cielo. Es enorme, de escamas de espejo, y cada escama muestra algo distinto **a la vez**: un pez, un faro, una plaza, una campana, un puente. Se mueve a tirones, como una película trabada, y cuando abre la boca no sale fuego: sale **ruido**, todas las escamas hablando juntas.

—No está enojado —dice Reacta, despacio—. Está **desordenado**. Cuida algo hace muchísimo tiempo, y nadie le enseñó a moverse suave, a sentir, a avisar.

Vex da un paso adelante, con su espejo latiendo en la mano. —Entonces le enseñamos —dice—. Escama por escama.

### Objetivos

- Juntar todo lo de la Isla del Dragón: animar, arrastrar, vibrar, hablar, pedir permiso, avisar y probar.

### Antes de empezar

- Los siete nodos de la Isla del Dragón.

### Explicación

#### Escama por escama
Cada micro-misión ordena una parte del Dragón:

1. la escama que salta a tirones (`Animated.timing`);
2. la escama que hay que poner en su lugar con el dedo (`PanResponder`, y un toque de éxito con `expo-haptics`);
3. el rugido, que se calma sacudiendo y hablando (el acelerómetro y `expo-speech`);
4. el lugar del nido y su aviso (los permisos, `expo-location` y `expo-notifications`);
5. la prueba que demuestra que el Dragón está en calma (la Testing Library de React Native).

### Código de ejemplo

```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';

export default function Dragon() {
  const brillo = useRef(new Animated.Value(0.3)).current;

  function calmar() {
    Animated.timing(brillo, { toValue: 1, duration: 600, useNativeDriver: true }).start(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Speech.speak('Una escama en calma', { language: 'es-AR' });
    });
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View style={{ width: 120, height: 120, borderRadius: 24, backgroundColor: '#a78bfa', opacity: brillo }} />
      <Pressable onPress={calmar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Calmar una escama</Text>
      </Pressable>
    </View>
  );
}
```

### Micro-misión R04-N08-P1 · La primera escama: los tirones

```meta
lugar: La Isla del Dragón, la cumbre
personajes: Vex, Gheco, Reacta
carta: de setValue a timing | x.setValue(120) salta de golpe · Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }).start() llega suave
recompensa: xp 15, oro 10
```

#### Escena
Una escama del Dragón salta de un lado al otro, de golpe, una y otra vez. Cada salto hace temblar la montaña.

#### Gheco sugiere
La escama se mueve con **`x.setValue(120)`**: eso pone el valor en 120 **de golpe**, sin pasar por el medio. Por eso salta. Para que **viaje**, va una animación:

```tsx
Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }).start();
```

#### Desafío
Cambiá el salto por una animación de 400 ms.

#### Pasos
1. En `mover`, cambiá `x.setValue(120);` por el `Animated.timing` de arriba.
2. Tocá **Ejecutar**: a los 200 ms (la mitad), la escama tiene que estar **en el camino**, no en la punta.

#### Eventos
```
tocar "Mover la escama"
esperar 200
```

#### Estado
```
estilo #escama { transform }
```

#### Código inicial
```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Escama() {
  const x = useRef(new Animated.Value(0)).current;

  function mover() {
    x.setValue(120);
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#a78bfa', transform: [{ translateX: x }] }} />
      <Pressable onPress={mover} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Mover la escama</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #escama { transform }: matrix(1, 0, 0, 1, 60, 0)
```

#### Solución
```tsx
import { useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';

export default function Escama() {
  const x = useRef(new Animated.Value(0)).current;

  function mover() {
    Animated.timing(x, { toValue: 120, duration: 400, useNativeDriver: true }).start();
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Animated.View nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#a78bfa', transform: [{ translateX: x }] }} />
      <Pressable onPress={mover} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Mover la escama</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
La escama deja de saltar y **se desliza**, suave, hasta su lugar. La montaña deja de temblar. El Dragón gira la cabeza, despacio, y mira a Vex por primera vez.

#### Imagen
- La cumbre de la Isla del Dragón, rodeada de nubes; el Dragón del Archipiélago (enorme, de escamas de espejo, cada una mostrando algo distinto) enroscado alrededor de la punta, con una escama violeta que se desliza suave mientras las demás tiemblan.
- Vex (androide de vitral, capa larga de neón, hueco oscuro en el pecho) de pie frente al Dragón con el espejo en alto, latiendo rosado.
- Reacta (araña de cristal celeste) en el hombro de Vex; Gheco agarrado de la capa.

### Micro-misión R04-N08-P2 · La segunda escama: en su lugar

```meta
lugar: La Isla del Dragón, la cumbre
personajes: Vex, Gheco, Ola, Mareo
carta: arrastrar y avisar | onPanResponderRelease: (e, gesto) => { if (gesto.dx > 100) { …; Haptics.notificationAsync(…Success) } else Animated.spring(…) }
recompensa: xp 15, oro 10
```

#### Escena
Al Dragón le falta una escama en el pecho: hay un hueco a la derecha, y la escama suelta está tirada a la izquierda. Ola y Mareo la empujan, pero pesa. —Con el dedo —dice Ola—. Como en la puerta.

#### Gheco sugiere
La escama ya sigue al dedo. Falta decidir **al soltar**: si llegó lejos a la derecha (más de 100), queda en su lugar, el cartel lo dice y el espejo da el toque de **éxito**; si no, vuelve:

```tsx
onPanResponderRelease: (evento, gesto) => {
  if (gesto.dx > 100) {
    setPecho('La escama está en su lugar');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } else {
    Animated.spring(lugar, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
  }
},
```

#### Desafío
Completá el `onPanResponderRelease`.

#### Pasos
1. En `PanResponder.create`, en lugar del comentario, escribí el `onPanResponderRelease` de arriba.
2. Tocá **Ejecutar**: los mellizos la arrastran primero poco (vuelve) y después hasta el hueco.

#### Eventos
```
arrastrar #escama 50 0
esperar 1500
arrastrar #escama 150 0
```

#### Estado
```
#pecho
vibró
estilo #escama { transform }
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, Animated, PanResponder } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function Pecho() {
  const lugar = useRef(new Animated.ValueXY()).current;
  const [pecho, setPecho] = useState('Falta una escama');
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }),
    // acá: al soltar, ¿llegó al hueco o vuelve?
  })).current;

  return (
    <View style={{ padding: 40, paddingTop: 120, gap: 24 }}>
      <Animated.View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#a78bfa', transform: lugar.getTranslateTransform() }} />
      <Text nativeID="pecho">{pecho}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#pecho: La escama está en su lugar
vibró: aviso de éxito
estilo #escama { transform }: matrix(1, 0, 0, 1, 150, 0)
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, Animated, PanResponder } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function Pecho() {
  const lugar = useRef(new Animated.ValueXY()).current;
  const [pecho, setPecho] = useState('Falta una escama');
  const dedo = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([null, { dx: lugar.x, dy: lugar.y }], { useNativeDriver: false }),
    onPanResponderRelease: (evento, gesto) => {
      if (gesto.dx > 100) {
        setPecho('La escama está en su lugar');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Animated.spring(lugar, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      }
    },
  })).current;

  return (
    <View style={{ padding: 40, paddingTop: 120, gap: 24 }}>
      <Animated.View {...dedo.panHandlers} nativeID="escama" style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: '#a78bfa', transform: lugar.getTranslateTransform() }} />
      <Text nativeID="pecho">{pecho}</Text>
    </View>
  );
}
```

#### Al superarla
*Tirín.* La escama encaja en el pecho del Dragón y brilla. El Dragón baja la cabeza hasta el suelo, despacio, y los mellizos, en lugar de correr, le acarician el hocico.

#### Imagen
- La cumbre; el Dragón del Archipiélago con la cabeza apoyada en el suelo, mansa; en su pecho, una escama violeta recién encajada que brilla.
- Mareo (buzo verde cerrado) y Ola (buzo naranja cerrado), con gorros con pompón, le acarician el hocico al Dragón.
- Vex sostiene el espejo donde se ve la escama en su lugar; Gheco sentado sobre la cabeza del Dragón.

### Micro-misión R04-N08-P3 · La tercera escama: el rugido

```meta
lugar: La Isla del Dragón, la cumbre
personajes: Vex, Gheco, Anselmo
carta: sacudir y hablar | Accelerometer.addListener(({ x }) => { if (!calmado && Math.abs(x) > 1.8) { calmado = true; Speech.speak('…'); Vibration.vibrate(300); } }) · una sola vez
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
El Dragón ruge: todas las escamas hablan a la vez y no se entiende nada. Anselmo se tapa las orejas. —¡Que hable una sola voz! —grita—. Una, clara.

#### Gheco sugiere
Cuando sacudan el espejo (más de 1.8 de un lado o del otro), que vibre **una vez** y diga una sola frase, clara. Como en el lago, con una variable para que pase **una sola vez**:

```tsx
if (!calmado && Math.abs(x) > 1.8) {
  calmado = true;
  Vibration.vibrate(300);
  Speech.speak('Estoy cuidando el espejo', { language: 'es-AR' });
  setRugido('Una sola voz');
}
```

#### Desafío
Al sacudir, que el espejo vibre una vez, diga **Estoy cuidando el espejo** y el cartel diga **Una sola voz**.

#### Pasos
1. Adentro de la escucha, en lugar del comentario, escribí el `if` de arriba.
2. Tocá **Ejecutar**: el celular se sacude.

#### Eventos
```
sacudir
```

#### Estado
```
#rugido
vibró
voz
acelerómetro
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Vibration } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import * as Speech from 'expo-speech';

export default function Rugido() {
  const [rugido, setRugido] = useState('¡GRRRAAAH!');

  useEffect(() => {
    let calmado = false;
    const escucha = Accelerometer.addListener(({ x }) => {
      // acá: si lo sacuden (una sola vez), vibrá, hablá y cambiá el cartel
    });
    return () => escucha.remove();
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="rugido">{rugido}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#rugido: Una sola voz
vibró: 300 ms
voz: Estoy cuidando el espejo
acelerómetro: plano (x 0, y 0, z -1)
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Vibration } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import * as Speech from 'expo-speech';

export default function Rugido() {
  const [rugido, setRugido] = useState('¡GRRRAAAH!');

  useEffect(() => {
    let calmado = false;
    const escucha = Accelerometer.addListener(({ x }) => {
      if (!calmado && Math.abs(x) > 1.8) {
        calmado = true;
        Vibration.vibrate(300);
        Speech.speak('Estoy cuidando el espejo', { language: 'es-AR' });
        setRugido('Una sola voz');
      }
    });
    return () => escucha.remove();
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="rugido">{rugido}</Text>
    </View>
  );
}
```

#### Al superarla
El rugido se corta. Todas las escamas se callan, y en el silencio se oye, por primera vez, **una** voz, grave y tranquila: *Estoy cuidando el espejo*. Anselmo se destapa las orejas. —Ah —dice—. Era eso.

#### Imagen
- La cumbre, de golpe en silencio; las escamas del Dragón quietas, con un brillo parejo.
- El Dragón del Archipiélago habla con la boca cerrada y los ojos entrecerrados, sereno.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) se saca las manos de las orejas; Vex sostiene el espejo, que vibra; Gheco con la boca abierta.

### Micro-misión R04-N08-P4 · La cuarta escama: el nido

```meta
lugar: La Isla del Dragón, la cumbre
personajes: Vex, Gheco, Bruma
carta: permiso, lugar y aviso | requestForegroundPermissionsAsync → getCurrentPositionAsync → requestPermissionsAsync → scheduleNotificationAsync · cada cosa privada, con su permiso
recompensa: xp 15, oro 10
```

#### Escena
—¿Qué cuidás? —pregunta Bruma. El Dragón mira su nido, en una grieta de la cumbre. —Si me decís **dónde** está tu nido —dice ella—, lo anoto en el mapa, y te aviso cuando alguien se acerque.

#### Gheco sugiere
Dos cosas privadas, **dos permisos**: primero la ubicación (para el mapa), después los avisos. Si alguno dice que no, la función corta con `return`:

```tsx
const ubicacion = await Location.requestForegroundPermissionsAsync();
if (ubicacion.status !== 'granted') return;
const posicion = await Location.getCurrentPositionAsync();
setNido(`Nido en ${posicion.coords.latitude.toFixed(2)}, ${posicion.coords.longitude.toFixed(2)}`);

const avisos = await Notifications.requestPermissionsAsync();
if (avisos.status !== 'granted') return;
await Notifications.scheduleNotificationAsync({
  content: { title: 'El nido', body: 'Alguien se acerca' },
  trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2 },
});
```

Como hay dos respuestas, cada una con su nombre (`ubicacion` y `avisos`) en lugar de `{ status }`.

#### Desafío
Anotá el nido y programá el aviso para dentro de 2 segundos.

#### Pasos
1. Adentro de `anotar`, en lugar del comentario, escribí el código de arriba.
2. Tocá **Ejecutar**: Bruma permite la ubicación y los avisos, y se espera a que llegue.

#### Eventos
```
tocar "Anotar el nido"
tocar "Permitir"
esperar 100
tocar "Permitir"
esperar 3000
```

#### Estado
```
permisos
#nido
notificaciones
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

export default function Nido() {
  const [nido, setNido] = useState('Sin anotar');

  async function anotar() {
    // acá: la ubicación (con su permiso) y el aviso (con el suyo)
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={anotar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar el nido</Text>
      </Pressable>
      <Text nativeID="nido">{nido}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
permisos: ubicación sí, avisos sí
#nido: Nido en -29.41, -66.86
notificaciones: El nido: Alguien se acerca
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

export default function Nido() {
  const [nido, setNido] = useState('Sin anotar');

  async function anotar() {
    const ubicacion = await Location.requestForegroundPermissionsAsync();
    if (ubicacion.status !== 'granted') return;
    const posicion = await Location.getCurrentPositionAsync();
    setNido(`Nido en ${posicion.coords.latitude.toFixed(2)}, ${posicion.coords.longitude.toFixed(2)}`);

    const avisos = await Notifications.requestPermissionsAsync();
    if (avisos.status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'El nido', body: 'Alguien se acerca' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2 },
    });
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={anotar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar el nido</Text>
      </Pressable>
      <Text nativeID="nido">{nido}</Text>
    </View>
  );
}
```

#### Al superarla
Bruma anota el nido en su mapa. A los dos segundos, el espejo suena: **El nido** · *Alguien se acerca*. Es Vex, que se acerca a la grieta. Adentro, sobre un colchón de escamas viejas, hay un **espejo de bolsillo**: chiquito, redondo, con un hueco en el centro del tamaño justo de una luz.

#### Imagen
- Una grieta en la cumbre, con un nido hecho de escamas viejas; en el centro, un espejo de bolsillo chiquito y redondo que brilla apenas.
- Bruma (campera gris perla cerrada, bufanda celeste) anota en su mapa de papel; el Dragón del Archipiélago mira el nido con ojos tranquilos.
- Vex (capa larga de neón, hueco oscuro en el pecho) se agacha hacia la grieta; Gheco asoma la cabeza adentro.

### Micro-misión R04-N08-P5 · La última escama: la prueba

```meta
lugar: La Isla del Dragón, la cumbre
personajes: Vex, Gheco, Reacta, el Dragón del Archipiélago
carta: la prueba final | render, fireEvent.press, getByText, jest.fn y toHaveBeenCalledTimes · una prueba que demuestra que la app hace lo que dice
recompensa: xp 25, oro 20, monedas 5
item: Escama de Espejo
```

#### Escena
El Dragón empuja el espejo del nido con el hocico hacia Vex, pero se detiene. —Antes de entregar algo que cuidaste tanto —dice Reacta—, se prueba. Él quiere estar seguro de que lo vas a cuidar bien.

En el espejo de Vex está la app `Dragon`: tres toques en **Calmar** y el Dragón queda en calma, y avisa (una sola vez) con `alCalmarse`.

#### Gheco sugiere
Una prueba con todo lo del banco: se dibuja con una **espía**, se toca tres veces, y se comprueba lo que se ve y que la espía se llamó **una** vez:

```tsx
it('se calma con tres caricias', () => {
  const alCalmarse = jest.fn();
  render(<Dragon alCalmarse={alCalmarse} />);
  fireEvent.press(screen.getByText('Calmar'));
  fireEvent.press(screen.getByText('Calmar'));
  fireEvent.press(screen.getByText('Calmar'));
  expect(screen.getByText('El Dragón está en calma')).toBeOnTheScreen();
  expect(alCalmarse).toHaveBeenCalledTimes(1);
});
```

#### Desafío
Escribí la prueba **se calma con tres caricias**.

#### Pasos
1. Adentro del `describe`, debajo de la primera prueba, escribí el `it` de arriba.
2. Tocá **Ejecutar**: dos pruebas con ✓.

#### Archivos
Dragon.tsx
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Dragon({ alCalmarse }: { alCalmarse: () => void }) {
  const [caricias, setCaricias] = useState(0);

  function calmar() {
    const nuevas = caricias + 1;
    setCaricias(nuevas);
    if (nuevas === 3) alCalmarse();
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>{caricias >= 3 ? 'El Dragón está en calma' : `Caricias: ${caricias}`}</Text>
      <Pressable onPress={calmar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Calmar</Text>
      </Pressable>
    </View>
  );
}
```

#### Código inicial
```tsx
import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react-native';
import Dragon from './Dragon';

describe('Dragon', () => {
  it('empieza sin caricias', () => {
    render(<Dragon alCalmarse={() => {}} />);
    expect(screen.getByText('Caricias: 0')).toBeOnTheScreen();
  });

  // acá: la prueba «se calma con tres caricias»
});
```

#### Salida esperada
```
✓ Dragon › empieza sin caricias
✓ Dragon › se calma con tres caricias

2 pruebas: 2 bien
```

#### Solución
```tsx
import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react-native';
import Dragon from './Dragon';

describe('Dragon', () => {
  it('empieza sin caricias', () => {
    render(<Dragon alCalmarse={() => {}} />);
    expect(screen.getByText('Caricias: 0')).toBeOnTheScreen();
  });

  it('se calma con tres caricias', () => {
    const alCalmarse = jest.fn();
    render(<Dragon alCalmarse={alCalmarse} />);
    fireEvent.press(screen.getByText('Calmar'));
    fireEvent.press(screen.getByText('Calmar'));
    fireEvent.press(screen.getByText('Calmar'));
    expect(screen.getByText('El Dragón está en calma')).toBeOnTheScreen();
    expect(alCalmarse).toHaveBeenCalledTimes(1);
  });
});
```

#### Al superarla
*✓ Dragon › se calma con tres caricias.* La luz verde se prende, y con ella **todas** las escamas del Dragón: dejan de mostrar cosas distintas y muestran, todas juntas, una sola imagen, quieta y clara. Es Vex.

El Dragón se posa sobre la cumbre, suave, sin un tirón, y empuja con el hocico el espejo del nido hasta las manos de Vex. —Lo cuidé hasta que llegara alguien que supiera hacerlo latir —dice, con su voz grave—. Es tuyo.

Vex junta los dos espejos: el que fue armando isla por isla, con los hilos de Reacta, y el del nido. Encajan. La luz del centro se enciende, y el espejo **entra solo** en el hueco de su pecho. Ya no es un hueco: es una **pantalla**, que late, vibra, habla y siente.

Reacta trepa por la capa de Vex y, en un minuto, la deshace y la vuelve a tejer: una capa nueva, más corta, de **hilos de luz**. —Ahora sí —dice—. **Completa**.

Desde el cielo, muy lejos, una medusa de neón brilla tres veces. Jexa la vio.

#### Imagen
- La cumbre de la Isla del Dragón al amanecer, con las nubes abajo como un mar; el Dragón del Archipiélago posado en calma alrededor de la punta, todas sus escamas de espejo mostrando la misma imagen: Vex.
- Vex completa (androide de vitral con todas las líneas de neón encendidas, un espejo redondo encajado en el pecho que brilla como una pantalla, una capa nueva más corta tejida de hilos de luz, chaqueta obsidiana cerrada con ribetes cian) con los brazos abiertos.
- Reacta (araña de cristal celeste) en el hombro de Vex, terminando la capa; Gheco en la cabeza del Dragón; a lo lejos, en el cielo, una medusa de neón diminuta.
