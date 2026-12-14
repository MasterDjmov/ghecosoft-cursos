# RAMA R02 · El Mercado Flotante: tocar y escribir

```meta
tipo: tronco
posicion: 2
```

## R02-N01 · Tocar de verdad: Pressable a fondo

```meta
tipo: tema
padre: R01-N05
precio: 10
criatura: goblin
temas: rn.tocar
usa: react.native, react.estado, react.eventos
```

### Crónica

Pasando el Gólem, el mar se llena de **botes atados unos a otros**, con toldos de colores y faroles colgados: es el **Mercado Flotante**. Se cruza de bote en bote por tablones, y en cada uno se vende algo: cuerdas, redes, pescado seco, perlas.

En el bote más grande, lleno de frascos de perlas, una señora de chal color arena y peineta de nácar le hace una seña a Vex. Es **Doña Nácar**. —Así que traés un espejo que muestra —dice, mirándolo—. Muy lindo. ¿Y responde al dedo? Porque acá todo se toca: se aprieta, se mantiene, se suelta. Un espejo que no siente el dedo no sirve para regatear.

### Objetivos

- Usar `Pressable` con todo lo que tiene: `onPress`, `onLongPress`, `onPressIn` y `onPressOut`.
- Cambiar el estilo mientras el dedo está apoyado con `pressed`.
- Desactivar un botón con `disabled`.
- Hacer botones cómodos para el dedo (48 de lado) y con nombre para quien no ve (`accessibilityLabel`).
- Usar un interruptor, `Switch`.

### Antes de empezar

- La Isla de los Telares (R01) y los eventos de React.

### Explicación

#### Un dedo no es un mouse
En la compu hay un puntero chiquito que pasa por encima de las cosas. En el celular hay un **dedo**: es grande, tapa lo que toca y no puede «pasar por encima». Por eso:

- los botones tienen que ser **grandes**: al menos **48 × 48**;
- hay que mostrar que el dedo se apoyó (el botón cambia de color);
- se puede **mantener apretado** para otra cosa (como en los mensajes).

#### `Pressable`
| Prop | Cuándo pasa |
|---|---|
| `onPress` | un toque normal (apoya y suelta) |
| `onLongPress` | cuando mantienen el dedo (medio segundo) |
| `onPressIn` / `onPressOut` | apenas apoya / cuando lo levanta |
| `disabled` | si es `true`, no responde |

#### `pressed`
`style` puede ser una función que recibe `{ pressed }`: `true` mientras el dedo está apoyado.

```tsx
<Pressable style={({ pressed }) => [estilos.boton, pressed && { opacity: 0.6 }]}>
```

#### `Switch`
Un interruptor de prendido y apagado: `value` dice cómo está y `onValueChange` recibe el valor nuevo.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function Puesto() {
  const [perlas, setPerlas] = useState(3);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text>Te quedan {perlas} perlas</Text>
      <Pressable
        disabled={perlas === 0}
        onPress={() => setPerlas(perlas - 1)}
        onLongPress={() => setPerlas(0)}
        style={({ pressed }) => [estilos.boton, pressed && estilos.apretado, perlas === 0 && estilos.apagado]}
      >
        <Text style={{ color: 'white' }}>Comprar (mantené para gastar todo)</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  boton: { minHeight: 48, padding: 12, borderRadius: 8, backgroundColor: '#0e7490', justifyContent: 'center' },
  apretado: { opacity: 0.6 },
  apagado: { backgroundColor: '#64748b' },
});
```

### ¿Para qué sirve?

Todo en un celular se toca. Un botón que se ve apretado, que no deja tocar dos veces lo que no se puede y que es fácil de acertar con el dedo hace que la app se sienta bien.

### Errores habituales

**Goblin: botones chiquitos.** Un ícono de 16 sin relleno es imposible de acertar: dale 48 de lado.

**Un botón que sigue andando cuando no debe.** Usá `disabled`, no un `if` adentro de `onPress` que no muestra nada.

**Un ícono sin nombre.** El lector de pantalla dice «botón» y nada más: poné `accessibilityLabel`.

### Referencias

- [Pressable](https://reactnative.dev/docs/pressable) (en inglés).
- [Switch](https://reactnative.dev/docs/switch) (en inglés).
- [Accesibilidad en React Native](https://reactnative.dev/docs/accessibility) (en inglés).

### Micro-misión R02-N01-P1 · Mantener para guardar

```meta
lugar: El Mercado Flotante, el bote de Doña Nácar
personajes: Vex, Gheco, Doña Nácar
carta: onLongPress | cuando mantienen el dedo apoyado (medio segundo) · onPress es el toque corto · los dos en el mismo Pressable
recompensa: xp 10, oro 10
```

#### Escena
Doña Nácar le muestra una perla rosada a Vex. —Si la tocás, la mirás —dice—. Si la mantenés apretada, te la guardo.

#### Gheco sugiere
`onLongPress` pasa cuando **mantienen el dedo apoyado** (más o menos medio segundo). `onPress` es el toque corto. Un mismo `Pressable` puede tener los dos:

```tsx
<Pressable onPress={mirar} onLongPress={guardar}>
```

#### Desafío
Hacé que la perla se guarde al mantenerla apretada.

#### Pasos
1. Al `Pressable`, agregale `onLongPress={() => setMensaje('Te la guardo')}`.
2. Tocá **Ejecutar**: el dedo se queda apoyado en la perla.

#### Eventos
```
tocar-largo #perla
```

#### Estado
```
#mensaje
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [mensaje, setMensaje] = useState('Tocá o mantené la perla');

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable testID="perla" onPress={() => setMensaje('Mirá qué brillo')} style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: '#fbcfe8' }} />
      <Text nativeID="mensaje">{mensaje}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#mensaje: Te la guardo
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [mensaje, setMensaje] = useState('Tocá o mantené la perla');

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable testID="perla" onPress={() => setMensaje('Mirá qué brillo')} onLongPress={() => setMensaje('Te la guardo')} style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: '#fbcfe8' }} />
      <Text nativeID="mensaje">{mensaje}</Text>
    </View>
  );
}
```

#### Al superarla
*Te la guardo.* Doña Nácar envuelve la perla rosada en un pañuelo y se la mete en uno de los bolsillos del delantal. —Esa es tuya cuando juntes las perlas —dice, guiñando un ojo.

#### Imagen
- El Mercado Flotante: botes atados unos a otros con toldos de colores y faroles colgados, tablones para cruzar, el mar color pizarra.
- Doña Nácar (señora de unos 55 años, pelo gris recogido con una peineta de nácar, chal tejido color arena, delantal cerrado lleno de bolsillos con perlas) sostiene una perla rosada.
- Vex (androide de vitral con las líneas de neón encendidas, capa larga de neón, hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) mantiene el dedo sobre su espejo; Gheco.

### Micro-misión R02-N01-P2 · Sin perlas no se compra

```meta
lugar: El Mercado Flotante, el bote de Doña Nácar
personajes: Vex, Gheco, Doña Nácar
carta: disabled | disabled={perlas === 0} · el Pressable deja de responder · mostralo apagado con otro color
recompensa: xp 10, oro 10
```

#### Escena
Vex tiene una sola perla. Toca **Comprar** dos veces y el espejo dice que le quedan *−1*. —Ay, no —se ríe Doña Nácar—. Fiado no.

#### Gheco sugiere
Con `disabled`, el `Pressable` **deja de responder**. Se calcula con el estado:

```tsx
<Pressable disabled={perlas === 0} onPress={…}>
```

Conviene mostrarlo apagado (otro color), para que se note que no anda.

#### Desafío
Hacé que el botón no ande cuando no quedan perlas.

#### Pasos
1. Al `Pressable`, agregale `disabled={perlas === 0}`.
2. Tocá **Ejecutar**: se toca **Comprar** dos veces.

#### Eventos
```
tocar #comprar
tocar #comprar
```

#### Estado
```
#perlas
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [perlas, setPerlas] = useState(1);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="perlas">Te quedan {perlas} perlas</Text>
      <Pressable testID="comprar" onPress={() => setPerlas(perlas - 1)} style={{ minHeight: 48, padding: 12, borderRadius: 8, justifyContent: 'center', backgroundColor: perlas === 0 ? '#64748b' : '#0e7490' }}>
        <Text style={{ color: 'white' }}>Comprar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#perlas: Te quedan 0 perlas
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [perlas, setPerlas] = useState(1);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="perlas">Te quedan {perlas} perlas</Text>
      <Pressable testID="comprar" disabled={perlas === 0} onPress={() => setPerlas(perlas - 1)} style={{ minHeight: 48, padding: 12, borderRadius: 8, justifyContent: 'center', backgroundColor: perlas === 0 ? '#64748b' : '#0e7490' }}>
        <Text style={{ color: 'white' }}>Comprar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Te quedan 0 perlas*, y el botón se pone gris. Vex lo toca otra vez: nada. Doña Nácar aplaude despacio. —Así me gusta. Cuentas claras.

#### Imagen
- El bote de Doña Nácar lleno de frascos de perlas, con un toldo color arena.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) aplaude despacio.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) mira su espejo con un botón gris; Gheco.

### Micro-misión R02-N01-P3 · Apoyar y soltar

```meta
lugar: El Mercado Flotante
personajes: Vex, Gheco, Mareo
carta: onPressIn y onPressOut | apenas apoya el dedo / cuando lo levanta · style={({ pressed }) => …} cambia mientras está apoyado
recompensa: xp 10, oro 10
```

#### Escena
Mareo vino al Mercado a vender redes. Quiere que la campana de su bote suene **mientras** tiene el dedo apoyado y se calle cuando lo levanta.

#### Gheco sugiere
`onPressIn` pasa **apenas** se apoya el dedo; `onPressOut`, cuando se levanta. Y `style` puede ser una función con `{ pressed }`, que es `true` mientras el dedo está apoyado:

```tsx
<Pressable
  onPressIn={() => setCampana('suena')}
  onPressOut={() => setCampana('callada')}
  style={({ pressed }) => [estilos.campana, pressed && { opacity: 0.6 }]}
>
```

#### Desafío
Hacé que la campana suene al apoyar el dedo y se calle al soltarlo.

#### Pasos
1. Agregale al `Pressable` `onPressIn={() => setCampana('suena')}`.
2. Y `onPressOut={() => { setCampana('callada'); setVeces(veces + 1); }}`.
3. Tocá **Ejecutar**: el dedo se apoya un rato y se levanta.

#### Eventos
```
tocar-largo #campana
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
  const [campana, setCampana] = useState('callada');
  const [veces, setVeces] = useState(0);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable testID="campana" style={({ pressed }) => [{ width: 96, height: 96, borderRadius: 48, backgroundColor: '#facc15' }, pressed && { opacity: 0.6 }]} />
      <Text nativeID="estado">La campana está {campana} (sonó {veces} vez)</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#estado: La campana está callada (sonó 1 vez)
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [campana, setCampana] = useState('callada');
  const [veces, setVeces] = useState(0);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable
        testID="campana"
        onPressIn={() => setCampana('suena')}
        onPressOut={() => { setCampana('callada'); setVeces(veces + 1); }}
        style={({ pressed }) => [{ width: 96, height: 96, borderRadius: 48, backgroundColor: '#facc15' }, pressed && { opacity: 0.6 }]}
      />
      <Text nativeID="estado">La campana está {campana} (sonó {veces} vez)</Text>
    </View>
  );
}
```

#### Al superarla
*La campana está callada (sonó 1 vez).* Mareo prueba con la campana de verdad: *dooong* mientras aprieta, silencio cuando suelta. Medio Mercado se da vuelta a mirar.

#### Imagen
- Un bote chico con redes apiladas y una campana de bronce colgada de un poste.
- Mareo (chico de 10 años, buzo de lana verde cerrado, gorro con pompón) aprieta la campana; gente del Mercado se da vuelta a mirar.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N01-P4 · Un botón para el dedo

