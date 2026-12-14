# CURSO

```meta
slug: php
titulo: PHP: El Puerto de los Mensajeros
lenguaje: php
nivel: desde_cero
descripcion_corta: PHP desde cero: páginas web, formularios, sesiones y sistemas con MySQL y MariaDB.
precio_raiz: 10
dias_abono: 30
destacado: si
proximamente: no
publicado: si
micromisiones_completan: si
```

### Descripción

Aprendé **PHP desde cero**. No hace falta saber programar: cada tema se explica antes de usarse. El curso llega hasta sistemas web completos, con formularios, usuarios, base de datos **MySQL/MariaDB**, una API en JSON y pruebas automáticas, listos para subir a un hosting.

PHP es la lengua de los servidores: responde los pedidos que llegan desde el navegador. Con PHP funcionan WordPress, Wikipedia, buena parte de las tiendas online y la mayoría de los sistemas de gestión de los hostings compartidos. En el Puerto **cada pedido recibe su respuesta**: llega un mensaje, se lo lee con cuidado, se busca lo que pide y se lo despacha.

Cada tema es un **nodo** del árbol. En cada uno leés la explicación, corrés el ejemplo y resolvés las **micro-misiones**, que se comprueban solas (PHP corre acá mismo, en tu navegador): las que vienen de una misión te dan sellos para abrir el siguiente. Los temas de la web y de la base de datos tienen además **proyectos** que corrige el profe. Cada rama termina con un **jefe**, que junta todo lo que aprendiste.

Al final del camino principal llegás a la **Encrucijada de los Sellos**, de donde salen tres Sendas optativas: un **RPG por turnos**, lo esencial del framework **Laravel** y una **aplicación web con JavaScript** que habla con tu API. Y apenas terminás la primera rama se abre otra Senda optativa, la del **Escaparate**: HTML y CSS para armar páginas que se vean bien en cualquier pantalla.

> Qué hace falta: una compu con **PHP 8.2 o más nuevo** y, desde la cuarta rama, **MariaDB o MySQL**. En Windows lo más simple es instalar **XAMPP** (trae PHP, MariaDB y phpMyAdmin juntos); en Linux, `sudo apt install php-cli php-mysql php-mbstring mariadb-server`. Los programas se prueban en tu compu y se entregan pegando el código o subiendo un archivo.

### Temario

- Variables, tipos, textos, entrada por teclado, decisiones, bucles, arrays y funciones
- Clases y objetos: encapsulamiento, herencia, interfaces, traits, enums y excepciones
- Namespaces, autoload y Composer
- La web: HTTP, formularios, validación, seguridad (XSS y CSRF), sesiones, login y subida de archivos
- MySQL y MariaDB: tablas, consultas, relaciones y `JOIN`
- PDO: consultas preparadas, un ABM web completo, transacciones y paginación
- MVC sin framework, una API REST en JSON, pruebas con PHPUnit y subir a un hosting
- Sendas optativas: HTML y CSS, un RPG por turnos, Laravel y JavaScript con `fetch`

# DICCIONARIO

