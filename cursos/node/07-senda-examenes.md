# RAMA S01 · Senda: la Biblioteca de exámenes

```meta
tipo: senda
posicion: 7
```

El repaso para rendir: verdadero o falso, opciones, rutas, códigos y errores para encontrar, con el porqué de cada trampa.

## S01-N01 · La Esfinge: HTTP y REST

```meta
tipo: tema
padre: R05-N07
precio: 3
moneda: curso
criatura: troll
usa: web.http, web.api-rest
```

### Crónica

Perpetua corre un estante que Nima nunca había visto moverse. Atrás hay una sala redonda, con mesas largas y lámparas verdes, y en el medio, acostada sobre una pila de hojas, una **esfinge** de piedra.

—Llegás temprano —dice la Esfinge, sin abrir los ojos—. La mayoría viene la noche anterior.

—¿A qué?

—A que les haga **una pregunta**. —Abre un ojo—. Yo no miento jamás. Digo la verdad y le cambio **una palabra**. Si la encontrás, pasás. Si no, te sentás y la leés otra vez.

Perpetua le alcanza a Nima un lápiz mordido. Está mordido por mucha gente.

### Objetivos

- Reconocer **las trampas** de las preguntas de verdadero o falso.
- Repasar las seis restricciones de REST y lo que se gana con ellas.
- Escribir rutas, verbos y códigos sin mirar.

### Antes de empezar

- La rama R01, en especial R01-N05 (las seis reglas).

### Explicación

#### Cómo se usa esta Senda
No hay tema nuevo. Hay preguntas **propias**, con el estilo de las que toman en una materia de programación web. Contestá primero **sin mirar** el nodo. Después ejecutá, leé el porqué de las que fallaste y volvé a ese tema.

#### Las cuatro trampas de siempre
1. **La frase dada vuelta.** «La autorización verifica la identidad.» Suena bien y está al revés.
2. **Ventaja por desventaja.** Repetir datos en cada pedido es lo que **cuesta** el «sin estado». Escalar es lo que **da**.
3. **Los absolutos.** *Todas, siempre, nunca, solo.* Buscá el caso que los rompe: «código bajo demanda» es opcional.
4. **La palabra de otro tema.** *Middleware*, *endpoint* o *tabla* metidas en una pregunta de REST.

#### El machete que hay que saber de memoria
**REST** es un estilo de arquitectura para sistemas distribuidos, basado en recursos.

| Restricción | En una frase |
|---|---|
| Cliente-servidor | cada uno evoluciona por su lado |
| Sin estado | cada pedido trae todo lo necesario |
| Cacheable | la respuesta dice si se puede guardar |
| Interfaz uniforme | todos los recursos se usan igual |
| Sistema en capas | no sabés si hay alguien en el medio |
| Código bajo demanda | el servidor puede mandar código. **Opcional** |

**Lo que se gana:** rendimiento, escalabilidad, simplicidad, modificabilidad, portabilidad, fiabilidad y visibilidad.

#### Verbo, ruta y código
| Quiero | Verbo y ruta | Si sale bien |
|---|---|---|
| la lista | `GET /libros` | 200 |
| uno | `GET /libros/7` | 200 |
| crear | `POST /libros` | **201** |
| reemplazar | `PUT /libros/7` | 200 |
| cambiar una parte | `PATCH /libros/7` | 200 |
| borrar | `DELETE /libros/7` | **204** |
| lo que cuelga de algo | `GET /libros/7/autores` | 200 |
| filtrar y ordenar | `GET /libros?genero=terror&sort=titulo` | 200 |

### Errores habituales

**Troll: contestar de memoria la pregunta que **creíste** leer.** Leela dos veces, despacio. La segunda, buscando la palabra cambiada.

**Ogro: un verbo en la ruta.** `/crearLibro` no. El verbo ya lo dice HTTP.

**Ogro: la tabla intermedia en la ruta.** `/libros_autores` no existe para quien pide.

### Prueba del sello

1. Definí REST en una oración.
2. Nombrá las seis restricciones sin mirar.
3. Una ventaja y una desventaja de «sin estado».
4. ¿Cuál es la diferencia entre seguro e idempotente?

### Referencias

