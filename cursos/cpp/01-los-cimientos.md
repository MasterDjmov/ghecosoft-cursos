# RAMA R01 · Los Cimientos: los fundamentos

```meta
tipo: tronco
posicion: 1
```

## R01-N01 · Variables, tipos y operadores

```meta
tipo: tema
padre: R00-N01
precio: 10
criatura: goblin
temas: prog.variables, prog.operadores
```

### Crónica

El almacén de la Ciudadela es un laberinto de cajones con etiquetas: «engranajes», «resortes», «planos». Lima, la aprendiz de relojera, le muestra a Bron dónde va cada cosa: los cajones de **enteros** solo aceptan piezas enteras.

Bron guarda tres kilos y tres cuartos de tornillos en un cajón de enteros. Al abrirlo, hay tres kilos. Los 750 gramos se los llevó un **goblin**, sin hacer ruido. Lima se ríe por primera vez (y después disimula).

—Cada dato vive en un cajón con **nombre y tipo** —dice {mentor}—. El tipo dice qué cabe. Si metés decimales donde caben enteros, el Taller no te avisa: los goblins se los llevan y listo.

### Objetivos

Declarar variables del tipo adecuado (`int`, `double`, `bool`, `char`), hacer
cuentas con los operadores, entender la división entera y el resto, declarar
constantes y convertir entre tipos a propósito con `static_cast`.

### Antes de empezar

- Compilar, ejecutar y mostrar con `std::cout` (Clase 0).

### Explicación

#### Variables
Una variable es un **cajón con nombre** en la memoria. En C++ se declara con su
**tipo**, que dice qué se puede guardar:
```cpp
int nivel = 5;        // tipo, nombre, valor inicial
nivel = 6;            // cambiar el valor (sin repetir el tipo)
```
Las reglas para los nombres son estas: letras, números y `_`, sin empezar con número, sin espacios ni tildes. Mayúsculas y minúsculas son distintas (`vida` ≠ `Vida`). Elegí nombres que digan qué guardan: `vida_maxima` es mejor que `vm`.

#### Los tipos básicos
| Tipo | Guarda | Ejemplo |
|---|---|---|
| `int` | enteros (hasta unos ±2100 millones) | `int torres = 12;` |
| `double` | números con decimales | `double altura = 37.5;` |
| `bool` | `true` o `false` | `bool abierta = true;` |
| `char` | **un** carácter, entre comillas simples | `char sector = 'B';` |

También existen `long long` (enteros enormes), `float` (decimales con menos
precisión) y `unsigned` (sin negativos), que vas a ver cuando hagan falta. Los
textos (`std::string`) llegan en el nodo siguiente.

Los decimales se escriben con **punto**: `37.5`, nunca `37,5`.

**Siempre inicializá** las variables. Una variable declarada sin valor
(`int total;`) tiene **basura**: lo que haya quedado en esa memoria.

#### Inicializar con llaves
También se puede escribir `int torres{12};`. La diferencia: con llaves, el
compilador **no deja** perder datos sin avisar:
```cpp
double d = 3.7;
int a = d;     // compila en silencio: a vale 3 (el goblin se llevó el .7)
int b{d};      // advertencia: "narrowing conversion"
```

#### Constantes
`const` marca un valor que **no puede cambiar**. Si alguien lo intenta, no
compila. Se usan para los números fijos del programa, así no aparecen "números
mágicos" sueltos:
```cpp
const int DIENTES = 24;
```

#### Operadores aritméticos
| Operador | Qué hace | Ejemplo | Resultado |
|---|---|---|---|
| `+ - *` | suma, resta, multiplicación | `3 * 4` | `12` |
| `/` | división | `7 / 2` | `3` (¡entera!) |
| `%` | resto de la división entera | `7 % 2` | `1` |

**La división entera** es la trampa más común: si los **dos** números son
enteros, el resultado es entero y **se pierde lo que va después de la coma**
(no se redondea: se corta). Si al menos uno tiene decimales, el resultado
también: `7.0 / 2` da `3.5`.

El **resto** (`%`) sirve para mucho: saber si un número es par (`n % 2 == 0`),
dar vueltas (`hora % 24`), separar cifras (`n % 10` es la última).

La precedencia es la de la matemática: primero `* / %`, después `+ -`. Ante la
duda, paréntesis.

#### Modificar una variable
```cpp
torres = torres + 1;   // la forma larga
torres += 5;           // suma 5 (también -=, *=, /=, %=)
torres++;              // suma 1
torres--;              // resta 1
```

#### Convertir de tipo: `static_cast`
Para convertir a propósito se usa `static_cast<tipo>(valor)`:
```cpp
int engranajes = 350, cajas = 8;
double por_caja = static_cast<double>(engranajes) / cajas;   // 43.75
int truncado = static_cast<int>(37.9);                       // 37
```
Convertir a `int` **corta** los decimales (no redondea).

#### Cuánto ocupa y hasta dónde llega
`sizeof(tipo)` dice cuántos bytes ocupa. Un `int` suele ocupar 4 bytes y llegar
hasta 2147483647 (`INT_MAX`, de `<climits>`). Si te pasás, **se desborda**: el
resultado es un número sin sentido, y en C++ ese desborde es *comportamiento
indefinido* (el programa puede hacer cualquier cosa).

> **Si venís de C.** Los tipos y operadores son los mismos. Lo nuevo: `bool`
> es un tipo del lenguaje (sin `#include`), `static_cast` reemplaza al
> `(double) x` de C, y la inicialización con llaves te cuida de perder datos.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Variables, tipos y operadores: el deposito de la Ciudadela.
 */
#include <iostream>
#include <climits>   // INT_MAX: el entero mas grande

int main()
{
    // tipo nombre = valor inicial;
    int torres = 12;                 // entero
    double altura = 37.5;            // numero con decimales (metros)
    bool abierta = true;             // verdadero o falso
    char sector = 'B';               // UN caracter, entre comillas simples
    const int DIENTES = 24;          // constante: no se puede cambiar

    std::cout << "Torres: " << torres << ", altura: " << altura << " m\n";
    std::cout << "Sector " << sector << ", abierta: " << abierta << "\n";   // true se ve como 1
    std::cout << std::boolalpha << "Abierta (con boolalpha): " << abierta << "\n";

    // Aritmetica
    std::cout << "\n7 + 2 = " << 7 + 2 << "\n";
    std::cout << "7 / 2 = " << 7 / 2 << "   (entero / entero: se pierde el decimal)\n";
    std::cout << "7 % 2 = " << 7 % 2 << "   (resto de la division)\n";
    std::cout << "7.0 / 2 = " << 7.0 / 2 << "\n";
    std::cout << "2 + 3 * 4 = " << 2 + 3 * 4 << ", (2 + 3) * 4 = " << (2 + 3) * 4 << "\n";

    // Modificar variables
    torres = torres + 1;
    torres += 5;          // lo mismo que torres = torres + 5
    torres++;             // suma 1
    std::cout << "\nTorres despues de construir: " << torres << "\n";

    // Convertir de tipo a proposito: static_cast
    int engranajes = 350;
    int cajas = 8;
    double por_caja = static_cast<double>(engranajes) / cajas;
    std::cout << "Engranajes por caja: " << por_caja << "\n";
    std::cout << "Altura redondeada hacia abajo: " << static_cast<int>(altura) << "\n";

    // Cada tipo ocupa un tamanio y tiene un limite
    std::cout << "\nUn int ocupa " << sizeof(int) << " bytes y llega hasta " << INT_MAX << "\n";
    std::cout << "Un double ocupa " << sizeof(double) << " bytes\n";
    std::cout << "Dientes por engranaje: " << DIENTES << "\n";
    return 0;
}
```

### Salida esperada

```
Torres: 12, altura: 37.5 m
Sector B, abierta: 1
Abierta (con boolalpha): true

7 + 2 = 9
7 / 2 = 3   (entero / entero: se pierde el decimal)
7 % 2 = 1   (resto de la division)
7.0 / 2 = 3.5
2 + 3 * 4 = 14, (2 + 3) * 4 = 20

Torres despues de construir: 19
Engranajes por caja: 43.75
Altura redondeada hacia abajo: 37

Un int ocupa 4 bytes y llega hasta 2147483647
Un double ocupa 8 bytes
Dientes por engranaje: 24
```

### ¿Para qué sirve?

Todo programa guarda datos y hace cuentas: el puntaje de un juego, el saldo de una cuenta, la temperatura de un sensor, el precio con descuento de un producto. Elegir el tipo correcto (entero o con decimales) y conocer la división entera evita errores clásicos, como un promedio que da 3 en vez de 3.5 o un porcentaje que siempre da 0.

### Errores habituales

**Goblin: la división entera.** `int promedio = 7 / 2;` da 3. Y `nota * (9 / 5)`
multiplica por **1**, porque `9 / 5` es 1. Usá `9.0 / 5` o `static_cast<double>`.

**Goblin: perder decimales sin aviso.** `int x = 3.7;` compila y guarda 3. Con
llaves, `g++` avisa:
```
main.cpp:5:10: warning: narrowing conversion of ‘d’ from ‘double’ to ‘int’ [-Wnarrowing]
```

**Ogro: variable sin inicializar.** Con `int total; total += 5;` se suma sobre basura. Con optimizaciones (`-O1`), `g++` a veces lo ve:
```
main.cpp:4:9: warning: ‘total’ is used uninitialized [-Wuninitialized]
```

**Ogro: desborde.** Un `int` no crece para siempre:
```
main.cpp:1:33: warning: integer overflow in expression of type ‘int’ results in ‘-2147483648’ [-Woverflow]
```
Si necesitás números enormes, usá `long long`.

**Slime: coma en vez de punto.** `double altura = 37,5;` no hace lo que parece.
En C++ los decimales llevan punto.

**Esqueleto: cambiar una constante.**
```
main.cpp:6:13: error: assignment of read-only variable ‘DIENTES’
```

### Micro-misión R01-N01-P1 · El goblin de los decimales

```meta
lugar: El almacén de piezas
personajes: Bron, Lima, Gheco
criatura: goblin
carta: Tipos | int guarda enteros · double guarda decimales · un double en un int pierde la parte decimal
recompensa: xp 10, oro 10
```

#### Escena
Bron guarda tres kilos y tres cuartos de tornillos en el cajón de la etiqueta `int`. Al abrirlo, hay tres kilos. Los 750 gramos se los llevó un **goblin**, sin hacer ruido.
Lima se ríe por primera vez (y después disimula).

#### Gheco sugiere
Una **variable** es un cajón con nombre donde el programa guarda un dato. Al crearla (**declararla**) decís qué **tipo** de dato guarda:

- `int` guarda números **enteros**: `int vidas = 3;`
- `double` guarda números **con decimales**: `double altura = 1.65;` (con punto, no con coma).

Si guardás un número con decimales en un `int`, C++ le corta los decimales sin preguntar. El compilador del navegador te avisa: leé ese aviso.

Para mostrar una variable: `std::cout << vidas << "\n";`.

#### Desafío
Cambiá el tipo del cajón para que no se pierdan los decimales.

#### Pasos
1. Buscá `int kilos = 3.75;`.
2. Cambiá `int` por `double`, porque `int` solo guarda enteros.
3. Tocá **Ejecutar**. Tiene que salir `3.75 kg`.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    int kilos = 3.75;
    std::cout << "Tornillos: " << kilos << " kg\n";
    return 0;
}
```

#### Salida esperada
```
Tornillos: 3.75 kg
```

#### Solución
```cpp
#include <iostream>

int main()
{
    double kilos = 3.75;
    std::cout << "Tornillos: " << kilos << " kg\n";
    return 0;
}
```

#### Al superarla
Los tres kilos y tres cuartos vuelven al cajón. En un rincón, el goblin suelta los 750 gramos y sale corriendo.

#### Imagen
- Un almacén de cajones con etiquetas: «int», «double», «char», «bool».
- Un goblin escapa con una bolsita de tornillos.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) abre un cajón casi vacío; Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) se ríe detrás.

### Micro-misión R01-N01-P2 · Cajas y sobrantes

```meta
lugar: El almacén de piezas
personajes: Bron, Lima
carta: División entera | 17 / 5 da 3 (entre enteros, sin decimales) · 17 % 5 da 2 (el resto)
recompensa: xp 10, oro 10
```

#### Escena
Hay 17 tuercas para repartir en 5 cajas iguales. Bron calcula cuántas van en cada caja y cuántas sobran, pero los sobrantes le dan cualquier cosa.
—Para el resto hay un operador —dice Lima, sin levantar la vista del reloj que arregla.

#### Gheco sugiere
Con enteros, dividir tiene dos partes:

- `/` dice **cuántas veces entra**: `23 / 4` es `5`.
- `%` dice **cuánto sobra**: `23 % 4` es `3`. Se llama **resto** (o módulo).

Como repartir 23 caramelos en bolsitas de 4: salen 5 bolsitas completas y sobran 3.

#### Desafío
Calculá lo que sobra con el operador del resto.

#### Pasos
1. Buscá `int sobran = tuercas - cajas;`.
2. Cambiá el `-` por `%` (el resto de la división).
3. Tocá **Ejecutar**. Tiene que salir `Sobran: 2`.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    int tuercas = 17;
    int cajas = 5;
    int por_caja = tuercas / cajas;
    int sobran = tuercas - cajas;
    std::cout << "Por caja: " << por_caja << "\n";
    std::cout << "Sobran: " << sobran << "\n";
    return 0;
}
```

#### Salida esperada
```
Por caja: 3
Sobran: 2
```

#### Solución
```cpp
#include <iostream>

int main()
{
    int tuercas = 17;
    int cajas = 5;
    int por_caja = tuercas / cajas;
    int sobran = tuercas % cajas;
    std::cout << "Por caja: " << por_caja << "\n";
    std::cout << "Sobran: " << sobran << "\n";
    return 0;
}
```

#### Al superarla
Tres por caja y dos sueltas, que Lima se guarda en el bolsillo del delantal «para un reloj».

#### Imagen
- Cinco cajas de madera con tres tuercas cada una y dos tuercas sueltas sobre la mesa.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) reparte tuercas.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) se guarda dos tuercas en el delantal.

### Micro-misión R01-N01-P3 · El promedio de Lyn

```meta
lugar: El almacén de piezas
personajes: Lyn, Bron
carta: static_cast | static_cast<double>(x) convierte a propósito · si uno de los dos es double, la división tiene decimales
recompensa: xp 10, oro 10
```

#### Escena
Lyn, la mensajera de la Ciudadela, corrió dos vueltas a las torres en 7 minutos en total. Quiere saber su promedio por vuelta, y el almacén le dice **3**.
—¡Es un robo! —grita Lyn—. Le apuesto lo que sea a que fueron tres y medio.

#### Gheco sugiere
Cuando dividís dos `int`, C++ hace una **división entera**: tira los decimales. `9 / 2` da `4`, no `4.5`.

Para que tenga decimales, convertí uno de los dos a `double` **antes** de dividir:

```cpp
int a = 9, b = 2;
std::cout << static_cast<double>(a) / b;   // 4.5
```

`static_cast<double>(x)` quiere decir «tratá a `x` como un `double`». Esa conversión a propósito se llama **cast**.

#### Desafío
Convertí a propósito para que el promedio tenga decimales.

#### Pasos
1. Buscá `double promedio = minutos / vueltas;`.
2. Cambiá `minutos` por `static_cast<double>(minutos)`.
3. Tocá **Ejecutar**. Tiene que salir `3.5 minutos`.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    int minutos = 7;
    int vueltas = 2;
    double promedio = minutos / vueltas;
    std::cout << "Promedio: " << promedio << " minutos por vuelta\n";
    return 0;
}
```

#### Salida esperada
```
Promedio: 3.5 minutos por vuelta
```

#### Solución
```cpp
#include <iostream>

int main()
{
    int minutos = 7;
    int vueltas = 2;
    double promedio = static_cast<double>(minutos) / vueltas;
    std::cout << "Promedio: " << promedio << " minutos por vuelta\n";
    return 0;
}
```

#### Al superarla
Tres y medio. Lyn gana la apuesta contra nadie y lo festeja igual.

#### Imagen
- Un pizarrón con la cuenta 7 / 2 tachada y al lado 3.5.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) levanta los brazos festejando.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) aplaude sin entender del todo.

### Micro-misión R01-N01-P4 · El plano de la torre

```meta
lugar: La plaza de las torres
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R01-N01-M1
```

#### Escena
Lima tiene que embaldosar la base de una torre nueva y le pide a Bron las cuentas: el área, el perímetro y cuántas baldosas hacen falta.
—Las medidas no cambian. Que queden fijas.

#### Gheco sugiere
Un valor que nunca cambia se guarda en una **constante**: una variable con `const` adelante. Si después alguien intenta cambiarla, el compilador no lo deja.

```cpp
const double PRECIO = 2.5;
```

Por costumbre, las constantes se escriben en MAYÚSCULAS.

Las cuentas que vas a necesitar: el área es largo por ancho; el perímetro, dos veces (largo + ancho); y la cantidad de baldosas, el área dividida por el área de una baldosa.

#### Desafío
La base de una torre mide 12.5 por 8 metros. Guardá esas medidas en **constantes**
y mostrá el área, el perímetro y cuántas baldosas de 0.5 × 0.5 m hacen falta para
cubrirla.

**Para superarla:**
- Usa `const double` para las medidas.
- Calcula área, perímetro y baldosas con operadores (no escribe los resultados a mano).

#### Pasos
1. Borrá el comentario. Escribí `const double ANCHO = 12.5;` y `const double LARGO = 8.0;`
2. Calculá: `double area = ANCHO * LARGO;` y `double perimetro = 2 * (ANCHO + LARGO);`
3. Mostrá: `std::cout << "Base de la torre: " << ANCHO << " x " << LARGO << " m\n";`
4. `"Área: " << area << " m²\n"` y `"Perímetro: " << perimetro << " m\n"`.
5. Las baldosas: `std::cout << "Baldosas de 0.5 x 0.5: " << area / (0.5 * 0.5) << "\n";`
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
Base de la torre: 12.5 x 8 m
Área: 100 m²
Perímetro: 41 m
Baldosas de 0.5 x 0.5: 400
```

#### Solución
```cpp
// Mision 1 - El plano de la torre: area y perimetro de la base.
#include <iostream>

int main()
{
    const double ANCHO = 12.5;
    const double LARGO = 8.0;
    double area = ANCHO * LARGO;
    double perimetro = 2 * (ANCHO + LARGO);
    std::cout << "Base de la torre: " << ANCHO << " x " << LARGO << " m\n";
    std::cout << "Área: " << area << " m²\n";
    std::cout << "Perímetro: " << perimetro << " m\n";
    std::cout << "Baldosas de 0.5 x 0.5: " << area / (0.5 * 0.5) << "\n";
    return 0;
}
```

#### Al superarla
Lima encarga las baldosas justas, ni una de más. La torre nueva queda con el piso perfecto.

#### Imagen
- La base de una torre en construcción con baldosas de piedra apiladas al costado.
- Lima mide con una cinta métrica; Bron carga una pila de baldosas.

### Micro-misión R01-N01-P5 · Repartir engranajes

```meta
lugar: El almacén de piezas
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R01-N01-M2
```

#### Escena
Hay mil engranajes para repartir entre siete artífices. Lima quiere el reparto justo y la prueba de que no se perdió ninguno.
—Que lo que sobra, sobre a la vista.

#### Gheco sugiere
Repartir en partes iguales es división entera:

- `/` da cuánto le toca a cada uno;
- `%` da cuánto sobra.

Para el promedio exacto, con decimales, convertí a `double` antes de dividir.

Una forma de comprobar que la cuenta está bien: lo que le tocó a cada uno por la cantidad de personas, más lo que sobró, tiene que dar el total.

#### Desafío
Hay 1000 engranajes para repartir en partes iguales entre 7 artífices. Mostrá
cuántos le tocan a cada uno (entero), cuántos sobran, el promedio exacto (con
decimales) y una comprobación: `a_cada_uno * artifices + sobran` tiene que dar
1000.

**Para superarla:**
- Usa `/` y `%` con enteros para el reparto.
- Usa `static_cast<double>` para el promedio exacto.
- La comprobación da 1000.

#### Pasos
1. Borrá el comentario. Escribí `int engranajes = 1000;` e `int artifices = 7;`
2. `int a_cada_uno = engranajes / artifices;` e `int sobran = engranajes % artifices;`
3. Mostrá: `"A cada artífice: "`, `"Sobran: "`.
4. `"Promedio exacto: " << static_cast<double>(engranajes) / artifices`
5. `"Comprobación: " << a_cada_uno * artifices + sobran`
6. Tocá **Ejecutar**. La comprobación tiene que dar 1000.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
A cada artífice: 142
Sobran: 6
Promedio exacto: 142.857
Comprobación: 1000
```

#### Solución
```cpp
// Mision 2 - Repartir engranajes: division entera y resto.
#include <iostream>

int main()
{
    int engranajes = 1000;
    int artifices = 7;
    int a_cada_uno = engranajes / artifices;
    int sobran = engranajes % artifices;
    std::cout << "A cada artífice: " << a_cada_uno << "\n";
    std::cout << "Sobran: " << sobran << "\n";
    std::cout << "Promedio exacto: " << static_cast<double>(engranajes) / artifices << "\n";
    std::cout << "Comprobación: " << a_cada_uno * artifices + sobran << "\n";
    return 0;
}
```

#### Al superarla
Siete pilas iguales y una chiquita aparte. Lima cuenta la chiquita y asiente.

#### Imagen
- Siete pilas iguales de engranajes de bronce sobre una mesa larga y una pila chiquita aparte.
- Lima reparte engranajes; Bron anota en un cuaderno.

### Micro-misión R01-N01-P6 · El reloj de la torre

```meta
lugar: La torre del reloj
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R01-N01-M3
```

#### Escena
El reloj de la torre cuenta segundos desde la medianoche y nadie sabe leerlo. Tesla le muestra el número a Bron: 45296.
—¿Qué hora es?

#### Gheco sugiere
Para pasar segundos a horas, minutos y segundos se usan `/` (cuántas veces entra) y `%` (lo que sobra):

- una hora tiene 3600 segundos: `total / 3600` son las horas y `total % 3600` lo que sobra;
- con lo que sobra, `/ 60` da los minutos y `% 60` los segundos.

#### Desafío
El reloj de la torre cuenta segundos desde la medianoche. Convertí 45296 segundos
a horas, minutos y segundos usando solo `/` y `%`.

**Para superarla:**
- Usa división entera y resto.
- Muestra `45296 segundos son 12 h 34 min 56 s`.

#### Pasos
1. Borrá el comentario. Escribí `int total = 45296;`
2. `int horas = total / 3600;`, `int minutos = total % 3600 / 60;` e `int segundos = total % 60;`
3. Mostrá: `std::cout << total << " segundos son " << horas << " h " << minutos << " min " << segundos << " s\n";`
4. Tocá **Ejecutar**. Tiene que salir `12 h 34 min 56 s`.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
45296 segundos son 12 h 34 min 56 s
```

#### Solución
```cpp
// Mision 3 - El reloj de la torre: segundos a horas, minutos y segundos.
#include <iostream>

int main()
{
    int total = 45296;
    int horas = total / 3600;
    int minutos = total % 3600 / 60;
    int segundos = total % 60;
    std::cout << total << " segundos son " << horas << " h " << minutos << " min " << segundos << " s\n";
    return 0;
}
```

#### Al superarla
Son las doce, cuatro minutos y cincuenta y seis segundos. Tesla ajusta las agujas y la torre suena.

#### Imagen
- La esfera enorme de un reloj de torre vista desde adentro, con engranajes gigantes girando.
- Tesla ajusta una aguja con una llave; Bron lee un número en una cinta de papel.

### Encargo R01-N01-E1 · El termómetro del Gremio

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Convertí 23.5 °C a Fahrenheit (`C * 9 / 5 + 32`) y a Kelvin (`C + 273.15`).

Después, para ver al goblin en acción, hacé la cuenta con un **entero** (23) de
dos maneras: `entero * (9 / 5) + 32` (mal: `9 / 5` da 1) y `entero * (9.0 / 5) + 32`
(bien). Mostrá los dos resultados.

#### Criterio de aprobación

- Convierte bien a Fahrenheit y Kelvin.
- Muestra la versión con división entera y la corregida.

#### Salida esperada

```
23.5 °C = 74.3 °F = 296.65 K
Con int y 9 / 5 primero: 55 °F (¡mal!)
Con 9.0 / 5: 73.4 °F (bien)
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Grados Celsius a Fahrenheit y Kelvin.
#include <iostream>

int main()
{
    double celsius = 23.5;
    double fahrenheit = celsius * 9 / 5 + 32;
    double kelvin = celsius + 273.15;
    std::cout << celsius << " °C = " << fahrenheit << " °F = " << kelvin << " K\n";

    int entero = 23;
    std::cout << "Con int y 9 / 5 primero: " << entero * (9 / 5) + 32 << " °F (¡mal!)\n";
    std::cout << "Con 9.0 / 5: " << entero * (9.0 / 5) + 32 << " °F (bien)\n";
    return 0;
}
```

### Prueba del sello

#### ¿Cuánto da `7 / 2`? ¿Y `7 / 2.0`? ¿Por qué?

`3` y `3.5`. Si los dos operandos son enteros, la división es entera y se corta la parte decimal.

#### ¿Para qué sirve `%`? Dá un uso.

Da el resto de la división entera. Por ejemplo, `n % 2 == 0` dice si `n` es par.

#### ¿Qué valor tiene una variable `int` declarada sin inicializar?

Basura: lo que haya quedado en esa memoria. Hay que inicializarla siempre.

#### ¿Qué diferencia hay entre `int a = 3.7;` e `int a{3.7};`?

La primera compila y guarda 3 en silencio; la segunda (con llaves) es una conversión que pierde datos y el compilador avisa.

#### ¿Cómo convertís a propósito un `int` a `double`?

Con `static_cast<double>(valor)`.

### Soluciones (docente)

Nodo nuevo: el capítulo 03 de FullCursos arrancaba suponiendo C; acá se enseña desde cero. Las advertencias de `-Wnarrowing`, `-Wuninitialized` y `-Woverflow` son reales de `g++` 13.

## R01-N02 · Entrada y salida: cin y string

```meta
tipo: tema
padre: R01-N01
precio: 10
criatura: goblin
temas: prog.entrada, prog.cadenas
```

### Crónica

En la ventanilla de pedidos, un guardia mecánico anota todo lo que le dicen en un libro enorme. Lyn, la mensajera de la Ciudadela, llega corriendo (siempre llega corriendo) y grita su pedido: —¡Dos ruedas dentadas!

El guardia anota «dos». Nada más. El resto de la frase se quedó esperando en el mostrador hasta que alguien lo leyera. Lyn le apuesta a Bron que el guardia está roto; Bron le apuesta que no. Gana Bron, pero no sabe por qué.

—Un programa que no escucha es una caja de música —dice {mentor}—: linda, pero siempre toca lo mismo. Enseñale a escuchar, Bron. Y a escuchar **la frase entera**, no solo la primera palabra.

### Objetivos

Leer datos del teclado con `std::cin`, guardar textos en `std::string`, leer
líneas completas con `std::getline`, detectar una lectura que falló y dar
formato a la salida (columnas y decimales).

### Antes de empezar

- Variables y tipos (Variables, tipos y operadores).

### Explicación

#### `std::cin`: leer del teclado
`std::cin` es la **entrada estándar**: lo que se escribe en la terminal. Con `>>`
("sacar de") guarda lo leído en una variable, y convierte solo al tipo de la
variable:
```cpp
int edad = 0;
std::cin >> edad;                 // espera un número
double precio = 0;
std::string nombre;
std::cin >> nombre >> precio;     // se pueden encadenar: "yerba 2500"
```
`>>` **saltea espacios y Enter** al principio y lee **hasta el próximo espacio**.
Por eso con `std::cin >> nombre` solo se lee **una palabra**.

#### `std::string`: textos que crecen solos
`std::string` (de `<string>`) guarda un texto de cualquier largo:
```cpp
std::string nombre = "Lima";
std::string completo = nombre + " de la Ciudadela";   // + une textos
nombre.size();        // cantidad de caracteres (4)
nombre.empty();       // ¿está vacío?
nombre[0];            // el primer carácter: 'K'
nombre == "Lima";     // comparar textos con ==
```
Ojo con `size()`: cuenta **bytes**, y una letra con tilde o una eñe ocupa 2 en
UTF-8. `"Ñandú".size()` da 7, no 5.

#### `std::getline`: leer la línea entera
Para leer un nombre con espacios o una frase, se usa `std::getline`, que lee
hasta el Enter:
```cpp
std::string frase;
std::getline(std::cin, frase);
```

#### La trampa de mezclar `>>` y `getline`
Después de `std::cin >> edad`, el Enter que escribiste **queda pendiente**. Un
`getline` que venga después lo encuentra y devuelve una línea vacía. La solución
es descartarlo:
```cpp
std::cin >> edad;
std::cin.ignore(10000, '\n');     // tirar todo hasta el Enter (inclusive)
std::getline(std::cin, frase);
```

#### Cuando la lectura falla
Si el programa espera un número y escribís `hola`, la lectura **falla**: la
variable queda en 0 y `cin` queda en estado de error (las lecturas siguientes
tampoco funcionan). Se detecta así:
```cpp
if (!(std::cin >> edad)) {
    std::cout << "Eso no es un número.\n";
    return 1;
}
```
`std::cin >> edad` "vale" verdadero si leyó bien y falso si falló.

#### Formato de la salida (`<iomanip>`)
| Manipulador | Qué hace |
|---|---|
| `std::setw(10)` | el **próximo** valor ocupa 10 lugares (para columnas) |
| `std::left` / `std::right` | alinear a la izquierda o a la derecha |
| `std::fixed << std::setprecision(2)` | siempre 2 decimales: `1234.50` |
| `std::boolalpha` | mostrar `true`/`false` en vez de `1`/`0` |

`setw` vale solo para el valor que sigue; `fixed`, `setprecision` y `left`
quedan puestos hasta que los cambies.

Ojo: `setw` cuenta **bytes**, igual que `size()`. Un texto con tildes o eñes
ocupa un byte más por cada una, y la columna se corre un lugar.

#### Probar un programa con entrada sin escribirla cada vez
En la terminal podés mandarle la entrada desde un archivo:
```bash
./programa < entrada.txt                    # Linux
programa.exe < entrada.txt                  # Windows (cmd)
printf 'Lima\n27\nsin miedo\n' | ./programa # Linux: la entrada escrita ahí mismo
```
Así funcionan las **entradas de ejemplo** de las misiones. En ZinjaI y
Code::Blocks se escribe en la consola que abren, o se le indica un archivo de
entrada en las opciones de ejecución.

> **Si venís de C.** `std::string` reemplaza a los `char[]`: no hay tamaño fijo
> ni riesgo de desbordar. `std::cin >> x` reemplaza a `scanf` (sin `&` ni `%d`) y
> `std::getline` a `fgets` (sin el `\n` final).

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**; las respuestas se escriben en la consola.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Entrada y salida: std::cin, std::string y getline.
 */
#include <iostream>
#include <iomanip>   // std::setw, std::fixed, std::setprecision
#include <string>

int main()
{
    std::string nombre;
    std::cout << "¿Cómo te llamás? ";
    std::cin >> nombre;                       // lee UNA palabra

    int edad = 0;
    std::cout << "¿Edad? ";
    if (!(std::cin >> edad)) {                // si no escribio un numero, la lectura falla
        std::cout << "\nEso no es un número.\n";
        return 1;
    }
    std::cin.ignore(10000, '\n');             // descartar el Enter que quedo pendiente

    std::string frase;
    std::cout << "Escribí tu lema: ";
    std::getline(std::cin, frase);            // lee la linea ENTERA, con espacios
    std::cout << "\n";

    std::cout << "--- ficha ---\n";
    std::cout << "Hola, " << nombre << ". Tenés " << edad << " años.\n";
    std::cout << "Tu nombre tiene " << nombre.size() << " letras.\n";
    std::cout << "Lema: \"" << frase << "\"\n";

    std::string saludo = "Bienvenida, " + nombre + "!";   // + une textos
    std::cout << saludo << "\n";

    // Formato: columnas con setw y decimales fijos con fixed + setprecision
    double precio = 1234.5;
    std::cout << "\n" << std::setw(10) << "Producto" << std::setw(10) << "Precio" << "\n";
    std::cout << std::setw(10) << "Tuerca" << std::setw(10) << std::fixed << std::setprecision(2) << precio << "\n";
    return 0;
}
```

### Entrada de ejemplo

```
Lima
27
un buen plano sirve mil veces
```

### Salida esperada