| clave | singular | plural | género | descripción | historia | ámbito |
|---|---|---|---|---|---|---|
| coin.course | sello | sellos | m | La moneda del Puerto: el sello de lacre que cierra cada mensaje despachado. Se gana superando las micro-misiones que vienen de una misión (y aprobando los proyectos y las misiones de las Sendas) y abre los nodos del curso. | | curso |
| mentor.name | Elefa | | f | La Capitana del Puerto: una elefanta que despacha los mensajes de todo el mundo y nunca olvida un pedido. | Elefa llegó al Puerto de los Mensajeros cuando era una oficina con un solo mostrador y una bolsa de cartas sin abrir. Hoy dirige muelles, correos y bodegas, y desde su torre ve llegar cada barco. Tiene una memoria de elefanta —nunca se olvida de un pedido— y una sola regla: **ningún mensaje se queda sin respuesta, y ninguna respuesta sale sin revisar**. Desconfía de todo lo que llega de afuera, hasta que lo comprueba. | curso |
| world.region | Puerto de los Mensajeros | | m | La región del mundo cuya lengua arcana es PHP. | | curso |
| story.course_intro | Bienvenida al Puerto | | f | | Nilo era mensajero en un pueblo de la costa: charlatán, rápido y distraído, corría sin anotar nada y se olvidaba de todo entre un pedido y el siguiente. Una noche de tormenta persiguió una carta que se le voló hasta un faro abandonado, subió la escalera y apareció en lo alto del **Faro del Portal Oculto**, frente al **Puerto de los Mensajeros**, en {mundo}: barcos, gaviotas y una torre donde no para de sonar una campana.<br><br>Soy {mentor}, la Capitana del Puerto. Acá hablamos **PHP**: la lengua de los servidores, los que reciben un pedido y despachan una respuesta. Nilo va a empezar en el Muelle, escribiendo sus primeras cartas, y va a terminar dirigiendo su propia oficina, con su bodega llena de registros. Cada tema que domine le abre un muelle nuevo; las micro-misiones más difíciles le dan sellos para abrir el siguiente. | curso |
| story.branch_completed | ¡Muelle despachado! | | m | | {mentor} hace sonar la campana de la torre tres veces, la señal de que un muelle entero funciona solo. —Esta parte del Puerto ya responde con el código de Nilo. —Iara lo anota en su libreta, y Nilo, por primera vez, también. | curso |
| story.course_completed | ¡Dominaste la lengua del Puerto! | | f | | {mentor} le entrega a Nilo la llave de la torre y un sello de lacre con su nombre grabado. —Llegaste persiguiendo una carta, sin acordarte ni de mi nombre, y te vas con el Faro prendido y un morral donde no se pierde nada. Ya sos capitán del Puerto. —Desde la Encrucijada de los Sellos salen tres caminos: la Arena, el Bastión de Laravel y el Palomar de los Mensajes Veloces. | curso |
| story.portal_piece | Lo que guardó Elefa | | f | La pieza del misterio del portal que se lee al terminar este curso (Mis Crónicas). | Un día llegó al Puerto un mensaje sin remitente, sellado con un sello de vidrio de colores. Decía solamente: *para quien llegue*. Lo guardé veinte años. Creo que ahora es tuyo, Nilo. | curso |
| beast.slime | slime | slimes | m | Nace de los errores de sintaxis: `Parse error`, y no se ejecuta nada. | Los slimes brotan de los punto y coma olvidados, las llaves sin cerrar, las comillas perdidas y el `$` que falta. PHP los detecta antes de ejecutar y avisa con `Parse error: syntax error, unexpected…`. Son débiles, pero hasta que no los eliminás el programa no arranca. | curso |
| beast.goblin | goblin | goblins | m | Nace de los tipos que no encajan: `TypeError` y las conversiones silenciosas. | Los goblins viven en las conversiones: PHP es generoso y convierte `"10 manzanas"` en `10` sin preguntar, o se niega con un `TypeError` cuando una función pide un `int` y le das un texto. Los más peligrosos son los que pasan en silencio. | curso |
| beast.skeleton | esqueleto | esqueletos | m | Nace de los nombres que no existen: `Undefined variable`, `Call to undefined function`. | Los esqueletos son nombres sin cuerpo: una variable mal escrita, una función que no está incluida, una clase que el autoload no encuentra. En PHP las variables distinguen mayúsculas: `$Nombre` no es `$nombre`. | curso |
| beast.orc | orco | orcos | m | Nace de las claves y posiciones que no existen: `Undefined array key`. | Los orcos atacan donde terminan los arrays: la posición 10 de una lista de 10, la clave `'email'` de un formulario que nadie completó. PHP avisa con un `Warning` y sigue con `null`, y ahí empiezan los problemas. | curso |
| beast.ogre | ogro | ogros | m | Nace de los errores de lógica, entre ellos comparar con `==` en vez de `===`. | El ogro es el más traicionero: el programa corre sin avisos… y el resultado está mal. Su truco favorito en el Puerto es `==`, que dice que `"abc" == 0` era cierto en PHP viejo y que `"1" == "01"`. Solo lo vence quien prueba y compara con `===`. | curso |
| beast.troll | troll | trolls | m | Nace de `null` y de las referencias: `on null`, valores que cambian desde otro lado. | El troll se esconde detrás de lo que no está: una consulta que no encontró nada y devolvió `false`, un objeto `null` al que le pedís una propiedad (`Attempt to read property "nombre" on null`), una variable pasada por referencia que alguien modificó. | curso |
| beast.dragon | dragón | dragones | m | Guardián de los jefes: un problema grande hecho de problemas chicos. | Un dragón no se vence de un golpe. Se lo divide en funciones, clases y páginas, se vence cada una y recién entonces cae. | curso |

## R00-N01 · Clase 0 · Hola, PHP

```meta
tipo: raiz
criatura: slime
temas: prog.entorno, prog.salida
```

### Crónica

Una noche de tormenta, a Nilo se le vuela una carta del bolso. La persigue por la costa de su pueblo, entre gaviotas y charcos, hasta un faro abandonado; entra detrás de ella, sube la escalera de caracol… y la escalera lo deja en otro lugar. Arriba, en lo alto del **Faro del Portal Oculto**, la lámpara está apagada. Abajo, del otro lado de la bahía, brilla el **Puerto de los Mensajeros**: barcos, grúas y una torre enorme donde no para de sonar una campana. La carta que perseguía está en blanco, salvo por un sello de vidrio de colores que se borra mientras la mira.

