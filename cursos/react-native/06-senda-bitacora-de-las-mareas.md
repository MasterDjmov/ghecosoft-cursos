# RAMA S02 · Senda de la Bitácora de las Mareas: la app del farero

```meta
tipo: senda
posicion: 6
```

## S02-N01 · La bitácora en el espejo

```meta
tipo: tema
padre: R04-N06
precio: 3
moneda: curso
criatura: goblin
usa: react.native, react.estado, react.efectos, rn.listas, rn.guardar
```

### Crónica

De vuelta en el Faro del Muelle, Anselmo saca de un cajón su **bitácora** de papel: un cuaderno gordo, hinchado de humedad, donde anota todo lo que pasa en el mar. La mitad de las páginas ya no se leen.

—Cuarenta años anotando —dice, y pasa una hoja que se rompe—. La marea, los barcos, el viento. Y la humedad se lo come todo.

Vex mira su espejo, que ya late en el pecho, y después el cuaderno. —Te armo una bitácora que **no se moje** —dice—. Con fotos de los faros, el lugar de cada uno, y avisos de marea.

Anselmo la mira un rato largo. —Bueno —dice al fin—. Pero que la entienda yo.

### Objetivos

- Mostrar las entradas de la bitácora en una lista (`FlatList`).
- Anotar una entrada nueva desde un campo de texto, arriba de todo.
- Guardar la bitácora en el celular (`AsyncStorage` con `JSON`) y leerla al abrir.
- Borrar una entrada manteniendo el dedo, con una pregunta antes (`Alert.alert`).

### Antes de empezar

- La Isla del Dragón hasta Avisos que llegan solos (R04-N06).
- `FlatList` (R02) y AsyncStorage (R03-N04).

### Explicación

#### Una entrada, un objeto
Cada entrada de la bitácora es un **objeto** con un número (`id`, para la `key`) y el texto:

```tsx
type Entrada = { id: number; texto: string };
const [entradas, setEntradas] = useState<Entrada[]>([]);
```

La lista se muestra con una **`FlatList`**, que recibe los datos (`data`), cómo dibujar cada uno (`renderItem`) y qué usar de `key` (`keyExtractor`).

#### Anotar arriba de todo
En una bitácora, lo último va **primero**. La entrada nueva va adelante y las de antes detrás, con una copia:

```tsx
setEntradas([{ id: Date.now(), texto }, ...entradas]);
```

`Date.now()` da un número distinto cada vez (los milisegundos de ahora): sirve de `id`.

#### Guardar y leer
La lista entera se guarda como texto con `JSON.stringify` cada vez que **cambia**, con un `useEffect` que mira `entradas`; y se lee una vez al abrir, con `JSON.parse`. Para que el primer guardado no pise lo que había (la lista vacía del principio), se guarda recién **después** de haber leído: para eso está el estado `leida`.

#### Preguntar antes de borrar: Alert.alert
Borrar no tiene vuelta atrás. Antes, se pregunta con un **diálogo** del sistema:

```tsx
Alert.alert('¿Borrar la entrada?', entrada.texto, [
  { text: 'Cancelar', style: 'cancel' },
  { text: 'Borrar', style: 'destructive', onPress: () => borrar(entrada.id) },
]);
```

- El primer texto es el título, el segundo el mensaje, y después la lista de **botones**.
- `style: 'destructive'` lo pinta de rojo (*destructive*, «que destruye»); `'cancel'` es el de no hacer nada.
- `onPress` es lo que pasa al tocar ese botón.

Y para borrar, **`filter`** arma una lista nueva sin esa entrada.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList } from 'react-native';

type Entrada = { id: number; texto: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [texto, setTexto] = useState('');

  function anotar() {
    setEntradas([{ id: Date.now(), texto }, ...entradas]);
    setTexto('');
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <TextInput value={texto} onChangeText={setTexto} placeholder="Qué pasó" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={anotar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text>{item.texto}</Text>} />
    </View>
  );
}
```

### ¿Para qué sirve?

Una lista que se anota, se guarda y se borra es la base de un montón de apps: notas, tareas, compras, gastos, un diario. Lo que cambia es qué se anota.

### Errores habituales

**Goblin: el guardado que pisa.** Si el `useEffect` que guarda corre antes de leer, guarda la lista vacía del principio y se pierde todo lo anterior.

**Agregar al final.** `[...entradas, nueva]` la pone abajo de todo: en una bitácora larga, la última no se ve sin bajar.

**Borrar sin preguntar.** Un toque largo por error y se va una entrada de cuarenta años.

### Referencias

- [FlatList](https://reactnative.dev/docs/flatlist) (en inglés).
- [Alert](https://reactnative.dev/docs/alert) (en inglés).

### Micro-misión S02-N01-P1 · Las primeras páginas

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Anselmo
carta: FlatList | <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text>{item.texto}</Text>} /> · una lista que se dibuja de a partes
recompensa: xp 10, oro 10
```

#### Escena
Anselmo dicta las tres últimas páginas que todavía se leen. Vex ya las puso en el arreglo `PAGINAS`. —¿Y dónde están? —pregunta Anselmo, mirando el espejo vacío.

#### Gheco sugiere
Las entradas se muestran con una **`FlatList`**:

```tsx
<FlatList
  data={entradas}
  keyExtractor={(e) => String(e.id)}
  renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>}
/>
```

Cada entrada tiene un `id` (de *identificador*: el número que la distingue de las otras) y su `texto`. `data` son las entradas, `keyExtractor` dice qué usar de `key` (tiene que ser texto: `String(e.id)`) y `renderItem` dibuja cada una (`item` es la entrada).

#### Desafío
Mostrá las entradas de la bitácora.

#### Pasos
1. Agregá `FlatList` al `import` de `'react-native'`.
2. En lugar del comentario, escribí la `FlatList` de arriba.
3. Tocá **Ejecutar** y mirá la `pantalla`.

#### Estado
```
pantalla
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text } from 'react-native';

type Entrada = { id: number; texto: string };

const PAGINAS: Entrada[] = [
  { id: 3, texto: 'Viento del sur, mar picado' },
  { id: 2, texto: 'Pasó la barca de los mellizos' },
  { id: 1, texto: 'Marea alta a las seis' },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState(PAGINAS);

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <Text style={{ fontSize: 20 }}>Bitácora del Faro</Text>
      {/* acá: la lista de entradas */}
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Bitácora del Faro
pantalla: Viento del sur, mar picado
pantalla: Pasó la barca de los mellizos
pantalla: Marea alta a las seis
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, FlatList } from 'react-native';

type Entrada = { id: number; texto: string };

const PAGINAS: Entrada[] = [
  { id: 3, texto: 'Viento del sur, mar picado' },
  { id: 2, texto: 'Pasó la barca de los mellizos' },
  { id: 1, texto: 'Marea alta a las seis' },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState(PAGINAS);

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <Text style={{ fontSize: 20 }}>Bitácora del Faro</Text>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>}
      />
    </View>
  );
}
```

#### Al superarla
Las tres páginas aparecen en el espejo, nítidas, sin una mancha. Anselmo se acerca el espejo a la cara. —Letras grandes —dice—. Y no se corren.

#### Imagen
- El Faro del Muelle por dentro: la sala de la linterna, redonda, con ventanales al mar, una mesa de madera gastada y un cuaderno de papel hinchado de humedad.
- Anselmo (señor de unos 70 años, barba blanca corta, gorra de lana azul, pulóver grueso de cuello alto y un impermeable amarillo cerrado, una linterna de faro colgada del cinturón) acerca un espejo de bolsillo a la cara.
- Vex (androide de vitral, capa de hilos de luz, el espejo encajado en el pecho) a su lado; Gheco arriba del cuaderno viejo.

### Micro-misión S02-N01-P2 · Anotar arriba de todo

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Anselmo
carta: agregar adelante | setEntradas([{ id: Date.now(), texto }, ...entradas]) · la nueva primero, las de antes detrás · Date.now(): un número distinto cada vez
recompensa: xp 10, oro 10
```

#### Escena
—Ahora anoto yo —dice Anselmo, y escribe con un dedo, despacio: *Pasó un pulpo bailando*. Toca **Anotar**. No pasa nada.

#### Gheco sugiere
`anotar` tiene que poner la entrada nueva **adelante** (lo último, primero) y las de antes detrás, con una copia:

```tsx
setEntradas([{ id: Date.now(), texto }, ...entradas]);
setTexto('');
```

`Date.now()` es la hora en milisegundos: un número distinto cada vez, que sirve de `id`. `setTexto('')` vacía el campo para la próxima.

#### Desafío
Que **Anotar** agregue la entrada arriba de todo y vacíe el campo.

#### Pasos
1. Adentro de `anotar`, en lugar del comentario, escribí las dos líneas de arriba.
2. Tocá **Ejecutar**: Anselmo escribe y toca **Anotar**.

#### Eventos
```
escribir #texto Pasó un pulpo bailando
tocar "Anotar"
```

#### Estado
```
pantalla
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList } from 'react-native';

type Entrada = { id: number; texto: string };