```
¿Cómo te llamás? ¿Edad? Escribí tu lema: 
--- ficha ---
Hola, Lima. Tenés 27 años.
Tu nombre tiene 4 letras.
Lema: "un buen plano sirve mil veces"
Bienvenida, Lima!

  Producto    Precio
    Tuerca   1234.50
```

### ¿Para qué sirve?

Casi todo programa de consola pregunta algo: un menú, un formulario de alta, una calculadora, un juego por turnos. Y casi todo programa que muestra datos necesita alinearlos en columnas y con decimales fijos: tickets, reportes, tablas de puntajes. Validar la entrada evita que un usuario distraído rompa el programa escribiendo letras donde iba un número.

### Errores habituales

**Ogro: el `getline` que no espera.** Después de `std::cin >> numero`, un
`getline` lee la línea vacía que quedó. Falta `std::cin.ignore(10000, '\n');`.

**Goblin: letras donde iba un número.** `std::cin >> edad` con `hola` falla: la
variable queda en 0 y todas las lecturas siguientes también fallan. Revisá
siempre la lectura con `if (!(std::cin >> edad))`.

**Ogro: `>>` corta en el espacio.** `std::cin >> nombre` con `Lima Vélez` guarda
solo `Lima`; `Vélez` queda esperando para la próxima lectura.

**Esqueleto: falta `#include <string>` o `<iomanip>`.**
```
main.cpp:6:10: error: ‘setw’ is not a member of ‘std’
main.cpp:1:1: note: ‘std::setw’ is defined in header ‘<iomanip>’; did you forget to ‘#include <iomanip>’?
```

**Goblin: comillas simples para un texto.** `'Lima'` no es un texto: las comillas
simples son para **un** carácter. Los textos van entre comillas dobles.

### Micro-misión R01-N02-P1 · La frase entera

```meta
lugar: La ventanilla de pedidos
personajes: Lyn, Bron, Gheco
carta: getline | std::cin >> lee UNA palabra · std::getline(std::cin, texto) lee la línea entera
recompensa: xp 10, oro 10
```

#### Escena
Lyn llega corriendo a la ventanilla (siempre llega corriendo) y grita su pedido: **«Dos ruedas dentadas»**. El guardia mecánico anota… «Dos». Nada más.
Lyn le apuesta a Bron que el guardia está roto.

#### Gheco sugiere
Para **leer** lo que se escribe con el teclado se usa `std::cin` («si-in»), con las flechitas al revés, `>>`, como si el dato entrara a la variable:

```cpp
int edad;
std::cin >> edad;
```

Para textos se usa el tipo `std::string`. Pero `std::cin >>` corta en el primer espacio: con «Ana María» lee solo «Ana».

Para leer una línea entera, con espacios, se usa `std::getline(std::cin, texto);`.

#### Desafío
Leé el pedido entero.

#### Pasos
1. Buscá `std::cin >> pedido;`: `>>` lee solo hasta el primer espacio.
2. Cambiala por `std::getline(std::cin, pedido);` (lee la línea entera).
3. Tocá **Ejecutar**. Tiene que salir `Pedido: Dos ruedas dentadas`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

int main()
{
    std::string pedido;
    std::cin >> pedido;
    std::cout << "Pedido: " << pedido << "\n";
    return 0;
}
```

#### Entrada
```
Dos ruedas dentadas
```

#### Salida esperada
```
Pedido: Dos ruedas dentadas
```

#### Solución
```cpp
#include <iostream>
#include <string>

int main()
{
    std::string pedido;
    std::getline(std::cin, pedido);
    std::cout << "Pedido: " << pedido << "\n";
    return 0;
}
```

#### Al superarla
El guardia anota «Dos ruedas dentadas» y Lyn pierde la apuesta. Bron gana, pero no sabe bien por qué.

#### Imagen
- Una ventanilla de bronce con un guardia mecánico que escribe en un libro enorme.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) grita su pedido con las manos en la boca.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) espera con los brazos cruzados.

### Micro-misión R01-N02-P2 · Cantidad por precio

```meta
lugar: La ventanilla de pedidos
personajes: Bron, Oto
carta: Leer números | std::cin >> a >> b; lee dos números separados por espacio · el tipo de la variable dice qué se lee
recompensa: xp 10, oro 10
```

#### Escena
Oto, el cocinero del comedor, pide ollas nuevas: escribe en la ventanilla la cantidad y el precio de cada una. El guardia tiene que calcular el total, pero se olvida de leer el precio.

#### Gheco sugiere
Un mismo `std::cin` puede leer varios valores seguidos, encadenando `>>`. Los lee en orden, separados por espacios o Enter:

```cpp
int dia, mes;
std::cin >> dia >> mes;
```

#### Desafío
Leé también el precio y mostrá el total.

#### Pasos
1. Buscá `std::cin >> cantidad;`.
2. Agregale `>> precio` antes del `;`. Queda: `std::cin >> cantidad >> precio;`
3. Tocá **Ejecutar**. Tiene que salir `3 x 250 = 750`.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    int cantidad = 0;
    int precio = 0;
    std::cin >> cantidad;
    std::cout << cantidad << " x " << precio << " = " << cantidad * precio << "\n";
    return 0;
}
```

#### Entrada
```
3 250
```

#### Salida esperada
```
3 x 250 = 750
```

#### Solución
```cpp
#include <iostream>

int main()
{
    int cantidad = 0;
    int precio = 0;
    std::cin >> cantidad >> precio;
    std::cout << cantidad << " x " << precio << " = " << cantidad * precio << "\n";
    return 0;
}
```

#### Al superarla
Tres ollas a 250: 750. Oto paga con monedas que huelen a guiso.

#### Imagen
- La ventanilla de pedidos con un recibo que dice «3 x 250 = 750».
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto con un engranaje bordado, delantal con manchas violetas, cucharón de bronce) cuenta monedas con el cucharón bajo el brazo.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sella el recibo.

### Micro-misión R01-N02-P3 · El menú de Oto

```meta
lugar: La ventanilla de pedidos
personajes: Oto, Lima
carta: Formato | #include <iomanip> · std::setw(n) da ancho a la próxima cosa · std::left alinea a la izquierda · std::fixed << std::setprecision(2) muestra 2 decimales
recompensa: xp 15, oro 15
```

#### Escena
Oto quiere colgar el menú del día en la ventanilla, con los precios en columna y siempre con dos decimales. Le sale todo amontonado.
Lima le mide las columnas con la lupa: —Así no se puede leer.

#### Gheco sugiere
Para armar una tabla prolija, `<iomanip>` trae herramientas que se mandan a `std::cout` antes del dato:

- `std::setw(10)` hace que el **próximo** dato ocupe 10 lugares.
- `std::left` lo pega a la izquierda (si no, va a la derecha).
- `std::fixed << std::setprecision(2)` muestra los decimales con exactamente 2 cifras: `3` se ve `3.00`.

```cpp
std::cout << std::left << std::setw(8) << "Ana" << 15 << "\n";
```

Ojo: `setw` vale solo para el dato que viene justo después; las otras quedan puestas.

#### Desafío
Dale ancho a la columna de los nombres y dos decimales a los precios.

#### Pasos
1. Arriba de los tres `std::cout`, agregá: `std::cout << std::fixed << std::setprecision(2);` (dos decimales siempre).
2. En cada línea, después de `std::cout`, agregá `<< std::left << std::setw(10)` antes del nombre.
3. Ejemplo: `std::cout << std::left << std::setw(10) << "Guiso" << 12.5 << "\n";`
4. En la del pan, cambiá `3` por `3.0`.
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <iomanip>

int main()
{
    std::cout << "Guiso" << 12.5 << "\n";
    std::cout << "Pan" << 3 << "\n";
    std::cout << "Sopa" << 8.75 << "\n";
    return 0;
}
```

#### Salida esperada
```
Guiso     12.50
Pan       3.00
Sopa      8.75
```

#### Solución
```cpp
#include <iostream>
#include <iomanip>

int main()
{
    std::cout << std::fixed << std::setprecision(2);
    std::cout << std::left << std::setw(10) << "Guiso" << 12.5 << "\n";
    std::cout << std::left << std::setw(10) << "Pan" << 3.0 << "\n";
    std::cout << std::left << std::setw(10) << "Sopa" << 8.75 << "\n";
    return 0;
}
```

#### Al superarla
El menú queda prolijo como un reloj. Lima lo aprueba con un gesto, y Oto lo cuelga torcido.

#### Imagen
- Un pizarrón de menú con tres platos en columna y sus precios alineados con dos decimales.
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto con un engranaje bordado, delantal con manchas violetas, cucharón de bronce) cuelga el pizarrón un poco torcido.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) lo endereza con la punta de la lima.

### Micro-misión R01-N02-P4 · El registro de la puerta

```meta
lugar: La ventanilla de pedidos
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R01-N02-M1
```

#### Escena
En la puerta de la Ciudadela, el guardia anota solo la primera palabra del nombre. Lyn llega corriendo:
—¡Me anotó «Lyn» y nada más! Hacé un registro que escuche la frase entera.

#### Gheco sugiere
`std::getline(std::cin, nombre)` lee la línea completa, con espacios.

Un `std::string` sabe cosas de sí mismo:

- `nombre.size()` dice cuántos caracteres tiene;
- `nombre[0]` es el primer carácter (la inicial): se cuenta desde 0.

#### Desafío
Pedí el **nombre completo** (con espacios) y el **oficio** de quien entra a la
Ciudadela. Mostrá el registro, la cantidad de caracteres del nombre y la inicial.

**Para superarla:**
- Lee líneas completas con `std::getline`.
- Muestra el registro, el largo y la inicial con `nombre[0]`.

#### Pasos
1. Borrá el comentario. Escribí `std::string nombre;` y `std::string oficio;`
2. Pedí: `std::cout << "Nombre completo: ";` y `std::getline(std::cin, nombre);`
3. Igual con `"Oficio: "` y `oficio`. Después `std::cout << "\n";`
4. Mostrá: `"Registrado: " << nombre << " (" << oficio << ")\n"`
5. `"Letras del nombre (con espacios): " << nombre.size()` y `"Inicial: " << nombre[0]`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
Lima Valdez
artífice aprendiz
```

#### Salida esperada
```
Nombre completo: Oficio: 
Registrado: Lima Valdez (artífice aprendiz)
Letras del nombre (con espacios): 11
Inicial: L
```

#### Solución
```cpp
// Mision 1 - El registro de la puerta: nombre completo y oficio.
#include <iostream>
#include <string>

int main()
{
    std::string nombre;
    std::string oficio;
    std::cout << "Nombre completo: ";
    std::getline(std::cin, nombre);
    std::cout << "Oficio: ";
    std::getline(std::cin, oficio);
    std::cout << "\n";
    std::cout << "Registrado: " << nombre << " (" << oficio << ")\n";
    std::cout << "Letras del nombre (con espacios): " << nombre.size() << "\n";
    std::cout << "Inicial: " << nombre[0] << "\n";
    return 0;
}
```

#### Al superarla
El registro anota el nombre completo de Lyn. Ella lo lee dos veces y sale corriendo, conforme.

#### Imagen
- Una ventanilla de bronce con un libro de registro enorme abierto.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes) se apoya en la ventanilla; Bron escribe en el libro.

### Micro-misión R01-N02-P5 · La balanza del mercado

```meta
lugar: La ventanilla de pedidos
personajes: Bron, Gheco, Oto
recompensa: xp 10, monedas 4
antes: R01-N02-M2
```

#### Escena
Oto compra ingredientes en el mercado y quiere la cuenta con los centavos bien puestos.
—Y si alguien me dice un precio con letras, que no me cobre cualquier cosa.

#### Gheco sugiere
¿Qué pasa si alguien escribe letras donde iba un número? `std::cin` falla y queda en error. Se puede preguntar justo después de leer:

```cpp
std::cin >> precio;
if (!std::cin) {
    std::cout << "Eso no es un número\n";
    return 1;
}
```

`!std::cin` quiere decir «la lectura falló». `return 1;` termina el programa avisando que algo salió mal.

Para el total con dos decimales: `std::fixed << std::setprecision(2)`.

#### Desafío
Pedí un producto (puede tener espacios), su precio y la cantidad. Mostrá la
cuenta con **2 decimales fijos**. Si el precio o la cantidad no son números,
avisá y terminá con `return 1`.

**Para superarla:**
- Lee el producto con `getline` y los números con `>>`.
- Revisa que las lecturas numéricas no fallen.
- Muestra el total con `std::fixed` y `std::setprecision(2)`.

#### Pasos
1. Borrá el comentario. Escribí `std::string producto;`, `double precio = 0;` e `int cantidad = 0;`
2. Pedí el producto: `std::cout << "Producto: ";` y `std::getline(std::cin, producto);`
3. El precio: `std::cout << "Precio: ";` y `if (!(std::cin >> precio)) {` → `std::cout << "\nPrecio inválido.\n";` y `return 1;` `}`
4. Igual con la cantidad (`"Cantidad: "` y `"\nCantidad inválida.\n"`).
5. `std::cout << "\n" << std::fixed << std::setprecision(2);`
6. `std::cout << cantidad << " x " << producto << " a $" << precio << " = $" << precio * cantidad << "\n";`
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <iomanip>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
tornillos de bronce
12.5
8
```

#### Salida esperada
```
Producto: Precio: Cantidad: 
8 x tornillos de bronce a $12.50 = $100.00
```

#### Solución
```cpp
// Mision 2 - La balanza: leer precio y cantidad y mostrar el total con 2 decimales.
#include <iostream>
#include <iomanip>
#include <string>

int main()
{
    std::string producto;
    double precio = 0;
    int cantidad = 0;
    std::cout << "Producto: ";
    std::getline(std::cin, producto);
    std::cout << "Precio: ";
    if (!(std::cin >> precio)) {
        std::cout << "\nPrecio inválido.\n";
        return 1;
    }
    std::cout << "Cantidad: ";
    if (!(std::cin >> cantidad)) {
        std::cout << "\nCantidad inválida.\n";
        return 1;
    }
    std::cout << "\n" << std::fixed << std::setprecision(2);
    std::cout << cantidad << " x " << producto << " a $" << precio << " = $" << precio * cantidad << "\n";
    return 0;
}
```

#### Al superarla
La cuenta sale con los centavos justos. Oto paga y se lleva una bolsa de cebollas.

#### Imagen
- Una balanza de mercado de bronce con una bolsa de cebollas en un platillo.
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto, delantal con manchas violetas) mira la cuenta; Bron pesa.

### Micro-misión R01-N02-P6 · La tabla de materiales

```meta
lugar: El almacén de piezas
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R01-N02-M3
```

#### Escena
Lima trae la lista de materiales escrita de corrido, en una sola línea.
—Pasala a una tabla. Los nombres a la izquierda, los números a la derecha, y el total abajo.

#### Gheco sugiere
Leé los tres pares encadenando `>>`: nombre, cantidad, nombre, cantidad…

Para la tabla, dos anchos distintos:

- el nombre con `std::left << std::setw(12)` (pegado a la izquierda);
- la cantidad con `std::right << std::setw(8)` (pegada a la derecha, así los números quedan alineados por las unidades).

#### Desafío
Leé tres materiales con su cantidad, todos en una línea (`hierro 40 cobre 15
zinc 7`). Mostrá una tabla: el nombre alineado a la izquierda en 12 lugares y la
cantidad a la derecha en 8. Al final, el total. (Usá nombres sin tildes: `setw` cuenta bytes.)

**Para superarla:**
- Encadena las lecturas con `>>`.
- Alinea con `std::setw`, `std::left` y `std::right`.
- Muestra el total.

#### Pasos
1. Borrá el comentario. Escribí `std::string m1, m2, m3;` e `int c1 = 0, c2 = 0, c3 = 0;`
2. Pedí: `std::cout << "Tres materiales con su cantidad (nombre cantidad): ";` y `std::cin >> m1 >> c1 >> m2 >> c2 >> m3 >> c3;`. Después `std::cout << "\n";`
3. El título: `std::cout << std::left << std::setw(12) << "Material" << std::right << std::setw(8) << "Cant." << "\n";`
4. Una fila por material con el mismo formato: `<< m1 <<` … `<< c1 <<`.
5. El total: igual, con `"TOTAL"` y `c1 + c2 + c3`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <iomanip>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
hierro 40 cobre 15 zinc 7
```

#### Salida esperada
```
Tres materiales con su cantidad (nombre cantidad): 
Material       Cant.
hierro            40
cobre             15
zinc               7
TOTAL             62
```

#### Solución
```cpp
// Mision 3 - La tabla de materiales, alineada con setw.
#include <iostream>
#include <iomanip>
#include <string>

int main()
{
    std::string m1, m2, m3;
    int c1 = 0, c2 = 0, c3 = 0;
    std::cout << "Tres materiales con su cantidad (nombre cantidad): ";
    std::cin >> m1 >> c1 >> m2 >> c2 >> m3 >> c3;
    std::cout << "\n";
    std::cout << std::left << std::setw(12) << "Material" << std::right << std::setw(8) << "Cant." << "\n";
    std::cout << std::left << std::setw(12) << m1 << std::right << std::setw(8) << c1 << "\n";
    std::cout << std::left << std::setw(12) << m2 << std::right << std::setw(8) << c2 << "\n";
    std::cout << std::left << std::setw(12) << m3 << std::right << std::setw(8) << c3 << "\n";
    std::cout << std::left << std::setw(12) << "TOTAL" << std::right << std::setw(8) << c1 + c2 + c3 << "\n";
    return 0;
}
```

#### Al superarla
La tabla queda alineada al milímetro. Lima la pega en la puerta del almacén.

#### Imagen
- Una puerta de almacén con una tabla de materiales prolija pegada, y lingotes de hierro, cobre y zinc apilados.
- Lima pega la tabla; Bron acomoda los lingotes.

### Encargo R01-N02-E1 · La deuda del club

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

El club del barrio quiere un programa para calcular deudas. Pedí el nombre del
socio (con espacios), la cuota mensual y los meses adeudados. Mostrá la deuda, un
recargo del 10%, el total y cuánto sería cada una de 3 cuotas, todo con 2
decimales.

#### Criterio de aprobación

- Lee el nombre con `getline` y los números con `>>`.
- Calcula deuda, recargo, total y cuotas.
- Muestra 2 decimales fijos.

#### Entrada de ejemplo

```
Ana Gómez
4500
3
```

#### Salida esperada

```
Socio: Cuota mensual: Meses adeudados: 
Socio: Ana Gómez
Deuda: $13500.00
Recargo (10%): $1350.00
Total: $14850.00
En 3 cuotas de: $4950.00
```

#### Solución de referencia

```cpp
// Encargo del Gremio - La cuota del club: total, en cuotas y con recargo.
#include <iostream>
#include <iomanip>
#include <string>

int main()
{
    std::string socio;
    double cuota = 0;
    int meses = 0;
    std::cout << "Socio: ";
    std::getline(std::cin, socio);
    std::cout << "Cuota mensual: ";
    std::cin >> cuota;
    std::cout << "Meses adeudados: ";
    std::cin >> meses;
    std::cout << "\n" << std::fixed << std::setprecision(2);
    double deuda = cuota * meses;
    double recargo = deuda * 0.1;
    std::cout << "Socio: " << socio << "\n";
    std::cout << "Deuda: $" << deuda << "\n";
    std::cout << "Recargo (10%): $" << recargo << "\n";
    std::cout << "Total: $" << deuda + recargo << "\n";
    std::cout << "En 3 cuotas de: $" << (deuda + recargo) / 3 << "\n";
    return 0;
}
```

#### Pruebas

##### Sin deuda
```entrada
Bruno Díaz
5000
0
```
```salida
Socio: Cuota mensual: Meses adeudados:
Socio: Bruno Díaz
Deuda: $0.00
Recargo (10%): $0.00
Total: $0.00
En 3 cuotas de: $0.00
```

##### Cuota con decimales
```entrada
Celi Ruiz
3333.33
2
```
```salida
Socio: Cuota mensual: Meses adeudados:
Socio: Celi Ruiz
Deuda: $6666.66
Recargo (10%): $666.67
Total: $7333.33
En 3 cuotas de: $2444.44
```

### Prueba del sello

#### ¿Qué diferencia hay entre `std::cin >> s` y `std::getline(std::cin, s)`?

`>>` lee una palabra (corta en el espacio); `getline` lee la línea entera, con espacios.

#### ¿Por qué a veces un `getline` "no espera" y devuelve vacío?

Porque quedó pendiente el Enter de un `>>` anterior. Se descarta con `std::cin.ignore(10000, '\n')`.

#### ¿Cómo sabés si el usuario escribió algo que no era un número?

La lectura falla: `if (!(std::cin >> x))` lo detecta.

#### ¿Cuánto da `std::string("Ñandú").size()`? ¿Por qué no 5?

7: `size()` cuenta bytes, y la Ñ y la ú ocupan 2 bytes cada una en UTF-8.

#### ¿Cómo mostrás siempre 2 decimales?

Con `std::cout << std::fixed << std::setprecision(2)`, de `<iomanip>`.

### Soluciones (docente)

Material original: `03-C++/02-EntradaSalida`, ampliado con validación de la lectura y `<iomanip>`. Las entradas de ejemplo se prueban con `./programa < entrada.txt`.

## R01-N03 · Decisiones

```meta
tipo: tema
padre: R01-N02
precio: 10
criatura: ogro
temas: prog.condicionales
```

### Crónica

El canal que pasa por el comedor de la Ciudadela tiene tres compuertas, y cada una se abre según cuánto llovió. Bron no entiende la tabla de las compuertas y las abre todas «por las dudas».

El comedor se inunda. Oto, el cocinero, sale con el agua por las rodillas y el cucharón en alto, salvando la olla del guiso. —¡Receta que se respeta, guiso que no falla! —grita, y nadie entiende qué tiene que ver, pero todos asienten.

—Una máquina que no decide abre todas las compuertas —dice {mentor}, escurriéndose las mangas—. Hay que escribir **qué hacer si** pasa algo, y **qué hacer si no**. Y en qué orden se preguntan las cosas.

### Objetivos

Tomar decisiones con `if`, `else if` y `else`; combinar condiciones con `&&`, `||`
y `!`; elegir entre valores fijos con `switch`; y usar el operador ternario para
decisiones cortas.

### Antes de empezar

- Variables, operadores y `std::string` (nodos anteriores).

### Explicación

#### `if`, `else if`, `else`
```cpp
if (energia == 0) {
    std::cout << "Apagado.\n";
} else if (energia < 30) {
    std::cout << "Batería baja.\n";
} else {
    std::cout << "Listo.\n";
}
```
Se evalúan las condiciones **en orden** y se ejecuta **solo el primer bloque**
cuya condición sea verdadera. El `else` final atrapa todo lo demás. Por eso el
orden importa: si pusieras `energia < 30` antes que `energia == 0`, el 0 entraría
en "batería baja".

Usá **siempre llaves**, aunque el bloque tenga una sola línea: evita errores
cuando después agregás otra.

#### Comparar
| Operador | Significa |
|---|---|
| `==` | igual (¡dos signos!) |
| `!=` | distinto |
| `<` `<=` `>` `>=` | menor, menor o igual, mayor, mayor o igual |

Cada comparación da un `bool`: `true` o `false`. Los `std::string` también se
comparan con `==` y `!=`.

#### Combinar condiciones
| Operador | Significa | Verdadero si… |
|---|---|---|
| `&&` | y | **las dos** son verdaderas |
| `\|\|` | o | **al menos una** es verdadera |
| `!` | no | la condición es falsa |

`&&` y `||` son **perezosos**: si con la primera parte ya se sabe el resultado, la
segunda no se evalúa. `b != 0 && a / b > 2` nunca divide por cero.

Un rango se escribe con dos comparaciones: `0 <= x && x <= 100`. **No** existe
`0 <= x <= 100` (compila, pero hace otra cosa).

#### `switch`: elegir entre valores fijos
Cuando comparás **una** variable entera o `char` contra varios valores:
```cpp
switch (orden) {
case 'a':
    std::cout << "avanzar\n";
    break;          // termina el switch
case 'g':
case 'G':           // dos valores, el mismo código
    std::cout << "girar\n";
    break;
default:            // si no coincidió ninguno
    std::cout << "orden desconocida\n";
}
```
Sin `break`, la ejecución **sigue** con el `case` de abajo. `g++` avisa con
`-Wimplicit-fallthrough`. `switch` **no** funciona con `std::string`: para textos
se usa `if`.

#### El operador ternario
Para decisiones cortas que producen un valor:
```cpp
std::cout << (energia >= 30 ? "operativo" : "en reposo");
int precio = es_socio ? 400 : 800;
```
Se lee: "¿condición? entonces esto : si no, esto otro".

> **Si venís de C.** Todo es igual, salvo que en C++ las condiciones son `bool`
> de verdad y los `std::string` se comparan con `==` (en C había que usar
> `strcmp`).

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**; las respuestas se escriben en la consola.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Decisiones: if / else, operadores logicos y switch.
 */
#include <iostream>

int main()
{
    int energia = 0;
    std::cout << "Energía del autómata (0 a 100): ";
    std::cin >> energia;
    std::cout << "\n";

    // if / else if / else: se ejecuta SOLO el primer bloque cuya condicion es verdadera
    if (energia < 0 || energia > 100) {
        std::cout << "Valor imposible.\n";
        return 1;
    } else if (energia == 0) {
        std::cout << "Apagado.\n";
    } else if (energia < 30) {
        std::cout << "Batería baja: volvé al taller.\n";
    } else {
        std::cout << "Listo para trabajar.\n";
    }

    // && (y), || (o), ! (no)
    bool de_noche = true;
    if (energia >= 50 && !de_noche) {
        std::cout << "Puede salir a patrullar.\n";
    } else {
        std::cout << "Se queda en la torre.\n";
    }

    // switch: elegir entre valores fijos de un entero o un caracter
    char orden = 'g';
    std::cout << "Orden '" << orden << "': ";
    switch (orden) {
    case 'a':
        std::cout << "avanzar\n";
        break;                 // sin break, sigue con el case de abajo
    case 'g':
    case 'G':                  // varios case pueden compartir el mismo codigo
        std::cout << "girar\n";
        break;
    default:
        std::cout << "orden desconocida\n";
    }

    // Operador ternario: condicion ? si_verdadero : si_falso
    std::cout << "Estado: " << (energia >= 30 ? "operativo" : "en reposo") << "\n";
    return 0;
}
```

### Entrada de ejemplo

```
45
```

### Salida esperada

```
Energía del autómata (0 a 100): 
Listo para trabajar.
Se queda en la torre.
Orden 'g': girar
Estado: operativo
```

### ¿Para qué sirve?

Toda regla de negocio es una decisión: si el cliente es socio, descuento; si el stock baja de 10, avisar; si la contraseña es incorrecta tres veces, bloquear. En un juego, cada colisión, cada tecla y cada condición de victoria es un `if`. Escribir condiciones claras y en el orden correcto es lo que separa un programa que "casi anda" de uno que anda siempre.

### Errores habituales

**Ogro: `=` en vez de `==`.** `if (vida = 0)` **asigna** 0 y la condición es falsa
siempre. `g++` avisa:
```
main.cpp:5:37: warning: suggest parentheses around assignment used as truth value [-Wparentheses]
```

**Ogro: el `break` olvidado.**
```
main.cpp:7:26: warning: this statement may fall through [-Wimplicit-fallthrough=]
```

**Ogro: el `;` después del `if`.** `if (vida > 0);` termina el `if` ahí, así que el bloque de abajo se ejecuta **siempre**.
```
main.cpp:5:17: warning: suggest braces around empty body in an ‘if’ statement [-Wempty-body]
```

**Ogro: el orden de los `else if`.** Si la condición más general va primero, las
de abajo nunca se alcanzan. Ordená de la más específica a la más general.

**Ogro: `0 <= x <= 100`.** Compila, pero compara `(0 <= x)` (que da 0 o 1) con 100, y eso siempre es verdadero. Escribí `0 <= x && x <= 100`.

### Micro-misión R01-N03-P1 · Las tres compuertas

```meta
lugar: Las compuertas del canal
personajes: Bron, Oto, Tesla
carta: if / else if | se prueban en orden y entra en la PRIMERA que se cumple · la más exigente va primero
recompensa: xp 10, oro 10
```

#### Escena
Las compuertas del canal se abren según cuánto llovió: más de 50 mm, tres; más de 20, dos; algo de lluvia, una; nada, ninguna. Bron programó la tabla y, con 35 mm, abrió una sola.
El comedor de Oto se inunda igual, porque Bron después abrió todas «por las dudas».

#### Gheco sugiere
Con `if` el programa **decide**: hace algo solo si una condición es verdad. Con `else if` se encadenan varias:

```cpp
if (nota >= 9) {
    std::cout << "Excelente\n";
} else if (nota >= 6) {
    std::cout << "Aprobado\n";
} else {
    std::cout << "A recuperar\n";
}
```

C++ prueba en orden y entra en la **primera** que se cumple; las demás ni las mira. Por eso el orden importa: si la condición más fácil va primero, atrapa todo y las otras nunca llegan. Poné primero la más exigente.

#### Desafío
Ordená las condiciones para que cada lluvia abra las compuertas que corresponden.

#### Pasos
1. Las condiciones están al revés, y `lluvia > 0` atrapa todo.
2. Cambiá el primer `if` por `if (lluvia > 50)` con `"Abrir tres compuertas\n"`.
3. Dejá el `else if (lluvia > 20)` como está.
4. Cambiá el otro `else if` por `else if (lluvia > 0)` con `"Abrir una compuerta\n"`.
5. Tocá **Ejecutar**. Tiene que salir `Abrir dos compuertas`.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    int lluvia = 0;
    std::cin >> lluvia;
    if (lluvia > 0) {
        std::cout << "Abrir una compuerta\n";
    } else if (lluvia > 20) {
        std::cout << "Abrir dos compuertas\n";
    } else if (lluvia > 50) {
        std::cout << "Abrir tres compuertas\n";
    } else {
        std::cout << "No abrir ninguna\n";
    }
    return 0;
}
```

#### Entrada
```
35
```

#### Salida esperada
```
Abrir dos compuertas
```

#### Solución
```cpp
#include <iostream>

int main()
{
    int lluvia = 0;
    std::cin >> lluvia;
    if (lluvia > 50) {
        std::cout << "Abrir tres compuertas\n";
    } else if (lluvia > 20) {
        std::cout << "Abrir dos compuertas\n";
    } else if (lluvia > 0) {
        std::cout << "Abrir una compuerta\n";
    } else {
        std::cout << "No abrir ninguna\n";
    }
    return 0;
}
```

#### Al superarla
Con 35 mm se abren dos compuertas, y el agua baja del comedor. Oto sale con la olla en alto: —¡Receta que se respeta, guiso que no falla!

#### Imagen
- Un canal de piedra con tres compuertas de bronce; dos abiertas y una cerrada.
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto con un engranaje bordado, delantal con manchas violetas, cucharón de bronce) con el agua por las rodillas, levantando una olla.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) baja una palanca, avergonzado.

### Micro-misión R01-N03-P2 · El punto del guiso

```meta
lugar: El comedor de los artífices
personajes: Oto, Bron
carta: && y || | && pide que se cumplan LAS DOS · || alcanza con UNA · «entre 80 y 95» es t >= 80 && t <= 95
recompensa: xp 10, oro 10
```

#### Escena
El guiso de Oto está listo entre 80 y 95 grados, ni uno más ni uno menos. Bron le armó un termómetro que dice «listo» con 120 grados, y el guiso sale violeta.

#### Gheco sugiere
Para pedir dos cosas a la vez se juntan las condiciones:

- `&&` es «**y**»: las dos tienen que ser verdad.
- `||` es «**o**»: alcanza con que una sea verdad.

«Entre 10 y 20» son dos condiciones que se tienen que cumplir juntas: `x >= 10 && x <= 20`. Con `||` alcanzaría con una, y casi cualquier número cumpliría alguna.

#### Desafío
Corregí la condición del termómetro.

#### Pasos
1. Buscá `grados >= 80 || grados <= 95`.
2. Cambiá `||` por `&&`, porque tienen que cumplirse las dos.
3. Tocá **Ejecutar**. Tiene que salir `Todavia no`.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    int grados = 0;
    std::cin >> grados;
    if (grados >= 80 || grados <= 95) {
        std::cout << "El guiso esta listo\n";
    } else {
        std::cout << "Todavia no\n";
    }
    return 0;
}
```

#### Entrada
```
120
```

#### Salida esperada
```
Todavia no
```

#### Solución
```cpp
#include <iostream>