Nilo baja corriendo por el **Sendero de las Cartas Perdidas** (hay sobres viejos enganchados en todos los arbustos) y llega a la torre justo cuando la campana suena otra vez. En el mostrador, un papel dice solamente: *"¿Hay alguien?"*.

—Todos los días llegan miles así —dice una elefanta enorme, con armadura y un bastón coronado por un sello de lacre—. Soy {mentor}, la Capitana del Puerto. Alguien, en algún lugar del mundo, escribe una dirección en su navegador y nos manda un pedido. Nuestro trabajo es **contestar**, y para eso usamos PHP. Empecemos por lo más simple: contestá *"Sí, acá estamos"*.

Nilo contesta. La campana vuelve a sonar. Nilo la mira, se rasca la gorra y pregunta: —Perdón… ¿y usted quién era?

### Objetivos

- Instalar PHP y comprobar que funciona.
- Escribir y ejecutar tu primer programa en PHP desde la terminal.
- Entender la etiqueta `<?php` y la instrucción `echo`.
- Mostrar texto con saltos de línea y escribir comentarios.
- Reconocer un error de sintaxis (`Parse error`) y leer su mensaje.

### Antes de empezar

Nada: este es el primer nodo. Solo necesitás una compu y ganas.

### Explicación

#### Qué es PHP
PHP es un lenguaje **interpretado**: escribís el programa en un archivo `.php`
(texto) y el intérprete `php` lo lee y lo ejecuta de arriba hacia abajo. No hay un
paso de compilación aparte.

PHP nació para la web: un **servidor** recibe un pedido del navegador, ejecuta un
programa PHP y le devuelve al navegador lo que ese programa "imprimió" (casi
siempre, una página HTML). Pero el mismo PHP también corre en la **terminal**, como
cualquier otro lenguaje. En las primeras ramas vas a usar la terminal, que es más
simple para aprender; en la tercera rama pasás a la web.