const PAGINAS: Entrada[] = [
  { id: 2, texto: 'Pasó la barca de los mellizos' },
  { id: 1, texto: 'Marea alta a las seis' },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState(PAGINAS);
  const [texto, setTexto] = useState('');

  function anotar() {
    // acá: la entrada nueva adelante, y vaciá el campo
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <TextInput nativeID="texto" value={texto} onChangeText={setTexto} placeholder="Qué pasó" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={anotar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Anotar
pantalla: Pasó un pulpo bailando
pantalla: Pasó la barca de los mellizos
pantalla: Marea alta a las seis
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList } from 'react-native';

type Entrada = { id: number; texto: string };

const PAGINAS: Entrada[] = [
  { id: 2, texto: 'Pasó la barca de los mellizos' },
  { id: 1, texto: 'Marea alta a las seis' },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState(PAGINAS);
  const [texto, setTexto] = useState('');

  function anotar() {
    setEntradas([{ id: Date.now(), texto }, ...entradas]);
    setTexto('');
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <TextInput nativeID="texto" value={texto} onChangeText={setTexto} placeholder="Qué pasó" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={anotar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Al superarla
*Pasó un pulpo bailando*, arriba de todo. Anselmo lo lee dos veces y se ríe por lo bajo. —Nadie me lo va a creer. Pero está anotado.

#### Imagen
- La sala de la linterna del Faro del Muelle; por el ventanal se ve, lejos en el mar, un pulpo violeta que baila.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) escribe con un dedo, despacio, en el espejo.
- Vex lo mira con paciencia; Gheco señala el pulpo por la ventana.

### Micro-misión S02-N01-P3 · Que no se moje

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Anselmo
carta: guardar cuando cambia | useEffect(() => { if (leida) AsyncStorage.setItem('bitacora', JSON.stringify(entradas)); }, [entradas, leida]) · cada vez que cambia la lista
recompensa: xp 10, oro 10
```

#### Escena
Anselmo cierra el espejo para ir a encender la linterna. Lo abre: las entradas nuevas no están. —¿Ves? —dice—. Igual que el papel.

#### Gheco sugiere
La bitácora tiene que **guardarse** cada vez que cambia. Un `useEffect` que mira `entradas` la guarda entera como texto con `JSON.stringify`:

```tsx
useEffect(() => {
  if (leida) AsyncStorage.setItem('bitacora', JSON.stringify(entradas));
}, [entradas, leida]);
```

`leida` está en `true` cuando ya se leyó lo guardado (lo hace el otro `useEffect`): así el primer guardado no pisa lo que había.

#### Desafío
Que la bitácora se guarde cada vez que cambia.

#### Pasos
1. Debajo del `useEffect` que lee, en lugar del comentario, escribí el `useEffect` que guarda.
2. Tocá **Ejecutar**: Anselmo anota una entrada, y se mira lo guardado.

#### Eventos
```
esperar 100
escribir #texto Encendí la linterna
tocar "Anotar"
```

#### Estado
```
guardado bitacora
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Entrada = { id: number; texto: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [leida, setLeida] = useState(false);
  const [texto, setTexto] = useState('');

  useEffect(() => {
    AsyncStorage.getItem('bitacora').then((guardada) => {
      if (guardada) setEntradas(JSON.parse(guardada));
      setLeida(true);
    });
  }, []);

  // acá: guardá la bitácora cada vez que cambia

  function anotar() {
    setEntradas([{ id: entradas.length + 1, texto }, ...entradas]);
    setTexto('');
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <TextInput nativeID="texto" value={texto} onChangeText={setTexto} placeholder="Qué pasó" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={anotar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
guardado bitacora: [{"id":1,"texto":"Encendí la linterna"}]
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Entrada = { id: number; texto: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [leida, setLeida] = useState(false);
  const [texto, setTexto] = useState('');

  useEffect(() => {
    AsyncStorage.getItem('bitacora').then((guardada) => {
      if (guardada) setEntradas(JSON.parse(guardada));
      setLeida(true);
    });
  }, []);

  useEffect(() => {
    if (leida) AsyncStorage.setItem('bitacora', JSON.stringify(entradas));
  }, [entradas, leida]);

  function anotar() {
    setEntradas([{ id: entradas.length + 1, texto }, ...entradas]);
    setTexto('');
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <TextInput nativeID="texto" value={texto} onChangeText={setTexto} placeholder="Qué pasó" style={{ borderWidth: 1, padding: 12 }} />
      <Pressable onPress={anotar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Al superarla
Guardada. Anselmo cierra el espejo, sube a encender la linterna, baja, lo abre: *Encendí la linterna*, ahí está. Lo cierra y lo abre tres veces más, por las dudas.

#### Imagen
- La escalera caracol del Faro del Muelle, con la luz de la linterna recién encendida arriba.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) abre y cierra el espejo en la escalera, desconfiado; en la pantalla, la entrada sigue ahí.
- Vex lo espera abajo, sonriendo; Gheco cuenta con los dedos las veces que lo abre.

### Micro-misión S02-N01-P4 · Cuarenta años

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Anselmo, Bruma
carta: leer al abrir | AsyncStorage.getItem('bitacora').then((g) => { if (g) setEntradas(JSON.parse(g)); setLeida(true); }) · JSON.parse: de texto a lista
recompensa: xp 15, monedas 5
```

#### Escena
Bruma llega al faro con una caja: pasó toda la semana copiando al espejo las páginas viejas que todavía se leían. Ya están guardadas en la bitácora. Pero cuando Anselmo abre la app, la lista está vacía.

#### Gheco sugiere
Lo guardado se **lee** al abrir, una sola vez, con `JSON.parse` (que pasa el texto a lista). Y recién **después** se marca `leida`, para que el otro `useEffect` empiece a guardar:

```tsx
useEffect(() => {
  AsyncStorage.getItem('bitacora').then((guardada) => {
    if (guardada) setEntradas(JSON.parse(guardada));
    setLeida(true);
  });
}, []);
```

#### Desafío
Que al abrir, la bitácora muestre lo que estaba guardado.

#### Pasos
1. En el primer `useEffect`, en lugar del comentario, escribí el `getItem` de arriba.
2. Tocá **Ejecutar**: en el celular ya estaban guardadas las páginas que copió Bruma.

#### Almacenamiento
```
local bitacora = [{"id":3,"texto":"1986: tormenta grande"},{"id":2,"texto":"1985: llegó la barca nueva"},{"id":1,"texto":"1984: encendí el faro por primera vez"}]
```

#### Eventos
```
esperar 100
```

#### Estado
```
pantalla
guardado bitacora
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Entrada = { id: number; texto: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [leida, setLeida] = useState(false);

  useEffect(() => {
    // acá: leé la bitácora guardada y marcá que ya se leyó
  }, []);

  useEffect(() => {
    if (leida) AsyncStorage.setItem('bitacora', JSON.stringify(entradas));
  }, [entradas, leida]);

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: 1986: tormenta grande
pantalla: 1985: llegó la barca nueva
pantalla: 1984: encendí el faro por primera vez
guardado bitacora: [{"id":3,"texto":"1986: tormenta grande"},{"id":2,"texto":"1985: llegó la barca nueva"},{"id":1,"texto":"1984: encendí el faro por primera vez"}]
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Entrada = { id: number; texto: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [leida, setLeida] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('bitacora').then((guardada) => {
      if (guardada) setEntradas(JSON.parse(guardada));
      setLeida(true);
    });
  }, []);

  useEffect(() => {
    if (leida) AsyncStorage.setItem('bitacora', JSON.stringify(entradas));
  }, [entradas, leida]);

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Al superarla
*1984: encendí el faro por primera vez.* Anselmo se queda callado mucho rato. Después le aprieta el hombro a Bruma, sin decir nada. Bruma se pone colorada hasta las orejas.

#### Imagen
- La sala de la linterna, de tarde, con luz dorada entrando por el ventanal.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) con el espejo en una mano y la otra en el hombro de Bruma (chica de 14 años, campera impermeable cerrada gris perla con capucha, bufanda celeste), que está colorada; una caja de cuadernos viejos en el piso.
- Vex los mira desde la puerta; Gheco sentado sobre la caja de cuadernos.

### Micro-misión S02-N01-P5 · Borrar con cuidado

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Anselmo
carta: Alert.alert | Alert.alert('¿Borrar la entrada?', texto, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Borrar', style: 'destructive', onPress: … }]) · preguntar antes de borrar
recompensa: xp 15, monedas 5
```

#### Escena
Anselmo anotó dos veces lo mismo: *Marea alta a las seis*. Quiere borrar una. —Pero si el dedo se me escapa y borro la de 1984 —dice—, me tiro al mar.

#### Gheco sugiere
Se borra **manteniendo el dedo** (`onLongPress`), y antes se **pregunta** con un diálogo del sistema, **`Alert.alert`**: título, mensaje y botones:

```tsx
function preguntar(entrada: Entrada) {
  Alert.alert('¿Borrar la entrada?', entrada.texto, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Borrar', style: 'destructive', onPress: () => setEntradas(entradas.filter((e) => e.id !== entrada.id)) },
  ]);
}
```

`style: 'destructive'` lo pinta de rojo; `'cancel'` no hace nada. Y **`filter`** arma una lista nueva con todas **menos** esa (las que tienen otro `id`).

#### Desafío
Que mantener el dedo sobre una entrada pregunte, y **Borrar** la saque.

#### Pasos
1. Agregá `Alert` al `import`.
2. En lugar del comentario, escribí la función `preguntar`.
3. En el `Pressable` de cada entrada, agregá `onLongPress={() => preguntar(item)}`.
4. Tocá **Ejecutar**: Anselmo mantiene el dedo sobre la entrada repetida y toca **Borrar**.

#### Eventos
```
tocar-largo #entrada-3
tocar "Borrar"
```

#### Estado
```
pantalla
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';

type Entrada = { id: number; texto: string };

const PAGINAS: Entrada[] = [
  { id: 3, texto: 'Marea alta a las seis' },
  { id: 2, texto: 'Marea alta a las seis' },
  { id: 1, texto: '1984: encendí el faro por primera vez' },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState(PAGINAS);

  // acá: la función preguntar

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <Pressable nativeID={`entrada-${item.id}`} style={{ padding: 8, minHeight: 48 }}>
            <Text>{item.texto}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Marea alta a las seis
pantalla: 1984: encendí el faro por primera vez
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList, Alert } from 'react-native';

type Entrada = { id: number; texto: string };

const PAGINAS: Entrada[] = [
  { id: 3, texto: 'Marea alta a las seis' },
  { id: 2, texto: 'Marea alta a las seis' },
  { id: 1, texto: '1984: encendí el faro por primera vez' },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState(PAGINAS);

  function preguntar(entrada: Entrada) {
    Alert.alert('¿Borrar la entrada?', entrada.texto, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => setEntradas(entradas.filter((e) => e.id !== entrada.id)) },
    ]);
  }

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <Pressable nativeID={`entrada-${item.id}`} onLongPress={() => preguntar(item)} style={{ padding: 8, minHeight: 48 }}>
            <Text>{item.texto}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}
```

#### Al superarla
*¿Borrar la entrada? Marea alta a las seis.* Anselmo lee el cartel dos veces, toca **Borrar**, y la repetida se va. La de 1984 sigue ahí, a salvo. —Así sí —dice—. Que pregunte. A mi edad, uno agradece que le pregunten.

#### Imagen
- La sala de la linterna de noche; la luz del faro gira afuera y barre el mar.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) lee un cartel en el espejo con dos botones, uno rojo; su dedo, firme, sobre el rojo.
- Vex al lado; Gheco abrazado a la entrada de 1984, protegiéndola.

## S02-N02 · Fotos y faros

```meta
tipo: tema
padre: S02-N01
precio: 10
moneda: curso
criatura: orco
usa: react.native, react.estado, js.fetch, rn.media, rn.nativo
```

### Crónica

Al día siguiente, Anselmo aparece en el muelle con una lista de papel. —Hay **doce** faros en el Archipiélago —dice—. Desde que tengo memoria, nadie sabe exactamente dónde está cada uno ni cómo está. Algunos se apagaron, y nadie se enteró.

Bruma le saca la lista de la mano. —Yo los recorro todos —dice—. Pero que la bitácora guarde la **foto** de cada uno, y el **lugar**.

### Objetivos

- Sumarle a cada entrada una foto de la cámara o de la galería (`expo-image-picker`).
- Sumarle el lugar donde se anotó (`expo-location`), con el nombre del lugar.
- Que la entrada se guarde igual si no dan permiso para la ubicación.

### Antes de empezar

- La bitácora en el espejo (S02-N01).
- Pedir permiso: la cámara y la ubicación (R04-N05).

### Explicación

#### Una entrada más completa
La entrada suma dos datos que **pueden no estar** (por eso el `?`):

```tsx
type Entrada = { id: number; texto: string; foto?: string; lugar?: string };
```

`foto` es la `uri` de la imagen; `lugar`, el nombre del lugar. Al dibujarla, cada dato se muestra **solo si está**: `{item.foto && <Image … />}`.

#### La galería
Además de la cámara, se puede elegir una foto que ya está en el celular con **`launchImageLibraryAsync`**. En Android **no pide permiso** para eso (la persona elige qué foto dar). Devuelve lo mismo que la cámara: `canceled` y `assets`, y cada foto trae también su nombre de archivo, `fileName`.

#### El lugar, sin trabar
La ubicación necesita permiso. Si no lo dan, la entrada **se guarda igual**, sin lugar: anotar es lo importante.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

export default function Faro() {
  const [foto, setFoto] = useState<string | null>(null);
  const [lugar, setLugar] = useState('Sin lugar');

  async function fotografiar() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (!resultado.canceled) setFoto(resultado.assets[0].uri);
  }

  async function ubicar() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const posicion = await Location.getCurrentPositionAsync();
    const [direccion] = await Location.reverseGeocodeAsync(posicion.coords);
    setLugar(`${direccion.name}, ${direccion.city}`);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={fotografiar} style={{ minHeight: 48, justifyContent: 'center' }}><Text>Foto del faro</Text></Pressable>
      <Pressable onPress={ubicar} style={{ minHeight: 48, justifyContent: 'center' }}><Text>Dónde está</Text></Pressable>
      {foto && <Image source={{ uri: foto }} style={{ width: 120, height: 160 }} accessibilityLabel="Foto del faro" />}
      <Text>{lugar}</Text>
    </View>
  );
}
```

### ¿Para qué sirve?

Fotos y lugar es lo que tienen las apps de reportes (*hay un pozo en esta calle*), las de viajes, las de mascotas perdidas y las de inventario. Un dato con foto y lugar vale mucho más que uno escrito.

### Errores habituales

**Orco: suponer que hay foto.** Si `foto` no está y se dibuja `<Image source={{ uri: undefined }} />`, queda un hueco vacío. Va con `{item.foto && …}`.

**Trabar todo por un permiso.** Si no dan la ubicación, la entrada se guarda igual. Un permiso negado no puede dejar a nadie sin anotar.

### Referencias

- [Expo ImagePicker](https://docs.expo.dev/versions/latest/sdk/imagepicker/) (en inglés).
- [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/) (en inglés).

### Micro-misión S02-N02-P1 · La foto del faro

```meta
lugar: El Faro del Muelle, el muelle
personajes: Vex, Gheco, Bruma
carta: foto en la entrada | { id, texto, foto } · {item.foto && <Image source={{ uri: item.foto }} … />} · la foto se muestra solo si está
recompensa: xp 10, oro 10
```

#### Escena
Bruma apunta el espejo al Faro del Muelle. —Primera foto de la colección —dice—. Que quede pegada a la entrada.

#### Gheco sugiere
`fotografiar` ya pide el permiso y abre la cámara. Falta guardar la foto **adentro** de la entrada nueva, en `foto`:

```tsx
setEntradas([{ id: entradas.length + 1, texto: 'Faro del Muelle', foto: resultado.assets[0].uri }, ...entradas]);
```

Y en `renderItem`, la imagen va **solo si hay foto**:

```tsx
{item.foto && <Image source={{ uri: item.foto }} style={{ width: 90, height: 120 }} accessibilityLabel={`Foto: ${item.texto}`} />}
```

#### Desafío
Que la foto se guarde en la entrada y se vea en la bitácora.

#### Pasos
1. En `fotografiar`, adentro del `if (!resultado.canceled)`, escribí el `setEntradas` de arriba.
2. En `renderItem`, debajo del `Text`, agregá la `Image` con su `&&`.
3. Tocá **Ejecutar**: Bruma toca **Foto del faro**, **Permitir** y **Sacar foto**.

#### Eventos
```
tocar "Foto del faro"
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
import { View, Text, Pressable, FlatList, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

type Entrada = { id: number; texto: string; foto?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([{ id: 1, texto: 'Marea alta a las seis' }]);

  async function fotografiar() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (!resultado.canceled) {
      // acá: la entrada nueva con su foto
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={fotografiar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Foto del faro</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8, gap: 4 }}>
            <Text>{item.texto}</Text>
            {/* acá: la foto, si hay */}
          </View>
        )}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
accesible: botón "Foto del faro"
accesible: imagen "Foto: Faro del Muelle"
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

type Entrada = { id: number; texto: string; foto?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([{ id: 1, texto: 'Marea alta a las seis' }]);

  async function fotografiar() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (!resultado.canceled) {
      setEntradas([{ id: entradas.length + 1, texto: 'Faro del Muelle', foto: resultado.assets[0].uri }, ...entradas]);
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={fotografiar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Foto del faro</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8, gap: 4 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 90, height: 120 }} accessibilityLabel={`Foto: ${item.texto}`} />}
          </View>
        )}
      />
    </View>
  );
}
```

#### Al superarla
*Foto: Faro del Muelle.* La foto queda pegada a la entrada, rojo y blanco, con el mar detrás. La de la marea, sin foto, sigue igual, sin hueco. —Uno —dice Bruma, y lo tacha en la lista de papel—. Faltan once.

#### Imagen
- El Faro del Muelle visto desde el muelle de madera: un faro rojo y blanco, con barcas amarradas y el mar calmo.
- Bruma (chica de 14 años, campera impermeable cerrada gris perla con capucha, bufanda celeste, botas de goma, mochila) apunta el espejo al faro; en la pantalla, la foto del faro dentro de una entrada de la bitácora.
- Vex sostiene la lista de papel de Anselmo; Gheco posa delante del faro.

### Micro-misión S02-N02-P2 · Las fotos de antes

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Anselmo
carta: la galería | ImagePicker.launchImageLibraryAsync() · elegir una foto que ya está en el celular · en Android no pide permiso · assets[0].fileName: el nombre del archivo
recompensa: xp 10, oro 10
```

#### Escena
—Yo tengo fotos viejas en el espejo —dice Anselmo—. Del muelle, de cuando era joven. No las quiero sacar de nuevo: quiero **elegirlas**.

#### Gheco sugiere
Para elegir una foto que **ya está** en el celular, **`launchImageLibraryAsync`** (la galería). En Android no pide permiso: la persona elige qué foto dar. Devuelve lo mismo que la cámara, y cada foto trae su **nombre de archivo** en `fileName`:

```tsx
const resultado = await ImagePicker.launchImageLibraryAsync();
if (!resultado.canceled) {
  const foto = resultado.assets[0];
  setEntradas([{ id: entradas.length + 1, texto: `Foto vieja: ${foto.fileName}`, foto: foto.uri }, ...entradas]);
}
```

#### Desafío
Que **Elegir una foto** abra la galería y agregue la entrada con la foto.

#### Pasos
1. Adentro de `elegir`, en lugar del comentario, escribí el código de arriba.
2. Tocá **Ejecutar**: Anselmo toca **Elegir una foto** y **Elegir**.

#### Eventos
```
tocar "Elegir una foto"
tocar "Elegir"
```

#### Estado
```
pantalla
accesible
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

type Entrada = { id: number; texto: string; foto?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  async function elegir() {
    // acá: abrí la galería y agregá la entrada con la foto
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={elegir} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Elegir una foto</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8, gap: 4 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 120, height: 90 }} accessibilityLabel={item.texto} />}
          </View>
        )}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Elegir una foto
pantalla: Foto vieja: muelle.jpg
accesible: botón "Elegir una foto"
accesible: imagen "Foto vieja: muelle.jpg"
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

type Entrada = { id: number; texto: string; foto?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  async function elegir() {
    const resultado = await ImagePicker.launchImageLibraryAsync();
    if (!resultado.canceled) {
      const foto = resultado.assets[0];
      setEntradas([{ id: entradas.length + 1, texto: `Foto vieja: ${foto.fileName}`, foto: foto.uri }, ...entradas]);
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={elegir} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Elegir una foto</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8, gap: 4 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 120, height: 90 }} accessibilityLabel={item.texto} />}
          </View>
        )}
      />
    </View>
  );
}
```

#### Al superarla
*Foto vieja: muelle.jpg.* El muelle de hace años, con el sol arriba. Anselmo lo mira y se ríe. —Las barcas eran de madera. Y yo tenía pelo.

#### Imagen
- La sala de la linterna, de día; sobre la mesa, un álbum de fotos viejas abierto.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) muestra el espejo con una foto vieja de un muelle soleado, riéndose.
- Vex mira la foto por encima de su hombro; Gheco hojea el álbum.

### Micro-misión S02-N02-P3 · Dónde está cada faro

```meta
lugar: El Faro del Muelle, el muelle
personajes: Vex, Gheco, Bruma
carta: el lugar en la entrada | { id, texto, lugar: `${direccion.name}, ${direccion.city}` } · getCurrentPositionAsync y reverseGeocodeAsync, como en la explanada
recompensa: xp 10, oro 10
```

#### Escena
—La foto ya está —dice Bruma—. Ahora el **lugar**. Si el faro se apaga, quiero saber adónde ir.

#### Gheco sugiere
Como en la explanada del Dragón: el permiso, la posición, y la **dirección** con `reverseGeocodeAsync`. El nombre del lugar se guarda en la entrada:

```tsx
const posicion = await Location.getCurrentPositionAsync();
const [direccion] = await Location.reverseGeocodeAsync(posicion.coords);
setEntradas([{ id: entradas.length + 1, texto: 'Faro anotado', lugar: `${direccion.name}, ${direccion.city}` }, ...entradas]);
```

#### Desafío
Que **Anotar el lugar** agregue una entrada con el nombre del lugar.

#### Pasos
1. En `ubicar`, debajo del `if` del permiso, escribí las tres líneas de arriba.
2. Tocá **Ejecutar**: Bruma toca **Anotar el lugar** y **Permitir**.

#### Eventos
```
tocar "Anotar el lugar"
tocar "Permitir"
```

#### Estado
```
pantalla
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import * as Location from 'expo-location';