int main()
{
    int grados = 0;
    std::cin >> grados;
    if (grados >= 80 && grados <= 95) {
        std::cout << "El guiso esta listo\n";
    } else {
        std::cout << "Todavia no\n";
    }
    return 0;
}
```

#### Al superarla
Con 120 grados el termómetro dice «todavía no», y Oto baja el fuego. El guiso vuelve a ser marrón.

#### Imagen
- Una olla enorme con un termómetro de bronce clavado que marca 120.
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto con un engranaje bordado, delantal con manchas violetas, cucharón de bronce) sopla el guiso, preocupado.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) ajusta el termómetro.

### Micro-misión R01-N03-P3 · Las torres de Lyn

```meta
lugar: La plaza de las torres
personajes: Lyn, Lima
carta: switch | elige por un valor exacto (un entero o un char) · cada case termina con break · sin break sigue de largo
recompensa: xp 10, oro 10
```

#### Escena
Lyn reparte cartas según la letra de la torre: `a`, la del reloj; `b`, la de las poleas; `c`, la de los vitrales. Con la letra `a`, el programa la manda a las tres torres. Lyn corre igual, pero llega agotada.

#### Gheco sugiere
`switch` sirve cuando una variable puede valer varias opciones fijas, como un menú:

```cpp
switch (letra) {
    case 's':
        std::cout << "sí\n";
        break;
    case 'n':
        std::cout << "no\n";
        break;
    default:
        std::cout << "?\n";
}
```

C++ salta al `case` que coincide y ejecuta desde ahí **hacia abajo**, hasta encontrar un `break;`, que lo hace salir. Sin `break`, sigue de largo por los `case` de abajo. `default` es para cuando no coincide ninguno. Los caracteres van entre comillas simples.

`char` guarda **un** carácter, entre comillas simples: `char torre = 's';`.

#### Desafío
Agregá lo que falta para que cada letra mande a una sola torre.

#### Pasos
1. Debajo de `std::cout << "Torre del reloj\n";` agregá `break;`
2. Debajo de `std::cout << "Torre de las poleas\n";` agregá `break;`
3. Tocá **Ejecutar**. Tiene que salir solo `Torre del reloj`.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    char torre = ' ';
    std::cin >> torre;
    switch (torre) {
    case 'a':
        std::cout << "Torre del reloj\n";
    case 'b':
        std::cout << "Torre de las poleas\n";
    case 'c':
        std::cout << "Torre de los vitrales\n";
        break;
    default:
        std::cout << "Esa torre no existe\n";
    }
    return 0;
}
```

#### Entrada
```
a
```

#### Salida esperada
```
Torre del reloj
```

#### Solución
```cpp
#include <iostream>

int main()
{
    char torre = ' ';
    std::cin >> torre;
    switch (torre) {
    case 'a':
        std::cout << "Torre del reloj\n";
        break;
    case 'b':
        std::cout << "Torre de las poleas\n";
        break;
    case 'c':
        std::cout << "Torre de los vitrales\n";
        break;
    default:
        std::cout << "Esa torre no existe\n";
    }
    return 0;
}
```

#### Al superarla
Una carta, una torre. Lyn llega a la del reloj en un minuto y le sobra tiempo para apostar contra el reloj.

#### Imagen
- Tres torres de la Ciudadela con letras a, b y c pintadas en la base.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) corre con un bolso de cartas.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) anota los tiempos con su lupa.

### Micro-misión R01-N03-P4 · La puerta de la torre

```meta
lugar: La torre del reloj
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R01-N03-M1
```

#### Escena
La puerta de la torre solo se abre con nivel 5 o más y con llave. Tesla quiere que diga exactamente qué te falta.
—No me sirve un «no». Quiero saber por qué.

#### Gheco sugiere
Con dos condiciones (nivel y llave) hay cuatro combinaciones posibles: las dos bien, falta la llave, falta el nivel, falta todo. Cubrilas con `if` / `else if` / `else`, empezando por «las dos bien» (`&&`).

Para la llave leés un texto (`si` o `no`) y comparás. Con `std::string`, `==` sí compara las letras: `llave == "si"`.

`bool` guarda verdadero o falso: `bool tiene_llave = (llave == "si");` queda en `true` si la comparación se cumple.

#### Desafío
La puerta de la torre se abre solo si tenés **nivel 5 o más** y **llave**. Pedí el
nivel y si tenés llave (`si`/`no`) y mostrá uno de cuatro mensajes: se abre, te
falta la llave, la puerta no reconoce tu nivel (tenés llave pero no nivel), o te
falta todo.

**Para superarla:**
- Combina condiciones con `&&`.
- Cubre los cuatro casos con `if`/`else if`/`else`.

#### Pasos
1. Borrá el comentario. Escribí `int nivel = 0;` y `std::string llave;`
2. Pedí: `"Nivel: "` → `std::cin >> nivel;` y `"¿Tenés llave? (si/no): "` → `std::cin >> llave;`. Después `std::cout << "\n";`
3. `bool tiene_llave = (llave == "si");`
4. `if (nivel >= 5 && tiene_llave)` → `"La puerta se abre.\n"`; `else if (nivel >= 5)` → `"Te falta la llave.\n"`.
5. `else if (tiene_llave)` → `"La llave gira, pero la puerta no reconoce a alguien de nivel " << nivel << ".\n"`.
6. `else` → `"Volvé cuando seas más fuerte y tengas la llave.\n"`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
3
si
```

#### Salida esperada
```
Nivel: ¿Tenés llave? (si/no): 
La llave gira, pero la puerta no reconoce a alguien de nivel 3.
```

#### Solución
```cpp
// Mision 1 - La puerta de la torre: pide nivel y llave.
#include <iostream>
#include <string>

int main()
{
    int nivel = 0;
    std::string llave;
    std::cout << "Nivel: ";
    std::cin >> nivel;
    std::cout << "¿Tenés llave? (si/no): ";
    std::cin >> llave;
    std::cout << "\n";
    bool tiene_llave = (llave == "si");
    if (nivel >= 5 && tiene_llave) {
        std::cout << "La puerta se abre.\n";
    } else if (nivel >= 5) {
        std::cout << "Te falta la llave.\n";
    } else if (tiene_llave) {
        std::cout << "La llave gira, pero la puerta no reconoce a alguien de nivel " << nivel << ".\n";
    } else {
        std::cout << "Volvé cuando seas más fuerte y tengas la llave.\n";
    }
    return 0;
}
```

#### Al superarla
Bron prueba los cuatro casos y la puerta contesta distinto en cada uno. Tesla la deja así.

#### Imagen
- Una puerta redonda de bronce en la base de una torre, con una cerradura y un medidor de nivel.
- Bron sostiene una llave; Tesla ajusta el medidor.

### Micro-misión R01-N03-P5 · La calculadora del taller

```meta
lugar: El banco de herramientas de Lima
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R01-N03-M2
```

#### Escena
Lima quiere una calculadora para el taller: le escribís la cuenta y te la resuelve.
—Y si alguien divide por cero, que no se rompa nada.

#### Gheco sugiere
`std::cin >> a >> op >> b` lee un número, un carácter (la operación) y otro número.

Después, un `switch (op)` con un `case` por operación: `case '+':`, `case '-':`… Dos `case` pueden compartir la misma cuenta si los ponés uno debajo del otro, sin `break` entre ellos: `case '*': case 'x':`.

Ojo con dividir: si `b` es 0, la cuenta no tiene sentido. Preguntá antes.

#### Desafío
Leé una cuenta como `8 * 3` (número, operación, número) y resolvela con un
`switch` sobre la operación: `+`, `-`, `*` (o `x`) y `/`. Si se divide por cero,
avisá. Si la operación no existe, también.

**Para superarla:**
- Usa `switch` con `break` en cada caso.
- Acepta `*` y `x` para multiplicar (dos `case` juntos).
- Evita dividir por cero.

#### Pasos
1. Borrá el comentario. Escribí `double a = 0, b = 0;` y `char op = ' ';`
2. Pedí: `std::cout << "Cuenta (ej: 8 * 3): ";`, `std::cin >> a >> op >> b;` y `std::cout << "\n";`
3. `switch (op) {` con un `case` por operación. Ejemplo: `case '+': std::cout << a << " + " << b << " = " << a + b << "\n"; break;`
4. Para multiplicar, dos `case` juntos: `case '*':` y `case 'x':`.
5. En `case '/'`: si `b == 0`, `"No se puede dividir por cero.\n"`; si no, la división.
6. `default:` → `"Operación desconocida: " << op << "\n"`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
8 / 0
```

#### Salida esperada
```
Cuenta (ej: 8 * 3): 
No se puede dividir por cero.
```

#### Solución
```cpp
// Mision 2 - La calculadora del taller con switch.
#include <iostream>

int main()
{
    double a = 0, b = 0;
    char op = ' ';
    std::cout << "Cuenta (ej: 8 * 3): ";
    std::cin >> a >> op >> b;
    std::cout << "\n";
    switch (op) {
    case '+':
        std::cout << a << " + " << b << " = " << a + b << "\n";
        break;
    case '-':
        std::cout << a << " - " << b << " = " << a - b << "\n";
        break;
    case '*':
    case 'x':
        std::cout << a << " * " << b << " = " << a * b << "\n";
        break;
    case '/':
        if (b == 0) {
            std::cout << "No se puede dividir por cero.\n";
        } else {
            std::cout << a << " / " << b << " = " << a / b << "\n";
        }
        break;
    default:
        std::cout << "Operación desconocida: " << op << "\n";
    }
    return 0;
}
```

#### Al superarla
La calculadora queda en el banco de Lima. Ella la usa enseguida para las cuentas de un reloj nuevo.

#### Imagen
- Un banco de relojero con lupas, piezas diminutas y una calculadora mecánica de bronce.
- Lima escribe una cuenta en la calculadora; Bron mira por encima de su hombro.

### Micro-misión R01-N03-P6 · El calendario de la Ciudadela

```meta
lugar: La torre del reloj
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R01-N03-M3
```

#### Escena
El calendario de la torre no sabe cuándo febrero tiene 29 días. Tesla le dicta la regla a Bron.
—Divisible por 4 y no por 100, o divisible por 400.

#### Gheco sugiere
Un `bool` guarda **verdadero** (`true`) o **falso** (`false`). Se le puede guardar directamente el resultado de una condición.

La regla del bisiesto es esta: divisible por 4 y no por 100, **o** divisible por 400. «Divisible» se pregunta con el resto, `anio % 4 == 0`.

Para elegir entre dos mensajes en una sola línea sirve el **ternario**: `condicion ? "esto" : "lo otro"`. Si la condición es verdad da lo primero; si no, lo segundo.

#### Desafío
Un año es **bisiesto** si es divisible por 4 y no por 100, **o** si es divisible
por 400. Pedí un año y decí si es bisiesto y cuántos días tiene febrero, usando el
operador ternario para los dos mensajes.

**Para superarla:**
- Escribe la condición con `%`, `&&` y `||`.
- Usa el operador ternario.
- 1900 no es bisiesto; 2000 y 2024 sí.

#### Pasos
1. Borrá el comentario. Escribí `int anio = 0;`, pedí `"Año: "`, `std::cin >> anio;` y `std::cout << "\n";`
2. La regla: `bool bisiesto = (anio % 4 == 0 && anio % 100 != 0) || anio % 400 == 0;`
3. Mostrá: `std::cout << anio << (bisiesto ? " es bisiesto" : " no es bisiesto") << "\n";`
4. Y: `std::cout << "Febrero tiene " << (bisiesto ? 29 : 28) << " días.\n";`
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
1900
```

#### Salida esperada
```
Año: 
1900 no es bisiesto
Febrero tiene 28 días.
```

#### Solución
```cpp
// Mision 3 - El año bisiesto del calendario de la Ciudadela.
#include <iostream>

int main()
{
    int anio = 0;
    std::cout << "Año: ";
    std::cin >> anio;
    std::cout << "\n";
    bool bisiesto = (anio % 4 == 0 && anio % 100 != 0) || anio % 400 == 0;
    std::cout << anio << (bisiesto ? " es bisiesto" : " no es bisiesto") << "\n";
    std::cout << "Febrero tiene " << (bisiesto ? 29 : 28) << " días.\n";
    return 0;
}
```

#### Al superarla
El calendario marca bien el 2000 y el 1900. Tesla le da cuerda y lo cuelga.

#### Imagen
- Un calendario mecánico de bronce con hojas que giran, colgado en la pared de la torre.
- Tesla lo cuelga; Bron revisa la hoja de febrero.

### Encargo R01-N03-E1 · El boleto del colectivo

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

El boleto cuesta $800. Menores de 6 viajan gratis; menores de 18 y mayores de 65
pagan $400. Los fines de semana (`sabado` o `domingo`, sin tilde) se descuentan
$100 más, salvo a quien viaja gratis. Pedí edad y día y mostrá el precio.

#### Criterio de aprobación

- Aplica las reglas de edad en el orden correcto.
- Aplica el descuento de fin de semana solo si el boleto no es gratis.

#### Entrada de ejemplo

```
70
domingo
```

#### Salida esperada

```
Edad: Día (lunes..domingo): 
Boleto: $300
```

#### Solución de referencia

```cpp
// Encargo del Gremio - El precio del colectivo segun la edad y el dia.
#include <iostream>
#include <string>

int main()
{
    int edad = 0;
    std::string dia;
    std::cout << "Edad: ";
    std::cin >> edad;
    std::cout << "Día (lunes..domingo): ";
    std::cin >> dia;
    std::cout << "\n";
    int precio = 800;
    if (edad < 6) {
        precio = 0;
    } else if (edad < 18 || edad >= 65) {
        precio = 400;
    }
    if (precio > 0 && (dia == "sabado" || dia == "domingo")) {
        precio -= 100;
    }
    std::cout << "Boleto: $" << precio << "\n";
    return 0;
}
```

#### Pruebas

##### Menor de 6 un sábado
```entrada
4
sabado
```
```salida
Edad: Día (lunes..domingo):
Boleto: $0
```

##### Adulto en día de semana
```entrada
30
martes
```
```salida
Edad: Día (lunes..domingo):
Boleto: $800
```

##### Joven el fin de semana
```entrada
16
sabado
```
```salida
Edad: Día (lunes..domingo):
Boleto: $300
```

### Prueba del sello

#### Con `if / else if / else`, ¿cuántos bloques se pueden ejecutar?

Uno solo: el primero cuya condición sea verdadera (o el `else`).

#### ¿Qué pasa en `if (vida = 0)`?

Asigna 0 a `vida` y la condición es falsa. Se quería `==`.

#### ¿Por qué `b != 0 && a / b > 2` no divide nunca por cero?

Porque `&&` es perezoso: si `b != 0` es falso, no evalúa lo de la derecha.

#### ¿Qué hace un `case` sin `break`?

La ejecución sigue con el código del `case` siguiente.

#### ¿Cómo escribís "x entre 1 y 10"?

`1 <= x && x <= 10`.

### Soluciones (docente)

Nodo nuevo (el capítulo 03 suponía C). Los mensajes de `-Wparentheses`, `-Wimplicit-fallthrough` y `-Wempty-body` son reales de `g++` 13.

## R01-N04 · Bucles

```meta
tipo: tema
padre: R01-N03
precio: 10
criatura: ogro
temas: prog.bucles
```

### Crónica

En la sala de máquinas hay una cinta transportadora que lleva tuercas de un taller a otro. Bron la prende para mandar diez tuercas… y no sabe cómo pararla.

A la hora, Bron está sentado en una montaña de mil tuercas, y siguen llegando. Lima aparece con su lima en la mano, mira la montaña, mira a Bron. —¿Contaste las vueltas? —No. —Se nota.

—Repetir es lo que mejor hacen las máquinas —dice {mentor}, y frena la cinta con una palanca—. Pero toda repetición necesita saber **cuándo terminar**. Si no, te entierra en tuercas.

### Objetivos

Repetir código con `while`, `do-while` y `for`; salir antes con `break` o saltar
una vuelta con `continue`; acumular y contar dentro de un bucle; anidar bucles; y
recorrer los caracteres de un texto con el `for` de rango.

### Antes de empezar

- Decisiones y condiciones (Decisiones).
- Leer del teclado con `std::cin` (Entrada y salida).

### Explicación

#### `while`: repetir mientras se cumpla
```cpp
while (presion < 100) {
    presion *= 3;
}
```
Antes de cada vuelta se revisa la condición; si es falsa, el bucle termina. Si
es falsa desde el principio, el cuerpo no se ejecuta **nunca**. Adentro tiene que
cambiar algo que haga falsa la condición alguna vez: si no, el bucle es
**infinito** (se corta con Ctrl+C).

#### `for`: contar
Cuando sabés cuántas vueltas hay, `for` junta en una línea las tres partes:
```cpp
for (int i = 1; i <= 5; i++) {    // inicio; condición; paso
    std::cout << i << " ";
}
```
1. **inicio**: se ejecuta una vez (`int i = 1`). Esa `i` existe solo dentro del `for`.
2. **condición**: se revisa antes de cada vuelta.
3. **paso**: se ejecuta después de cada vuelta (`i++`, `i--`, `i += 2`).

La forma más común para recorrer `n` elementos es `for (int i = 0; i < n; i++)`:
empieza en 0 y termina en `n - 1`.

#### `do-while`: al menos una vez
```cpp
do {
    std::cout << "Nivel (1 a 10): ";
    std::cin >> nivel;
} while (nivel < 1 || nivel > 10);
```
La condición se revisa **al final**, así que el cuerpo corre al menos una vez.
Es ideal para pedir un dato hasta que sea válido. (En el ejemplo se agrega
`std::cin &&` para no quedar en un bucle infinito si la lectura falla.)

#### `break` y `continue`
- `break` **sale** del bucle en el acto.
- `continue` **salta** el resto de esta vuelta y pasa a la siguiente.

#### Patrones que vas a usar siempre
- **Contador**: `int cantidad = 0;` antes del bucle, `cantidad++` adentro.
- **Acumulador**: `int suma = 0;` antes, `suma += valor` adentro.
- **Máximo/mínimo**: tomar el primer valor como candidato y reemplazarlo si
  aparece uno mejor.
- **Leer hasta que no haya más**: `while (std::cin >> x)` lee mientras haya
  números; con `&& x != 0` para también frenar en un 0.

#### Bucles anidados
Un bucle dentro de otro: por cada vuelta del de afuera, el de adentro da **todas**
sus vueltas. Sirve para tablas, grillas y dibujos:
```cpp
for (int fila = 1; fila <= 3; fila++) {
    for (int col = 1; col <= 4; col++) {
        std::cout << fila * col << "\t";
    }
    std::cout << "\n";
}
```

#### El `for` de rango
Para recorrer **cada elemento** de algo (por ahora, cada carácter de un texto) sin
manejar índices:
```cpp
for (char c : palabra) {
    // c es cada carácter, uno por vuelta
}
```
Se lee "para cada `c` en `palabra`". Lo vas a usar muchísimo con los vectores.

> **Si venís de C.** `while`, `do-while`, `for`, `break` y `continue` son
> idénticos. El `for` de rango es nuevo.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**; las respuestas se escriben en la consola.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Bucles: while, do-while, for, break y continue.
 */
#include <iostream>
#include <string>

int main()
{
    // while: repetir MIENTRAS la condicion sea verdadera
    int presion = 1;
    int ciclos = 0;
    while (presion < 100) {
        presion *= 3;
        ciclos++;
    }
    std::cout << "La caldera llegó a " << presion << " en " << ciclos << " ciclos.\n";

    // for: contar de un numero a otro (inicio; condicion; paso)
    std::cout << "Cuenta regresiva: ";
    for (int i = 5; i >= 1; i--) {
        std::cout << i << " ";
    }
    std::cout << "¡arranca!\n";

    // Acumular: sumar dentro del bucle
    int total = 0;
    for (int torre = 1; torre <= 4; torre++) {
        total += torre * 10;
    }
    std::cout << "Engranajes en 4 torres (10, 20, 30, 40): " << total << "\n";

    // continue salta a la siguiente vuelta; break sale del bucle
    std::cout << "Impares hasta encontrar un multiplo de 7: ";
    for (int n = 1; n <= 20; n++) {
        if (n % 2 == 0) {
            continue;          // los pares no se muestran
        }
        if (n % 7 == 0) {
            std::cout << "(" << n << ", fin)";
            break;
        }
        std::cout << n << " ";
    }
    std::cout << "\n";

    // Bucles anidados: una tabla
    for (int fila = 1; fila <= 3; fila++) {
        for (int col = 1; col <= 4; col++) {
            std::cout << fila * col << "\t";
        }
        std::cout << "\n";
    }

    // for de rango: recorrer cada caracter de un texto
    std::string palabra = "engranaje";
    int vocales = 0;
    for (char c : palabra) {
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
            vocales++;
        }
    }
    std::cout << "\"" << palabra << "\" tiene " << vocales << " vocales.\n";

    // do-while: se ejecuta AL MENOS una vez (ideal para pedir datos)
    int nivel = 0;
    do {
        std::cout << "Nivel (1 a 10): ";
        std::cin >> nivel;
        std::cout << "\n";
    } while (std::cin && (nivel < 1 || nivel > 10));
    std::cout << "Nivel elegido: " << nivel << "\n";
    return 0;
}
```

### Entrada de ejemplo

```
15
4
```

### Salida esperada

```
La caldera llegó a 243 en 5 ciclos.
Cuenta regresiva: 5 4 3 2 1 ¡arranca!
Engranajes en 4 torres (10, 20, 30, 40): 100
Impares hasta encontrar un multiplo de 7: 1 3 5 (7, fin)
1	2	3	4	
2	4	6	8	
3	6	9	12	
"engranaje" tiene 4 vocales.
Nivel (1 a 10): 
Nivel (1 a 10): 
Nivel elegido: 4
```

### ¿Para qué sirve?

Todo lo que se repite es un bucle: recorrer los productos de una factura, procesar las líneas de un archivo, dibujar cada cuadro de un juego, reintentar una conexión, pedir una contraseña hasta que sea correcta. Los patrones de contador, acumulador y máximo están detrás de casi cualquier estadística: promedios de notas, el producto más vendido, la temperatura más alta del mes.

### Errores habituales

**Ogro: el bucle infinito.** Nada dentro del `while` cambia la condición. El
programa se cuelga y hay que cortarlo con Ctrl+C.

**Ogro: el `;` después del `for`.** `for (int i = 0; i < 3; i++);` repite… nada,
tres veces. El bloque de abajo se ejecuta una sola vez.

**Orco: uno de más o uno de menos.** `for (int i = 0; i <= n; i++)` da `n + 1` vueltas. Para `n` elementos desde 0, va `i < n`.

**Ogro: el acumulador sin inicializar.** `int suma;` empieza con basura:
```
main.cpp:4:9: warning: ‘suma’ is used uninitialized [-Wuninitialized]
```

**Ogro: el máximo que empieza en 0.** Si todos los valores son negativos, el
"máximo" queda en 0, que ni siquiera estaba. Empezá con el primer valor leído.

**Goblin: la lectura que falla dentro del bucle.** Si el usuario escribe una
letra, `std::cin >> x` falla y **todas** las lecturas siguientes también: un
`do-while` que pide "hasta que sea válido" queda girando para siempre. Poné la
lectura en la condición (`while (std::cin >> x)`) o revisá `std::cin`.

### Micro-misión R01-N04-P1 · Diez tuercas, ni una más

```meta
lugar: La sala de la cinta transportadora
personajes: Bron, Lima
carta: for | for (int i = 0; i < 10; i++) da 10 vueltas · con <= da 11 · contá desde 0 con <
recompensa: xp 10, oro 10
```

#### Escena
Bron prende la cinta para mandar diez tuercas al taller de Lima. Llegan once. Lima la para con la mano y saca la lima.
—¿Contaste las vueltas? —No. —Se nota.

#### Gheco sugiere
Un **bucle** repite instrucciones. El `for` tiene tres partes entre paréntesis:

```cpp
for (int i = 0; i < 3; i++) {
    std::cout << i << "\n";
}
```

1. **Arranque**: `int i = 0` crea el contador.
2. **Condición**: `i < 3` se pregunta antes de cada vuelta.
3. **Paso**: `i++` suma 1 al final de cada vuelta.

Este da 3 vueltas: 0, 1 y 2. Contá con cuidado, porque si arranca en 0, `i <= 3` daría **cuatro** vueltas.

#### Desafío
Hacé que la cinta mande exactamente diez tuercas.

#### Pasos
1. Buscá `i <= 10` en el `for`.
2. Cambiá `<=` por `<`, porque empezando en 0, `< 10` da diez vueltas.
3. Tocá **Ejecutar**. Tiene que salir `Tuercas enviadas: 10`.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    int enviadas = 0;
    for (int i = 0; i <= 10; i++) {
        enviadas++;
    }
    std::cout << "Tuercas enviadas: " << enviadas << "\n";
    return 0;
}
```

#### Salida esperada
```
Tuercas enviadas: 10
```

#### Solución
```cpp
#include <iostream>

int main()
{
    int enviadas = 0;
    for (int i = 0; i < 10; i++) {
        enviadas++;
    }
    std::cout << "Tuercas enviadas: " << enviadas << "\n";
    return 0;
}
```

#### Al superarla
Diez tuercas. Lima guarda la lima, por ahora.

#### Imagen
- Una cinta transportadora de bronce con diez tuercas en fila.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) frena la cinta con una palanca.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) cuenta las tuercas con la lupa.

### Micro-misión R01-N04-P2 · Las cajas crecientes

```meta
lugar: La sala de la cinta transportadora
personajes: Bron, Tesla
carta: Acumular | una variable que arranca en 0 y suma en cada vuelta: total += algo · se muestra DESPUÉS del bucle
recompensa: xp 10, oro 10
```

#### Escena
La cinta lleva cajas: la primera con 2 tuercas, la segunda con 4, la tercera con 6… Tesla le pregunta a Bron cuántas tuercas hay en total en las primeras `n` cajas. Bron cuenta con los dedos y se le acaban.

#### Gheco sugiere
Un **acumulador** es una variable que va sumando dentro de un bucle. Arranca en 0 **antes** del bucle y en cada vuelta suma: `total += algo;` (es lo mismo que `total = total + algo;`).

Al terminar el bucle, el total ya tiene la suma de todas las vueltas.

#### Desafío
Completá la suma dentro del bucle.

#### Pasos
1. Adentro del `for`, debajo del `std::cout`, agregá `total += 2 * i;`
2. Tocá **Ejecutar**. Tiene que salir `Total: 30`.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    int n = 0;
    std::cin >> n;
    int total = 0;
    for (int i = 1; i <= n; i++) {
        std::cout << "Caja " << i << ": " << 2 * i << " tuercas\n";
    }
    std::cout << "Total: " << total << "\n";
    return 0;
}
```

#### Entrada
```
5
```

#### Salida esperada
```
Caja 1: 2 tuercas
Caja 2: 4 tuercas
Caja 3: 6 tuercas
Caja 4: 8 tuercas
Caja 5: 10 tuercas
Total: 30
```

#### Solución
```cpp
#include <iostream>

int main()
{
    int n = 0;
    std::cin >> n;
    int total = 0;
    for (int i = 1; i <= n; i++) {
        std::cout << "Caja " << i << ": " << 2 * i << " tuercas\n";
        total += 2 * i;
    }
    std::cout << "Total: " << total << "\n";
    return 0;
}
```

#### Al superarla
Treinta tuercas en cinco cajas. Tesla asiente: —Ahora probalo con mil cajas, sin dedos.

#### Imagen
- Cinco cajas en una cinta, cada una con más tuercas que la anterior.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) señala la cinta con el compás.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) se mira los dedos.

### Micro-misión R01-N04-P3 · El cronómetro de Lyn

```meta
lugar: La pista alrededor de las torres
personajes: Lyn, Bron
carta: for de rango sobre un texto | for (char c : texto) recorre letra por letra · if (c == 'x') cuenta las x
recompensa: xp 10, oro 10
```

#### Escena
El cronómetro de Lyn anota cada vuelta con una letra: `x` si fue buena, `o` si tropezó. Lyn quiere saber cuántas de cada una, y Bron le cuenta solo las buenas.

#### Gheco sugiere
Un `std::string` es una fila de caracteres, y el **`for` de rango** los recorre uno por uno, sin índices:

```cpp
for (char c : palabra) {
    // c es cada letra, en orden
}
```

Se lee «para cada `char` `c` de `palabra`». Para contar algo, usá un contador que arranca en 0 antes del bucle y suma cuando la letra es la que buscás (los caracteres van entre comillas simples: `'o'`).

#### Desafío
Contá también los tropiezos.

#### Pasos
1. Buscá el `if` que cuenta las `buenas` y su `}` de cierre.
2. Antes de esa `}`, agregá: `} else if (c == 'o') {` y adentro `tropiezos++;`
3. Tocá **Ejecutar**. Tiene que salir `tropiezos: 3`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

int main()
{
    std::string vueltas;
    std::cin >> vueltas;
    int buenas = 0;
    int tropiezos = 0;
    for (char c : vueltas) {
        if (c == 'x') {
            buenas++;
        }
    }
    std::cout << "Buenas: " << buenas << ", tropiezos: " << tropiezos << "\n";
    return 0;
}
```

#### Entrada
```
xxoxxxoo
```

#### Salida esperada
```
Buenas: 5, tropiezos: 3
```

#### Solución
```cpp
#include <iostream>
#include <string>