```meta
lugar: El Mercado Flotante
personajes: Vex, Gheco, Doña Nácar
criatura: goblin
carta: 48 × 48 | un dedo es grande · minWidth: 48, minHeight: 48 · «accesible» avisa cuando un botón es chico
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Doña Nácar intenta tocar la crucecita de **cerrar** de su espejo y no le acierta nunca. —¡Esto es para dedos de goblin! —protesta. Un goblin del agua levanta la mano, ofendido.

#### Gheco sugiere
Un dedo no es un puntero: es grande. Un botón cómodo mide **al menos 48 × 48**. Con `minWidth` y `minHeight` no queda más chico, aunque adentro haya algo chiquito:

```tsx
cerrar: { minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center' }
```

El estado `accesible` (lo que leería TalkBack, el lector de pantalla de Android) avisa cuando un botón es chico.

#### Desafío
Hacé que el botón de cerrar mida al menos 48 × 48.

#### Pasos
1. En el estilo `cerrar`, agregá `minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center'`.
2. Tocá **Ejecutar** y mirá qué dice `accesible`.

#### Estado
```
accesible
```

#### Código inicial
```tsx
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, alignItems: 'flex-end' }}>
      <Pressable accessibilityLabel="Cerrar" onPress={() => {}} style={estilos.cerrar}>
        <Text>✕</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  cerrar: { borderRadius: 24, backgroundColor: '#e2e8f0' },
});
```

#### Salida esperada
```
── Estado ──
accesible: botón "Cerrar"
```

#### Solución
```tsx
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, alignItems: 'flex-end' }}>
      <Pressable accessibilityLabel="Cerrar" onPress={() => {}} style={estilos.cerrar}>
        <Text>✕</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  cerrar: { minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 24, backgroundColor: '#e2e8f0' },
});
```

#### Al superarla
Doña Nácar toca la crucecita al primer intento. —¡Ahora sí! —dice, y le regala a Vex un caramelo de algas. El goblin se va nadando, todavía ofendido.

#### Imagen
- El espejo de Doña Nácar con un botón redondo y grande para cerrar, en la esquina.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) lo toca contenta; un goblin del agua se va nadando, ofendido.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N01-P5 · El botón sin nombre

```meta
lugar: El Mercado Flotante
personajes: Vex, Gheco, Anselmo
carta: accessibilityLabel | el nombre que dice el lector de pantalla · un ícono solo no dice nada · accessibilityRole="button"
recompensa: xp 10, oro 10
```

#### Escena
Anselmo, el farero, ya no ve bien de lejos y usa el lector de pantalla de su espejo. Al tocar un botón con un corazón, el espejo dice solo *botón*. —¿Botón de qué? —pregunta.

#### Gheco sugiere
El lector de pantalla lee el texto de adentro. Si solo hay un ícono (♥, ✕, ★), no tiene qué decir. `accessibilityLabel` le pone **nombre**:

```tsx
<Pressable accessibilityLabel="Guardar en favoritos" onPress={…}>
  <Text>♥</Text>
</Pressable>
```

#### Desafío
Ponele nombre al botón del corazón: *Guardar en favoritos*.

#### Pasos
1. Agregale al `Pressable` `accessibilityLabel="Guardar en favoritos"`.
2. Tocá **Ejecutar** y mirá qué dice `accesible`.

#### Estado
```
accesible
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text accessibilityRole="header" style={{ fontSize: 20 }}>Perla rosada</Text>
      <Pressable onPress={() => {}} style={{ minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 24 }}>♥</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
accesible: título "Perla rosada"
accesible: botón "Guardar en favoritos"
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text accessibilityRole="header" style={{ fontSize: 20 }}>Perla rosada</Text>
      <Pressable accessibilityLabel="Guardar en favoritos" onPress={() => {}} style={{ minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 24 }}>♥</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Botón: Guardar en favoritos*, dice el espejo de Anselmo. El farero sonríe. —Así sí lo entiendo —dice—. Mi faro también habla, ¿sabés? Con luces.

#### Imagen
- Anselmo (farero de unos 70 años, barba blanca corta, gorra de lana, saco marinero azul cerrado) escucha su espejo con atención, sentado en un tablón del Mercado.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco a su lado.

### Micro-misión R02-N01-P6 · El toldo del bote

```meta
lugar: El Mercado Flotante
personajes: Vex, Gheco, Doña Nácar
carta: Switch | value={abierto} · onValueChange={setAbierto} · recibe el valor nuevo (true o false)
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
Empieza a lloviznar. Doña Nácar quiere un interruptor en el espejo para abrir y cerrar el toldo del bote sin levantarse.

#### Gheco sugiere
`Switch` es un interruptor de prendido y apagado. `value` dice cómo está, y `onValueChange` recibe el valor **nuevo** (`true` o `false`). Con el estado:

```tsx
const [abierto, setAbierto] = useState(false);
<Switch value={abierto} onValueChange={setAbierto} />
```

#### Desafío
Conectá el interruptor con el estado del toldo.

#### Pasos
1. Importá `Switch` de `'react-native'`.
2. En lugar del comentario, escribí `<Switch testID="toldo" value={abierto} onValueChange={setAbierto} accessibilityLabel="Toldo" />`.
3. Tocá **Ejecutar**: se toca el interruptor.

#### Eventos
```
tocar #toldo
```

#### Estado
```
#estado
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text } from 'react-native';

export default function App() {
  const [abierto, setAbierto] = useState(false);

  return (
    <View style={{ padding: 24, gap: 12, flexDirection: 'row', alignItems: 'center' }}>
      {/* acá, el interruptor */}
      <Text nativeID="estado">El toldo está {abierto ? 'abierto' : 'cerrado'}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#estado: El toldo está cerrado
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Switch } from 'react-native';

export default function App() {
  const [abierto, setAbierto] = useState(false);

  return (
    <View style={{ padding: 24, gap: 12, flexDirection: 'row', alignItems: 'center' }}>
      <Switch testID="toldo" value={abierto} onValueChange={setAbierto} accessibilityLabel="Toldo" />
      <Text nativeID="estado">El toldo está {abierto ? 'abierto' : 'cerrado'}</Text>
    </View>
  );
}
```

#### Al superarla
El toldo se despliega justo cuando empieza a llover en serio. Doña Nácar, seca bajo la lona, le sirve a Vex un té de algas que la androide no puede tomar, pero acepta igual.

#### Imagen
- El bote de Doña Nácar con el toldo color arena desplegado bajo una llovizna; faroles encendidos.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) sirve té bajo el toldo.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) sostiene una taza; Gheco.

## R02-N02 · Formularios de celular

```meta
tipo: tema
padre: R02-N01
precio: 10
criatura: esqueleto
temas: rn.formularios
usa: react.native, react.estado, react.formularios, react.refs
```

### Crónica

Doña Nácar le encarga a Vex el **libro de pedidos** del bote: que los clientes anoten qué quieren, cuántas perlas, su nombre y una clave para retirar. —Y que el teclado no me tape todo —agrega—, que tengo los dedos gordos y la vista cansada.

### Objetivos

- Elegir el teclado con `keyboardType` (números, mail, teléfono).
- Ocultar una clave con `secureTextEntry`.
- Enviar con la tecla del teclado: `onSubmitEditing` y `returnKeyType`.
- Pasar al campo siguiente con `useRef` y `.focus()`.
- Avisar cuando falta algo, y conocer `KeyboardAvoidingView`.

### Antes de empezar

- `TextInput` de la Clase 0 y los formularios de React.

### Explicación

#### El teclado del celular
En el celular no hay teclado: aparece uno en la pantalla, y tapa la mitad de abajo. Por eso:

| Prop | Qué hace |
|---|---|
| `keyboardType="numeric"` | teclado de números (también `'email-address'`, `'phone-pad'`) |
| `secureTextEntry` | muestra puntitos (para claves) |
| `autoCapitalize="none"` | no pone la primera en mayúscula (mails, usuarios) |
| `returnKeyType="next"` | la tecla de abajo a la derecha dice «Siguiente» (o `'send'`, `'done'`) |
| `onSubmitEditing` | lo que pasa cuando tocan esa tecla |
| `maxLength={4}` | no deja escribir más de 4 |

#### Del texto al número
Lo que se escribe es **texto**, aunque el teclado sea de números: `Number(texto)` lo pasa a número.

#### El campo siguiente
Con `useRef` se guarda el campo, y `.focus()` lo activa (como si lo tocaran). El tipo de lo que se guarda es **`TextInputInstance`** (el campo ya dibujado, con sus métodos `focus()`, `blur()` y `clear()`), que se importa de `react-native` con la palabra `type` adelante: `import { TextInput, type TextInputInstance } from 'react-native'`. Ojo: `useRef<TextInput>` no compila, porque `TextInput` es el componente, no un tipo.

```tsx
const direccion = useRef<TextInputInstance>(null);
<TextInput returnKeyType="next" onSubmitEditing={() => direccion.current?.focus()} />
<TextInput ref={direccion} />
```

#### Que el teclado no tape
`KeyboardAvoidingView` sube lo de abajo cuando aparece el teclado. En iPhone va con `behavior="padding"`; en Android, casi siempre alcanza con lo que hace el sistema. En el Espejo no hay teclado de pantalla (escribís con el de la compu), pero en un celular de verdad lo vas a necesitar.

### Código de ejemplo

```tsx
import { useRef, useState } from 'react';
import { View, Text, TextInput, type TextInputInstance } from 'react-native';

export default function Pedido() {
  const [nombre, setNombre] = useState('');
  const [cantidad, setCantidad] = useState('');
  const campoCantidad = useRef<TextInputInstance>(null);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput placeholder="Tu nombre" value={nombre} onChangeText={setNombre} returnKeyType="next" onSubmitEditing={() => campoCantidad.current?.focus()} />
      <TextInput ref={campoCantidad} placeholder="Cuántas perlas" keyboardType="numeric" value={cantidad} onChangeText={setCantidad} />
      <Text>{nombre} pide {Number(cantidad) || 0} perlas</Text>
    </View>
  );
}
```

### ¿Para qué sirve?

Escribir en un celular cuesta. Un formulario con el teclado justo, que pasa solo al campo siguiente y avisa lo que falta se llena rápido y sin errores.

### Errores habituales

**Esqueleto: sumar texto.** `'3' + 1` es `'31'`: pasalo antes con `Number`.

**El teclado de letras para números.** Poné `keyboardType="numeric"`.

**Una clave a la vista.** `secureTextEntry`.

### Referencias

- [TextInput](https://reactnative.dev/docs/textinput) (en inglés).
- [KeyboardAvoidingView](https://reactnative.dev/docs/keyboardavoidingview) (en inglés).

### Micro-misión R02-N02-P1 · El teclado de números

```meta
lugar: El Mercado Flotante, el bote de Doña Nácar
personajes: Vex, Gheco, Doña Nácar
criatura: esqueleto
carta: keyboardType="numeric" | teclado de números · lo escrito sigue siendo texto · Number(texto) lo pasa a número
recompensa: xp 10, oro 10
```

#### Escena
Un cliente escribe *3* en la cantidad de perlas, y el espejo dice que son *34* perlas en total. Un esqueleto de coral, desde abajo del tablón, se ríe con un clac clac.

#### Gheco sugiere
`keyboardType="numeric"` muestra el **teclado de números**. Pero lo escrito sigue siendo **texto**: `'3' + 4` da `'34'`, no `7`. `Number(texto)` lo pasa a número:

```tsx
const total = Number(cantidad) * 4;
```

#### Desafío
Poné el teclado de números y calculá bien el precio (cada perla cuesta 4).

#### Pasos
1. Agregale al `TextInput` `keyboardType="numeric"`.
2. Cambiá el cálculo por `Number(cantidad) * 4`.
3. Tocá **Ejecutar**: se escribe *3*.

#### Eventos
```
escribir #cantidad 3
```

#### Estado
```
#total
#cantidad @inputmode
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

export default function App() {
  const [cantidad, setCantidad] = useState('');
  const total = cantidad + 4;

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput nativeID="cantidad" placeholder="Cuántas perlas" value={cantidad} onChangeText={setCantidad} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <Text nativeID="total">Son {total} perlas</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#total: Son 12 perlas
#cantidad @inputmode: numeric
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

export default function App() {
  const [cantidad, setCantidad] = useState('');
  const total = Number(cantidad) * 4;

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput nativeID="cantidad" placeholder="Cuántas perlas" keyboardType="numeric" value={cantidad} onChangeText={setCantidad} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <Text nativeID="total">Son {total} perlas</Text>
    </View>
  );
}
```

#### Al superarla
*Son 12 perlas.* El cliente paga contento y el esqueleto se desarma de vergüenza bajo el tablón.

#### Imagen
- Un tablón del Mercado Flotante; un esqueleto de coral blanco que se desarma debajo, en el agua.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) cuenta perlas en la palma.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N02-P2 · La clave del pedido

```meta
lugar: El Mercado Flotante, el bote de Doña Nácar
personajes: Vex, Gheco, Doña Nácar
carta: secureTextEntry | muestra puntitos en vez de letras · para claves · autoCapitalize="none" para que no ponga mayúscula
recompensa: xp 10, oro 10
```

#### Escena
Para retirar un pedido, el cliente pone una clave. Pero en el espejo se lee clarita, y el de atrás en la fila ya la vio.

#### Gheco sugiere
`secureTextEntry` muestra **puntitos** en vez de lo escrito. Y `autoCapitalize="none"` hace que el teclado no ponga la primera letra en mayúscula (que en una clave cambia todo):

```tsx
<TextInput secureTextEntry autoCapitalize="none" />
```

#### Desafío
Ocultá la clave.

#### Pasos
1. Agregale al `TextInput` de la clave `secureTextEntry` y `autoCapitalize="none"`.
2. Tocá **Ejecutar**.

#### Estado
```
#clave @type
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, TextInput } from 'react-native';

export default function App() {
  const [clave, setClave] = useState('');

  return (
    <View style={{ padding: 24 }}>
      <TextInput nativeID="clave" placeholder="Clave para retirar" value={clave} onChangeText={setClave} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#clave @type: password
```

#### Solución
```tsx
import { useState } from 'react';
import { View, TextInput } from 'react-native';

export default function App() {
  const [clave, setClave] = useState('');

  return (
    <View style={{ padding: 24 }}>
      <TextInput nativeID="clave" placeholder="Clave para retirar" secureTextEntry autoCapitalize="none" value={clave} onChangeText={setClave} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
    </View>
  );
}
```

#### Al superarla
La clave aparece como una fila de puntitos. El de atrás en la fila estira el cuello, no ve nada y suspira.

#### Imagen
- Una fila de clientes en un tablón del Mercado (gente de mar con camperas impermeables cerradas); el de atrás estira el cuello para espiar.
- El espejo muestra un campo con puntitos.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho), Doña Nácar y Gheco.