type Entrada = { id: number; texto: string; lugar?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  async function ubicar() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    // acá: la posición, la dirección y la entrada con su lugar
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={ubicar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar el lugar</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8 }}>
            <Text>{item.texto}</Text>
            {item.lugar && <Text>📍 {item.lugar}</Text>}
          </View>
        )}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Anotar el lugar
pantalla: Faro anotado
pantalla: 📍 Plaza 25 de Mayo, La Rioja
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import * as Location from 'expo-location';

type Entrada = { id: number; texto: string; lugar?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  async function ubicar() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const posicion = await Location.getCurrentPositionAsync();
    const [direccion] = await Location.reverseGeocodeAsync(posicion.coords);
    setEntradas([{ id: entradas.length + 1, texto: 'Faro anotado', lugar: `${direccion.name}, ${direccion.city}` }, ...entradas]);
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={ubicar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar el lugar</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8 }}>
            <Text>{item.texto}</Text>
            {item.lugar && <Text>📍 {item.lugar}</Text>}
          </View>
        )}
      />
    </View>
  );
}
```

#### Al superarla
*📍 Plaza 25 de Mayo, La Rioja.* Bruma suspira. —Otra vez esa plaza. Este espejo tiene una ventana para el otro lado, te digo.

—Algunos faros —dice Anselmo, despacio— alumbran para los dos lados.

#### Imagen
- El muelle de madera del Faro del Muelle, con el agua reflejando el faro; en el reflejo del agua, borrosa, se ve una plaza con palmeras.
- Bruma (campera gris perla cerrada, bufanda celeste) mira el espejo con la ceja levantada; Anselmo (impermeable amarillo cerrado) mira el reflejo en el agua, pensativo.
- Vex se agacha a ver el reflejo; Gheco toca el agua con la cola.

### Micro-misión S02-N02-P4 · Foto y lugar, juntos

```meta
lugar: Las islas del Archipiélago, en la barca de Bruma
personajes: Vex, Gheco, Bruma
carta: una entrada completa | primero la foto, después el lugar, y una sola entrada con los dos · { id, texto, foto, lugar }
recompensa: xp 15, monedas 5
```

#### Escena
Bruma sale en su barca a recorrer los faros. —Una entrada por faro —dice—, con la foto **y** el lugar. No quiero dos entradas por cada uno.

#### Gheco sugiere
`registrar` ya saca la foto y busca la dirección. Falta armar **una sola** entrada con las dos cosas:

```tsx
setEntradas([{ id: entradas.length + 1, texto: 'Faro de la Isla', foto, lugar: `${direccion.name}, ${direccion.city}` }, ...entradas]);
```

Cuando una variable se llama igual que el dato (`foto` y `foto`), alcanza con escribirla una vez: `{ foto }` es lo mismo que `{ foto: foto }`.

#### Desafío
Que **Registrar el faro** agregue una sola entrada con la foto y el lugar.

#### Pasos
1. Al final de `registrar`, en lugar del comentario, escribí el `setEntradas` de arriba.
2. Tocá **Ejecutar**: Bruma registra un faro (permite la cámara, saca la foto y permite la ubicación).

#### Eventos
```
tocar "Registrar el faro"
tocar "Permitir"
tocar "Sacar foto"
esperar 100
tocar "Permitir"
esperar 100
```

#### Estado
```
pantalla
accesible
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