int main()
{
    std::string vueltas;
    std::cin >> vueltas;
    int buenas = 0;
    int tropiezos = 0;
    for (char c : vueltas) {
        if (c == 'x') {
            buenas++;
        } else if (c == 'o') {
            tropiezos++;
        }
    }
    std::cout << "Buenas: " << buenas << ", tropiezos: " << tropiezos << "\n";
    return 0;
}
```

#### Al superarla
Cinco buenas y tres tropiezos. Lyn jura que los tropiezos fueron culpa de las botas.

#### Imagen
- Un cronómetro de bolsillo abierto con una tira de papel que dice xxoxxxoo.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) se ata las botas de resortes.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) lee la tira de papel.

### Micro-misión R01-N04-P4 · El sensor de la caldera

```meta
lugar: La sala de calderas
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R01-N04-M1
```

#### Escena
El sensor de la caldera manda lecturas sin parar hasta que se apaga con un cero. Tesla quiere el resumen.
—Cuántas, la suma, el promedio, la más alta y la más baja.

#### Gheco sugiere
Cuando no sabés cuántos datos van a venir, usá `while`, que repite **mientras** la condición sea verdad. Acá: mientras la lectura no sea 0.

Antes del bucle, prepará lo que vas a llevar: la cantidad y la suma en 0. El máximo y el mínimo arrancan con la **primera** lectura (no con 0, porque podrían ser todas negativas o todas grandes).

Si no hubo ninguna lectura, mostrá el mensaje especial (y no dividas por 0). El promedio, con `double`.

#### Desafío
Leé lecturas enteras del sensor hasta que llegue un **0**. Mostrá cuántas hubo, la
suma, el promedio (con decimales), el máximo y el mínimo. Si la primera lectura ya
es 0, mostrá "No hubo lecturas."

**Para superarla:**
- Lee dentro de la condición del `while` y frena en el 0.
- Usa contador, acumulador, máximo y mínimo.
- El máximo y el mínimo arrancan con la primera lectura.

#### Pasos
1. Borrá el comentario. Escribí `int cantidad = 0;`, `int suma = 0;`, `int maximo = 0;`, `int minimo = 0;` e `int valor = 0;`
2. `std::cout << "Lecturas (0 para terminar):\n";`
3. `while (std::cin >> valor && valor != 0) {`
4. Adentro: si `cantidad == 0 || valor > maximo`, `maximo = valor;`. Igual con el mínimo (`valor < minimo`). Después `suma += valor;` y `cantidad++;`
5. Si `cantidad == 0`: `"No hubo lecturas.\n"` y `return 0;`
6. Mostrá: `"Lecturas: "`, `"Suma: "`, `"Promedio: " << static_cast<double>(suma) / cantidad` y `"Máximo: " << maximo << ", mínimo: " << minimo`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
12 -4 30 7 -9 0
```

#### Salida esperada
```
Lecturas (0 para terminar):
Lecturas: 5
Suma: 36
Promedio: 7.2
Máximo: 30, mínimo: -9
```

#### Solución
```cpp
// Mision 1 - Leer lecturas del sensor hasta el 0: cantidad, suma, promedio, maximo y minimo.
#include <iostream>

int main()
{
    int cantidad = 0;
    int suma = 0;
    int maximo = 0;
    int minimo = 0;
    int valor = 0;
    std::cout << "Lecturas (0 para terminar):\n";
    while (std::cin >> valor && valor != 0) {
        if (cantidad == 0 || valor > maximo) {
            maximo = valor;
        }
        if (cantidad == 0 || valor < minimo) {
            minimo = valor;
        }
        suma += valor;
        cantidad++;
    }
    if (cantidad == 0) {
        std::cout << "No hubo lecturas.\n";
        return 0;
    }
    std::cout << "Lecturas: " << cantidad << "\n";
    std::cout << "Suma: " << suma << "\n";
    std::cout << "Promedio: " << static_cast<double>(suma) / cantidad << "\n";
    std::cout << "Máximo: " << maximo << ", mínimo: " << minimo << "\n";
    return 0;
}
```

#### Al superarla
El resumen sale en un papel por la ranura de la caldera. Tesla lo lee y baja un poco la presión.

#### Imagen
- Una caldera de cobre con un manómetro grande y una cinta de papel saliendo de una ranura.
- Tesla lee la cinta; Bron mueve una válvula.

### Micro-misión R01-N04-P5 · La pirámide de engranajes

```meta
lugar: El almacén de piezas
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R01-N04-M2
```

#### Escena
Lima apila engranajes en forma de pirámide para la vidriera: uno arriba, tres abajo, cinco más abajo.
—Decime cuántos voy a necesitar.

#### Gheco sugiere
Un bucle puede ir **adentro** de otro (bucles **anidados**). Para dibujar, el de afuera recorre los pisos y, por cada piso, los de adentro dibujan esa fila:

- uno muestra los espacios de la izquierda: en el piso `p`, `pisos - p` espacios;
- otro muestra los engranajes: `2 * p - 1` (1, 3, 5…).

Después de cada fila, un `\n`. El total de engranajes es `pisos * pisos`.

#### Desafío
Pedí la cantidad de pisos y dibujá una pirámide centrada con `o`: el piso 1 tiene
1 engranaje, el 2 tiene 3, el 3 tiene 5… Al final, mostrá cuántos engranajes se
usaron (es `pisos * pisos`).

**Para superarla:**
- Usa bucles anidados: uno para los pisos, otros para espacios y engranajes.
- La pirámide queda centrada.

#### Pasos
1. Borrá el comentario. Escribí `int pisos = 0;`, pedí `"Pisos: "`, `std::cin >> pisos;` y `std::cout << "\n";`
2. `for (int piso = 1; piso <= pisos; piso++) {`
3. Adentro, los espacios: `for (int espacio = 0; espacio < pisos - piso; espacio++)` → `std::cout << " ";`
4. Los engranajes: `for (int e = 0; e < 2 * piso - 1; e++)` → `std::cout << "o";`
5. Después, `std::cout << "\n";` y cerrá el `for` de los pisos.
6. Al final: `std::cout << "Engranajes usados: " << pisos * pisos << "\n";`
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
4
```

#### Salida esperada
```
Pisos: 
   o
  ooo
 ooooo
ooooooo
Engranajes usados: 16
```

#### Solución
```cpp
// Mision 2 - La piramide de engranajes: bucles anidados.
#include <iostream>

int main()
{
    int pisos = 0;
    std::cout << "Pisos: ";
    std::cin >> pisos;
    std::cout << "\n";
    for (int piso = 1; piso <= pisos; piso++) {
        for (int espacio = 0; espacio < pisos - piso; espacio++) {
            std::cout << " ";
        }
        for (int e = 0; e < 2 * piso - 1; e++) {
            std::cout << "o";
        }
        std::cout << "\n";
    }
    std::cout << "Engranajes usados: " << pisos * pisos << "\n";
    return 0;
}
```

#### Al superarla
La pirámide queda perfecta en la vidriera. Lima no tiene que ir a buscar ni un engranaje más.

#### Imagen
- Una pirámide de engranajes de bronce en una vidriera, con el piso de abajo más ancho.
- Lima acomoda el engranaje de arriba; Bron le alcanza otro.

### Micro-misión R01-N04-P6 · El adivino mecánico

```meta
lugar: La rueda de feria de la plaza
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R01-N04-M3
```

#### Escena
En la plaza hay un adivino mecánico que piensa un número. Lyn ya lo probó y perdió.
—Cinco intentos. Si te dice más alto o más bajo, hacele caso.

#### Gheco sugiere
Un `for` de hasta 5 intentos. Nuevo: `break;` corta el bucle en el momento, aunque queden vueltas. Sirve para salir cuando acertaste.

Para saber al final por qué terminó, guardá un `bool acerto = false;` y ponelo en `true` cuando acertás. Después del bucle, si es `true` felicitás; si no, se acabaron los intentos.

#### Desafío
El adivino piensa el número **37**. Tenés 5 intentos: después de cada uno te dice
"Más alto." o "Más bajo.". Si acertás, el bucle termina antes. Al final, decí si
acertaste o se acabaron los intentos (y cuál era).

**Para superarla:**
- El número secreto y los intentos son constantes.
- El bucle termina al acertar o al agotar los intentos.
- Da una pista después de cada intento fallido.

#### Pasos
1. Borrá el comentario. Escribí `const int SECRETO = 37;`, `const int INTENTOS = 5;`, `int intento = 0;` y `bool acerto = false;`
2. `for (int i = 1; i <= INTENTOS && !acerto; i++) {`
3. Adentro: `std::cout << "Intento " << i << ": ";`; si `!(std::cin >> intento)`, `break;`. Después `std::cout << "\n";`
4. Si `intento == SECRETO`: `acerto = true;`. Si es menor: `"Más alto.\n"`. Si no: `"Más bajo.\n"`.
5. Afuera: si `acerto`, `"¡Acertaste! Era " << SECRETO << ".\n"`; si no, `"Se acabaron los intentos. Era " << SECRETO << ".\n"`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
50
25
37
```

#### Salida esperada
```
Intento 1: 
Más bajo.
Intento 2: 
Más alto.
Intento 3: 
¡Acertaste! Era 37.
```

#### Solución
```cpp
// Mision 3 - El adivino mecanico: adivinar un numero con pistas, como maximo 5 intentos.
#include <iostream>

int main()
{
    const int SECRETO = 37;
    const int INTENTOS = 5;
    int intento = 0;
    bool acerto = false;
    for (int i = 1; i <= INTENTOS && !acerto; i++) {
        std::cout << "Intento " << i << ": ";
        if (!(std::cin >> intento)) {
            break;
        }
        std::cout << "\n";
        if (intento == SECRETO) {
            acerto = true;
        } else if (intento < SECRETO) {
            std::cout << "Más alto.\n";
        } else {
            std::cout << "Más bajo.\n";
        }
    }
    if (acerto) {
        std::cout << "¡Acertaste! Era " << SECRETO << ".\n";
    } else {
        std::cout << "Se acabaron los intentos. Era " << SECRETO << ".\n";
    }
    return 0;
}
```

#### Al superarla
Bron acierta en el cuarto intento. Lyn le pide la revancha.

#### Imagen
- Un muñeco adivino de bronce con turbante dentro de una cabina de feria, con un cartel de números.
- Lyn señala un número; Bron piensa con la mano en la barbilla.

### Encargo R01-N04-E1 · La alcancía

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Pedí una meta de ahorro, un depósito mensual y un interés mensual en porcentaje.
Cada mes, el saldo gana el interés y después se suma el depósito. Mostrá el saldo
mes a mes (2 decimales) hasta llegar a la meta, y cuántos meses hicieron falta. Si
el depósito es 0 o negativo, avisá que no se llega nunca.

#### Criterio de aprobación

- Usa un `while` que termina al llegar a la meta.
- Aplica el interés antes de sumar el depósito.
- Evita el bucle infinito cuando el depósito no es positivo.

#### Entrada de ejemplo

```
100000
15000
2
```

#### Salida esperada

```
Meta: Depósito mensual: Interés mensual (%): 
Mes 1: $15000.00
Mes 2: $30300.00
Mes 3: $45906.00
Mes 4: $61824.12
Mes 5: $78060.60
Mes 6: $94621.81
Mes 7: $111514.25
Llegás a la meta en 7 meses.
```

#### Solución de referencia

```cpp
// Encargo del Gremio - El ahorro: cuantos meses hasta llegar a la meta.
#include <iostream>
#include <iomanip>

int main()
{
    double meta = 0, deposito = 0, interes = 0;
    std::cout << "Meta: ";
    std::cin >> meta;
    std::cout << "Depósito mensual: ";
    std::cin >> deposito;
    std::cout << "Interés mensual (%): ";
    std::cin >> interes;
    std::cout << "\n";
    if (deposito <= 0) {
        std::cout << "Con ese depósito no se llega nunca.\n";
        return 1;
    }
    std::cout << std::fixed << std::setprecision(2);
    double saldo = 0;
    int mes = 0;
    while (saldo < meta) {
        mes++;
        saldo = saldo * (1 + interes / 100) + deposito;
        std::cout << "Mes " << mes << ": $" << saldo << "\n";
    }
    std::cout << "Llegás a la meta en " << mes << " meses.\n";
    return 0;
}
```

#### Pruebas

##### Depósito cero
```entrada
50000
0
3
```
```salida
Meta: Depósito mensual: Interés mensual (%):
Con ese depósito no se llega nunca.
```

##### Sin interés
```entrada
30000
10000
0
```
```salida
Meta: Depósito mensual: Interés mensual (%):
Mes 1: $10000.00
Mes 2: $20000.00
Mes 3: $30000.00
Llegás a la meta en 3 meses.
```

### Prueba del sello

#### ¿Cuántas veces se ejecuta el cuerpo de un `while` cuya condición es falsa desde el principio? ¿Y el de un `do-while`?

El `while`, ninguna. El `do-while`, una, porque revisa la condición al final.

#### ¿Qué hace `continue`? ¿Y `break`?

`continue` salta a la siguiente vuelta; `break` sale del bucle.

#### ¿Cuántas vueltas da `for (int i = 0; i < 10; i += 3)`? ¿Qué valores toma `i`?

Cuatro: 0, 3, 6 y 9.

#### ¿Por qué el máximo no debería empezar en 0?

Porque si todos los valores son negativos, el resultado sería 0, que no estaba entre los datos.

#### ¿Qué significa `for (char c : palabra)`?

Para cada carácter `c` de `palabra`, en orden, ejecutar el cuerpo.

### Soluciones (docente)

Nodo nuevo (el capítulo 03 suponía C). El `for` de rango se presenta acá con textos; con vectores vuelve en "Vectores".

## R01-N05 · Funciones

```meta
tipo: tema
padre: R01-N04
precio: 10
criatura: esqueleto
temas: prog.funciones, prog.alcance
```

### Crónica

Lima le encarga a Bron un tablero con tres relojes iguales. Bron escribe el código del primer reloj, lo copia para el segundo, lo copia para el tercero… y, para ver qué pasa, lo copia una cuarta vez.

Lo que pasa es que Lima saca la lima. —¿Y si lo hacemos **una sola vez**? —dice, y le borra tres de los cuatro relojes.

—Lo que se repite se guarda en una herramienta con nombre —dice {mentor}— y se la llama cuando hace falta. Eso es una **función**. Si mañana el reloj cambia, lo cambiás en un solo lugar, y Lima guarda la lima.

### Objetivos

Escribir funciones que reciben parámetros y devuelven un resultado; declararlas
con un prototipo; entender el alcance de las variables; y usar dos
herramientas de C++: la **sobrecarga** (varias funciones con el mismo nombre) y
los **parámetros por defecto**.

### Antes de empezar

- Decisiones y bucles (nodos anteriores).

### Explicación

#### Anatomía de una función
```cpp
int cuadrado(int x)     // tipo que devuelve, nombre, parámetros
{
    return x * x;       // return: el resultado, y termina la función
}

int area = cuadrado(7);   // llamarla: el 7 se copia en x
```
- Los **parámetros** son variables que se llenan con los valores de la llamada
  (los **argumentos**).
- `return` devuelve el resultado **y termina** la función en ese momento.
- Una función `void` no devuelve nada: solo hace algo (mostrar, modificar).
- Una función que dice devolver `int` **tiene** que llegar a un `return` en todos
  los caminos.

#### Alcance (*scope*)
Las variables declaradas dentro de una función (o de un bloque `{ }`) **existen
solo ahí**: nacen al entrar y desaparecen al salir. Dos funciones pueden tener una
variable `i` cada una sin molestarse. Una función **no ve** las variables de
`main`: lo que necesite, se lo pasás por parámetro.

#### Declarar antes de usar: los prototipos
C++ lee el archivo de arriba hacia abajo. Si `main` llama a una función que está
definida **más abajo**, el compilador todavía no la conoce. La solución es un
**prototipo** arriba: la primera línea de la función, con `;`.
```cpp
bool es_primo(int n);     // prototipo: "existe, se define más adelante"

int main() { ... es_primo(7) ... }

bool es_primo(int n) { ... }    // la definición
```
Así `main` puede quedar arriba, que es lo primero que uno quiere leer.

#### Sobrecarga: el mismo nombre, distintos parámetros
En C++ puede haber varias funciones con **el mismo nombre** si sus parámetros son
distintos (en cantidad o en tipo). El compilador elige según los argumentos:
```cpp
int dano(int base);
int dano(int base, int bonus);
int dano(int base, double multiplicador);

dano(10);        // la primera
dano(10, 5);     // la segunda: 5 es int
dano(10, 1.5);   // la tercera: 1.5 es double
```
Lo que **no** cuenta para distinguirlas es el tipo que devuelven. Si dos versiones
encajan igual de bien con una llamada, es un error de "llamada ambigua".

#### Parámetros por defecto
Un parámetro puede tener un valor que se usa si la llamada no lo pasa:
```cpp
void saludar(const std::string& nombre, const std::string& titulo = "aprendiz");
saludar("Lima");                    // titulo = "aprendiz"
saludar("Tesla", "Artífice Mayor");
```
Los parámetros con valor por defecto van **al final**. Si hay prototipo, el valor
por defecto se escribe **solo en el prototipo**.

(El `const std::string&` del ejemplo es para no copiar el texto: lo explica el
nodo siguiente. Por ahora, leelo como "recibe un texto".)

#### Funciones de la biblioteca: `<cmath>`
Muchas funciones ya vienen hechas. En `<cmath>`: `std::sqrt(x)` (raíz),
`std::pow(b, e)` (potencia), `std::abs(x)`, `std::round(x)`, `std::floor(x)`,
`std::ceil(x)`.

> **Si venís de C.** Las funciones son iguales; lo nuevo es la sobrecarga (en C
> hacían falta `abs`, `fabs`, `labs`…) y los parámetros por defecto.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Funciones: definir, llamar, devolver, prototipos, sobrecarga y valores por defecto.
 */
#include <iostream>
#include <string>

// Prototipo: le avisa al compilador que la funcion existe (se define mas abajo).
bool es_primo(int n);

// Una funcion que recibe un valor y devuelve otro.
int cuadrado(int x)
{
    return x * x;
}

// void: no devuelve nada, solo hace algo.
void linea(int largo)
{
    for (int i = 0; i < largo; i++) {
        std::cout << "-";
    }
    std::cout << "\n";
}

// SOBRECARGA: mismo nombre, distintos parametros. El compilador elige cual.
int dano(int base)
{
    return base;
}

int dano(int base, int bonus)
{
    return base + bonus;
}

int dano(int base, double multiplicador)
{
    return static_cast<int>(base * multiplicador);
}

// Parametro POR DEFECTO: si no lo pasan, vale "aprendiz".
void saludar(const std::string& nombre, const std::string& titulo = "aprendiz")
{
    std::cout << "Salud, " << titulo << " " << nombre << ".\n";
}

int main()
{
    std::cout << "cuadrado(7) = " << cuadrado(7) << "\n";
    linea(20);

    std::cout << "dano(10)      = " << dano(10) << "\n";
    std::cout << "dano(10, 5)   = " << dano(10, 5) << "\n";
    std::cout << "dano(10, 1.5) = " << dano(10, 1.5) << "\n";
    linea(20);

    saludar("Lima");                 // usa el valor por defecto
    saludar("Tesla", "Artífice Mayor");
    linea(20);

    std::cout << "Primos hasta 30: ";
    for (int n = 1; n <= 30; n++) {
        if (es_primo(n)) {
            std::cout << n << " ";
        }
    }
    std::cout << "\n";
    return 0;
}

// Definicion de la funcion declarada arriba.
bool es_primo(int n)
{
    if (n < 2) {
        return false;
    }
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            return false;          // return termina la funcion en el acto
        }
    }
    return true;
}
```

### Salida esperada

```
cuadrado(7) = 49
--------------------
dano(10)      = 10
dano(10, 5)   = 15
dano(10, 1.5) = 15
--------------------
Salud, aprendiz Lima.
Salud, Artífice Mayor Tesla.
--------------------
Primos hasta 30: 2 3 5 7 11 13 17 19 23 29 
```

### ¿Para qué sirve?

Las funciones son la forma de ordenar cualquier programa que pase de unas decenas de líneas: `calcular_iva`, `validar_dni`, `dibujar_jugador`, `guardar_partida`. Cada una se prueba por separado y se reutiliza. La sobrecarga aparece en todas las bibliotecas de C++: `std::to_string` acepta enteros y decimales, y `std::cout <<` es, en el fondo, una función sobrecargada para cada tipo.

### Errores habituales

**Esqueleto: usar una función antes de declararla.**
```
main.cpp:2:27: error: ‘doble’ was not declared in this scope; did you mean ‘double’?
```
Falta el prototipo arriba, o la función está mal escrita.

**Ogro: un camino sin `return`.**
```
main.cpp:1:68: warning: control reaches end of non-void function [-Wreturn-type]
```
Si ningún `if` se cumple, la función termina sin devolver nada: comportamiento
indefinido.

**Esqueleto: llamada ambigua.** Dos sobrecargas encajan igual de bien:
```
main.cpp:3:25: error: call of overloaded ‘dano(int)’ is ambiguous
main.cpp:1:5: note: candidate: ‘int dano(int, double)’
main.cpp:2:5: note: candidate: ‘int dano(int)’
```
(Una tenía el segundo parámetro por defecto, así que `dano(3)` servía para las dos.)

**Ogro: modificar el parámetro creyendo que cambia el original.** Un parámetro
`int vida` es una **copia**: `vida += 30` dentro de la función no cambia la
variable de `main`. Para eso están las referencias (nodo siguiente).

**Ogro: el `return` adentro del bucle.** En `es_primo`, un `return true` dentro
del `for` terminaría la función en la primera vuelta. El `return true` va
**después** del bucle, cuando ya se probaron todos los divisores.

### Micro-misión R01-N05-P1 · Los relojes repetidos

```meta
lugar: El banco de herramientas de Lima
personajes: Bron, Lima
carta: Función | int dientes(int engranajes, int por_engranaje) { return ...; } · se escribe una vez y se llama muchas
recompensa: xp 10, oro 10
```

#### Escena
Lima le encarga a Bron un tablero con relojes. Bron escribe la cuenta de los dientes de cada reloj, la copia, la copia otra vez… y, para ver qué pasa, una cuarta.
Lo que pasa es que Lima saca la lima. —¿Y si lo hacemos **una sola vez**?

#### Gheco sugiere
Una **función** es una receta con nombre que escribís una vez y usás muchas veces:

```cpp
int doble(int n)
{
    return n * 2;
}
```

- `int` adelante: el tipo de lo que devuelve.
- `doble`: el nombre.
- `(int n)`: los **parámetros**, los datos que recibe.
- `return`: lo que devuelve, y ahí termina.

Se usa (se **llama**) así: `doble(7)` da `14`. Se escribe arriba de `main`.

#### Desafío
Completá el cuerpo de la función.

#### Pasos
1. Adentro de la función, buscá `return 0;`.
2. Cambiala por `return engranajes * por_engranaje;`
3. Tocá **Ejecutar**. Tienen que salir 120, 720 y 60.

#### Código inicial
```cpp
#include <iostream>

int dientes_totales(int engranajes, int por_engranaje)
{
    return 0;
}

int main()
{
    std::cout << "Reloj de pared: " << dientes_totales(3, 40) << " dientes\n";
    std::cout << "Reloj de torre: " << dientes_totales(12, 60) << " dientes\n";
    std::cout << "Reloj de bolsillo: " << dientes_totales(5, 12) << " dientes\n";
    return 0;
}
```

#### Salida esperada
```
Reloj de pared: 120 dientes
Reloj de torre: 720 dientes
Reloj de bolsillo: 60 dientes
```

#### Solución
```cpp
#include <iostream>

int dientes_totales(int engranajes, int por_engranaje)
{
    return engranajes * por_engranaje;
}

int main()
{
    std::cout << "Reloj de pared: " << dientes_totales(3, 40) << " dientes\n";
    std::cout << "Reloj de torre: " << dientes_totales(12, 60) << " dientes\n";
    std::cout << "Reloj de bolsillo: " << dientes_totales(5, 12) << " dientes\n";
    return 0;
}
```

#### Al superarla
Una cuenta, tres relojes. Lima guarda la lima y Bron esconde detrás de la espalda la cuarta copia.

#### Imagen
- Un banco de relojero con tres relojes de distinto tamaño abiertos.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) amenaza con la lima.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) esconde una hoja detrás de la espalda.

### Micro-misión R01-N05-P2 · Tres formas de anunciar

```meta
lugar: La torre del reloj
personajes: Bron, Tesla
carta: Sobrecarga | varias funciones con el MISMO nombre y distintos parámetros · C++ elige la que encaja con lo que le pasás
recompensa: xp 15, oro 15
```

#### Escena
El anunciador de la torre del reloj sabe anunciar números enteros y textos. Cuando Tesla le pasa la presión de la caldera, `2.5`, anuncia «entero 2». Tesla se cruza de brazos.

#### Gheco sugiere
En C++ puede haber **varias funciones con el mismo nombre**, si reciben distintos tipos de datos. Se llama **sobrecarga**: C++ elige cuál usar mirando lo que le pasás.

```cpp
void mostrar(int n) { ... }
void mostrar(const std::string& t) { ... }
```

`void` quiere decir que la función no devuelve nada. Si no hay una versión para el tipo que le pasás, C++ intenta convertirlo a uno que sí tenga (y un `2.5` pasado a `int` pierde los decimales).

#### Desafío
Agregá la versión que falta.

#### Pasos
1. Arriba de `int main()`, agregá una tercera versión de `anunciar` que reciba un decimal.
2. `void anunciar(double x)` y abajo `{`, `std::cout << "decimal " << x << "\n";` y `}`.
3. Tocá **Ejecutar**. Tiene que salir `decimal 2.5`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

void anunciar(int n)
{
    std::cout << "entero " << n << "\n";
}

void anunciar(const std::string& texto)
{
    std::cout << "texto " << texto << "\n";
}

int main()
{
    anunciar(12);
    anunciar("mediodia");
    anunciar(2.5);
    return 0;
}
```

#### Salida esperada
```
entero 12
texto mediodia
decimal 2.5
```

#### Solución
```cpp
#include <iostream>
#include <string>

void anunciar(int n)
{
    std::cout << "entero " << n << "\n";
}

void anunciar(const std::string& texto)
{
    std::cout << "texto " << texto << "\n";
}

void anunciar(double x)
{
    std::cout << "decimal " << x << "\n";
}

int main()
{
    anunciar(12);
    anunciar("mediodia");
    anunciar(2.5);
    return 0;
}
```

#### Al superarla
«Decimal 2.5.» El anunciador suena tres veces con tres voces distintas. Tesla descruza los brazos.

#### Imagen
- Una torre de reloj con un altavoz de bronce que tiene tres bocinas.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) escucha con el visor levantado.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) ajusta una de las bocinas.

### Micro-misión R01-N05-P3 · La campana por defecto

```meta
lugar: La torre del reloj
personajes: Bron, Oto
carta: Parámetro por defecto | void tocar(int veces = 1) · tocar() usa 1 · tocar(3) usa 3 · el valor va en la declaración
recompensa: xp 10, oro 10
```

#### Escena
La campana del comedor se toca una vez para avisar que hay guiso, y tres para los días de fiesta. Oto quiere poder escribir `tocar()` sin número, y el Taller no lo deja.

#### Gheco sugiere
Un parámetro puede tener un valor **por defecto**: el que usa si no se lo pasás.

```cpp
void saludar(std::string nombre = "amigo")
```

`saludar("Ana")` usa «Ana» y `saludar()`, sin nada, usa «amigo».

#### Desafío
Dale a `veces` el valor 1 por defecto.

#### Pasos
1. Buscá `void tocar(int veces)`.
2. Cambialo por `void tocar(int veces = 1)`.
3. Tocá **Ejecutar**. Tiene que salir una campanada y después tres.

#### Código inicial
```cpp
#include <iostream>

void tocar(int veces)
{
    for (int i = 0; i < veces; i++) {
        std::cout << "Talan! ";
    }
    std::cout << "(" << veces << ")\n";
}

int main()
{
    tocar();
    tocar(3);
    return 0;
}
```

#### Salida esperada
```
Talan! (1)
Talan! Talan! Talan! (3)
```

#### Solución
```cpp
#include <iostream>

void tocar(int veces = 1)
{
    for (int i = 0; i < veces; i++) {
        std::cout << "Talan! ";
    }
    std::cout << "(" << veces << ")\n";
}

int main()
{
    tocar();
    tocar(3);
    return 0;
}
```

#### Al superarla
Una campanada para el guiso de todos los días y tres para la fiesta. Oto toca las tres de nuevo, por las dudas.

#### Imagen
- Una campana de bronce en el comedor de los artífices, con una cuerda larga.
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto con un engranaje bordado, delantal con manchas violetas, cucharón de bronce) tira de la cuerda con entusiasmo.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) se tapa los oídos.

### Micro-misión R01-N05-P4 · El conversor del puerto

```meta
lugar: La ventanilla de pedidos
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R01-N05-M1
```

#### Escena
Lyn trae pedidos de otros reinos con medidas raras: pies, libras, grados Fahrenheit.
—Necesito un conversor. Rápido, que me esperan.

#### Gheco sugiere
Si las funciones van **abajo** de `main`, C++ todavía no las conoce cuando las encuentra en `main`. La solución es un **prototipo** arriba: la primera línea de la función, terminada en `;`, como una promesa de que existe.

```cpp
double mitad(double x);   // prototipo, arriba de main
```

Y la función completa, abajo. Para las cuentas usá `double`, así no se pierden decimales: Celsius a Fahrenheit es `c * 9 / 5 + 32`.

#### Desafío
Escribí tres funciones: `metros_a_pies` (× 3.28084), `kilos_a_libras`
(× 2.20462) y `celsius_a_fahrenheit`. Poné `main` **arriba** y las funciones
abajo, con sus prototipos. Mostrá: 12 m, 70 kg, 100 °C y −40 °C convertidos.

**Para superarla:**
- Declara las tres funciones con prototipos antes de `main`.
- Cada función recibe un `double` y devuelve un `double`.

#### Pasos
1. Arriba de `int main()`, los prototipos: `double metros_a_pies(double metros);`, `double kilos_a_libras(double kilos);` y `double celsius_a_fahrenheit(double c);`
2. Abajo de `main`, las funciones. `metros_a_pies` devuelve `metros * 3.28084`; `kilos_a_libras`, `kilos * 2.20462`; `celsius_a_fahrenheit`, `c * 9 / 5 + 32`.
3. En `main`, borrá el comentario. `std::cout << "12 m = " << metros_a_pies(12) << " pies\n";`
4. Igual: `"70 kg = "` … `" libras\n"`, `"100 °C = "` … `" °F\n"` y `"-40 °C = "` … `" °F\n"`.
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
12 m = 39.3701 pies
70 kg = 154.323 libras
100 °C = 212 °F
-40 °C = -40 °F
```

#### Solución
```cpp
// Mision 1 - El conversor de unidades con funciones y prototipos.
#include <iostream>

double metros_a_pies(double metros);
double kilos_a_libras(double kilos);
double celsius_a_fahrenheit(double c);

int main()
{
    std::cout << "12 m = " << metros_a_pies(12) << " pies\n";
    std::cout << "70 kg = " << kilos_a_libras(70) << " libras\n";
    std::cout << "100 °C = " << celsius_a_fahrenheit(100) << " °F\n";
    std::cout << "-40 °C = " << celsius_a_fahrenheit(-40) << " °F\n";
    return 0;
}

double metros_a_pies(double metros)
{
    return metros * 3.28084;
}

double kilos_a_libras(double kilos)
{
    return kilos * 2.20462;
}

double celsius_a_fahrenheit(double c)
{
    return c * 9 / 5 + 32;
}
```

#### Al superarla
Lyn se lleva el conversor en el bolsillo y sale corriendo con los pedidos traducidos.

#### Imagen
- Un mostrador con una regla, una balanza y un termómetro de bronce, y un papel con medidas.
- Lyn guarda un papel en la bolsa; Bron le muestra el conversor.

### Micro-misión R01-N05-P5 · El más grande de todos

```meta
lugar: El banco de herramientas de Lima
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R01-N05-M2
```

#### Escena
Lima quiere una sola herramienta para encontrar el más grande, sea de dos o de tres números, enteros o con decimales.
—Con el mismo nombre. Y que la de tres use la de dos.

#### Gheco sugiere
Tres funciones con el mismo nombre, `maximo`, cada una con distintos parámetros (sobrecarga): dos `int`, tres `int` y dos `double`.

Una función puede usar otra: la de tres no necesita escribir todo de nuevo. El mayor de tres es el mayor entre (el mayor de los dos primeros) y el tercero.

#### Desafío
Escribí tres versiones sobrecargadas de `maximo`: para dos `int`, para tres `int` y
para dos `double`. La de tres tiene que **reutilizar** la de dos. Probalas con
`(3, 9)`, `(4, 12, 7)` y `(2.5, 1.75)`.

**Para superarla:**
- Hay tres funciones llamadas `maximo`.
- La versión de tres enteros llama a la de dos.

#### Pasos
1. Arriba de `main`: `int maximo(int a, int b) { return a > b ? a : b; }`
2. `int maximo(int a, int b, int c) { return maximo(maximo(a, b), c); }` (reutiliza la de dos).
3. `double maximo(double a, double b) { return a > b ? a : b; }`
4. En `main`, borrá el comentario. `std::cout << "maximo(3, 9) = " << maximo(3, 9) << "\n";`
5. Igual con `(4, 12, 7)` y `(2.5, 1.75)`.
6. Tocá **Ejecutar**. Tienen que salir 9, 12 y 2.5.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
maximo(3, 9) = 9
maximo(4, 12, 7) = 12
maximo(2.5, 1.75) = 2.5
```

#### Solución
```cpp
// Mision 2 - maximo sobrecargado: dos enteros, tres enteros y dos double.
#include <iostream>

int maximo(int a, int b)
{
    return a > b ? a : b;
}

int maximo(int a, int b, int c)
{
    return maximo(maximo(a, b), c);     // reutiliza la version de dos
}

double maximo(double a, double b)
{
    return a > b ? a : b;
}

int main()
{
    std::cout << "maximo(3, 9) = " << maximo(3, 9) << "\n";
    std::cout << "maximo(4, 12, 7) = " << maximo(4, 12, 7) << "\n";
    std::cout << "maximo(2.5, 1.75) = " << maximo(2.5, 1.75) << "\n";
    return 0;
}
```

#### Al superarla
Las tres versiones responden con el mismo nombre. Lima las cuelga juntas en el banco.

#### Imagen
- Un tablero de herramientas con tres llaves del mismo modelo y distinto tamaño.
- Lima elige una llave; Bron prueba otra.

### Micro-misión R01-N05-P6 · La barra de progreso

```meta
lugar: La torre del reloj
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R01-N05-M3
```

#### Escena
Tesla quiere ver cuánto falta para cada tarea en una barra que se llena. Y que funcione sin decirle todo cada vez.
—Si no le digo el ancho, que use veinte.

#### Gheco sugiere
Los valores por defecto van en la declaración, y siempre los **últimos** parámetros: `int maximo = 100, int ancho = 20, char relleno = '#'`.

Antes de dibujar, recortá el valor para que quede entre 0 y el máximo. La cantidad de casillas llenas es `valor * ancho / maximo` (multiplicá antes de dividir, así no se pierde nada con la división entera).

#### Desafío
Escribí `barra(valor, maximo = 100, ancho = 20, relleno = '#')`, que dibuja una
barra como `[##########..........] 50/100`. Los lugares llenos son
`valor * ancho / maximo`. Si el valor se pasa de los límites, se recorta a 0 o al
máximo. Probala con: `barra(50)`, `barra(30, 40)`, `barra(7, 10, 10)`,
`barra(3, 4, 8, '=')` y `barra(150)`.

**Para superarla:**
- Usa parámetros por defecto para `maximo`, `ancho` y `relleno`.
- Recorta el valor fuera de rango.