- [REST](https://developer.mozilla.org/es/docs/Glossary/REST) · MDN, en castellano
- [Códigos de estado](https://developer.mozilla.org/es/docs/Web/HTTP/Status) · MDN, en castellano

### Micro-misión S01-N01-P1 · Una palabra cambiada

```meta
lugar: La sala redonda
personajes: Nima, La Esfinge
criatura: troll
carta: REST, verdadero o falso | es un estilo, no un protocolo · código bajo demanda es opcional · 4xx: quien pide; 5xx: el servidor
recompensa: xp 10, oro 10
recompensa: xp 15, monedas 3
```

#### Escena
La Esfinge estira una pata y empuja la primera hoja por la mesa. —Ocho frases —dice—. Cinco son mías. Las otras tres son **ciertas**, que es mucho más difícil de creer.

#### Gheco sugiere
En cada frase va `true` (verdadero) o `false` (falso), sin comillas, en lugar de `null`.

Un método que funciona: leela, y **subrayá con el dedo** la palabra que más pesa (*todas*, *ventaja*, *tiene que*). Después preguntate si la frase seguiría siendo cierta con la palabra contraria.

Al ejecutar, cada ✗ trae su porqué. No lo corrijas enseguida: primero entendelo.

#### Desafío
Contestá las ocho.

#### Pasos
1. Cambiá cada `null` por `true` o `false`, sin mirar la teoría.
2. Tocá **Ejecutar**, leé los porqués y corregí.

#### Archivos
corregir.js
```javascript
const claves = [
  [true, 'es la definición: un estilo, no un protocolo ni un programa'],
  [false, '«código bajo demanda» es opcional. Ojo con «todas»'],
  [false, 'es lo que CUESTA el «sin estado»; lo que se gana es que escala'],
  [false, 'sistema en capas: cada uno conoce solo a aquel con quien habla'],
  [true, 'es el beneficio de la primera restricción: evolucionan por separado'],
  [false, 'los 4xx son de quien pide; los del servidor son 5xx'],
  [true, 'reemplaza por lo mismo: la segunda vez no cambia nada'],
  [false, 'JSON no tiene comentarios. XML, sí'],
];

export function corregir(respuestas) {
  let bien = 0;
  claves.forEach(([clave, porque], i) => {
    const ok = respuestas[i] === clave;
    if (ok) bien += 1;
    console.log(`${i + 1}. ${ok ? '✓' : `✗ Pensalo: ${porque}`}`);
  });
  console.log(`${bien} de ${claves.length}`);
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. REST es un estilo de arquitectura basado en
  //    recursos.
  null,
  // 2. Todas las restricciones de REST son
  //    obligatorias.
  null,
  // 3. Que cada pedido repita toda su información es
  //    una ventaja para el tráfico de red.
  null,
  // 4. Un cliente REST tiene que saber si en el medio
  //    hay un balanceador de carga.
  null,
  // 5. Separar cliente y servidor permite cambiar la
  //    página sin tocar la API.
  null,
  // 6. Un 404 es un error del servidor.
  null,
  // 7. PUT es idempotente: repetirlo deja todo igual
  //    que hacerlo una vez.
  null,
  // 8. JSON admite comentarios con //.
  null,
]);
```

#### Salida esperada
```
1. ✓
2. ✓
3. ✓
4. ✓
5. ✓
6. ✓
7. ✓
8. ✓
8 de 8
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. REST es un estilo de arquitectura basado en
  //    recursos.
  true,
  // 2. Todas las restricciones de REST son
  //    obligatorias.
  false,
  // 3. Que cada pedido repita toda su información es
  //    una ventaja para el tráfico de red.
  false,
  // 4. Un cliente REST tiene que saber si en el medio
  //    hay un balanceador de carga.
  false,
  // 5. Separar cliente y servidor permite cambiar la
  //    página sin tocar la API.
  true,
  // 6. Un 404 es un error del servidor.
  false,
  // 7. PUT es idempotente: repetirlo deja todo igual
  //    que hacerlo una vez.
  true,
  // 8. JSON admite comentarios con //.
  false,
]);
```

#### Al superarla
—Ocho —cuenta la Esfinge, y parece decepcionada—. Me había quedado linda la del balanceador.

#### Imagen
- Una sala redonda de biblioteca con lámparas verdes; una esfinge de piedra, del tamaño de un caballo, acostada sobre pilas de hojas.
- Nima, sentada enfrente, con un lápiz mordido en la mano.

### Micro-misión S01-N01-P2 · Cuatro puertas, una sola

```meta
lugar: La sala redonda
personajes: Nima, La Esfinge, Gheco
criatura: goblin
carta: Opciones | primero contestá sin leer las opciones · después descartá · ojo con el «NO» de la pregunta
recompensa: xp 15, monedas 3
recompensa: xp 15, monedas 3
```

#### Escena
—¿Y si no sé? —pregunta Nima. —**Descartá** —dice la Esfinge—. De cuatro puertas, dos las pinté yo hace cinco minutos. Todavía están frescas.

#### Gheco sugiere
En estas, la respuesta es una **letra entre comillas**: `'a'`, `'b'`, `'c'` o `'d'`.

Tapá las opciones y contestá primero en tu cabeza. Después buscá la que se parece. Si dudás, descartá: casi siempre hay una que habla de **otro tema** y otra que es un disparate.

Cuidado con las que preguntan cuál **NO**. Es la palabra que más se saltea.

#### Desafío
Elegí la letra en cada una.

#### Pasos
1. Cambiá cada `null` por la letra, entre comillas.
2. Tocá **Ejecutar**.

#### Archivos
corregir.js
```javascript
const claves = [
  ['c', 'REST no dice nada de cómo se guardan los datos'],
  ['d', 'middleware es de Express: es una palabra de otro tema'],
  ['d', 'cada POST crea otro'],
  ['c', '204 No Content: salió bien, sin cuerpo'],
  ['b', 'la tabla intermedia no aparece nunca, y en la ruta no van verbos'],
  ['b', 'si la respuesta se puede guardar, se pregunta menos'],
];

export function corregir(respuestas) {
  let bien = 0;
  claves.forEach(([clave, porque], i) => {
    const ok = respuestas[i] === clave;
    if (ok) bien += 1;
    console.log(`${i + 1}. ${ok ? '✓' : `✗ Pensalo: ${porque}`}`);
  });
  console.log(`${bien} de ${claves.length}`);
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. ¿Cuál NO es una restricción de REST?
  //    a) Cacheable
  //    b) Interfaz uniforme
  //    c) Base de datos relacional
  //    d) Sistema en capas
  null,
  // 2. ¿Cuál NO es parte de un recurso?
  //    a) El identificador
  //    b) La representación
  //    c) Los metadatos
  //    d) El middleware
  null,
  // 3. ¿Qué verbo NO es idempotente?
  //    a) GET
  //    b) PUT
  //    c) DELETE
  //    d) POST
  null,
  // 4. Se borró bien y no hay nada para devolver.
  //    a) 200
  //    b) 201
  //    c) 204
  //    d) 404
  null,
  // 5. En la base hay una tabla docentes_materias. ¿Qué
  //    ruta da las materias del docente 4?
  //    a) /docentes_materias/4
  //    b) /docentes/4/materias
  //    c) /getMaterias?docente=4
  //    d) /materias/docentes_materias/4
  null,
  // 6. ¿Qué beneficio da la restricción «cacheable»?
  //    a) Más seguridad
  //    b) Menos pedidos y mejor rendimiento
  //    c) Que no haya errores
  //    d) Que se use JSON
  null,
]);
```

#### Salida esperada
```
1. ✓
2. ✓
3. ✓
4. ✓
5. ✓
6. ✓
6 de 6
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. ¿Cuál NO es una restricción de REST?
  //    a) Cacheable
  //    b) Interfaz uniforme
  //    c) Base de datos relacional
  //    d) Sistema en capas
  'c',
  // 2. ¿Cuál NO es parte de un recurso?
  //    a) El identificador
  //    b) La representación
  //    c) Los metadatos
  //    d) El middleware
  'd',
  // 3. ¿Qué verbo NO es idempotente?
  //    a) GET
  //    b) PUT
  //    c) DELETE
  //    d) POST
  'd',
  // 4. Se borró bien y no hay nada para devolver.
  //    a) 200
  //    b) 201
  //    c) 204
  //    d) 404
  'c',
  // 5. En la base hay una tabla docentes_materias. ¿Qué
  //    ruta da las materias del docente 4?
  //    a) /docentes_materias/4
  //    b) /docentes/4/materias
  //    c) /getMaterias?docente=4
  //    d) /materias/docentes_materias/4
  'b',
  // 6. ¿Qué beneficio da la restricción «cacheable»?
  //    a) Más seguridad
  //    b) Menos pedidos y mejor rendimiento
  //    c) Que no haya errores
  //    d) Que se use JSON
  'b',
]);
```

#### Al superarla
Gheco se apoya en una de las puertas falsas. Queda con la espalda **verde**. —Fresca —confirma.

#### Imagen
- Cuatro puertas iguales en la pared de la biblioteca; dos chorrean pintura.
- Gheco, con la espalda pintada, pone cara de circunstancia.

### Micro-misión S01-N01-P3 · Verbo, ruta y número

```meta
lugar: La sala redonda
personajes: Nima, La Esfinge, Rulo
criatura: ogro
carta: Las rutas de una biblioteca | POST /libros 201 · GET /libros/7/autores 200 · PATCH /socios/5 200 · DELETE /libros/7 204
recompensa: xp 15, monedas 3
recompensa: xp 15, monedas 4
```

#### Escena
—Esta biblioteca —dice la Esfinge— tiene libros, autores y socios. Nunca tuvo una API. Escribímela. —Rulo levanta la mano. —¿**Toda**? —Seis renglones.

#### Gheco sugiere
Para cada pedido se escriben tres cosas: el **verbo**, la **ruta** y el **código** de cuando sale bien. El primero está hecho, de ejemplo:

```javascript
['GET', '/libros', 200], // la lista de libros
```

El verbo y la ruta, entre comillas; el número, sin comillas. Los recursos van en plural. Lo que pertenece a otra cosa, cuelga de ella: `/algo/7/otra-cosa`. Los filtros van después del `?`.

En la base hay una tabla `libros_autores`. Ya sabés que no se nombra.

#### Desafío
Completá las cinco que faltan.

#### Pasos
1. Reemplazá cada `['', '', 0]`.
2. Tocá **Ejecutar**: donde haya ✗, la pista te dice qué mirar.

#### Archivos
corregir.js
```javascript
const claves = [
  ['GET', '/libros', 200, ''],
  ['POST', '/libros', 201, 'crear es POST sobre la lista, y contesta «creado»'],
  ['GET', '/libros/7/autores', 200, 'los autores cuelgan del libro; la tabla intermedia no se nombra'],
  ['PATCH', '/socios/5', 200, 'es UNA parte del socio: ni PUT ni /telefono'],
  ['DELETE', '/libros/7', 204, 'se borra y no queda nada para contar'],
  ['GET', '/libros?genero=terror&page=2', 200, 'filtrar y paginar es leer: va en la query, primero genero y después page'],
];

export function corregir(respuestas) {
  claves.forEach(([verbo, ruta, codigo, pista], i) => {
    const [v, r, c] = respuestas[i];
    const ok = v === verbo && r === ruta && c === codigo;
    console.log(`${i + 1}. ${ok ? `✓ ${v} ${r} → ${c}` : `✗ ${pista}`}`);
  });
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir([
  ['GET', '/libros', 200], // la lista de libros
  ['', '', 0], // agregar un libro
  ['', '', 0], // los autores del libro 7
  ['', '', 0], // cambiar solo el teléfono del socio 5
  ['', '', 0], // borrar el libro 7
  ['', '', 0], // los libros con genero terror, page 2
]);
```

#### Salida esperada
```
1. ✓ GET /libros → 200
2. ✓ POST /libros → 201
3. ✓ GET /libros/7/autores → 200
4. ✓ PATCH /socios/5 → 200
5. ✓ DELETE /libros/7 → 204
6. ✓ GET /libros?genero=terror&page=2 → 200
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  ['GET', '/libros', 200], // la lista de libros
  ['POST', '/libros', 201], // agregar un libro
  ['GET', '/libros/7/autores', 200], // los autores del libro 7
  ['PATCH', '/socios/5', 200], // cambiar solo el teléfono del socio 5
  ['DELETE', '/libros/7', 204], // borrar el libro 7
  ['GET', '/libros?genero=terror&page=2', 200], // los libros con genero terror, page 2
]);
```

#### Al superarla
La Esfinge hace colgar los seis renglones en la entrada, en un cuadro. —Mil años sin que nadie encuentre un libro acá adentro —dice—. Y era **esto**.

#### Imagen
- Un cuadro grande en la entrada de la biblioteca con un mapa de pasillos.
- Rulo señala un pasillo, feliz; la Esfinge, detrás, se acomoda los anteojos de piedra.

## S01-N02 · El pergamino roto: Express y SQL

```meta
tipo: tema
padre: S01-N01
precio: 3
moneda: curso
criatura: ogro
usa: node.express, node.middleware, sql.inyeccion, sql.joins
```

### Crónica

La segunda mesa está cubierta de pergaminos con código. Todos tienen algo raro. Ninguno dice qué.

—En papel no hay **Ejecutar** —dice la Esfinge—. Nadie te va a subrayar nada en rojo. Tenés que ser vos la máquina.

Nima apoya el dedo en el primer renglón. Baja. Se detiene. Vuelve a subir.

—Eso —dice la Esfinge—. Así se lee.

### Objetivos

- Leer código **sin ejecutarlo** y decir qué contesta.
- Encontrar errores que no avisan.
- Repasar Express, middlewares y SQL.

### Antes de empezar

- Las ramas R02 y R03.

### Explicación

#### Cómo se lee código en un examen
De arriba para abajo, con un dedo, anotando al costado **cuánto vale** cada cosa. No supongas: calculá.

Las tres cosas que más se pasan por alto:

1. **El tipo.** En la dirección todo es texto (`'5'`). En un JSON, el número es número. Y `'5' + '5'` es `'55'`.
2. **Lo que cuenta como falso.** Son ocho: `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined` y `NaN`. **Todo** lo demás es verdadero, también `'0'`, `[]` y `{}`. Por eso `if (!cantidad)` rechaza un cero que sí vino.
3. **El `return` que falta.** `res.json()` contesta, pero no corta la función.

#### Qué buscar en una ruta con errores
Recorrela con esta lista:

- ¿está `express.json()`?
- ¿los guardias están, y en orden?
- ¿las reglas tienen quien corte?
- ¿los datos van con `?`?
- ¿cada cosa que tarda tiene su `await`?
- ¿el código es el que corresponde?

#### El machete de SQL
```sql
SELECT … FROM … JOIN … ON … WHERE … GROUP BY … ORDER BY … LIMIT ? OFFSET ?
```

- `JOIN`: solo los que tienen pareja. `LEFT JOIN`: todos los de la izquierda.
- `OFFSET` es `(pagina - 1) * cuantos`.
- Uno a muchos: la clave va del lado de **los muchos**. Muchos a muchos: **tabla intermedia**.

### Errores habituales

**Goblin: contestar lo que el código **quiso** hacer.** Importa lo que hace.

**Orco: «da error».** ¿Cuál? Casi siempre no da ninguno: contesta mal.

### Prueba del sello

1. Nombrá los valores que cuentan como falsos.
2. ¿Qué devuelve `db.execute`?
3. ¿Cuándo usarías `LEFT JOIN` y no `JOIN`?

### Referencias

- [Valores falsos (falsy)](https://developer.mozilla.org/es/docs/Glossary/Falsy) · MDN, en castellano
- [JOIN](https://www.w3schools.com/sql/sql_join.asp) · W3Schools, en inglés

### Micro-misión S01-N02-P1 · La cinta, de memoria

```meta
lugar: La mesa de los pergaminos
personajes: Nima, La Esfinge, Quirque
criatura: ogro
carta: Express, verdadero o falso | la query es texto · [] cuenta como verdadero · res.json no corta la función
recompensa: xp 10, oro 10
recompensa: xp 15, monedas 3
```

#### Escena
Quirque vino a mirar. Se sienta con las patitas colgando. —Yo también las contesto —le dice a la Esfinge—. Para ver. —Saca un once sobre ocho. Nadie entiende cómo.

#### Gheco sugiere
Ocho de verdadero o falso sobre Express y la base. `true` o `false`, sin comillas.

Para las de «cuenta como falso», acordate de los ocho de la teoría: si no está en esa lista, es verdadero, por más vacío que parezca.

#### Desafío
Contestá las ocho.

#### Pasos
1. Cambiá cada `null`.
2. Tocá **Ejecutar** y leé los porqués.

#### Archivos
corregir.js
```javascript
const claves = [
  [false, 'todo lo que viene en la dirección es texto: ’25’'],
  [false, 'todos los objetos cuentan como verdaderos, también [] y {}'],
  [true, 'nadie sigue la cinta ni manda la respuesta'],
  [true, 'nadie abrió el paquete'],
  [true, '(err, req, res, next), y además va último'],
  [false, 'contesta, pero la función sigue. Para cortar hace falta return'],
  [true, 'la consulta y los datos viajan por separado'],
  [false, 'devuelve dos cosas: filas y columnas. Por eso va const [filas]'],
];

export function corregir(respuestas) {
  let bien = 0;
  claves.forEach(([clave, porque], i) => {
    const ok = respuestas[i] === clave;
    if (ok) bien += 1;
    console.log(`${i + 1}. ${ok ? '✓' : `✗ Pensalo: ${porque}`}`);
  });
  console.log(`${bien} de ${claves.length}`);
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. Con ?edad=25, req.query.edad es el número 25.
  null,
  // 2. Un arreglo vacío, [], cuenta como falso en un
  //    if.
  null,
  // 3. Un middleware que no contesta ni llama a next()
  //    deja el pedido colgado.
  null,
  // 4. Si falta express.json(), req.body es undefined.
  null,
  // 5. Express reconoce al manejador de errores porque
  //    tiene cuatro parámetros.
  null,
  // 6. res.json() termina la función: lo que está abajo
  //    no se ejecuta.
  null,
  // 7. Los ? de execute evitan la inyección SQL.
  null,
  // 8. db.execute devuelve directamente la lista de
  //    filas.
  null,
]);
```

#### Salida esperada
```
1. ✓
2. ✓
3. ✓
4. ✓
5. ✓
6. ✓
7. ✓
8. ✓
8 de 8
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. Con ?edad=25, req.query.edad es el número 25.
  false,
  // 2. Un arreglo vacío, [], cuenta como falso en un
  //    if.
  false,
  // 3. Un middleware que no contesta ni llama a next()
  //    deja el pedido colgado.
  true,
  // 4. Si falta express.json(), req.body es undefined.
  true,
  // 5. Express reconoce al manejador de errores porque
  //    tiene cuatro parámetros.
  true,
  // 6. res.json() termina la función: lo que está abajo
  //    no se ejecuta.
  false,
  // 7. Los ? de execute evitan la inyección SQL.
  true,
  // 8. db.execute devuelve directamente la lista de
  //    filas.
  false,
]);
```

#### Al superarla
—Agregó tres preguntas suyas —descubre la Esfinge, dando vuelta la hoja de Quirque. Las tres son sobre **el orden**.

#### Imagen
- Quirque, con las patitas colgando de la silla, escribe concentrado con una pluma más grande que él.
- La Esfinge lo mira por encima de unos anteojos de piedra.

### Micro-misión S01-N02-P2 · Sé la máquina

```meta
lugar: La mesa de los pergaminos
personajes: Nima, La Esfinge
criatura: goblin
carta: ¿Qué contesta? | '5' + '5' es '55' · !0 es verdadero: if (!cantidad) rechaza el cero
recompensa: xp 15, monedas 3
recompensa: xp 15, monedas 3
```

#### Escena
—Tres pedidos. El mismo código —dice la Esfinge—. Contestá **vos**. Y después lo encendemos, a ver quién de las dos es la máquina.

#### Gheco sugiere
Esta es la ruta:

```javascript
app.post('/prueba', (req, res) => {
  const { cantidad } = req.body;
  if (!cantidad) return res.status(400).json({ error: 'Falta cantidad' });
  res.status(201).json({ doble: cantidad + cantidad });
});
```

Llegan tres pedidos, con estos cuerpos: `{ "cantidad": 5 }`, `{ "cantidad": "5" }` y `{ "cantidad": 0 }`.

Para cada uno, escribí el **código** y el valor de **`doble`**, o `null` si no hay. Si `doble` es un texto, va entre comillas.

El programa enciende la ruta de verdad y compara con lo que dijiste.

#### Desafío
Anticipá las tres respuestas.

#### Pasos
1. Reemplazá cada `[0, null]` por `[código, doble]`.
2. Tocá **Ejecutar**.

#### Archivos
probar.js
```javascript
import express from 'express';

const app = express();
app.use(express.json());
app.post('/prueba', (req, res) => {
  const { cantidad } = req.body;
  if (!cantidad) return res.status(400).json({ error: 'Falta cantidad' });
  res.status(201).json({ doble: cantidad + cantidad });
});
await new Promise((listo) => app.listen(3000, listo));

const cuerpos = [5, '5', 0];
const pistas = ['en un JSON, 5 es un número', 'con comillas es un texto: el + pega', 'el cero cuenta como falso: !0 es verdadero'];

export async function probar(respuestas) {
  for (const [i, cantidad] of cuerpos.entries()) {
    const r = await fetch('http://localhost:3000/prueba', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cantidad }),
    });
    const { doble = null } = await r.json();
    const ok = respuestas[i][0] === r.status && respuestas[i][1] === doble;
    console.log(`${JSON.stringify({ cantidad })}: ${ok ? `✓ ${r.status}, ${JSON.stringify(doble)}` : `✗ ${pistas[i]}`}`);
  }
}
```

#### Código inicial
```javascript
import { probar } from './probar.js';

await probar([
  [0, null], // { "cantidad": 5 }
  [0, null], // { "cantidad": "5" }
  [0, null], // { "cantidad": 0 }
]);
```

#### Salida esperada
```
{"cantidad":5}: ✓ 201, 10
{"cantidad":"5"}: ✓ 201, "55"
{"cantidad":0}: ✓ 400, null
```

#### Solución
```javascript
import { probar } from './probar.js';

await probar([
  [201, 10], // { "cantidad": 5 }
  [201, '55'], // { "cantidad": "5" }
  [400, null], // { "cantidad": 0 }
]);
```

#### Al superarla
La máquina y Nima contestan lo mismo, al mismo tiempo. —Empate —dice la Esfinge—. El cero era **válido**, por si te preguntan: se arregla con `cantidad === undefined`.

#### Imagen
- Nima, con el dedo en un renglón de pergamino, los ojos entrecerrados.
- A su lado, el Contestador hace exactamente el mismo gesto.

### Micro-misión S01-N02-P3 · Los datos, de memoria

```meta
lugar: La mesa de los pergaminos
personajes: Nima, Perpetua, La Esfinge
criatura: orco
carta: SQL, opciones | affectedRows 0: no estaba · LEFT JOIN: también los que no tienen · OFFSET = (página - 1) * cuántos
recompensa: xp 15, monedas 3
recompensa: xp 15, monedas 4
```

#### Escena
Estas las escribió Perpetua. Se nota: la primera tarda cuatro minutos en **aparecer**. —No me apuren —dice, dibujando una «s»—. El que apura una pregunta se come una respuesta.

#### Gheco sugiere
Seis con opciones. La respuesta es la letra, entre comillas.

Para las de tablas, dibujalas: dos rectángulos y una línea. Si de un lado puede haber varios **y** del otro también, hace falta un tercer rectángulo en el medio.

#### Desafío
Elegí la letra en cada una.

#### Pasos
1. Cambiá cada `null` por la letra, entre comillas.
2. Tocá **Ejecutar**.

#### Archivos
corregir.js
```javascript
const claves = [
  ['c', '’0’ es un texto con un carácter: no está vacío'],
  ['b', 'no hay error: hay que mirar a cuántas filas les tocó'],
  ['b', 'LEFT JOIN conserva las filas de la izquierda aunque no haya con quién unirlas'],
  ['b', 'muchos a muchos: siempre una tabla en el medio, con las dos claves'],
  ['b', 'beginTransaction, commit y, si algo falla, rollback'],
  ['c', 'se saltean las dos primeras páginas: (3 - 1) * 10'],
];

export function corregir(respuestas) {
  let bien = 0;
  claves.forEach(([clave, porque], i) => {
    const ok = respuestas[i] === clave;
    if (ok) bien += 1;
    console.log(`${i + 1}. ${ok ? '✓' : `✗ Pensalo: ${porque}`}`);
  });
  console.log(`${bien} de ${claves.length}`);
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. ¿Cuál de estos valores cuenta como VERDADERO en
  //    un if?
  //    a) 0
  //    b) ''
  //    c) '0'
  //    d) null
  null,
  // 2. Un UPDATE no encontró la fila. ¿Cómo lo sabés?
  //    a) Lanza un error
  //    b) affectedRows es 0
  //    c) insertId es 0
  //    d) filas.length es 0
  null,
  // 3. Faroles con su calle, y también los que no
  //    tienen ninguna.
  //    a) JOIN
  //    b) LEFT JOIN
  //    c) GROUP BY
  //    d) UNION
  null,
  // 4. Un alumno cursa varias materias y cada materia
  //    tiene varios alumnos. ¿Cómo se guarda?
  //    a) Una columna materias con comas
  //    b) Una tabla intermedia alumnos_materias
  //    c) Una tabla por alumno
  //    d) materia_id en alumnos
  null,
  // 5. Son dos UPDATE y tienen que pasar los dos o
  //    ninguno.
  //    a) Un try con catch
  //    b) Una transacción
  //    c) Un JOIN
  //    d) Promise.all
  null,
  // 6. Página 3, de 10 por página. ¿Cuánto vale OFFSET?
  //    a) 3
  //    b) 10
  //    c) 20
  //    d) 30
  null,
]);
```

#### Salida esperada
```
1. ✓
2. ✓
3. ✓
4. ✓
5. ✓
6. ✓
6 de 6
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. ¿Cuál de estos valores cuenta como VERDADERO en
  //    un if?
  //    a) 0
  //    b) ''
  //    c) '0'
  //    d) null
  'c',
  // 2. Un UPDATE no encontró la fila. ¿Cómo lo sabés?
  //    a) Lanza un error
  //    b) affectedRows es 0
  //    c) insertId es 0
  //    d) filas.length es 0
  'b',
  // 3. Faroles con su calle, y también los que no
  //    tienen ninguna.
  //    a) JOIN
  //    b) LEFT JOIN
  //    c) GROUP BY
  //    d) UNION
  'b',
  // 4. Un alumno cursa varias materias y cada materia
  //    tiene varios alumnos. ¿Cómo se guarda?
  //    a) Una columna materias con comas
  //    b) Una tabla intermedia alumnos_materias
  //    c) Una tabla por alumno
  //    d) materia_id en alumnos
  'b',
  // 5. Son dos UPDATE y tienen que pasar los dos o
  //    ninguno.
  //    a) Un try con catch
  //    b) Una transacción
  //    c) Un JOIN
  //    d) Promise.all
  'b',
  // 6. Página 3, de 10 por página. ¿Cuánto vale OFFSET?
  //    a) 3
  //    b) 10
  //    c) 20
  //    d) 30
  'c',
]);
```

#### Al superarla
Perpetua corrige con sello. **Toc**, seis veces, con una pausa entre cada uno. La pausa es lo que da miedo.

#### Imagen
- Perpetua sostiene un sello enorme sobre una hoja; Nima se muerde una uña.
- En el pizarrón, tres rectángulos unidos con hilos de cobre.

### Micro-misión S01-N02-P4 · Cuatro errores en un renglón

```meta
lugar: La mesa de los pergaminos
personajes: Nima, La Esfinge, Gheco
criatura: ogro
carta: Encontrar errores | datos con ? · await en lo que tarda · 201 al crear · 404 si no estaba
recompensa: xp 15, monedas 4
recompensa: xp 30, oro 20
```

#### Escena
—Este es mi preferido —dice la Esfinge, y desenrolla el último con mucho cuidado—. Lo escribió un alumno brillante. Entregó primero. Salió **silbando**.

#### Gheco sugiere
La ruta tiene **cuatro** errores, y ninguno es de escritura. Recorrela con la lista de la teoría: datos, `await`, códigos.

1. La consulta **pega** los datos en el texto. Con un modelo como `O'Higgins` se rompe, y con uno peor, se inyecta. Van `?` y la lista aparte, con `execute`.
2. No espera a que se guarde.
3. Para saber el `id` nuevo hace falta lo que devuelve la consulta: `const [resultado] = …` y `resultado.insertId`.
4. Al crear, el código no es 200.

#### Desafío
Corregí los cuatro.

#### Pasos
1. Tocá **Ejecutar** y mirá qué contesta.
2. Cambiá el renglón de `db.query` por `const [resultado] = await db.execute('INSERT INTO faroles (modelo, calle) VALUES (?, ?)', [modelo, calle]);`.
3. Cambiá la respuesta por `res.status(201).json({ id: resultado.insertId, modelo, calle });`.
4. Tocá **Ejecutar**.

#### Archivos
db.js
```javascript
import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_DATABASE,
});
```

.env
```
DB_HOST=localhost
DB_USER=central
DB_PASS=central123
DB_DATABASE=central
```

base.sql
```sql
CREATE DATABASE IF NOT EXISTS central;
USE central;

CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL UNIQUE,
  calle VARCHAR(30) NOT NULL,
  potencia INT NOT NULL DEFAULT 0
);

INSERT INTO faroles (modelo, calle, potencia) VALUES
  ('Gota', 'norte', 40), ('Cometa', 'sur', 60), ('Brasa', 'norte', 0),
  ('Luna', 'este', 80), ('Grillo', 'sur', 25);
```

#### Pedidos
```http
### Con una comilla en el medio
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "O'Higgins", "calle": "norte" }

### ¿Quedó guardado?
GET http://localhost:3000/faroles/ultimo
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/faroles', async (req, res) => {
  const { modelo, calle } = req.body;
  db.query(`INSERT INTO faroles (modelo, calle) VALUES ('${modelo}', '${calle}')`).catch(() => {});
  res.status(200).json({ modelo, calle });
});

app.get('/faroles/ultimo', async (req, res) => {
  const [filas] = await db.query('SELECT modelo, calle FROM faroles ORDER BY id DESC LIMIT 1');
  res.json(filas[0]);
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 6, "modelo": "O'Higgins", "calle": "norte" }

→ GET /faroles/ultimo
← 200 OK
{ "modelo": "O'Higgins", "calle": "norte" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/faroles', async (req, res) => {
  const { modelo, calle } = req.body;
  const [resultado] = await db.execute('INSERT INTO faroles (modelo, calle) VALUES (?, ?)', [modelo, calle]);
  res.status(201).json({ id: resultado.insertId, modelo, calle });
});

app.get('/faroles/ultimo', async (req, res) => {
  const [filas] = await db.query('SELECT modelo, calle FROM faroles ORDER BY id DESC LIMIT 1');
  res.json(filas[0]);
});

app.listen(3000);
```

#### Al superarla
—¿Y se sacó? —pregunta Nima. —Un **cuatro** —dice la Esfinge—. Contestaba «todo bien» y no guardaba nada. Hay gente así.

#### Imagen
- Un pergamino con cuatro marcas luminosas en distintos renglones.
- La Esfinge, por primera vez, sonríe; Nima sostiene el lápiz en alto, victoriosa.

## S01-N03 · La sala de los sellos: claves, pases y roles

```meta
tipo: tema
padre: S01-N02
precio: 3
moneda: curso
criatura: goblin
usa: node.bcrypt, node.jwt, web.seguridad
```

### Crónica

La tercera mesa está vacía. La Esfinge se sienta, con mucho ruido de piedra.

—La más corta —dice— y la que más gente pierde. Son diez palabras y se parecen **todas**. *Hashear, encriptar, codificar. Autenticar, autorizar. Firmar, cifrar.* El que las confunde no es que no sepa: es que nunca las dijo en voz alta.

Detrás de Nima, dos porteros de bronce se aclaran la garganta.

—Ustedes **no soplan** —dice la Esfinge.

### Objetivos

- Usar bien las diez palabras que se confunden.
- Elegir el código justo para cada problema.
- Escribir los guardias en orden, de memoria.

### Antes de empezar

- La rama R05.

### Explicación

#### Las palabras que se parecen
| Se dice | Cuando |
|---|---|
| **codificar** | se puede volver, sin clave (Base64) |
| **encriptar** | se puede volver, **con** la clave |
| **hashear** | no se puede volver |
| **firmar** | se demuestra quién lo hizo y que no cambió. **No esconde** |
| **autenticar** | ¿quién sos? → 401 |
| **autorizar** | ¿y podés? → 403 |

Un truco: una clave se **hashea**, un JWT se **firma**, y HTTPS **encripta**. Cada cosa con su verbo.

#### El recorrido de un JWT, en seis pasos
1. Usuario y clave a `POST /auth/login`.
2. El servidor busca al usuario y compara con `bcrypt.compare`.
3. Firma un pase con los datos mínimos, el secreto y el vencimiento.
4. El cliente lo manda en `Authorization: Bearer …`, en cada pedido.
5. El servidor verifica la firma y el vencimiento, y deja los datos en `req.user`.
6. Cuando vence, 401, y a entrar de nuevo.

#### ¿Qué código va?
Hacé las preguntas en este orden y quedate con la primera que falla:

| Pregunta | Si falla |
|---|---|
| ¿Sé quién es? | 401 |
| ¿Puede hacer esto? | 403 |
| ¿Está bien escrito? | 400 |
| ¿Existe? | 404 |
| ¿Choca con algo? | 409 |
| ¿Se rompió algo nuestro? | 500 |

### Errores habituales

**Goblin: «la contraseña se guarda encriptada».** Se guarda **hasheada**. Es la pregunta que más puntos cuesta.

**Ogro: 401 y 403 al revés.** Si entrando de nuevo se arregla, es 401.

### Prueba del sello

1. Explicá las tres: codificar, encriptar y hashear.
2. Contá los seis pasos, en voz alta, a alguien que no programe.
3. ¿Qué garantiza la firma de un JWT? ¿Y qué no?

### Referencias

- [El repaso de JWT](https://jwt.io/introduction) · en inglés
- [Autenticación y autorización](https://developer.mozilla.org/es/docs/Web/HTTP/Authentication) · MDN, en castellano

### Micro-misión S01-N03-P1 · Las palabras parecidas

```meta
lugar: La mesa de los sellos
personajes: Nima, La Esfinge, Quién
criatura: goblin
carta: Claves, verdadero o falso | hashear no es encriptar · la sal va a la vista · +2 de costo, ×4 de trabajo
recompensa: xp 10, oro 10
recompensa: xp 15, monedas 3
```

#### Escena
—**Hashear** —dice la Esfinge, muy despacio— y **encriptar**. —Suenan distinto —dice Nima. —En voz alta, sí. A las ocho de la mañana, en una hoja, no.

#### Gheco sugiere
Ocho frases sobre claves y pases: `true` o `false`.

Si aparece «encripta» cerca de «contraseña», frená. Si aparece «desencripta», frená **dos veces**.

#### Desafío
Contestá las ocho.

#### Pasos
1. Cambiá cada `null`.
2. Tocá **Ejecutar** y leé los porqués.

#### Archivos
corregir.js
```javascript
const claves = [
  [false, 'lo encriptado se recupera con la clave; de un hash no se vuelve'],
  [false, 'viaja adentro del hash, a la vista: hace falta para comparar'],
  [true, 'son 2 a la n vueltas: 2^12 / 2^10 = 4'],
  [true, 'también le dicen efecto avalancha'],
  [false, 'justo por eso NO sirve: se prueban millones por segundo'],
  [false, 'pica la que escribiste con la misma sal, y compara los dos hashes'],
  [true, 'sin estado: el pase trae todo en cada pedido'],
  [false, 'a la API se le puede hablar sin la página: la protege su 403'],
];

export function corregir(respuestas) {
  let bien = 0;
  claves.forEach(([clave, porque], i) => {
    const ok = respuestas[i] === clave;
    if (ok) bien += 1;
    console.log(`${i + 1}. ${ok ? '✓' : `✗ Pensalo: ${porque}`}`);
  });
  console.log(`${bien} de ${claves.length}`);
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. Hashear y encriptar son lo mismo.
  null,
  // 2. La sal de bcrypt se tiene que guardar en
  //    secreto, en otro lado.
  null,
  // 3. Subir el costo de 10 a 12 multiplica el trabajo
  //    por 4.
  null,
  // 4. Que cambie todo el hash al cambiar una letra se
  //    llama sensibilidad.
  null,
  // 5. SHA-256 es ideal para guardar claves porque es
  //    muy rápido.
  null,
  // 6. Para entrar, el servidor desencripta la clave
  //    guardada y la compara.
  null,
  // 7. JWT encaja con REST porque el servidor no guarda
  //    la sesión.
  null,
  // 8. Esconder el botón Borrar en la página alcanza
  //    para proteger los datos.
  null,
]);
```

#### Salida esperada
```
1. ✓
2. ✓
3. ✓
4. ✓
5. ✓
6. ✓
7. ✓
8. ✓
8 de 8
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. Hashear y encriptar son lo mismo.
  false,
  // 2. La sal de bcrypt se tiene que guardar en
  //    secreto, en otro lado.
  false,
  // 3. Subir el costo de 10 a 12 multiplica el trabajo
  //    por 4.
  true,
  // 4. Que cambie todo el hash al cambiar una letra se
  //    llama sensibilidad.
  true,
  // 5. SHA-256 es ideal para guardar claves porque es
  //    muy rápido.
  false,
  // 6. Para entrar, el servidor desencripta la clave
  //    guardada y la compara.
  false,
  // 7. JWT encaja con REST porque el servidor no guarda
  //    la sesión.
  true,
  // 8. Esconder el botón Borrar en la página alcanza
  //    para proteger los datos.
  false,
]);
```

#### Al superarla
Quién, el portero, asiente con cada respuesta, sin querer. —**Eso es soplar** —dice la Esfinge. —**¿Quién?** —pregunta él, ofendido.

#### Imagen
- La Esfinge escribe dos palabras casi iguales en una pizarra de piedra.
- Quién mira al techo, haciéndose el distraído; Nima aguanta la risa.

### Micro-misión S01-N03-P2 · El pase, por dentro

```meta
lugar: La mesa de los sellos
personajes: Nima, La Esfinge, Evaristo
criatura: goblin
carta: JWT, opciones | header.payload.firma · exp en segundos · Authorization: Bearer … · no se puede anular
recompensa: xp 15, monedas 3
recompensa: xp 15, monedas 3
```

#### Escena
Evaristo pidió permiso para mirar desde la puerta. —Copié **cientos** —dice, colorado—. Y recién ahora entiendo por qué no andaban.

#### Gheco sugiere
Seis con opciones, sobre JWT. La letra, entre comillas.

Para la última, acordate: el pase es un papel firmado que la persona **tiene en la mano**. Nadie se lo puede cambiar a la distancia.

#### Desafío
Elegí la letra en cada una.

#### Pasos
1. Cambiá cada `null` por la letra, entre comillas.
2. Tocá **Ejecutar**.

#### Archivos
corregir.js
```javascript
const claves = [
  ['b', 'encabezado, datos y firma'],
  ['c', 'la firma: una cuenta con las otras dos y el secreto'],
  ['b', 'segundos desde 1970. Date.now() da milisegundos'],
  ['c', 'Bearer es «portador»: con un espacio y el pase'],
  ['b', 'sin estado: en cada pedido se revisa el pase'],
  ['b', 'un JWT no se puede cambiar ni anular: por eso dura poco'],
];

export function corregir(respuestas) {
  let bien = 0;
  claves.forEach(([clave, porque], i) => {
    const ok = respuestas[i] === clave;
    if (ok) bien += 1;
    console.log(`${i + 1}. ${ok ? '✓' : `✗ Pensalo: ${porque}`}`);
  });
  console.log(`${bien} de ${claves.length}`);
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. ¿En qué orden van las partes de un JWT?
  //    a) payload.header.firma
  //    b) header.payload.firma
  //    c) firma.header.payload
  //    d) header.firma.payload
  null,
  // 2. ¿Qué parte se calcula con el secreto?
  //    a) El header
  //    b) El payload
  //    c) La firma
  //    d) Las tres
  null,
  // 3. El claim exp está en…
  //    a) milisegundos
  //    b) segundos
  //    c) minutos
  //    d) una fecha con texto
  null,
  // 4. ¿En qué cabecera viaja el pase?
  //    a) Cookie: token …
  //    b) Content-Type: jwt
  //    c) Authorization: Bearer …
  //    d) X-Password: …
  null,
  // 5. En passport, session: false quiere decir que…
  //    a) no hay login
  //    b) no se guarda nada en el servidor
  //    c) el pase no vence
  //    d) solo entran administradores
  null,
  // 6. A Lucio le sacaron el rol de administrador hace
  //    un minuto. Su pase viejo…
  //    a) deja de andar enseguida
  //    b) sigue diciendo que es administrador hasta que
  //       vence
  //    c) se actualiza solo
  //    d) da 403
  null,
]);
```

#### Salida esperada
```
1. ✓
2. ✓
3. ✓
4. ✓
5. ✓
6. ✓
6 de 6
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. ¿En qué orden van las partes de un JWT?
  //    a) payload.header.firma
  //    b) header.payload.firma
  //    c) firma.header.payload
  //    d) header.firma.payload
  'b',
  // 2. ¿Qué parte se calcula con el secreto?
  //    a) El header
  //    b) El payload
  //    c) La firma
  //    d) Las tres
  'c',
  // 3. El claim exp está en…
  //    a) milisegundos
  //    b) segundos
  //    c) minutos
  //    d) una fecha con texto
  'b',
  // 4. ¿En qué cabecera viaja el pase?
  //    a) Cookie: token …
  //    b) Content-Type: jwt
  //    c) Authorization: Bearer …
  //    d) X-Password: …
  'c',
  // 5. En passport, session: false quiere decir que…
  //    a) no hay login
  //    b) no se guarda nada en el servidor
  //    c) el pase no vence
  //    d) solo entran administradores
  'b',
  // 6. A Lucio le sacaron el rol de administrador hace
  //    un minuto. Su pase viejo…
  //    a) deja de andar enseguida
  //    b) sigue diciendo que es administrador hasta que
  //       vence
  //    c) se actualiza solo
  //    d) da 403
  'b',
]);
```

#### Al superarla
—¿Puedo? —pregunta Evaristo, y hace el examen también. Sale perfecto. La Esfinge lo mira un rato largo—. ¿De quién **copió**? —De nadie —dice Evaristo, y se le quiebra la voz—. Es la primera vez.

#### Imagen
- Evaristo levanta una hoja escrita en tinta verde, emocionado.
- La Esfinge le pone un sello; Nima aplaude.

### Micro-misión S01-N03-P3 · El número justo

```meta
lugar: La mesa de los sellos
personajes: Nima, La Esfinge, Podés
criatura: ogro
carta: ¿Qué código? | quién 401 · podés 403 · bien escrito 400 · existe 404 · choca 409 · nuestro 500
recompensa: xp 15, monedas 3
recompensa: xp 15, monedas 4
```

#### Escena
—Nueve historias, casi todas desgracias —anuncia la Esfinge, repartiendo tarjetas—. A cada una, **su número**. La que sobra es la tuya.

#### Gheco sugiere
Para cada situación, escribí el código que contesta la API, sin comillas. Pueden repetirse.

Usá la tabla de la teoría como un embudo: empezá por «¿sé quién es?» y quedate con **la primera** pregunta que falla. No importa si también fallaría otra más abajo.

#### Desafío
Poné el número de cada situación.

#### Pasos
1. Cambiá cada `0`.
2. Tocá **Ejecutar**.

#### Archivos
corregir.js
```javascript
const claves = [
  [401, 'no sé quién es: ni siquiera trajo el pase'],
  [401, 'el pase ya no sirve: entrando de nuevo se arregla'],
  [403, 'sé quién es, y no le toca'],
  [400, 'el dato está mal escrito'],
  [404, 'está bien escrito, pero no existe'],
  [409, 'choca con uno que ya está'],
  [201, 'salió bien, y se creó algo'],
  [401, 'el login con la clave mala: no sé quién sos. Y el mismo mensaje de siempre'],
  [500, 'se rompió algo NUESTRO: quien pide no hizo nada mal'],
];

export function corregir(respuestas) {
  claves.forEach(([clave, porque], i) => {
    console.log(`${i + 1}. ${respuestas[i] === clave ? `✓ ${clave}` : `✗ Pensalo: ${porque}`}`);
  });
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. Pide su perfil sin mandar ningún pase.
  0,
  // 2. Manda un pase que venció ayer.
  0,
  // 3. Un alumno, con su pase bueno, quiere borrar un
  //    curso.
  0,
  // 4. Un administrador crea un curso con el nombre
  //    vacío.
  0,
  // 5. Pide el curso 9999, que no está.
  0,
  // 6. Se registra con un usuario que ya existe.
  0,
  // 7. Se registra bien.
  0,
  // 8. Quiere entrar, con la clave equivocada.
  0,
  // 9. La base de datos está apagada.
  0,
]);
```

#### Salida esperada
```
1. ✓ 401
2. ✓ 401
3. ✓ 403
4. ✓ 400
5. ✓ 404
6. ✓ 409
7. ✓ 201
8. ✓ 401
9. ✓ 500
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. Pide su perfil sin mandar ningún pase.
  401,
  // 2. Manda un pase que venció ayer.
  401,
  // 3. Un alumno, con su pase bueno, quiere borrar un
  //    curso.
  403,
  // 4. Un administrador crea un curso con el nombre
  //    vacío.
  400,
  // 5. Pide el curso 9999, que no está.
  404,
  // 6. Se registra con un usuario que ya existe.
  409,
  // 7. Se registra bien.
  201,
  // 8. Quiere entrar, con la clave equivocada.
  401,
  // 9. La base de datos está apagada.
  500,
]);
```

#### Al superarla
—¿Y la que sobra? —pregunta Nima. La Esfinge le alcanza la última tarjeta. Dice **200**. —Esa no es una desgracia —explica—. Pero quería que te la llevaras.

#### Imagen
- Nueve tarjetas numeradas sobre la mesa, cada una con una lucecita de otro color.
- La Esfinge le alcanza a Nima una décima, verde, con una pata de piedra.

## S01-N04 · El simulacro

```meta
tipo: jefe
padre: S01-N03
precio: 3
moneda: curso
criatura: dragon
insignia: La Palabra Cambiada
insignia_descripcion: La Esfinge te dio vuelta todas las frases que tenía, y encontraste la palabra cambiada en cada una.
usa: node.jwt, node.middleware, sql.inyeccion, web.api-rest
```

### Crónica

La Esfinge apaga las lámparas, una por una, hasta dejar una sola.

—Todo mezclado —dice—. Sin sala, sin mesa y sin saber de qué tema es cada cosa. Como allá.

Nima se suena los dedos. Afuera de la biblioteca, en el pasillo, se oye a Rulo susurrar: «¿ya empezó?». Y a alguien de bronce contestar: «**¿quién?**».

—Tenés el tiempo que quieras —dice la Esfinge, y se acomoda a dormir—. Lo importante no es terminar primero. Ya te conté del que salió **silbando**.

### Objetivos

- Contestar con todo mezclado, como en un parcial.
- Corregir una ruta protegida con varios errores.
- Escribir una **de memoria**.

### Antes de empezar

- Los tres nodos anteriores de la Senda.

### Explicación

#### La noche anterior
- [ ] Las seis restricciones y los beneficios, de memoria.
- [ ] La tabla de verbo, ruta y código, sin mirar.
- [ ] Un `POST` protegido completo, **escrito en papel**, con sus guardias en orden.
- [ ] Las tres partes de un JWT, y codificar, encriptar y hashear con un ejemplo cada una.
- [ ] 401 y 403, con un ejemplo propio de cada uno.

#### Durante
1. Leé **todo** una vez antes de escribir nada.
2. Hacé primero las que sabés.
3. En las de verdadero o falso, segunda lectura obligatoria: buscando la palabra cambiada.
4. En las de código, cuando termines, recorrelo con el dedo como si fueras la máquina.

Y dormí. Con sueño, *autorización* y *autenticación* son **la misma** palabra.

### Micro-misión S01-N04-P1 · Diez, mezcladas

```meta
lugar: La última lámpara
personajes: Nima, La Esfinge
criatura: dragon
carta: Todo mezclado | leé dos veces · la segunda, buscando la palabra cambiada
recompensa: xp 15, monedas 3
recompensa: xp 15, monedas 3
```

#### Escena
Una hoja. Diez frases. Una lámpara. La Esfinge ronca, con un ruido de piedras que ruedan. Está despierta: tiene un ojo abierto.

#### Gheco sugiere
Diez frases de todos los temas. Tratá de hacerlas **de una vez**, como en el examen: contestá las diez y recién después ejecutá.

Contá cuántas te dieron bien la primera vez. Con siete ya aprobás. Con diez, dormí tranquila o tranquilo.

#### Desafío
Contestá las diez.

#### Pasos
1. Cambiá los diez `null` por `true` o `false`.
2. Tocá **Ejecutar** una sola vez, y anotá cuántas.
3. Corregí las que falten, leyendo el porqué.

#### Archivos
corregir.js
```javascript
const claves = [
  [false, 'es un estilo de arquitectura; el protocolo es HTTP'],
  [true, 'es la restricción que hace que todas las APIs REST se parezcan'],
  [false, 'entero es PUT; PATCH cambia una parte'],
  [false, 'el orden ES todo: cada uno corre cuando le toca'],
  [true, 'es seguro: solo lee'],
  [false, 'frenan la inyección, pero un precio de -5 entra igual'],
  [false, 'la sal cambia cada vez'],
  [true, 'está codificado, no encriptado'],
  [false, 'eso es la autorización; la autenticación dice quién es'],
  [true, 'curl o un .http lo ignoran'],
];

export function corregir(respuestas) {
  let bien = 0;
  claves.forEach(([clave, porque], i) => {
    const ok = respuestas[i] === clave;
    if (ok) bien += 1;
    console.log(`${i + 1}. ${ok ? '✓' : `✗ Pensalo: ${porque}`}`);
  });
  console.log(`${bien} de ${claves.length}`);
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. REST es un protocolo de comunicación.
  null,
  // 2. «Interfaz uniforme»: los recursos se identifican
  //    y se usan de la misma manera.
  null,
  // 3. PATCH reemplaza el recurso entero.
  null,
  // 4. El orden en que se registran los middlewares no
  //    importa.
  null,
  // 5. Un GET no tiene que modificar datos.
  null,
  // 6. Con consultas preparadas ya no hace falta
  //    validar.
  null,
  // 7. bcrypt da siempre el mismo hash para la misma
  //    clave.
  null,
  // 8. El payload de un JWT lo puede leer cualquiera.
  null,
  // 9. La autenticación decide qué puede hacer cada
  //    usuario.
  null,
  // 10. CORS lo hace cumplir el navegador.
  null,
]);
```

#### Salida esperada
```
1. ✓
2. ✓
3. ✓
4. ✓
5. ✓
6. ✓
7. ✓
8. ✓
9. ✓
10. ✓
10 de 10
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  // 1. REST es un protocolo de comunicación.
  false,
  // 2. «Interfaz uniforme»: los recursos se identifican
  //    y se usan de la misma manera.
  true,
  // 3. PATCH reemplaza el recurso entero.
  false,
  // 4. El orden en que se registran los middlewares no
  //    importa.
  false,
  // 5. Un GET no tiene que modificar datos.
  true,
  // 6. Con consultas preparadas ya no hace falta
  //    validar.
  false,
  // 7. bcrypt da siempre el mismo hash para la misma
  //    clave.
  false,
  // 8. El payload de un JWT lo puede leer cualquiera.
  true,
  // 9. La autenticación decide qué puede hacer cada
  //    usuario.
  false,
  // 10. CORS lo hace cumplir el navegador.
  true,
]);
```

#### Al superarla
La Esfinge cierra el ojo. Ahora sí duerme. Sobre la pila de hojas queda una nota: *la tercera casi me sale.*

#### Imagen
- Una sola lámpara verde ilumina una hoja con diez renglones en una biblioteca a oscuras.
- La Esfinge duerme con un ojo abierto; Nima escribe.

### Micro-misión S01-N04-P2 · La ruta enferma

```meta
lugar: La última lámpara
personajes: Nima, Nicanora, Quién, Podés
criatura: dragon
carta: Encontrá los errores | conPase antes que soloAdmin · revisar después de las reglas · await · 201
recompensa: xp 15, monedas 3
recompensa: xp 15, monedas 3
```

#### Escena
El segundo punto es una ruta entera. Se ve bien. Se ve **muy** bien. Nicanora, que se coló a mirar, acerca el hocico a la hoja y estornuda cuatro veces.

#### Gheco sugiere
Cuatro estornudos, cuatro errores. Es el ejercicio más común de un parcial: una ruta de administrador «que anda».

Recorré primero el renglón de los guardias: ¿están todos?, ¿en orden?, ¿quién lee lo que anotan las reglas? Después la función: ¿qué tarda y no se espera?, ¿qué código va al crear?

Al ejecutar vas a ver síntomas. Un 500 para quien no trae pase no es un buen síntoma.

#### Desafío
Corregí los cuatro.

#### Pasos
1. Tocá **Ejecutar**: ningún número es el que tiene que ser.
2. Dejá los guardias así: `conPase, soloAdmin, regla, revisar,`.
3. En la función, `await` antes de `guardar(…)`, y `201` en lugar de `200`.
4. Tocá **Ejecutar**: 401, 403, 400 y 201.

#### Archivos
datos.js
```javascript
import { setTimeout as esperar } from 'node:timers/promises';

let ultimo = 0;
export async function guardar(farol) {
  await esperar(50); // guardar tarda
  ultimo += 1;
  return { id: ultimo, ...farol };
}
```

guardias.js
```javascript
import jwt from 'jsonwebtoken';

// La primera puerta: ¿quién sos? Si no se sabe, 401
export function conPase(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) return res.status(401).json({ error: 'Falta el pase' });
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'El pase no sirve' });
  }
}

// La segunda: ¿y podés? Si no, 403
export function soloAdmin(req, res, next) {
  if (!req.usuario.esAdmin) return res.status(403).json({ error: 'Solo para administradores' });
  next();
}
```

revisar.js
```javascript
import { validationResult } from 'express-validator';

// Si alguna regla anotó un error, corta con 400 y los cuenta todos juntos
export function revisar(req, res, next) {
  const errores = validationResult(req);
  if (errores.isEmpty()) return next();
  res.status(400).json({ errores: errores.array().map((e) => ({ campo: e.path, mensaje: e.msg })) });
}
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Pedidos
```http
@telma=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVzQWRtaW4iOnRydWV9.2pKB0vsou4Op_MI3cveS5B_M3E_4Vh4aSzsDwbL9E4w
@lucio=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMsImVzQWRtaW4iOmZhbHNlfQ._QShsgEKiWDDacDOR5BX8AvrHAozErd5goxExf0OwhU

### Sin pase
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "norte" }

### Lucio
POST http://localhost:3000/faroles
Authorization: Bearer {{lucio}}
Content-Type: application/json

{ "calle": "norte" }

### Telma, sin calle
POST http://localhost:3000/faroles
Authorization: Bearer {{telma}}
Content-Type: application/json

{ "calle": "" }

### Telma
POST http://localhost:3000/faroles
Authorization: Bearer {{telma}}
Content-Type: application/json

{ "calle": "norte" }
```

#### Código inicial
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { guardar } from './datos.js';
import { conPase, soloAdmin } from './guardias.js';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const regla = body('calle').trim().notEmpty().withMessage('Falta la calle');

app.post('/faroles', soloAdmin, conPase, regla, async (req, res) => {
  const farol = guardar(matchedData(req));
  res.status(200).json(farol);
});

app.use((err, req, res, next) => res.status(500).json({ error: 'Error en el servidor' }));

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 401 Unauthorized
{ "error": "Falta el pase" }

→ POST /faroles
← 403 Forbidden
{ "error": "Solo para administradores" }

→ POST /faroles
← 400 Bad Request
{ "errores": [{ "campo": "calle", "mensaje": "Falta la calle" }] }

→ POST /faroles
← 201 Created
{ "id": 1, "calle": "norte" }
```

#### Solución
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { guardar } from './datos.js';
import { conPase, soloAdmin } from './guardias.js';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const regla = body('calle').trim().notEmpty().withMessage('Falta la calle');

app.post('/faroles', conPase, soloAdmin, regla, revisar, async (req, res) => {
  const farol = await guardar(matchedData(req));
  res.status(201).json(farol);
});

app.use((err, req, res, next) => res.status(500).json({ error: 'Error en el servidor' }));

app.listen(3000);
```

#### Al superarla
Nicanora vuelve a oler. Nada. Ni un cosquilleo. —Sana —diagnostica, y se guarda el pañuelo.

#### Imagen
- Nicanora, con un pañuelo enorme, estornuda sobre un pergamino del que saltan cuatro chispas.
- Los dos porteros, al fondo, se cambian de lugar entre sí, apurados.

### Micro-misión S01-N04-P3 · La hoja en blanco

```meta
lugar: La última lámpara
personajes: Nima, La Esfinge, Telma
criatura: dragon
carta: De memoria | buscar → compare → 401 → sign → { token }
recompensa: xp 30, oro 20
recompensa: xp 15, monedas 4
item: Reloj de Arena de la Esfinge
```

#### Escena
La última hoja está en blanco. Nima la da vuelta. Blanca también. —¿Y la pregunta? —La Esfinge, sin abrir los ojos: —**El login**. Entero.

#### Gheco sugiere
Esta vez no hay un renglón para cambiar: escribís la función completa. Son los pasos que contaste en voz alta en la sala anterior:

1. **buscar** al usuario en la lista, con `find`;
2. **comparar** la clave, con `await` y solo si el usuario existe;
3. si no coincide, **401**, con el mensaje de siempre: `Usuario o contraseña incorrectos`;
4. **firmar** el pase, con `userId` y `esAdmin`, y `{ expiresIn: '30m' }`;
5. **contestar** `{ token }`.

Intentalo sin mirar. Si te trabás, está en R05-N04. Mirá **un** renglón, cerralo y seguí.

#### Desafío
Escribí el login.

#### Pasos
1. Borrá el comentario y el renglón del error 500 (`La hoja sigue en blanco`). Ahí escribí: `const usuario = usuarios.find((u) => u.username === username);`.
2. Abajo: `const coincide = usuario && await bcrypt.compare(password, usuario.password);`.
3. `if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });`.
4. `const token = jwt.sign({ userId: usuario.id, esAdmin: usuario.esAdmin }, process.env.JWT_SECRET, { expiresIn: '30m' });`.
5. `res.json({ token });`. Tocá **Ejecutar**.

#### Archivos
guardias.js
```javascript
import jwt from 'jsonwebtoken';

// La primera puerta: ¿quién sos? Si no se sabe, 401
export function conPase(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) return res.status(401).json({ error: 'Falta el pase' });
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'El pase no sirve' });
  }
}