type Entrada = { id: number; texto: string; foto?: string; lugar?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  async function registrar() {
    const camara = await ImagePicker.requestCameraPermissionsAsync();
    if (camara.status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (resultado.canceled) return;
    const foto = resultado.assets[0].uri;

    const ubicacion = await Location.requestForegroundPermissionsAsync();
    if (ubicacion.status !== 'granted') return;
    const posicion = await Location.getCurrentPositionAsync();
    const [direccion] = await Location.reverseGeocodeAsync(posicion.coords);

    // acá: una sola entrada con la foto y el lugar
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={registrar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Registrar el faro</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8, gap: 4 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 90, height: 120 }} accessibilityLabel={`Foto: ${item.texto}`} />}
            {item.lugar && <Text>📍 {item.lugar}</Text>}
          </View>
        )}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Registrar el faro
pantalla: Faro de la Isla
pantalla: 📍 Plaza 25 de Mayo, La Rioja
accesible: botón "Registrar el faro"
accesible: imagen "Foto: Faro de la Isla"
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

type Entrada = { id: number; texto: string; foto?: string; lugar?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  async function registrar() {
    const camara = await ImagePicker.requestCameraPermissionsAsync();
    if (camara.status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (resultado.canceled) return;
    const foto = resultado.assets[0].uri;

    const ubicacion = await Location.requestForegroundPermissionsAsync();
    if (ubicacion.status !== 'granted') return;
    const posicion = await Location.getCurrentPositionAsync();
    const [direccion] = await Location.reverseGeocodeAsync(posicion.coords);

    setEntradas([{ id: entradas.length + 1, texto: 'Faro de la Isla', foto, lugar: `${direccion.name}, ${direccion.city}` }, ...entradas]);
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={registrar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Registrar el faro</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8, gap: 4 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 90, height: 120 }} accessibilityLabel={`Foto: ${item.texto}`} />}
            {item.lugar && <Text>📍 {item.lugar}</Text>}
          </View>
        )}
      />
    </View>
  );
}
```

#### Al superarla
Una entrada, con todo: el nombre, la foto y el lugar. Bruma rema hasta el faro siguiente con el espejo atado a la mochila. —Dos —dice—. Faltan diez.

#### Imagen
- El mar del Archipiélago de día, con islas chicas y faros a lo lejos; la barca de Bruma entre dos islas.
- Bruma (campera gris perla cerrada, bufanda celeste, mochila con un espejo atado) rema; en el espejo, una entrada con foto y una chinche de lugar.
- Vex sentada en la proa con la lista de los doce faros; Gheco en la punta de la barca, como mascarón.

### Micro-misión S02-N02-P5 · Sin lugar, pero anotado

```meta
lugar: Las islas del Archipiélago, en la barca de Bruma
personajes: Vex, Gheco, Bruma, Anselmo
carta: un permiso que no traba | if (ubicacion.status === 'granted') { …lugar… } · sin permiso, la entrada se guarda igual, sin lugar
recompensa: xp 15, monedas 5
```

#### Escena
En una isla, el espejo de Bruma pregunta por la ubicación y ella, distraída, toca **No permitir**. La foto se sacó, pero la entrada no aparece. —¡Perdí el faro! —grita.

#### Gheco sugiere
Ahora, si no dan la ubicación, `registrar` corta con `return` y se pierde **todo**, también la foto. El lugar es un extra: si no está, se anota igual, sin él. En lugar de cortar, se busca el lugar **solo si** dieron permiso:

```tsx
let lugar: string | undefined;
const ubicacion = await Location.requestForegroundPermissionsAsync();
if (ubicacion.status === 'granted') {
  const posicion = await Location.getCurrentPositionAsync();
  const [direccion] = await Location.reverseGeocodeAsync(posicion.coords);
  lugar = `${direccion.name}, ${direccion.city}`;
}
setEntradas([{ id: entradas.length + 1, texto: 'Faro de la Isla', foto, lugar }, ...entradas]);
```

`let lugar: string | undefined;` arranca vacío (`undefined`), y solo se llena si hay permiso.

#### Desafío
Que la entrada se guarde siempre, con lugar si hay permiso y sin lugar si no.

#### Pasos
1. Cambiá la parte de la ubicación de `registrar` por el código de arriba.
2. Tocá **Ejecutar**: Bruma saca la foto y toca **No permitir**.

#### Eventos
```
tocar "Registrar el faro"
tocar "Permitir"
tocar "Sacar foto"
esperar 100
tocar "No permitir"
esperar 100
```

#### Estado
```
pantalla
permisos
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

type Entrada = { id: number; texto: string; foto?: string; lugar?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  async function registrar() {
    const camara = await ImagePicker.requestCameraPermissionsAsync();
    if (camara.status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (resultado.canceled) return;
    const foto = resultado.assets[0].uri;

    const ubicacion = await Location.requestForegroundPermissionsAsync();
    if (ubicacion.status !== 'granted') return;
    const posicion = await Location.getCurrentPositionAsync();
    const [direccion] = await Location.reverseGeocodeAsync(posicion.coords);

    setEntradas([{ id: entradas.length + 1, texto: 'Faro de la Isla', foto, lugar: `${direccion.name}, ${direccion.city}` }, ...entradas]);
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={registrar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Registrar el faro</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8, gap: 4 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 90, height: 120 }} accessibilityLabel={`Foto: ${item.texto}`} />}
            <Text>{item.lugar ? `📍 ${item.lugar}` : 'Sin lugar'}</Text>
          </View>
        )}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Registrar el faro
pantalla: Faro de la Isla
pantalla: Sin lugar
permisos: cámara sí, ubicación no
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