#### Pasos
1. Arriba de `main`: `void barra(int valor, int maximo = 100, int ancho = 20, char relleno = '#')`
2. Adentro: si `valor < 0`, `valor = 0;`; si `valor > maximo`, `valor = maximo;`
3. `int llenos = valor * ancho / maximo;` y `std::cout << "[";`
4. `for (int i = 0; i < ancho; i++)` → `std::cout << (i < llenos ? relleno : '.');`
5. Al final: `std::cout << "] " << valor << "/" << maximo << "\n";`
6. En `main`, borrá el comentario y llamá: `barra(50);`, `barra(30, 40);`, `barra(7, 10, 10);`, `barra(3, 4, 8, '=');` y `barra(150);`
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
[##########..........] 50/100
[###############.....] 30/40
[#######...] 7/10
[======..] 3/4
[####################] 100/100
```

#### Solución
```cpp
// Mision 3 - La barra de progreso con parametros por defecto.
#include <iostream>

void barra(int valor, int maximo = 100, int ancho = 20, char relleno = '#')
{
    if (valor < 0) {
        valor = 0;
    }
    if (valor > maximo) {
        valor = maximo;
    }
    int llenos = valor * ancho / maximo;
    std::cout << "[";
    for (int i = 0; i < ancho; i++) {
        std::cout << (i < llenos ? relleno : '.');
    }
    std::cout << "] " << valor << "/" << maximo << "\n";
}

int main()
{
    barra(50);
    barra(30, 40);
    barra(7, 10, 10);
    barra(3, 4, 8, '=');
    barra(150);
    return 0;
}
```

#### Al superarla
Las barras se llenan en la pared de la torre. Tesla mira la que está a la mitad y se pone a trabajar.

#### Imagen
- Una pared con barras de progreso de bronce, algunas llenas y otras a la mitad.
- Tesla señala una barra; Bron llena otra con una manivela.

### Encargo R01-N05-E1 · La cuota del préstamo

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Un banco calcula la cuota fija de un préstamo (sistema francés) con:
`cuota = capital * i * (1 + i)^n / ((1 + i)^n - 1)`, donde `i` es la tasa
**mensual** (la anual / 100 / 12) y `n` la cantidad de cuotas.

Escribí `cuota(capital, tasa_mensual, meses)` (si la tasa es 0, la cuota es
`capital / meses`) y una función `resumen` que muestre las cuotas y el total.
Pedí el capital y la tasa anual y mostrá el resumen para 6, 12 y 24 cuotas.

#### Criterio de aprobación

- Usa `std::pow` de `<cmath>`.
- Separa el cálculo (`cuota`) de la presentación (`resumen`).
- Contempla la tasa 0.

#### Entrada de ejemplo

```
500000
60
```

#### Salida esperada

```
Capital: Tasa anual (%): 
6 cuotas de $98508.73 (total $591052.40)
12 cuotas de $56412.71 (total $676952.46)
24 cuotas de $36235.45 (total $869650.81)
```

#### Solución de referencia

```cpp
// Encargo del Gremio - La cuota de un prestamo (sistema frances) con funciones.
#include <cmath>
#include <iomanip>
#include <iostream>

double cuota(double capital, double tasa_mensual, int meses)
{
    if (tasa_mensual == 0) {
        return capital / meses;
    }
    double factor = std::pow(1 + tasa_mensual, meses);
    return capital * tasa_mensual * factor / (factor - 1);
}

void resumen(double capital, double tasa_anual_pct, int meses)
{
    double c = cuota(capital, tasa_anual_pct / 100 / 12, meses);
    std::cout << meses << " cuotas de $" << c << " (total $" << c * meses << ")\n";
}

int main()
{
    std::cout << std::fixed << std::setprecision(2);
    double capital = 0, tasa = 0;
    std::cout << "Capital: ";
    std::cin >> capital;
    std::cout << "Tasa anual (%): ";
    std::cin >> tasa;
    std::cout << "\n";
    resumen(capital, tasa, 6);
    resumen(capital, tasa, 12);
    resumen(capital, tasa, 24);
    return 0;
}
```

#### Pruebas

##### Tasa cero
```entrada
120000
0
```
```salida
Capital: Tasa anual (%):
6 cuotas de $20000.00 (total $120000.00)
12 cuotas de $10000.00 (total $120000.00)
24 cuotas de $5000.00 (total $120000.00)
```

##### Tasa baja
```entrada
1000000
12
```
```salida
Capital: Tasa anual (%):
6 cuotas de $172548.37 (total $1035290.20)
12 cuotas de $88848.79 (total $1066185.46)
24 cuotas de $47073.47 (total $1129763.33)
```

### Prueba del sello

#### ¿Qué pasa con las variables de una función cuando termina?

Dejan de existir: su alcance es la función.

#### ¿Para qué sirve un prototipo?

Para declarar una función antes de usarla, cuando su definición está más abajo en el archivo.

#### ¿Pueden existir `int f(int)` y `int f(double)`? ¿Y `int f(int)` y `double f(int)`?

Las dos primeras sí (distintos parámetros). Las segundas no: solo cambia el tipo que devuelven, y eso no alcanza para distinguirlas.

#### ¿Dónde van los parámetros con valor por defecto?

Al final de la lista. Si hay prototipo, el valor se escribe en el prototipo.

#### Si una función recibe `int vida` y hace `vida = 0`, ¿cambia la variable de quien la llamó?

No: el parámetro es una copia.

### Soluciones (docente)

Material original: `03-C++/04-Funciones` (sobrecarga y valores por defecto), ampliado desde cero con definición, alcance y prototipos.

## R01-N06 · Referencias

```meta
tipo: tema
padre: R01-N05
precio: 10
criatura: troll
temas: prog.referencias
```

### Crónica

Oto le pide prestada la llave a Bron para ajustar la olla grande. Bron, generoso, le hace una **copia** de la llave en el torno. Oto ajusta la olla con la copia, devuelve la copia, y la llave de Bron sigue igual de mellada. La olla, en cambio, quedó perfecta.

—No te pidió una llave **parecida** —dice {mentor}—. Te pidió **la tuya**. Si querés que el cambio llegue al original, no des una copia: prestá el original. En C++ eso es una **referencia**.

Mientras devuelve la llave, Bron ve en el depósito un pedido viejo, amarillento: **«Bisagras, dos. Que abran algo que no es una puerta»**. Abajo, en lugar de firma, un vitral dibujado. Tesla lo mira y se pone serio un segundo.

### Objetivos

Entender la diferencia entre pasar por **valor** (copia) y por **referencia**
(`T&`, el original); usar referencias para que una función modifique variables
de afuera o devuelva varios resultados; pasar textos y objetos grandes por
`const T&` para no copiarlos; y dar un primer vistazo a los punteros.

### Antes de empezar

- Funciones y parámetros (Funciones).

### Explicación

#### Por valor: se pasa una copia
```cpp
void curar_copia(int vida) { vida += 30; }
int v = 50;
curar_copia(v);     // v sigue en 50
```
El parámetro `vida` es una variable nueva con una **copia** del valor. La función
trabaja sobre la copia; el original no se entera.

#### Por referencia: se pasa el original
```cpp
void curar(int& vida, int cantidad) { vida += cantidad; }
int v = 50;
curar(v, 30);       // v pasa a 80
```
El `&` después del tipo dice: "`vida` no es una variable nueva, es **otro nombre**
para la variable que me pasen". Todo lo que la función le haga a `vida` le pasa a
`v`. La llamada se escribe igual que siempre.

Una referencia:
- **se ata al nacer** y no se puede re-atar a otra variable;
- **no puede estar vacía**: `int& r;` no compila;
- se usa igual que la variable original (sin símbolos raros).

#### Para qué se usan
1. **Modificar variables de quien llama**: `curar`, `intercambiar(a, b)`.
2. **Devolver más de un resultado**: `bool dividir(int a, int b, int& cociente,
   int& resto)` devuelve si se pudo y además llena dos variables.
3. **No copiar cosas grandes** (siguiente sección).

#### `const T&`: leer sin copiar
Copiar un `int` no cuesta nada, pero copiar un texto largo (o, más adelante, un
vector de mil elementos) sí. Con `const std::string&` la función recibe el
original **sin copiarlo** y el `const` le **prohíbe modificarlo**:
```cpp
void mostrar(const std::string& nombre) { std::cout << nombre; }
```
Regla del curso:
- tipos chicos (`int`, `double`, `bool`, `char`): **por valor**;
- textos, vectores y objetos, si solo se leen: **`const T&`**;
- si la función tiene que modificarlos: **`T&`**.

#### Referencias en el `for` de rango
```cpp
for (char c : grito)  { ... }   // c es una COPIA de cada carácter
for (char& c : grito) { ... }   // c ES cada carácter: cambiarlo cambia el texto
```

#### Una trampa: devolver una referencia a algo local
```cpp
const std::string& nombre() { std::string s = "Lima"; return s; }   // ¡mal!
```
`s` muere al terminar la función, y la referencia queda apuntando a nada (una **referencia colgante**, territorio de trolls). Devolvé por valor: `std::string nombre()`.

#### Un vistazo a los punteros
Un **puntero** es una variable que guarda una **dirección de memoria**:
```cpp
int engranajes = 7;
int* p = &engranajes;   // &x = "la dirección de x"
*p = 12;                // *p = "lo que hay donde apunta p": engranajes pasa a 12
int* nada = nullptr;    // un puntero PUEDE no apuntar a nada
```
Un puntero se parece a una referencia, pero puede estar vacío (`nullptr`) y puede
cambiar a dónde apunta. En C++ moderno se usan poco "a mano": las referencias
cubren casi todo, y para la memoria dinámica hay punteros inteligentes (los vas a
ver en la rama 3). Por ahora alcanza con reconocerlos: `T*` es un puntero, `&x` da
una dirección, `*p` es lo apuntado, `p->campo` es un campo de lo apuntado.

> **Si venís de C.** En C, para modificar una variable de afuera se pasaba su
> dirección (`curar(&v)` y `p->vida`). En C++ la referencia hace lo mismo sin
> `&` en la llamada ni `*` o `->` adentro, y sin riesgo de un puntero nulo.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Referencias: otro nombre para una variable que ya existe.
 * Y un primer vistazo a los punteros.
 */
#include <iostream>
#include <string>

// Por VALOR: la funcion recibe una COPIA. Cambiarla no cambia el original.
void curar_copia(int vida)
{
    vida += 30;
}

// Por REFERENCIA (int&): la funcion trabaja sobre el ORIGINAL.
void curar(int& vida, int cantidad)
{
    vida += cantidad;
}

// El caso clasico: intercambiar dos variables de afuera.
void intercambiar(int& a, int& b)
{
    int tmp = a;
    a = b;
    b = tmp;
}

// const&: se lee el original sin copiarlo y sin poder modificarlo.
void mostrar(const std::string& nombre, int vida)
{
    std::cout << "  " << nombre << ": vida " << vida << "\n";
}

int main()
{
    int vida = 50;
    curar_copia(vida);
    std::cout << "Tras curar_copia: " << vida << " (no cambio)\n";
    curar(vida, 30);
    std::cout << "Tras curar:       " << vida << "\n";

    int x = 1, y = 9;
    intercambiar(x, y);
    std::cout << "x=" << x << " y=" << y << " (intercambiados)\n";

    // Una referencia local es un alias: tocar el alias es tocar el original.
    int& alias = vida;
    alias -= 100;
    std::cout << "Tras alias -= 100: vida = " << vida << "\n";
    mostrar("Lima", vida);

    // for de rango con referencia: modifica cada caracter del texto
    std::string grito = "a la torre";
    for (char& c : grito) {
        if (c >= 'a' && c <= 'z') {
            c = static_cast<char>(c - 'a' + 'A');
        }
    }
    std::cout << grito << "\n";

    // Punteros (vistazo): una variable que guarda una DIRECCION de memoria.
    int engranajes = 7;
    int* p = &engranajes;          // & = "la direccion de"
    *p = 12;                       // * = "lo que hay en esa direccion"
    std::cout << "engranajes = " << engranajes << "\n";
    int* nada = nullptr;           // un puntero puede no apuntar a nada
    std::cout << "¿nada apunta a algo? " << (nada != nullptr ? "si" : "no") << "\n";
    return 0;
}
```

### Salida esperada

```
Tras curar_copia: 50 (no cambio)
Tras curar:       80
x=9 y=1 (intercambiados)
Tras alias -= 100: vida = -20
  Lima: vida -20
A LA TORRE
engranajes = 12
¿nada apunta a algo? no
```

### ¿Para qué sirve?

Las referencias están en todo el C++ profesional: casi todas las funciones reciben sus datos grandes por `const&` para no copiarlos, y las que "devuelven varias cosas" o actualizan un estado (el jugador, la cuenta, el inventario) reciben `&`. En un juego, `mover(Jugador& j)` o `aplicar_gravedad(Particula& p)` trabajan sobre el objeto real, sin copias.

### Errores habituales

**Troll: referencia sin inicializar.**
```
main.cpp:1:19: error: ‘r’ declared as reference but not initialized
```

**Goblin: pasar un número suelto a un `T&`.** Una referencia no constante necesita
una **variable**:
```
main.cpp:2:20: error: cannot bind non-const lvalue reference of type ‘int&’ to an rvalue of type ‘int’
    2 | int main() { curar(5); return 0; }
```
`curar(5)` no tiene sentido: ¿qué variable se curaría?

**Troll: devolver una referencia a una variable local.**
```
main.cpp:2:62: warning: reference to local variable ‘s’ returned [-Wreturn-local-addr]
```

**Ogro: olvidar el `&`.** `void curar(int vida)` compila perfecto… y no cura a
nadie. Si una función "no hace nada", revisá si le falta el `&`.

**Ogro: el `for` de rango sin `&`.** `for (char c : texto) c = 'X';` cambia copias, así que el texto queda igual.

**Troll: desreferenciar `nullptr`.** `int* p = nullptr; *p = 3;` hace que el
programa se corte (*Segmentation fault*). Antes de usar un puntero que puede estar
vacío, preguntá `if (p != nullptr)`.

### Micro-misión R01-N06-P1 · La llave prestada

```meta
lugar: El depósito de la Ciudadela
personajes: Bron, Oto
carta: Referencia | void ajustar(int& p) recibe EL ORIGINAL · sin &, recibe una copia y el cambio se pierde al salir
recompensa: xp 10, oro 10
```

#### Escena
Oto le pide la llave a Bron para ajustar la presión de la olla grande. Bron, generoso, le hace una **copia** en el torno. Oto ajusta con la copia… y la olla sigue igual.

#### Gheco sugiere
Cuando llamás a una función, recibe una **copia** del dato: si la cambia, la variable de afuera no se entera.

Con `&` en el parámetro, la función recibe una **referencia**: otro nombre para **la misma** variable. Lo que cambia adentro, cambia afuera.

```cpp
void sumar_uno(int& x)
{
    x = x + 1;
}

int puntos = 4;
sumar_uno(puntos);   // puntos ahora vale 5
```

#### Desafío
Hacé que la función ajuste la presión de verdad.

#### Pasos
1. Buscá `void ajustar(int p)`.
2. Cambiá `int p` por `int& p`: el `&` hace que la función reciba la variable original, no una copia.
3. Tocá **Ejecutar**. Tiene que salir `Presion de la olla: 75`.

#### Código inicial
```cpp
#include <iostream>

void ajustar(int p)
{
    p = p - 15;
}

int main()
{
    int presion = 90;
    ajustar(presion);
    std::cout << "Presion de la olla: " << presion << "\n";
    return 0;
}
```

#### Salida esperada
```
Presion de la olla: 75
```

#### Solución
```cpp
#include <iostream>

void ajustar(int& p)
{
    p = p - 15;
}

int main()
{
    int presion = 90;
    ajustar(presion);
    std::cout << "Presion de la olla: " << presion << "\n";
    return 0;
}
```

#### Al superarla
La olla baja a 75 y deja de silbar. Oto devuelve la llave de verdad, con olor a guiso.

#### Imagen
- Una olla gigante con un manómetro que baja de 90 a 75.
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto con un engranaje bordado, delantal con manchas violetas, cucharón de bronce) ajusta una válvula con una llave inglesa cian.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) mira, satisfecho.

### Micro-misión R01-N06-P2 · Dos respuestas de una vez

```meta
lugar: El depósito de la Ciudadela
personajes: Bron, Lima
carta: Varios resultados | una función devuelve uno con return · para devolver dos, recibe dos referencias y las llena
recompensa: xp 10, oro 10
```

#### Escena
Lima quiere una función que, de una sola vez, diga cuántas tuercas van por caja **y** cuántas sobran. Bron escribió la función, pero los resultados nunca llegan a `main`.

#### Gheco sugiere
Una función solo devuelve una cosa con `return`. Si necesitás dos resultados, una forma es recibir dos variables por referencia (`int&`) y escribir en ellas:

```cpp
void partir(int total, int& mitad, int& sobra)
```

Quien la llama le pasa sus variables, y al volver ya tienen los resultados.

#### Desafío
Hacé que los dos resultados lleguen a `main`.

#### Pasos
1. Buscá la línea de `void repartir(...)`.
2. Agregá `&` a los dos últimos parámetros, así: `int& por_caja, int& sobran`.
3. Tocá **Ejecutar**. Tiene que salir `Por caja: 7, sobran: 5`.

#### Código inicial
```cpp
#include <iostream>

void repartir(int tuercas, int cajas, int por_caja, int sobran)
{
    por_caja = tuercas / cajas;
    sobran = tuercas % cajas;
}

int main()
{
    int por_caja = 0;
    int sobran = 0;
    repartir(47, 6, por_caja, sobran);
    std::cout << "Por caja: " << por_caja << ", sobran: " << sobran << "\n";
    return 0;
}
```

#### Salida esperada
```
Por caja: 7, sobran: 5
```

#### Solución
```cpp
#include <iostream>

void repartir(int tuercas, int cajas, int& por_caja, int& sobran)
{
    por_caja = tuercas / cajas;
    sobran = tuercas % cajas;
}

int main()
{
    int por_caja = 0;
    int sobran = 0;
    repartir(47, 6, por_caja, sobran);
    std::cout << "Por caja: " << por_caja << ", sobran: " << sobran << "\n";
    return 0;
}
```

#### Al superarla
Siete por caja y sobran cinco. Lima anota los dos números con su letra de relojera.

#### Imagen
- Seis cajas con siete tuercas cada una y cinco tuercas sueltas.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) escribe en un cuaderno.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) cierra las cajas.

### Micro-misión R01-N06-P3 · El pedido de las bisagras

```meta
lugar: El depósito de la Ciudadela
personajes: Bron, Lima, Tesla
carta: Intercambiar | void cambiar(std::string& a, std::string& b) { std::string t = a; a = b; b = t; } · hacen falta las dos referencias
recompensa: xp 15, oro 15
```

#### Escena
Bron y Lima tienen que cambiar los turnos de guardia del depósito. Bron escribe una función para intercambiarlos, y los turnos quedan igual.
Mientras lo arregla, ve en un estante un pedido viejo y amarillento: **«Bisagras, dos. Que abran algo que no es una puerta»**, firmado con un vitral dibujado. Tesla lo mira y se pone serio un segundo.

#### Gheco sugiere
Para intercambiar dos variables hace falta una auxiliar, como para cambiar el contenido de dos vasos necesitás un tercer vaso:

```cpp
std::string aux = a;
a = b;
b = aux;
```

Para que el cambio llegue afuera, la función tiene que recibir las **dos** variables por referencia (`&`). Si una va por copia, solo cambia la copia.

#### Desafío
Hacé que el intercambio llegue a `main`.

#### Pasos
1. Buscá `void cambiar(std::string a, std::string b)`.
2. Agregá `&` a los dos, así: `std::string& a, std::string& b`.
3. Tocá **Ejecutar**. Mañana tiene que quedar Lima y tarde Bron.

#### Código inicial
```cpp
#include <iostream>
#include <string>

void cambiar(std::string a, std::string b)
{
    std::string t = a;
    a = b;
    b = t;
}

int main()
{
    std::string manana = "Bron";
    std::string tarde = "Lima";
    cambiar(manana, tarde);
    std::cout << "Manana: " << manana << "\n";
    std::cout << "Tarde: " << tarde << "\n";
    return 0;
}
```

#### Salida esperada
```
Manana: Lima
Tarde: Bron
```

#### Solución
```cpp
#include <iostream>
#include <string>

void cambiar(std::string& a, std::string& b)
{
    std::string t = a;
    a = b;
    b = t;
}

int main()
{
    std::string manana = "Bron";
    std::string tarde = "Lima";
    cambiar(manana, tarde);
    std::cout << "Manana: " << manana << "\n";
    std::cout << "Tarde: " << tarde << "\n";
    return 0;
}
```

#### Al superarla
Lima a la mañana, Bron a la tarde. El pedido de las bisagras queda en el bolsillo de Bron; Tesla no le pide que lo devuelva.

#### Imagen
- Un estante del depósito con un pedido amarillento que tiene un vitral dibujado en lugar de firma.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) lee el pedido.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) mira por encima de su hombro, serio.

### Micro-misión R01-N06-P4 · Vida con límites

```meta
lugar: La Arena bajo la Ciudadela
personajes: Bron, Gheco, Oto
recompensa: xp 10, monedas 4
antes: R01-N06-M1
```

#### Escena
Oto cuida la vida de los luchadores de la Arena con su cucharón: les da guiso cuando están heridos.
—Pero no más que el máximo, que después no pueden moverse.

#### Gheco sugiere
Las dos funciones reciben la vida por referencia (`int& vida`), así cambian la original.

- `recibir_dano`: resta y, si quedó menos de 0, la deja en 0.
- `curar`: suma y, si se pasó del máximo, la deja en el máximo.

#### Desafío
Escribí `recibir_dano(int& vida, int dano)`, que nunca deje la vida bajo 0, y
`curar(int& vida, int cantidad, int maximo)`, que nunca la deje sobre el máximo.
Empezá con 80 de vida (máximo 100): recibí 35 de daño, curá 70 y recibí 250.

**Para superarla:**
- Las dos funciones reciben la vida por referencia.
- La vida se mantiene entre 0 y el máximo.

#### Pasos
1. Arriba de `main`: `void recibir_dano(int& vida, int dano)` → `vida -= dano;` y, si `vida < 0`, `vida = 0;`
2. `void curar(int& vida, int cantidad, int maximo)` → `vida += cantidad;` y, si `vida > maximo`, `vida = maximo;`
3. En `main`, borrá el comentario. `const int MAXIMO = 100;` e `int vida = 80;`
4. `recibir_dano(vida, 35);` y `std::cout << "Tras 35 de daño: " << vida << "\n";`
5. `curar(vida, 70, MAXIMO);` y `"Tras curar 70: "`. Después `recibir_dano(vida, 250);` y `"Tras 250 de daño: "`.
6. Tocá **Ejecutar**. Tienen que salir 45, 100 y 0.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
Tras 35 de daño: 45
Tras curar 70: 100
Tras 250 de daño: 0
```

#### Solución
```cpp
// Mision 1 - recibir_dano y curar por referencia, sin salirse de 0..maximo.
#include <iostream>

void recibir_dano(int& vida, int dano)
{
    vida -= dano;
    if (vida < 0) {
        vida = 0;
    }
}

void curar(int& vida, int cantidad, int maximo)
{
    vida += cantidad;
    if (vida > maximo) {
        vida = maximo;
    }
}

int main()
{
    const int MAXIMO = 100;
    int vida = 80;
    recibir_dano(vida, 35);
    std::cout << "Tras 35 de daño: " << vida << "\n";
    curar(vida, 70, MAXIMO);
    std::cout << "Tras curar 70: " << vida << "\n";
    recibir_dano(vida, 250);
    std::cout << "Tras 250 de daño: " << vida << "\n";
    return 0;
}
```

#### Al superarla
Ningún luchador sale de la Arena con menos de 0 ni con más de 100. Oto sirve guiso para todos.

#### Imagen
- Una arena subterránea con tribunas de piedra y una olla grande humeante al costado.
- Oto sirve guiso con un cucharón de bronce; Bron se cura un raspón.

### Micro-misión R01-N06-P5 · Ordenar tres

```meta
lugar: El depósito de la Ciudadela
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R01-N06-M2
```

#### Escena
Lima tiene tres cajas de piezas desordenadas en el estante.
—Ordenalas de menor a mayor. Pero las de verdad, no una copia.

#### Gheco sugiere
Primero `intercambiar(int& a, int& b)`, con una auxiliar.

Después, `ordenar3` la usa: compara de a dos vecinos y, si están al revés, los intercambia. Alcanza con tres comparaciones en este orden: a con b, b con c, y otra vez a con b (porque el más chico puede haber llegado al medio).

#### Desafío
Escribí `intercambiar(int& a, int& b)` y, usándola, `ordenar3(int& a, int& b,
int& c)`, que deja las tres variables de menor a mayor. Pedí tres números y
mostralos ordenados.

**Para superarla:**
- `ordenar3` usa `intercambiar`.
- Funciona con cualquier orden de entrada (probá también con repetidos).

#### Pasos
1. Arriba de `main`: `void intercambiar(int& a, int& b)` → `int tmp = a;`, `a = b;` y `b = tmp;`
2. `void ordenar3(int& a, int& b, int& c)`: tres `if`. Si `a > b`, `intercambiar(a, b);`. Si `b > c`, `intercambiar(b, c);`. Y otra vez si `a > b`, `intercambiar(a, b);`
3. En `main`, borrá el comentario. `int a = 0, b = 0, c = 0;`, pedí `"Tres números: "`, `std::cin >> a >> b >> c;` y `std::cout << "\n";`
4. `ordenar3(a, b, c);` y `std::cout << "Ordenados: " << a << " " << b << " " << c << "\n";`
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
42 7 19
```

#### Salida esperada
```
Tres números: 
Ordenados: 7 19 42
```

#### Solución
```cpp
// Mision 2 - ordenar3: deja tres variables de menor a mayor, usando intercambiar.
#include <iostream>

void intercambiar(int& a, int& b)
{
    int tmp = a;
    a = b;
    b = tmp;
}

void ordenar3(int& a, int& b, int& c)
{
    if (a > b) {
        intercambiar(a, b);
    }
    if (b > c) {
        intercambiar(b, c);
    }
    if (a > b) {
        intercambiar(a, b);
    }
}

int main()
{
    int a = 0, b = 0, c = 0;
    std::cout << "Tres números: ";
    std::cin >> a >> b >> c;
    std::cout << "\n";
    ordenar3(a, b, c);
    std::cout << "Ordenados: " << a << " " << b << " " << c << "\n";
    return 0;
}
```

#### Al superarla
Las tres cajas quedan ordenadas en el estante, las mismas que estaban. Lima las etiqueta.

#### Imagen
- Un estante con tres cajas de distinto tamaño, de la más chica a la más grande.
- Lima etiqueta una caja; Bron mueve otra.

### Micro-misión R01-N06-P6 · La división con resto

```meta
lugar: El depósito de la Ciudadela
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R01-N06-M3
```

#### Escena
Tesla quiere una herramienta que reparta piezas y diga cuántas sobran, todo de una vez.
—Y si alguien quiere repartir entre cero, que diga que no puede.

#### Gheco sugiere
La función devuelve un `bool` para avisar si pudo hacer la cuenta, y deja los resultados en dos referencias.

- Si `b` es 0, no se puede dividir: devolvé `false` sin tocar nada.
- Si no, guardá el cociente (`/`) y el resto (`%`) en las referencias y devolvé `true`.

Quien la llama pregunta: `if (dividir(...))`.

#### Desafío
Escribí `bool dividir(int a, int b, int& cociente, int& resto)`: si `b` es 0,
devuelve `false` y no toca nada; si no, llena cociente y resto y devuelve `true`.
Probala con 47 / 5 y con 10 / 0.

**Para superarla:**
- Devuelve el éxito con `bool` y los resultados por referencia.
- No divide por cero.

#### Pasos
1. Arriba de `main`: `bool dividir(int a, int b, int& cociente, int& resto)`.
2. Adentro: si `b == 0`, `return false;`. Si no: `cociente = a / b;`, `resto = a % b;` y `return true;`
3. En `main`, borrá el comentario. `int cociente = 0, resto = 0;`
4. `if (dividir(47, 5, cociente, resto))` → `std::cout << "47 / 5 = " << cociente << " resto " << resto << "\n";`
5. `if (!dividir(10, 0, cociente, resto))` → `std::cout << "10 / 0: no se puede\n";`
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
47 / 5 = 9 resto 2
10 / 0: no se puede
```

#### Solución
```cpp
// Mision 3 - dividir: devuelve si se pudo, y el cociente y el resto por referencia.
#include <iostream>

bool dividir(int a, int b, int& cociente, int& resto)
{
    if (b == 0) {
        return false;
    }
    cociente = a / b;
    resto = a % b;
    return true;
}

int main()
{
    int cociente = 0, resto = 0;
    if (dividir(47, 5, cociente, resto)) {
        std::cout << "47 / 5 = " << cociente << " resto " << resto << "\n";
    }
    if (!dividir(10, 0, cociente, resto)) {
        std::cout << "10 / 0: no se puede\n";
    }
    return 0;
}
```

#### Al superarla
La herramienta reparte 47 piezas entre 5 y dice que sobran 2. Con cero, se niega con educación.

#### Imagen
- Cinco cajas con nueve piezas cada una y dos piezas sueltas al lado.
- Tesla anota el resultado; Bron cuenta las piezas sueltas.

### Encargo R01-N06-E1 · Códigos de producto

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

En el depósito, los códigos se cargan de cualquier manera: `ab-12 c9`, `AB12C9`,
`Ab 12-c9`. Escribí `normalizar(std::string& codigo)`, que deja el código en
mayúsculas y sin espacios ni guiones, modificando el texto que recibe. Pedí un
código (con `getline`) y mostralo normalizado con su largo.

#### Criterio de aprobación

- Recibe el texto por referencia y lo modifica.
- Quita espacios y guiones y pasa a mayúsculas.

#### Entrada de ejemplo

```
ab-12 c9 x
```

#### Salida esperada

```
Código: 
Normalizado: AB12C9X (7 caracteres)
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Normalizar codigos de producto: mayusculas y sin espacios.
#include <iostream>
#include <string>

void normalizar(std::string& codigo)
{
    std::string limpio;
    for (char c : codigo) {
        if (c == ' ' || c == '-') {
            continue;
        }
        if (c >= 'a' && c <= 'z') {
            c = static_cast<char>(c - 'a' + 'A');
        }
        limpio += c;
    }
    codigo = limpio;
}