### Micro-misión R02-N02-P3 · Anotar con la tecla

```meta
lugar: El Mercado Flotante, el bote de Doña Nácar
personajes: Vex, Gheco, Doña Nácar
carta: onSubmitEditing | cuando tocan la tecla de abajo a la derecha del teclado (Enter) · returnKeyType="send" cambia lo que dice
recompensa: xp 10, oro 10
```

#### Escena
Doña Nácar escribe *sal* en el pedido y busca un botón para anotarlo. —¿Y si lo anoto con la tecla grande del teclado? —pregunta.

#### Gheco sugiere
`onSubmitEditing` pasa cuando tocan la **tecla de abajo a la derecha** del teclado (en la compu, Enter). `returnKeyType` cambia lo que dice esa tecla: `'send'` (Enviar), `'next'` (Siguiente), `'done'` (Listo):

```tsx
<TextInput returnKeyType="send" onSubmitEditing={anotar} />
```

#### Desafío
Hacé que el pedido se anote con la tecla del teclado.

#### Pasos
1. Agregale al `TextInput` `returnKeyType="send"` y `onSubmitEditing={anotar}`.
2. Tocá **Ejecutar**: se escribe *sal* y se toca Enter.

#### Eventos
```
escribir #pedido sal
tecla Enter
```

#### Estado
```
#lista
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

export default function App() {
  const [pedido, setPedido] = useState('');
  const [lista, setLista] = useState<string[]>([]);

  function anotar() {
    if (pedido === '') return;
    setLista([...lista, pedido]);
    setPedido('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput nativeID="pedido" placeholder="Qué querés" value={pedido} onChangeText={setPedido} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <Text nativeID="lista">Pedidos: {lista.join(', ') || 'ninguno'}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#lista: Pedidos: sal
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';

export default function App() {
  const [pedido, setPedido] = useState('');
  const [lista, setLista] = useState<string[]>([]);

  function anotar() {
    if (pedido === '') return;
    setLista([...lista, pedido]);
    setPedido('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput nativeID="pedido" placeholder="Qué querés" returnKeyType="send" onSubmitEditing={anotar} value={pedido} onChangeText={setPedido} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <Text nativeID="lista">Pedidos: {lista.join(', ') || 'ninguno'}</Text>
    </View>
  );
}
```

#### Al superarla
*Pedidos: sal.* Doña Nácar anota tres pedidos más sin levantar la vista del teclado. —Esto es velocidad —dice.

#### Imagen
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) escribe rápido en su espejo, con la lengua afuera de concentración.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco miran.

### Micro-misión R02-N02-P4 · Al campo siguiente

```meta
lugar: El Mercado Flotante, el bote de Doña Nácar
personajes: Vex, Gheco, Ola
carta: useRef y focus | const siguiente = useRef<TextInputInstance>(null) · ref={siguiente} · siguiente.current?.focus() lo activa
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Ola hace un pedido: nombre y bote. Escribe su nombre, toca la tecla del teclado… y no pasa nada. Tiene que tocar el otro campo con el dedo.

#### Gheco sugiere
Con `useRef` guardás un campo, y `.focus()` lo **activa**, como si lo tocaran. Con `returnKeyType="next"`, la tecla dice *Siguiente*:

```tsx
const bote = useRef<TextInputInstance>(null);

<TextInput returnKeyType="next" onSubmitEditing={() => bote.current?.focus()} />
<TextInput ref={bote} />
```

El `?.` es por si todavía no está. `TextInputInstance` es el tipo del campo ya dibujado (el que tiene `focus()`); en el código ya está importado: `import { View, TextInput, type TextInputInstance } from 'react-native'`.

#### Desafío
Hacé que la tecla del teclado pase del nombre al bote.

#### Pasos
1. Agregale al campo del nombre `returnKeyType="next"` y `onSubmitEditing={() => bote.current?.focus()}`.
2. Agregale al campo del bote `ref={bote}`.
3. Tocá **Ejecutar**: se escribe *Ola* y se toca Enter.

#### Eventos
```
escribir #nombre Ola
tecla Enter
```

#### Estado
```
foco
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, TextInput, type TextInputInstance } from 'react-native';

export default function App() {
  const [nombre, setNombre] = useState('');
  const [barca, setBarca] = useState('');
  const bote = useRef<TextInputInstance>(null);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput nativeID="nombre" placeholder="Tu nombre" value={nombre} onChangeText={setNombre} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <TextInput nativeID="bote" placeholder="Tu bote" value={barca} onChangeText={setBarca} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
foco: input#bote
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, TextInput, type TextInputInstance } from 'react-native';

export default function App() {
  const [nombre, setNombre] = useState('');
  const [barca, setBarca] = useState('');
  const bote = useRef<TextInputInstance>(null);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput nativeID="nombre" placeholder="Tu nombre" returnKeyType="next" onSubmitEditing={() => bote.current?.focus()} value={nombre} onChangeText={setNombre} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <TextInput nativeID="bote" ref={bote} placeholder="Tu bote" value={barca} onChangeText={setBarca} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
    </View>
  );
}
```

#### Al superarla
El cursor salta solo al campo del bote. Ola escribe *La Gaviota Chica* y se va a mostrarle a Mareo que su pedido salió más rápido.

#### Imagen
- Ola (chica de 10 años, buzo de lana naranja cerrado, gorro con pompón) escribe en un espejo con dos campos.
- El bote de Doña Nácar de fondo, con frascos de perlas.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N02-P5 · Falta el nombre

```meta
lugar: El Mercado Flotante, el bote de Doña Nácar
personajes: Vex, Gheco, Doña Nácar
carta: Avisar | si falta algo, un mensaje de error en vez de enviar · trim() saca los espacios · el error se borra al escribir
recompensa: xp 10, oro 10
```

#### Escena
Llegan pedidos sin nombre y Doña Nácar no sabe de quién son. —Que no me deje anotar si no ponen el nombre —pide—. Y que les avise.

#### Gheco sugiere
Antes de enviar, se revisa. Si falta algo, en vez de anotar, se guarda un **mensaje de error** y se muestra. `trim()` saca los espacios de las puntas (así, `'   '` cuenta como vacío):

```tsx
if (nombre.trim() === '') {
  setError('Falta el nombre');
  return;
}
```

#### Desafío
Si el nombre está vacío, mostrá *Falta el nombre* y no anotes.

#### Pasos
1. Al principio de `enviar`, escribí el `if` de arriba.
2. Tocá **Ejecutar**: se toca **Anotar** sin nombre.

#### Eventos
```
tocar #anotar
```

#### Estado
```
#error
#anotados
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';