type Entrada = { id: number; texto: string; foto?: string; lugar?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  async function registrar() {
    const camara = await ImagePicker.requestCameraPermissionsAsync();
    if (camara.status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (resultado.canceled) return;
    const foto = resultado.assets[0].uri;

    let lugar: string | undefined;
    const ubicacion = await Location.requestForegroundPermissionsAsync();
    if (ubicacion.status === 'granted') {
      const posicion = await Location.getCurrentPositionAsync();
      const [direccion] = await Location.reverseGeocodeAsync(posicion.coords);
      lugar = `${direccion.name}, ${direccion.city}`;
    }
    setEntradas([{ id: entradas.length + 1, texto: 'Faro de la Isla', foto, lugar }, ...entradas]);
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={registrar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Registrar el faro</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8, gap: 4 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 90, height: 120 }} accessibilityLabel={`Foto: ${item.texto}`} />}
            <Text>{item.lugar ? `📍 ${item.lugar}` : 'Sin lugar'}</Text>
          </View>
        )}
      />
    </View>
  );
}
```

#### Al superarla
*Faro de la Isla · Sin lugar*, pero con su foto. Bruma respira. —El lugar lo anoto a mano. Lo importante es que el faro está.

Esa noche, en el muelle, Anselmo mira la bitácora entera: doce faros, doce fotos, casi todos con su lugar. Se queda mirando el mar un rato largo. —Ahora falta lo más difícil —dice—: **la marea**.

#### Imagen
- El muelle del Faro de noche, con el faro encendido; sobre la mesa de afuera, el espejo muestra una lista de doce faros con sus fotos.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) mira el mar, serio; Bruma (campera gris perla cerrada, bufanda celeste) duerme sentada contra un poste, agotada.
- Vex al lado de Anselmo, mirando el mar también; Gheco tapa a Bruma con la bufanda.

## S02-N03 · Avisos de marea

```meta
tipo: tema
padre: S02-N02
precio: 10
moneda: curso
criatura: troll
usa: react.native, react.estado, react.efectos, rn.nativo
```

### Crónica

—La marea en el Archipiélago es traicionera —dice Anselmo, con la tabla de mareas de papel abierta sobre la mesa—. Sube rápido y tapa los muelles. Cada faro tiene su hora. Antes yo prendía la campana y los barcos se iban. Ahora la campana está rota, y los barcos tienen espejos.

—Entonces que los espejos sean la campana —dice Vex—. Uno por faro.

### Objetivos

- Programar un aviso de marea, y uno por cada faro, con su hora.
- Llevar datos adentro del aviso (`data`) y leerlos al llegar.
- Anotar en la bitácora, sola, cada marea que llega.
- Cancelar todos los avisos de una vez.

### Antes de empezar

- Fotos y faros (S02-N02).
- Avisos que llegan solos (R04-N06).

### Explicación

#### Un aviso con datos
Además del título y el texto, un aviso puede llevar **datos** escondidos, en `data`, para que la app sepa de qué se trata cuando llega:

```tsx
await Notifications.scheduleNotificationAsync({
  content: { title: 'Marea alta', body: 'Subí el bote', data: { faro: 'Faro del Muelle' } },
  trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2 },
});
```

Al llegar, se leen en `aviso.request.content.data?.faro` (con `?.`, porque un aviso puede llegar sin `data`).

#### Muchos avisos: un `for`
Para programar uno por faro, se recorre la lista con un **`for … of`**. Como cada aviso se programa con `await`, van uno detrás del otro:

```tsx
for (const faro of FAROS) {
  await Notifications.scheduleNotificationAsync({ …faro.segundos… });
}
```

#### Cancelar todos
**`Notifications.cancelAllScheduledNotificationsAsync()`** cancela todos los avisos que todavía no llegaron. Sirve para un botón *«Hoy no hay marea»*.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
];

export default function Mareas() {
  const [ultima, setUltima] = useState('Sin mareas');

  useEffect(() => {
    const escucha = Notifications.addNotificationReceivedListener((aviso) => {
      setUltima(`Marea en el ${aviso.request.content.data?.faro}`);
    });
    return () => escucha.remove();
  }, []);

  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    for (const faro of FAROS) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Marea alta', body: faro.nombre, data: { faro: faro.nombre } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
      });
    }
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}><Text>Programar las mareas</Text></Pressable>
      <Text>{ultima}</Text>
    </View>
  );
}
```

### ¿Para qué sirve?

Los avisos con datos son los de casi todas las apps: el de un mensaje sabe de qué chat es; el de un pedido, qué pedido. Programar varios es lo que hace una app de remedios (*uno a las 8, otro a las 20*) o de clases.

### Errores habituales

**Troll: un aviso que no dice de qué es.** *Marea alta*… ¿dónde? Con `data` (o un `body` claro) se sabe.

**Programar de más.** Si cada vez que se toca el botón se programan todos de nuevo, llegan repetidos. Antes de reprogramar, se cancelan los viejos.

**Olvidarse del permiso.** Igual que siempre: sin permiso, no hay avisos.

### Referencias

- [Expo Notifications: programar avisos](https://docs.expo.dev/versions/latest/sdk/notifications/#schedulenotificationasyncrequest) (en inglés).

### Micro-misión S02-N03-P1 · La campana de cada faro

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Anselmo
carta: muchos avisos | for (const faro of FAROS) { await Notifications.scheduleNotificationAsync({ … seconds: faro.segundos … }) } · uno por faro, cada uno a su hora
recompensa: xp 10, oro 10
```

#### Escena
Anselmo señala la tabla de papel. —El Muelle a la una, la Isla a las dos, el Peñasco a las tres —dice—. Una campana para cada uno.

#### Gheco sugiere
Con un **`for … of`** se recorre `FAROS` y se programa un aviso por cada uno, con **su** hora (`faro.segundos`) y su nombre en el texto:

```tsx
for (const faro of FAROS) {
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Marea alta', body: faro.nombre },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
  });
}
```

(En el Archipiélago, las horas de la tabla son segundos: en la caja el tiempo pasa rápido.)

#### Desafío
Programá un aviso por cada faro.

#### Pasos
1. En `programar`, debajo del `if` del permiso, escribí el `for` de arriba.
2. Tocá **Ejecutar**: Anselmo toca **Programar las mareas**, **Permitir**, y se espera a que lleguen todos.

#### Eventos
```
tocar "Programar las mareas"
tocar "Permitir"
esperar 4000
```

#### Estado
```
notificaciones
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
  { nombre: 'Faro del Peñasco', segundos: 3 },
];

export default function Mareas() {
  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    // acá: un aviso por faro
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Programar las mareas</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
notificaciones: Marea alta: Faro del Muelle
notificaciones: Marea alta: Faro de la Isla
notificaciones: Marea alta: Faro del Peñasco
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
  { nombre: 'Faro del Peñasco', segundos: 3 },
];

export default function Mareas() {
  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    for (const faro of FAROS) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Marea alta', body: faro.nombre },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
      });
    }
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Programar las mareas</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*Tilín: Faro del Muelle. Tilín: Faro de la Isla. Tilín: Faro del Peñasco.* Uno por uno, a su hora. Anselmo los cuenta con los dedos, como contaba las campanadas.

#### Imagen
- La sala de la linterna; sobre la mesa, una tabla de mareas de papel con horas marcadas en rojo.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) cuenta con los dedos; arriba del espejo bajan tres cartelitos de aviso, uno detrás del otro.
- Vex sostiene el espejo; Gheco toca una campanita a cada aviso.

### Micro-misión S02-N03-P2 · Hoy no hay marea

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Anselmo
carta: cancelar todos | Notifications.cancelAllScheduledNotificationsAsync() · los que todavía no llegaron, de una vez
recompensa: xp 10, oro 10
```

#### Escena
Anselmo mira el barómetro y frunce la frente. —Cambió el tiempo. Hoy no sube. Si suenan las tres campanas, los barcos se van a ir para nada.

#### Gheco sugiere
Para cancelar **todos** los avisos que todavía no llegaron, de una vez:

```tsx
await Notifications.cancelAllScheduledNotificationsAsync();
```

No hace falta guardar el `id` de cada uno.

#### Desafío
Que **Hoy no hay marea** cancele todos los avisos.

#### Pasos
1. En `cancelar`, en lugar del comentario, escribí la línea de arriba.
2. Tocá **Ejecutar**: se programan, se cancelan enseguida y se espera. No tiene que llegar ninguno.

#### Eventos
```
tocar "Programar las mareas"
tocar "Permitir"
esperar 500
tocar "Hoy no hay marea"
esperar 4000
```

#### Estado
```
notificaciones
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
  { nombre: 'Faro del Peñasco', segundos: 3 },
];

export default function Mareas() {
  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    for (const faro of FAROS) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Marea alta', body: faro.nombre },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
      });
    }
  }

  async function cancelar() {
    // acá: cancelá todos los avisos
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Programar las mareas</Text>
      </Pressable>
      <Pressable onPress={cancelar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Hoy no hay marea</Text>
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
import { View, Text, Pressable } from 'react-native';
import * as Notifications from 'expo-notifications';

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
  { nombre: 'Faro del Peñasco', segundos: 3 },
];

export default function Mareas() {
  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    for (const faro of FAROS) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Marea alta', body: faro.nombre },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
      });
    }
  }

  async function cancelar() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Programar las mareas</Text>
      </Pressable>
      <Pressable onPress={cancelar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Hoy no hay marea</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
Silencio. Ninguna campana suena. Anselmo asiente, conforme, y guarda la tabla de mareas en el cajón. —Una campana que sabe cuándo callarse.

#### Imagen
- La sala de la linterna; por el ventanal, el mar calmo y el cielo despejado.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) guarda la tabla de mareas en un cajón; el espejo, sobre la mesa, sin avisos.
- Vex mira el mar tranquilo; Gheco duerme la siesta arriba del barómetro.

### Micro-misión S02-N03-P3 · La bitácora anota sola

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Anselmo
carta: anotar al llegar | addNotificationReceivedListener((aviso) => setEntradas((antes) => [{ id: …, texto: … }, ...antes])) · con la función, para no usar la lista vieja
recompensa: xp 10, oro 10
```

#### Escena
—Cada vez que suena una campana —dice Anselmo—, yo la anotaba en la bitácora. Con la hora. ¿Lo puede hacer el espejo solo?

#### Gheco sugiere
Se **escucha** cada aviso que llega y se suma una entrada. La escucha se crea **una vez** (en el `useEffect` con `[]`), así que usa la lista **vieja**: para sumar a la lista de ahora, `setEntradas` recibe una **función** (como con las gemas):

```tsx
useEffect(() => {
  const escucha = Notifications.addNotificationReceivedListener((aviso) => {
    setEntradas((antes) => [{ id: antes.length + 1, texto: `Sonó: ${aviso.request.content.body}` }, ...antes]);
  });
  return () => escucha.remove();
}, []);
```

#### Desafío
Que cada aviso que llega se anote solo en la bitácora.

#### Pasos
1. Adentro del `useEffect`, en lugar del comentario, escribí la escucha de arriba con su `return`.
2. Tocá **Ejecutar**: se programan las mareas y se espera a que lleguen.

#### Eventos
```
tocar "Programar las mareas"
tocar "Permitir"
esperar 3000
```

#### Estado
```
pantalla
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import * as Notifications from 'expo-notifications';