int main()
{
    std::string codigo;
    std::cout << "Código: ";
    std::getline(std::cin, codigo);
    std::cout << "\n";
    normalizar(codigo);
    std::cout << "Normalizado: " << codigo << " (" << codigo.size() << " caracteres)\n";
    return 0;
}
```

#### Pruebas

##### Ya normalizado
```entrada
XY99
```
```salida
Código:
Normalizado: XY99 (4 caracteres)
```

##### Solo guiones y espacios en el medio
```entrada
a - b - c   1
```
```salida
Código:
Normalizado: ABC1 (4 caracteres)
```

### Prueba del sello

#### ¿Qué diferencia hay entre `void f(int x)` y `void f(int& x)`?

La primera recibe una copia; la segunda, el original: los cambios a `x` se ven afuera.

#### ¿Por qué conviene `const std::string&` para un texto que solo se lee?

Porque no copia el texto y el `const` impide modificarlo por error.

#### ¿Por qué no compila `curar(5)` si `curar` recibe `int&`?

Porque una referencia no constante necesita una variable a la que atarse, y `5` no lo es.

#### ¿Qué es una referencia colgante?

Una referencia a algo que ya dejó de existir, como una variable local de una función que ya terminó.

#### ¿Qué hacen `&x` y `*p` con punteros?

`&x` da la dirección de `x`; `*p` es el valor que está en la dirección que guarda `p`.

### Soluciones (docente)

Material original: `03-C++/03-Referencias`, ampliado desde cero. Los punteros se presentan solo como vistazo; se usan en serio con polimorfismo (rama 2) y punteros inteligentes (rama 3).

## R01-N07 · Vectores: listas que crecen

```meta
tipo: tema
padre: R01-N06
precio: 10
criatura: orco
temas: col.listas
```

### Crónica

En la torre del reloj, los engranajes cuelgan de una cadena, numerados desde el **cero**. Bron, que contó toda la vida desde el uno, pide el engranaje número 10 de una cadena de 10.

Lo que encuentra en el lugar 10 no es un engranaje: es un **orco** dormido, que se despierta de muy mal humor. Lima lo espanta con la lima. —Los números empiezan en cero —le dice a Bron—. Como la paciencia de Tesla.

—Diez variables para diez engranajes es una locura —dice {mentor}—. Un **vector** los guarda juntos, en orden, y se estira cuando llegan más. El último es el `size() - 1`. El de al lado del último es del orco.

### Objetivos

Guardar muchos valores en un `std::vector`: crearlo, agregar y quitar elementos,
acceder por posición, recorrerlo, pasarlo a funciones y usar los algoritmos
básicos de `<algorithm>` (ordenar, buscar, contar, máximo). Armar grillas con
un vector de vectores.

### Antes de empezar

- Bucles y el `for` de rango (Bucles).
- Pasar por `&` y `const&` (Referencias).

### Explicación

#### Crear un vector
`std::vector<T>` (de `<vector>`) es una lista de valores **del mismo tipo**, en
orden, que crece sola:
```cpp
std::vector<int> cargas;                    // vacío
std::vector<int> cargas = {40, 15, 70};     // con valores
std::vector<int> pisos(4, 1);               // 4 elementos, todos en 1
std::vector<std::string> torres = {"Norte", "Reloj"};
```
Entre `< >` va el tipo de los elementos.

#### Acceder y modificar
Los elementos se numeran **desde 0**: en un vector de 5, las posiciones van de 0
a 4.
| Operación | Qué hace |
|---|---|
| `v[i]` | el elemento `i` (sin revisar si existe) |
| `v.at(i)` | el elemento `i`, **revisando**: si no existe, el programa se corta con un error claro |
| `v.front()` / `v.back()` | el primero / el último |
| `v.size()` | cuántos hay |
| `v.empty()` | ¿está vacío? |
| `v.push_back(x)` | agregar `x` al final |
| `v.pop_back()` | quitar el último |
| `v.insert(v.begin() + i, x)` | insertar `x` en la posición `i` |
| `v.erase(v.begin() + i)` | borrar el elemento `i` (los de atrás se corren) |
| `v.clear()` | vaciarlo |

`v.begin()` señala el primer elemento y `v.end()` **el lugar después del último**.
`v.begin() + 2` es la posición 2. (Esas "señales" se llaman **iteradores**; los vas
a conocer a fondo en la rama 4.)

#### Recorrer
```cpp
for (int x : cargas) { ... }             // cada valor (copia)
for (int& x : cargas) { x *= 2; }        // cada valor, para modificarlo
for (std::size_t i = 0; i < cargas.size(); i++) { ... cargas[i] ... }   // con índice
```
El índice se declara `std::size_t` (un entero sin signo) porque `size()` devuelve
ese tipo; con `int`, `g++` avisa que se comparan enteros de distinto signo.

#### Vectores y funciones
Un vector se pasa como cualquier cosa grande:
- solo para leerlo: `const std::vector<int>& v`;
- para modificarlo: `std::vector<int>& v`;
- una función puede **devolver** un vector: `std::vector<int> pares(int n)`.

Y, a diferencia de los arrays de C, un vector se puede **copiar** con `=` y
**comparar** con `==`.

#### Algoritmos de `<algorithm>`
Trabajan sobre un **rango**: de `v.begin()` a `v.end()`.
```cpp
std::sort(v.begin(), v.end());                        // ordenar de menor a mayor
std::reverse(v.begin(), v.end());                     // dar vuelta
std::count(v.begin(), v.end(), 15);                   // cuántas veces aparece 15
*std::max_element(v.begin(), v.end());                // el mayor (ojo: v no vacío)
std::find(v.begin(), v.end(), 55) != v.end();         // ¿está el 55?
```
`find` devuelve dónde está, o `v.end()` si no lo encontró. `max_element` devuelve
**dónde** está el mayor; el `*` de adelante da el valor.

#### Grillas: un vector de vectores
```cpp
std::vector<std::vector<char>> mapa(3, std::vector<char>(5, '.'));   // 3 filas de 5
mapa[1][2] = 'T';     // fila 1, columna 2
```
Es la forma natural de guardar un tablero, un mapa de juego o una planilla.

> **Si venís de C.** `std::vector` reemplaza a los arrays y a todo el
> `malloc`/`realloc`/`free` de un array dinámico: crece solo y se libera solo
> cuando termina su alcance.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * std::vector: una lista de valores que crece sola.
 */
#include <algorithm>   // std::sort, std::find, std::count, std::max_element
#include <iostream>
#include <string>
#include <vector>

// Recibe el vector por const& : lo lee sin copiarlo.
void mostrar(const std::string& titulo, const std::vector<int>& v)
{
    std::cout << titulo << " (" << v.size() << "):";
    for (int x : v) {
        std::cout << " " << x;
    }
    std::cout << "\n";
}

// Recibe el vector por & : lo modifica.
void duplicar(std::vector<int>& v)
{
    for (int& x : v) {
        x *= 2;
    }
}

int main()
{
    std::vector<int> cargas = {40, 15, 70, 15, 25};   // con valores iniciales
    mostrar("Cargas", cargas);

    cargas.push_back(55);                              // agregar al final
    std::cout << "Primera: " << cargas[0] << ", última: " << cargas.back() << "\n";
    cargas[1] = 18;                                    // cambiar por posicion
    mostrar("Tras agregar y cambiar", cargas);

    cargas.erase(cargas.begin() + 2);                  // borrar la posicion 2 (el 70)
    cargas.insert(cargas.begin(), 5);                  // insertar al principio
    mostrar("Tras borrar e insertar", cargas);

    // Recorrer con indice cuando hace falta la posicion
    for (std::size_t i = 0; i < cargas.size(); i++) {
        if (cargas[i] > 20) {
            std::cout << "  la carga " << i << " pesa " << cargas[i] << "\n";
        }
    }

    // Algoritmos de <algorithm>: trabajan sobre el rango begin()..end()
    std::cout << "Hay " << std::count(cargas.begin(), cargas.end(), 15) << " cargas de 15\n";
    std::cout << "La más pesada: " << *std::max_element(cargas.begin(), cargas.end()) << "\n";
    if (std::find(cargas.begin(), cargas.end(), 55) != cargas.end()) {
        std::cout << "Está la carga de 55\n";
    }
    std::sort(cargas.begin(), cargas.end());
    mostrar("Ordenadas", cargas);

    duplicar(cargas);
    mostrar("Duplicadas", cargas);

    // Un vector de textos, y uno de un tamanio dado
    std::vector<std::string> torres = {"Norte", "Reloj", "Vapor"};
    torres.push_back("Faro");
    std::vector<int> pisos(torres.size(), 1);          // 4 elementos, todos en 1
    pisos[1] = 7;
    for (std::size_t i = 0; i < torres.size(); i++) {
        std::cout << torres[i] << ": " << pisos[i] << " piso(s)\n";
    }

    // Un vector de vectores: una grilla de 3 filas x 5 columnas
    std::vector<std::vector<char>> mapa(3, std::vector<char>(5, '.'));
    mapa[1][2] = 'T';
    for (const std::vector<char>& fila : mapa) {
        for (char c : fila) {
            std::cout << c;
        }
        std::cout << "\n";
    }

    // .at() revisa el indice; [] no.
    std::cout << "cargas.at(0) = " << cargas.at(0) << "\n";
    return 0;
}
```

### Salida esperada

```
Cargas (5): 40 15 70 15 25
Primera: 40, última: 55
Tras agregar y cambiar (6): 40 18 70 15 25 55
Tras borrar e insertar (6): 5 40 18 15 25 55
  la carga 1 pesa 40
  la carga 4 pesa 25
  la carga 5 pesa 55
Hay 1 cargas de 15
La más pesada: 55
Está la carga de 55
Ordenadas (6): 5 15 18 25 40 55
Duplicadas (6): 10 30 36 50 80 110
Norte: 1 piso(s)
Reloj: 7 piso(s)
Vapor: 1 piso(s)
Faro: 1 piso(s)
.....
..T..
.....
cargas.at(0) = 10
```

### ¿Para qué sirve?

Casi todo programa maneja listas: los productos de un carrito, los alumnos de un curso, los enemigos en pantalla, las líneas de un archivo, los puntajes de una tabla. `std::vector` es, por lejos, el contenedor más usado de C++: rápido, simple y seguro. Las grillas de vectores son la base de los mapas de los juegos por casillas y de cualquier planilla.

### Errores habituales

**Orco: fuera de rango con `[]`.** En un vector de 5, `v[5]` no existe. Con `[]` no hay aviso, y se lee memoria ajena (comportamiento indefinido). Con `.at(5)` el programa se corta y dice por qué:
```
terminate called after throwing an instance of 'std::out_of_range'
  what():  vector::_M_range_check: __n (which is 5) >= this->size() (which is 5)
```

**Orco: `front`, `back` o `max_element` de un vector vacío.** No hay nada que
devolver: comportamiento indefinido. Preguntá antes `if (!v.empty())`.

**Goblin: comparar `int` con `size()`.**
```
main.cpp:2:68: warning: comparison of integer expressions of different signedness: ‘int’ and ‘std::vector<int>::size_type’ {aka ‘long unsigned int’} [-Wsign-compare]
```
Usá `std::size_t` para el índice, o el `for` de rango.

**Ogro: modificar con el `for` de rango sin `&`.** `for (int x : v) x *= 2;` no
cambia el vector.

**Orco: agregar o borrar mientras se recorre con el `for` de rango.**
`push_back` o `erase` dentro de `for (int x : v)` rompe el recorrido. Si necesitás
borrar mientras recorrés, usá índices con cuidado o armá un vector nuevo.

**Troll: pasar un vector por valor sin querer.** `void mostrar(std::vector<int>
v)` copia todo el vector en cada llamada. Para leer, `const std::vector<int>&`.

### Micro-misión R01-N07-P1 · El orco del lugar 10

```meta
lugar: La torre del reloj
personajes: Bron, Lima
criatura: orco
carta: Vector | std::vector<int> v = {...}; · posiciones de 0 a v.size() - 1 · v.at(i) avisa si te pasás
recompensa: xp 10, oro 10
```

#### Escena
En la torre del reloj, los engranajes cuelgan de una cadena numerada desde **cero**. Bron recorre la cadena hasta el lugar 10 de una cadena de 10, y en ese lugar encuentra un **orco** dormido. El programa revienta con un `out_of_range`.

#### Gheco sugiere
Un **vector** (`std::vector`) es una lista de valores del mismo tipo, uno detrás del otro, que puede crecer:

```cpp
std::vector<int> notas = {7, 9, 6};
```

Cada uno se usa con su posición, que se cuenta **desde 0**: este tiene `notas[0]`, `notas[1]` y `notas[2]`. `notas.size()` dice cuántos hay (3), así que el último es el `size() - 1`.

Para recorrerlo, el bucle sigue mientras `i < notas.size()`. `.at(i)` es como `[i]`, pero si te pasás, avisa con un error en vez de leer basura.

En el código, el índice es `std::size_t`: un entero sin negativos, el tipo que usa C++ para posiciones y tamaños (es lo que devuelve `.size()`).

#### Desafío
Arreglá la condición del bucle.

#### Pasos
1. Buscá `i <= dientes.size()` en el `for`.
2. Cambiá `<=` por `<`, porque la última posición es `size() - 1`.
3. Tocá **Ejecutar**. Tiene que salir `172`.

#### Código inicial
```cpp
#include <iostream>
#include <vector>

int main()
{
    std::vector<int> dientes = {12, 40, 60, 24, 36};
    int total = 0;
    for (std::size_t i = 0; i <= dientes.size(); i++) {
        total += dientes.at(i);
    }
    std::cout << "Dientes en la cadena: " << total << "\n";
    return 0;
}
```

#### Salida esperada
```
Dientes en la cadena: 172
```

#### Solución
```cpp
#include <iostream>
#include <vector>

int main()
{
    std::vector<int> dientes = {12, 40, 60, 24, 36};
    int total = 0;
    for (std::size_t i = 0; i < dientes.size(); i++) {
        total += dientes.at(i);
    }
    std::cout << "Dientes en la cadena: " << total << "\n";
    return 0;
}
```

#### Al superarla
Ciento setenta y dos dientes, y el orco sigue durmiendo. Lima le dice a Bron que los números empiezan en cero, como la paciencia de Tesla.

#### Imagen
- Una cadena vertical de engranajes numerados del 0 al 4 en una torre de reloj; en el lugar 5, un orco dormido.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) retrocede en puntas de pie.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) le hace señas de silencio.

### Micro-misión R01-N07-P2 · La tabla de carreras

```meta
lugar: La pista alrededor de las torres
personajes: Lyn, Bron
carta: push_back y sort | v.push_back(x) agrega al final · std::sort(v.begin(), v.end()) ordena de menor a mayor (#include <algorithm>)
recompensa: xp 10, oro 10
```

#### Escena
Lyn corrió varias vueltas y anotó cada tiempo en segundos. Quiere verlos ordenados, del mejor al peor, y saber el mejor. Bron los guarda, pero nunca los ordena.

#### Gheco sugiere
Un vector puede empezar vacío y crecer: `push_back(x)` agrega `x` al final.

Para ordenarlo, la biblioteca `<algorithm>` trae `std::sort`:

```cpp
std::sort(v.begin(), v.end());
```

`begin()` y `end()` marcan dónde empieza y dónde termina lo que hay que ordenar. Queda de menor a mayor.

#### Desafío
Ordená los tiempos antes de mostrarlos.

#### Pasos
1. Buscá la línea `std::cout << "Tiempos:";`.
2. Justo arriba, agregá `std::sort(tiempos.begin(), tiempos.end());`
3. Tocá **Ejecutar**. Los tiempos tienen que salir de menor a mayor.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main()
{
    std::vector<int> tiempos;
    int t = 0;
    while (std::cin >> t) {
        tiempos.push_back(t);
    }
    std::cout << "Tiempos:";
    for (int x : tiempos) {
        std::cout << " " << x;
    }
    std::cout << "\nMejor: " << tiempos[0] << " segundos\n";
    return 0;
}
```

#### Entrada
```
64 58 71 55 60
```

#### Salida esperada
```
Tiempos: 55 58 60 64 71
Mejor: 55 segundos
```

#### Solución
```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main()
{
    std::vector<int> tiempos;
    int t = 0;
    while (std::cin >> t) {
        tiempos.push_back(t);
    }
    std::sort(tiempos.begin(), tiempos.end());
    std::cout << "Tiempos:";
    for (int x : tiempos) {
        std::cout << " " << x;
    }
    std::cout << "\nMejor: " << tiempos[0] << " segundos\n";
    return 0;
}
```

#### Al superarla
Cincuenta y cinco segundos. Lyn lo grita desde lo alto de la torre del reloj, para que lo escuche toda la Ciudadela.

#### Imagen
- Un pizarrón en la pista con cinco tiempos ordenados de menor a mayor.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) grita desde lo alto de una torre.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) escribe el último tiempo con tiza.

### Micro-misión R01-N07-P3 · El tablero de la torre

```meta
lugar: La torre del reloj
personajes: Bron, Tesla
carta: Grilla | std::vector<std::vector<char>> g(3, std::vector<char>(4, '.')); · g[fila][columna]
recompensa: xp 15, oro 15
```

#### Escena
El tablero de control de la torre es una grilla de 3 filas y 4 columnas. Tesla le pide a Bron que marque con una `X` el engranaje roto, en la fila 1, columna 2. Bron marca la fila 2, columna 1.

#### Gheco sugiere
Un vector de vectores es una **tabla**: cada elemento es una fila, y cada fila es un vector con las columnas.

`tablero[fila][columna]`: primero la **fila** y después la **columna**, y las dos se cuentan desde 0. `tablero[0][3]` es la primera fila, cuarta columna.

#### Desafío
Marcá el engranaje en el lugar correcto.

#### Pasos
1. Buscá `tablero[2][1] = 'X';`.
2. El primer número es la fila y el segundo la columna. Cambialo por `tablero[1][2] = 'X';`
3. Tocá **Ejecutar**. La X tiene que quedar en la fila del medio.

#### Código inicial
```cpp
#include <iostream>
#include <vector>

int main()
{
    std::vector<std::vector<char>> tablero(3, std::vector<char>(4, '.'));
    tablero[2][1] = 'X';
    for (const std::vector<char>& fila : tablero) {
        for (char c : fila) {
            std::cout << c;
        }
        std::cout << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
....
..X.
....
```

#### Solución
```cpp
#include <iostream>
#include <vector>

int main()
{
    std::vector<std::vector<char>> tablero(3, std::vector<char>(4, '.'));
    tablero[1][2] = 'X';
    for (const std::vector<char>& fila : tablero) {
        for (char c : fila) {
            std::cout << c;
        }
        std::cout << "\n";
    }
    return 0;
}
```

#### Al superarla
La X cae justo sobre el engranaje que chirriaba. Tesla lo cambia en un minuto.

#### Imagen
- Un tablero de bronce con 3 filas y 4 columnas de lucecitas; una en rojo.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) cambia un engranaje en la pared de la torre.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) señala el tablero.

### Micro-misión R01-N07-P4 · Las notas del curso

```meta
lugar: El banco de herramientas de Lima
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R01-N07-M1
```

#### Escena
Lima corrige los exámenes de los aprendices de relojería. Algunos le escribieron notas imposibles.
—Guardá solo las válidas y decime el promedio, los aprobados y la del medio.

#### Gheco sugiere
`while (std::cin >> nota)` lee mientras haya datos: cuando se termina la entrada, la lectura falla y el bucle termina.

Guardá en el vector solo las notas válidas (de 1 a 10). Si al final está vacío (`notas.empty()`), avisá.

La **mediana** es el valor del medio cuando los datos están ordenados: ordená con `std::sort` y tomá `notas[notas.size() / 2]`.

#### Desafío
Leé notas enteras hasta que se termine la entrada (`while (std::cin >> nota)`),
guardando solo las válidas (de 1 a 10). Mostrá cuántas notas válidas hubo, el
promedio, cuántos aprobados (6 o más), las notas ordenadas y la **mediana** (el
elemento del medio de las ordenadas: posición `size() / 2`).

**Para superarla:**
- Guarda las notas en un `std::vector<int>` con `push_back`.
- Descarta las notas fuera de 1 a 10.
- Ordena con `std::sort` y calcula la mediana.

#### Pasos
1. Borrá el comentario. Escribí `std::vector<int> notas;` e `int nota = 0;`
2. `while (std::cin >> nota)` → si `nota >= 1 && nota <= 10`, `notas.push_back(nota);`
3. Si `notas.empty()`: `"No hay notas.\n"` y `return 0;`
4. `int suma = 0;`, `int aprobados = 0;` y `for (int n : notas)` → `suma += n;` y, si `n >= 6`, `aprobados++;`
5. Ordená: `std::sort(notas.begin(), notas.end());`
6. Mostrá: `"Notas válidas: " << notas.size()`, `"Promedio: " << static_cast<double>(suma) / notas.size()`, `"Aprobados: "`, `"Ordenadas:"` (con un `for` que muestre `" " << n`) y `"Mediana: " << notas[notas.size() / 2]`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
7 4 10 12 6 9 0 3 8
```

#### Salida esperada
```
Notas válidas: 7
Promedio: 6.71429
Aprobados: 5
Ordenadas: 3 4 6 7 8 9 10
Mediana: 7
```

#### Solución
```cpp
// Mision 1 - Las notas del curso de artifices: leer hasta el final y resumir.
#include <algorithm>
#include <iostream>
#include <vector>

int main()
{
    std::vector<int> notas;
    int nota = 0;
    while (std::cin >> nota) {
        if (nota >= 1 && nota <= 10) {
            notas.push_back(nota);
        }
    }
    if (notas.empty()) {
        std::cout << "No hay notas.\n";
        return 0;
    }
    int suma = 0;
    int aprobados = 0;
    for (int n : notas) {
        suma += n;
        if (n >= 6) {
            aprobados++;
        }
    }
    std::sort(notas.begin(), notas.end());
    std::cout << "Notas válidas: " << notas.size() << "\n";
    std::cout << "Promedio: " << static_cast<double>(suma) / notas.size() << "\n";
    std::cout << "Aprobados: " << aprobados << "\n";
    std::cout << "Ordenadas:";
    for (int n : notas) {
        std::cout << " " << n;
    }
    std::cout << "\n";
    std::cout << "Mediana: " << notas[notas.size() / 2] << "\n";
    return 0;
}
```

#### Al superarla
Lima anota los resultados en el pizarrón. La mediana le da justo un 7 y se pone contenta.

#### Imagen
- Un pizarrón con notas escritas en tiza y una pila de exámenes corregidos.
- Lima escribe en el pizarrón; Bron ordena los exámenes.

### Micro-misión R01-N07-P5 · El plano del taller

```meta
lugar: El banco de herramientas de Lima
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R01-N07-M2
```

#### Escena
Tesla arma el plano del taller nuevo: una grilla con lugares para cada pieza.
—Si una pieza cae afuera o encima de otra, avisá. No la pongas igual.

#### Gheco sugiere
Una tabla de caracteres con un tamaño que se decide al leer:

```cpp
std::vector<std::vector<char>> plano(filas, std::vector<char>(columnas, '.'));
```

Se lee: `filas` filas, cada una con `columnas` puntos.

Antes de colocar una pieza, revisá que la fila y la columna estén adentro de la tabla y que esa casilla esté libre (`.`).

Para dibujar, una función que recibe el plano como `const&`: por referencia (sin copiarlo) pero sin poder cambiarlo.

#### Desafío
La primera línea trae las filas, las columnas y la cantidad de piezas del plano.
Cada pieza viene como `fila columna letra`. Armá una grilla con
`std::vector<std::vector<char>>` llena de `.` y colocá cada pieza. Si una pieza
cae fuera del plano o en una casilla ocupada, avisá y no la coloques. Al final,
dibujá el plano con una función que lo reciba por `const&` y mostrá cuántas
piezas se colocaron.

**Para superarla:**
- Usa un vector de vectores para la grilla.
- Valida los límites y las casillas ocupadas.
- Dibuja con una función que recibe el plano por `const&`.

#### Pasos
1. Arriba de `main`: `void dibujar(const std::vector<std::vector<char>>& plano)` con dos `for` que muestran cada `char` y un `"\n"` por fila.
2. En `main`, borrá el comentario. `int filas = 0, columnas = 0, piezas = 0;` y `std::cin >> filas >> columnas >> piezas;`
3. La grilla: `std::vector<std::vector<char>> plano(filas, std::vector<char>(columnas, '.'));` e `int colocadas = 0;`
4. `for (int i = 0; i < piezas; i++)` → leé `f`, `c` y `tipo`.
5. Si está fuera (`f < 0 || f >= filas || c < 0 || c >= columnas`): `"Fuera del plano: " << f << "," << c << "\n"`. Si `plano[f][c] != '.'`: `"Ocupado: "` igual. Si no: `plano[f][c] = tipo;` y `colocadas++;`
6. Al final: `dibujar(plano);` y `"Piezas colocadas: " << colocadas << "\n"`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
4 6 5
0 0 T
1 3 G
1 3 R
5 2 X
3 5 R
```

#### Salida esperada
```
Ocupado: 1,3
Fuera del plano: 5,2
T.....
...G..
......
.....R
Piezas colocadas: 3
```

#### Solución
```cpp
// Mision 2 - El plano del taller: una grilla con vector<vector<char>>.
#include <iostream>
#include <vector>

void dibujar(const std::vector<std::vector<char>>& plano)
{
    for (const std::vector<char>& fila : plano) {
        for (char c : fila) {
            std::cout << c;
        }
        std::cout << "\n";
    }
}

int main()
{
    int filas = 0, columnas = 0, piezas = 0;
    std::cin >> filas >> columnas >> piezas;
    std::vector<std::vector<char>> plano(filas, std::vector<char>(columnas, '.'));
    int colocadas = 0;
    for (int i = 0; i < piezas; i++) {
        int f = 0, c = 0;
        char tipo = ' ';
        std::cin >> f >> c >> tipo;
        if (f < 0 || f >= filas || c < 0 || c >= columnas) {
            std::cout << "Fuera del plano: " << f << "," << c << "\n";
        } else if (plano[f][c] != '.') {
            std::cout << "Ocupado: " << f << "," << c << "\n";
        } else {
            plano[f][c] = tipo;
            colocadas++;
        }
    }
    dibujar(plano);
    std::cout << "Piezas colocadas: " << colocadas << "\n";
    return 0;
}
```

#### Al superarla
El plano queda dibujado con cada pieza en su lugar. Tesla lo cuelga en la puerta del taller.

#### Imagen
- Un plano cuadriculado en una mesa, con letras de piezas en algunas casillas.
- Tesla coloca una pieza con una pinza; Bron sostiene el plano.

### Micro-misión R01-N07-P6 · La fila del taller

```meta
lugar: La ventanilla de pedidos
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R01-N07-M3
```

#### Escena
En la ventanilla de pedidos hay una fila, y Tesla se cuela. Lyn está dos veces porque fue y volvió.
—Ordená la fila. Y que cada uno esté una sola vez.

#### Gheco sugiere
Un vector se puede cambiar en el medio:

- `v.insert(v.begin() + 1, "Ana")` mete «Ana» en la segunda posición y corre a los demás.
- `v.erase(v.begin())` saca al primero.

Para quitar repetidos, armá otro vector y agregá cada nombre solo si todavía no está. `std::find(v.begin(), v.end(), x)` lo busca: si devuelve `v.end()`, no estaba.

`fila.front()` es el **primero** del vector y `fila.back()` el **último**.

#### Desafío
Empezá con la fila `Bron Lyn Lima Lyn Oto`. Mostrala después de cada paso:
1. Tesla se cuela en la **segunda** posición (`insert`).
2. Se atiende al primero: mostrá su nombre y quitalo (`erase`).
3. Se quitan los nombres repetidos, quedándose con la primera aparición (armá un
   vector nuevo y usá `std::find` para saber si ya estaba).

Al final, mostrá cuántos quedan y quién es el último.

**Para superarla:**
- Usa `insert` y `erase` con `begin() + posición`.
- Quita los repetidos con `std::find`.
- Muestra la fila con una función que recibe `const std::vector<std::string>&`.

#### Pasos
1. Arriba de `main`: `void mostrar(const std::vector<std::string>& fila)` → `"Fila:"`, un `for` que muestra `" " << nombre` y `"\n"`.
2. En `main`, borrá el comentario. `std::vector<std::string> fila = {"Bron", "Lyn", "Lima", "Lyn", "Oto"};` y `mostrar(fila);`
3. Tesla segunda: `fila.insert(fila.begin() + 1, "Tesla");` y `mostrar(fila);`
4. Atender: `std::cout << "Atendido: " << fila.front() << "\n";`, `fila.erase(fila.begin());` y `mostrar(fila);`
5. Sin repetidos: `std::vector<std::string> sin_repetir;` y un `for`; si `std::find(sin_repetir.begin(), sin_repetir.end(), nombre) == sin_repetir.end()`, `push_back`. Después `fila = sin_repetir;` y `mostrar(fila);`
6. Al final: `std::cout << "Quedan " << fila.size() << ", el último es " << fila.back() << "\n";`
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
Fila: Bron Lyn Lima Lyn Oto
Fila: Bron Tesla Lyn Lima Lyn Oto
Atendido: Bron
Fila: Tesla Lyn Lima Lyn Oto
Fila: Tesla Lyn Lima Oto
Quedan 4, el último es Oto
```

#### Solución
```cpp
// Mision 3 - La fila del taller: insertar, atender y quitar repetidos.
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

void mostrar(const std::vector<std::string>& fila)
{
    std::cout << "Fila:";
    for (const std::string& nombre : fila) {
        std::cout << " " << nombre;
    }
    std::cout << "\n";
}

int main()
{
    std::vector<std::string> fila = {"Bron", "Lyn", "Lima", "Lyn", "Oto"};
    mostrar(fila);

    fila.insert(fila.begin() + 1, "Tesla");          // Tesla se cuela segunda
    mostrar(fila);

    std::cout << "Atendido: " << fila.front() << "\n";
    fila.erase(fila.begin());                        // atender al primero
    mostrar(fila);

    // quitar los repetidos, quedandose con la primera aparicion
    std::vector<std::string> sin_repetir;
    for (const std::string& nombre : fila) {
        if (std::find(sin_repetir.begin(), sin_repetir.end(), nombre) == sin_repetir.end()) {
            sin_repetir.push_back(nombre);
        }
    }
    fila = sin_repetir;
    mostrar(fila);
    std::cout << "Quedan " << fila.size() << ", el último es " << fila.back() << "\n";
    return 0;
}
```

#### Al superarla
La fila queda sin repetidos. Lyn reclama que ella estaba dos veces porque se lo merecía.

#### Imagen
- Una fila de personas frente a una ventanilla de bronce, con un cartel de turnos.
- Lyn se queja con los brazos abiertos; Bron ordena la fila.

### Encargo R01-N07-E1 · Las ventas de la semana

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Leé las ventas de los 7 días de la semana (de lunes a domingo). Guardá los nombres
de los días en un vector constante. Mostrá el total, el promedio, el mejor día (con
su venta) y los días que vendieron **más que el promedio**. Si faltan datos, avisá
y terminá con `return 1`.

#### Criterio de aprobación

- Usa un vector para las ventas y otro, constante, para los nombres.
- Encuentra el mejor día por su posición.
- Lista los días sobre el promedio.

#### Entrada de ejemplo

```
12000 9500 15000 11000 22000 30500 8000
```

#### Salida esperada

```
Total: $108000
Promedio: $15428.6
Mejor día: sábado ($30500)
Sobre el promedio: viernes sábado
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Las ventas de la semana: el mejor dia y los dias sobre el promedio.
#include <iostream>
#include <string>
#include <vector>

int main()
{
    const std::vector<std::string> DIAS = {"lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"};
    std::vector<double> ventas;
    double v = 0;
    for (std::size_t i = 0; i < DIAS.size() && std::cin >> v; i++) {
        ventas.push_back(v);
    }
    if (ventas.size() != DIAS.size()) {
        std::cout << "Faltan ventas: hacen falta 7.\n";
        return 1;
    }
    double total = 0;
    std::size_t mejor = 0;
    for (std::size_t i = 0; i < ventas.size(); i++) {
        total += ventas[i];
        if (ventas[i] > ventas[mejor]) {
            mejor = i;
        }
    }
    double promedio = total / ventas.size();
    std::cout << "Total: $" << total << "\n";
    std::cout << "Promedio: $" << promedio << "\n";
    std::cout << "Mejor día: " << DIAS[mejor] << " ($" << ventas[mejor] << ")\n";
    std::cout << "Sobre el promedio:";
    for (std::size_t i = 0; i < ventas.size(); i++) {
        if (ventas[i] > promedio) {
            std::cout << " " << DIAS[i];
        }
    }
    std::cout << "\n";
    return 0;
}
```

#### Pruebas

##### Faltan datos
```entrada
1000 2000 3000
```
```salida
Faltan ventas: hacen falta 7.
```

##### Todos iguales
```entrada
5000 5000 5000 5000 5000 5000 5000
```
```salida
Total: $35000
Promedio: $5000
Mejor día: lunes ($5000)
Sobre el promedio:
```

### Prueba del sello

#### En un vector de 8 elementos, ¿cuál es la primera posición y cuál la última?

La 0 y la 7.

#### ¿Qué diferencia hay entre `v[i]` y `v.at(i)`?

`at` revisa que la posición exista y, si no, corta el programa con un error claro; `[]` no revisa.

#### ¿Qué devuelve `std::find` si no encuentra el valor?

`v.end()`, la posición después del último.

#### ¿Cómo recibe una función un vector que solo va a leer? ¿Y uno que va a modificar?

`const std::vector<T>&` para leer; `std::vector<T>&` para modificar.

#### ¿Cómo se crea una grilla de 3 filas por 5 columnas de `.`?

`std::vector<std::vector<char>> g(3, std::vector<char>(5, '.'));`

### Soluciones (docente)

Material original: `03-C++/11-Vector`, rehecho desde cero. El idioma remove-erase y `sort` con lambda quedan para la rama 3 (lambdas) y la rama 4 (algoritmos).

## R01-N08 · Azar y matemáticas

```meta
tipo: tema
padre: R01-N07
precio: 10
criatura: goblin
temas: prog.matematica-azar
```

### Crónica

En la plaza hay una rueda de feria con números y un cartel: «Probá tu suerte». Lyn apuesta al siete. Sale siete. Apuesta al siete otra vez. Sale siete. Diez veces seguidas.

Para la tarde, Lyn ganó todos los premios de la feria, y Tesla, que pasaba por ahí, desarma la rueda. —No es suerte —dice—: alguien la arranca siempre desde la misma posición. La misma **semilla**, la misma secuencia. —Lyn devuelve los premios. Casi todos.

—Que el azar se pueda repetir es una ventaja —dice {mentor}—: un juego se puede volver a jugar igual, y un error se puede volver a ver. Para que no se repita, se cambia la semilla.

### Objetivos

Generar números al azar con `<random>` (un generador con semilla y una
distribución), entender por qué una semilla fija da siempre lo mismo, y usar las
funciones matemáticas de `<cmath>` y `<algorithm>` (`sqrt`, `pow`, `hypot`,
`round`, `clamp`, `min`, `max`).

### Antes de empezar

- Funciones y referencias (nodos anteriores).
- Vectores (Vectores: listas que crecen).

### Explicación

#### Números al azar: generador + distribución
En C++ moderno el azar tiene dos piezas (las dos en `<random>`):
1. Un **generador**: una máquina que produce números "al azar" a partir de una
   **semilla**. El más usado es `std::mt19937` (Mersenne Twister).
2. Una **distribución**: convierte esos números en lo que necesitás.
```cpp
std::mt19937 gen(2026);                                // generador con semilla 2026
std::uniform_int_distribution<int> dado(1, 6);         // enteros de 1 a 6, todos igual de probables
int tirada = dado(gen);                                // una tirada
std::uniform_real_distribution<double> azar(0.0, 1.0); // decimales entre 0 y 1
if (azar(gen) < 0.25) { /* pasa el 25% de las veces */ }
```

#### La semilla
Los números no son realmente al azar: son **pseudoaleatorios**. Con la misma
semilla, el generador da **siempre la misma secuencia**. Eso sirve para:
- **probar**: si algo falla, repetís la misma partida;
- **reproducir**: los juegos con "semilla del mundo" (como Minecraft) generan el
  mismo mapa con la misma semilla.

Para que cada ejecución sea distinta, la semilla sale de `std::random_device`:
```cpp
std::random_device rd;
std::mt19937 gen(rd());
```
En las misiones del curso la semilla **se lee de la entrada**, así el resultado es
comprobable. (Las distribuciones pueden dar números distintos con otra biblioteca:
las salidas esperadas son las de `g++` en Linux. Con `clang` en macOS pueden
variar, y eso no es un error tuyo.)

Creá el generador **una sola vez** y pasalo por referencia (`std::mt19937& gen`)
a las funciones que lo usen. Si lo creás de nuevo en cada llamada con la misma
semilla, vas a sacar siempre el mismo número.

#### Mezclar: `std::shuffle`
`std::shuffle(v.begin(), v.end(), gen)` mezcla un vector al azar, como un mazo de
cartas. Para sacar números **sin repetir**, se mezcla y se toman los primeros.

#### Matemática: `<cmath>`
| Función | Qué hace |
|---|---|
| `std::sqrt(x)` | raíz cuadrada |
| `std::pow(b, e)` | b elevado a e |
| `std::hypot(dx, dy)` | distancia: la raíz de `dx² + dy²` |
| `std::abs(x)` | valor absoluto |
| `std::round(x)` / `std::floor(x)` / `std::ceil(x)` | redondear / hacia abajo / hacia arriba |
| `std::sin`, `std::cos`, `std::atan2` | trigonometría (en radianes) |

Y en `<numbers>` (C++20), las constantes: `std::numbers::pi`.

#### Límites: `<algorithm>`
```cpp
std::min(a, b);          // el menor
std::max(a, b);          // el mayor
std::clamp(x, 0, 100);   // x, pero sin salir de 0..100
```
`clamp` reemplaza los dos `if` de "no bajar de 0 ni pasar del máximo".

> **Si venís de C.** `rand() % 6 + 1` y `srand(time(NULL))` funcionan, pero dan
> números peor repartidos. `<random>` es la forma moderna.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Azar con <random> y matematica con <cmath>.
 */
#include <algorithm>   // std::clamp, std::min, std::max
#include <cmath>       // std::sqrt, std::pow, std::hypot, std::round
#include <iostream>
#include <numbers>     // std::numbers::pi (C++20)
#include <random>      // std::mt19937, distribuciones

int main()
{
    // Un generador con SEMILLA fija: da siempre la misma secuencia.
    // (Para un juego de verdad, la semilla sale de std::random_device.)
    std::mt19937 gen(2026);
    std::uniform_int_distribution<int> dado(1, 6);       // enteros de 1 a 6, parejos
    std::uniform_real_distribution<double> azar(0.0, 1.0);

    std::cout << "Cinco tiradas:";
    for (int i = 0; i < 5; i++) {
        std::cout << " " << dado(gen);
    }
    std::cout << "\n";

    // Un golpe critico con 25% de probabilidad
    int criticos = 0;
    for (int i = 0; i < 1000; i++) {
        if (azar(gen) < 0.25) {
            criticos++;
        }
    }
    std::cout << "Críticos en 1000 golpes: " << criticos << " (cerca de 250)\n";

    // Matematica
    double dx = 3.0, dy = 4.0;
    std::cout << "\nDistancia (3, 4): " << std::hypot(dx, dy) << "\n";
    std::cout << "Raíz de 2: " << std::sqrt(2.0) << "\n";
    std::cout << "2 a la 10: " << std::pow(2, 10) << "\n";
    std::cout << "Redondeo de 2.5: " << std::round(2.5) << "\n";
    double radio = 1.5;
    std::cout << "Área de un engranaje de radio 1.5: " << std::numbers::pi * radio * radio << "\n";

    // Limitar un valor a un rango
    int vida = 130;
    std::cout << "\nclamp(130, 0, 100) = " << std::clamp(vida, 0, 100) << "\n";
    std::cout << "min(7, 3) = " << std::min(7, 3) << ", max(7, 3) = " << std::max(7, 3) << "\n";
    return 0;
}
```

### Salida esperada

```
Cinco tiradas: 2 5 3 6 6
Críticos en 1000 golpes: 239 (cerca de 250)

Distancia (3, 4): 5
Raíz de 2: 1.41421
2 a la 10: 1024
Redondeo de 2.5: 3
Área de un engranaje de radio 1.5: 7.06858

clamp(130, 0, 100) = 100
min(7, 3) = 3, max(7, 3) = 7
```

### ¿Para qué sirve?

El azar está en todos los juegos (dados, botines, enemigos que aparecen, mapas generados), pero también en simulaciones científicas, en pruebas de software (generar miles de datos de prueba), en sorteos y en muestreos estadísticos. La matemática de `<cmath>` aparece en cualquier cosa con geometría: distancias en un mapa, ángulos de un disparo, física de un juego, cálculos financieros.

### Errores habituales

**Ogro: crear el generador en cada llamada.**
```cpp
int tirar() { std::mt19937 gen(42); std::uniform_int_distribution<int> d(1, 6); return d(gen); }
```
Devuelve **siempre** el mismo número: el generador arranca de cero cada vez. Crealo
una vez y pasalo por referencia.

**Ogro: pasar el generador por valor.** `void tirar(std::mt19937 gen)` usa una **copia**, así que el original no avanza y la próxima tirada repite la misma secuencia. Usá `std::mt19937& gen`.

**Goblin: `std::pow` con enteros grandes.** `std::pow` devuelve `double`, y guardar `std::pow(10, 20)` en un `int` pierde todo. Para potencias enteras chicas, usá un bucle.

**Goblin: `std::abs` de `<cstdlib>` vs `<cmath>`.** Sin `#include <cmath>`,
`std::abs(-2.5)` puede elegir la versión entera y dar 2. Incluí `<cmath>`.

**Esqueleto: `std::numbers::pi` sin C++20.** Compilando con `-std=c++17`:
```
main.cpp:5:24: error: ‘std::numbers’ has not been declared
```

### Micro-misión R01-N08-P1 · La rueda de Lyn

```meta
lugar: La rueda de feria de la plaza
personajes: Lyn, Tesla
carta: Semilla | std::mt19937 gen(semilla); · gen() da el siguiente número · la misma semilla da SIEMPRE la misma secuencia
recompensa: xp 10, oro 10
```

#### Escena
Lyn apuesta al número de la rueda de la feria y gana diez veces seguidas. Tesla desarma la rueda: alguien la arranca siempre desde la misma posición, la **semilla** 7.
—Que la semilla la elija el feriante cada mañana —dice Tesla.

#### Gheco sugiere
Para números que parecen al azar, C++ trae generadores en `<random>`. `std::mt19937 gen(semilla);` crea uno, y cada `gen()` da un número grande.

La **semilla** decide la secuencia: con la misma semilla salen siempre los mismos números. Por eso, si la semilla está fija, el juego es siempre igual. Leela de la entrada para que cambie.

`gen() % 6 + 1` da de 1 a 6: `% 6` da de 0 a 5, y `+ 1` lo corre.

`unsigned int` es un entero **sin** negativos: la semilla nunca es negativa.

#### Desafío
Leé la semilla de la entrada en lugar de usar siempre la 7.

#### Pasos
1. Buscá `std::mt19937 gen(7);`.
2. Cambiá el `7` por `semilla` (la variable que se leyó arriba).
3. Tocá **Ejecutar**. Tienen que salir 4, 1 y 3.

#### Código inicial
```cpp
#include <iostream>
#include <random>

int main()
{
    unsigned int semilla = 0;
    std::cin >> semilla;
    std::mt19937 gen(7);
    for (int i = 0; i < 3; i++) {
        std::cout << "Tirada: " << gen() % 6 + 1 << "\n";
    }
    return 0;
}
```

#### Entrada
```
2026
```

#### Salida esperada
```
Tirada: 4
Tirada: 1
Tirada: 3
```

#### Solución
```cpp
#include <iostream>
#include <random>

int main()
{
    unsigned int semilla = 0;
    std::cin >> semilla;
    std::mt19937 gen(semilla);
    for (int i = 0; i < 3; i++) {
        std::cout << "Tirada: " << gen() % 6 + 1 << "\n";
    }
    return 0;
}
```

#### Al superarla
Con la semilla del día la rueda cambia, y Lyn pierde dos de tres. Devuelve los premios. Casi todos.

#### Imagen
- Una rueda de feria con números del 1 al 6 y una palanca de bronce.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) abraza una pila de premios.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) tiene en la mano una pieza de la rueda desarmada.