export default function App() {
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [anotados, setAnotados] = useState(0);

  function enviar() {
    setError('');
    setAnotados(anotados + 1);
    setNombre('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput placeholder="Tu nombre" value={nombre} onChangeText={(t) => { setNombre(t); setError(''); }} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <Text nativeID="error" style={{ color: '#dc2626' }}>{error}</Text>
      <Pressable testID="anotar" onPress={enviar} style={{ minHeight: 48, padding: 12, borderRadius: 8, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text style={{ color: 'white' }}>Anotar</Text>
      </Pressable>
      <Text nativeID="anotados">Pedidos anotados: {anotados}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#error: Falta el nombre
#anotados: Pedidos anotados: 0
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';

export default function App() {
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [anotados, setAnotados] = useState(0);

  function enviar() {
    if (nombre.trim() === '') {
      setError('Falta el nombre');
      return;
    }
    setError('');
    setAnotados(anotados + 1);
    setNombre('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput placeholder="Tu nombre" value={nombre} onChangeText={(t) => { setNombre(t); setError(''); }} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <Text nativeID="error" style={{ color: '#dc2626' }}>{error}</Text>
      <Pressable testID="anotar" onPress={enviar} style={{ minHeight: 48, padding: 12, borderRadius: 8, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text style={{ color: 'white' }}>Anotar</Text>
      </Pressable>
      <Text nativeID="anotados">Pedidos anotados: {anotados}</Text>
    </View>
  );
}
```

#### Al superarla
*Falta el nombre*, en rojo. El cliente se pone colorado, escribe su nombre y anota. Doña Nácar asiente: —Ahora sé de quién es cada cosa.

#### Imagen
- Un espejo con un campo vacío y un mensaje rojo abajo.
- Un cliente (pescador joven con campera impermeable cerrada) colorado de vergüenza; Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena) asiente.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N02-P6 · El libro de pedidos

```meta
lugar: El Mercado Flotante, el bote de Doña Nácar
personajes: Vex, Gheco, Doña Nácar
carta: Todo junto | dos campos con «Siguiente» · teclado de números · se envía con la tecla · avisa lo que falta
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
Doña Nácar quiere el libro de pedidos entero: qué cosa y cuántas, que pase solo del primer campo al segundo y que se anote con la tecla del teclado.

#### Gheco sugiere
Es todo lo del nodo junto. Ya está casi todo; falta conectar los dos campos:

- el primero, con `returnKeyType="next"` y `onSubmitEditing={() => campoCantidad.current?.focus()}`;
- el segundo, con `ref={campoCantidad}`, `keyboardType="numeric"`, `returnKeyType="send"` y `onSubmitEditing={anotar}`.

#### Desafío
Conectá los dos campos del libro de pedidos.

#### Pasos
1. Completá el primer `TextInput` con `returnKeyType` y `onSubmitEditing`.
2. Completá el segundo con `ref`, `keyboardType`, `returnKeyType` y `onSubmitEditing`.
3. Tocá **Ejecutar**: se anota *red* y *2*, con Enter en cada uno.

#### Eventos
```
escribir #cosa red
tecla Enter
escribir #cuantas 2
tecla Enter
```

#### Estado
```
#libro
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';
import { View, Text, TextInput, type TextInputInstance } from 'react-native';

export default function App() {
  const [cosa, setCosa] = useState('');
  const [cuantas, setCuantas] = useState('');
  const [libro, setLibro] = useState<string[]>([]);
  const [error, setError] = useState('');
  const campoCantidad = useRef<TextInputInstance>(null);

  function anotar() {
    if (cosa.trim() === '' || Number(cuantas) <= 0) {
      setError('Falta qué o cuántas');
      return;
    }
    setLibro([...libro, `${Number(cuantas)} × ${cosa}`]);
    setCosa('');
    setCuantas('');
    setError('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput nativeID="cosa" placeholder="Qué" value={cosa} onChangeText={setCosa} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <TextInput nativeID="cuantas" placeholder="Cuántas" value={cuantas} onChangeText={setCuantas} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <Text style={{ color: '#dc2626' }}>{error}</Text>
      <Text nativeID="libro">Libro: {libro.join(', ') || 'vacío'}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#libro: Libro: 2 × red
```

#### Solución
```tsx
import { useRef, useState } from 'react';
import { View, Text, TextInput, type TextInputInstance } from 'react-native';

export default function App() {
  const [cosa, setCosa] = useState('');
  const [cuantas, setCuantas] = useState('');
  const [libro, setLibro] = useState<string[]>([]);
  const [error, setError] = useState('');
  const campoCantidad = useRef<TextInputInstance>(null);

  function anotar() {
    if (cosa.trim() === '' || Number(cuantas) <= 0) {
      setError('Falta qué o cuántas');
      return;
    }
    setLibro([...libro, `${Number(cuantas)} × ${cosa}`]);
    setCosa('');
    setCuantas('');
    setError('');
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <TextInput nativeID="cosa" placeholder="Qué" returnKeyType="next" onSubmitEditing={() => campoCantidad.current?.focus()} value={cosa} onChangeText={setCosa} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <TextInput nativeID="cuantas" ref={campoCantidad} placeholder="Cuántas" keyboardType="numeric" returnKeyType="send" onSubmitEditing={anotar} value={cuantas} onChangeText={setCuantas} style={{ borderWidth: 1, borderRadius: 8, padding: 12 }} />
      <Text style={{ color: '#dc2626' }}>{error}</Text>
      <Text nativeID="libro">Libro: {libro.join(', ') || 'vacío'}</Text>
    </View>
  );
}
```

#### Al superarla
*Libro: 2 × red.* Doña Nácar anota pedidos toda la tarde sin despegar los ojos del espejo. Al cerrar el puesto, le da a Vex una perla chiquita, color de mar. —Por el libro —dice.

#### Imagen
- El bote de Doña Nácar al atardecer, con los faroles encendidos y una fila de clientes.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) le da una perla chiquita a Vex.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

## R02-N03 · Listas larguísimas: FlatList a fondo

```meta
tipo: tema
padre: R02-N02
precio: 10
criatura: ogro
temas: rn.listas
usa: react.native, react.listas
```

### Crónica

A la mañana, Doña Nácar le muestra a Vex el **registro del Mercado**: cientos de botes, cada uno con su dueño y lo que vende. —Quiero verlos en el espejo —dice—. Todos. Con una rayita entre uno y otro, un título arriba, y si no hay nada, que me lo diga, no que me deje la pantalla en blanco.

—Eso no va en un `ScrollView` —dice Gheco—. Con cientos, el espejo se ahoga. Va en una `FlatList`.

### Objetivos

- Saber por qué una lista larga va en `FlatList` y no en `ScrollView` con `map`.
- Usar `data`, `renderItem` y `keyExtractor`.
- Sumar una rayita entre renglones (`ItemSeparatorComponent`), un título (`ListHeaderComponent`) y un mensaje cuando está vacía (`ListEmptyComponent`).
- Agrupar en secciones con `SectionList`.

### Antes de empezar

- Las listas de React (`map` y `key`) y `ScrollView` (R01-N04).

### Explicación

#### ¿Por qué no `ScrollView`?
`ScrollView` dibuja **todo** lo de adentro, aunque no se vea. Con 20 cosas, bien; con 1000, el celular tarda y se traba. `FlatList` dibuja **solo lo que se ve** (y un poquito más), y va dibujando a medida que deslizás.

#### `FlatList`
```tsx
<FlatList
  data={botes}
  keyExtractor={(bote) => bote.codigo}
  renderItem={({ item }) => <Text>{item.nombre}</Text>}
/>
```

- `data`: la lista;
- `renderItem`: recibe `{ item, index }` y devuelve cómo se ve cada renglón;
- `keyExtractor`: la `key` de cada renglón (como en React). Si cada cosa tiene `id` o `key`, la usa sola.

#### Los agregados
| Prop | Qué es |
|---|---|
| `ItemSeparatorComponent` | lo que va **entre** dos renglones |
| `ListHeaderComponent` | lo de arriba de todo |
| `ListFooterComponent` | lo de abajo de todo |
| `ListEmptyComponent` | lo que se ve si `data` está vacía |

#### `SectionList`
Como `FlatList`, pero en grupos: `sections={[{ title: 'Perlas', data: […] }, …]}`, con `renderSectionHeader` para el título de cada grupo.

### Código de ejemplo

```tsx
import { View, Text, FlatList } from 'react-native';

const BOTES = [
  { codigo: 'b1', nombre: 'La Gaviota', vende: 'redes' },
  { codigo: 'b2', nombre: 'El Nácar', vende: 'perlas' },
  { codigo: 'b3', nombre: 'Marea Baja', vende: 'pescado seco' },
];

export default function Registro() {
  return (
    <FlatList
      data={BOTES}
      keyExtractor={(bote) => bote.codigo}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item.nombre}: {item.vende}</Text>}
      ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#cbd5e1' }} />}
      ListHeaderComponent={<Text style={{ padding: 16, fontWeight: 'bold' }}>Registro del Mercado</Text>}
      ListEmptyComponent={<Text style={{ padding: 16 }}>No hay botes</Text>}
    />
  );
}
```

### ¿Para qué sirve?

Mensajes, contactos, productos, canciones: casi todas las apps son una lista larga. `FlatList` es la pieza que más vas a usar en React Native.

### Errores habituales

**Ogro: una lista larga en un `ScrollView` con `map`.** Se dibuja todo de una vez y el celular se traba.

**Sin `keyExtractor` ni `id`.** Usa la posición, y al borrar o mover se mezcla.

**Una `FlatList` adentro de un `ScrollView`.** Pierde lo que la hace rápida (y avisa): usá `ListHeaderComponent` para lo de arriba.

### Referencias

- [FlatList](https://reactnative.dev/docs/flatlist) (en inglés).
- [SectionList](https://reactnative.dev/docs/sectionlist) (en inglés).

### Micro-misión R02-N03-P1 · El registro en FlatList

```meta
lugar: El Mercado Flotante, el registro
personajes: Vex, Gheco, Doña Nácar
criatura: ogro
carta: FlatList | data, renderItem={({ item }) => …}, keyExtractor · dibuja solo lo que se ve · ScrollView dibuja todo
recompensa: xp 10, oro 10
```

#### Escena
Vex puso los botes del registro en un `ScrollView` con `map`, y el espejo tarda un montón en mostrarse. Un ogro de algas se sienta encima, pesado, y lo traba más.

#### Gheco sugiere
`FlatList` dibuja **solo lo que se ve**. Recibe la lista en `data`, cómo se ve cada renglón en `renderItem` (que recibe `{ item }`) y la `key` de cada uno en `keyExtractor`:

```tsx
<FlatList
  data={BOTES}
  keyExtractor={(bote) => bote.codigo}
  renderItem={({ item }) => <Text>{item.nombre}</Text>}
/>
```

#### Desafío
Pasá el registro a una `FlatList`.

#### Pasos
1. Importá `FlatList` (y sacá `ScrollView`).
2. Cambiá el `ScrollView` con el `map` por la `FlatList` de arriba (con el mismo estilo de renglón).
3. Tocá **Ejecutar**.

#### Estado
```
pantalla
dibujos FlatList
```

#### Código inicial
```tsx
import { Text, ScrollView } from 'react-native';

const BOTES = [
  { codigo: 'b1', nombre: 'La Gaviota' },
  { codigo: 'b2', nombre: 'El Nácar' },
  { codigo: 'b3', nombre: 'Marea Baja' },
];

export default function App() {
  return (
    <ScrollView>
      {BOTES.map((bote) => (
        <Text key={bote.codigo} style={{ padding: 16 }}>{bote.nombre}</Text>
      ))}
    </ScrollView>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: La Gaviota
pantalla: El Nácar
pantalla: Marea Baja
dibujos FlatList: 1
```

#### Solución
```tsx
import { Text, FlatList } from 'react-native';

const BOTES = [
  { codigo: 'b1', nombre: 'La Gaviota' },
  { codigo: 'b2', nombre: 'El Nácar' },
  { codigo: 'b3', nombre: 'Marea Baja' },
];

export default function App() {
  return (
    <FlatList
      data={BOTES}
      keyExtractor={(bote) => bote.codigo}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item.nombre}</Text>}
    />
  );
}
```

#### Al superarla
El registro aparece al instante. El ogro, sin nada que trabar, se resbala del espejo y cae al agua con un *plaf*.

#### Imagen
- Un libro de registro enorme abierto sobre una mesa en un bote, con cientos de nombres de botes.
- Un ogro de algas (criatura de estática verde y pesada) que se resbala y cae al agua.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena), Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N03-P2 · Una rayita entre botes

```meta
lugar: El Mercado Flotante, el registro
personajes: Vex, Gheco, Doña Nácar
carta: ItemSeparatorComponent | lo que va entre dos renglones (no antes del primero ni después del último) · una pieza: () => <View … />
recompensa: xp 10, oro 10
```

#### Escena
—No sé dónde termina un bote y empieza el otro —dice Doña Nácar, achicando los ojos.

#### Gheco sugiere
`ItemSeparatorComponent` es lo que va **entre** dos renglones (no antes del primero ni después del último). Se le pasa una pieza:

```tsx
ItemSeparatorComponent={() => <View testID="raya" style={{ height: 1, backgroundColor: '#cbd5e1' }} />}
```

#### Desafío
Poné una rayita entre los botes.

#### Pasos
1. Agregale a la `FlatList` el `ItemSeparatorComponent` de arriba.
2. Tocá **Ejecutar**: con cuatro botes, tienen que ser tres rayas.

#### Estado
```
[data-testid="raya"] #
```

#### Código inicial
```tsx
import { View, Text, FlatList } from 'react-native';

const BOTES = [
  { codigo: 'b1', nombre: 'La Gaviota' },
  { codigo: 'b2', nombre: 'El Nácar' },
  { codigo: 'b3', nombre: 'Marea Baja' },
  { codigo: 'b4', nombre: 'Viento Sur' },
];

export default function App() {
  return (
    <FlatList
      data={BOTES}
      keyExtractor={(bote) => bote.codigo}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item.nombre}</Text>}
    />
  );
}
```

#### Salida esperada
```
── Estado ──
[data-testid="raya"] #: 3
```

#### Solución
```tsx
import { View, Text, FlatList } from 'react-native';

const BOTES = [
  { codigo: 'b1', nombre: 'La Gaviota' },
  { codigo: 'b2', nombre: 'El Nácar' },
  { codigo: 'b3', nombre: 'Marea Baja' },
  { codigo: 'b4', nombre: 'Viento Sur' },
];

export default function App() {
  return (
    <FlatList
      data={BOTES}
      keyExtractor={(bote) => bote.codigo}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item.nombre}</Text>}
      ItemSeparatorComponent={() => <View testID="raya" style={{ height: 1, backgroundColor: '#cbd5e1' }} />}
    />
  );
}
```

#### Al superarla
Tres rayitas finas separan los cuatro botes. Doña Nácar los recorre con el dedo, uno por uno, y asiente.

#### Imagen
- Un espejo con una lista de cuatro nombres separados por rayitas finas.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) recorre la lista con el dedo.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N03-P3 · Cuando no hay nadie

```meta
lugar: El Mercado Flotante, de madrugada
personajes: Vex, Gheco, Doña Nácar
carta: ListEmptyComponent | lo que se ve cuando data está vacía · mejor que una pantalla en blanco
recompensa: xp 10, oro 10
```

#### Escena
De madrugada, el Mercado está vacío y el espejo muestra la pantalla en blanco. Doña Nácar piensa que se rompió.

#### Gheco sugiere
`ListEmptyComponent` es lo que la lista muestra cuando **`data` está vacía**. Así no queda en blanco:

```tsx
ListEmptyComponent={<Text style={{ padding: 16 }}>Todavía no llegó ningún bote</Text>}
```

#### Desafío
Mostrá un mensaje cuando no hay botes.

#### Pasos
1. Agregale a la `FlatList` el `ListEmptyComponent` de arriba.
2. Tocá **Ejecutar**.

#### Estado
```
pantalla
```

#### Código inicial
```tsx
import { Text, FlatList } from 'react-native';

type Bote = { codigo: string; nombre: string };
const BOTES: Bote[] = [];

export default function App() {
  return (
    <FlatList
      data={BOTES}
      keyExtractor={(bote) => bote.codigo}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item.nombre}</Text>}
    />
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Todavía no llegó ningún bote
```

#### Solución
```tsx
import { Text, FlatList } from 'react-native';

type Bote = { codigo: string; nombre: string };
const BOTES: Bote[] = [];

export default function App() {
  return (
    <FlatList
      data={BOTES}
      keyExtractor={(bote) => bote.codigo}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item.nombre}</Text>}
      ListEmptyComponent={<Text style={{ padding: 16 }}>Todavía no llegó ningún bote</Text>}
    />
  );
}
```

#### Al superarla
*Todavía no llegó ningún bote.* Doña Nácar se tranquiliza y se sienta a esperar el amanecer con el termo. Al rato, se oye el primer remo.

#### Imagen
- El Mercado Flotante de madrugada, vacío, con niebla sobre el agua y faroles apagados.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena) sentada con un termo, esperando.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N03-P4 · El título del registro

```meta
lugar: El Mercado Flotante, el registro
personajes: Vex, Gheco, Doña Nácar
carta: ListHeaderComponent | lo de arriba de todo, que se desliza con la lista · ListFooterComponent, lo de abajo · no meter la FlatList en un ScrollView
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Vex puso el título del registro arriba, afuera de la lista, y quedó fijo: ocupa lugar aunque deslices. Doña Nácar quiere que se vaya para arriba con los botes.

#### Gheco sugiere
`ListHeaderComponent` va **arriba de todo** y se desliza con la lista. `ListFooterComponent`, abajo de todo. Así no hace falta meter la `FlatList` adentro de un `ScrollView` (que le saca lo rápido):

```tsx
ListHeaderComponent={<Text>Registro del Mercado</Text>}
ListFooterComponent={<Text>Fin del registro</Text>}
```

#### Desafío
Pasá el título y el pie adentro de la lista.

#### Pasos
1. Sacá el `View` de afuera y los dos `Text` sueltos.
2. Agregale a la `FlatList` el `ListHeaderComponent` y el `ListFooterComponent` con esos textos.
3. Tocá **Ejecutar**.

#### Estado
```
pantalla
```

#### Código inicial
```tsx
import { View, Text, FlatList } from 'react-native';

const BOTES = [
  { codigo: 'b1', nombre: 'La Gaviota' },
  { codigo: 'b2', nombre: 'El Nácar' },
];

export default function App() {
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ padding: 16, fontWeight: 'bold' }}>Título</Text>
      <FlatList
        data={BOTES}
        keyExtractor={(bote) => bote.codigo}
        renderItem={({ item }) => <Text style={{ padding: 16 }}>{item.nombre}</Text>}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Registro del Mercado
pantalla: La Gaviota
pantalla: El Nácar
pantalla: Fin del registro
```

#### Solución
```tsx
import { Text, FlatList } from 'react-native';

const BOTES = [
  { codigo: 'b1', nombre: 'La Gaviota' },
  { codigo: 'b2', nombre: 'El Nácar' },
];

export default function App() {
  return (
    <FlatList
      data={BOTES}
      keyExtractor={(bote) => bote.codigo}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item.nombre}</Text>}
      ListHeaderComponent={<Text style={{ padding: 16, fontWeight: 'bold' }}>Registro del Mercado</Text>}
      ListFooterComponent={<Text style={{ padding: 16, color: '#64748b' }}>Fin del registro</Text>}
    />
  );
}
```

#### Al superarla
El título sube con la lista y abajo aparece *Fin del registro*. Doña Nácar lo lee en voz alta, solemne, como el final de un libro.

#### Imagen
- El libro de registro cerrado sobre la mesa del bote, con la tapa grabada «Registro del Mercado».
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) lee en voz alta.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N03-P5 · Por puestos

```meta
lugar: El Mercado Flotante, el registro
personajes: Vex, Gheco, Mareo, Ola
carta: SectionList | sections={[{ title, data }]} · renderSectionHeader={({ section }) => …} · como FlatList, en grupos
recompensa: xp 10, oro 10
```

#### Escena
Mareo y Ola quieren encontrar rápido los botes que venden dulces. Proponen agrupar el registro por lo que vende cada uno.

#### Gheco sugiere
`SectionList` es como `FlatList`, pero en **grupos**. Cada grupo tiene un `title` y su `data`. `renderSectionHeader` dibuja el título de cada grupo:

```tsx
<SectionList
  sections={PUESTOS}
  keyExtractor={(bote) => bote}
  renderItem={({ item }) => <Text>{item}</Text>}
  renderSectionHeader={({ section }) => <Text>{section.title}</Text>}
/>
```

#### Desafío
Agrupá el registro con una `SectionList`.

#### Pasos
1. En lugar de `___`, escribí `renderSectionHeader={({ section }) => <Text style={{ padding: 8, fontWeight: 'bold', backgroundColor: '#e2e8f0' }}>{section.title}</Text>}`.
2. Tocá **Ejecutar**.

#### Estado
```
pantalla
```

#### Código inicial
```tsx
import { Text, SectionList } from 'react-native';

const PUESTOS = [
  { title: 'Dulces', data: ['Caramelo de Algas', 'La Melcocha'] },
  { title: 'Redes', data: ['La Gaviota'] },
];

export default function App() {
  return (
    <SectionList
      sections={PUESTOS}
      keyExtractor={(bote) => bote}
      renderItem={({ item }) => <Text style={{ padding: 12 }}>{item}</Text>}
      ___
    />
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Dulces
pantalla: Caramelo de Algas
pantalla: La Melcocha
pantalla: Redes
pantalla: La Gaviota
```

#### Solución
```tsx
import { Text, SectionList } from 'react-native';

const PUESTOS = [
  { title: 'Dulces', data: ['Caramelo de Algas', 'La Melcocha'] },
  { title: 'Redes', data: ['La Gaviota'] },
];

export default function App() {
  return (
    <SectionList
      sections={PUESTOS}
      keyExtractor={(bote) => bote}
      renderItem={({ item }) => <Text style={{ padding: 12 }}>{item}</Text>}
      renderSectionHeader={({ section }) => <Text style={{ padding: 8, fontWeight: 'bold', backgroundColor: '#e2e8f0' }}>{section.title}</Text>}
    />
  );
}
```

#### Al superarla
*Dulces* arriba, con sus dos botes. Mareo y Ola salen corriendo por los tablones hacia el Caramelo de Algas, empujándose.

#### Imagen
- Un bote con frascos de caramelos de colores y un cartel «Caramelo de Algas».
- Mareo y Ola (mellizos de 10 años, buzos de lana verde y naranja, gorros con pompón) corren por los tablones, empujándose.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N03-P6 · El registro completo

```meta
lugar: El Mercado Flotante, el registro
personajes: Vex, Gheco, Doña Nácar
carta: Todo junto | keyExtractor · separador · título · mensaje si está vacía · el estado cambia y la lista se acomoda
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
Al final del día, los botes se van. Doña Nácar quiere un botón para **vaciar** el registro, y que la lista lo muestre bien: con su título y el mensaje de que no queda nadie.

#### Gheco sugiere
Con la lista en el estado, al cambiarla la `FlatList` se acomoda sola. Le faltan dos piezas:

- `ListHeaderComponent` con el título, que queda aunque esté vacía;
- `ListEmptyComponent` con el mensaje.

#### Desafío
Completá la lista para que se vea bien vacía.

#### Pasos
1. Agregale `ListHeaderComponent={<Text style={{ padding: 16, fontWeight: 'bold' }}>Registro del Mercado</Text>}`.
2. Agregale `ListEmptyComponent={<Text style={{ padding: 16 }}>Se fueron todos los botes</Text>}`.
3. Tocá **Ejecutar**: se toca **Vaciar**.

#### Eventos
```
tocar #vaciar
```

#### Estado
```
pantalla
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';

const BOTES = [
  { codigo: 'b1', nombre: 'La Gaviota' },
  { codigo: 'b2', nombre: 'El Nácar' },
];

export default function App() {
  const [botes, setBotes] = useState(BOTES);

  return (
    <View style={{ flex: 1 }}>
      <Pressable testID="vaciar" onPress={() => setBotes([])} style={{ minHeight: 48, padding: 12, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text style={{ color: 'white' }}>Vaciar</Text>
      </Pressable>
      <FlatList
        data={botes}
        keyExtractor={(bote) => bote.codigo}
        renderItem={({ item }) => <Text style={{ padding: 16 }}>{item.nombre}</Text>}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#cbd5e1' }} />}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Vaciar
pantalla: Registro del Mercado
pantalla: Se fueron todos los botes
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';

const BOTES = [
  { codigo: 'b1', nombre: 'La Gaviota' },
  { codigo: 'b2', nombre: 'El Nácar' },
];

export default function App() {
  const [botes, setBotes] = useState(BOTES);

  return (
    <View style={{ flex: 1 }}>
      <Pressable testID="vaciar" onPress={() => setBotes([])} style={{ minHeight: 48, padding: 12, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text style={{ color: 'white' }}>Vaciar</Text>
      </Pressable>
      <FlatList
        data={botes}
        keyExtractor={(bote) => bote.codigo}
        renderItem={({ item }) => <Text style={{ padding: 16 }}>{item.nombre}</Text>}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#cbd5e1' }} />}
        ListHeaderComponent={<Text style={{ padding: 16, fontWeight: 'bold' }}>Registro del Mercado</Text>}
        ListEmptyComponent={<Text style={{ padding: 16 }}>Se fueron todos los botes</Text>}
      />
    </View>
  );
}
```

#### Al superarla
*Registro del Mercado. Se fueron todos los botes.* Doña Nácar apaga los faroles uno por uno. —Mañana —dice—, te enseño lo más difícil: que el espejo no se canse.

#### Imagen
- El Mercado Flotante de noche, casi vacío; Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena) apaga un farol.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco caminan por un tablón.

## R02-N04 · Recargar, cargar más y no dibujar de más

```meta
tipo: tema
padre: R02-N03
precio: 10
criatura: esqueleto
temas: rn.listas
usa: react.native, react.estado, react.rendimiento
```

### Crónica

A la mañana siguiente, el Mercado está repleto. Los botes llegan sin parar y el registro de Vex queda viejo enseguida. Además, cada vez que alguien toca algo, el espejo tarda: vuelve a dibujar **todos** los botes, aunque no hayan cambiado.

—En el Mercado —dice Doña Nácar— se trabaja así: se tira la red para ver qué llegó, se pide más cuando se acaba, y no se cuenta dos veces lo que ya está contado.

### Objetivos

- Tirar la lista para abajo para recargar: `refreshing` y `onRefresh` (y `RefreshControl` en un `ScrollView`).
- Cargar más cuando se llega al final: `onEndReached`.
- No volver a dibujar lo que no cambió: `memo` y `useCallback`.

### Antes de empezar

- `FlatList` (R02-N03); `memo` y `useCallback` de React (Prismalia).

### Explicación

#### Tirar para recargar
En casi todas las apps, si tirás la lista para abajo desde arriba de todo, aparece una ruedita y se recarga. En `FlatList`:

```tsx
<FlatList refreshing={recargando} onRefresh={recargar} … />
```

`onRefresh` pasa al tirar; `refreshing` dice si se muestra la ruedita. En un `ScrollView`, lo mismo va en `refreshControl={<RefreshControl refreshing={…} onRefresh={…} />}`. En el Espejo, con el evento `recargar`.

#### Cargar más
`onEndReached` pasa cuando la lista llega **cerca del final**. Ahí se piden más cosas y se suman a la lista. `onEndReachedThreshold={0.5}` dice qué tan cerca (media pantalla antes).

#### No dibujar de más
Cuando cambia el estado de la pantalla, React vuelve a dibujar todas las piezas de adentro. Con `memo`, una pieza **se saltea** si sus props no cambiaron:

```tsx
const Bote = memo(function Bote({ nombre }: { nombre: string }) { … });
```

Pero si le pasás una función nueva en cada dibujo (`onPress={() => …}`), las props cambian siempre. `useCallback` guarda la misma función entre dibujos. El estado `dibujos Bote` dice cuántas veces se dibujó.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { Text, FlatList } from 'react-native';

export default function Registro() {
  const [botes, setBotes] = useState(['La Gaviota', 'El Nácar']);
  const [recargando, setRecargando] = useState(false);

  function recargar() {
    setRecargando(true);
    setTimeout(() => {
      setBotes((antes) => ['Recién llegado', ...antes]);
      setRecargando(false);
    }, 1000);
  }

  return (
    <FlatList
      data={botes}
      keyExtractor={(bote) => bote}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
      refreshing={recargando}
      onRefresh={recargar}
    />
  );
}
```

### ¿Para qué sirve?

Recargar y cargar más es cómo se usan las redes, los mensajes y las tiendas. Y que la lista no se dibuje de más es lo que hace que una app se sienta rápida.

### Errores habituales

**Esqueleto: `refreshing` siempre en `true`.** La ruedita no se va nunca: ponelo en `false` cuando termina.

**Cargar dos veces lo mismo.** `onEndReached` puede llegar más de una vez: no pidas más si ya estás cargando.

**`memo` con una función nueva en cada dibujo.** No sirve: usá `useCallback`.

### Referencias

- [RefreshControl](https://reactnative.dev/docs/refreshcontrol) (en inglés).
- [Optimizar FlatList](https://reactnative.dev/docs/optimizing-flatlist-configuration) (en inglés).

### Micro-misión R02-N04-P1 · Tirar la red

```meta
lugar: El Mercado Flotante, la mañana
personajes: Vex, Gheco, Doña Nácar
carta: Tirar para recargar | refreshing={recargando} · onRefresh={recargar} · la ruedita se va cuando refreshing vuelve a false
recompensa: xp 10, oro 10
```

#### Escena
Llegó un bote nuevo, pero el registro del espejo no se enteró. Doña Nácar tira la lista para abajo con el dedo, como tirando una red. No pasa nada.

#### Gheco sugiere
Para recargar tirando para abajo, la `FlatList` necesita dos props:

```tsx
refreshing={recargando}
onRefresh={recargar}
```

`onRefresh` pasa al tirar; `refreshing` muestra la ruedita mientras es `true`.

#### Desafío
Hacé que la lista se recargue al tirarla.

#### Pasos
1. Agregale a la `FlatList` `refreshing={recargando}` y `onRefresh={recargar}`.
2. Tocá **Ejecutar**: se tira la lista y se espera un segundo.

#### Eventos
```
recargar
esperar 1000
```

#### Estado
```
pantalla
```

#### Código inicial
```tsx
import { useState } from 'react';
import { Text, FlatList } from 'react-native';

export default function App() {
  const [botes, setBotes] = useState(['La Gaviota', 'El Nácar']);
  const [recargando, setRecargando] = useState(false);

  function recargar() {
    setRecargando(true);
    setTimeout(() => {
      setBotes((antes) => ['Viento Sur', ...antes]);
      setRecargando(false);
    }, 1000);
  }

  return (
    <FlatList
      data={botes}
      keyExtractor={(bote) => bote}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
    />
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Viento Sur
pantalla: La Gaviota
pantalla: El Nácar
```

#### Solución
```tsx
import { useState } from 'react';
import { Text, FlatList } from 'react-native';

export default function App() {
  const [botes, setBotes] = useState(['La Gaviota', 'El Nácar']);
  const [recargando, setRecargando] = useState(false);

  function recargar() {
    setRecargando(true);
    setTimeout(() => {
      setBotes((antes) => ['Viento Sur', ...antes]);
      setRecargando(false);
    }, 1000);
  }

  return (
    <FlatList
      data={botes}
      keyExtractor={(bote) => bote}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
      refreshing={recargando}
      onRefresh={recargar}
    />
  );
}
```

#### Al superarla
La ruedita gira un segundo y *Viento Sur* aparece arriba de todo. Doña Nácar tira la red de verdad al agua, por costumbre, y saca un zapato.

#### Imagen
- El Mercado Flotante a la mañana, lleno de botes; un bote nuevo llegando con la vela desplegada.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) saca un zapato viejo de una red, divertida.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N04-P2 · Recargar la vidriera

```meta
lugar: El Mercado Flotante, la mañana
personajes: Vex, Gheco, Doña Nácar
criatura: esqueleto
carta: RefreshControl | en un ScrollView: refreshControl={<RefreshControl refreshing={…} onRefresh={…} />} · lo mismo que en FlatList
recompensa: xp 10, oro 10
```

#### Escena
La vidriera de Doña Nácar no es una lista: es un `ScrollView` con unas pocas perlas. También quiere recargarla tirando. Un esqueleto se ríe: —¡Los ScrollView no se recargan!

#### Gheco sugiere
Sí se recargan: con `refreshControl`, al que se le pasa un `RefreshControl` con las mismas dos props:

```tsx
<ScrollView refreshControl={<RefreshControl refreshing={recargando} onRefresh={recargar} />}>
```

#### Desafío
Hacé que la vidriera se recargue al tirarla.

#### Pasos
1. Importá `RefreshControl`.
2. Agregale al `ScrollView` el `refreshControl` de arriba.
3. Tocá **Ejecutar**: se tira la vidriera y se espera un segundo.

#### Eventos
```
recargar
esperar 1000
```

#### Estado
```
#veces
```

#### Código inicial
```tsx
import { useState } from 'react';
import { Text, ScrollView } from 'react-native';

export default function App() {
  const [veces, setVeces] = useState(0);
  const [recargando, setRecargando] = useState(false);

  function recargar() {
    setRecargando(true);
    setTimeout(() => {
      setVeces((v) => v + 1);
      setRecargando(false);
    }, 1000);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 24, gap: 12 }}>
      <Text nativeID="veces">Vidriera recargada {veces} vez</Text>
      <Text>Perla rosada · Perla negra · Perla de mar</Text>
    </ScrollView>
  );
}
```

#### Salida esperada
```
── Estado ──
#veces: Vidriera recargada 1 vez
```

#### Solución
```tsx
import { useState } from 'react';
import { Text, ScrollView, RefreshControl } from 'react-native';

export default function App() {
  const [veces, setVeces] = useState(0);
  const [recargando, setRecargando] = useState(false);

  function recargar() {
    setRecargando(true);
    setTimeout(() => {
      setVeces((v) => v + 1);
      setRecargando(false);
    }, 1000);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 24, gap: 12 }} refreshControl={<RefreshControl refreshing={recargando} onRefresh={recargar} />}>
      <Text nativeID="veces">Vidriera recargada {veces} vez</Text>
      <Text>Perla rosada · Perla negra · Perla de mar</Text>
    </ScrollView>
  );
}
```

#### Al superarla
*Vidriera recargada 1 vez.* El esqueleto se queda con la boca abierta y se le cae la mandíbula al agua.

#### Imagen
- Una vidriera de madera en el bote de Doña Nácar, con perlas sobre terciopelo.
- Un esqueleto de coral blanco al que se le cae la mandíbula al agua.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho), Doña Nácar y Gheco.

### Micro-misión R02-N04-P3 · Más botes

```meta
lugar: El Mercado Flotante, la mañana
personajes: Vex, Gheco, Doña Nácar
carta: onEndReached | pasa cuando la lista llega cerca del final · ahí se piden más y se suman · onEndReachedThreshold={0.5}
recompensa: xp 10, oro 10
```

#### Escena
El registro tiene cien botes, pero Vex solo carga los primeros veinte. Doña Nácar llega al final y quiere ver más.

#### Gheco sugiere
`onEndReached` pasa cuando la lista llega **cerca del final**. Ahí se suman los siguientes. `onEndReachedThreshold={0.5}` dice qué tan cerca (media pantalla antes):

```tsx
<FlatList onEndReached={cargarMas} onEndReachedThreshold={0.5} … />
```

#### Desafío
Hacé que se carguen más botes al llegar al final.

#### Pasos
1. Agregale a la `FlatList` `onEndReached={cargarMas}` y `onEndReachedThreshold={0.5}`.
2. Tocá **Ejecutar**: se desliza hasta el final.

#### Eventos
```
deslizar final
```

#### Estado
```
#cargados
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, FlatList } from 'react-native';

const TODOS = Array.from({ length: 100 }, (_, i) => `Bote ${i + 1}`);

export default function App() {
  const [botes, setBotes] = useState(TODOS.slice(0, 20));

  function cargarMas() {
    setBotes((antes) => TODOS.slice(0, antes.length + 20));
  }

  return (
    <View style={{ flex: 1 }}>
      <Text nativeID="cargados" style={{ padding: 8, fontWeight: 'bold' }}>Cargados: {botes.length}</Text>
      <FlatList
        data={botes}
        keyExtractor={(bote) => bote}
        renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#cargados: Cargados: 60
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, FlatList } from 'react-native';

const TODOS = Array.from({ length: 100 }, (_, i) => `Bote ${i + 1}`);

export default function App() {
  const [botes, setBotes] = useState(TODOS.slice(0, 20));

  function cargarMas() {
    setBotes((antes) => TODOS.slice(0, antes.length + 20));
  }

  return (
    <View style={{ flex: 1 }}>
      <Text nativeID="cargados" style={{ padding: 8, fontWeight: 'bold' }}>Cargados: {botes.length}</Text>
      <FlatList
        data={botes}
        keyExtractor={(bote) => bote}
        renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
        onEndReached={cargarMas}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
}
```

#### Al superarla
Al llegar al final, aparecen veinte botes más. Doña Nácar sigue bajando, y bajando, y se queda dormida en el bote 60.

#### Imagen
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) dormida en una silla del bote, con el espejo en la mano.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) le pone una manta encima; Gheco.

### Micro-misión R02-N04-P4 · Hasta acá llega

```meta
lugar: El Mercado Flotante, la mañana
personajes: Vex, Gheco, Doña Nácar
carta: El final | si ya están todos, no pedir más · ListFooterComponent dice cuántos hay · onEndReached puede llegar más de una vez
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
El registro tiene solo treinta botes, pero cada vez que Doña Nácar llega al final, se pide más igual, aunque no haya. Quiere que abajo diga cuántos hay y que, cuando estén todos, deje de pedir.

#### Gheco sugiere
`onEndReached` puede llegar **más de una vez**. Si ya están todos, no hay que pedir más:

```tsx
function cargarMas() {
  if (botes.length >= TODOS.length) return;
  …
}
```

Y en el pie, `ListFooterComponent`, se muestra cuántos van.

#### Desafío
No pidas más cuando ya están todos, y mostrá cuántos van en el pie.

#### Pasos
1. Al principio de `cargarMas`, escribí el `if` de arriba (y sumá 1 a `pedidos` después).
2. Agregale a la `FlatList` `ListFooterComponent={<Text nativeID="pie" style={{ padding: 16 }}>{botes.length} de {TODOS.length} botes</Text>}`.
3. Tocá **Ejecutar**: se desliza hasta el final tres veces.

#### Eventos
```
deslizar final
deslizar final
deslizar final
```

#### Estado
```
#pie
#pedidos
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, FlatList } from 'react-native';

const TODOS = Array.from({ length: 30 }, (_, i) => `Bote ${i + 1}`);

export default function App() {
  const [botes, setBotes] = useState(TODOS.slice(0, 15));
  const [pedidos, setPedidos] = useState(0);

  function cargarMas() {
    setPedidos((p) => p + 1);
    setBotes((antes) => TODOS.slice(0, antes.length + 15));
  }

  return (
    <View style={{ flex: 1 }}>
      <Text nativeID="pedidos" style={{ padding: 8 }}>Pedidos de más: {pedidos}</Text>
      <FlatList
        data={botes}
        keyExtractor={(bote) => bote}
        renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
        onEndReached={cargarMas}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#pie: 30 de 30 botes
#pedidos: Pedidos de más: 1
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, FlatList } from 'react-native';

const TODOS = Array.from({ length: 30 }, (_, i) => `Bote ${i + 1}`);

export default function App() {
  const [botes, setBotes] = useState(TODOS.slice(0, 15));
  const [pedidos, setPedidos] = useState(0);

  function cargarMas() {
    if (botes.length >= TODOS.length) return;
    setPedidos((p) => p + 1);
    setBotes((antes) => TODOS.slice(0, antes.length + 15));
  }

  return (
    <View style={{ flex: 1 }}>
      <Text nativeID="pedidos" style={{ padding: 8 }}>Pedidos de más: {pedidos}</Text>
      <FlatList
        data={botes}
        keyExtractor={(bote) => bote}
        renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
        onEndReached={cargarMas}
        onEndReachedThreshold={0.5}
        ListFooterComponent={<Text nativeID="pie" style={{ padding: 16 }}>{botes.length} de {TODOS.length} botes</Text>}
      />
    </View>
  );
}
```

#### Al superarla
*30 de 30 botes.* Por más que Doña Nácar baje, ya no se pide nada. —Bien —dice—. Lo que no hay, no se pide.

#### Imagen
- El final del registro en el espejo, con un pie que dice cuántos botes hay.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena) cierra el libro de registro satisfecha.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N04-P5 · No contar dos veces

```meta
lugar: El Mercado Flotante, la mañana
personajes: Vex, Gheco, Doña Nácar
carta: memo | const Bote = memo(function Bote(…) {…}) · se saltea si sus props no cambiaron · «dibujos Bote» cuenta cuántas veces se dibujó
recompensa: xp 10, oro 10
```

#### Escena
Cada vez que Doña Nácar suma una perla al contador de arriba, el espejo vuelve a dibujar los tres botes, aunque no cambiaron. —Eso es contar dos veces —protesta.

#### Gheco sugiere
Cuando cambia el estado de `App`, React vuelve a dibujar **todas** las piezas de adentro. Con `memo`, una pieza se **saltea** si sus props no cambiaron:

```tsx
import { memo } from 'react';

const Bote = memo(function Bote({ nombre }: { nombre: string }) {
  return <Text>{nombre}</Text>;
});
```

El estado `dibujos Bote` dice cuántas veces se dibujó.

#### Desafío
Hacé que los botes no se vuelvan a dibujar al sumar perlas.

#### Pasos
1. Importá `memo` de `'react'`.
2. Envolvé la función `Bote` con `memo`, como arriba.
3. Tocá **Ejecutar**: se suman tres perlas.

#### Eventos
```
tocar #mas
tocar #mas
tocar #mas
```

#### Estado
```
#perlas
dibujos Bote
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

function Bote({ nombre }: { nombre: string }) {
  return <Text style={{ padding: 16 }}>{nombre}</Text>;
}

export default function App() {
  const [perlas, setPerlas] = useState(0);

  return (
    <View style={{ flex: 1 }}>
      <Pressable testID="mas" onPress={() => setPerlas(perlas + 1)} style={{ minHeight: 48, padding: 12, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text nativeID="perlas" style={{ color: 'white' }}>Perlas: {perlas} (tocá para sumar)</Text>
      </Pressable>
      <Bote nombre="La Gaviota" />
      <Bote nombre="El Nácar" />
      <Bote nombre="Marea Baja" />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#perlas: Perlas: 3 (tocá para sumar)
dibujos Bote: 3
```

#### Solución
```tsx
import { memo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const Bote = memo(function Bote({ nombre }: { nombre: string }) {
  return <Text style={{ padding: 16 }}>{nombre}</Text>;
});

export default function App() {
  const [perlas, setPerlas] = useState(0);

  return (
    <View style={{ flex: 1 }}>
      <Pressable testID="mas" onPress={() => setPerlas(perlas + 1)} style={{ minHeight: 48, padding: 12, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text nativeID="perlas" style={{ color: 'white' }}>Perlas: {perlas} (tocá para sumar)</Text>
      </Pressable>
      <Bote nombre="La Gaviota" />
      <Bote nombre="El Nácar" />
      <Bote nombre="Marea Baja" />
    </View>
  );
}
```

#### Al superarla
Los botes se dibujan una sola vez cada uno, y las perlas suben solas. El espejo de Vex va más liviano, como si le hubieran sacado peso de encima.

#### Imagen
- Un espejo con un contador de perlas arriba y tres nombres de botes quietos abajo, sin destellos.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena) cuenta perlas una sola vez, satisfecha.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N04-P6 · La misma función

```meta
lugar: El Mercado Flotante, la mañana
personajes: Vex, Gheco, Doña Nácar
carta: useCallback | guarda la misma función entre dibujos · useCallback(fn, []) · sin él, una función nueva rompe el memo
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
Ahora cada bote tiene un botón para elegirlo, y el `memo` dejó de servir: al sumar perlas, se vuelven a dibujar todos. Doña Nácar se cruza de brazos.

#### Gheco sugiere
`onElegir={(n) => …}` crea una función **nueva** cada vez que `App` se dibuja, así que las props de `Bote` cambian siempre y `memo` no se saltea nada. `useCallback` guarda **la misma función** entre dibujos:

```tsx
const elegir = useCallback((nombre: string) => setElegido(nombre), []);
<Bote nombre="La Gaviota" onElegir={elegir} />
```

El `[]` del final dice que no depende de nada que cambie.

#### Desafío
Hacé que los botes vuelvan a dibujarse una sola vez.

#### Pasos
1. Importá `useCallback` de `'react'`.
2. Escribí `const elegir = useCallback((nombre: string) => setElegido(nombre), []);` adentro de `App`.
3. Pasale `onElegir={elegir}` a los tres botes.
4. Tocá **Ejecutar**: se suman tres perlas.

#### Eventos
```
tocar #mas
tocar #mas
tocar #mas
```

#### Estado
```
dibujos Bote
```

#### Código inicial
```tsx
import { memo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const Bote = memo(function Bote({ nombre, onElegir }: { nombre: string; onElegir: (nombre: string) => void }) {
  return (
    <Pressable onPress={() => onElegir(nombre)} style={{ padding: 16 }}>
      <Text>{nombre}</Text>
    </Pressable>
  );
});

export default function App() {
  const [perlas, setPerlas] = useState(0);
  const [elegido, setElegido] = useState('ninguno');

  return (
    <View style={{ flex: 1 }}>
      <Pressable testID="mas" onPress={() => setPerlas(perlas + 1)} style={{ minHeight: 48, padding: 12, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text style={{ color: 'white' }}>Perlas: {perlas} · Elegido: {elegido}</Text>
      </Pressable>
      <Bote nombre="La Gaviota" onElegir={(n) => setElegido(n)} />
      <Bote nombre="El Nácar" onElegir={(n) => setElegido(n)} />
      <Bote nombre="Marea Baja" onElegir={(n) => setElegido(n)} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
dibujos Bote: 3
```

#### Solución
```tsx
import { memo, useCallback, useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const Bote = memo(function Bote({ nombre, onElegir }: { nombre: string; onElegir: (nombre: string) => void }) {
  return (
    <Pressable onPress={() => onElegir(nombre)} style={{ padding: 16 }}>
      <Text>{nombre}</Text>
    </Pressable>
  );
});

export default function App() {
  const [perlas, setPerlas] = useState(0);
  const [elegido, setElegido] = useState('ninguno');
  const elegir = useCallback((nombre: string) => setElegido(nombre), []);

  return (
    <View style={{ flex: 1 }}>
      <Pressable testID="mas" onPress={() => setPerlas(perlas + 1)} style={{ minHeight: 48, padding: 12, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text style={{ color: 'white' }}>Perlas: {perlas} · Elegido: {elegido}</Text>
      </Pressable>
      <Bote nombre="La Gaviota" onElegir={elegir} />
      <Bote nombre="El Nácar" onElegir={elegir} />
      <Bote nombre="Marea Baja" onElegir={elegir} />
    </View>
  );
}
```

#### Al superarla
Los botes vuelven a dibujarse una sola vez. Doña Nácar descruza los brazos. Pero a lo lejos, entre los botes, algo grande se mueve bajo el agua, y el mar se pone lento, espeso, como si pesara.

#### Imagen
- El Mercado Flotante a media mañana; a lo lejos, una sombra enorme con muchas cabezas se mueve bajo el agua.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena) mira hacia el mar, preocupada.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

## R02-N05 · Jefe: la Hidra de los Re-renders

```meta
tipo: jefe
padre: R02-N04
precio: 10
criatura: dragon
insignia: Escama de la Hidra
insignia_descripcion: Dormiste a la Hidra de los Re-renders: tus botones responden al dedo y tus listas no se dibujan de más.
temas: rn.tocar, rn.formularios, rn.listas
usa: react.native, react.estado, react.rendimiento
```

### Crónica

Del medio del Mercado sale una **serpiente de mar de cristal con muchas cabezas**: la **Hidra de los Re-renders**. Cada vez que alguien toca algo en un espejo, le crece otra cabeza, y cada cabeza vuelve a dibujar todo desde cero. Los espejos del Mercado se ponen lentos; los botones no responden; las listas se traban.

—¡Dormila! —grita Doña Nácar, escondida atrás de un frasco de perlas—. ¡Una cabeza por vez!

### Objetivos

- Juntar todo lo del Mercado Flotante: botones, formularios, listas largas, recargar y no dibujar de más.

### Antes de empezar

- Los cuatro nodos del Mercado Flotante.

### Explicación

#### Una cabeza por vez
Cada cabeza de la Hidra es un problema del Mercado. En cada micro-misión se duerme una:

1. una lista larga en un `ScrollView`;
2. una pieza que se dibuja de más (`memo`);
3. una función nueva en cada dibujo (`useCallback`);
4. un botón que deja comprar sin perlas (`disabled`);
5. la lista que no se recarga ni carga más.

### Código de ejemplo

```tsx
import { memo, useCallback, useState } from 'react';
import { Text, FlatList, Pressable } from 'react-native';

const Cabeza = memo(function Cabeza({ n, onDormir }: { n: number; onDormir: (n: number) => void }) {
  return (
    <Pressable onPress={() => onDormir(n)}>
      <Text>Cabeza {n}</Text>
    </Pressable>
  );
});

export default function Hidra() {
  const [dormidas, setDormidas] = useState<number[]>([]);
  const dormir = useCallback((n: number) => setDormidas((d) => [...d, n]), []);

  return (
    <FlatList
      data={[1, 2, 3]}
      keyExtractor={(n) => String(n)}
      renderItem={({ item }) => <Cabeza n={item} onDormir={dormir} />}
      ListHeaderComponent={<Text>Dormidas: {dormidas.length}</Text>}
    />
  );
}
```

### ¿Para qué sirve?

Una app que se traba se desinstala. Saber encontrar qué se dibuja de más y arreglarlo es lo que separa una app de juguete de una de verdad.

### Errores habituales

**Poner `memo` en todo.** Solo sirve donde se dibuja de más: mirá primero cuántas veces se dibuja (`dibujos`).

### Referencias

- [Rendimiento en React Native](https://reactnative.dev/docs/performance) (en inglés).

### Micro-misión R02-N05-P1 · La primera cabeza

```meta
lugar: El Mercado Flotante, el centro
personajes: Vex, Gheco, Doña Nácar
criatura: dragon
carta: FlatList | una lista larga no va en un ScrollView con map · data, keyExtractor, renderItem
recompensa: xp 15, oro 10
```

#### Escena
La primera cabeza de la Hidra se enrosca alrededor del registro del Mercado: doscientos botes en un `ScrollView` con `map`, dibujados todos de una vez.

#### Gheco sugiere
Es la lista larga en un `ScrollView` (R02-N03-P1): pasala a una `FlatList`, que dibuja solo lo que se ve.

#### Desafío
Pasá el registro a una `FlatList`.

#### Pasos
1. Cambiá el `ScrollView` con el `map` por una `FlatList` con `data={BOTES}`, `keyExtractor={(bote) => bote}` y `renderItem`.
2. Tocá **Ejecutar**.

#### Estado
```
dibujos FlatList
dibujos ScrollView
```

#### Código inicial
```tsx
import { Text, ScrollView } from 'react-native';

const BOTES = Array.from({ length: 200 }, (_, i) => `Bote ${i + 1}`);

export default function App() {
  return (
    <ScrollView>
      {BOTES.map((bote) => (
        <Text key={bote} style={{ padding: 16 }}>{bote}</Text>
      ))}
    </ScrollView>
  );
}
```

#### Salida esperada
```
── Estado ──
dibujos FlatList: 1
dibujos ScrollView: 17
```

#### Solución
```tsx
import { Text, FlatList } from 'react-native';

const BOTES = Array.from({ length: 200 }, (_, i) => `Bote ${i + 1}`);

export default function App() {
  return (
    <FlatList
      data={BOTES}
      keyExtractor={(bote) => bote}
      renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
    />
  );
}
```

#### Al superarla
La primera cabeza bosteza, cierra los ojos y se hunde despacio en el agua. El registro del Mercado vuelve a andar rápido.

#### Imagen
- La Hidra de los Re-renders: una serpiente de mar de cristal con muchas cabezas, saliendo del medio del Mercado Flotante; una de las cabezas bosteza y se hunde dormida.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena) escondida atrás de un frasco de perlas.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho, chaqueta obsidiana) y Gheco.

### Micro-misión R02-N05-P2 · La cabeza que repite

```meta
lugar: El Mercado Flotante, el centro
personajes: Vex, Gheco
criatura: dragon
carta: memo | la pieza se saltea si sus props no cambiaron · «dibujos» cuenta cuántas veces se dibujó
recompensa: xp 15, oro 10
```

#### Escena
La segunda cabeza repite todo: cada vez que el reloj del Mercado avanza, vuelve a dibujar los cuatro faroles, aunque no cambiaron.

#### Gheco sugiere
Es la pieza que se dibuja de más (R02-N04-P5): envolvé `Farol` con `memo`.

#### Desafío
Hacé que los faroles no se vuelvan a dibujar con cada campanada.

#### Pasos
1. Importá `memo` y envolvé `Farol`.
2. Tocá **Ejecutar**: suenan cuatro campanadas.

#### Eventos
```
tocar #campanada
tocar #campanada
tocar #campanada
tocar #campanada
```

#### Estado
```
dibujos Farol
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

function Farol({ color }: { color: string }) {
  return <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: color }} />;
}

export default function App() {
  const [hora, setHora] = useState(6);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable testID="campanada" onPress={() => setHora(hora + 1)} style={{ minHeight: 48, padding: 12, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text style={{ color: 'white' }}>Son las {hora}</Text>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Farol color="#fde68a" />
        <Farol color="#fca5a5" />
        <Farol color="#a5f3fc" />
        <Farol color="#c4b5fd" />
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
dibujos Farol: 4
```

#### Solución
```tsx
import { memo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const Farol = memo(function Farol({ color }: { color: string }) {
  return <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: color }} />;
});

export default function App() {
  const [hora, setHora] = useState(6);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable testID="campanada" onPress={() => setHora(hora + 1)} style={{ minHeight: 48, padding: 12, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text style={{ color: 'white' }}>Son las {hora}</Text>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Farol color="#fde68a" />
        <Farol color="#fca5a5" />
        <Farol color="#a5f3fc" />
        <Farol color="#c4b5fd" />
      </View>
    </View>
  );
}
```

#### Al superarla
Los faroles quedan quietos, encendidos, y la segunda cabeza se aburre, cabecea y se duerme.

#### Imagen
- Cuatro faroles de colores colgados sobre los botes; una cabeza de la Hidra de cristal que cabecea y se duerme.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N05-P3 · La cabeza que cambia de cara

```meta
lugar: El Mercado Flotante, el centro
personajes: Vex, Gheco
criatura: dragon
carta: useCallback | la misma función entre dibujos · sin ella, memo no sirve
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
La tercera cabeza cambia de cara en cada dibujo: una función nueva cada vez. Por eso el `memo` de las redes no le hace nada.

#### Gheco sugiere
Es la función nueva en cada dibujo (R02-N04-P6): guardala con `useCallback`.

#### Desafío
Hacé que las redes se dibujen una sola vez.

#### Pasos
1. Escribí `const tirar = useCallback((n: string) => setTirada(n), []);` (e importá `useCallback`).
2. Pasale `onTirar={tirar}` a las redes.
3. Tocá **Ejecutar**.

#### Eventos
```
tocar #ola
tocar #ola
```

#### Estado
```
dibujos Red
```

#### Código inicial
```tsx
import { memo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const Red = memo(function Red({ nombre, onTirar }: { nombre: string; onTirar: (n: string) => void }) {
  return (
    <Pressable onPress={() => onTirar(nombre)} style={{ padding: 12 }}>
      <Text>{nombre}</Text>
    </Pressable>
  );
});

export default function App() {
  const [olas, setOlas] = useState(0);
  const [tirada, setTirada] = useState('ninguna');

  return (
    <View style={{ padding: 24, gap: 8 }}>
      <Pressable testID="ola" onPress={() => setOlas(olas + 1)} style={{ minHeight: 48, padding: 12, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text style={{ color: 'white' }}>Olas: {olas} · Tirada: {tirada}</Text>
      </Pressable>
      <Red nombre="Red chica" onTirar={(n) => setTirada(n)} />
      <Red nombre="Red grande" onTirar={(n) => setTirada(n)} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
dibujos Red: 2
```

#### Solución
```tsx
import { memo, useCallback, useState } from 'react';
import { View, Text, Pressable } from 'react-native';

const Red = memo(function Red({ nombre, onTirar }: { nombre: string; onTirar: (n: string) => void }) {
  return (
    <Pressable onPress={() => onTirar(nombre)} style={{ padding: 12 }}>
      <Text>{nombre}</Text>
    </Pressable>
  );
});

export default function App() {
  const [olas, setOlas] = useState(0);
  const [tirada, setTirada] = useState('ninguna');
  const tirar = useCallback((n: string) => setTirada(n), []);

  return (
    <View style={{ padding: 24, gap: 8 }}>
      <Pressable testID="ola" onPress={() => setOlas(olas + 1)} style={{ minHeight: 48, padding: 12, justifyContent: 'center', backgroundColor: '#0e7490' }}>
        <Text style={{ color: 'white' }}>Olas: {olas} · Tirada: {tirada}</Text>
      </Pressable>
      <Red nombre="Red chica" onTirar={tirar} />
      <Red nombre="Red grande" onTirar={tirar} />
    </View>
  );
}
```

#### Al superarla
La tercera cabeza se queda con una sola cara, se mira en el agua, se reconoce y se duerme tranquila.

#### Imagen
- Una cabeza de la Hidra de cristal que se mira en el agua y se duerme; dos redes colgadas de un bote.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N05-P4 · La cabeza que fía

```meta
lugar: El Mercado Flotante, el centro
personajes: Vex, Gheco, Doña Nácar
criatura: dragon
carta: disabled | el botón no responde cuando no se puede · y se muestra apagado
recompensa: xp 15, oro 10
```

#### Escena
La cuarta cabeza se mete en el bote de Doña Nácar y compra perlas sin tener: el botón deja comprar aunque no queden.

#### Gheco sugiere
Es el botón que no se desactiva (R02-N01-P2): `disabled={perlas === 0}`.

#### Desafío
Hacé que no se pueda comprar sin perlas.

#### Pasos
1. Agregale al `Pressable` `disabled={perlas === 0}`.
2. Tocá **Ejecutar**: se toca **Comprar** tres veces.

#### Eventos
```
tocar #comprar
tocar #comprar
tocar #comprar
```

#### Estado
```
#perlas
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [perlas, setPerlas] = useState(2);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="perlas">A la Hidra le quedan {perlas} perlas</Text>
      <Pressable testID="comprar" onPress={() => setPerlas(perlas - 1)} style={{ minHeight: 48, padding: 12, borderRadius: 8, justifyContent: 'center', backgroundColor: perlas === 0 ? '#64748b' : '#0e7490' }}>
        <Text style={{ color: 'white' }}>Comprar</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#perlas: A la Hidra le quedan 0 perlas
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function App() {
  const [perlas, setPerlas] = useState(2);

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text nativeID="perlas">A la Hidra le quedan {perlas} perlas</Text>
      <Pressable testID="comprar" disabled={perlas === 0} onPress={() => setPerlas(perlas - 1)} style={{ minHeight: 48, padding: 12, borderRadius: 8, justifyContent: 'center', backgroundColor: perlas === 0 ? '#64748b' : '#0e7490' }}>
        <Text style={{ color: 'white' }}>Comprar</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
El botón se pone gris y la cuarta cabeza se queda mirándolo, sin entender. Doña Nácar le da un golpecito con el abanico y la cabeza se duerme.

#### Imagen
- El bote de Doña Nácar; una cabeza de la Hidra de cristal que mira un botón gris, confundida.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) le da un golpecito con un abanico.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R02-N05-P5 · La Hidra dormida

```meta
lugar: El Mercado Flotante, el centro
personajes: Vex, Gheco, Doña Nácar, Mareo, Ola, Reacta
criatura: dragon
carta: Todo junto | FlatList que se recarga (refreshing, onRefresh) y carga más (onEndReached) · sin pedir de más
recompensa: xp 25, oro 20, monedas 5
item: Escama Dormida
```

#### Escena
Queda la cabeza más grande, la del medio. Tiene la lista de todos los espejos del Mercado: no se recarga cuando llega uno nuevo, y no carga más al llegar al final.

#### Gheco sugiere
Son dos cosas del nodo anterior juntas:

- recargar: `refreshing={recargando}` y `onRefresh={recargar}` (R02-N04-P1);
- cargar más: `onEndReached={cargarMas}` y `onEndReachedThreshold={0.5}` (R02-N04-P3).

#### Desafío
Hacé que la lista se recargue y cargue más.

#### Pasos
1. Agregale a la `FlatList` `refreshing` y `onRefresh`.
2. Agregale `onEndReached` y `onEndReachedThreshold`.
3. Tocá **Ejecutar**: se tira la lista, se espera y se desliza hasta el final.

#### Eventos
```
recargar
esperar 1000
deslizar final
```

#### Estado
```
#cuenta
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, FlatList } from 'react-native';

const TODOS = Array.from({ length: 60 }, (_, i) => `Espejo ${i + 1}`);

export default function App() {
  const [espejos, setEspejos] = useState(TODOS.slice(0, 20));
  const [nuevos, setNuevos] = useState(0);
  const [recargando, setRecargando] = useState(false);

  function recargar() {
    setRecargando(true);
    setTimeout(() => {
      setNuevos((n) => n + 1);
      setRecargando(false);
    }, 1000);
  }

  function cargarMas() {
    if (espejos.length >= TODOS.length) return;
    setEspejos((antes) => TODOS.slice(0, antes.length + 20));
  }

  return (
    <View style={{ flex: 1 }}>
      <Text nativeID="cuenta" style={{ padding: 8, fontWeight: 'bold' }}>{espejos.length} espejos · {nuevos} recargas</Text>
      <FlatList
        data={espejos}
        keyExtractor={(e) => e}
        renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#cuenta: 60 espejos · 1 recargas
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, FlatList } from 'react-native';

const TODOS = Array.from({ length: 60 }, (_, i) => `Espejo ${i + 1}`);

export default function App() {
  const [espejos, setEspejos] = useState(TODOS.slice(0, 20));
  const [nuevos, setNuevos] = useState(0);
  const [recargando, setRecargando] = useState(false);

  function recargar() {
    setRecargando(true);
    setTimeout(() => {
      setNuevos((n) => n + 1);
      setRecargando(false);
    }, 1000);
  }

  function cargarMas() {
    if (espejos.length >= TODOS.length) return;
    setEspejos((antes) => TODOS.slice(0, antes.length + 20));
  }

  return (
    <View style={{ flex: 1 }}>
      <Text nativeID="cuenta" style={{ padding: 8, fontWeight: 'bold' }}>{espejos.length} espejos · {nuevos} recargas</Text>
      <FlatList
        data={espejos}
        keyExtractor={(e) => e}
        renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
        refreshing={recargando}
        onRefresh={recargar}
        onEndReached={cargarMas}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
}
```

#### Al superarla
La última cabeza bosteza enorme, se enrosca con las demás y la Hidra entera se hunde, dormida, hasta el fondo del Mercado. Los espejos de todos los botes vuelven a andar rápido, y el Mercado entero aplaude desde los tablones.

Reacta llega por un hilo, colgada como una lámpara, y teje en el espejo de Vex un hilo nuevo: **el tacto**. Al apoyar el dedo, el espejo responde, tibio. Y en el pecho de Vex, el hueco oscuro brilla, apenas, por primera vez. —Ya siente —dice Reacta—. Ahora, a los Puentes de Niebla. Allá, el espejo va a tener que acordarse de las cosas.

Doña Nácar le da a Vex la perla rosada que le había guardado. —Por la Hidra —dice—. Esa no se cobra.

#### Imagen
- El Mercado Flotante de día; la Hidra de cristal se hunde dormida en el agua, enroscada; la gente aplaude desde los tablones.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) colgada de un hilo, teje en el espejo de Vex; el hueco del pecho de Vex brilla tenue.
- Doña Nácar (pelo gris recogido con peineta de nácar, chal color arena, delantal cerrado con bolsillos) le da una perla rosada; Mareo y Ola (mellizos de 10 años, buzos de lana verde y naranja, gorros con pompón) festejan.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho, chaqueta obsidiana) y Gheco.