type Entrada = { id: number; texto: string };

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  useEffect(() => {
    // acá: escuchá los avisos y anotá cada uno
  }, []);

  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    for (const faro of FAROS) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Marea alta', body: faro.nombre },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
      });
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Programar las mareas</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Programar las mareas
pantalla: Sonó: Faro de la Isla
pantalla: Sonó: Faro del Muelle
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import * as Notifications from 'expo-notifications';

type Entrada = { id: number; texto: string };

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  useEffect(() => {
    const escucha = Notifications.addNotificationReceivedListener((aviso) => {
      setEntradas((antes) => [{ id: antes.length + 1, texto: `Sonó: ${aviso.request.content.body}` }, ...antes]);
    });
    return () => escucha.remove();
  }, []);

  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    for (const faro of FAROS) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Marea alta', body: faro.nombre },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
      });
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Programar las mareas</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Al superarla
*Sonó: Faro de la Isla. Sonó: Faro del Muelle.* Anotadas solas, la última arriba. Anselmo levanta la vista de la bitácora y mira a Vex por encima de los anteojos. —Me dejaste sin trabajo —dice. Y sonríe.

#### Imagen
- La sala de la linterna de tarde; el espejo sobre la mesa muestra dos entradas nuevas.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) mira a Vex por encima de los anteojos, con media sonrisa.
- Vex se encoge de hombros, divertida; Gheco tiene en la mano un lápiz que ya no hace falta.

### Micro-misión S02-N03-P4 · Qué faro sonó

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Bruma
carta: datos en el aviso | content: { title, body, data: { faro: faro.nombre } } · al llegar, aviso.request.content.data?.faro
recompensa: xp 15, monedas 5
```

#### Escena
Bruma quiere que el aviso diga solo *Marea alta*, cortito, para que se lea rápido desde la barca. —Pero la bitácora tiene que saber **qué faro** fue —dice.

#### Gheco sugiere
El aviso puede llevar **datos escondidos** en `data`, que no se ven pero la app lee al llegar:

```tsx
content: { title: 'Marea alta', data: { faro: faro.nombre } },
```

Y en la escucha se leen en `aviso.request.content.data?.faro`. El `?.` es porque un aviso puede llegar **sin** `data`: si no la trae, da `undefined` en vez de romperse.

```tsx
texto: `Marea en el ${aviso.request.content.data?.faro}`
```

#### Desafío
Que el aviso lleve el nombre del faro en `data`, y la bitácora lo anote desde ahí.

#### Pasos
1. En `programar`, cambiá el `content` por `{ title: 'Marea alta', data: { faro: faro.nombre } }` (sin `body`).
2. En la escucha, cambiá el texto de la entrada por el de arriba.
3. Tocá **Ejecutar**.

#### Eventos
```
tocar "Programar las mareas"
tocar "Permitir"
esperar 3000
```

#### Estado
```
notificaciones
pantalla
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import * as Notifications from 'expo-notifications';

type Entrada = { id: number; texto: string };

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  useEffect(() => {
    const escucha = Notifications.addNotificationReceivedListener((aviso) => {
      setEntradas((antes) => [{ id: antes.length + 1, texto: `Sonó: ${aviso.request.content.body}` }, ...antes]);
    });
    return () => escucha.remove();
  }, []);

  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    for (const faro of FAROS) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Marea alta', body: faro.nombre },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
      });
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Programar las mareas</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
notificaciones: Marea alta
notificaciones: Marea alta
pantalla: Programar las mareas
pantalla: Marea en el Faro de la Isla
pantalla: Marea en el Faro del Muelle
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import * as Notifications from 'expo-notifications';

type Entrada = { id: number; texto: string };

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([]);

  useEffect(() => {
    const escucha = Notifications.addNotificationReceivedListener((aviso) => {
      setEntradas((antes) => [{ id: antes.length + 1, texto: `Marea en el ${aviso.request.content.data?.faro}` }, ...antes]);
    });
    return () => escucha.remove();
  }, []);

  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    for (const faro of FAROS) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Marea alta', data: { faro: faro.nombre } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
      });
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Programar las mareas</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Al superarla
El aviso dice solo **Marea alta**, que se lee de un vistazo desde la barca. Y la bitácora sabe todo: *Marea en el Faro de la Isla*. Bruma le choca la mano a Vex. —Corto afuera, completo adentro.

#### Imagen
- El muelle del faro; la barca de Bruma amarrada, lista para salir.
- Bruma (campera gris perla cerrada, bufanda celeste) choca la mano con Vex; en el espejo de Bruma, un aviso cortito; en el de Vex, la bitácora con el nombre del faro.
- Gheco sostiene un sobre cerrado con la palabra «data» escondida adentro.

### Micro-misión S02-N03-P5 · Sin permiso, en la bitácora

```meta
lugar: El Faro del Muelle, la sala de la linterna
personajes: Vex, Gheco, Anselmo, Mareo
carta: avisar en la app | sin permiso de avisos, se anota en la bitácora: «Sin avisos: mirá la tabla de mareas» · la app no se queda callada
recompensa: xp 15, monedas 5
```

#### Escena
Mareo instala la bitácora en su espejo y, desconfiado como siempre, toca **No permitir** a los avisos. —¿Y ahora cómo sé de la marea? —pregunta, ya en el bote.

#### Gheco sugiere
Sin permiso, ningún aviso va a sonar. La app tiene que **decirlo** donde se ve: en la bitácora, arriba de todo:

```tsx
if (status !== 'granted') {
  setEntradas([{ id: entradas.length + 1, texto: 'Sin avisos: mirá la tabla de mareas' }, ...entradas]);
  return;
}
```

#### Desafío
Si no dan permiso, que la bitácora lo anote.

#### Pasos
1. En `programar`, cambiá el `if (status !== 'granted') return;` por el de arriba.
2. Tocá **Ejecutar**: Mareo toca **No permitir**.

#### Eventos
```
tocar "Programar las mareas"
tocar "No permitir"
esperar 100
```

#### Estado
```
pantalla
notificaciones
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import * as Notifications from 'expo-notifications';

type Entrada = { id: number; texto: string };

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([{ id: 1, texto: 'Marea alta a las seis' }]);

  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    for (const faro of FAROS) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Marea alta', data: { faro: faro.nombre } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
      });
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Programar las mareas</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Programar las mareas
pantalla: Sin avisos: mirá la tabla de mareas
pantalla: Marea alta a las seis
notificaciones: (ninguna)
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import * as Notifications from 'expo-notifications';

type Entrada = { id: number; texto: string };

const FAROS = [
  { nombre: 'Faro del Muelle', segundos: 1 },
  { nombre: 'Faro de la Isla', segundos: 2 },
];

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([{ id: 1, texto: 'Marea alta a las seis' }]);

  async function programar() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      setEntradas([{ id: entradas.length + 1, texto: 'Sin avisos: mirá la tabla de mareas' }, ...entradas]);
      return;
    }
    for (const faro of FAROS) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Marea alta', data: { faro: faro.nombre } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: faro.segundos },
      });
    }
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={programar} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Programar las mareas</Text>
      </Pressable>
      <FlatList data={entradas} keyExtractor={(e) => String(e.id)} renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.texto}</Text>} />
    </View>
  );
}
```

#### Al superarla
*Sin avisos: mirá la tabla de mareas.* Mareo lee, suspira, y vuelve a abrir el espejo para tocar **Permitir**. Anselmo, desde el muelle, se ríe por lo bajo.

Esa noche, el mar empieza a hacer un ruido distinto. Grave, profundo, como un tambor muy lejos. Anselmo deja de reírse. —Esa no es una marea común —dice—. Es **la Gran Marea**.

#### Imagen
- El muelle del faro de noche; en el horizonte, una línea de agua brillante, más alta que lo normal, se acerca.
- Mareo (chico de 10 años, buzo de lana cerrado verde, gorro con pompón) en su bote, mirando el espejo; Anselmo (impermeable amarillo cerrado) en el muelle, serio, mirando el horizonte.
- Vex a su lado, con el espejo del pecho brillando; Gheco con los ojos muy abiertos.

## S02-N04 · Jefe: la Gran Marea

```meta
tipo: jefe
padre: S02-N03
precio: 10
criatura: dragon
insignia: Guardiana de los Faros
insignia_descripcion: Aguantaste la Gran Marea: tu bitácora guarda sin señal, avisa, vibra, se deja leer y no pierde nada hasta volver a puerto.
usa: react.native, react.estado, react.efectos, rn.senal, rn.guardar, rn.nativo
```

### Crónica

La **Gran Marea** llega a medianoche: una ola viva de agua y luz, tan alta como el faro, que avanza despacio y tapa todo lo que toca. Se traga los muelles, apaga las luces de las islas, corta la señal de todos los espejos.

—Viene cada cuarenta años —dice Anselmo, con la linterna en la mano—. La última vez, se llevó la mitad de la bitácora. Esta vez no.

Bruma está en su barca, en medio del mar, con los doce faros por visitar. —¡Sin señal! —grita por la radio—. ¡No puedo mandar nada!

Vex aprieta el espejo de su pecho. —No hace falta mandar todo **ya** —dice—. Hace falta **no perderlo**.

### Objetivos

- Juntar todo lo de la Senda y de R03: guardar sin señal, mandar cuando vuelve, avisar, vibrar y dejarse leer.

### Antes de empezar

- Los tres nodos de la Senda de la Bitácora.
- Sin señal en medio del puente (R03-N05): NetInfo, los pendientes.

### Explicación

#### La marea, ola por ola
Cada micro-misión aguanta una ola:

1. la entrada que no se puede mandar sin señal queda **pendiente** (`try`, `catch` y AsyncStorage);
2. cuando vuelve la señal, los pendientes se mandan solos (`NetInfo.addEventListener`);
3. el aviso de la marea, que también **vibra** con un patrón;
4. la bitácora que TalkBack lee entera, con la foto y el lugar de cada entrada (`accessibilityLabel`);
5. la noche entera: anotar con foto, guardar, avisar y mandar al volver.

### Código de ejemplo

```tsx
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Barca() {
  async function mandar(texto: string) {
    try {
      await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
    } catch {
      const pendientes: string[] = JSON.parse((await AsyncStorage.getItem('pendientes')) ?? '[]');
      await AsyncStorage.setItem('pendientes', JSON.stringify([...pendientes, texto]));
    }
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={() => mandar('Faro del Peñasco: apagado')} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Mandar al faro</Text>
      </Pressable>
    </View>
  );
}
```

### Micro-misión S02-N04-P1 · La primera ola: sin señal

```meta
lugar: El mar del Archipiélago, en la barca de Bruma, de noche
personajes: Vex, Gheco, Bruma
carta: guardar si falla | try { await fetch(…) } catch { …pendientes… } · lo que no se pudo mandar queda guardado para después
recompensa: xp 10, oro 10
```

#### Escena
Bruma encuentra el Faro del Peñasco **apagado**. Quiere avisarle a Anselmo, pero no hay señal: el mensaje se pierde.

#### Gheco sugiere
Como en los Puentes de Niebla: el `fetch` va en un **`try`**, y si falla (sin señal), en el **`catch`** se guarda en los **pendientes** para mandarlo después:

```tsx
try {
  await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
} catch {
  const pendientes: string[] = JSON.parse((await AsyncStorage.getItem('pendientes')) ?? '[]');
  await AsyncStorage.setItem('pendientes', JSON.stringify([...pendientes, texto]));
}
```

#### Desafío
Que si no hay señal, el mensaje quede en los pendientes.

#### Pasos
1. En `mandar`, envolvé el `fetch` en un `try` y escribí el `catch` de arriba.
2. Tocá **Ejecutar**: se va la señal y Bruma manda el aviso del faro apagado.

#### Eventos
```
sin-señal
tocar "Avisar del Peñasco"
esperar 500
```

#### Estado
```
guardado pendientes
pedidos
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Barca() {
  async function mandar(texto: string) {
    await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
    // acá: si falla, guardalo en los pendientes
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={() => mandar('Faro del Peñasco: apagado')} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisar del Peñasco</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
guardado pendientes: ["Faro del Peñasco: apagado"]
pedidos: POST /puerto/mensajes → sin señal
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Barca() {
  async function mandar(texto: string) {
    try {
      await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto }) });
    } catch {
      const pendientes: string[] = JSON.parse((await AsyncStorage.getItem('pendientes')) ?? '[]');
      await AsyncStorage.setItem('pendientes', JSON.stringify([...pendientes, texto]));
    }
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={() => mandar('Faro del Peñasco: apagado')} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Avisar del Peñasco</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
El mensaje no sale, pero tampoco se pierde: queda guardado en el espejo, esperando. La primera ola de la Gran Marea pasa por debajo de la barca y sigue de largo, sin llevarse nada.

#### Imagen
- El mar del Archipiélago de noche, con una ola enorme de agua y luz que pasa por debajo de una barca chica; a lo lejos, un faro apagado sobre un peñasco.
- Bruma (chica de 14 años, campera impermeable cerrada gris perla con capucha, bufanda celeste) se agarra de la barca con una mano y con la otra aprieta su espejo, que muestra un mensaje guardado.
- Vex (androide de vitral, capa de hilos de luz, el espejo del pecho brillando) en la barca con ella; Gheco abrazado al mástil.

### Micro-misión S02-N04-P2 · La segunda ola: cuando vuelve la señal

```meta
lugar: El mar del Archipiélago, en la barca de Bruma, de noche
personajes: Vex, Gheco, Bruma, Anselmo
carta: mandar al volver | NetInfo.addEventListener((estado) => { if (estado.isConnected) mandarPendientes(); }) · en un useEffect, con su limpieza
recompensa: xp 10, oro 10
```

#### Escena
La ola pasa, y por un rato el espejo recupera una rayita de señal. —¡Ahora! —dice Bruma—. Pero yo estoy remando: que salga **solo**.

#### Gheco sugiere
**`NetInfo.addEventListener`** avisa cada vez que cambia la señal. Si volvió (`isConnected`), se mandan los pendientes. En un `useEffect`, y en la limpieza se deja de escuchar (lo que devuelve `addEventListener` es la función para dejar):

```tsx
useEffect(() => {
  const dejar = NetInfo.addEventListener((estado) => {
    if (estado.isConnected) mandarPendientes();
  });
  return dejar;
}, []);
```

`mandarPendientes` ya está escrita: los saca de lo guardado y manda cada uno. El aviso `mandando` hace que, si NetInfo avisa «hay señal» varias veces seguidas (en un celular de verdad pasa), los mande una sola vez.

#### Desafío
Que los pendientes se manden solos cuando vuelve la señal.

#### Pasos
1. Agregá `useEffect` al `import` de `'react'`.
2. Adentro de `Barca`, en lugar del comentario, escribí el `useEffect` de arriba.
3. Tocá **Ejecutar**: había un pendiente guardado; la señal se va y vuelve.

#### Almacenamiento
```
local pendientes = ["Faro del Peñasco: apagado"]
```

#### Eventos
```
sin-señal
esperar 200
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
import { View, Text } from 'react-native';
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