### Micro-misión R01-N08-P2 · La distancia más corta

```meta
lugar: La plaza de las torres
personajes: Bron, Lima
carta: cmath | std::hypot(dx, dy) da la distancia en línea recta · std::sqrt, std::pow · std::round redondea
recompensa: xp 10, oro 10
```

#### Escena
Bron está en la esquina (1, 2) de la plaza y Lima en la (4, 6). Bron calcula cuánto tiene que caminar sumando los dos lados: 7. Lima cruza en diagonal y llega antes.

#### Gheco sugiere
La distancia en línea recta entre dos puntos sale del teorema de Pitágoras: es la hipotenusa del triángulo que forman las diferencias en `x` y en `y`.

`<cmath>` trae `std::hypot(dx, dy)`, que hace esa cuenta: raíz de (dx al cuadrado más dy al cuadrado).

#### Desafío
Calculá la distancia en línea recta.

#### Pasos
1. Buscá `double distancia = dx + dy;`.
2. Cambiá `dx + dy` por `std::hypot(dx, dy)` (la distancia en línea recta).
3. Tocá **Ejecutar**. Tiene que salir `Distancia: 5`.

#### Código inicial
```cpp
#include <cmath>
#include <iostream>

int main()
{
    double x1 = 1, y1 = 2;
    double x2 = 4, y2 = 6;
    double dx = x2 - x1;
    double dy = y2 - y1;
    double distancia = dx + dy;
    std::cout << "Distancia: " << distancia << "\n";
    return 0;
}
```

#### Salida esperada
```
Distancia: 5
```

#### Solución
```cpp
#include <cmath>
#include <iostream>

int main()
{
    double x1 = 1, y1 = 2;
    double x2 = 4, y2 = 6;
    double dx = x2 - x1;
    double dy = y2 - y1;
    double distancia = std::hypot(dx, dy);
    std::cout << "Distancia: " << distancia << "\n";
    return 0;
}
```

#### Al superarla
Cinco, no siete. Bron cruza en diagonal por primera vez y pisa una baldosa floja.

#### Imagen
- Una plaza con baldosas en cuadrícula; un camino en L y una diagonal marcada con tiza.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) ya llegó por la diagonal.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) camina por la L.

### Micro-misión R01-N08-P3 · La aguja del manómetro

```meta
lugar: La sala de calderas
personajes: Bron, Tesla
carta: clamp | std::clamp(x, min, max) deja x dentro del rango (#include <algorithm>) · std::min y std::max eligen entre dos
recompensa: xp 10, oro 10
```

#### Escena
El manómetro de la caldera tiene una aguja que va de 0 a 100. Cuando la presión se pasa, la aguja da la vuelta entera y marca cualquier cosa. Tesla quiere que se quede quieta en el tope.

#### Gheco sugiere
`std::clamp(valor, minimo, maximo)` (de `<algorithm>`) **limita** un valor a un rango: si es menor que el mínimo, devuelve el mínimo; si es mayor que el máximo, el máximo; si no, el mismo valor.

`std::clamp(130, 0, 100)` da 100 y `std::clamp(-5, 0, 100)` da 0.

#### Desafío
Limitá la aguja al rango del manómetro.

#### Pasos
1. Buscá `int aguja = presion;`.
2. Cambiá `presion` por `std::clamp(presion, 0, 100)`, que lo deja entre 0 y 100.
3. Tocá **Ejecutar**. Tienen que salir 0, 45 y 100.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>

int main()
{
    int presion = 0;
    while (std::cin >> presion) {
        int aguja = presion;
        std::cout << "Presion " << presion << " -> aguja en " << aguja << "\n";
    }
    return 0;
}
```

#### Entrada
```
-10 45 130
```

#### Salida esperada
```
Presion -10 -> aguja en 0
Presion 45 -> aguja en 45
Presion 130 -> aguja en 100
```

#### Solución
```cpp
#include <algorithm>
#include <iostream>