// La segunda: ¿y podés? Si no, 403
export function soloAdmin(req, res, next) {
  if (!req.usuario.esAdmin) return res.status(403).json({ error: 'Solo para administradores' });
  next();
}
```

usuarios.js
```javascript
// Cada clave, ya picada con bcrypt. (En tu API, esto sale de la base.)
export const usuarios = [
  { id: 1, username: 'telma', password: '$2b$08$gFWzvK7h7Z6HTZDiT1ZKT.TPacFG2MdyZ5a9MeWLoSOpU0xvyE1Cq', esAdmin: true },
  { id: 2, username: 'nima', password: '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK', esAdmin: false },
  { id: 3, username: 'lucio', password: '$2b$08$73iHww6LffrDkmbDQ7ZxKeag7c1an5AoCqYRCgfjjrGAptu.Gt3r2', esAdmin: false },
];
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Pedidos
```http
### Con la clave mala
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "nima", "password": "no me acuerdo" }

### Alguien que no existe
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "nadie", "password": "flecha2026" }

### Nima
# @name login
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "nima", "password": "flecha2026" }

### ¿Anda el pase?
GET http://localhost:3000/perfil
Authorization: Bearer {{login.response.body.token}}
```

#### Código inicial
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { conPase } from './guardias.js';
import { usuarios } from './usuarios.js';