#### Requisitos: instalar PHP
Para este curso **hace falta tener PHP en tu compu** (y, desde la cuarta rama, MariaDB o MySQL).
- **Windows**: instalá **XAMPP** (de [apachefriends.org](https://www.apachefriends.org/es/)). Trae PHP, el servidor
  Apache, MariaDB y phpMyAdmin. PHP queda en `C:\xampp\php\php.exe`; para usarlo
  desde cualquier carpeta, agregá `C:\xampp\php` a la variable de entorno `PATH`.
- **Linux (Ubuntu, Debian)**: `sudo apt install php-cli php-mbstring`.
- **macOS**: con Homebrew, `brew install php`.
- **Un editor:** [VS Code](https://code.visualstudio.com), en Windows y en Linux.

Después, en una terminal:
```bash
php -v
```
Si responde algo como `PHP 8.3.12 (cli)`, está listo. Este curso usa **PHP 8.2 o
más nuevo**.

#### Tu primer programa
Creá un archivo llamado **`hola.php`** con este contenido:
```php
<?php
echo "Sí, acá estamos\n";
```
Y ejecutalo desde la carpeta donde lo guardaste:
```bash
php hola.php
```
En la terminal aparece `Sí, acá estamos`.

#### La anatomía de un programa
| Parte | Qué significa |
|---|---|
| `<?php` | abre el **modo PHP**: desde acá, el intérprete lee instrucciones |
| `echo "…";` | una **instrucción**: muestra el texto |
| `"\n"` | un **salto de línea** dentro del texto |
| `;` | cada instrucción termina con punto y coma |

Todo lo que esté **fuera** de `<?php` se muestra tal cual, sin ejecutarse. Por eso
un archivo PHP puede mezclar texto (o HTML) con código: es lo que lo hace tan
cómodo para la web. Si el archivo es solo código, se abre con `<?php` en la
primera línea y **no se cierra** (no hace falta el `?>` final).

#### Mostrar texto
```php
echo "Con salto de línea al final\n";
echo "Sin salto... ";
echo "sigue en la misma línea\n";
echo "Comillas: \"así\" y barra: \\\n";
echo "\n";                          // una línea vacía
echo "Suma: ", 2 + 3, "\n";         // echo acepta varios valores separados por coma
```
`echo` **no** agrega un salto de línea: lo ponés vos con `\n`. Dentro de comillas
dobles, `\n` es un salto de línea, `\"` una comilla y `\\` una barra.

#### Comentarios
```php
// comentario de una línea
# también de una línea
/* comentario
   de varias líneas */
/** comentario de documentación: lo vas a usar más adelante */
```
El intérprete los ignora: son notas para las personas.

#### Cuando algo sale mal
Si escribís algo que PHP no entiende, no se ejecuta **nada** y aparece un
**error de sintaxis**:
```
PHP Parse error:  syntax error, unexpected token "echo", expecting "," or ";" in /home/iara/hola.php on line 3
```
Se lee así: **qué pasó** (`syntax error`: encontró `echo` donde esperaba una coma
o un punto y coma) y **dónde** (archivo `hola.php`, **línea 3**). Muchas veces el
error real está en la línea **anterior**: ahí faltaba el `;`.

Otros errores aparecen con el programa ya andando, como dividir por cero:
```
PHP Fatal error:  Uncaught DivisionByZeroError: Division by zero in /home/iara/cuenta.php:4
```
Siempre leé el mensaje entero: dice qué pasó, en qué archivo y en qué línea.

#### Probar cosas sueltas
`php -a` abre el **modo interactivo**: escribís una instrucción, apretás Enter y
se ejecuta. Sirve para probar algo rápido (se sale con `exit`).

> **Si venís de otro lenguaje.** Las variables llevan `$` adelante (`$nombre`),
> no se declaran con tipo y el programa corre de arriba abajo, sin `main`. Para
> unir textos se usa el **punto** (`.`), no el `+`.

### Código de ejemplo

```php
<?php
/*
 * Clase 0 del Puerto: mostrar texto con echo.
 * Se ejecuta con: php hola.php
 */
echo "=== Puerto de los Mensajeros ===\n";
echo "Mensaje recibido: ¿Hay alguien?\n";
echo "Respuesta: ";
echo "Sí, acá estamos.\n";

// Secuencias de escape dentro de un texto
echo "Sello: \"DESPACHADO\"\n";
echo "Ruta: C:\\puerto\\muelle\n";
echo "Carga:\n  - una bolsa de cartas\n  - un mapa\n";

echo "\n";                                   // línea vacía
echo "Barcos en el muelle: ", 3 + 4, "\n";    // echo con varios valores
echo "Bienvenida al Puerto.\n";
```

### Salida esperada

```
=== Puerto de los Mensajeros ===
Mensaje recibido: ¿Hay alguien?
Respuesta: Sí, acá estamos.
Sello: "DESPACHADO"
Ruta: C:\puerto\muelle
Carga:
  - una bolsa de cartas
  - un mapa

Barcos en el muelle: 7
Bienvenida al Puerto.
```

### ¿Para qué sirve?

Todo programa PHP, del más chico al más grande, termina haciendo lo mismo que este: **mostrar algo**. En la web, lo que mostrás con `echo` es lo que ve el navegador. Y los mensajes de error son la primera herramienta para entender qué pasa: quien lee rápido un `Parse error` o un `Fatal error` ahorra horas.

### Errores habituales

**Slime: falta el punto y coma.**
```
PHP Parse error:  syntax error, unexpected token "echo", expecting "," or ";" in hola.php on line 3
```
Mirá la línea que dice el mensaje **y la anterior**, y agregá el `;`.

**Slime: comillas sin cerrar.** Si abrís una comilla y no la cerrás, PHP sigue
leyendo hasta el final del archivo:
```
PHP Parse error:  syntax error, unexpected end of file in hola.php on line 9
```

**Esqueleto: falta `<?php`.** Si el archivo no empieza con `<?php`, PHP no ejecuta
nada: **muestra el código** tal cual, como si fuera texto.

**Goblin: `php` no se reconoce.** `'php' no se reconoce como un comando interno o
externo` (Windows) o `php: command not found` (Linux): PHP no está instalado o su
carpeta no está en el `PATH`.

**Slime: el `\n` entre comillas simples.** `echo 'Hola\n';` muestra literalmente
`Hola\n`: los saltos de línea solo funcionan dentro de comillas **dobles**.

### Micro-misión R00-N01-P1 · ¿Hay alguien?

```meta
lugar: El Faro del Portal Oculto
personajes: Nilo, Gheco
carta: Mostrar texto | echo "texto\n"; · <?php abre el modo PHP · \n salta de línea · cada instrucción termina con ;
recompensa: xp 10, oro 10
item: Bolso Roto
```

#### Escena
Nilo aparece en lo alto de un faro apagado, con la carta que perseguía en la mano: está en blanco. Sobre su hombro se enciende un gecko de luz con antiparras: **Gheco**.
—Acá las respuestas se escriben en PHP —le dice—. Si alguien pregunta «¿hay alguien?», se contesta. Probá.

#### Gheco sugiere
En PHP, para mostrar texto se usa `echo`:

```php
echo "Hola\n";
```

Muestra **Hola**. El texto va entre comillas: las comillas no se ven, solo marcan dónde empieza y dónde termina. La instrucción termina con `;`.

El `\n` al final baja a la línea siguiente, como un Enter. Es una **secuencia de escape**: una barra `\` con una letra, que no se muestra tal cual sino que hace algo.

Tocá **Ejecutar**: PHP corre acá mismo, en tu navegador (la primera vez lo baja y tarda un poco).

La primera línea, `<?php`, avisa que desde ahí empieza el código de PHP. Va siempre arriba de todo, y vos escribís debajo.

#### Desafío
Completá la instrucción para que Nilo conteste.

#### Pasos
1. Buscá el `___` en la segunda línea.
2. Cambialo por `echo` (muestra el texto).
3. Tocá **Ejecutar**. Tiene que salir `Si, aca estamos.`

#### Código inicial
```php
<?php
___ "Si, aca estamos.\n";
```

#### Salida esperada
```
Si, aca estamos.
```

#### Solución
```php
<?php
echo "Si, aca estamos.\n";
```

#### Al superarla
Abajo, en la bahía, una campana suena una vez, como si alguien hubiera recibido la respuesta. Nilo se da cuenta de que el bolso tiene la costura rota: es **el Bolso Roto**.

#### Imagen
- En lo alto de un faro de piedra con la lámpara apagada, de noche y con tormenta, y abajo, lejos, un puerto iluminado con una torre.
- Nilo (muchacho de 17, gorra de mensajero azul noche, bufanda violeta larga, chaqueta azul noche con costuras cian, bolso cruzado de cuero marrón con sobres de lacre violeta) sostiene un sobre en blanco y mira el puerto.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre su hombro.

### Micro-misión R00-N01-P2 · Un slime en la escalera

```meta
lugar: El Faro del Portal Oculto
personajes: Nilo, Gheco
criatura: slime
carta: Error de sintaxis | Parse error · PHP no ejecuta nada hasta que se arregla · el mensaje dice la línea · casi siempre falta un ;
recompensa: xp 10, oro 10
```

#### Escena
Bajando la escalera de caracol del faro, Nilo pisa algo blando: un **slime**, una gota de baba verde que se alimenta de los punto y coma olvidados. Gheco le muestra el mensaje que dejó en la pared: `Parse error`.

#### Gheco sugiere
Si algo está mal escrito, PHP no ejecuta y muestra un error con el **número de línea** donde se dio cuenta.

En PHP, cada instrucción termina con punto y coma `;`, como el punto al final de una oración. Ojo: muchas veces PHP se da cuenta en la línea **siguiente**, así que el `;` que falta suele estar al final de la línea de arriba de la que marca.

#### Desafío
Encontrá lo que falta para que el programa ande.

#### Pasos
1. Buscá `echo "Escalon 1: listo\n"`.
2. Le falta el `;` al final. Agregalo después de la comilla.
3. Tocá **Ejecutar**. Tienen que salir los dos escalones.

#### Código inicial
```php
<?php
echo "Escalon 1: listo\n"
echo "Escalon 2: listo\n";
```

#### Salida esperada
```
Escalon 1: listo
Escalon 2: listo
```

#### Solución
```php
<?php
echo "Escalon 1: listo\n";
echo "Escalon 2: listo\n";
```

#### Al superarla
El slime se deshace en un charquito verde. —Leíste el error en lugar de adivinar —dice Gheco—. Eso es la mitad del oficio.

#### Imagen
- Una escalera de caracol de piedra dentro de un faro, iluminada por la luz cian de un gecko.
- Nilo (muchacho de 17, gorra de mensajero azul noche, bufanda violeta larga, chaqueta azul noche con costuras cian, bolso cruzado de cuero marrón con sobres de lacre violeta) baja con cuidado, mirando el escalón.
- Un slime verde y gelatinoso en un escalón, con cara de enojado.
- Gheco (gecko de luz cian con antiparras, chiquito) flotando al lado.

### Micro-misión R00-N01-P3 · Notas en el margen

```meta
lugar: El Sendero de las Cartas Perdidas
personajes: Nilo, Gheco
carta: Comentarios | // una línea · # también · /* varias líneas */ · PHP los ignora: son para las personas
recompensa: xp 10, oro 10
```

#### Escena
El Sendero de las Cartas Perdidas está lleno de sobres viejos enganchados en los arbustos. Nilo quiere anotar por dónde pasó, para no olvidarse, pero cada nota que escribe en el programa PHP la intenta ejecutar.

#### Gheco sugiere
Un **comentario** es una nota para las personas que leen el código. PHP lo saltea: no se ejecuta ni se muestra.

Lo que va después de `//`, hasta el final del renglón, es comentario:

```php
echo "Hola\n"; // esto es una nota
```

Hay otras dos formas: `#` funciona igual que `//`, y lo que está entre `/*` y `*/` es comentario aunque ocupe varias líneas.

#### Desafío
Convertí la nota en un comentario para que el programa ande y muestre solo el recorrido.

#### Pasos
1. Buscá la línea `Pase por el faro y despues por el sendero`.
2. Escribí `//` al principio: así PHP la ignora.
3. Tocá **Ejecutar**. Tienen que salir Faro, Sendero y Puerto.

#### Código inicial
```php
<?php
Pase por el faro y despues por el sendero
echo "Faro\n";
echo "Sendero\n";
echo "Puerto\n";
```

#### Salida esperada
```
Faro
Sendero
Puerto
```

#### Solución
```php
<?php
// Pase por el faro y despues por el sendero
echo "Faro\n";
echo "Sendero\n";
echo "Puerto\n";
```

#### Al superarla
La nota queda en el código, quieta, y el programa la saltea. —Es la primera vez que anoto algo —dice Nilo, orgulloso. Gheco no le cree.

#### Imagen
- Un sendero de la costa de noche, con arbustos llenos de sobres viejos enganchados y el mar a un costado.
- Nilo (muchacho de 17, gorra de mensajero azul noche, bufanda violeta larga, chaqueta azul noche con costuras cian, bolso cruzado de cuero marrón con sobres de lacre violeta) camina mirando los sobres de los arbustos.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre su gorra.

### Micro-misión R00-N01-P4 · Tres renglones para la Capitana

```meta
lugar: El mostrador de la torre
personajes: Nilo, Elefa, Gheco
carta: Saltos de línea | cada \n baja un renglón · se pueden poner varios echo · o un solo echo con varios \n
recompensa: xp 15, oro 15
```

#### Escena
En el mostrador de la torre, la Capitana del Puerto, una elefanta enorme con armadura, le pide a Nilo que se presente en tres renglones: nombre, oficio y de dónde viene. Nilo lo escribe todo pegado.

#### Gheco sugiere
Si no le decís que baje de línea, `echo` sigue escribiendo en el mismo renglón, todo pegado. Para que cada texto salga en su línea, terminalo con `\n`.

#### Desafío
Hacé que salgan tres renglones separados.

#### Pasos
1. Los dos primeros `echo` no tienen `\n` al final del texto.
2. En `"Nilo"`, agregá `\n` antes de la comilla de cierre: `"Nilo\n"`.
3. Lo mismo en `"Mensajero"`: `"Mensajero\n"`.
4. Tocá **Ejecutar**. Tienen que salir tres renglones.

#### Código inicial
```php
<?php
echo "Nilo";
echo "Mensajero";
echo "De la costa de los faros\n";
```

#### Salida esperada
```
Nilo
Mensajero
De la costa de los faros
```

#### Solución
```php
<?php
echo "Nilo\n";
echo "Mensajero\n";
echo "De la costa de los faros\n";
```

#### Al superarla
—Elefa —dice la elefanta, y sella el papel con su bastón—. Me llamo Elefa. —Nilo asiente. Diez minutos después, le vuelve a preguntar cómo se llamaba.

#### Imagen
- Un mostrador de madera en una torre con tubos de bronce que bajan del techo y una campana grande arriba.
- Elefa (elefanta enorme erguida en dos patas, armadura gris y violeta, colmillos cian, bastón coronado por un sello de lacre violeta) sella un papel con el bastón.
- Nilo (muchacho de 17, gorra de mensajero azul noche, bufanda violeta larga, chaqueta azul noche con costuras cian, bolso cruzado de cuero marrón con sobres de lacre violeta) del otro lado del mostrador, rascándose la gorra.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre el mostrador.

### Micro-misión R00-N01-P5 · El aviso del muelle

```meta
lugar: El mostrador de la torre
personajes: Nilo, Gheco, Elefa
recompensa: xp 10, monedas 4
antes: R00-N01-M1
```

#### Escena
Elefa golpea el mostrador con el bastón.
—Llegó un barco y el aviso tiene que salir ya. Título, tres renglones de datos, una línea en blanco y el sello. Exactamente así: en el Puerto, un aviso torcido es un aviso que nadie lee.

#### Gheco sugiere
Cada `echo` muestra lo que le pasás, y `\n` es el salto de línea (funciona dentro de comillas dobles).

Para mostrar unas comillas dobles **adentro** de un texto entre comillas dobles, escribilas con una barra adelante: `\"`. Si no, PHP cree que ahí termina el texto.

```php
echo "Dijo: \"hola\"\n";   // Dijo: "hola"
```

#### Desafío
Escribí un programa `aviso.php` que muestre el aviso de llegada de un barco,
exactamente así:

- Un título entre signos `=`.
- Tres renglones de datos: el nombre del barco, de dónde viene y qué trae.
- Una línea vacía.
- El sello final entre comillas dobles.

**Para superarla:**
- Empieza con `<?php` y cada instrucción termina en `;`.
- Usa `\"` para las comillas y `\n` para los saltos de línea.

#### Pasos
1. Borrá el comentario. Un `echo "...\n";` por renglón.
2. El primero: `echo "==== AVISO DE LLEGADA ====\n";`
3. Tres datos: `"Barco: La Gaviota\n"`, `"Viene de: el Valle de la Serpiente\n"` y `"Trae: cartas y especias\n"`.
4. La línea vacía: `echo "\n";`
5. El sello: `echo "Sello: \"PUEDE AMARRAR\"\n";` (las comillas de adentro llevan `\`).
6. Tocá **Ejecutar** y compará renglón por renglón.

#### Código inicial
```php
<?php

// Escribí tu programa acá
```

#### Salida esperada
```
==== AVISO DE LLEGADA ====
Barco: La Gaviota
Viene de: el Valle de la Serpiente
Trae: cartas y especias

Sello: "PUEDE AMARRAR"
```

#### Solución
```php
<?php
// Mision 1 - El aviso del muelle: mostrar texto con formato.
echo "==== AVISO DE LLEGADA ====\n";
echo "Barco: La Gaviota\n";
echo "Viene de: el Valle de la Serpiente\n";
echo "Trae: cartas y especias\n";
echo "\n";
echo "Sello: \"PUEDE AMARRAR\"\n";
```

#### Al superarla
Elefa sella el aviso y lo cuelga en la puerta de la torre.
—Derecho. Así se avisa.

#### Imagen
- El mostrador de madera de la torre del Puerto, con una campana de bronce y un sello grande.
- Elefa, la elefanta enorme con casco de metal, apoya su bastón en el mostrador; Nilo, con gorra azul y bufanda violeta, sostiene un papel; Gheco espía desde el borde.

### Micro-misión R00-N01-P6 · La carta mojada

```meta
lugar: El mostrador de la torre
personajes: Nilo, Gheco, Elefa
recompensa: xp 10, monedas 4
antes: R00-N01-M2
```

#### Escena
Del fondo del bolso de Nilo sale una carta empapada. Las letras se corrieron y PHP ya no la entiende.
—Tres errores —dice Elefa—. No los adivines: ejecutala, leé lo que dice PHP y arreglá de a uno. Y no le cambies ni una palabra al texto.

#### Gheco sugiere
PHP te dice el tipo de error y **en qué línea** está. `Parse error: syntax error` quiere decir «algo mal escrito». Arreglá ese, ejecutá de nuevo y pasá al siguiente.

Los errores más comunes:

- falta un `;` al final de una línea;
- unas comillas sin cerrar;
- una variable sin su `$` adelante (en PHP, todas las variables empiezan con `$`).

#### Desafío
Esta carta llegó mojada y tiene **tres errores**: PHP no la puede leer. Copiala,
ejecutala, leé cada mensaje y arreglala hasta que muestre la salida esperada. No
cambies los textos.

**Para superarla:**
- Se ejecuta sin errores.

#### Pasos
1. Arriba de todo, agregá una línea con `<?php`.
2. En `echo "La carta dice:\n"` falta el `;` al final. Agregalo.
3. En la tercera línea, el texto abre con `'` y cierra con `"`. Cambiá la `'` por `"`.
4. Cambiá `Echo` por `echo`, en minúscula (anda igual, pero se escribe así).
5. Tocá **Ejecutar** después de cada arreglo. Al final tienen que salir las cuatro líneas.

#### Código inicial
```php
echo "La carta dice:\n"
echo "  Quien lee los errores,\n";
echo '  despacha antes.\n";
Echo "  Firmado: la Capitana\n";
```

#### Salida esperada
```
La carta dice:
  Quien lee los errores,
  despacha antes.
  Firmado: la Capitana
```

#### Solución
```php
<?php
// Mision 2 - La carta mojada: faltaba <?php, faltaba un ; y una comilla
// simple no cerraba con la doble. (Echo con mayúscula funciona, porque las
// palabras del lenguaje no distinguen mayúsculas, pero se escriben en minúscula.)
echo "La carta dice:\n";
echo "  Quien lee los errores,\n";
echo "  despacha antes.\n";
echo "  Firmado: la Capitana\n";
```

#### Al superarla
La carta se lee entera. Nilo la pone a secar en la ventana.
—¡Ningún mensaje se queda sin respuesta! —dice. Elefa no le contesta, pero se le mueve la trompa.

#### Imagen
- Una carta mojada colgada a secar con un broche en la ventana de la torre, con el mar de fondo.
- Nilo escurre su bufanda violeta; Gheco sacude las patas mojadas; Elefa mira con calma.

### Micro-misión R00-N01-P7 · El cartel de la fonda

```meta
lugar: El mostrador de la torre
personajes: Nilo, Gheco, Elefa
recompensa: xp 10, monedas 4
antes: R00-N01-M3
```

#### Escena
La fonda del puerto le pide a la torre un cartel con el menú del día y el total de un almuerzo completo.
—Un solo `echo` para el menú —dice Elefa—. Y el total lo calcula el programa, no vos con los dedos.

#### Gheco sugiere
Dentro de comillas dobles, `\n` corta el renglón: con un solo `echo` podés mostrar varias líneas.

PHP también hace cuentas: `echo 300 + 200;` muestra `500`. Para el total, sumá los precios en el programa y mostrá el resultado en otro `echo`.

#### Desafío
La fonda del puerto necesita un cartel. Mostralo usando **un solo** `echo` con
saltos de línea `\n` para el menú, y después otro `echo` con el total calculado
dentro del programa: un guiso (1200) más un pan (300) más un mate cocido (450).

**Para superarla:**
- El menú sale de un único `echo` con `\n`.
- El total se calcula con `+`, no se escribe a mano.

#### Pasos
1. Borrá el comentario. Escribí un solo `echo "...";` con todo el menú.
2. Adentro, los renglones pegados con `\n`: `FONDA LA TROMPA ALEGRE\n----------------------\nGuiso ........ 1200\n...` y terminá con `\n`.
3. Copiá los puntos y espacios de la salida esperada.
4. El total: `echo "Total: ", 1200 + 300 + 450, "\n";`
5. Tocá **Ejecutar**. Tiene que salir `Total: 1950`.

#### Código inicial
```php
<?php

// Escribí tu programa acá
```

#### Salida esperada
```
FONDA LA TROMPA ALEGRE
----------------------
Guiso ........ 1200
Pan .......... 300
Mate cocido .. 450
Total: 1950
```

#### Solución
```php
<?php
// Mision 3 - El cartel de la fonda: \n dentro de un texto y un total calculado.
echo "FONDA LA TROMPA ALEGRE\n----------------------\nGuiso ........ 1200\nPan .......... 300\nMate cocido .. 450\n";
echo "Total: ", 1200 + 300 + 450, "\n";
```

#### Al superarla
El cartel sale con el total justo. La cocinera de la fonda le regala a Nilo un mate cocido, y Gheco se toma la mitad.

#### Imagen
- La puerta de una fonda del puerto con un pizarrón vacío y una olla humeante adentro.
- Nilo cuelga un cartel liso en la puerta; Gheco mete la cabeza en una taza de mate cocido.

### Encargo R00-N01-E1 · El recibo del kiosco

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

El kiosco del muelle quiere imprimir un recibo en su impresora de tickets.
Mostrá el nombre del kiosco, la fecha, tres productos con su precio, una línea
separadora y el total (calculado con `+`). Agregá un comentario arriba de cada
parte del recibo.

#### Criterio de aprobación

- Tiene comentarios que explican cada parte.
- El total se calcula dentro del programa.

#### Salida esperada

```
KIOSCO EL AMARRE
Fecha: 29/09/2026
Alfajor ........ 900
Agua ........... 1100
Chicles ........ 450
---------------------
TOTAL .......... 2450
```

#### Solución de referencia

```php
<?php
// Encargo - El recibo del kiosco.

// Encabezado
echo "KIOSCO EL AMARRE\n";
echo "Fecha: 29/09/2026\n";
// Productos
echo "Alfajor ........ 900\n";
echo "Agua ........... 1100\n";
echo "Chicles ........ 450\n";
// Total
echo "---------------------\n";
echo "TOTAL .......... ", 900 + 1100 + 450, "\n";
```

### Prueba del sello

#### ¿Qué hace el comando `php hola.php`?

Le pide al intérprete de PHP que lea el archivo `hola.php` y ejecute sus instrucciones de arriba hacia abajo.

#### ¿Para qué sirve `<?php`?

Abre el modo PHP: lo que viene después se ejecuta como código. Lo que está fuera de `<?php … ?>` se muestra tal cual.

#### ¿`echo` agrega un salto de línea al final?

No. El salto de línea se escribe con `\n` dentro de comillas dobles.

#### ¿Qué diferencia hay entre `"Hola\n"` y `'Hola\n'`?

Con comillas dobles, `\n` es un salto de línea; con comillas simples se muestra literalmente la barra y la `n`.

#### En un `Parse error`, ¿dónde conviene buscar el problema?

En la línea que indica el mensaje y en la anterior: muchas veces falta un `;` o una comilla en la línea de arriba.

### Soluciones (docente)

Sale de `21-PHP/01-Hola-PHP`, reescrito para empezar de cero (el capítulo original compara con JavaScript). Se trabaja por terminal (`php archivo.php`) hasta la rama 3, donde se pasa a la web con `php -S`. La misión 2 tiene tres errores: falta `<?php`, falta el `;` de la primera línea y la comilla simple que abre `'  despacha antes.\n"` no cierra. `Echo` en mayúscula es una trampa: funciona, pero se corrige por estilo (la solución lo aclara).