export default function Barca() {
  // acá: cuando vuelve la señal, mandá los pendientes

  return (
    <View style={{ padding: 24 }}>
      <Text>Remando hacia el faro…</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pedidos: POST /puerto/mensajes → 201
guardado pendientes: (no hay)
```

#### Solución
```tsx
import { useEffect } from 'react';
import { View, Text } from 'react-native';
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

export default function Barca() {
  useEffect(() => {
    const dejar = NetInfo.addEventListener((estado) => {
      if (estado.isConnected) mandarPendientes();
    });
    return dejar;
  }, []);

  return (
    <View style={{ padding: 24 }}>
      <Text>Remando hacia el faro…</Text>
    </View>
  );
}
```

#### Al superarla
La rayita de señal aparece y el mensaje sale solo: *Faro del Peñasco: apagado*. En el Faro del Muelle, el espejo de Anselmo suena. —Llegó —dice por la radio—. Mando a alguien a prenderlo.

#### Imagen
- El mar de noche, más calmo entre dos olas; la barca de Bruma remando hacia un faro apagado.
- Bruma (campera gris perla cerrada, bufanda celeste) rema con fuerza; en su espejo, atado a la mochila, aparece una rayita de señal y un mensaje que sale volando como un pájaro de luz.
- Vex rema con ella; Gheco despide al pájaro de luz con la mano. A lo lejos, en el Faro del Muelle, una ventana iluminada.

### Micro-misión S02-N04-P3 · La tercera ola: el aviso que se siente

```meta
lugar: El Faro del Muelle, de noche
personajes: Vex, Gheco, Anselmo, Mareo, Ola
carta: avisar y vibrar | scheduleNotificationAsync({ content: { title: '¡Gran Marea!', … }, trigger: null }) y Vibration.vibrate([0, 500, 200, 500]) · que se oiga y se sienta
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Los mellizos duermen en su bote, amarrado al muelle. La tercera ola se acerca, la más alta. —¡Hay que despertarlos! —dice Anselmo—. Un aviso solo no alcanza: tienen el espejo en el bolsillo. Que **vibre** fuerte.

#### Gheco sugiere
En `alarma`, el aviso **ya** (`trigger: null`) y además una vibración con un **patrón** largo, que no se confunda con un mensaje cualquiera:

```tsx
await Notifications.scheduleNotificationAsync({
  content: { title: '¡Gran Marea!', body: 'Suban al faro' },
  trigger: null,
});
Vibration.vibrate([0, 500, 200, 500]);
```

#### Desafío
Que **Tocar la alarma** muestre el aviso y vibre con el patrón.

#### Pasos
1. En `alarma`, debajo del `if` del permiso, escribí el aviso y la vibración de arriba.
2. Tocá **Ejecutar**: Anselmo toca la alarma y permite los avisos.

#### Eventos
```
tocar "Tocar la alarma"
tocar "Permitir"
esperar 100
```

#### Estado
```
notificaciones
vibró
```

#### Código inicial
```tsx
import { View, Text, Pressable, Vibration } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Faro() {
  async function alarma() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    // acá: el aviso ya, y la vibración con el patrón
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={alarma} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Tocar la alarma</Text>
      </Pressable>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
notificaciones: ¡Gran Marea!: Suban al faro
vibró: patrón 0-500-200-500
```

#### Solución
```tsx
import { View, Text, Pressable, Vibration } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Faro() {
  async function alarma() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: '¡Gran Marea!', body: 'Suban al faro' },
      trigger: null,
    });
    Vibration.vibrate([0, 500, 200, 500]);
  }

  return (
    <View style={{ padding: 24 }}>
      <Pressable onPress={alarma} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Tocar la alarma</Text>
      </Pressable>
    </View>
  );
}
```

#### Al superarla
*¡Gran Marea! · Suban al faro*, y los espejos de los mellizos vibran en sus bolsillos: *bzzzz… bzzzz*. Mareo y Ola saltan del bote al muelle y corren escaleras arriba, justo antes de que la ola se trague el muelle entero.

#### Imagen
- El Faro del Muelle de noche, con una ola gigante de agua y luz a punto de tapar el muelle.
- Mareo y Ola (buzos verde y naranja cerrados, gorros con pompón) corren por la escalera del faro, con los espejos vibrando en los bolsillos.
- Anselmo (impermeable amarillo cerrado, linterna en la mano) los espera arriba de la escalera; Vex los ayuda a subir; Gheco ya está arriba, haciendo señas.

### Micro-misión S02-N04-P4 · La cuarta ola: una bitácora para todos

```meta
lugar: El Faro del Muelle, la sala de la linterna, de noche
personajes: Vex, Gheco, Anselmo
carta: una entrada que se lee entera | accessibilityLabel={`${item.texto}. ${item.foto ? 'Con foto' : 'Sin foto'}. ${item.lugar ?? 'Sin lugar'}`} · TalkBack lee todo junto, de una vez
recompensa: xp 15, monedas 5
```

#### Escena
La ola tapa los ventanales y se corta la luz. Solo brillan los espejos. Anselmo no ve nada, pero tiene que leer la bitácora para saber qué faros siguen prendidos. Prende TalkBack y el espejo lee las entradas a pedacitos, sin orden: *Faro del Peñasco… imagen… Plaza…*

#### Gheco sugiere
Cada entrada es un botón (se toca para ver el faro), y TalkBack lee todo lo que tiene adentro amontonado, y la foto no dice nada. Con `accessibilityLabel` se le dice qué leer, todo junto y en orden:

```tsx
<Pressable accessibilityLabel={`${item.texto}. ${item.foto ? 'Con foto' : 'Sin foto'}. ${item.lugar ?? 'Sin lugar'}`} …>
```

`??` es «si no hay, esto otro».

#### Desafío
Que TalkBack lea cada entrada de una vez, con todo.

#### Pasos
1. En el `Pressable` de `renderItem`, agregá el `accessibilityLabel` de arriba.
2. Tocá **Ejecutar** y mirá `accesible`.

#### Estado
```
accesible
```

#### Código inicial
```tsx
import { View, Text, Pressable, FlatList, Image } from 'react-native';

type Entrada = { id: number; texto: string; foto?: string; lugar?: string };

const FARO = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="%23ef4444"/></svg>';

const ENTRADAS: Entrada[] = [
  { id: 2, texto: 'Faro del Peñasco: prendido', foto: FARO, lugar: 'Plaza 25 de Mayo, La Rioja' },
  { id: 1, texto: 'Faro de la Isla: prendido' },
];

export default function Bitacora() {
  return (
    <View style={{ flex: 1, padding: 24 }}>
      <FlatList
        data={ENTRADAS}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <Pressable style={{ padding: 8, gap: 4, minHeight: 48 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 60, height: 80 }} />}
            {item.lugar && <Text>📍 {item.lugar}</Text>}
          </Pressable>
        )}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
accesible: botón "Faro del Peñasco: prendido. Con foto. Plaza 25 de Mayo, La Rioja"
accesible: botón "Faro de la Isla: prendido. Sin foto. Sin lugar"
```

#### Solución
```tsx
import { View, Text, Pressable, FlatList, Image } from 'react-native';

type Entrada = { id: number; texto: string; foto?: string; lugar?: string };

const FARO = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="%23ef4444"/></svg>';

const ENTRADAS: Entrada[] = [
  { id: 2, texto: 'Faro del Peñasco: prendido', foto: FARO, lugar: 'Plaza 25 de Mayo, La Rioja' },
  { id: 1, texto: 'Faro de la Isla: prendido' },
];

export default function Bitacora() {
  return (
    <View style={{ flex: 1, padding: 24 }}>
      <FlatList
        data={ENTRADAS}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <Pressable accessibilityLabel={`${item.texto}. ${item.foto ? 'Con foto' : 'Sin foto'}. ${item.lugar ?? 'Sin lugar'}`} style={{ padding: 8, gap: 4, minHeight: 48 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 60, height: 80 }} />}
            {item.lugar && <Text>📍 {item.lugar}</Text>}
          </Pressable>
        )}
      />
    </View>
  );
}
```

#### Al superarla
*Faro del Peñasco: prendido. Con foto. Plaza 25 de Mayo, La Rioja. — Faro de la Isla: prendido. Sin foto. Sin lugar.* Anselmo, a oscuras, escucha la bitácora entera, de corrido. —Los doce prendidos —dice—. Todos.

#### Imagen
- La sala de la linterna a oscuras; por los ventanales, solo agua y luz de la ola; la única luz de la sala sale de los espejos.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) escucha el espejo con los ojos cerrados, tranquilo; Mareo y Ola, envueltos en mantas, sentados a sus pies.
- Vex con el espejo del pecho iluminando la sala como una lámpara; Gheco acurrucado en el regazo de Ola.

### Micro-misión S02-N04-P5 · La última ola: la noche entera

```meta
lugar: El Faro del Muelle, la cumbre de la linterna, al amanecer
personajes: Vex, Gheco, Anselmo, Bruma, la Gran Marea
carta: la bitácora entera | anotar con foto → guardar → mandar al Puerto (o dejar pendiente) → avisar · todo lo de la Senda, en una sola acción
recompensa: xp 50, oro 50, monedas 1
item: Faro de Bolsillo
```

#### Escena
Al amanecer, la Gran Marea llega a la punta del faro y se detiene frente a la linterna, enorme, brillante, como esperando algo. —Quiere que la anotemos —dice Anselmo, despacio—. Hace cuarenta años que nadie la anota.

#### Gheco sugiere
`anotarLaMarea` tiene que hacer todo, en orden: sacar la foto, sumar la entrada, guardar la bitácora, mandarla al Puerto (o dejarla pendiente si no hay señal) y avisar:

```tsx
const entrada = { id: entradas.length + 1, texto: 'La Gran Marea', foto: resultado.assets[0].uri };
const nuevas = [entrada, ...entradas];
setEntradas(nuevas);
await AsyncStorage.setItem('bitacora', JSON.stringify(nuevas));
try {
  await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Anselmo', texto: entrada.texto }) });
} catch {
  await AsyncStorage.setItem('pendientes', JSON.stringify([entrada.texto]));
}
const avisos = await Notifications.requestPermissionsAsync();
if (avisos.status !== 'granted') return;
await Notifications.scheduleNotificationAsync({ content: { title: 'Bitácora', body: 'Anotada la Gran Marea' }, trigger: null });
```

Se guarda `nuevas` (y no `entradas`), porque `setEntradas` todavía no cambió la lista cuando se llega a esa línea.

#### Desafío
Completá `anotarLaMarea` con todo.

#### Pasos
1. En `anotarLaMarea`, después de `if (resultado.canceled) return;`, escribí el código de arriba.
2. Tocá **Ejecutar**: Anselmo saca la foto con la señal cortada, permite los avisos, y se mira qué quedó guardado.

#### Eventos
```
sin-señal
tocar "Anotar la Gran Marea"
tocar "Permitir"
tocar "Sacar foto"
esperar 500
tocar "Permitir"
esperar 200
```

#### Estado
```
pantalla
guardado pendientes
pedidos
notificaciones
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Entrada = { id: number; texto: string; foto?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([{ id: 1, texto: '1984: encendí el faro por primera vez' }]);

  async function anotarLaMarea() {
    const camara = await ImagePicker.requestCameraPermissionsAsync();
    if (camara.status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (resultado.canceled) return;
    // acá: la entrada, guardar, mandar (o dejar pendiente) y avisar
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={anotarLaMarea} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar la Gran Marea</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8, gap: 4 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 60, height: 80 }} accessibilityLabel={`Foto: ${item.texto}`} />}
          </View>
        )}
      />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
pantalla: Anotar la Gran Marea
pantalla: La Gran Marea
pantalla: 1984: encendí el faro por primera vez
guardado pendientes: ["La Gran Marea"]
pedidos: POST /puerto/mensajes → sin señal
notificaciones: Bitácora: Anotada la Gran Marea
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, FlatList, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Entrada = { id: number; texto: string; foto?: string };

export default function Bitacora() {
  const [entradas, setEntradas] = useState<Entrada[]>([{ id: 1, texto: '1984: encendí el faro por primera vez' }]);

  async function anotarLaMarea() {
    const camara = await ImagePicker.requestCameraPermissionsAsync();
    if (camara.status !== 'granted') return;
    const resultado = await ImagePicker.launchCameraAsync();
    if (resultado.canceled) return;
    const entrada = { id: entradas.length + 1, texto: 'La Gran Marea', foto: resultado.assets[0].uri };
    const nuevas = [entrada, ...entradas];
    setEntradas(nuevas);
    await AsyncStorage.setItem('bitacora', JSON.stringify(nuevas));
    try {
      await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Anselmo', texto: entrada.texto }) });
    } catch {
      await AsyncStorage.setItem('pendientes', JSON.stringify([entrada.texto]));
    }
    const avisos = await Notifications.requestPermissionsAsync();
    if (avisos.status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({ content: { title: 'Bitácora', body: 'Anotada la Gran Marea' }, trigger: null });
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Pressable onPress={anotarLaMarea} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text>Anotar la Gran Marea</Text>
      </Pressable>
      <FlatList
        data={entradas}
        keyExtractor={(e) => String(e.id)}
        renderItem={({ item }) => (
          <View style={{ padding: 8, gap: 4 }}>
            <Text>{item.texto}</Text>
            {item.foto && <Image source={{ uri: item.foto }} style={{ width: 60, height: 80 }} accessibilityLabel={`Foto: ${item.texto}`} />}
          </View>
        )}
      />
    </View>
  );
}
```

#### Al superarla
*Clic.* La foto de la Gran Marea queda en la bitácora, guardada, pendiente para el Puerto, y el espejo avisa: **Bitácora** · *Anotada la Gran Marea*.

La ola se queda mirando el espejo un momento largo. Después, despacio, **baja**. No se lleva nada: deja los muelles mojados y brillantes, los faros prendidos, y en la arena, como un regalo, una página de papel vieja, seca, intacta: la que se había llevado hace cuarenta años.

Anselmo la levanta con las dos manos. Es la primera página de su bitácora. Dice: *1984: encendí el faro por primera vez*. La mira, mira el espejo, donde dice lo mismo, y se ríe, con los ojos mojados.

—Ahora está dos veces —dice—. Una que se moja y otra que no.

#### Imagen
- El Faro del Muelle al amanecer, después de la Gran Marea: los muelles mojados y brillantes, todos los faros del Archipiélago prendidos a lo lejos; la Gran Marea (una ola viva de agua y luz) se retira mansa hacia el horizonte.
- Anselmo (barba blanca, gorra azul, impermeable amarillo cerrado) sostiene con las dos manos una página de papel vieja, riéndose con los ojos mojados; a su lado, el espejo con la misma entrada.
- Bruma (campera gris perla cerrada, bufanda celeste) llega en su barca, saludando; Vex (capa de hilos de luz, el espejo del pecho brillando) sonríe; Gheco sentado en la baranda del faro.