const app = express();
app.use(express.json());

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  // 1. buscar  2. comparar  3. 401 si no coincide  4.
  //    firmar  5. contestar
  res.status(500).json({ error: 'La hoja sigue en blanco' });
});

app.get('/perfil', conPase, (req, res) => res.json({ soy: req.usuario.userId }));

app.listen(3000);
```

#### Salida esperada
```
→ POST /auth/login
← 401 Unauthorized
{ "error": "Usuario o contraseña incorrectos" }

→ POST /auth/login
← 401 Unauthorized
{ "error": "Usuario o contraseña incorrectos" }

→ POST /auth/login
← 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlLCJpYXQiOjE3NzI0OTYwMDAsImV4cCI6MTc3MjQ5NzgwMH0.4g0Xzd1e5wv4QzvWO5lvVpknFVSd4Af4XgdJHbR9Wp4"
}

→ GET /perfil
← 200 OK
{ "soy": 2 }
```

#### Solución
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { conPase } from './guardias.js';
import { usuarios } from './usuarios.js';

const app = express();
app.use(express.json());

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const usuario = usuarios.find((u) => u.username === username);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  const token = jwt.sign({ userId: usuario.id, esAdmin: usuario.esAdmin }, process.env.JWT_SECRET, { expiresIn: '30m' });
  res.json({ token });
});

app.get('/perfil', conPase, (req, res) => res.json({ soy: req.usuario.userId }));

app.listen(3000);
```

#### Al superarla
La Esfinge lee la hoja entera. Da vuelta la hoja. La vuelve a dar vuelta. Busca la palabra cambiada.

**No hay.**

—Bueno —dice, y se corre. Debajo de ella, donde estuvo acostada mil años, hay una puerta—. Por acá se sale.

Del otro lado está Telma, con dos mates y cara de no haber estado esperando ahí desde hace tres horas. —¿Y? —pregunta, mirando para otro lado.

Nima le muestra la hoja. Telma la lee, la dobla en cuatro y se la guarda en el chaleco. No se la va a devolver nunca.

#### Imagen
- Nima sale por una puerta de luz con una hoja escrita en alto, despeinada y feliz.
- Telma la espera con dos mates y los ojos húmedos; detrás, la Esfinge se vuelve a acomodar sobre sus hojas.