int main()
{
    int presion = 0;
    while (std::cin >> presion) {
        int aguja = std::clamp(presion, 0, 100);
        std::cout << "Presion " << presion << " -> aguja en " << aguja << "\n";
    }
    return 0;
}
```

#### Al superarla
Con 130 la aguja se queda en 100 y suena una alarma, como corresponde. Tesla baja la presión con una palanca.

#### Imagen
- Un manómetro de bronce con la aguja clavada en el tope, junto a una caldera que echa vapor.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) baja una palanca.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) lee el manómetro.

### Micro-misión R01-N08-P4 · La mesa de dados

```meta
lugar: La rueda de feria de la plaza
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R01-N08-M1
```

#### Escena
En la feria hay una mesa de dados. Lyn quiere saber qué suma sale más seguido, así que tira dos dados mil doscientas veces.
—Bueno, lo tirás vos.

#### Gheco sugiere
Para números en un rango hay **distribuciones**: `std::uniform_int_distribution<int> dado(1, 6);` y cada `dado(gen)` da de 1 a 6, todos con la misma chance.

La suma de dos dados va de 2 a 12. Contá cuántas veces sale cada una en un vector de 13 lugares, usando la suma como posición: `veces[suma]++`.

Para el histograma, por cada suma dibujá una `*` cada 10 veces.

La salida esperada es la del navegador: en tu compu, con la misma semilla, las distribuciones pueden dar otros números.

#### Desafío
Leé una semilla y tirá **dos dados** 1200 veces. Contá cuántas veces salió cada suma
(de 2 a 12) en un `std::vector<int> veces(13, 0)` y dibujá un histograma: una `*`
cada 10 veces, y el número exacto al final. Alineá las sumas de un dígito con un
espacio adelante. Al final, mostrá la suma más común.

**Para superarla:**
- Usa `std::mt19937` con la semilla leída y `std::uniform_int_distribution<int>(1, 6)`.
- Cuenta en un vector indexado por la suma.
- Dibuja el histograma y encuentra la suma más común (tiene que ser 7 o muy cerca).

#### Pasos
1. Borrá el comentario. Leé la semilla: `unsigned semilla = 0;` y `std::cin >> semilla;`
2. `std::mt19937 gen(semilla);`, `std::uniform_int_distribution<int> dado(1, 6);` y `std::vector<int> veces(13, 0);`
3. Tirá: `for (int i = 0; i < 1200; i++)` → `veces[dado(gen) + dado(gen)]++;`
4. `int mas_comun = 2;` y `for (int suma = 2; suma <= 12; suma++) {`
5. Adentro: `std::cout << (suma < 10 ? " " : "") << suma << ": ";`, un `for` que muestra `veces[suma] / 10` asteriscos, y `std::cout << " " << veces[suma] << "\n";`. Si `veces[suma] > veces[mas_comun]`, `mas_comun = suma;`
6. Al final: `std::cout << "La suma más común: " << mas_comun << "\n";`
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <random>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
2026
```

#### Salida esperada
```
 2: *** 37
 3: ***** 59
 4: *********** 111
 5: ************** 140
 6: *************** 152
 7: ****************** 182
 8: ***************** 173
 9: ************ 125
10: ********** 104
11: ******* 74
12: **** 43
La suma más común: 7
```

#### Solución
```cpp
// Mision 1 - La mesa de dados: 1200 tiradas de dos dados y el histograma de sumas.
#include <iostream>
#include <random>
#include <vector>

int main()
{
    unsigned semilla = 0;
    std::cin >> semilla;
    std::mt19937 gen(semilla);
    std::uniform_int_distribution<int> dado(1, 6);
    std::vector<int> veces(13, 0);          // posiciones 0..12; se usan 2..12
    for (int i = 0; i < 1200; i++) {
        veces[dado(gen) + dado(gen)]++;
    }
    int mas_comun = 2;
    for (int suma = 2; suma <= 12; suma++) {
        std::cout << (suma < 10 ? " " : "") << suma << ": ";
        for (int j = 0; j < veces[suma] / 10; j++) {
            std::cout << "*";
        }
        std::cout << " " << veces[suma] << "\n";
        if (veces[suma] > veces[mas_comun]) {
            mas_comun = suma;
        }
    }
    std::cout << "La suma más común: " << mas_comun << "\n";
    return 0;
}
```

#### Al superarla
El histograma tiene forma de montaña, con el 7 arriba de todo. Lyn apuesta al siete y gana un premio chiquito.

#### Imagen
- Una mesa de feria con dos dados grandes y un tablero de barras de luces con forma de montaña.
- Lyn tira los dados; Bron cuenta en una libreta.

### Micro-misión R01-N08-P5 · Distancias entre torres

```meta
lugar: La plaza de las torres
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R01-N08-M2
```

#### Escena
Lima tiene que llevar piezas a varias torres y quiere saber cuál queda más cerca del taller.
—En línea recta. Las alturas me dan igual.

#### Gheco sugiere
Para cada torre, la distancia al taller es `std::hypot(x2 - x1, y2 - y1)`. Mostrala con 2 decimales (`std::fixed << std::setprecision(2)`).

Para la más cercana, la idea de siempre: arrancás suponiendo que es la primera, y la reemplazás cada vez que encontrás una con menos distancia. Guardá también su nombre.

#### Desafío
La primera línea trae la posición del taller (`x y`) y la cantidad de torres. Cada
torre viene como `nombre x y`. Mostrá la distancia de cada torre al taller con 2
decimales (usá `std::hypot`) y cuál es la más cercana.

**Para superarla:**
- Calcula la distancia con `std::hypot`.
- Guarda nombres y distancias en vectores.
- Muestra la más cercana.

#### Pasos
1. Borrá el comentario. Escribí `double tx = 0, ty = 0;`, `int n = 0;` y `std::cin >> tx >> ty >> n;`
2. `std::vector<std::string> nombres;` y `std::vector<double> distancias;`
3. `for (int i = 0; i < n; i++)` → leé `nombre`, `x` e `y`; `nombres.push_back(nombre);` y `distancias.push_back(std::hypot(x - tx, y - ty));`
4. `std::cout << std::fixed << std::setprecision(2);` y `std::size_t cerca = 0;`
5. Recorré: mostrá `nombres[i] << ": " << distancias[i] << "\n"` y, si `distancias[i] < distancias[cerca]`, `cerca = i;`
6. Al final: `std::cout << "La más cercana: " << nombres[cerca] << "\n";`
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <cmath>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
10 10 4
Norte 10 25
Reloj 4 2
Vapor 13 14
Faro -5 10
```

#### Salida esperada
```
Norte: 15.00
Reloj: 10.00
Vapor: 5.00
Faro: 15.00
La más cercana: Vapor
```

#### Solución
```cpp
// Mision 2 - Distancias entre torres: la mas cercana al taller.
#include <cmath>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

int main()
{
    double tx = 0, ty = 0;
    int n = 0;
    std::cin >> tx >> ty >> n;
    std::vector<std::string> nombres;
    std::vector<double> distancias;
    for (int i = 0; i < n; i++) {
        std::string nombre;
        double x = 0, y = 0;
        std::cin >> nombre >> x >> y;
        nombres.push_back(nombre);
        distancias.push_back(std::hypot(x - tx, y - ty));
    }
    std::cout << std::fixed << std::setprecision(2);
    std::size_t cerca = 0;
    for (std::size_t i = 0; i < nombres.size(); i++) {
        std::cout << nombres[i] << ": " << distancias[i] << "\n";
        if (distancias[i] < distancias[cerca]) {
            cerca = i;
        }
    }
    if (!nombres.empty()) {
        std::cout << "La más cercana: " << nombres[cerca] << "\n";
    }
    return 0;
}
```

#### Al superarla
Lima arranca por la torre más cercana y termina el reparto antes del almuerzo.

#### Imagen
- Un mapa de la plaza con torres marcadas y líneas rectas desde un taller.
- Lima traza una línea con una regla; Bron lleva una caja de piezas.

### Micro-misión R01-N08-P6 · Los cofres de la Ciudadela

```meta
lugar: El depósito de la Ciudadela
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R01-N08-M3
```

#### Escena
En el sótano del depósito hay cofres viejos con piezas comunes, raras y épicas. Tesla quiere abrir diez y contarlas.
—Con semilla, así podemos repetir la abierta.

#### Gheco sugiere
`abrir_cofre` recibe el generador **por referencia** (`std::mt19937&`). Si lo recibiera por copia, cada cofre arrancaría con la misma secuencia y saldría siempre lo mismo.

Adentro, una tirada de 1 a 100 y una cadena de `if`: hasta 60 es común, hasta 90 raro, y más, épico.

La salida esperada es la del navegador: en tu compu, con la misma semilla, las distribuciones pueden dar otros números.

#### Desafío
Leé una semilla y abrí 10 cofres. Cada cofre tira un número de 1 a 100: hasta 60 es
**común**, hasta 90 **raro** y más de 90 **épico**. Escribí
`std::string abrir_cofre(std::mt19937& gen)` y mostrá cada cofre y el recuento.

**Para superarla:**
- El generador se crea una vez en `main` y se pasa por referencia.
- Las probabilidades salen de una sola tirada de 1 a 100.
- Muestra el recuento de cada tipo.

#### Pasos
1. Arriba de `main`: `std::string abrir_cofre(std::mt19937& gen)`.
2. Adentro: `std::uniform_int_distribution<int> tirada(1, 100);` e `int t = tirada(gen);`. Si `t <= 60`, `"común"`; si `t <= 90`, `"raro"`; si no, `"épico"`.
3. En `main`, borrá el comentario. Leé `semilla`, creá `std::mt19937 gen(semilla);` e `int comunes = 0, raros = 0, epicos = 0;`
4. `for (int i = 1; i <= 10; i++)` → `std::string botin = abrir_cofre(gen);` y `std::cout << "Cofre " << i << ": " << botin << "\n";`
5. Contá cada tipo con `if`/`else if`/`else`.
6. Al final: `std::cout << "Comunes " << comunes << ", raros " << raros << ", épicos " << epicos << "\n";`
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <random>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
7
```

#### Salida esperada
```
Cofre 1: común
Cofre 2: raro
Cofre 3: común
Cofre 4: raro
Cofre 5: raro
Cofre 6: común
Cofre 7: épico
Cofre 8: común
Cofre 9: común
Cofre 10: común
Comunes 6, raros 3, épicos 1
```

#### Solución
```cpp
// Mision 3 - Los cofres de la Ciudadela: botin con probabilidades.
#include <iostream>
#include <random>
#include <string>

std::string abrir_cofre(std::mt19937& gen)
{
    std::uniform_int_distribution<int> tirada(1, 100);
    int t = tirada(gen);
    if (t <= 60) {
        return "común";
    } else if (t <= 90) {
        return "raro";
    }
    return "épico";
}

int main()
{
    unsigned semilla = 0;
    std::cin >> semilla;
    std::mt19937 gen(semilla);
    int comunes = 0, raros = 0, epicos = 0;
    for (int i = 1; i <= 10; i++) {
        std::string botin = abrir_cofre(gen);
        std::cout << "Cofre " << i << ": " << botin << "\n";
        if (botin == "común") {
            comunes++;
        } else if (botin == "raro") {
            raros++;
        } else {
            epicos++;
        }
    }
    std::cout << "Comunes " << comunes << ", raros " << raros << ", épicos " << epicos << "\n";
    return 0;
}
```

#### Al superarla
Sale un cofre épico. Tesla saca de adentro un engranaje que brilla en cian y se lo regala a Bron.

#### Imagen
- Diez cofres de bronce abiertos en un sótano, uno con un brillo cian que sale de adentro.
- Tesla abre un cofre; Bron mira el brillo con la boca abierta.

### Encargo R01-N08-E1 · La rifa del club

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

El club sortea 5 números **distintos** del 1 al 50. Leé una semilla, cargá un
vector con los números del 1 al 50, mezclalo con `std::shuffle` y quedate con los
5 primeros. Mostralos ordenados.

#### Criterio de aprobación

- Usa `std::shuffle` con el generador.
- Los 5 números son distintos (por construcción, no revisando).
- Se muestran ordenados.

#### Entrada de ejemplo

```
1810
```

#### Salida esperada

```
Números ganadores: 3 6 37 45 46
```

#### Solución de referencia

```cpp
// Encargo del Gremio - El sorteo de la rifa: 5 numeros distintos entre 1 y 50.
#include <algorithm>
#include <iostream>
#include <random>
#include <vector>

int main()
{
    unsigned semilla = 0;
    std::cin >> semilla;
    std::mt19937 gen(semilla);
    std::vector<int> bolillero;
    for (int n = 1; n <= 50; n++) {
        bolillero.push_back(n);
    }
    std::shuffle(bolillero.begin(), bolillero.end(), gen);   // mezclar
    std::vector<int> ganadores(bolillero.begin(), bolillero.begin() + 5);
    std::sort(ganadores.begin(), ganadores.end());
    std::cout << "Números ganadores:";
    for (int n : ganadores) {
        std::cout << " " << n;
    }
    std::cout << "\n";
    return 0;
}
```

#### Pruebas

##### Semilla 1
```entrada
1
```
```salida
Números ganadores: 21 24 25 34 50
```

##### Semilla 99
```entrada
99
```
```salida
Números ganadores: 6 10 19 29 37
```

### Prueba del sello

#### ¿Qué hace la semilla de un generador?

Fija el punto de partida: con la misma semilla, el generador da siempre la misma secuencia.

#### ¿Cómo hacés que cada ejecución sea distinta?

Usando como semilla un valor de `std::random_device`.

#### ¿Por qué conviene pasar el generador por referencia?

Para que todas las funciones usen el mismo generador y la secuencia avance; una copia repetiría los mismos números.

#### ¿Cómo sacás 5 números distintos de 1 a 50?

Poniendo los 50 en un vector, mezclándolo con `std::shuffle` y tomando los primeros 5.

#### ¿Qué hace `std::clamp(x, 0, 100)`?

Devuelve `x`, pero si es menor que 0 devuelve 0 y si es mayor que 100 devuelve 100.

### Soluciones (docente)

Nodo nuevo. Las salidas esperadas con `<random>` son las de `libstdc++` (g++ en Linux): `std::mt19937` está especificado por el estándar, pero las distribuciones y `std::shuffle` no. Un alumno con `clang`/`libc++` (macOS) puede obtener otros números con un programa correcto: corregir leyendo el código.

## R01-N09 · Jefe: el Autómata de Latón

```meta
tipo: jefe
padre: R01-N08
precio: 10
criatura: dragon
insignia: Sello del Autómata
insignia_descripcion: Venciste al Autómata de Latón: dominás los fundamentos de C++.
usa: prog.funciones, col.listas, err.validacion
```

### Crónica

En el patio de pruebas espera el **Autómata de Latón**: tres metros de placas remachadas, un corazón de vapor y una tarjeta perforada en la frente: **«ORDEN: NO DEJAR PASAR A NADIE QUE NO DOMINE LOS CIMIENTOS»**.

Bron saca la llave para desarmarlo tornillo por tornillo. Calcula que le lleva tres semanas. Tesla le saca la llave de la mano. —Lo construí yo, y lo hice terco a propósito. No se vence desarmándolo: se vence con un **plan**. Partí el problema en funciones, probá cada una, y después juntalas.

Cuando el Autómata se detiene, suelta un último silbido de vapor y le cae a Bron en la mano el **Engranaje de Latón** de su corazón. —Bien —dice Tesla—. Y no preguntes para qué te sirve.

### Objetivos

Integrar todo lo de la rama en programas completos: entrada validada, decisiones,
bucles, funciones con referencias, vectores y azar con semilla.

### Antes de empezar

- Toda la rama: variables, entrada y salida, decisiones, bucles, funciones,
  referencias, vectores, azar.

### Explicación

#### Cómo se enfrenta a un jefe
Un jefe es un programa más largo que los de las misiones. No se escribe de un
tirón: se **parte**.
1. **Leé la consigna entera** y la salida esperada. Anotá qué datos entran, qué
   sale y qué reglas hay.
2. **Hacé la lista de funciones**: una por cada tarea con nombre ("pedir una
   opción", "aplicar daño", "dibujar la barra"). Si una función no entra en la
   pantalla, partila.
3. **Decidí cómo recibe cada una sus datos**: por valor (números chicos), por
   `const&` (textos y vectores que solo lee), por `&` (lo que modifica).
4. **Escribí y probá de a una.** Compilá seguido: diez errores juntos asustan;
   uno por vez se arreglan en segundos.
5. **Recién al final**, el `main` que las junta.

#### Probar con la entrada de ejemplo
Guardá la entrada de ejemplo en un archivo y probá con
```bash
./programa < entrada.txt > mi_salida.txt          # Linux
diff mi_salida.txt salida_esperada.txt
programa.exe < entrada.txt > mi_salida.txt        # Windows (cmd)
fc mi_salida.txt salida_esperada.txt
```
`diff` (y `fc` en Windows) no muestra diferencias si son idénticas; si no, te
dice qué líneas difieren.

#### Leer una opción de un menú, bien
Un menú tiene que sobrevivir a lo que escriba el usuario:
```cpp
int pedir_opcion()
{
    int op = 0;
    while (true) {
        std::cout << "Opción: ";
        if (!(std::cin >> op)) {
            return 0;               // se terminó la entrada: salir
        }
        if (op >= 1 && op <= 3) {
            return op;
        }
        std::cout << "Opción inválida.\n";
    }
}
```

### ¿Para qué sirve?

Así se construye cualquier programa real: se parte en funciones chicas y probadas, se valida la entrada y se prueba con datos fijos. Un cajero automático, un sistema de turnos o un juego por turnos tienen exactamente esta forma: un bucle principal que lee una opción, la valida y llama a la función que corresponde.

### Errores habituales

**Ogro: el `main` de 200 líneas.** Todo junto, nada se puede probar por separado y
un error se esconde entre cien líneas. Partilo en funciones.

**Goblin: el menú que enloquece con una letra.** Si `std::cin >> op` falla y no lo
revisás, el bucle gira para siempre mostrando el menú. Revisá la lectura.

**Ogro: el daño que deja vida negativa.** Centralizá el daño en **una** función
(`recibir`) que respete el piso de 0; si lo restás en cinco lugares, en alguno te
vas a olvidar.

**Ogro: el generador que se crea en cada turno.** El Autómata haría siempre el
mismo golpe. Un generador, creado una vez, pasado por referencia.

**Orco: un índice que viene de la entrada.** Si el usuario elige la posición, 
revisá que esté dentro del vector antes de usarla.

### Micro-misión R01-N09-P1 · La tarjeta perforada

```meta
lugar: El patio de pruebas
personajes: Bron, Tesla, Gheco
criatura: dragon
carta: Leer hasta un centinela | while (std::cin >> orden && orden != "FIN") { ... } · se cuenta lo que llega
recompensa: xp 15, oro 15
```

#### Escena
En el patio de pruebas espera el **Autómata de Latón**, con una tarjeta perforada en la frente: «ORDEN: NO DEJAR PASAR A NADIE QUE NO DOMINE LOS CIMIENTOS». Bron saca la llave para desarmarlo tornillo por tornillo.
Tesla le saca la llave de la mano. —Con un plan. Primero, leé qué órdenes tiene grabadas.

#### Gheco sugiere
Las órdenes llegan una por palabra. El bucle `while (std::cin >> orden && orden != "FIN")` lee mientras haya palabras y no sea `FIN`.

Adentro, compará cada orden con `==` (con `std::string` sí compara las letras) y sumá en el contador que corresponda.

#### Desafío
Contá cada tipo de orden.

#### Pasos
1. Adentro del `while`, agregá: `if (orden == "girar") {` → `giros++;`
2. `} else if (orden == "golpear") {` → `golpes++;` `}`
3. Tocá **Ejecutar**. Tiene que salir `Giros: 3, golpes: 2`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

int main()
{
    std::string orden;
    int giros = 0;
    int golpes = 0;
    while (std::cin >> orden && orden != "FIN") {
    }
    std::cout << "Giros: " << giros << ", golpes: " << golpes << "\n";
    return 0;
}
```

#### Entrada
```
girar golpear girar girar golpear FIN girar
```

#### Salida esperada
```
Giros: 3, golpes: 2
```

#### Solución
```cpp
#include <iostream>
#include <string>

int main()
{
    std::string orden;
    int giros = 0;
    int golpes = 0;
    while (std::cin >> orden && orden != "FIN") {
        if (orden == "girar") {
            giros++;
        } else if (orden == "golpear") {
            golpes++;
        }
    }
    std::cout << "Giros: " << giros << ", golpes: " << golpes << "\n";
    return 0;
}
```

#### Al superarla
Tres giros y dos golpes: el Autómata siempre repite el mismo patrón. Gheco lo anota, porque ya se sabe qué va a hacer.

#### Imagen
- Un patio de pruebas con el Autómata de Latón (autómata de tres metros de placas de latón remachadas, corazón de vapor visible por una ventanita del pecho, tarjeta perforada en la frente, ojos cian).
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) lee una tarjeta perforada.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) le sostiene la llave, lejos de su alcance.

### Micro-misión R01-N09-P2 · Las placas más fuertes

```meta
lugar: El patio de pruebas
personajes: Bron, Lima
criatura: dragon
carta: Función con referencias | void extremos(const std::vector<int>& v, int& menor, int& mayor) · const & para no copiar el vector
recompensa: xp 15, oro 15
```

#### Escena
Las placas del Autómata tienen distinta dureza. Lima quiere saber cuál es la más blanda (por ahí se entra) y cuál la más dura (esa ni intentarla). La función de Bron solo encuentra la más dura.

#### Gheco sugiere
Para el más chico y el más grande a la vez: arrancá los dos con el **primer** elemento, y en el recorrido actualizá cada uno cuando encontrás uno menor o uno mayor.

Como la función devuelve dos cosas, las recibe por referencia (`int& menor, int& mayor`). El vector va como `const&`: no se copia y no se puede cambiar.

#### Desafío
Completá la búsqueda de la placa más blanda.

#### Pasos
1. Buscá el `if` que guarda el `mayor` y su `}`.
2. Debajo, agregá otro: `if (p < menor) {` → `menor = p;` `}`
3. Tocá **Ejecutar**. Tiene que salir `Mas blanda: 9, mas dura: 58`.

#### Código inicial
```cpp
#include <iostream>
#include <vector>

void extremos(const std::vector<int>& placas, int& menor, int& mayor)
{
    menor = placas[0];
    mayor = placas[0];
    for (int p : placas) {
        if (p > mayor) {
            mayor = p;
        }
    }
}

int main()
{
    std::vector<int> placas;
    int p = 0;
    while (std::cin >> p) {
        placas.push_back(p);
    }
    int menor = 0;
    int mayor = 0;
    extremos(placas, menor, mayor);
    std::cout << "Mas blanda: " << menor << ", mas dura: " << mayor << "\n";
    return 0;
}
```

#### Entrada
```
34 12 58 9 41
```

#### Salida esperada
```
Mas blanda: 9, mas dura: 58
```

#### Solución
```cpp
#include <iostream>
#include <vector>

void extremos(const std::vector<int>& placas, int& menor, int& mayor)
{
    menor = placas[0];
    mayor = placas[0];
    for (int p : placas) {
        if (p > mayor) {
            mayor = p;
        }
        if (p < menor) {
            menor = p;
        }
    }
}

int main()
{
    std::vector<int> placas;
    int p = 0;
    while (std::cin >> p) {
        placas.push_back(p);
    }
    int menor = 0;
    int mayor = 0;
    extremos(placas, menor, mayor);
    std::cout << "Mas blanda: " << menor << ", mas dura: " << mayor << "\n";
    return 0;
}
```

#### Al superarla
La placa de dureza 9 está en la rodilla izquierda. Lima la marca con tiza.

#### Imagen
- Las piernas de el Autómata de Latón (autómata de tres metros de placas de latón remachadas, corazón de vapor visible por una ventanita del pecho, tarjeta perforada en la frente, ojos cian) con una placa marcada con tiza en la rodilla.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) marca la placa.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene la lista de durezas.

### Micro-misión R01-N09-P3 · Las palancas con semilla

```meta
lugar: El patio de pruebas
personajes: Bron, Tesla
criatura: dragon
carta: Azar repetible | con la misma semilla el Autómata hace siempre lo mismo · probar con una semilla fija es probar siempre el mismo caso
recompensa: xp 15, oro 15
```

#### Escena
El Autómata elige al azar qué brazo mover, pero Tesla lo construyó con una semilla fija: 47, el engranaje donde se melló la llave de Bron. Si Bron simula los primeros movimientos, sabe por dónde va a venir cada golpe.

#### Gheco sugiere
`gen() % 2` da 0 o 1, como tirar una moneda: 0 es el brazo izquierdo y 1, el derecho.

Con una semilla fija, la secuencia es siempre la misma, y por eso la del Autómata tiene que ser la suya, 47. Para elegir entre dos textos en una línea, se usa el ternario: `condicion ? "izquierdo" : "derecho"`.

#### Desafío
Usá la semilla del Autómata y simulá cinco movimientos.

#### Pasos
1. Buscá `std::mt19937 gen(1);` y cambiá el `1` por `47`.
2. En el `for`, cambiá `i <= 3` por `i <= 5`.
3. Tocá **Ejecutar**. Tienen que salir cinco golpes.

#### Código inicial
```cpp
#include <iostream>
#include <random>
#include <string>

int main()
{
    std::mt19937 gen(1);
    for (int i = 1; i <= 3; i++) {
        std::string brazo = gen() % 2 == 0 ? "izquierdo" : "derecho";
        std::cout << "Golpe " << i << ": brazo " << brazo << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
Golpe 1: brazo derecho
Golpe 2: brazo izquierdo
Golpe 3: brazo derecho
Golpe 4: brazo izquierdo
Golpe 5: brazo izquierdo
```

#### Solución
```cpp
#include <iostream>
#include <random>
#include <string>

int main()
{
    std::mt19937 gen(47);
    for (int i = 1; i <= 5; i++) {
        std::string brazo = gen() % 2 == 0 ? "izquierdo" : "derecho";
        std::cout << "Golpe " << i << ": brazo " << brazo << "\n";
    }
    return 0;
}
```

#### Al superarla
Bron esquiva cinco golpes seguidos sin mirar. El Autómata silba vapor, confundido.

#### Imagen
- El patio de pruebas: el Autómata de Latón (autómata de tres metros de placas de latón remachadas, corazón de vapor visible por una ventanita del pecho, tarjeta perforada en la frente, ojos cian) lanza un puñetazo con un brazo.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) lo esquiva con un paso al costado, mirando una hoja con anotaciones.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) aplaude desde atrás.

### Micro-misión R01-N09-P4 · El corazón de vapor

```meta
lugar: El patio de pruebas
personajes: Bron, Tesla, Lima
criatura: dragon
carta: Partir en funciones | cada función hace una cosa y se prueba sola · main solo las junta
recompensa: xp 25, oro 30
item: Engranaje de Latón
```

#### Escena
Para detener al Autómata hay que llegar a su corazón de vapor con la secuencia justa: por cada placa, si su dureza es par se gira la llave, si es impar se golpea, y al final se cuenta cuántas veces se giró. Bron lo escribió todo en `main`, y se perdió.
—Partilo —dice Tesla—. Una función por cosa.

#### Gheco sugiere
`accion(dureza)` decide qué hacer con cada placa: si la dureza es **par** devuelve `"girar"`, y si es impar, `"golpear"`. Par quiere decir que al dividir por 2 no sobra nada: `dureza % 2 == 0`.

#### Desafío
Escribí la función que decide la acción de cada placa.

#### Pasos
1. Adentro de la función, buscá `return "esperar";`.
2. Cambiala por: `if (dureza % 2 == 0) {` → `return "girar";` `}`
3. Y debajo: `return "golpear";`
4. Tocá **Ejecutar**. Tiene que salir `Giros: 3`.

#### Código inicial
```cpp
#include <iostream>
#include <string>
#include <vector>

std::vector<int> leer_placas()
{
    std::vector<int> placas;
    int p = 0;
    while (std::cin >> p) {
        placas.push_back(p);
    }
    return placas;
}

std::string accion(int dureza)
{
    return "esperar";
}

int main()
{
    std::vector<int> placas = leer_placas();
    int giros = 0;
    for (int p : placas) {
        std::string a = accion(p);
        std::cout << p << ": " << a << "\n";
        if (a == "girar") {
            giros++;
        }
    }
    std::cout << "Giros: " << giros << "\n";
    return 0;
}
```

#### Entrada
```
34 12 58 9 41
```

#### Salida esperada
```
34: girar
12: girar
58: girar
9: golpear
41: golpear
Giros: 3
```

#### Solución
```cpp
#include <iostream>
#include <string>
#include <vector>

std::vector<int> leer_placas()
{
    std::vector<int> placas;
    int p = 0;
    while (std::cin >> p) {
        placas.push_back(p);
    }
    return placas;
}

std::string accion(int dureza)
{
    if (dureza % 2 == 0) {
        return "girar";
    }
    return "golpear";
}

int main()
{
    std::vector<int> placas = leer_placas();
    int giros = 0;
    for (int p : placas) {
        std::string a = accion(p);
        std::cout << p << ": " << a << "\n";
        if (a == "girar") {
            giros++;
        }
    }
    std::cout << "Giros: " << giros << "\n";
    return 0;
}
```

#### Al superarla
Tres giros y dos golpes después, el Autómata se detiene con un último silbido. De su pecho cae el **Engranaje de Latón**, todavía tibio. —Bien —dice Tesla—. Y no preguntes para qué te sirve.

#### Imagen
- el Autómata de Latón (autómata de tres metros de placas de latón remachadas, corazón de vapor visible por una ventanita del pecho, tarjeta perforada en la frente, ojos cian) detenido, con la ventanita del pecho abierta y sin vapor.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene un engranaje de latón tibio.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) y Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) sonríen detrás.

### Micro-misión R01-N09-P5 · El duelo

```meta
lugar: El patio de pruebas
personajes: Bron, Gheco, Lima
criatura: dragon
recompensa: xp 30, monedas 6
antes: R01-N09-M1
```

#### Escena
Antes de dejar pasar a Bron, el Autómata de Latón acepta un duelo de práctica con Lima. Ella se arremanga.
—Atacar, cargar o cubrirse. Elijo yo, turno por turno.

#### Gheco sugiere
El duelo junta casi toda la rama:

- una semilla para el generador, y las opciones de Lima leídas con una función que valida (de 1 a 3);
- los golpes salen de `std::uniform_int_distribution<int>(6, 12)`;
- en cada turno, vida que no baje de 0.

Para las barras de vida, la cantidad de casillas llenas es `vida * 10 / maximo`.

La salida esperada es la del navegador: en tu compu, con la misma semilla, las distribuciones pueden dar otros números.

#### Desafío
Programá el duelo de Lima (60 de vida) contra el Autómata (70 de vida). La
entrada trae una **semilla** y después las opciones de Lima, una por turno.

Reglas:
- Golpes al azar con `std::uniform_int_distribution<int>(6, 12)`.
- Cada turno se muestra el número de turno y dos barras de vida de 10 casillas
  (`#` llenas, `.` vacías; llenas = `vida * 10 / maximo`).
- Opciones: **1** atacar (golpe + 8 por cada carga acumulada, y las cargas vuelven
  a 0), **2** curar 20 sin pasar el máximo (hay 2 pociones; sin pociones se pierde
  el turno), **3** cargar energía (+1 carga). Una opción fuera de 1..3 se vuelve a
  pedir.
- Si el Autómata sigue en pie, responde con un golpe; después se tira una moneda
  (`uniform_int_distribution<int>(0, 1)`): si sale 1, tropieza y su golpe se
  divide por 2.
- El orden de las tiradas importa (así sale igual que la salida esperada): primero
  el golpe de Lima (si ataca), después el golpe del Autómata y por último su
  moneda.
- Si la entrada se termina, Lima se retira.

Escribí al menos las funciones `pedir_opcion`, `recibir(int& vida, int dano)` y
`barra`.

**Para superarla:**
- Separa el programa en funciones con los parámetros correctos (`&` para lo que modifican).
- Valida la opción y sobrevive a que se termine la entrada.
- Usa un único generador con la semilla leída.
- Respeta el orden de las tiradas y las reglas de cargas y pociones.

#### Pasos
1. Arriba de `main`: `const int VIDA_LIMA = 60;` y `const int VIDA_AUTOMATA = 70;`
2. `int pedir_opcion()`: repetí `std::cout << "Tu turno (1 atacar, 2 curar, 3 cargar): ";`. Si no se pudo leer, `"\n"` y `return 0;`. Después `"\n"`; si está entre 1 y 3, devolvela; si no, `"Opción inválida.\n"`.
3. `void recibir(int& vida, int dano)`: resta y no baja de 0. `void barra(const std::string& nombre, int vida, int maximo)`: `nombre << " ["`, 10 casillas (`#` si `i < vida * 10 / maximo`, si no `.`) y `"] " << vida << "/" << maximo << "\n"`.
4. En `main`: leé la semilla, `std::mt19937 gen(semilla);`, `golpe(6, 12)`, `moneda(0, 1)`, y `lima`, `automata`, `carga = 0`, `pociones = 2`, `turno = 1`.
5. `while (lima > 0 && automata > 0)`: `"--- Turno " << turno << " ---\n"`, `barra("Lima    ", ...)` y `barra("Autómata", ...)`, y `int op = pedir_opcion();`. Si es 0: `"Lima se retira del duelo.\n"` y `return 0;`
6. Opción 1: `golpe(gen) + carga * 8`, carga a 0, `recibir(automata, dano)`. Opción 2: poción (+20 sin pasar el máximo) o pierde el turno. Opción 3: `carga++`. Copiá los mensajes de la salida esperada.
7. Si el Autómata sigue: `int dano = golpe(gen);`; si `moneda(gen) == 1`, `dano /= 2;` y el mensaje del tropiezo. `recibir(lima, dano);` y el mensaje. `turno++;`
8. Al final, el mensaje de quién ganó. Tocá **Ejecutar** y compará turno por turno.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <random>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
2026
3
3
1
2
7
1
1
1
1
1
1
```

#### Salida esperada
```
--- Turno 1 ---
Lima     [##########] 60/60
Autómata [##########] 70/70
Tu turno (1 atacar, 2 curar, 3 cargar):
Lima carga energía (1).
El Autómata golpea por 7.
--- Turno 2 ---
Lima     [########..] 53/60
Autómata [##########] 70/70
Tu turno (1 atacar, 2 curar, 3 cargar):
Lima carga energía (2).
El Autómata golpea por 8.
--- Turno 3 ---
Lima     [#######...] 45/60
Autómata [##########] 70/70
Tu turno (1 atacar, 2 curar, 3 cargar):
Lima golpea por 27.
El Autómata tropieza con un engranaje suelto.
El Autómata golpea por 5.
--- Turno 4 ---
Lima     [######....] 40/60
Autómata [######....] 43/70
Tu turno (1 atacar, 2 curar, 3 cargar):
Lima se cura. Pociones restantes: 1.
El Autómata golpea por 10.
--- Turno 5 ---
Lima     [########..] 50/60
Autómata [######....] 43/70
Tu turno (1 atacar, 2 curar, 3 cargar):
Opción inválida.
Tu turno (1 atacar, 2 curar, 3 cargar):
Lima golpea por 9.
El Autómata golpea por 11.
--- Turno 6 ---
Lima     [######....] 39/60
Autómata [####......] 34/70
Tu turno (1 atacar, 2 curar, 3 cargar):
Lima golpea por 10.
El Autómata golpea por 8.
--- Turno 7 ---
Lima     [#####.....] 31/60
Autómata [###.......] 24/70
Tu turno (1 atacar, 2 curar, 3 cargar):
Lima golpea por 11.
El Autómata golpea por 9.
--- Turno 8 ---
Lima     [###.......] 22/60
Autómata [#.........] 13/70
Tu turno (1 atacar, 2 curar, 3 cargar):
Lima golpea por 7.
El Autómata tropieza con un engranaje suelto.
El Autómata golpea por 3.
--- Turno 9 ---
Lima     [###.......] 19/60
Autómata [..........] 6/70
Tu turno (1 atacar, 2 curar, 3 cargar):
Lima golpea por 10.
=== ¡Lima vence al Autómata de Latón! ===
```

#### Solución
```cpp
// Jefe R01 - El duelo contra el Automata de Laton.
#include <algorithm>
#include <iostream>
#include <random>
#include <string>

const int VIDA_LIMA = 60;
const int VIDA_AUTOMATA = 70;

// Lee una opcion entre 1 y 3. Devuelve 0 si la entrada se termino.
int pedir_opcion()
{
    int op = 0;
    while (true) {
        std::cout << "Tu turno (1 atacar, 2 curar, 3 cargar): ";
        if (!(std::cin >> op)) {
            std::cout << "\n";
            return 0;
        }
        std::cout << "\n";
        if (op >= 1 && op <= 3) {
            return op;
        }
        std::cout << "Opción inválida.\n";
    }
}

void recibir(int& vida, int dano)
{
    vida -= dano;
    if (vida < 0) {
        vida = 0;
    }
}

void barra(const std::string& nombre, int vida, int maximo)
{
    std::cout << nombre << " [";
    for (int i = 0; i < 10; i++) {
        std::cout << (i < vida * 10 / maximo ? '#' : '.');
    }
    std::cout << "] " << vida << "/" << maximo << "\n";
}

int main()
{
    unsigned semilla = 0;
    std::cin >> semilla;
    std::mt19937 gen(semilla);
    std::uniform_int_distribution<int> golpe(6, 12);
    std::uniform_int_distribution<int> moneda(0, 1);

    int lima = VIDA_LIMA;
    int automata = VIDA_AUTOMATA;
    int carga = 0;
    int pociones = 2;
    int turno = 1;

    while (lima > 0 && automata > 0) {
        std::cout << "--- Turno " << turno << " ---\n";
        barra("Lima    ", lima, VIDA_LIMA);
        barra("Autómata", automata, VIDA_AUTOMATA);
        int op = pedir_opcion();
        if (op == 0) {
            std::cout << "Lima se retira del duelo.\n";
            return 0;
        }
        if (op == 1) {
            int dano = golpe(gen) + carga * 8;
            carga = 0;
            recibir(automata, dano);
            std::cout << "Lima golpea por " << dano << ".\n";
        } else if (op == 2) {
            if (pociones > 0) {
                pociones--;
                lima = std::min(lima + 20, VIDA_LIMA);
                std::cout << "Lima se cura. Pociones restantes: " << pociones << ".\n";
            } else {
                std::cout << "No quedan pociones: Lima pierde el turno.\n";
            }
        } else {
            carga++;
            std::cout << "Lima carga energía (" << carga << ").\n";
        }
        if (automata > 0) {
            int dano = golpe(gen);
            if (moneda(gen) == 1) {
                dano /= 2;
                std::cout << "El Autómata tropieza con un engranaje suelto.\n";
            }
            recibir(lima, dano);
            std::cout << "El Autómata golpea por " << dano << ".\n";
        }
        turno++;
    }
    std::cout << "=== " << (lima > 0 ? "¡Lima vence al Autómata de Latón!" : "El Autómata gana esta vez.") << " ===\n";
    return 0;
}
```

#### Al superarla
Lima termina el duelo con la lima en alto. El Autómata la saluda con una inclinación de placas.

#### Imagen
- Un autómata de tres metros de placas de latón remachadas, con un corazón de vapor visible por una ventanita del pecho y ojos cian, en un patio de pruebas.
- Lima, chiquita, lo enfrenta con una lima en la mano; Bron mira desde la cerca.

### Micro-misión R01-N09-P6 · Las placas del Autómata

```meta
lugar: El patio de pruebas
personajes: Bron, Gheco, Tesla
criatura: dragon
recompensa: xp 30, monedas 6
antes: R01-N09-M2
```

#### Escena
Tesla le muestra a Bron las siete placas de blindaje del Autómata.
—Cada golpe le hace daño a su placa y la mitad a las vecinas. Contame cuáles se rompen.

#### Gheco sugiere
Las siete placas van en un `std::vector<int>`. Por cada golpe:

- si la posición está fuera del vector, es un golpe al aire;
- si no, restás la fuerza a esa placa, y la **mitad** a las vecinas que existan (que no estén fuera del vector) y no estén rotas;
- ninguna placa baja de 0.

Después de cada golpe, mostrá el blindaje con una función que recibe el vector como `const&`.

Cosas nuevas del código:

- `std::max(0, x)` da el mayor de los dos: así la placa no baja de 0.
- `std::count(v.begin(), v.end(), 0)` cuenta cuántos elementos valen 0.
- `static_cast<long>(…)` convierte un valor a otro tipo, para comparar tipos iguales.
- `continue` salta a la vuelta siguiente del bucle.

#### Desafío
El Autómata tiene 7 placas de blindaje: `30 30 40 50 40 30 30`. Cada línea de la
entrada es un golpe: `posición fuerza`. Un golpe resta `fuerza` a su placa y la
**mitad** a cada vecina (la de la izquierda y la de la derecha, si existen y no
están rotas); ninguna baja de 0. Una posición fuera del vector es un golpe al aire.

Después de cada golpe, mostrá cuántas placas se rompieron con ese golpe (si alguna)
y el estado (`[0:30][1:30]…`). Si todas quedan en 0, el Autómata se desarma: mostrá
en cuántos golpes y terminá. Si la entrada se termina antes, mostrá cuántas placas
quedan enteras.

Escribí `int golpear(std::vector<int>& placas, int pos, int fuerza)`, que aplica el
golpe y devuelve cuántas placas nuevas se rompieron.

**Para superarla:**
- `golpear` recibe el vector por referencia y devuelve las placas rotas.
- Respeta los bordes del vector y no baja de 0.
- Termina al romperse todas las placas o al terminarse la entrada.

#### Pasos
1. Arriba de `main`: `void mostrar(const std::vector<int>& placas)` → cada placa como `"[" << i << ":" << placas[i] << "]"` y un `"\n"` al final.
2. `int golpear(std::vector<int>& placas, int pos, int fuerza)`: `int rotas = 0;` y `for (int d = -1; d <= 1; d++)` → `int i = pos + d;`. Si `i` está fuera o la placa ya está en 0, `continue;`
3. El daño: `fuerza` si `d == 0`, si no `fuerza / 2`. `placas[i] = std::max(0, placas[i] - dano);` y, si quedó en 0, `rotas++;`. Devolvé `rotas`.
4. En `main`, borrá el comentario. `std::vector<int> placas = {30, 30, 40, 50, 40, 30, 30};`, `mostrar(placas);` e `int pos = 0, fuerza = 0, golpes = 0;`
5. `while (std::cin >> pos >> fuerza)` → `golpes++;`. Si la posición está fuera: `"Golpe al aire.\n"` y `continue;`
6. `int rotas = golpear(placas, pos, fuerza);`, `"Golpe en " << pos << " por " << fuerza`, y si hubo rotas `": ¡" << rotas << " placa(s) rota(s)!"`. Después `"\n"` y `mostrar(placas);`
7. Si todas están en 0 (`std::count(placas.begin(), placas.end(), 0) == ...size()`), mostrá el mensaje del final y terminá. Si se termina la entrada, mostrá cuántas quedan enteras. Copiá los mensajes de la salida esperada.
8. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
3 50
2 40
4 40
9 99
0 60
6 60
1 30
5 30
3 10
```

#### Salida esperada
```
[0:30][1:30][2:40][3:50][4:40][5:30][6:30]
Golpe en 3 por 50: ¡1 placa(s) rota(s)!
[0:30][1:30][2:15][3:0][4:15][5:30][6:30]
Golpe en 2 por 40: ¡1 placa(s) rota(s)!
[0:30][1:10][2:0][3:0][4:15][5:30][6:30]
Golpe en 4 por 40: ¡1 placa(s) rota(s)!
[0:30][1:10][2:0][3:0][4:0][5:10][6:30]
Golpe al aire.
Golpe en 0 por 60: ¡2 placa(s) rota(s)!
[0:0][1:0][2:0][3:0][4:0][5:10][6:30]
Golpe en 6 por 60: ¡2 placa(s) rota(s)!
[0:0][1:0][2:0][3:0][4:0][5:0][6:0]
El Autómata se desarma en 6 golpes.
```

#### Solución
```cpp
// Jefe R01 - Las placas del Automata: reparar los paneles con un vector y funciones.
#include <algorithm>
#include <iostream>
#include <vector>

void mostrar(const std::vector<int>& placas)
{
    for (std::size_t i = 0; i < placas.size(); i++) {
        std::cout << "[" << i << ":" << placas[i] << "]";
    }
    std::cout << "\n";
}

// Aplica un golpe a una placa y a sus vecinas (la mitad). Devuelve las placas rotas nuevas.
int golpear(std::vector<int>& placas, int pos, int fuerza)
{
    int rotas = 0;
    for (int d = -1; d <= 1; d++) {
        int i = pos + d;
        if (i < 0 || i >= static_cast<int>(placas.size()) || placas[i] == 0) {
            continue;
        }
        int dano = (d == 0) ? fuerza : fuerza / 2;
        placas[i] = std::max(0, placas[i] - dano);
        if (placas[i] == 0) {
            rotas++;
        }
    }
    return rotas;
}

int main()
{
    std::vector<int> placas = {30, 30, 40, 50, 40, 30, 30};
    mostrar(placas);
    int pos = 0, fuerza = 0, golpes = 0;
    while (std::cin >> pos >> fuerza) {
        golpes++;
        if (pos < 0 || pos >= static_cast<int>(placas.size())) {
            std::cout << "Golpe al aire.\n";
            continue;
        }
        int rotas = golpear(placas, pos, fuerza);
        std::cout << "Golpe en " << pos << " por " << fuerza;
        if (rotas > 0) {
            std::cout << ": ¡" << rotas << " placa(s) rota(s)!";
        }
        std::cout << "\n";
        mostrar(placas);
        if (std::count(placas.begin(), placas.end(), 0) == static_cast<long>(placas.size())) {
            std::cout << "El Autómata se desarma en " << golpes << " golpes.\n";
            return 0;
        }
    }
    int enteras = static_cast<int>(placas.size() - std::count(placas.begin(), placas.end(), 0));
    std::cout << "Quedan " << enteras << " placas enteras.\n";
    return 0;
}
```

#### Al superarla
La última placa cae y el Autómata se sienta en el patio, con el vapor saliendo despacio. Tesla le da una palmada.

#### Imagen
- Las piernas del autómata de latón con placas abolladas y algunas caídas en el piso.
- Tesla señala una placa; Bron golpea otra con la llave inglesa cian.

### Encargo R01-N09-E1 · El cajero automático

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 30
```

#### Consigna

Programá un cajero con saldo inicial de $10000 y un menú: **1** depositar, **2**
extraer, **3** ver movimientos, **0** salir. Los montos tienen que ser positivos y
no se puede extraer más que el saldo. Guardá cada movimiento en un
`std::vector<std::string>` como `+5000` o `-2500` (usá `std::to_string`). Al
salir (o si se termina la entrada), mostrá el saldo final y la cantidad de
movimientos. Todo con 2 decimales.

#### Criterio de aprobación

- El menú se repite hasta elegir 0 o hasta que se termine la entrada.
- Valida montos y saldo.
- Guarda los movimientos en un vector.

#### Entrada de ejemplo

```
1
5000
2
20000
2
2500
4
1
-3
3
0
```

#### Salida esperada

```
1 depositar, 2 extraer, 3 movimientos, 0 salir: 
Monto: 
Saldo: $15000.00
1 depositar, 2 extraer, 3 movimientos, 0 salir: 
Monto: 
Saldo insuficiente.
1 depositar, 2 extraer, 3 movimientos, 0 salir: 
Monto: 
Saldo: $12500.00
1 depositar, 2 extraer, 3 movimientos, 0 salir: 
Opción inválida.
1 depositar, 2 extraer, 3 movimientos, 0 salir: 
Monto: 
Monto inválido.
1 depositar, 2 extraer, 3 movimientos, 0 salir: 
Movimientos: +5000 -2500
1 depositar, 2 extraer, 3 movimientos, 0 salir: 
Saldo final: $12500.00 en 2 movimientos.
```

#### Solución de referencia

```cpp
// Encargo del Gremio - El cajero automatico: menu, saldo y movimientos.
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

int leer_opcion()
{
    int op = 0;
    std::cout << "1 depositar, 2 extraer, 3 movimientos, 0 salir: ";
    if (!(std::cin >> op)) {
        op = 0;
    }
    std::cout << "\n";
    return op;
}

bool leer_monto(double& monto)
{
    std::cout << "Monto: ";
    bool ok = static_cast<bool>(std::cin >> monto) && monto > 0;
    std::cout << "\n";
    return ok;
}

int main()
{
    std::cout << std::fixed << std::setprecision(2);
    double saldo = 10000;
    std::vector<std::string> movimientos;
    int op = leer_opcion();
    while (op != 0) {
        double monto = 0;
        if (op == 1) {
            if (leer_monto(monto)) {
                saldo += monto;
                movimientos.push_back("+" + std::to_string(static_cast<int>(monto)));
                std::cout << "Saldo: $" << saldo << "\n";
            } else {
                std::cout << "Monto inválido.\n";
            }
        } else if (op == 2) {
            if (!leer_monto(monto)) {
                std::cout << "Monto inválido.\n";
            } else if (monto > saldo) {
                std::cout << "Saldo insuficiente.\n";
            } else {
                saldo -= monto;
                movimientos.push_back("-" + std::to_string(static_cast<int>(monto)));
                std::cout << "Saldo: $" << saldo << "\n";
            }
        } else if (op == 3) {
            std::cout << "Movimientos:";
            for (const std::string& m : movimientos) {
                std::cout << " " << m;
            }
            std::cout << (movimientos.empty() ? " (ninguno)" : "") << "\n";
        } else {
            std::cout << "Opción inválida.\n";
        }
        op = leer_opcion();
    }
    std::cout << "Saldo final: $" << saldo << " en " << movimientos.size() << " movimientos.\n";
    return 0;
}
```

#### Pruebas

##### Sale enseguida
```entrada
0
```
```salida
1 depositar, 2 extraer, 3 movimientos, 0 salir:
Saldo final: $10000.00 en 0 movimientos.
```

##### Monto cero y negativo
```entrada
1
0
2
-100
3
0
```
```salida
1 depositar, 2 extraer, 3 movimientos, 0 salir:
Monto:
Monto inválido.
1 depositar, 2 extraer, 3 movimientos, 0 salir:
Monto:
Monto inválido.
1 depositar, 2 extraer, 3 movimientos, 0 salir:
Movimientos: (ninguno)
1 depositar, 2 extraer, 3 movimientos, 0 salir:
Saldo final: $10000.00 en 0 movimientos.
```

##### Se termina la entrada
```entrada
1
250.75
```
```salida
1 depositar, 2 extraer, 3 movimientos, 0 salir:
Monto:
Saldo: $10250.75
1 depositar, 2 extraer, 3 movimientos, 0 salir:
Saldo final: $10250.75 en 1 movimientos.
```

### Prueba del sello

#### ¿Por qué conviene una sola función `recibir` para restar vida?

Porque la regla (no bajar de 0) queda en un solo lugar: no hay forma de olvidarla en algún rincón del programa.

#### ¿Por qué el duelo da siempre el mismo resultado con la misma entrada?

Porque el generador usa la semilla leída: la misma semilla da la misma secuencia de tiradas.

#### ¿Qué pasa en tu menú si la entrada se termina en medio del duelo?

La lectura falla, `pedir_opcion` devuelve 0 y el programa termina ordenado.

#### En `golpear`, ¿por qué el vector va por referencia?

Porque la función tiene que modificar las placas del vector original, no de una copia.

#### ¿Cómo comparás tu salida con la esperada sin mirar línea por línea?

Guardándola en un archivo y usando `diff`.

### Soluciones (docente)

Jefe de la rama 1. Las tres prácticas integran la rama completa. Los resultados del duelo dependen de la semilla y del orden de las tiradas; con `libc++` (macOS) los números cambian: corregir leyendo el código.
