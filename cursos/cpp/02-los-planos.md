# RAMA R02 · Los Planos: clases y objetos

```meta
tipo: tronco
posicion: 2
```

## R02-N01 · Structs y clases

```meta
tipo: tema
padre: R01-N09
precio: 10
criatura: esqueleto
temas: col.registros, poo.clases
```

### Crónica

Tesla lleva a Bron a la **Sala de los Planos**: miles de hojas colgadas, cada una con el dibujo de una pieza. Una torre, un reloj, un puente.

—¿Y esto para qué me sirve? —pregunta Bron. Tesla lo lleva a la ventana: abajo está la torre del reloj, con mil engranajes iguales. —Ese plano —dice, señalando una hoja— hizo los mil. Uno solo.

—Un plano dice qué datos tiene una cosa y qué sabe hacer —dice {mentor}—. Con un plano construís una torre o cien. En C++ el plano se llama **clase**, y cada torre construida es un **objeto**. Bron se queda un rato largo mirando la torre.

### Objetivos

Agrupar datos relacionados en un `struct`, crear vectores de structs, escribir
**métodos** (funciones dentro de la clase), usar `class` con datos privados y
métodos públicos, y marcar con `const` los métodos que no modifican el objeto.

### Antes de empezar

- Funciones, referencias y `const&` (rama 1).
- Vectores (Vectores: listas que crecen).

### Explicación

#### El problema: datos que van juntos
Una pieza del depósito tiene nombre, cantidad y precio. Con variables sueltas,
para 50 piezas harían falta 150 variables, o tres vectores "paralelos" que hay que
mantener sincronizados a mano. Un **`struct`** junta esos datos en un tipo nuevo:
```cpp
struct Pieza {
    std::string nombre;
    int cantidad = 0;        // valor por defecto
    double precio = 0.0;
};                           // ¡el ; del final!

Pieza engranaje{"engranaje", 12, 350.0};   // campo por campo, en orden
engranaje.cantidad += 3;                   // cada campo, con el punto
std::vector<Pieza> deposito;               // un vector de piezas
```
`Pieza` ahora es un tipo como `int`: podés declarar variables, pasarlas a funciones
(por `const Pieza&` si solo se leen) y guardarlas en vectores.

#### Métodos: funciones que viven en el tipo
Una función que trabaja con una pieza puede ir **dentro** del `struct`:
```cpp
struct Rectangulo {
    double ancho = 1.0;
    double alto = 1.0;

    double area() const { return ancho * alto; }
    void escalar(double f) { ancho *= f; alto *= f; }
};

Rectangulo puerta{2.0, 3.5};
puerta.area();        // se llama con el punto, sobre un objeto
puerta.escalar(2);
```
Dentro de un método, `ancho` y `alto` son **los del objeto sobre el que se llamó**:
`puerta.escalar(2)` cambia el ancho de `puerta`, no el de otro rectángulo.

#### Métodos `const`
Un `const` después de los paréntesis promete que el método **no modifica** el
objeto. El compilador lo hace cumplir, y además permite llamarlo sobre objetos
recibidos como `const&`. Regla: **todo método que solo consulta, lleva `const`**.

#### `class`: datos privados, métodos públicos
Con un `struct`, cualquiera puede escribir `torre.pisos = -5`. Una **clase** decide
qué se ve desde afuera:
```cpp
class Torre {
public:                       // lo que se usa desde afuera: la interfaz
    void construir_pisos(int n) { if (n > 0) pisos_ += n; }
    int pisos() const { return pisos_; }
private:                      // solo lo tocan los métodos de Torre
    int pisos_ = 1;
};
```
Así, la única forma de cambiar los pisos es `construir_pisos`, que no acepta
negativos. El guion bajo final (`pisos_`) es una convención para distinguir los
datos de la clase de los parámetros y variables locales.

#### `struct` o `class`
En C++ son casi lo mismo: la única diferencia es que en un `struct` todo es
público por defecto y en una `class`, privado. La costumbre:
- **`struct`** para datos simples sin reglas (una pieza, un punto, una fila de
  tabla);
- **`class`** cuando hay reglas que proteger (una cuenta con saldo, una torre con
  pisos válidos).

#### Clase y objeto
La **clase** es el plano; cada **objeto** es una cosa construida con ese plano, con
**sus propios** datos. `Torre norte; Torre reloj;` son dos torres independientes:
construir pisos en una no cambia la otra.

> **Si venís de C.** Un `struct` de C es solo datos y las funciones van afuera
> (`torre_construir(&t, 4)`). En C++ los métodos van adentro (`t.construir(4)`),
> no hace falta `typedef` para usar el nombre, y `private` impide romper las reglas.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Structs y clases: juntar datos, y despues juntar datos con sus funciones.
 */
#include <iostream>
#include <string>
#include <vector>

// 1) Un struct AGRUPA datos que van juntos.
struct Pieza {
    std::string nombre;
    int cantidad = 0;       // valor por defecto si no se da otro
    double precio = 0.0;
};

// Una funcion suelta que trabaja con una Pieza (por const&: no la copia).
double valor(const Pieza& p)
{
    return p.cantidad * p.precio;
}

// 2) Una clase junta los DATOS y las FUNCIONES que los usan (metodos).
class Torre {
public:
    // Metodos: funciones que viven dentro de la clase.
    void construir_pisos(int n)
    {
        if (n > 0) {
            pisos_ += n;
        }
    }

    int pisos() const          // const: promete no modificar la torre
    {
        return pisos_;
    }

    double altura() const
    {
        return pisos_ * 3.5;
    }

private:
    int pisos_ = 1;            // privado: solo lo tocan los metodos de Torre
};

int main()
{
    Pieza engranaje{"engranaje", 12, 350.0};   // inicializar campo por campo, en orden
    Pieza resorte;                              // usa los valores por defecto
    resorte.nombre = "resorte";
    resorte.cantidad = 40;
    resorte.precio = 25.5;

    std::cout << engranaje.nombre << ": $" << valor(engranaje) << "\n";
    std::cout << resorte.nombre << ": $" << valor(resorte) << "\n";

    // Un vector de structs
    std::vector<Pieza> deposito = {engranaje, resorte, {"remache", 200, 3.0}};
    double total = 0;
    for (const Pieza& p : deposito) {
        total += valor(p);
    }
    std::cout << "Valor del depósito: $" << total << "\n";

    // Objetos de una clase: cada uno con sus propios datos
    Torre norte;
    Torre reloj;
    norte.construir_pisos(4);
    reloj.construir_pisos(9);
    reloj.construir_pisos(-3);                  // el metodo lo ignora
    std::cout << "Norte: " << norte.pisos() << " pisos, " << norte.altura() << " m\n";
    std::cout << "Reloj: " << reloj.pisos() << " pisos, " << reloj.altura() << " m\n";
    // reloj.pisos_ = 100;   // ERROR: pisos_ es privado
    return 0;
}
```

### Salida esperada

```
engranaje: $4200
resorte: $1020
Valor del depósito: $5820
Norte: 5 pisos, 17.5 m
Reloj: 10 pisos, 35 m
```

### ¿Para qué sirve?

Todo sistema modela cosas del mundo: un `Producto`, un `Cliente`, una `Factura`, un `Jugador`, un `Enemigo`, un `Turno`. Los structs representan los registros de una planilla o de una base de datos; las clases, las cosas que tienen reglas (una cuenta que no puede quedar en negativo, un turno que no puede tener fecha pasada). Es la base de la programación orientada a objetos, que usan casi todos los programas grandes.

### Errores habituales

**Slime: el `;` después de la llave de cierre.**
```
main.cpp:1:31: error: expected ‘;’ after class definition
```

**Esqueleto: tocar algo privado desde afuera.**
```
main.cpp:2:21: error: ‘int Torre::pisos_’ is private within this context
main.cpp:2:21: note: field ‘int Torre::pisos_’ can be accessed via ‘int Torre::pisos() const’
```
`g++` hasta sugiere el método que lo lee.

**Goblin: un método `const` que modifica.**
```
main.cpp:1:61: error: increment of member ‘Torre::pisos_’ in read-only object
```

**Goblin: llamar a un método no `const` sobre un objeto `const`.**
```
main.cpp:2:32: error: passing ‘const Torre’ as ‘this’ argument discards qualifiers [-fpermissive]
```
Pasa cuando una función recibe `const Torre&` y llama a un método al que le falta
el `const`. Si el método solo consulta, agregale `const`.

**Ogro: modificar una copia.** `for (Pieza p : deposito) p.cantidad = 0;` pone en
cero **copias**. Para modificar, `for (Pieza& p : deposito)`.

### Micro-misión R02-N01-P1 · Un plano, tres torres

```meta
lugar: La Sala de los Planos
personajes: Bron, Tesla
carta: struct | struct Torre { std::string nombre; int pisos = 0; }; · t.pisos lee un campo · un vector de structs guarda muchas
recompensa: xp 10, oro 10
```

#### Escena
—¿Y esto para qué me sirve? —pregunta Bron frente a miles de planos colgados. Tesla lo lleva a la ventana: tres torres, hechas con el mismo plano. Le pide que sume los pisos de las tres, y Bron cuenta las torres.

#### Gheco sugiere
Un **struct** junta varios datos que van juntos, como una ficha:

```cpp
struct Mascota {
    std::string nombre;
    int edad = 0;
};

Mascota m{"Firulais", 3};
std::cout << m.nombre;
```

Cada dato de adentro es un **campo**, y se usa con un punto: `m.edad`. Se pueden guardar muchas fichas en un `std::vector<Mascota>` y recorrerlas con un `for` de rango; dentro del bucle, cada una tiene sus campos.

#### Desafío
Sumá los pisos de todas las torres.

#### Pasos
1. En el `for`, `total += 1;` cuenta torres, no pisos.
2. Cambialo por `total += t.pisos;`.
3. Tocá **Ejecutar**. Tiene que salir `Pisos en total: 35`.

#### Código inicial
```cpp
#include <iostream>
#include <string>
#include <vector>

struct Torre {
    std::string nombre;
    int pisos = 0;
};

int main()
{
    std::vector<Torre> torres = {{"Reloj", 12}, {"Poleas", 8}, {"Vitrales", 15}};
    int total = 0;
    for (const Torre& t : torres) {
        std::cout << t.nombre << ": " << t.pisos << " pisos\n";
        total += 1;
    }
    std::cout << "Pisos en total: " << total << "\n";
    return 0;
}
```

#### Salida esperada
```
Reloj: 12 pisos
Poleas: 8 pisos
Vitrales: 15 pisos
Pisos en total: 35
```

#### Solución
```cpp
#include <iostream>
#include <string>
#include <vector>

struct Torre {
    std::string nombre;
    int pisos = 0;
};

int main()
{
    std::vector<Torre> torres = {{"Reloj", 12}, {"Poleas", 8}, {"Vitrales", 15}};
    int total = 0;
    for (const Torre& t : torres) {
        std::cout << t.nombre << ": " << t.pisos << " pisos\n";
        total += t.pisos;
    }
    std::cout << "Pisos en total: " << total << "\n";
    return 0;
}
```

#### Al superarla
Treinta y cinco pisos de un solo plano. Bron se queda un rato largo mirando por la ventana.

#### Imagen
- Una ventana alta de la Sala de los Planos con tres torres distintas afuera.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) señala las torres con el compás.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) mira con la boca abierta.

### Micro-misión R02-N01-P2 · Lo que sabe hacer un plano

```meta
lugar: La Sala de los Planos
personajes: Bron, Lima
carta: Método | int altura() const { return pisos * 3; } · va DENTRO del struct · se llama t.altura() · const: no cambia el objeto
recompensa: xp 10, oro 10
```

#### Escena
Un plano no solo dice qué datos tiene una torre: también qué sabe hacer. Lima le agregó a la torre un método que calcula su altura (tres metros por piso), pero lo dejó sin terminar.

#### Gheco sugiere
Un struct puede tener, además de datos, **funciones propias**: se llaman **métodos**. Saben hacer algo con los datos de esa ficha:

```cpp
struct Mascota {
    int edad = 0;
    int edad_en_meses() const { return edad * 12; }
};
```

Adentro del método, los campos se usan directamente, sin punto. Se llama con el punto: `m.edad_en_meses()`. El `const` del final promete que el método solo mira y no cambia nada.

#### Desafío
Completá el método `altura`.

#### Pasos
1. En `altura`, cambiá `return 0;`.
2. Cada piso mide 3 metros, así que queda `return pisos * 3;`.
3. Tocá **Ejecutar**. Tiene que salir `Reloj: 36 metros`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

struct Torre {
    std::string nombre;
    int pisos = 0;

    int altura() const
    {
        return 0;
    }
};

int main()
{
    Torre reloj{"Reloj", 12};
    Torre vitrales{"Vitrales", 15};
    std::cout << reloj.nombre << ": " << reloj.altura() << " metros\n";
    std::cout << vitrales.nombre << ": " << vitrales.altura() << " metros\n";
    return 0;
}
```

#### Salida esperada
```
Reloj: 36 metros
Vitrales: 45 metros
```

#### Solución
```cpp
#include <iostream>
#include <string>

struct Torre {
    std::string nombre;
    int pisos = 0;

    int altura() const
    {
        return pisos * 3;
    }
};

int main()
{
    Torre reloj{"Reloj", 12};
    Torre vitrales{"Vitrales", 15};
    std::cout << reloj.nombre << ": " << reloj.altura() << " metros\n";
    std::cout << vitrales.nombre << ": " << vitrales.altura() << " metros\n";
    return 0;
}
```

#### Al superarla
Treinta y seis y cuarenta y cinco metros. Lima lo anota y Bron pregunta si puede subir a la de los vitrales.

#### Imagen
- Un plano de torre con la altura anotada al costado.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) mide el plano con un calibre.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) mira hacia arriba.

### Micro-misión R02-N01-P3 · El reloj que no se toca

```meta
lugar: La Sala de los Planos
personajes: Bron, Tesla
carta: class | los datos van private · afuera solo se usan los métodos public · el compilador impide tocar lo privado
recompensa: xp 15, oro 15
```

#### Escena
El reloj de la sala marca las 23. Bron quiere adelantarlo dos horas y escribe `r.hora_ = 25`. El Taller no lo deja: la hora es **privada**. Y está bien, porque las 25 no existen.

#### Gheco sugiere
Una **clase** (`class`) es como un struct, pero puede **esconder** sus datos:

- lo que está en `public:` se puede usar desde afuera;
- lo que está en `private:` solo lo pueden tocar los métodos de la clase.

Así nadie puede poner un dato inválido a mano: para cambiarlo, hay que pasar por un método público, que cuida las reglas. Esa idea se llama **encapsulamiento**.

`%` sirve para dar la vuelta: `(hora + 3) % 24` nunca pasa de 23.

#### Desafío
Adelantá el reloj con el método, no tocando el dato.

#### Pasos
1. `hora_` es privado: no se puede tocar desde `main`.
2. Cambiá `r.hora_ = 25;` por `r.avanzar(2);`.
3. Tocá **Ejecutar**. Tiene que salir `Hora: 1`.

#### Código inicial
```cpp
#include <iostream>

class Reloj {
public:
    void avanzar(int horas) { hora_ = (hora_ + horas) % 24; }
    int hora() const { return hora_; }

private:
    int hora_ = 23;
};

int main()
{
    Reloj r;
    r.hora_ = 25;
    std::cout << "Hora: " << r.hora() << "\n";
    return 0;
}
```

#### Salida esperada
```
Hora: 1
```

#### Solución
```cpp
#include <iostream>

class Reloj {
public:
    void avanzar(int horas) { hora_ = (hora_ + horas) % 24; }
    int hora() const { return hora_; }

private:
    int hora_ = 23;
};

int main()
{
    Reloj r;
    r.avanzar(2);
    std::cout << "Hora: " << r.hora() << "\n";
    return 0;
}
```

#### Al superarla
La una de la mañana, como corresponde. Tesla asiente: el reloj se cuida solo.

#### Imagen
- Un reloj de pared de bronce que marca la una, con la tapa cerrada con candado.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene una llave que no entra en el candado.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) sonríe.

### Micro-misión R02-N01-P4 · El inventario de piezas

```meta
lugar: El depósito de la Ciudadela
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R02-N01-M1
```

#### Escena
Lima tiene el inventario del depósito en papelitos sueltos. Quiere pasarlo a fichas: cada pieza con su nombre, cantidad y precio.
—Y decime cuál vale más y de cuáles quedan pocas.

#### Gheco sugiere
Un `struct Pieza` con nombre, cantidad y precio, y un `std::vector<Pieza>` para guardarlas todas.

Para leer hasta que se termine la entrada, el bucle lee directo en los campos:

```cpp
while (std::cin >> p.nombre >> p.cantidad >> p.precio)
```

Para el valor de cada pieza, una función que recibe `const Pieza&`: por **referencia** (no copia la ficha) y `const` (no la puede cambiar).

#### Desafío
Leé piezas hasta que se termine la entrada, cada una como `nombre cantidad
precio`, y guardalas en un `std::vector<Pieza>`. Mostrá cada pieza con su valor
(`cantidad * precio`, calculado por una función `valor(const Pieza&)`), el total,
la pieza más cara (por precio unitario) y las que tienen menos de 10 unidades.

**Para superarla:**
- Define `struct Pieza` con valores por defecto.
- Guarda las piezas en un vector y las recorre.
- `valor` recibe la pieza por `const&`.

#### Pasos
1. Arriba de `main`: `struct Pieza { std::string nombre; int cantidad = 0; double precio = 0.0; };`.
2. `double valor(const Pieza& p)` → `return p.cantidad * p.precio;`.
3. En `main`, borrá el comentario. `std::vector<Pieza> piezas;`, `Pieza p;` y `while (std::cin >> p.nombre >> p.cantidad >> p.precio) piezas.push_back(p);`.
4. Recorré con un índice: mostrá `nombre: cantidad x $precio = $valor`, sumá al total y guardá el índice de la más cara.
5. `"Total: $"`, `"La pieza más cara: "` y `"Con poco stock (menos de 10):"` con los que tienen `cantidad < 10`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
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
engranaje 12 350
resorte 40 25.5
valvula 6 1200
remache 200 3
manometro 2 8400
```

#### Salida esperada
```
engranaje: 12 x $350 = $4200
resorte: 40 x $25.5 = $1020
valvula: 6 x $1200 = $7200
remache: 200 x $3 = $600
manometro: 2 x $8400 = $16800
Total: $29820
La pieza más cara: manometro
Con poco stock (menos de 10): valvula manometro
```

#### Solución
```cpp
// Mision 1 - El inventario de piezas: un vector de structs.
#include <iostream>
#include <string>
#include <vector>

struct Pieza {
    std::string nombre;
    int cantidad = 0;
    double precio = 0.0;
};

double valor(const Pieza& p)
{
    return p.cantidad * p.precio;
}

int main()
{
    std::vector<Pieza> piezas;
    Pieza p;
    while (std::cin >> p.nombre >> p.cantidad >> p.precio) {
        piezas.push_back(p);
    }
    if (piezas.empty()) {
        std::cout << "Depósito vacío.\n";
        return 0;
    }
    double total = 0;
    std::size_t cara = 0;
    for (std::size_t i = 0; i < piezas.size(); i++) {
        std::cout << piezas[i].nombre << ": " << piezas[i].cantidad << " x $" << piezas[i].precio
                  << " = $" << valor(piezas[i]) << "\n";
        total += valor(piezas[i]);
        if (piezas[i].precio > piezas[cara].precio) {
            cara = i;
        }
    }
    std::cout << "Total: $" << total << "\n";
    std::cout << "La pieza más cara: " << piezas[cara].nombre << "\n";
    std::cout << "Con poco stock (menos de 10):";
    for (const Pieza& x : piezas) {
        if (x.cantidad < 10) {
            std::cout << " " << x.nombre;
        }
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
El inventario queda en fichas. Lima encarga de inmediato las piezas que se estaban acabando.

#### Imagen
- Un depósito con estantes de piezas de bronce y fichas colgadas de cada estante.
- Lima revisa una ficha con la lupa de relojero; Bron sube una caja al estante.

### Micro-misión R02-N01-P5 · El rectángulo del plano

```meta
lugar: La Sala de los Planos
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R02-N01-M2
```

#### Escena
En la Sala de los Planos, Tesla le pide a Bron el plano de un rectángulo: que sepa su área, su perímetro y si es cuadrado.
—Y que se pueda agrandar o achicar sin dibujarlo de nuevo.

#### Gheco sugiere
Los campos de un struct pueden tener un valor **por defecto**: `double ancho = 1.0;`. Si no se los das al crearlo, valen eso.

Los métodos que solo miran (área, perímetro, ¿es cuadrado?) llevan `const` al final. `escalar` sí cambia los datos (multiplica los dos lados), así que ese no lleva `const`.

#### Desafío
Escribí `struct Rectangulo` con `ancho` y `alto` (por defecto 1) y los métodos
`area()`, `perimetro()`, `es_cuadrado()` (todos `const`) y `escalar(factor)`.
Escribí `informe(const Rectangulo&)`. Probá con una puerta de 2 × 3.5 y una baldosa
por defecto; escalá la puerta ×2 y la baldosa ×0.5.

**Para superarla:**
- Los métodos que consultan son `const`.
- `informe` recibe `const Rectangulo&` (por eso necesita los `const`).

#### Pasos
1. `struct Rectangulo { double ancho = 1.0; double alto = 1.0; ... };`.
2. Métodos `const`: `area()` → `ancho * alto`, `perimetro()` → `2 * (ancho + alto)` y `es_cuadrado()` → `ancho == alto`.
3. `void escalar(double factor)` multiplica los dos.
4. `void informe(const Rectangulo& r)`: `r.ancho << " x " << r.alto << ": área " << r.area() << ", perímetro " << r.perimetro()` y `" (cuadrado)"` si lo es.
5. En `main`: `Rectangulo puerta{2.0, 3.5};` y `Rectangulo baldosa;`. Informá los dos, escalá la puerta por 2 y la baldosa por 0.5, e informá otra vez.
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
2 x 3.5: área 7, perímetro 11
1 x 1: área 1, perímetro 4 (cuadrado)
4 x 7: área 28, perímetro 22
0.5 x 0.5: área 0.25, perímetro 2 (cuadrado)
```

#### Solución
```cpp
// Mision 2 - El rectangulo del plano: metodos dentro de un struct.
#include <iostream>

struct Rectangulo {
    double ancho = 1.0;
    double alto = 1.0;

    double area() const
    {
        return ancho * alto;
    }

    double perimetro() const
    {
        return 2 * (ancho + alto);
    }

    bool es_cuadrado() const
    {
        return ancho == alto;
    }

    void escalar(double factor)
    {
        ancho *= factor;
        alto *= factor;
    }
};

void informe(const Rectangulo& r)
{
    std::cout << r.ancho << " x " << r.alto << ": área " << r.area() << ", perímetro " << r.perimetro()
              << (r.es_cuadrado() ? " (cuadrado)" : "") << "\n";
}

int main()
{
    Rectangulo puerta{2.0, 3.5};
    Rectangulo baldosa;
    informe(puerta);
    informe(baldosa);
    puerta.escalar(2);
    informe(puerta);
    baldosa.escalar(0.5);
    informe(baldosa);
    return 0;
}
```

#### Al superarla
La puerta escalada queda del doble y la baldosa, de la mitad. Tesla cuelga el plano entre los mil de la sala.

#### Imagen
- Una sala con miles de planos colgados del techo, y uno nuevo con un rectángulo en dos tamaños.
- Tesla (pelo negro azulado en punta, visor cian, traje azul con líneas de luz) cuelga el plano; Bron lo mira desde abajo.

### Micro-misión R02-N01-P6 · El contador de la puerta

```meta
lugar: La ventanilla de pedidos
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R02-N01-M3
```

#### Escena
Lyn quiere saber cuánta gente hay en la Ciudadela y cuántos entraron en el día, pero el contador de la puerta lo toca cualquiera.
—Que nadie pueda cambiar el número a mano.

#### Gheco sugiere
Los dos datos van en `private:`: desde afuera nadie puede tocarlos. Solo se cambian con los métodos públicos `entrar()` y `salir()`, que cuidan la regla: `salir()` no hace nada si no hay nadie adentro (así el número nunca queda negativo).

Para leerlos desde afuera, métodos `const` que los devuelven. Por costumbre, los datos privados terminan con `_`: `dentro_`.

#### Desafío
Escribí `class Contador` con dos datos **privados**: cuántas personas hay adentro y
cuántas entraron en total. Métodos: `entrar()`, `salir()` (si no hay nadie, no hace
nada), `dentro()` y `total()`. La entrada es una secuencia de `e` (entra) y `s`
(sale); al final mostrá los dos números.

**Para superarla:**
- Los datos son `private` y terminan en `_`.
- `salir` nunca deja el contador en negativo.
- Los getters son `const`.

#### Pasos
1. `class Contador` con `private: int dentro_ = 0; int total_ = 0;`.
2. `public:` → `entrar()` suma a los dos. `salir()` resta a `dentro_` solo si es mayor que 0.
3. Getters `const`: `int dentro() const` e `int total() const`.
4. En `main`: `Contador puerta;` y `while (std::cin >> c)`: con `'e'`, `entrar()`; con `'s'`, `salir()`.
5. Mostrá `"Adentro: "` y `"Entraron en total: "`.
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
e e s e s s s e e
```

#### Salida esperada
```
Adentro: 2
Entraron en total: 5
```

#### Solución
```cpp
// Mision 3 - El contador de visitantes: una clase con datos privados.
#include <iostream>

class Contador {
public:
    void entrar()
    {
        dentro_++;
        total_++;
    }

    void salir()
    {
        if (dentro_ > 0) {
            dentro_--;
        }
    }

    int dentro() const
    {
        return dentro_;
    }

    int total() const
    {
        return total_;
    }

private:
    int dentro_ = 0;
    int total_ = 0;
};

int main()
{
    Contador puerta;
    char c = ' ';
    while (std::cin >> c) {
        if (c == 'e') {
            puerta.entrar();
        } else if (c == 's') {
            puerta.salir();
        }
    }
    std::cout << "Adentro: " << puerta.dentro() << "\n";
    std::cout << "Entraron en total: " << puerta.total() << "\n";
    return 0;
}
```

#### Al superarla
El contador de la puerta marca justo. Lyn intenta cambiarle el número con un destornillador y no puede.

#### Imagen
- Un contador mecánico de bronce con dos ruedas de números en la puerta de la Ciudadela.
- Lyn lo mira con un destornillador en la mano; Bron le hace que no con el dedo.

### Encargo R02-N01-E1 · Las notas de la escuela

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Cada línea de la entrada trae un alumno: `nombre cantidad nota1 nota2 …`. Escribí
`struct Alumno` con el nombre, un `std::vector<int>` de notas y un método
`promedio() const` (0 si no tiene notas). Mostrá cada alumno con su promedio y si
está aprobado (6 o más) o a recuperar, y quién tiene el mejor promedio.

#### Criterio de aprobación

- El struct tiene un vector adentro y un método `const`.
- Lee una cantidad variable de notas por alumno.

#### Entrada de ejemplo

```
Ana 3 8 9 7
Bruno 2 4 6
Celi 4 10 9 8 10
Dami 1 5
```

#### Salida esperada

```
Ana: 8 aprobado
Bruno: 5 a recuperar
Celi: 9.25 aprobado
Dami: 5 a recuperar
Mejor promedio: Celi
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Las notas de la escuela: struct con un vector adentro.
#include <iostream>
#include <string>
#include <vector>

struct Alumno {
    std::string nombre;
    std::vector<int> notas;

    double promedio() const
    {
        if (notas.empty()) {
            return 0;
        }
        int suma = 0;
        for (int n : notas) {
            suma += n;
        }
        return static_cast<double>(suma) / notas.size();
    }
};

int main()
{
    std::vector<Alumno> curso;
    std::string nombre;
    int cantidad = 0;
    while (std::cin >> nombre >> cantidad) {
        Alumno a;
        a.nombre = nombre;
        for (int i = 0; i < cantidad; i++) {
            int nota = 0;
            std::cin >> nota;
            a.notas.push_back(nota);
        }
        curso.push_back(a);
    }
    std::size_t mejor = 0;
    for (std::size_t i = 0; i < curso.size(); i++) {
        std::cout << curso[i].nombre << ": " << curso[i].promedio()
                  << (curso[i].promedio() >= 6 ? " aprobado" : " a recuperar") << "\n";
        if (curso[i].promedio() > curso[mejor].promedio()) {
            mejor = i;
        }
    }
    if (!curso.empty()) {
        std::cout << "Mejor promedio: " << curso[mejor].nombre << "\n";
    }
    return 0;
}
```

#### Pruebas

##### Alumno sin notas
```entrada
Eva 0
Fede 2 6 6
```
```salida
Eva: 0 a recuperar
Fede: 6 aprobado
Mejor promedio: Fede
```

##### Uno solo
```entrada
Gabi 3 10 10 9
```
```salida
Gabi: 9.66667 aprobado
Mejor promedio: Gabi
```

### Prueba del sello

#### ¿Qué diferencia hay entre `struct` y `class` en C++?

Solo el acceso por defecto: público en `struct`, privado en `class`. Por costumbre, `struct` para datos simples y `class` cuando hay reglas.

#### ¿Qué es un método? ¿Cómo se llama?

Una función que pertenece a la clase; se llama sobre un objeto con el punto: `torre.pisos()`.

#### ¿Qué significa el `const` en `int pisos() const`?

Que el método no modifica el objeto. Permite llamarlo sobre objetos `const`.

#### Si `Torre a, b;` y hacés `a.construir_pisos(3)`, ¿cambia `b`?

No: cada objeto tiene sus propios datos.

#### ¿Para qué sirve hacer `private` un dato?

Para que solo lo modifiquen los métodos de la clase, que respetan las reglas.

### Soluciones (docente)

Material original: `03-C++/05-StructVsClass`, rehecho desde cero: primero `struct` como agrupador de datos, después métodos y recién ahí `class`.

## R02-N02 · Constructores y destructores

```meta
tipo: tema
padre: R02-N01
precio: 10
criatura: troll
temas: poo.constructores
```

### Crónica

En la línea de ensamblaje, cada autómata sale de la máquina ya armado, con la batería cargada y el nombre grabado. Nunca sale uno a medias. Y al final del turno, cada uno se apaga solo, en orden.

Menos uno: el que Bron armó con `new`, «para que dure más». A la noche sigue dando vueltas por el taller, porque nadie le hizo `delete`. Oto lo encuentra a la mañana y lo usa de batidora. Funciona bastante bien.

—Cada plano trae un **ritual de nacimiento**, el constructor, y uno de **despedida**, el destructor —dice {mentor}—. Lo que vive en su bloque se despide solo. Lo que creás con `new`, lo despedís vos. Si no, queda dando vueltas para siempre.

### Objetivos

Escribir **constructores** que dejan cada objeto en un estado válido desde que
nace, con lista de inicialización, sobrecarga y delegación; entender `explicit`;
escribir **destructores** y predecir cuándo corren; crear y borrar objetos con
`new` y `delete`; usar el puntero `this`; y conocer los miembros `static`,
compartidos por todos los objetos de una clase.

### Antes de empezar

- Clases, datos privados y métodos (Structs y clases).

### Explicación

#### El constructor
Es un método especial que **se llama igual que la clase**, no devuelve nada (ni
`void`) y corre **automáticamente** al crear el objeto:
```cpp
class Automata {
public:
    Automata(const std::string& nombre, int energia)
        : nombre_(nombre), energia_(energia), energia_max_(energia)   // lista de inicialización
    {
        // cuerpo: lo que haga falta después de inicializar
    }
private:
    std::string nombre_;
    int energia_;
    int energia_max_;
};

Automata guardian("Guardián", 80);    // corre el constructor
Automata otro{"Otro", 50};            // lo mismo, con llaves
```
Si una clase tiene constructor con parámetros, **no se puede** crear un objeto sin
pasarlos: el compilador te obliga a darle lo que necesita para nacer bien.

#### La lista de inicialización
Lo que va después de los `:` inicializa cada miembro **antes** de entrar al cuerpo.
Es la forma correcta:
- inicializa directamente (asignar en el cuerpo sería "crear vacío y después
  cambiar");
- es **obligatoria** para miembros `const` y referencias;
- los miembros se inicializan en el **orden en que están declarados** en la clase,
  no en el de la lista. Escribilos en el mismo orden (`-Wall` avisa si no).

#### Valores por defecto en los miembros
```cpp
class Contador {
    int dentro_ = 0;     // si el constructor no dice otra cosa, vale 0
};
```

#### Varios constructores
Como cualquier función, el constructor se puede **sobrecargar**. Y uno puede
**delegar** en otro para no repetir código:
```cpp
Color() : Color(128, 128, 128) {}             // sin parámetros: gris medio
explicit Color(int gris) : Color(gris, gris, gris) {}
Color(int r, int g, int b) : r_(r), g_(g), b_(b) {}
```
El constructor **sin parámetros** (el "por defecto") es el que corre en
`Color c;`. Si no escribís ninguno, C++ genera uno que no hace nada especial; si
escribís otro, deja de generarlo (y podés pedirlo con `Color() = default;`).

#### `explicit`
Un constructor de **un** parámetro sirve, sin querer, para convertir: con
`Color(int gris)`, la línea `Color c = 40;` compila y crea un gris. Casi nunca se
quiere eso. `explicit` lo prohíbe y obliga a escribir `Color c(40);`. Regla:
**los constructores de un parámetro llevan `explicit`**.

#### El destructor
Se llama `~` + el nombre de la clase, no recibe nada y corre **solo** cuando el
objeto deja de existir:
```cpp
~Automata() { std::cout << "se apaga " << nombre_ << "\n"; }
```
¿Cuándo deja de existir un objeto? Cuando termina **el bloque `{ }` donde se
declaró**: al final de la función, del `if`, de cada vuelta de un bucle. Y los
objetos de un mismo bloque se destruyen **al revés** de como se crearon (el último
en nacer es el primero en irse).

Casi nunca vas a escribir un destructor para imprimir: su uso real es **liberar
recursos** (cerrar un archivo, devolver memoria, soltar una conexión). Esa idea,
"lo que se adquiere en el constructor se libera en el destructor", se llama
**RAII** y la vas a ver a fondo en la rama 3.

#### `new` y `delete`: objetos que viven hasta que los borrás
Hasta ahora cada objeto vive en su bloque (en la **pila**). Con `new` se crea un objeto en el **montón** (*heap*): no muere al terminar el bloque, sino cuando alguien hace `delete`:
```cpp
Automata* a = new Automata("Cucu", 3);   // corre el constructor; a apunta al objeto
a->trabajar();                           // con un puntero se usa -> en vez de .
delete a;                                // corre el destructor y devuelve la memoria
a = nullptr;                             // que no quede apuntando a algo que ya no existe

int* numeros = new int[10];              // un arreglo en el montón
delete[] numeros;                        // los arreglos, con delete[]
```
Es lo que en C eran `malloc` y `free`, con una diferencia importante: `new` **llama al constructor** y `delete` **al destructor**.

Las trampas son las mismas de C:
- Olvidar el `delete`: la memoria queda ocupada hasta que termina el programa (una **fuga**).
- Hacer `delete` dos veces, o usar el objeto después del `delete`: comportamiento indefinido.
- Mezclar: `new[]` va con `delete[]`, y `new` con `delete`.

Por eso el C++ de hoy casi no escribe `delete` a mano: en la rama 3 vas a ver los **punteros inteligentes** (`std::unique_ptr`), que hacen el `delete` solos en su destructor. Pero tenés que saber qué hacen por dentro, y en los parciales y el código viejo vas a ver mucho `new` y `delete`.

#### El puntero `this`
Adentro de un método, `this` es un **puntero al objeto sobre el que se llamó**: en `a.trabajar()`, `this` apunta a `a`. Casi nunca hace falta escribirlo (`nombre_` ya es `this->nombre_`), salvo:
- cuando un parámetro se llama igual que un dato: `this->vida = vida;`;
- para devolver el objeto mismo y encadenar: `return *this;` (lo vas a ver en los operadores).

#### Miembros `static`: uno para todos
Un dato `static` no pertenece a cada objeto sino **a la clase**: hay uno solo,
compartido. Sirve, por ejemplo, para numerar objetos:
```cpp
class Turno {
    inline static int siguiente_ = 1;   // uno solo para todos los turnos
    int numero_;
public:
    Turno() : numero_(siguiente_++) {}
    static int entregados() { return siguiente_ - 1; }   // se llama Turno::entregados()
};
```
Un método `static` no trabaja sobre un objeto (no tiene `this`) y solo ve los
datos `static`.

> **Si venís de C.** En C, uno creaba el struct y después llamaba a
> `automata_init(&a, ...)` si se acordaba, y a `automata_liberar(&a)` al final.
> En C++ las dos cosas pasan solas.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Constructores y destructores: nacer en un estado valido y limpiar al morir.
 */
#include <iostream>
#include <string>

class Automata {
public:
    // Constructor con LISTA DE INICIALIZACION: los miembros se inicializan antes del cuerpo.
    Automata(const std::string& nombre, int energia)
        : nombre_(nombre), energia_(energia), energia_max_(energia)
    {
        std::cout << "  [se enciende " << nombre_ << " con " << energia_ << " de energía]\n";
    }

    // Otro constructor (sobrecarga): solo el nombre, energia 100.
    explicit Automata(const std::string& nombre)
        : Automata(nombre, 100)          // delega en el otro constructor
    {
    }

    // Destructor: corre solo cuando el objeto deja de existir.
    ~Automata()
    {
        std::cout << "  [se apaga " << nombre_ << "]\n";
    }

    void trabajar(int costo)
    {
        energia_ -= costo;
        if (energia_ < 0) {
            energia_ = 0;
        }
    }

    void estado() const
    {
        std::cout << "  " << nombre_ << ": " << energia_ << "/" << energia_max_ << "\n";
    }

private:
    std::string nombre_;
    int energia_;
    int energia_max_;
};

int main()
{
    std::cout << "Entrando a main\n";
    Automata guardian("Guardián", 80);      // aca corre el constructor
    guardian.trabajar(30);
    guardian.estado();

    {
        std::cout << "Entrando al taller\n";
        Automata ayudante("Ayudante");      // el constructor de un argumento
        Automata limpiador("Limpiador", 20);
        ayudante.estado();
        std::cout << "Saliendo del taller\n";
    }   // aca se destruyen limpiador y ayudante: al reves de como nacieron

    std::cout << "De vuelta en main\n";
    return 0;
}   // aca se destruye guardian
```

### Salida esperada

```
Entrando a main
  [se enciende Guardián con 80 de energía]
  Guardián: 50/80
Entrando al taller
  [se enciende Ayudante con 100 de energía]
  [se enciende Limpiador con 20 de energía]
  Ayudante: 100/100
Saliendo del taller
  [se apaga Limpiador]
  [se apaga Ayudante]
De vuelta en main
  [se apaga Guardián]
```

### ¿Para qué sirve?

Los constructores garantizan que no exista un `Pedido` sin cliente ni una `Fecha` con el mes 13: si el objeto existe, es válido. Los destructores están detrás de todo lo que se "cierra solo" en C++: archivos que se cierran al terminar la función, conexiones a bases de datos que se liberan, candados de concurrencia que se sueltan. Los contadores `static` numeran facturas, turnos o identificadores únicos.

### Errores habituales

**Esqueleto: crear un objeto sin darle lo que necesita.**
```
main.cpp:3:16: error: no matching function for call to ‘Automata::Automata()’
main.cpp:2:19: note: candidate: ‘Automata::Automata(const std::string&, int)’
main.cpp:2:19: note:   candidate expects 2 arguments, 0 provided
```

**Ogro: el orden de la lista de inicialización.** Si `vida_` se declaró antes que
`vida_max_`, esto usa `vida_max_` **antes** de inicializarlo:
```cpp
P(int v) : vida_max_(v), vida_(vida_max_) {}
```
```
main.cpp:2:79: warning: ‘P::vida_max_’ will be initialized after [-Wreorder]
main.cpp:2:68: warning:   ‘int P::vida_’ [-Wreorder]
```

**Goblin: conversión implícita por falta de `explicit`.** Sin `explicit`,
`mostrar(40)` puede construir un `Color` sin que lo notes. Con `explicit`:
```
main.cpp:4:49: error: conversion from ‘int’ to non-scalar type ‘Color’ requested
```

**Ogro: "la función más molesta".** `Automata a();` **no** crea un objeto: declara
una función que devuelve un `Automata`. Para el constructor sin parámetros:
`Automata a;` o `Automata a{};`.

**Troll: guardar una referencia a algo que se destruye.** Un objeto que guarda
`const std::string&` a un texto temporal se queda con una referencia colgante
cuando el temporal muere. Guardá una copia (`std::string`).

### Micro-misión R02-N02-P1 · Nacer completo

```meta
lugar: La línea de ensamblaje de autómatas
personajes: Bron, Tesla
carta: Constructor | Automata(std::string n, int b) : nombre_(n), bateria_(b) {} · la lista de inicialización llena cada dato al nacer
recompensa: xp 10, oro 10
```

#### Escena
En la línea de ensamblaje cada autómata sale con su nombre y la batería cargada. El que armó Bron sale sin nombre y con la batería en cero: el constructor recibe los datos y no los guarda.

#### Gheco sugiere
Un **constructor** es un método especial que corre solo cuando se crea un objeto. Se llama igual que la clase y no devuelve nada. Sirve para que el objeto nazca con sus datos listos:

```cpp
class Perro {
public:
    Perro(std::string n, int e) : nombre_(n), edad_(e) {}
private:
    std::string nombre_;
    int edad_ = 0;
};

Perro p("Toby", 4);
```

Lo que va después de los dos puntos es la **lista de inicialización**: cada dato con su valor inicial, entre paréntesis.

#### Desafío
Hacé que el constructor guarde lo que recibe.

#### Pasos
1. El constructor no guarda nada.
2. Agregá la lista de inicialización: `Automata(std::string n, int b) : nombre_(n), bateria_(b) {}`.
3. Tocá **Ejecutar**. Tiene que salir `[Cucu] bateria 80%`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

class Automata {
public:
    Automata(std::string n, int b) {}
    void mostrar() const { std::cout << "[" << nombre_ << "] bateria " << bateria_ << "%\n"; }

private:
    std::string nombre_;
    int bateria_ = 0;
};

int main()
{
    Automata a("Cucu", 80);
    a.mostrar();
    return 0;
}
```

#### Salida esperada
```
[Cucu] bateria 80%
```

#### Solución
```cpp
#include <iostream>
#include <string>

class Automata {
public:
    Automata(std::string n, int b) : nombre_(n), bateria_(b) {}
    void mostrar() const { std::cout << "[" << nombre_ << "] bateria " << bateria_ << "%\n"; }

private:
    std::string nombre_;
    int bateria_ = 0;
};

int main()
{
    Automata a("Cucu", 80);
    a.mostrar();
    return 0;
}
```

#### Al superarla
Cucú sale de la máquina con su nombre grabado y la batería al 80. Saluda con la cabeza.

#### Imagen
- Una línea de ensamblaje de la que sale un autómata pequeño de bronce con un nombre grabado en el pecho.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) ajusta el último tornillo.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) mira el medidor de batería.

### Micro-misión R02-N02-P2 · El orden de la despedida

```meta
lugar: La línea de ensamblaje de autómatas
personajes: Bron, Lima
carta: Destructor | ~Automata() corre solo cuando el objeto deja de existir · en un bloque, se destruyen AL REVÉS de como nacieron
recompensa: xp 10, oro 10
```

#### Escena
Al final del turno, los autómatas se apagan solos. Lima quiere ver en qué orden, pero el destructor que escribió Bron no dice nada.

#### Gheco sugiere
Así como el constructor corre al nacer, el **destructor** corre cuando el objeto deja de existir (por ejemplo, cuando termina el bloque `{ }` donde se creó). Se llama como la clase con `~` adelante y no recibe nada:

```cpp
~Perro() { std::cout << "chau " << nombre_ << "\n"; }
```

Sirve para ordenar antes de irse: cerrar archivos, devolver memoria…

`explicit` delante del constructor evita que C++ convierta un texto en un `Automata` sin que lo pidas: hay que escribir `Automata("…")` a propósito.

#### Desafío
Completá el destructor.

#### Pasos
1. El destructor está vacío.
2. Adentro: `std::cout << "se apaga " << nombre_ << "\n";`.
3. Tocá **Ejecutar**. Se apagan al revés: Rueca, Pinza y Cucu.

#### Código inicial
```cpp
#include <iostream>
#include <string>

class Automata {
public:
    explicit Automata(std::string n) : nombre_(n) { std::cout << "nace " << nombre_ << "\n"; }
    ~Automata() {}

private:
    std::string nombre_;
};

int main()
{
    Automata a("Cucu");
    Automata b("Pinza");
    Automata c("Rueca");
    std::cout << "fin del turno\n";
    return 0;
}
```

#### Salida esperada
```
nace Cucu
nace Pinza
nace Rueca
fin del turno
se apaga Rueca
se apaga Pinza
se apaga Cucu
```

#### Solución
```cpp
#include <iostream>
#include <string>

class Automata {
public:
    explicit Automata(std::string n) : nombre_(n) { std::cout << "nace " << nombre_ << "\n"; }
    ~Automata() { std::cout << "se apaga " << nombre_ << "\n"; }

private:
    std::string nombre_;
};

int main()
{
    Automata a("Cucu");
    Automata b("Pinza");
    Automata c("Rueca");
    std::cout << "fin del turno\n";
    return 0;
}
```

#### Al superarla
Rueca, Pinza, Cucú: el último en nacer es el primero en irse. Lima lo anota como un reloj que va para atrás.

#### Imagen
- Tres autómatas pequeños apagándose uno tras otro, de derecha a izquierda.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) anota el orden.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) apaga la luz del taller.

### Micro-misión R02-N02-P3 · La batidora de Oto

```meta
lugar: El comedor de los artífices
personajes: Bron, Oto
carta: new y delete | Automata* a = new Automata(...) vive hasta el delete · a->metodo() · sin delete, el destructor nunca corre
recompensa: xp 15, oro 15
```

#### Escena
Bron armó un autómata con `new`, «para que dure más». A la noche sigue dando vueltas por el taller, porque nadie le hizo `delete`. Oto lo usa de batidora. Funciona bastante bien, pero hay que apagarlo alguna vez.

#### Gheco sugiere
Un objeto también se puede crear con `new`: vive hasta que alguien lo borra a mano, aunque termine el bloque. `new` devuelve un **puntero** (la dirección del objeto), y los métodos se llaman con flecha `->`:

```cpp
Perro* p = new Perro("Toby", 4);
p->ladrar();
delete p;   // ahora sí se va, y corre el destructor
```

Cada `new` necesita su `delete`. Si te lo olvidás, el objeto queda ocupando memoria para siempre (una **fuga**).

#### Desafío
Apagá el autómata al final del turno.

#### Pasos
1. El autómata se creó con `new` y nadie lo borra.
2. Antes del `return 0;`, agregá `delete a;`.
3. Tocá **Ejecutar**. Tiene que salir `se apaga Batidora`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

class Automata {
public:
    explicit Automata(std::string n) : nombre_(n) { std::cout << "nace " << nombre_ << "\n"; }
    ~Automata() { std::cout << "se apaga " << nombre_ << "\n"; }
    void trabajar() const { std::cout << nombre_ << " bate el guiso\n"; }

private:
    std::string nombre_;
};

int main()
{
    Automata* a = new Automata("Batidora");
    a->trabajar();
    std::cout << "fin del turno\n";
    return 0;
}
```

#### Salida esperada
```
nace Batidora
Batidora bate el guiso
fin del turno
se apaga Batidora
```

#### Solución
```cpp
#include <iostream>
#include <string>

class Automata {
public:
    explicit Automata(std::string n) : nombre_(n) { std::cout << "nace " << nombre_ << "\n"; }
    ~Automata() { std::cout << "se apaga " << nombre_ << "\n"; }
    void trabajar() const { std::cout << nombre_ << " bate el guiso\n"; }

private:
    std::string nombre_;
};

int main()
{
    Automata* a = new Automata("Batidora");
    a->trabajar();
    std::cout << "fin del turno\n";
    delete a;
    return 0;
}
```

#### Al superarla
La batidora se apaga a la hora justa. Oto le pide a Bron que mañana la vuelva a prender.

#### Imagen
- Un autómata pequeño con brazos de batidora dentro de una olla enorme.
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto con un engranaje bordado, delantal con manchas violetas, cucharón de bronce) sostiene la olla.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) aprieta el botón de apagado.

### Micro-misión R02-N02-P4 · El reloj de la torre

```meta
lugar: La torre del reloj
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R02-N02-M1
```

#### Escena
El reloj de la torre tiene que aceptar cualquier hora, incluso cosas raras como «23 y 150 minutos», y quedar siempre bien.
—Que nazca ordenado. Siempre.

#### Gheco sugiere
El reloj guarda un solo número: los minutos desde la medianoche (de 0 a 1439). El constructor recibe horas y minutos y los pasa a ese número.

Para que siempre quede en el rango, aunque avance de más o retroceda, se usa `((x % 1440) + 1440) % 1440`. El `+ 1440` arregla los negativos, porque en C++ `-30 % 1440` da `-30`.

Para mostrar `07:05` y no `7:5`: `std::setw(2) << std::setfill('0')` rellena con ceros a la izquierda.

#### Desafío
Escribí `class Reloj` que guarda solo los **minutos desde la medianoche** (0 a
1439). El constructor recibe horas y minutos cualesquiera (incluso `23, 150` o
`0, -15`) y los normaliza. `avanzar(minutos)` acepta negativos. `mostrar()`
imprime `HH:MM` con ceros adelante.

Pista: `((x % 1440) + 1440) % 1440` deja cualquier entero entre 0 y 1439.

**Para superarla:**
- El constructor deja el reloj siempre en un estado válido.
- Guarda un solo dato privado.
- Maneja minutos negativos.

#### Pasos
1. `class Reloj` con un solo dato privado: `int minutos_totales_;`.
2. Constructor `Reloj(int horas, int minutos) : minutos_totales_(0) { avanzar(horas * 60 + minutos); }`.
3. `avanzar(int minutos)` → `minutos_totales_ = ((minutos_totales_ + minutos) % 1440 + 1440) % 1440;`.
4. `mostrar() const`: `h = minutos_totales_ / 60`, `m = minutos_totales_ % 60` y un `"0"` adelante si son menores a 10.
5. En `main`, los relojes de la solución: `a(9, 45)` y +30, `b(23, 150)`, `c(0, -15)` y `c.avanzar(-1440 * 3)`.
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
09:45
10:15
01:30
23:45
23:45
```

#### Solución
```cpp
// Mision 1 - El reloj de la torre: un constructor que normaliza.
#include <iostream>

class Reloj {
public:
    Reloj(int horas, int minutos)
        : minutos_totales_(0)
    {
        avanzar(horas * 60 + minutos);
    }

    void avanzar(int minutos)
    {
        minutos_totales_ = ((minutos_totales_ + minutos) % 1440 + 1440) % 1440;
    }

    void mostrar() const
    {
        int h = minutos_totales_ / 60;
        int m = minutos_totales_ % 60;
        std::cout << (h < 10 ? "0" : "") << h << ":" << (m < 10 ? "0" : "") << m << "\n";
    }

private:
    int minutos_totales_;
};

int main()
{
    Reloj a(9, 45);
    a.mostrar();
    a.avanzar(30);
    a.mostrar();
    Reloj b(23, 150);          // 23 h + 150 min = 01:30 del dia siguiente
    b.mostrar();
    Reloj c(0, -15);           // 15 minutos antes de la medianoche
    c.mostrar();
    c.avanzar(-1440 * 3);      // tres dias para atras: la misma hora
    c.mostrar();
    return 0;
}
```

#### Al superarla
El reloj marca bien hasta con minutos negativos. Tesla le da cuerda y suena la campana.

#### Imagen
- La esfera de un reloj de torre con números de bronce y agujas brillantes.
- Tesla ajusta la aguja de los minutos; Bron sostiene la escalera.

### Micro-misión R02-N02-P5 · Los colores del vitral

```meta
lugar: El taller de los vitrales
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R02-N02-M2
```

#### Escena
Lima prepara vidrios para un vitral y necesita colores que se puedan crear de varias formas y mezclar.
—Que ningún canal se pase de 255. Ni baje de cero.

#### Gheco sugiere
Una clase puede tener **varios constructores** (sobrecarga). Para no repetir código, los más simples **delegan** en el completo:

```cpp
Color() : Color(128, 128, 128) {}
```

Ese constructor sin datos le pide al de tres que haga el trabajo, con gris medio.

El de tres valores recorta cada canal entre 0 y 255 con `std::clamp(valor, 0, 255)`. `mezclar` promedia canal por canal.

#### Desafío
Escribí `class Color` con tres constructores: sin parámetros (gris 128), con un
nivel de gris (`explicit`) y con `r, g, b`. Los dos primeros **delegan** en el
tercero, que recorta cada valor a 0..255 con `std::clamp`. Agregá `mostrar()` y
`mezclar(const Color&)`, que devuelve un color nuevo con el promedio de cada canal.

**Para superarla:**
- Hay tres constructores y dos delegan en el tercero.
- El de un parámetro es `explicit`.
- Los valores fuera de rango se recortan en la lista de inicialización.

#### Pasos
1. `class Color` con `int r_, g_, b_;` privados.
2. El de tres: `Color(int r, int g, int b) : r_(std::clamp(r, 0, 255)), g_(std::clamp(g, 0, 255)), b_(std::clamp(b, 0, 255)) {}`.
3. Los otros dos delegan: `Color() : Color(128, 128, 128) {}` y `explicit Color(int gris) : Color(gris, gris, gris) {}`.
4. `mostrar() const` → `"rgb(" << r_ << ", " << g_ << ", " << b_ << ")\n"`. `mezclar(const Color& otro) const` → `Color((r_ + otro.r_) / 2, ...)`.
5. En `main`: `gris`, `oscuro(40)`, `cobre(184, 115, 51)` y `fuera(300, -20, 90)`. Mostralos y `cobre.mezclar(oscuro).mostrar();`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
rgb(128, 128, 128)
rgb(40, 40, 40)
rgb(184, 115, 51)
rgb(255, 0, 90)
rgb(112, 77, 45)
```

#### Solución
```cpp
// Mision 2 - Los colores del vitral: varios constructores.
#include <algorithm>
#include <iostream>

class Color {
public:
    Color() : Color(128, 128, 128) {}                    // gris medio
    explicit Color(int gris) : Color(gris, gris, gris) {}
    Color(int r, int g, int b)
        : r_(std::clamp(r, 0, 255)), g_(std::clamp(g, 0, 255)), b_(std::clamp(b, 0, 255))
    {
    }

    void mostrar() const
    {
        std::cout << "rgb(" << r_ << ", " << g_ << ", " << b_ << ")\n";
    }

    Color mezclar(const Color& otro) const
    {
        return Color((r_ + otro.r_) / 2, (g_ + otro.g_) / 2, (b_ + otro.b_) / 2);
    }

private:
    int r_;
    int g_;
    int b_;
};

int main()
{
    Color gris;
    Color oscuro(40);
    Color cobre(184, 115, 51);
    Color fuera(300, -20, 90);
    gris.mostrar();
    oscuro.mostrar();
    cobre.mostrar();
    fuera.mostrar();
    cobre.mezclar(oscuro).mostrar();
    return 0;
}
```

#### Al superarla
La mezcla de dos colores sale exacta. Lima corta el vidrio y lo levanta contra la luz.

#### Imagen
- Un taller con vidrios de colores apilados y un vitral a medio armar contra una ventana.
- Lima levanta un vidrio contra la luz; Bron sostiene un frasco de pintura.

### Micro-misión R02-N02-P6 · La guardia de la torre

```meta
lugar: La muralla de la Ciudadela
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R02-N02-M3
```

#### Escena
Los guardias de la muralla entran y salen de turno en un orden muy preciso. Lyn apuesta a que Bron no adivina el orden.
—Escribilo antes de verlo. Después comparás.

#### Gheco sugiere
El constructor corre cuando el objeto se crea, y el destructor cuando sale de su bloque `{ }`.

Si en un mismo bloque se crean varios, al terminar el bloque se van en orden **inverso** al que entraron: el último que entró es el primero que sale, como una pila de platos.

#### Desafío
Escribí `class Guardia` cuyo constructor muestra `entra <nombre>` y cuyo destructor
muestra `sale <nombre>`. Armá este `main` (y la función `ronda`), **predecí en un
papel** qué va a mostrar y después comprobalo:
```cpp
void ronda() { Guardia g("Ronda"); std::cout << "(ronda por las murallas)\n"; }

int main()
{
    Guardia a("Capitana");
    {
        Guardia b("Vigía");
        Guardia c("Aprendiz");
        ronda();
    }
    for (int i = 1; i <= 2; i++) {
        Guardia t("Turno " + std::to_string(i));
    }
    std::cout << "fin de main\n";
}
```

**Para superarla:**
- El constructor es `explicit` y usa lista de inicialización.

#### Pasos
1. `class Guardia` con `explicit Guardia(const std::string& nombre) : nombre_(nombre)` que muestra `"entra "` y el nombre.
2. El destructor `~Guardia()` muestra `"sale "` y el nombre.
3. Copiá la función `ronda` y el `main` de la consigna.
4. Antes de ejecutar, anotá en un papel el orden que creés.
5. Tocá **Ejecutar** y compará con tu papel.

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

#### Salida esperada
```
entra Capitana
entra Vigía
entra Aprendiz
entra Ronda
(ronda por las murallas)
sale Ronda
sale Aprendiz
sale Vigía
entra Turno 1
sale Turno 1
entra Turno 2
sale Turno 2
fin de main
sale Capitana
```

#### Solución
```cpp
// Mision 3 - La guardia de la torre: el orden de constructores y destructores.
#include <iostream>
#include <string>

class Guardia {
public:
    explicit Guardia(const std::string& nombre) : nombre_(nombre)
    {
        std::cout << "entra " << nombre_ << "\n";
    }

    ~Guardia()
    {
        std::cout << "sale " << nombre_ << "\n";
    }

private:
    std::string nombre_;
};

void ronda()
{
    Guardia g("Ronda");
    std::cout << "(ronda por las murallas)\n";
}

int main()
{
    Guardia a("Capitana");
    {
        Guardia b("Vigía");
        Guardia c("Aprendiz");
        ronda();
    }
    for (int i = 1; i <= 2; i++) {
        Guardia t("Turno " + std::to_string(i));
    }
    std::cout << "fin de main\n";
    return 0;
}
```

#### Al superarla
Bron acierta el orden casi entero. Lyn le paga la apuesta en caramelos.

#### Imagen
- Una muralla alta con guardias mecánicos en fila, unos entrando y otros saliendo por una puerta.
- Lyn mira el orden con un cronómetro; Bron escribe en un papel.

### Encargo R02-N02-E1 · El turnero de la carnicería

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Escribí `class Turno` que se numera sola: el primer turno creado es el 1, el
segundo el 2… usando un contador `static`. Cada línea de la entrada es el nombre de
un cliente: creá su turno y anuncialo. Al final, mostrá cuántos turnos se
entregaron con un método `static`.

#### Criterio de aprobación

- El número sale de un miembro `inline static`.
- `entregados()` es un método `static` que se llama con `Turno::`.

#### Entrada de ejemplo

```
Ana
Bruno
Celi
Dami
```

#### Salida esperada

```
Turno 1: Ana
Turno 2: Bruno
Turno 3: Celi
Turno 4: Dami
Turnos entregados: 4
```

#### Solución de referencia

```cpp
// Encargo del Gremio - El turnero de la carniceria: un contador compartido (static).
#include <iostream>
#include <string>

class Turno {
public:
    explicit Turno(const std::string& cliente)
        : numero_(siguiente_++), cliente_(cliente)
    {
    }

    void anunciar() const
    {
        std::cout << "Turno " << numero_ << ": " << cliente_ << "\n";
    }

    static int entregados()
    {
        return siguiente_ - 1;
    }

private:
    inline static int siguiente_ = 1;   // uno solo, compartido por todos los turnos
    int numero_;
    std::string cliente_;
};

int main()
{
    std::string nombre;
    while (std::cin >> nombre) {
        Turno t(nombre);
        t.anunciar();
    }
    std::cout << "Turnos entregados: " << Turno::entregados() << "\n";
    return 0;
}
```

#### Pruebas

##### Un cliente
```entrada
Ana
```
```salida
Turno 1: Ana
Turnos entregados: 1
```

##### Nadie
```entrada
```
```salida
Turnos entregados: 0
```

### Prueba del sello

#### ¿Qué diferencia hay entre `Automata a("Cucu", 3);` y `new Automata("Cucu", 3)`?

El primero vive hasta que termina su bloque; el segundo vive en el montón hasta que alguien hace `delete`.

#### ¿Con qué se libera `new int[10]`?

Con `delete[]`.

#### ¿Qué es `this`?

Un puntero al objeto sobre el que se llamó el método.

#### ¿Cuándo corre el constructor? ¿Y el destructor?

El constructor, al crear el objeto; el destructor, cuando el objeto deja de existir (al terminar su bloque).

#### En un mismo bloque se crean `a`, `b` y `c`. ¿En qué orden se destruyen?

Al revés: `c`, `b`, `a`.

#### ¿Por qué conviene la lista de inicialización en vez de asignar en el cuerpo?

Porque inicializa directamente, es obligatoria para `const` y referencias, y deja el objeto listo antes de ejecutar el cuerpo.

#### ¿Para qué sirve `explicit` en un constructor de un parámetro?

Para prohibir que se use como conversión automática (`Color c = 40;`).

#### ¿Qué tiene de especial un dato `static`?

Hay uno solo, compartido por todos los objetos de la clase.

### Soluciones (docente)

Material original: `03-C++/06-Constructores`, ampliado con delegación, `explicit` y `static`.

## R02-N03 · Encapsulamiento

```meta
tipo: tema
padre: R02-N02
precio: 10
criatura: ogro
temas: poo.encapsulamiento
```

### Crónica

Un aprendiz cambió a mano la presión de la caldera principal y el manómetro marca un número imposible. La caldera silba. Lyn apuesta a que explota; Oto esconde la olla.

Tesla ni se inmuta: muestra un panel con tres palancas. —La presión no se toca a mano. Se **sube**, se **baja** o se **purga**. Nada más. Si la única forma de cambiar algo respeta las reglas, **nunca** se rompe. —La caldera deja de silbar. Lyn le paga a Oto.

—Eso es **encapsular** —dice {mentor}—: los datos adentro, privados, y afuera solo las palancas que cuidan las reglas.

### Objetivos

Diseñar clases que protegen sus **invariantes** (reglas que siempre se cumplen):
datos privados, métodos con nombre de acción que validan, getters de solo lectura,
métodos que avisan si una acción no se pudo hacer, y helpers privados.

### Antes de empezar

- Clases y constructores (nodos anteriores).

### Explicación

#### Invariantes
Una **invariante** es una regla que tiene que cumplirse **siempre**, desde que el
objeto nace hasta que muere:
- una cuenta nunca tiene saldo negativo;
- una fracción nunca tiene denominador 0;
- la vida está entre 0 y el máximo.

Si los datos fueran públicos, cualquier línea del programa (de las miles que tiene)
podría romper la regla. Si son privados, **solo los métodos de la clase** los
tocan, y basta con que esos pocos métodos la respeten. Encapsular no es "esconder
por esconder": es **reducir los lugares donde algo puede salir mal**.

#### El constructor establece la invariante…
…y cada método público la **mantiene**. Si el constructor puede recibir datos
inválidos, los corrige o los rechaza (`den == 0 ? 1 : den`).

#### Métodos con nombre de acción, no setters crudos
```cpp
void set_vida(int v);            // cualquiera pone cualquier cosa
void curar(int n);               // una acción del mundo, con sus reglas
void recibir_dano(int n);
```
No todo dato necesita un *setter*. La mayoría cambia por **acciones**: se deposita,
se extrae, se cura, se reserva. Cada acción valida lo suyo.

#### Getters: leer sin dar permiso de escribir
```cpp
int vida() const { return vida_; }
```
Un getter `const` devuelve una copia del valor: quien lo llama puede leerlo, pero no
cambiarlo. Para datos grandes (un texto, un vector), se devuelve
`const std::string&` para no copiarlo.

#### Cuando una acción no se puede hacer
Un método puede devolver `bool` para avisar si hizo lo pedido:
```cpp
bool gastar_mana(int n)
{
    if (n > mana_) return false;   // no alcanza: no pasa nada
    mana_ -= n;
    return true;
}
```
Quien lo llama decide qué hacer (`if (!maga.gastar_mana(30)) ...`). En la rama 5
vas a ver otra forma de avisar errores: las **excepciones**.

#### Helpers privados
Las funciones auxiliares que solo usa la clase (normalizar, recortar, validar) van
en `private`. Si mañana cambian, nadie de afuera se entera.

#### ¿Cómo sé si mi clase está bien encapsulada?
Probá escribir, desde `main`, una línea que rompa la regla. Si **no compila**, está
bien encapsulada.

> **Si venís de C.** En C la regla dependía de que todos llamaran a la función
> correcta; nada impedía escribir `cuenta.saldo = -500`. En C++ el compilador lo
> impide.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Encapsulamiento: la clase protege sus reglas (invariantes).
 *   Invariantes de Vitalidad:  0 <= vida <= vida_max   y   0 <= mana <= mana_max
 */
#include <algorithm>
#include <iostream>

class Vitalidad {
public:
    Vitalidad(int vida_max, int mana_max)
        : vida_(vida_max), vida_max_(vida_max), mana_(mana_max), mana_max_(mana_max)
    {
    }

    // Acciones con nombre del dominio: mejor que setters crudos.
    void curar(int n)
    {
        vida_ = ajustar(vida_ + n, vida_max_);
    }

    void recibir_dano(int n)
    {
        vida_ = ajustar(vida_ - n, vida_max_);
    }

    // Si no alcanza, la accion NO ocurre y el que llama se entera.
    bool gastar_mana(int n)
    {
        if (n < 0 || n > mana_) {
            return false;
        }
        mana_ -= n;
        return true;
    }

    // Getters: lectura sin permiso de escritura.
    int vida() const { return vida_; }
    int mana() const { return mana_; }
    bool vivo() const { return vida_ > 0; }

private:
    // Helper privado: detalle interno, nadie de afuera lo usa.
    static int ajustar(int valor, int maximo)
    {
        return std::clamp(valor, 0, maximo);
    }

    int vida_;
    int vida_max_;
    int mana_;
    int mana_max_;
};

int main()
{
    Vitalidad maga(80, 50);
    std::cout << "Inicio: vida " << maga.vida() << ", maná " << maga.mana() << "\n";

    maga.recibir_dano(100);
    std::cout << "Tras 100 de daño: vida " << maga.vida() << " (no baja de 0)\n";

    maga.curar(1000);
    std::cout << "Tras curar 1000: vida " << maga.vida() << " (tope en el máximo)\n";

    if (maga.gastar_mana(30)) {
        std::cout << "Lanza un hechizo. Maná restante: " << maga.mana() << "\n";
    }
    if (!maga.gastar_mana(30)) {
        std::cout << "No puede lanzar otro: maná insuficiente (" << maga.mana() << ")\n";
    }
    // maga.vida_ = 999;   // ERROR: vida_ es privada. La regla no se puede saltear.
    return 0;
}
```

### Salida esperada

```
Inicio: vida 80, maná 50
Tras 100 de daño: vida 0 (no baja de 0)
Tras curar 1000: vida 80 (tope en el máximo)
Lanza un hechizo. Maná restante: 20
No puede lanzar otro: maná insuficiente (20)
```

### ¿Para qué sirve?

Una clase bien encapsulada se puede usar sin miedo: una `Cuenta` que no acepta extracciones sin saldo, un `Carrito` que no deja cantidades negativas, un `Calendario` que no permite turnos superpuestos, un `Stock` que no sobrevende. En equipos grandes es fundamental: quien usa tu clase no puede romperla aunque quiera, y vos podés cambiar cómo está hecha por dentro sin romper el código de los demás.

### Errores habituales

**Ogro: el setter que deja pasar todo.** `void set_saldo(double s) { saldo_ = s; }`
hace privado el dato… y lo vuelve a abrir. Si hace falta, que valide; mejor, que
sea una acción con nombre.

**Ogro: devolver una referencia **no** `const` a un dato privado.**
`std::vector<double>& historial() { return historial_; }` permite
`cuenta.historial().clear()` desde afuera: la puerta queda abierta. Devolvé
`const std::vector<double>&`.

**Ogro: ignorar el `bool` de una acción.** `cuenta.extraer(5000);` sin mirar si se
pudo: el programa sigue como si hubiera sacado la plata.

**Ogro: el constructor que no valida.** Si `Fraccion(1, 0)` crea una fracción con
denominador 0, la invariante está rota desde el primer segundo.

**Esqueleto: acceder a lo privado desde una función suelta.**
```
main.cpp:12:12: error: ‘int Fraccion::den_’ is private within this context
```
Si una función de afuera lo necesita, quizás esa función debería ser un método.

### Micro-misión R02-N03-P1 · La caldera que no explota

```meta
lugar: La sala de la caldera principal
personajes: Bron, Tesla, Lyn
carta: Invariante | una regla que SIEMPRE se cumple (0 <= presión <= 100) · el método que cambia el dato la cuida
recompensa: xp 10, oro 10
```

#### Escena
La presión de la caldera nunca puede pasar de 100. El método `subir` que escribió Bron no revisa nada, y la aguja llega a 130. Lyn apuesta a que explota.

#### Gheco sugiere
Una **invariante** es una regla que el objeto tiene que cumplir **siempre**: «la presión nunca pasa de 100».

Como el dato es privado, el único camino para cambiarlo es un método, y ahí se cuida la regla: antes de cambiar, preguntás si el resultado la rompería. Si la rompe, avisás y no hacés nada (`return;` sale del método sin seguir).

#### Desafío
Hacé que `subir` cuide la regla de la caldera.

#### Pasos
1. Al principio de `subir`: `if (presion_ + n > 100) {`.
2. Adentro: `std::cout << "No se puede: pasaria de 100\n";` y `return;`.
3. Tocá **Ejecutar**. Tiene que salir `Presion: 90`.

#### Código inicial
```cpp
#include <iostream>

class Caldera {
public:
    void subir(int n)
    {
        presion_ += n;
    }
    int presion() const { return presion_; }

private:
    int presion_ = 60;
};

int main()
{
    Caldera c;
    c.subir(30);
    c.subir(40);
    std::cout << "Presion: " << c.presion() << "\n";
    return 0;
}
```

#### Salida esperada
```
No se puede: pasaria de 100
Presion: 90
```

#### Solución
```cpp
#include <iostream>

class Caldera {
public:
    void subir(int n)
    {
        if (presion_ + n > 100) {
            std::cout << "No se puede: pasaria de 100\n";
            return;
        }
        presion_ += n;
    }
    int presion() const { return presion_; }

private:
    int presion_ = 60;
};

int main()
{
    Caldera c;
    c.subir(30);
    c.subir(40);
    std::cout << "Presion: " << c.presion() << "\n";
    return 0;
}
```

#### Al superarla
La caldera se queda en 90 y deja de silbar. Lyn pierde la apuesta y le paga a Oto, que ni había apostado.

#### Imagen
- Una caldera gigante con un manómetro en 90 y una palanca bloqueada.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) le da una moneda a alguien fuera de cuadro.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) revisa la palanca.

### Micro-misión R02-N03-P2 · Avisar lo que no se pudo

```meta
lugar: El depósito de la Ciudadela
personajes: Bron, Lima
carta: bool | un método que puede fallar devuelve true o false · quien lo llama decide qué hacer
recompensa: xp 10, oro 10
```

#### Escena
El stock de resortes nunca puede quedar negativo. El método `sacar` de Bron saca igual, aunque no alcance, y el depósito termina debiendo resortes.

#### Gheco sugiere
Un método que puede fallar puede **avisar** devolviendo un `bool`: `true` si pudo, `false` si no. Y si no puede, no toca nada.

Quien lo llama decide qué hacer:

```cpp
if (!caja.sacar(5)) {
    std::cout << "no alcanza\n";
}
```

#### Desafío
Hacé que `sacar` no deje el stock en negativo.

#### Pasos
1. Al principio de `sacar`: `if (n > cantidad_) { return false; }`.
2. Tocá **Ejecutar**. Tiene que salir `No alcanza para 3`.

#### Código inicial
```cpp
#include <iostream>

class Stock {
public:
    bool sacar(int n)
    {
        cantidad_ -= n;
        return true;
    }
    int cantidad() const { return cantidad_; }

private:
    int cantidad_ = 10;
};

int main()
{
    Stock resortes;
    for (int pedido : {4, 5, 3}) {
        if (resortes.sacar(pedido)) {
            std::cout << "Saque " << pedido << ", quedan " << resortes.cantidad() << "\n";
        } else {
            std::cout << "No alcanza para " << pedido << "\n";
        }
    }
    return 0;
}
```

#### Salida esperada
```
Saque 4, quedan 6
Saque 5, quedan 1
No alcanza para 3
```

#### Solución
```cpp
#include <iostream>

class Stock {
public:
    bool sacar(int n)
    {
        if (n > cantidad_) {
            return false;
        }
        cantidad_ -= n;
        return true;
    }
    int cantidad() const { return cantidad_; }

private:
    int cantidad_ = 10;
};

int main()
{
    Stock resortes;
    for (int pedido : {4, 5, 3}) {
        if (resortes.sacar(pedido)) {
            std::cout << "Saque " << pedido << ", quedan " << resortes.cantidad() << "\n";
        } else {
            std::cout << "No alcanza para " << pedido << "\n";
        }
    }
    return 0;
}
```

#### Al superarla
Queda un resorte y el pedido de tres espera. Lima marca en su cuaderno: «pedir resortes».

#### Imagen
- Un cajón de resortes con uno solo adentro.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) escribe «pedir resortes».
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) mira el cajón vacío.

### Micro-misión R02-N03-P3 · Los minutos que se pasan

```meta
lugar: La torre del reloj
personajes: Lima, Bron
carta: Helper privado | una función private que solo usa la clase · ordena el estado después de cada cambio
recompensa: xp 15, oro 15
```

#### Escena
El reloj de Lima guarda horas y minutos, y los minutos tienen que quedar siempre entre 0 y 59. Su método privado `normalizar` acomoda los minutos que se pasan… pero se olvida de sumarlos a las horas.

#### Gheco sugiere
Un método **privado** es una herramienta interna de la clase: solo la usan los otros métodos. `normalizar` acomoda los datos después de cada cambio.

Si los minutos pasan de 59, cada 60 minutos son una hora más: primero sumás a las horas `minutos_ / 60`, y después te quedás con el resto, `minutos_ % 60`. Las horas también dan la vuelta a las 24 con `%`.

#### Desafío
Completá `normalizar`.

#### Pasos
1. En `normalizar`, antes de la línea de los minutos, pasá las horas que sobran.
2. Agregá `horas_ = (horas_ + minutos_ / 60) % 24;`.
3. Tocá **Ejecutar**. Tiene que salir `1:10`.

#### Código inicial
```cpp
#include <iostream>

class Reloj {
public:
    void avanzar(int minutos)
    {
        minutos_ += minutos;
        normalizar();
    }
    void mostrar() const { std::cout << horas_ << ":" << (minutos_ < 10 ? "0" : "") << minutos_ << "\n"; }

private:
    void normalizar()
    {
        minutos_ = minutos_ % 60;
    }

    int horas_ = 22;
    int minutos_ = 50;
};

int main()
{
    Reloj r;
    r.avanzar(15);
    r.mostrar();
    r.avanzar(125);
    r.mostrar();
    return 0;
}
```

#### Salida esperada
```
23:05
1:10
```

#### Solución
```cpp
#include <iostream>

class Reloj {
public:
    void avanzar(int minutos)
    {
        minutos_ += minutos;
        normalizar();
    }
    void mostrar() const { std::cout << horas_ << ":" << (minutos_ < 10 ? "0" : "") << minutos_ << "\n"; }

private:
    void normalizar()
    {
        horas_ = (horas_ + minutos_ / 60) % 24;
        minutos_ = minutos_ % 60;
    }

    int horas_ = 22;
    int minutos_ = 50;
};

int main()
{
    Reloj r;
    r.avanzar(15);
    r.mostrar();
    r.avanzar(125);
    r.mostrar();
    return 0;
}
```

#### Al superarla
23:05 y después 1:10. El reloj de Lima nunca atrasa, y ahora tampoco se olvida de las horas.

#### Imagen
- Un reloj de relojera abierto con las agujas en la una y diez.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) ajusta un engranaje mínimo con pinzas.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene la lupa.

### Micro-misión R02-N03-P4 · La cuenta del Gremio

```meta
lugar: El depósito de la Ciudadela
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R02-N03-M1
```

#### Escena
Lyn abre una cuenta en el Gremio para guardar lo que gana con las entregas.
—Que no me dejen sacar más de lo que tengo. Ni poner montos raros.

#### Gheco sugiere
La invariante de la cuenta: el saldo nunca es negativo.

Titular, saldo e historial van en `private`. `depositar` y `extraer` devuelven `false` (y no tocan nada) si el monto no es positivo o, al extraer, si no alcanza. Si sale bien, cambian el saldo y guardan el movimiento en el historial (un `std::vector` de montos; las extracciones, en negativo).

#### Desafío
Escribí `class Cuenta` con titular, saldo e historial (un vector de montos:
positivos los depósitos, negativos las extracciones), todo privado. `depositar` y
`extraer` devuelven `bool`: rechazan montos no positivos y extracciones mayores al
saldo. La entrada trae operaciones `d monto` o `e monto`; mostrá cada una con su
resultado y el saldo, y al final un resumen. Todo con 2 decimales.

**Para superarla:**
- El saldo nunca queda negativo.
- Las acciones devuelven `bool` y `main` muestra si se aceptaron.
- No hay setters: solo acciones y getters `const`.

#### Pasos
1. `class Cuenta` con `titular_`, `double saldo_ = 0` y `std::vector<double> historial_` privados, y `explicit Cuenta(const std::string& titular)`.
2. `bool depositar(double monto)`: si `monto <= 0`, `false`. Si no, sumá, `historial_.push_back(monto)` y `true`.
3. `bool extraer(double monto)`: si `monto <= 0 || monto > saldo_`, `false`. Si no, restá, guardá `-monto` y `true`.
4. `saldo() const` y `resumen() const` → `titular_ << ": " << historial_.size() << " movimientos, saldo $" << saldo_`.
5. En `main`: `std::cout << std::fixed << std::setprecision(2);` y `Cuenta cuenta("Lima");`. `while (std::cin >> op >> monto)`: con `'d'` depositá; si no, extraé. Mostrá `op << " " << monto << (ok ? " ok" : " rechazado") << " -> $" << cuenta.saldo()`.
6. Al final, `cuenta.resumen();`. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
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
d 5000
e 1200
e 9000
d -50
e 3800
d 250.5
```

#### Salida esperada
```
d 5000.00 ok -> $5000.00
e 1200.00 ok -> $3800.00
e 9000.00 rechazado -> $3800.00
d -50.00 rechazado -> $3800.00
e 3800.00 ok -> $0.00
d 250.50 ok -> $250.50
Lima: 4 movimientos, saldo $250.50
```

#### Solución
```cpp
// Mision 1 - La cuenta del Gremio: el saldo nunca es negativo.
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

class Cuenta {
public:
    explicit Cuenta(const std::string& titular) : titular_(titular) {}

    bool depositar(double monto)
    {
        if (monto <= 0) {
            return false;
        }
        saldo_ += monto;
        historial_.push_back(monto);
        return true;
    }

    bool extraer(double monto)
    {
        if (monto <= 0 || monto > saldo_) {
            return false;
        }
        saldo_ -= monto;
        historial_.push_back(-monto);
        return true;
    }

    double saldo() const { return saldo_; }

    void resumen() const
    {
        std::cout << titular_ << ": " << historial_.size() << " movimientos, saldo $" << saldo_ << "\n";
    }

private:
    std::string titular_;
    double saldo_ = 0;
    std::vector<double> historial_;
};

int main()
{
    std::cout << std::fixed << std::setprecision(2);
    Cuenta cuenta("Lima");
    char op = ' ';
    double monto = 0;
    while (std::cin >> op >> monto) {
        bool ok = (op == 'd') ? cuenta.depositar(monto) : cuenta.extraer(monto);
        std::cout << op << " " << monto << (ok ? " ok" : " rechazado") << " -> $" << cuenta.saldo() << "\n";
    }
    cuenta.resumen();
    return 0;
}
```

#### Al superarla
La cuenta de Lyn queda con su historial prolijo. Ella mira el saldo y decide no comprarse otras botas.

#### Imagen
- Un mostrador del Gremio con una libreta de cuenta y monedas apiladas.
- Lyn deposita monedas; Bron anota en la libreta.

### Micro-misión R02-N03-P5 · La fracción siempre simplificada

```meta
lugar: El banco de herramientas de Lima
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R02-N03-M2
```

#### Escena
Lima trabaja con proporciones de engranajes y quiere fracciones que se simplifiquen solas.
—Que nunca quede un 6/8. Siempre 3/4.

#### Gheco sugiere
La invariante de la fracción: siempre simplificada y con el denominador positivo.

Un método privado `normalizar()` lo asegura:

- divide numerador y denominador por su máximo común divisor, `std::gcd(a, b)` (de `<numeric>`);
- si el denominador quedó negativo, cambia el signo de los dos.

Lo llamás en el constructor, así ninguna fracción nace mal. Si el denominador es 0, se reemplaza por 1.

#### Desafío
Escribí `class Fraccion` cuya invariante es: **siempre simplificada** y con
**denominador positivo** (un denominador 0 se reemplaza por 1). El constructor la
establece con un helper privado `normalizar()` (usá `std::gcd` de `<numeric>`).
Agregá `sumar`, `multiplicar` (devuelven una fracción nueva), `valor()` y
`mostrar()` (sin `/1` si el denominador es 1). Probá: 6/8, 3/−9, 1/2 + 1/3,
2/3 × 9/4 y 5/0.

**Para superarla:**
- La normalización es un método privado que llama el constructor.
- Las operaciones devuelven fracciones nuevas, que también quedan normalizadas.

#### Pasos
1. `class Fraccion` con `int num_, den_;` privados. Constructor: `Fraccion(int num, int den) : num_(num), den_(den == 0 ? 1 : den) { normalizar(); }`.
2. `normalizar()` privado: si `den_ < 0`, cambiá el signo de los dos. Después, `int d = std::gcd(num_, den_);` y, si `d > 1`, dividí los dos por `d`.
3. `sumar(const Fraccion& o) const` → `Fraccion(num_ * o.den_ + o.num_ * den_, den_ * o.den_)`. `multiplicar` → `Fraccion(num_ * o.num_, den_ * o.den_)`.
4. `valor()` → `static_cast<double>(num_) / den_`. `mostrar()`: el numerador y, si `den_ != 1`, `"/" << den_`.
5. Una función `linea(const Fraccion& f)` que muestra la fracción, `" = "` y el valor. En `main`, las cinco de la consigna.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <numeric>   // std::gcd

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
3/4 = 0.75
-1/3 = -0.333333
5/6 = 0.833333
3/2 = 1.5
5 = 5
```

#### Solución
```cpp
// Mision 2 - La fraccion siempre simplificada y con denominador positivo.
#include <iostream>
#include <numeric>   // std::gcd

class Fraccion {
public:
    Fraccion(int num, int den) : num_(num), den_(den == 0 ? 1 : den)
    {
        normalizar();
    }

    Fraccion sumar(const Fraccion& o) const
    {
        return Fraccion(num_ * o.den_ + o.num_ * den_, den_ * o.den_);
    }

    Fraccion multiplicar(const Fraccion& o) const
    {
        return Fraccion(num_ * o.num_, den_ * o.den_);
    }

    double valor() const
    {
        return static_cast<double>(num_) / den_;
    }

    void mostrar() const
    {
        std::cout << num_;
        if (den_ != 1) {
            std::cout << "/" << den_;
        }
    }

private:
    void normalizar()
    {
        if (den_ < 0) {
            num_ = -num_;
            den_ = -den_;
        }
        int d = std::gcd(num_, den_);
        if (d > 1) {
            num_ /= d;
            den_ /= d;
        }
    }

    int num_;
    int den_;
};

void linea(const Fraccion& f)
{
    f.mostrar();
    std::cout << " = " << f.valor() << "\n";
}

int main()
{
    linea(Fraccion(6, 8));
    linea(Fraccion(3, -9));
    linea(Fraccion(1, 2).sumar(Fraccion(1, 3)));
    linea(Fraccion(2, 3).multiplicar(Fraccion(9, 4)));
    linea(Fraccion(5, 0));
    return 0;
}
```

#### Al superarla
Todas las fracciones salen simplificadas. Lima arma un engranaje con la proporción justa.

#### Imagen
- Dos engranajes de distinto tamaño encastrados, con números de dientes grabados.
- Lima los encastra con una pinza; Bron cuenta los dientes.

### Micro-misión R02-N03-P6 · La mochila con capacidad

```meta
lugar: El depósito de la Ciudadela
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R02-N03-M3
```

#### Escena
Lyn prepara la mochila para una entrega larga. Tiene un límite de peso y siempre quiere meter de más.
—Si no entra, que no entre. Pero decime.

#### Gheco sugiere
La mochila guarda los objetos, sus pesos y una capacidad máxima.

- `agregar` guarda solo si el peso es positivo **y** entra en lo que queda libre (capacidad menos lo que ya hay).
- `quitar` busca el primero con ese nombre y lo saca (con `erase`).

Los dos devuelven `bool` para avisar si pudieron.

#### Desafío
Escribí `class Mochila` con una capacidad máxima de peso. `agregar(objeto, peso)`
solo guarda si entra (y el peso es positivo); `quitar(objeto)` saca el primero con
ese nombre. Ambos devuelven `bool`. La entrada trae `+ objeto peso` o `- objeto`.
Mostrá el resultado de cada acción, la mochila al final y el lugar libre.

**Para superarla:**
- La invariante es: el peso nunca supera la capacidad.
- Los datos (objetos, pesos) son privados.

#### Pasos
1. `class Mochila` con `capacidad_`, `int peso_ = 0` y dos vectores privados: `objetos_` y `pesos_`.
2. `bool agregar(const std::string& objeto, int peso)`: si `peso <= 0 || peso_ + peso > capacidad_`, `false`. Si no, guardalo en los dos vectores y sumá el peso.
3. `bool quitar(const std::string& objeto)`: buscá el primero con ese nombre, restá su peso y borralo de los dos vectores con `erase(... begin() + i)`.
4. `libre() const` → `capacidad_ - peso_`. `mostrar() const` → `"Mochila (" << peso_ << "/" << capacidad_ << "):"` y los objetos.
5. En `main`: `Mochila m(20);` y `while (std::cin >> accion >> objeto)`. Con `"+"`, leé el peso y mostrá `"Guardado: "` o `"No entra: "`. Con `"-"`, `"Sacado: "` o `"No está: "`.
6. `m.mostrar();` y `"Lugar libre: "`. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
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
+ cuerda 5
+ farol 3
+ yunque 15
+ mapa 1
- farol
+ brujula 2
- espada
+ carpa 9
```

#### Salida esperada
```
Guardado: cuerda
Guardado: farol
No entra: yunque
Guardado: mapa
Sacado: farol
Guardado: brujula
No está: espada
Guardado: carpa
Mochila (17/20): cuerda mapa brujula carpa
Lugar libre: 3
```

#### Solución
```cpp
// Mision 3 - La mochila con capacidad: agregar solo si entra.
#include <iostream>
#include <string>
#include <vector>

class Mochila {
public:
    explicit Mochila(int capacidad) : capacidad_(capacidad) {}

    bool agregar(const std::string& objeto, int peso)
    {
        if (peso <= 0 || peso_ + peso > capacidad_) {
            return false;
        }
        objetos_.push_back(objeto);
        pesos_.push_back(peso);
        peso_ += peso;
        return true;
    }

    bool quitar(const std::string& objeto)
    {
        for (std::size_t i = 0; i < objetos_.size(); i++) {
            if (objetos_[i] == objeto) {
                peso_ -= pesos_[i];
                objetos_.erase(objetos_.begin() + i);
                pesos_.erase(pesos_.begin() + i);
                return true;
            }
        }
        return false;
    }

    int libre() const { return capacidad_ - peso_; }

    void mostrar() const
    {
        std::cout << "Mochila (" << peso_ << "/" << capacidad_ << "):";
        for (const std::string& o : objetos_) {
            std::cout << " " << o;
        }
        std::cout << "\n";
    }

private:
    int capacidad_;
    int peso_ = 0;
    std::vector<std::string> objetos_;
    std::vector<int> pesos_;
};

int main()
{
    Mochila m(20);
    std::string accion, objeto;
    while (std::cin >> accion >> objeto) {
        if (accion == "+") {
            int peso = 0;
            std::cin >> peso;
            std::cout << (m.agregar(objeto, peso) ? "Guardado: " : "No entra: ") << objeto << "\n";
        } else if (accion == "-") {
            std::cout << (m.quitar(objeto) ? "Sacado: " : "No está: ") << objeto << "\n";
        }
    }
    m.mostrar();
    std::cout << "Lugar libre: " << m.libre() << "\n";
    return 0;
}
```

#### Al superarla
La mochila de Lyn queda justo en el límite. Ella salta con las botas de resorte y no se le cae nada.

#### Imagen
- Una mochila de corredora abierta con objetos ordenados y una balanza al lado.
- Lyn guarda un mapa; Bron le saca un objeto que no entra.

### Encargo R02-N03-E1 · Las entradas del recital

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Un recital tiene 100 entradas. Escribí `class Stock` que permite `reservar(n)`,
`confirmar(n)` (pasa reservadas a vendidas) y `cancelar(n)` (libera reservadas),
**sin sobrevender nunca**: disponibles + reservadas + vendidas = total, y ninguna
cuenta negativa. La entrada trae operaciones como `reservar 30`. Mostrá cada una y
el estado.

#### Criterio de aprobación

- Las tres acciones validan y devuelven `bool`.
- Disponibles se calcula, no se guarda aparte (así no se desincroniza).

#### Entrada de ejemplo

```
reservar 30
reservar 80
confirmar 20
cancelar 15
reservar 70
confirmar 5
cancelar 10
```

#### Salida esperada

```
reservar 30: ok -> disponibles 70, reservadas 30, vendidas 0
reservar 80: rechazado -> disponibles 70, reservadas 30, vendidas 0
confirmar 20: ok -> disponibles 70, reservadas 10, vendidas 20
cancelar 15: rechazado -> disponibles 70, reservadas 10, vendidas 20
reservar 70: ok -> disponibles 0, reservadas 80, vendidas 20
confirmar 5: ok -> disponibles 0, reservadas 75, vendidas 25
cancelar 10: ok -> disponibles 10, reservadas 65, vendidas 25
```

#### Solución de referencia

```cpp
// Encargo del Gremio - El stock de entradas: reservar, confirmar y cancelar sin sobrevender.
#include <iostream>
#include <string>

class Stock {
public:
    explicit Stock(int total) : total_(total) {}

    bool reservar(int n)
    {
        if (n <= 0 || n > disponibles()) {
            return false;
        }
        reservadas_ += n;
        return true;
    }

    bool confirmar(int n)
    {
        if (n <= 0 || n > reservadas_) {
            return false;
        }
        reservadas_ -= n;
        vendidas_ += n;
        return true;
    }

    bool cancelar(int n)
    {
        if (n <= 0 || n > reservadas_) {
            return false;
        }
        reservadas_ -= n;
        return true;
    }

    int disponibles() const { return total_ - reservadas_ - vendidas_; }

    void mostrar() const
    {
        std::cout << "disponibles " << disponibles() << ", reservadas " << reservadas_
                  << ", vendidas " << vendidas_ << "\n";
    }

private:
    int total_;
    int reservadas_ = 0;
    int vendidas_ = 0;
};

int main()
{
    Stock recital(100);
    std::string op;
    int n = 0;
    while (std::cin >> op >> n) {
        bool ok = false;
        if (op == "reservar") {
            ok = recital.reservar(n);
        } else if (op == "confirmar") {
            ok = recital.confirmar(n);
        } else if (op == "cancelar") {
            ok = recital.cancelar(n);
        }
        std::cout << op << " " << n << (ok ? ": ok -> " : ": rechazado -> ");
        recital.mostrar();
    }
    return 0;
}
```

#### Pruebas

##### Confirma más de lo reservado
```entrada
reservar 10
confirmar 11
cancelar 11
confirmar 10
```
```salida
reservar 10: ok -> disponibles 90, reservadas 10, vendidas 0
confirmar 11: rechazado -> disponibles 90, reservadas 10, vendidas 0
cancelar 11: rechazado -> disponibles 90, reservadas 10, vendidas 0
confirmar 10: ok -> disponibles 90, reservadas 0, vendidas 10
```

##### Vende todo
```entrada
reservar 100
confirmar 100
reservar 1
```
```salida
reservar 100: ok -> disponibles 0, reservadas 100, vendidas 0
confirmar 100: ok -> disponibles 0, reservadas 0, vendidas 100
reservar 1: rechazado -> disponibles 0, reservadas 0, vendidas 100
```

##### Cantidades no positivas
```entrada
reservar 0
reservar -5
cancelar -1
```
```salida
reservar 0: rechazado -> disponibles 100, reservadas 0, vendidas 0
reservar -5: rechazado -> disponibles 100, reservadas 0, vendidas 0
cancelar -1: rechazado -> disponibles 100, reservadas 0, vendidas 0
```

### Prueba del sello

#### ¿Qué es una invariante? Dá un ejemplo.

Una regla que siempre se cumple en un objeto; por ejemplo, que el saldo de una cuenta nunca sea negativo.

#### ¿Por qué los datos privados ayudan a mantener las invariantes?

Porque solo los métodos de la clase pueden modificarlos; basta con que esos métodos respeten la regla.

#### ¿Por qué `curar(n)` es mejor que `set_vida(v)`?

Porque modela una acción con sus reglas en vez de dejar poner cualquier valor.

#### ¿Qué ventaja tiene que `extraer` devuelva `bool`?

Que quien llama se entera si la acción se hizo o no.

#### ¿Por qué en `Stock` conviene calcular las disponibles en vez de guardarlas?

Porque un dato calculado no puede quedar desincronizado con los demás.

### Soluciones (docente)

Material original: `03-C++/07-Encapsulamiento`, ampliado con invariantes explícitas y ejemplos fuera de los juegos.

## R02-N04 · Operadores para tus clases

```meta
tipo: tema
padre: R02-N03
precio: 10
criatura: goblin
temas: poo.operadores
```

### Crónica

En la mesa del cartógrafo, los mapas se suman: un tramo más otro tramo, una flecha más otra flecha. Bron pregunta para qué le sirve; el cartógrafo escribe `tramo1 + tramo2`, y el Taller lo entiende.

Lyn quiere ser **amiga** de la caja fuerte del cartógrafo, para ver los mapas secretos. La caja no la deja. —La amistad la da la clase —le explica Lima, muy seria—. No la pide la función. —Lyn dice que es injusto; la caja sigue cerrada.

—Si tus piezas son números, que se sumen como números —dice {mentor}—. C++ te deja enseñarle a tus clases qué significa `+`, `==` o `<<`. Y a quién le abren la puerta de lo privado.

### Objetivos

Definir operadores para tus propios tipos: aritméticos (`+`, `-`, `*`, `+=`),
de comparación (`==`, `<`, y los generados con `= default`) y el de salida (`<<`)
para mostrarlos con `std::cout`, como métodos o como **funciones amigas**
(`friend`). Ordenar vectores de tus tipos con `std::sort`.

### Antes de empezar

- Structs, clases, constructores y encapsulamiento (nodos anteriores).

### Explicación

#### La idea
`a + b` es, para C++, una llamada a una función que se llama `operator+`. Si
escribís esa función para tu tipo, podés sumar tus objetos con `+`:
```cpp
Vec2 operator+(const Vec2& a, const Vec2& b)
{
    return {a.x + b.x, a.y + b.y};
}
Vec2 c = a + b;     // llama a operator+(a, b)
```

#### ¿Método o función libre?
- Los que **modifican** el objeto de la izquierda (`+=`, `-=`) van como **método**:
  ```cpp
  Vec2& operator+=(const Vec2& otro) { x += otro.x; y += otro.y; return *this; }
  ```
  `*this` es "el objeto sobre el que se llamó". Se devuelve por referencia para
  poder encadenar (`a += b += c`).
- Los que **crean uno nuevo** (`+`, `-`, `*`) conviene escribirlos como **funciones
  libres**, reutilizando el compuesto:
  ```cpp
  Vec2 operator+(Vec2 a, const Vec2& b) { a += b; return a; }   // a es una copia
  ```
  Como función libre, funcionan los dos órdenes (`2 * v` y `v * 2`, si escribís
  las dos versiones).

#### Comparar: `==`, `<` y `= default`
Desde C++20, el compilador puede generar `==` (y `!=`) comparando campo por campo:
```cpp
bool operator==(const Vec2&) const = default;
```
Y el operador "nave espacial" `<=>` genera **todas** las comparaciones (`<`, `<=`,
`>`, `>=`, `==`, `!=`), comparando los campos en el orden en que están declarados:
```cpp
auto operator<=>(const Dinero&) const = default;
```
Si querés un orden propio (por ejemplo, "más puntos primero"), escribí `operator<`:
```cpp
bool operator<(const Marca& otra) const { return puntos > otra.puntos; }
```
`std::sort` usa `<` para ordenar: con él definido, `std::sort(v.begin(), v.end())`
funciona con tu tipo.

#### Mostrar con `<<`
`std::cout << v` llama a `operator<<(std::cout, v)`. Se escribe como función libre
que recibe el stream (`std::ostream&`), escribe en él y **lo devuelve** (para poder
seguir encadenando `<< "\n"`):
```cpp
std::ostream& operator<<(std::ostream& os, const Vec2& v)
{
    return os << "(" << v.x << ", " << v.y << ")";
}
```
Si necesita datos privados, tiene dos caminos: usar los getters de la clase o ser su **amiga** (lo que sigue).

#### `friend`: funciones amigas
Una función **amiga** no es un método de la clase, pero la clase le da permiso para leer lo privado. Se declara **adentro** de la clase con `friend`:
```cpp
class Complejo {
public:
    Complejo(int re = 0, int im = 0) : re_(re), im_(im) {}
    friend Complejo operator+(const Complejo& a, const Complejo& b);      // amiga: puede leer re_ e im_
    friend std::ostream& operator<<(std::ostream& os, const Complejo& c);
private:
    int re_, im_;
};

Complejo operator+(const Complejo& a, const Complejo& b)   // sin "Complejo::": no es un método
{
    return {a.re_ + b.re_, a.im_ + b.im_};
}
```
- No tiene `this`: recibe los dos objetos como parámetros.
- Se puede escribir entera adentro de la clase (`friend ... { ... }`), como en la misión 4.
- La amistad **la da la clase**, no la pide la función: nadie de afuera puede hacerse amigo solo.
- **Cuándo usarla**: para operadores con dos objetos del mismo tipo (`+`, `==`) y para `<<` y `>>`, donde a la izquierda va el stream y no puede ser un método. Para lo demás, mejor métodos y getters: cada amiga es una función más que puede romper la invariante.

> **El apunte de la cátedra** define así la clase `complejo`, con `+`, `-`, `*` y `==` amigos: es el ejemplo clásico de sobrecarga de operadores en los parciales.

#### Con mesura
Un operador tiene que hacer **lo que todos esperan**: `+` suma, `==` compara. Usar
`+` para "agregar a la lista" o `*` para algo raro confunde. Si no es obvio, mejor
un método con nombre.

> **Si venís de C.** En C no se podía: había que escribir `vec2_sumar(a, b)`. En
> C++ los tipos propios se usan como los del lenguaje.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Operadores para tus clases: que un Vec2 se sume con + y se muestre con <<.
 */
#include <algorithm>
#include <cmath>
#include <iostream>
#include <string>
#include <vector>

struct Vec2 {
    double x = 0;
    double y = 0;

    double largo() const { return std::hypot(x, y); }

    // Operador como METODO: el objeto de la izquierda es "this".
    Vec2& operator+=(const Vec2& otro)
    {
        x += otro.x;
        y += otro.y;
        return *this;                        // devuelve el mismo objeto, ya modificado
    }

    // == y != generados por el compilador: comparan campo por campo (C++20).
    bool operator==(const Vec2&) const = default;
};

// Operadores como FUNCIONES LIBRES: reciben los dos lados.
Vec2 operator+(Vec2 a, const Vec2& b)
{
    a += b;                                  // reutiliza +=
    return a;
}

Vec2 operator-(const Vec2& a, const Vec2& b)
{
    return {a.x - b.x, a.y - b.y};
}

Vec2 operator*(const Vec2& v, double k)
{
    return {v.x * k, v.y * k};
}

// Mostrar con cout: recibe el stream, escribe en el, y lo devuelve para encadenar.
std::ostream& operator<<(std::ostream& os, const Vec2& v)
{
    return os << "(" << v.x << ", " << v.y << ")";
}

// Una clase con operator< se puede ordenar con std::sort sin decirle nada mas.
struct Marca {
    int puntos = 0;
    std::string nombre;
    bool operator<(const Marca& otra) const { return puntos > otra.puntos; }   // mas puntos va primero
};

int main()
{
    Vec2 pos{3, 4};
    Vec2 vel{1, -2};
    std::cout << "pos = " << pos << ", vel = " << vel << "\n";
    std::cout << "pos + vel = " << pos + vel << "\n";
    std::cout << "pos - vel = " << pos - vel << "\n";
    std::cout << "vel * 3 = " << vel * 3 << "\n";
    std::cout << "largo de pos: " << pos.largo() << "\n";

    pos += vel;
    std::cout << "tras pos += vel: " << pos << "\n";
    std::cout << std::boolalpha << "pos == (4, 2)? " << (pos == Vec2{4, 2}) << "\n";
    std::cout << "pos != vel? " << (pos != vel) << "\n";

    std::vector<Marca> tabla = {{120, "Bron"}, {340, "Lima"}, {95, "Lyn"}};
    std::sort(tabla.begin(), tabla.end());          // usa operator<
    for (const Marca& m : tabla) {
        std::cout << m.nombre << " " << m.puntos << "\n";
    }
    return 0;
}
```

### Salida esperada

```
pos = (3, 4), vel = (1, -2)
pos + vel = (4, 2)
pos - vel = (2, 6)
vel * 3 = (3, -6)
largo de pos: 5
tras pos += vel: (4, 2)
pos == (4, 2)? true
pos != vel? true
Lima 340
Bron 120
Lyn 95
```

### ¿Para qué sirve?

Los operadores hacen que el código de matemática, física y finanzas se lea como en el papel: vectores y matrices en motores de juegos (`pos += vel * dt`), números complejos, fracciones, fechas (`fecha + dias`), dinero exacto. `operator<<` se usa en todo proyecto para mostrar y registrar objetos, y `operator<` para ordenarlos sin escribir comparaciones a mano.

### Errores habituales

**Esqueleto: operador que no existe para tu tipo.**
```
main.cpp:3:40: error: no match for ‘operator+’ (operand types are ‘V’ and ‘V’)
```
```
main.cpp:3:34: error: no match for ‘operator<<’ (operand types are ‘std::ostream’ {aka ‘std::basic_ostream<char>’} and ‘V’)
```
Falta escribir el operador (o incluir el archivo donde está).

**Ogro: `operator<<` que no devuelve el stream.** Si devuelve `void`,
`std::cout << v << "\n"` no compila: la segunda parte no tiene a quién mandarle.

**Ogro: `operator+=` que devuelve una copia.** `Vec2 operator+=(...)` compila, pero
`(a += b) += c` modifica una copia. Devolvé `Vec2&` y `*this`.

**Ogro: `operator<` inconsistente.** Si `a < b` y `b < a` pueden ser verdaderas a la
vez (por ejemplo, usando `<=`), `std::sort` puede comportarse de forma indefinida.
Usá `<` estricto.

**Goblin: comparar `double` con `==`.** `0.1 + 0.2 == 0.3` es **falso** por el
redondeo. Para dinero, guardá centavos en enteros (ver el Encargo).

### Micro-misión R02-N04-P1 · Tramos que se suman

```meta
lugar: La mesa del cartógrafo
personajes: Bron, Lima
carta: operator+ | Vec2 operator+(const Vec2& a, const Vec2& b) { return {a.x + b.x, a.y + b.y}; } · a + b llama a esa función
recompensa: xp 10, oro 10
```

#### Escena
En la mesa del cartógrafo los tramos se suman: un tramo más otro tramo. El `+` que escribió Bron devuelve siempre el primero, y los mapas quedan cortos.

#### Gheco sugiere
En C++ podés enseñarle a tus tipos a usar los signos de siempre (`+`, `-`, `<`…): eso es **sobrecargar un operador**. Se escribe como una función que se llama `operator+`:

```cpp
Punto operator+(const Punto& a, const Punto& b)
{
    return {a.x + b.x, a.y + b.y};
}
```

Después podés escribir `p1 + p2` como con números. Sumar dos tramos es sumar las `x` entre sí y las `y` entre sí.

#### Desafío
Corregí `operator+`.

#### Pasos
1. `operator+` devuelve `a` sin sumar nada.
2. Cambialo por `return {a.x + b.x, a.y + b.y};`.
3. Tocá **Ejecutar**. Tiene que salir `Camino total: (4, 7)`.

#### Código inicial
```cpp
#include <iostream>

struct Vec2 {
    int x = 0;
    int y = 0;
};

Vec2 operator+(const Vec2& a, const Vec2& b)
{
    return a;
}

int main()
{
    Vec2 tramo1{3, 1};
    Vec2 tramo2{2, 4};
    Vec2 tramo3{-1, 2};
    Vec2 total = tramo1 + tramo2 + tramo3;
    std::cout << "Camino total: (" << total.x << ", " << total.y << ")\n";
    return 0;
}
```

#### Salida esperada
```
Camino total: (4, 7)
```

#### Solución
```cpp
#include <iostream>

struct Vec2 {
    int x = 0;
    int y = 0;
};

Vec2 operator+(const Vec2& a, const Vec2& b)
{
    return {a.x + b.x, a.y + b.y};
}

int main()
{
    Vec2 tramo1{3, 1};
    Vec2 tramo2{2, 4};
    Vec2 tramo3{-1, 2};
    Vec2 total = tramo1 + tramo2 + tramo3;
    std::cout << "Camino total: (" << total.x << ", " << total.y << ")\n";
    return 0;
}
```

#### Al superarla
Cuatro para un lado y siete para el otro. Bron pregunta para qué le sirve; Lima le contesta antes que nadie: para no perderse.

#### Imagen
- Una mesa de cartógrafo con tres flechas de cobre encadenadas sobre un mapa.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) mide la flecha final.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene la segunda flecha.

### Micro-misión R02-N04-P2 · Los mejores primero

```meta
lugar: La pista alrededor de las torres
personajes: Lyn, Bron
carta: operator< | bool operator<(const Marca& o) const · std::sort usa < · para «más puntos primero», < compara al revés
recompensa: xp 10, oro 10
```

#### Escena
Lyn quiere la tabla de la carrera con los mejores **primero**. El `operator<` de Bron ordena de menor a mayor, y Lyn queda última con el puntaje más alto.

#### Gheco sugiere
`std::sort` ordena usando el operador `<`: pone primero lo que es «menor». Si tu struct define su propio `operator<`, vos decidís qué quiere decir «menor».

```cpp
bool operator<(const Alumno& otro) const { return nota > otro.nota; }
```

Acá «menor» quiere decir «más nota», así que los mejores quedan primero.

#### Desafío
Hacé que la tabla empiece por el puntaje más alto.

#### Pasos
1. `std::sort` pone primero al «menor» según `operator<`.
2. Dalo vuelta: `return puntos > otra.puntos;`.
3. Tocá **Ejecutar**. Tiene que empezar con `Lyn 340`.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Marca {
    std::string nombre;
    int puntos = 0;
    bool operator<(const Marca& otra) const { return puntos < otra.puntos; }
};

int main()
{
    std::vector<Marca> tabla = {{"Bron", 120}, {"Lyn", 340}, {"Lima", 210}, {"Oto", 95}};
    std::sort(tabla.begin(), tabla.end());
    for (const Marca& m : tabla) {
        std::cout << m.nombre << " " << m.puntos << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
Lyn 340
Lima 210
Bron 120
Oto 95
```

#### Solución
```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Marca {
    std::string nombre;
    int puntos = 0;
    bool operator<(const Marca& otra) const { return puntos > otra.puntos; }
};

int main()
{
    std::vector<Marca> tabla = {{"Bron", 120}, {"Lyn", 340}, {"Lima", 210}, {"Oto", 95}};
    std::sort(tabla.begin(), tabla.end());
    for (const Marca& m : tabla) {
        std::cout << m.nombre << " " << m.puntos << "\n";
    }
    return 0;
}
```

#### Al superarla
Lyn primera, con 340. Lo grita desde la torre del reloj, otra vez.

#### Imagen
- Una tabla de posiciones en un pizarrón con Lyn arriba de todo.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) festeja en el podio.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) escribe los puntajes con tiza.

### Micro-misión R02-N04-P3 · La caja fuerte del cartógrafo

```meta
lugar: La mesa del cartógrafo
personajes: Lyn, Lima
carta: friend | friend std::ostream& operator<<(std::ostream&, const Mapa&); · la clase le da permiso para leer lo privado · la amistad la da la clase
recompensa: xp 15, oro 15
```

#### Escena
Los mapas del cartógrafo guardan sus coordenadas en privado. Bron escribió un `<<` para mostrarlos, pero el Taller no lo deja leer lo privado. Lyn quiere ser amiga de la caja fuerte; la caja no la deja.
—La amistad la da la clase —dice Lima, muy seria—. No la pide la función.

#### Gheco sugiere
El operador `<<` sirve para mostrar un objeto con `std::cout << objeto`. Pero es una función de afuera de la clase, así que no puede leer los datos privados.

La clase le puede dar permiso declarándola **amiga** (`friend`) adentro:

```cpp
friend std::ostream& operator<<(std::ostream& os, const Mapa& m);
```

Una función amiga no es un método, pero puede ver lo privado.

#### Desafío
Hacé que la clase le dé permiso al operador.

#### Pasos
1. El operador `<<` no puede leer los datos privados de `Mapa`.
2. Dentro de la clase, debajo del constructor: `friend std::ostream& operator<<(std::ostream& os, const Mapa& m);`.
3. Tocá **Ejecutar**. Tiene que salir `Torre del reloj en (4, 7)`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

class Mapa {
public:
    Mapa(std::string lugar, int x, int y) : lugar_(lugar), x_(x), y_(y) {}

private:
    std::string lugar_;
    int x_;
    int y_;
};

std::ostream& operator<<(std::ostream& os, const Mapa& m)
{
    return os << m.lugar_ << " en (" << m.x_ << ", " << m.y_ << ")";
}

int main()
{
    Mapa a("Torre del reloj", 4, 7);
    Mapa b("Comedor", 1, 2);
    std::cout << a << "\n" << b << "\n";
    return 0;
}
```

#### Salida esperada
```
Torre del reloj en (4, 7)
Comedor en (1, 2)
```

#### Solución
```cpp
#include <iostream>
#include <string>

class Mapa {
public:
    Mapa(std::string lugar, int x, int y) : lugar_(lugar), x_(x), y_(y) {}
    friend std::ostream& operator<<(std::ostream& os, const Mapa& m);

private:
    std::string lugar_;
    int x_;
    int y_;
};

std::ostream& operator<<(std::ostream& os, const Mapa& m)
{
    return os << m.lugar_ << " en (" << m.x_ << ", " << m.y_ << ")";
}

int main()
{
    Mapa a("Torre del reloj", 4, 7);
    Mapa b("Comedor", 1, 2);
    std::cout << a << "\n" << b << "\n";
    return 0;
}
```

#### Al superarla
El operador ve los mapas; Lyn, no. Dice que es injusto. La caja sigue cerrada.

#### Imagen
- Una caja fuerte de bronce con mapas enrollados adentro y una rendija por donde sale una tira de papel con coordenadas.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) intenta espiar por la rendija.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) la aparta de un tirón.

### Micro-misión R02-N04-P4 · El vector del cartógrafo

```meta
lugar: La mesa del cartógrafo
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R02-N04-M1
```

#### Escena
En la mesa del cartógrafo, los recorridos son flechas que se suman.
—Quiero escribir `posicion + paso`, no una función con nombre largo —dice Lima.

#### Gheco sugiere
Dos formas de escribir operadores:

- **Como métodos**, los que cambian al objeto: `+=` y `-=`. Terminan con `return *this;` (el objeto mismo), para poder encadenar.
- **Como funciones libres**, los que arman uno nuevo: `+`, `-` y `*` por un número. El `*` va en los dos órdenes (`v * 2` y `2 * v`).

`bool operator==(const Vec2&) const = default;` le pide a C++ que compare campo por campo. Y `<<` para mostrar.

`std::boolalpha` hace que `cout` muestre `true` y `false` en lugar de `1` y `0`.

#### Desafío
Completá `struct Vec2` con `+=`, `-=` (métodos), `+`, `-`, `*` por un número en los
**dos órdenes** (funciones libres), `==` generado con `= default`, `largo()` y
`<<`. Partiendo de (2, 3), sumá 4 veces el paso (1.5, −0.5) mostrando cada posición;
después mostrá el recorrido, su largo, `2 * paso` y `paso * 2`, y comprobá con `==`
que la posición menos 4 pasos es el inicio.

**Para superarla:**
- `+` y `-` reutilizan `+=` y `-=`.
- `*` funciona con el número a la izquierda y a la derecha.
- `<<` devuelve el stream.

#### Pasos
1. `struct Vec2 { double x = 0; double y = 0; ... };` con `operator+=` y `operator-=` que cambian `x` e `y` y hacen `return *this;`.
2. Adentro también: `double largo() const { return std::hypot(x, y); }` y `bool operator==(const Vec2&) const = default;`.
3. Afuera: `Vec2 operator+(Vec2 a, const Vec2& b) { return a += b; }` y lo mismo con `-`.
4. Los dos `*`: `Vec2 operator*(const Vec2& v, double k) { return {v.x * k, v.y * k}; }` y `Vec2 operator*(double k, const Vec2& v) { return v * k; }`.
5. `std::ostream& operator<<(std::ostream& os, const Vec2& v)` → `return os << "(" << v.x << ", " << v.y << ")";`.
6. En `main`: `inicio{2, 3}`, `paso{1.5, -0.5}` y `pos = inicio`. Cuatro veces `pos += paso;` con `"Paso " << i << ": " << pos`. Después, los tres renglones de la salida (usá `std::boolalpha` y `pos - 4 * paso == inicio`).
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <cmath>
#include <iostream>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
Paso 1: (3.5, 2.5)
Paso 2: (5, 2)
Paso 3: (6.5, 1.5)
Paso 4: (8, 1)
Recorrido: (6, -2), largo 6.32456
Doble paso: (3, -1) = (3, -1)
¿Volvió al inicio? true
```

#### Solución
```cpp
// Mision 1 - El Vec2 del cartografo: suma, resta, escala, igualdad y <<.
#include <cmath>
#include <iostream>

struct Vec2 {
    double x = 0;
    double y = 0;

    Vec2& operator+=(const Vec2& o)
    {
        x += o.x;
        y += o.y;
        return *this;
    }

    Vec2& operator-=(const Vec2& o)
    {
        x -= o.x;
        y -= o.y;
        return *this;
    }

    double largo() const { return std::hypot(x, y); }

    bool operator==(const Vec2&) const = default;
};

Vec2 operator+(Vec2 a, const Vec2& b) { return a += b; }
Vec2 operator-(Vec2 a, const Vec2& b) { return a -= b; }
Vec2 operator*(const Vec2& v, double k) { return {v.x * k, v.y * k}; }
Vec2 operator*(double k, const Vec2& v) { return v * k; }

std::ostream& operator<<(std::ostream& os, const Vec2& v)
{
    return os << "(" << v.x << ", " << v.y << ")";
}

int main()
{
    Vec2 inicio{2, 3};
    Vec2 paso{1.5, -0.5};
    Vec2 pos = inicio;
    for (int i = 1; i <= 4; i++) {
        pos += paso;
        std::cout << "Paso " << i << ": " << pos << "\n";
    }
    Vec2 recorrido = pos - inicio;
    std::cout << "Recorrido: " << recorrido << ", largo " << recorrido.largo() << "\n";
    std::cout << "Doble paso: " << 2 * paso << " = " << paso * 2 << "\n";
    std::cout << std::boolalpha << "¿Volvió al inicio? " << (pos - 4 * paso == inicio) << "\n";
    return 0;
}
```

#### Al superarla
El recorrido vuelve exacto al inicio. Lima lo marca en el mapa con un alfiler.

#### Imagen
- Una mesa de cartógrafo con un mapa y flechas de colores trazadas en zigzag.
- Lima clava un alfiler; Bron traza una flecha con una regla.

### Micro-misión R02-N04-P5 · Fracciones con operadores

```meta
lugar: El banco de herramientas de Lima
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R02-N04-M2
```

#### Escena
Las fracciones de Lima ya se simplifican solas. Ahora quiere sumarlas y multiplicarlas como números.
—Y que un 3 se pueda sumar con un cuarto, sin hacer cuentas raras.

#### Gheco sugiere
Con un constructor `Fraccion(int num = 0, int den = 1)`, un entero se convierte solo en fracción: `3` pasa a ser `3/1`. Así `f + 3` funciona sin escribir nada más.

Un truco para no repetir cuentas: escribí primero `+=` y `*=` como métodos, y después `+` y `*` los usan (copiás y aplicás `+=`). Como las fracciones siempre están simplificadas, `==` puede comparar numerador y denominador directamente.

#### Desafío
Tomá la fracción siempre simplificada del nodo anterior y dale operadores: `+=`,
`*=`, `+`, `*`, `==` y `<<` (sin `/1` si el denominador es 1). Con un constructor
con valores por defecto (`Fraccion(int num = 0, int den = 1)`), un entero se
convierte en fracción. Mostrá: 1/2 + 1/3, 1/2 × 1/3, si 1/2 == 2/4, la suma
1/(1·2) + 1/(2·3) + 1/(3·4) + 1/(4·5) con un bucle, y 3 + 1/4.

**Para superarla:**
- La fracción sigue normalizada después de cada operación.
- `==` funciona porque las fracciones están normalizadas.

#### Pasos
1. `class Fraccion` como la del nodo anterior, con `Fraccion(int num = 0, int den = 1)` y el `normalizar()` privado.
2. `operator+=`: `num_ = num_ * o.den_ + o.num_ * den_;`, `den_ = den_ * o.den_;`, `normalizar();` y `return *this;`. `operator*=` igual, multiplicando.
3. `bool operator==(const Fraccion&) const = default;` y los getters `num()` y `den()`.
4. Afuera: `operator+` y `operator*` que usan `+=` y `*=`. `operator<<` muestra el numerador y, si `den() != 1`, `"/" << den()`.
5. En `main`: `a(1, 2)`, `b(1, 3)` y `c(2, 4)`, con los tres primeros renglones. La suma con un bucle: `suma += Fraccion(1, n * (n + 1));` para `n` de 1 a 4. Y `Fraccion(3) + Fraccion(1, 4)`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <numeric>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
1/2 + 1/3 = 5/6
1/2 * 1/3 = 1/6
1/2 == 1/2? true
1/2 + 1/6 + 1/12 + 1/20 = 4/5
3 + 1/4 = 13/4
```

#### Solución
```cpp
// Mision 2 - Fracciones con operadores: +, *, == y <<.
#include <iostream>
#include <numeric>

class Fraccion {
public:
    Fraccion(int num = 0, int den = 1) : num_(num), den_(den == 0 ? 1 : den) { normalizar(); }

    Fraccion& operator+=(const Fraccion& o)
    {
        num_ = num_ * o.den_ + o.num_ * den_;
        den_ = den_ * o.den_;
        normalizar();
        return *this;
    }

    Fraccion& operator*=(const Fraccion& o)
    {
        num_ *= o.num_;
        den_ *= o.den_;
        normalizar();
        return *this;
    }

    bool operator==(const Fraccion&) const = default;
    int num() const { return num_; }
    int den() const { return den_; }

private:
    void normalizar()
    {
        if (den_ < 0) {
            num_ = -num_;
            den_ = -den_;
        }
        int d = std::gcd(num_, den_);
        if (d > 1) {
            num_ /= d;
            den_ /= d;
        }
    }

    int num_;
    int den_;
};

Fraccion operator+(Fraccion a, const Fraccion& b) { return a += b; }
Fraccion operator*(Fraccion a, const Fraccion& b) { return a *= b; }

std::ostream& operator<<(std::ostream& os, const Fraccion& f)
{
    os << f.num();
    if (f.den() != 1) {
        os << "/" << f.den();
    }
    return os;
}

int main()
{
    Fraccion a(1, 2), b(1, 3), c(2, 4);
    std::cout << a << " + " << b << " = " << a + b << "\n";
    std::cout << a << " * " << b << " = " << a * b << "\n";
    std::cout << std::boolalpha << a << " == " << c << "? " << (a == c) << "\n";
    Fraccion suma;
    for (int n = 1; n <= 4; n++) {
        suma += Fraccion(1, n * (n + 1));
    }
    std::cout << "1/2 + 1/6 + 1/12 + 1/20 = " << suma << "\n";
    std::cout << "3 + 1/4 = " << Fraccion(3) + Fraccion(1, 4) << "\n";
    return 0;
}
```

#### Al superarla
La suma del bucle da 4/5 exacto. Lima la anota en el margen del plano.

#### Imagen
- Una pizarra con fracciones sumándose en cadena y un resultado subrayado.
- Lima escribe con tiza; Bron mira con la llave inglesa en la mano.

### Micro-misión R02-N04-P6 · El tablero de la estación

```meta
lugar: La estación de trenes
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R02-N04-M3
```

#### Escena
Lyn necesita el tablero de salidas de la estación ordenado por hora.
—Y decime cuánto hay entre el primero y el último. Para saber cuánto puedo dormir.

#### Gheco sugiere
Dos structs, cada uno con su `operator<`:

- `Hora` compara pasando todo a minutos. Su `<<` muestra con ceros adelante (`08:05`).
- `Salida` (hora y destino) compara por la hora.

Como `Salida` tiene `<`, `std::sort` ya sabe ordenarlas por horario.

#### Desafío
Cada línea de la entrada es una salida de tren: `HH:MM destino`. Escribí
`struct Hora` con `operator<` y `<<` (con ceros adelante), y `struct Salida` con su
propio `operator<` (por hora). Ordená con `std::sort` y mostrá el tablero. Al final,
mostrá cuánto tiempo hay entre la primera y la última salida.

**Para superarla:**
- `Hora` se muestra con `<<` como `07:05`.

#### Pasos
1. `struct Hora { int h = 0; int m = 0; }` con `minutos() const` → `h * 60 + m` y `operator<` que compara los minutos.
2. `operator<<` para `Hora`: `(t.h < 10 ? "0" : "") << t.h << ":" << (t.m < 10 ? "0" : "") << t.m`.
3. `struct Salida { Hora hora; std::string destino; }` con `operator<` → `hora < o.hora`.
4. En `main`: `std::vector<Salida> tablero;`, `Salida s;`, `char dos_puntos;` y `while (std::cin >> s.hora.h >> dos_puntos >> s.hora.m >> s.destino) tablero.push_back(s);`.
5. `std::sort(tablero.begin(), tablero.end());` y mostrá `x.hora << "  " << x.destino`.
6. La diferencia: `int total = tablero.back().hora.minutos() - tablero.front().hora.minutos();`, `Hora espera{total / 60, total % 60};` y `"Entre el primero y el último: " << espera`.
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

#### Entrada
```
14:30 Norte
07:05 Faro
21:10 Reloj
09:45 Vapor
07:40 Norte
```

#### Salida esperada
```
07:05  Faro
07:40  Norte
09:45  Vapor
14:30  Norte
21:10  Reloj
Entre el primero y el último: 14:05
```

#### Solución
```cpp
// Mision 3 - Los horarios de los trenes: operator< para ordenar y << para mostrar.
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Hora {
    int h = 0;
    int m = 0;

    int minutos() const { return h * 60 + m; }
    bool operator<(const Hora& o) const { return minutos() < o.minutos(); }
    bool operator==(const Hora&) const = default;
};

std::ostream& operator<<(std::ostream& os, const Hora& t)
{
    return os << (t.h < 10 ? "0" : "") << t.h << ":" << (t.m < 10 ? "0" : "") << t.m;
}

struct Salida {
    Hora hora;
    std::string destino;
    bool operator<(const Salida& o) const { return hora < o.hora; }
};

int main()
{
    std::vector<Salida> tablero;
    Salida s;
    char dos_puntos = ':';
    while (std::cin >> s.hora.h >> dos_puntos >> s.hora.m >> s.destino) {
        tablero.push_back(s);
    }
    std::sort(tablero.begin(), tablero.end());
    for (const Salida& x : tablero) {
        std::cout << x.hora << "  " << x.destino << "\n";
    }
    if (!tablero.empty()) {
        int total = tablero.back().hora.minutos() - tablero.front().hora.minutos();
        Hora espera{total / 60, total % 60};
        std::cout << "Entre el primero y el último: " << espera << "\n";
    }
    return 0;
}
```

#### Al superarla
El tablero queda ordenado. Lyn calcula la siesta y se va a dormir al banco de la estación.

#### Imagen
- Un tablero de salidas de una estación con horarios y destinos en placas de bronce.
- Lyn duerme en un banco con el cronómetro en la mano; Bron lee el tablero.

### Micro-misión R02-N04-P7 · Los complejos del apunte

```meta
lugar: La Sala de los Planos
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R02-N04-M4
```

#### Escena
Tesla trae el apunte de la cátedra con los números complejos.
—Las operaciones son amigas de la clase: pueden ver adentro. Probalas con varios pares.

#### Gheco sugiere
Los datos de `Complejo` son privados, y los operadores `+`, `-`, `*` y `==` son funciones **amigas**: se declaran adentro con `friend`.

Un complejo se escribe `a + bi`. Las cuentas:

- suma y resta, parte por parte;
- producto: `(a + bi)(c + di) = (ac − bd) + (ad + bc)i`.

`<<` muestra el signo de la parte imaginaria (`3 + 2i` o `1 - 4i`) y `>>` lee dos enteros.

En el código, `std::istream` es el tipo de una entrada (como `std::cin`), y `std::ostream`, el de una salida (como `std::cout`): `operator>>` recibe la entrada y la devuelve, para que se puedan encadenar.

#### Desafío
Escribí la clase `Complejo` (parte real e imaginaria, enteras y **privadas**) con los operadores `+`, `-`, `*` y `==` como funciones **amigas**, y también `<<` (que muestre `3 + 2i` o `1 - 4i`) y `>>` (que lea dos enteros).

El programa lee pares de complejos (cuatro enteros: real e imaginaria de `a`, real e imaginaria de `b`) hasta que se terminen, y por cada par muestra la suma, la resta, el producto y si son iguales.

Recordá: `(a + bi) * (c + di) = (ac - bd) + (ad + bc)i`.

**Para superarla:**
- Los datos son privados y no hay getters: los operadores son amigos.
- `<<` y `>>` devuelven el stream para poder encadenar.
- El signo de la parte imaginaria se muestra bien (`1 - 4i`, no `1 + -4i`).

#### Pasos
1. `class Complejo` con `int re_, im_;` privados y `Complejo(int re = 0, int im = 0)`.
2. Amigas dentro de la clase: `friend Complejo operator+(const Complejo& a, const Complejo& b) { return {a.re_ + b.re_, a.im_ + b.im_}; }`, y lo mismo con `-`.
3. El producto: `{a.re_ * b.re_ - a.im_ * b.im_, a.re_ * b.im_ + a.im_ * b.re_}`. `==` compara las dos partes.
4. `<<`: muestra `re_`; si `im_ < 0`, `" - " << -im_ << "i"`; si no, `" + " << im_ << "i"`. `>>` → `return is >> c.re_ >> c.im_;`.
5. En `main`: `Complejo a, b;` y `while (std::cin >> a >> b)` con los cuatro renglones (copialos de la salida).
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
3 2 1 -4
```

#### Salida esperada
```
(3 + 2i) + (1 - 4i) = 4 - 2i
(3 + 2i) - (1 - 4i) = 2 + 6i
(3 + 2i) * (1 - 4i) = 11 - 10i
Son distintos
```

#### Solución
```cpp
// Mision 4 - Los complejos del apunte: una clase con datos privados y operadores amigos.
#include <iostream>

class Complejo {
public:
    Complejo(int re = 0, int im = 0) : re_(re), im_(im) {}

    // Amigas: no son metodos (no tienen this), pero pueden leer re_ e im_.
    friend Complejo operator+(const Complejo& a, const Complejo& b) { return {a.re_ + b.re_, a.im_ + b.im_}; }
    friend Complejo operator-(const Complejo& a, const Complejo& b) { return {a.re_ - b.re_, a.im_ - b.im_}; }
    friend Complejo operator*(const Complejo& a, const Complejo& b)
    {
        return {a.re_ * b.re_ - a.im_ * b.im_, a.re_ * b.im_ + a.im_ * b.re_};
    }
    friend bool operator==(const Complejo& a, const Complejo& b) { return a.re_ == b.re_ && a.im_ == b.im_; }

    friend std::ostream& operator<<(std::ostream& os, const Complejo& c)
    {
        os << c.re_;
        if (c.im_ < 0) {
            return os << " - " << -c.im_ << "i";
        }
        return os << " + " << c.im_ << "i";
    }

    friend std::istream& operator>>(std::istream& is, Complejo& c) { return is >> c.re_ >> c.im_; }

private:
    int re_;
    int im_;
};

int main()
{
    Complejo a, b;
    while (std::cin >> a >> b) {
        std::cout << "(" << a << ") + (" << b << ") = " << a + b << "\n";
        std::cout << "(" << a << ") - (" << b << ") = " << a - b << "\n";
        std::cout << "(" << a << ") * (" << b << ") = " << a * b << "\n";
        std::cout << (a == b ? "Son iguales" : "Son distintos") << "\n";
    }
    return 0;
}
```

#### Al superarla
Todos los pares salen bien. Tesla subraya el producto en el apunte, «para el examen».

#### Imagen
- Un apunte abierto sobre una mesa de planos con fórmulas de números complejos.
- Tesla subraya una fórmula; Bron hace cuentas en un papel.

### Encargo R02-N04-E1 · Dinero sin errores

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Para no perder centavos, el almacén guarda el dinero **en centavos** (enteros).
Escribí `class Dinero` con un constructor `explicit` en centavos, una función
`static Dinero pesos(pesos, centavos)`, `+`, `-`, `*` por un entero,
`porcentaje(int)`, todas las comparaciones con `<=>` generado y `<<` que muestre
`$7501,50`. Calculá: 3 yerbas de $2500,50 y 2 paquetes de galletitas de $899,99,
un 15% de descuento, el total a pagar y el vuelto de $10000. Al final, mostrá que
con `double`, sumar 10 veces 0.1 **no** da exactamente 1.

#### Criterio de aprobación

- Guarda un `long long` de centavos.
- Usa `<=>` con `= default` para comparar.
- `<<` muestra siempre dos dígitos de centavos.

#### Salida esperada

```
Subtotal: $9301,48
Descuento 15%: $1395,22
A pagar: $7906,26
Paga con $10000,00, vuelto $2093,74
Alcanza.
Con double, 10 veces 0.1 == 1? no
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Dinero en centavos: sin errores de redondeo.
#include <iostream>

class Dinero {
public:
    explicit Dinero(long long centavos = 0) : centavos_(centavos) {}

    static Dinero pesos(long long p, int c = 0) { return Dinero(p * 100 + c); }

    Dinero& operator+=(const Dinero& o)
    {
        centavos_ += o.centavos_;
        return *this;
    }

    Dinero& operator-=(const Dinero& o)
    {
        centavos_ -= o.centavos_;
        return *this;
    }

    Dinero porcentaje(int pct) const { return Dinero(centavos_ * pct / 100); }
    long long centavos() const { return centavos_; }
    auto operator<=>(const Dinero&) const = default;

private:
    long long centavos_;
};

Dinero operator+(Dinero a, const Dinero& b) { return a += b; }
Dinero operator-(Dinero a, const Dinero& b) { return a -= b; }
Dinero operator*(const Dinero& d, int n) { return Dinero(d.centavos() * n); }

std::ostream& operator<<(std::ostream& os, const Dinero& d)
{
    long long c = d.centavos();
    if (c < 0) {
        os << "-";
        c = -c;
    }
    return os << "$" << c / 100 << "," << (c % 100 < 10 ? "0" : "") << c % 100;
}

int main()
{
    Dinero yerba = Dinero::pesos(2500, 50);
    Dinero galletitas = Dinero::pesos(899, 99);
    Dinero total = yerba * 3 + galletitas * 2;
    Dinero descuento = total.porcentaje(15);
    std::cout << "Subtotal: " << total << "\n";
    std::cout << "Descuento 15%: " << descuento << "\n";
    Dinero a_pagar = total - descuento;
    std::cout << "A pagar: " << a_pagar << "\n";
    Dinero pago = Dinero::pesos(10000);
    std::cout << "Paga con " << pago << ", vuelto " << pago - a_pagar << "\n";
    std::cout << (pago >= a_pagar ? "Alcanza." : "No alcanza.") << "\n";

    double suma = 0;
    for (int i = 0; i < 10; i++) {
        suma += 0.1;
    }
    std::cout << "Con double, 10 veces 0.1 == 1? " << (suma == 1.0 ? "si" : "no") << "\n";
    return 0;
}
```

### Prueba del sello

#### ¿Qué función llama C++ cuando escribís `a + b` con tus objetos?

`operator+(a, b)` (o `a.operator+(b)` si es un método).

#### ¿Por qué `operator+=` devuelve `Vec2&` y `*this`?

Porque modifica el objeto de la izquierda y lo devuelve para poder encadenar.

#### ¿Por qué `operator<<` recibe y devuelve `std::ostream&`?

Para escribir en ese stream y devolverlo, así se puede seguir encadenando `<<`.

#### ¿Qué genera `auto operator<=>(const T&) const = default;`?

Todas las comparaciones (`<`, `<=`, `>`, `>=`, `==`, `!=`), comparando campo por campo en orden.

#### ¿Qué es una función `friend`? ¿Tiene `this`?

Una función que no es método de la clase, pero puede leer lo privado porque la clase la declaró amiga. No tiene `this`: recibe los objetos como parámetros.

#### ¿Por qué `operator<<` no puede ser un método de tu clase?

Porque a la izquierda de `<<` va el `ostream` (`cout << c`), y un método tiene siempre su objeto a la izquierda.

#### ¿Qué necesita tu tipo para poder usar `std::sort(v.begin(), v.end())` sin comparador?

Un `operator<`.

### Soluciones (docente)

Nodo nuevo (no estaba en FullCursos): sobrecarga de operadores, necesaria para `Vec2` en las Sendas y para ordenar con la STL. Usa `= default` y `<=>` de C++20.

## R02-N05 · Composición

```meta
tipo: tema
padre: R02-N04
precio: 10
criatura: esqueleto
temas: poo.composicion
```

### Crónica

Tesla despliega el plano del Gran Reloj de la plaza. No es un dibujo enorme: es una lista. «Una caja. Un péndulo. Tres agujas. Un mecanismo de campanas.» Y cada cosa de la lista tiene su propio plano.

Bron dice que él haría el reloj de una sola pieza, «más firme». Lima le muestra lo que pasa cuando se rompe un pedazo de un reloj de una sola pieza: se tira el reloj entero.

—Nadie diseña un reloj de una pieza —dice {mentor}—. Se diseña con **piezas que ya existen**. Un reloj **tiene** un péndulo; no **es** un péndulo. Eso es composición, y es la forma más sana de construir cosas grandes.

### Objetivos

Construir clases que **contienen** objetos de otras clases (composición, relación
"tiene un"), delegar el trabajo en esas partes, entender el orden en que se
construyen y destruyen, y distinguir composición de herencia.

### Antes de empezar

- Clases, constructores y operadores (nodos anteriores).

### Explicación

#### "Tiene un"
Una clase puede tener como miembros **objetos de otras clases**:
```cpp
class Jugador {
    std::string nombre_;
    Vec2 pos_;            // un Jugador TIENE UNA posición
    Mochila mochila_;     // TIENE UNA mochila
};
```
Y una `Mochila` tiene un `std::vector<Item>`: la composición se arma en capas,
cada una con su responsabilidad.

#### Delegar
La clase de afuera no hace todo: le **pide** a sus partes.
```cpp
void Jugador::recoger(const Item& it) { mochila_.agregar(it); }
```
`Jugador` no sabe cómo guarda la mochila sus cosas; solo sabe pedirle que guarde
una. Si mañana la mochila cambia por dentro, `Jugador` no se entera. Cada clase
chica se prueba sola, y la grande es fácil de leer.

#### Construcción y destrucción
Al crear un objeto compuesto, **primero** se construyen sus miembros, en el
**orden en que están declarados**, y después corre el cuerpo del constructor. Para
pasarles parámetros, se usa la lista de inicialización:
```cpp
Reloj() : caja_("caja"), pendulo_("péndulo") { /* acá las partes ya existen */ }
```
Al destruirlo, al revés: primero el cuerpo del destructor, después los miembros en
orden inverso.

#### Composición o herencia
El nodo siguiente presenta la **herencia** ("es un"). Para elegir:
| Pregunta | Relación | Herramienta |
|---|---|---|
| ¿Un Jugador **es una** Mochila? No. ¿**Tiene** una? Sí. | tiene un | composición |
| ¿Un Guerrero **es una** Entidad del juego? Sí. | es un | herencia |

Una regla práctica es **preferir la composición**, porque es más flexible (se cambian las partes sin tocar todo) y más fácil de razonar. La herencia va solo cuando hay un «es un» real.

#### Partes que se prestan
A veces un objeto necesita **usar** otro sin ser su dueño (un Jugador que conoce el
Mapa, pero no lo contiene). Eso se hace guardando una referencia o un puntero, y
tiene sus peligros (¿qué pasa si el mapa muere antes?). Lo vas a ver con los
punteros inteligentes en la rama 3; por ahora, cada objeto **contiene** sus partes.

> **Si venís de C.** Es como un struct con otros structs adentro, pero cada parte
> trae sus métodos y se construye y destruye sola.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Composicion: un objeto que TIENE otros objetos adentro.
 *   un Jugador TIENE UNA posicion y TIENE UNA mochila; una Mochila TIENE muchos Item.
 */
#include <iostream>
#include <string>
#include <vector>

struct Vec2 {
    double x = 0;
    double y = 0;
};

struct Item {
    std::string nombre;
    int valor = 0;
};

class Mochila {
public:
    void agregar(const Item& it) { items_.push_back(it); }

    int valor_total() const
    {
        int total = 0;
        for (const Item& it : items_) {
            total += it.valor;
        }
        return total;
    }

    void listar() const
    {
        if (items_.empty()) {
            std::cout << "    (vacía)\n";
        }
        for (const Item& it : items_) {
            std::cout << "    - " << it.nombre << " (" << it.valor << ")\n";
        }
    }

private:
    std::vector<Item> items_;
};

class Jugador {
public:
    explicit Jugador(const std::string& nombre) : nombre_(nombre) {}

    // Jugador DELEGA en sus partes: mover toca la posicion, recoger la mochila.
    void mover(double dx, double dy)
    {
        pos_.x += dx;
        pos_.y += dy;
    }

    void recoger(const Item& it) { mochila_.agregar(it); }

    void ficha() const
    {
        std::cout << nombre_ << " en (" << pos_.x << ", " << pos_.y << ")\n";
        std::cout << "  mochila (valor " << mochila_.valor_total() << "):\n";
        mochila_.listar();
    }

private:
    std::string nombre_;
    Vec2 pos_;            // TIENE UNA posicion
    Mochila mochila_;     // TIENE UNA mochila
};

int main()
{
    Jugador lima("Lima");
    lima.ficha();
    lima.mover(3, 0);
    lima.mover(0, 2.5);
    lima.recoger({"Poción", 15});
    lima.recoger({"Llave de bronce", 0});
    lima.recoger({"Rubí", 120});
    lima.ficha();
    return 0;
}
```

### Salida esperada

```
Lima en (0, 0)
  mochila (valor 0):
    (vacía)
Lima en (3, 2.5)
  mochila (valor 135):
    - Poción (15)
    - Llave de bronce (0)
    - Rubí (120)
```

### ¿Para qué sirve?

Casi todo software se arma por composición: una `Factura` tiene un `Cliente` y muchas `Lineas`; un `Auto` de un simulador tiene `Motor`, `Ruedas` y `Tanque`; un personaje de un juego tiene `Salud`, `Inventario` y `Animacion`. Los motores de juegos modernos (Unity, Godot, Unreal) se basan en esta idea: una entidad es una colección de componentes.

### Errores habituales

**Esqueleto: una parte sin constructor por defecto.** Si `Pieza` necesita un
nombre, el constructor del `Reloj` tiene que dárselo en la lista de inicialización:
```
main.cpp:12:5: error: no matching function for call to ‘Pieza::Pieza()’
```

**Ogro: la clase «Dios».** Es un `Juego` que guarda 40 datos sueltos y tiene 60 métodos. Partilo en `Mapa`, `Jugador` y `Marcador`, cada uno con lo suyo.

**Ogro: herencia donde iba composición.** `class Jugador : public Mochila` compila,
pero dice que un jugador **es** una mochila: de golpe, `jugador.agregar(item)` y
todo lo de la mochila queda a la vista. Si la relación es "tiene", es un miembro.

**Troll: modificar la copia de una parte.** Un getter que devuelve la mochila **por
valor** (`Mochila mochila() const`) entrega una copia: agregarle cosas no cambia la
del jugador. Delegá con un método (`recoger`) en vez de exponer la parte.

### Micro-misión R02-N05-P1 · El reloj que delega

```meta
lugar: El Gran Reloj de la plaza
personajes: Bron, Tesla
carta: Composición | class Reloj { Pendulo pendulo_; }; · el reloj TIENE un péndulo · Reloj::tic() le pide el trabajo a pendulo_
recompensa: xp 10, oro 10
```

#### Escena
El Gran Reloj **tiene** un péndulo. Cada `tic` del reloj tendría que hacer oscilar el péndulo, pero el `tic` de Bron solo hace ruido: el péndulo nunca se entera.

#### Gheco sugiere
Un objeto puede tener **adentro** otro objeto, como un reloj que tiene un péndulo. Eso se llama **composición**.

El reloj no hace todo solo: le pide a su péndulo que haga su parte, llamando a su método (`pendulo_.oscilar()`). Eso es **delegar**: cada objeto se ocupa de lo suyo.

#### Desafío
Hacé que el reloj delegue en su péndulo.

#### Pasos
1. En el método del reloj, después de `std::cout << "[tic]";`, falta mover el péndulo.
2. Agregá `pendulo_.oscilar();`.
3. Tocá **Ejecutar**. Tiene que salir `Oscilaciones: 4`.

#### Código inicial
```cpp
#include <iostream>

class Pendulo {
public:
    void oscilar() { oscilaciones_++; }
    int oscilaciones() const { return oscilaciones_; }

private:
    int oscilaciones_ = 0;
};

class Reloj {
public:
    void tic()
    {
        std::cout << "[tic]";
    }
    int oscilaciones() const { return pendulo_.oscilaciones(); }

private:
    Pendulo pendulo_;
};

int main()
{
    Reloj r;
    for (int i = 0; i < 4; i++) {
        r.tic();
    }
    std::cout << "\nOscilaciones: " << r.oscilaciones() << "\n";
    return 0;
}
```

#### Salida esperada
```
[tic][tic][tic][tic]
Oscilaciones: 4
```

#### Solución
```cpp
#include <iostream>

class Pendulo {
public:
    void oscilar() { oscilaciones_++; }
    int oscilaciones() const { return oscilaciones_; }

private:
    int oscilaciones_ = 0;
};

class Reloj {
public:
    void tic()
    {
        std::cout << "[tic]";
        pendulo_.oscilar();
    }
    int oscilaciones() const { return pendulo_.oscilaciones(); }

private:
    Pendulo pendulo_;
};

int main()
{
    Reloj r;
    for (int i = 0; i < 4; i++) {
        r.tic();
    }
    std::cout << "\nOscilaciones: " << r.oscilaciones() << "\n";
    return 0;
}
```

#### Al superarla
Cuatro tics, cuatro oscilaciones. El Gran Reloj de la plaza vuelve a dar la hora.

#### Imagen
- El Gran Reloj de la plaza visto por dentro, con un péndulo enorme oscilando.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) escucha el tic con los ojos cerrados.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) empuja el péndulo.

### Micro-misión R02-N05-P2 · Primero la caja

```meta
lugar: El Gran Reloj de la plaza
personajes: Lima, Bron
carta: Orden de construcción | los miembros se construyen en el orden en que están DECLARADOS en la clase · se destruyen al revés
recompensa: xp 10, oro 10
```

#### Escena
Al armar el reloj, Lima quiere que primero se arme la caja y después el péndulo (si no, ¿dónde se cuelga?). En la clase de Bron, el péndulo está declarado arriba, y se arma primero.

#### Gheco sugiere
Cuando un objeto tiene otros adentro, esas partes se construyen **antes** que él, y en el orden en que están **escritas** en la clase (de arriba hacia abajo), no en el orden de la lista de inicialización.

Si querés que una parte se arme antes que otra, cambiá el orden de las declaraciones de los datos.

#### Desafío
Hacé que la caja se arme antes que el péndulo.

#### Pasos
1. Los miembros se arman en el orden en que están declarados.
2. Poné `Caja caja_;` arriba de `Pendulo pendulo_;`.
3. Tocá **Ejecutar**. Tiene que salir primero `se arma la caja`.

#### Código inicial
```cpp
#include <iostream>

struct Caja {
    Caja() { std::cout << "se arma la caja\n"; }
};

struct Pendulo {
    Pendulo() { std::cout << "se cuelga el pendulo\n"; }
};

class Reloj {
public:
    Reloj() { std::cout << "reloj listo\n"; }

private:
    Pendulo pendulo_;
    Caja caja_;
};

int main()
{
    Reloj r;
    return 0;
}
```

#### Salida esperada
```
se arma la caja
se cuelga el pendulo
reloj listo
```

#### Solución
```cpp
#include <iostream>

struct Caja {
    Caja() { std::cout << "se arma la caja\n"; }
};

struct Pendulo {
    Pendulo() { std::cout << "se cuelga el pendulo\n"; }
};

class Reloj {
public:
    Reloj() { std::cout << "reloj listo\n"; }

private:
    Caja caja_;
    Pendulo pendulo_;
};

int main()
{
    Reloj r;
    return 0;
}
```

#### Al superarla
Caja, péndulo, reloj listo. El péndulo por fin tiene de dónde colgarse.

#### Imagen
- Un reloj de pie a medio armar: la caja de madera lista y el péndulo esperando en el piso.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) cuelga el péndulo.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene la caja.

### Micro-misión R02-N05-P3 · El tablero de relojes

```meta
lugar: El Gran Reloj de la plaza
personajes: Bron, Tesla
carta: Tener muchos | class Tablero { std::vector<Reloj> relojes_; }; · el tablero recorre sus partes y suma lo de cada una
recompensa: xp 15, oro 15
```

#### Escena
El tablero de la plaza **tiene** varios relojes, y Tesla le pide a Bron el total de dientes de todo el tablero. El método `dientes` del tablero devuelve solo los del primer reloj.

#### Gheco sugiere
El tablero **tiene** un vector de relojes. Para el total, recorrés `relojes_` con un `for` de rango y sumás lo que devuelve el método `dientes()` de cada uno: cada reloj sabe calcular lo suyo.

#### Desafío
Completá el total del tablero.

#### Pasos
1. El total solo cuenta el primer reloj.
2. Cambialo por un bucle: `int total = 0;`, `for (const Reloj& r : relojes_) total += r.dientes();` y `return total;`.
3. Tocá **Ejecutar**. Tiene que salir `Dientes del tablero: 900`.

#### Código inicial
```cpp
#include <iostream>
#include <string>
#include <vector>

class Reloj {
public:
    Reloj(std::string nombre, int engranajes, int por_engranaje)
        : nombre_(nombre), engranajes_(engranajes), por_engranaje_(por_engranaje) {}
    int dientes() const { return engranajes_ * por_engranaje_; }

private:
    std::string nombre_;
    int engranajes_;
    int por_engranaje_;
};

class Tablero {
public:
    void agregar(const Reloj& r) { relojes_.push_back(r); }
    int dientes() const
    {
        return relojes_[0].dientes();
    }

private:
    std::vector<Reloj> relojes_;
};

int main()
{
    Tablero t;
    t.agregar(Reloj("Pared", 3, 40));
    t.agregar(Reloj("Torre", 12, 60));
    t.agregar(Reloj("Bolsillo", 5, 12));
    std::cout << "Dientes del tablero: " << t.dientes() << "\n";
    return 0;
}
```

#### Salida esperada
```
Dientes del tablero: 900
```

#### Solución
```cpp
#include <iostream>
#include <string>
#include <vector>

class Reloj {
public:
    Reloj(std::string nombre, int engranajes, int por_engranaje)
        : nombre_(nombre), engranajes_(engranajes), por_engranaje_(por_engranaje) {}
    int dientes() const { return engranajes_ * por_engranaje_; }

private:
    std::string nombre_;
    int engranajes_;
    int por_engranaje_;
};

class Tablero {
public:
    void agregar(const Reloj& r) { relojes_.push_back(r); }
    int dientes() const
    {
        int total = 0;
        for (const Reloj& r : relojes_) {
            total += r.dientes();
        }
        return total;
    }

private:
    std::vector<Reloj> relojes_;
};

int main()
{
    Tablero t;
    t.agregar(Reloj("Pared", 3, 40));
    t.agregar(Reloj("Torre", 12, 60));
    t.agregar(Reloj("Bolsillo", 5, 12));
    std::cout << "Dientes del tablero: " << t.dientes() << "\n";
    return 0;
}
```

#### Al superarla
Novecientos dientes. Tesla le muestra a Bron que no hizo falta abrir ningún reloj: cada uno sabía lo suyo.

#### Imagen
- Un tablero de bronce en la plaza con tres relojes de distinto tamaño.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) suma con el compás en el aire.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) mira el tablero.

### Micro-misión R02-N05-P4 · La tienda del taller

```meta
lugar: El mercado de la Ciudadela
personajes: Bron, Gheco, Oto
recompensa: xp 10, monedas 4
antes: R02-N05-M1
```

#### Escena
Oto abre una tienda de piezas al lado del comedor. Tiene un depósito, una caja y muy poca paciencia.
—Que la tienda se encargue. Yo cocino.

#### Gheco sugiere
Tres clases que trabajan juntas. `Tienda` **tiene** un `Deposito` y una `Caja` (son datos suyos) y les **delega**:

- `Deposito` guarda los productos y sabe sacar del stock (y avisa si no hay);
- `Caja` anota las ventas y suma la plata;
- `Tienda::vender` le pide al depósito y, solo si se pudo, se lo anota a la caja.

#### Desafío
Escribí tres clases: `Deposito` (un vector de productos con nombre, stock y precio;
`sacar(nombre, cantidad)` devuelve el precio total o −1 si no puede), `Caja`
(acumula ventas y total) y `Tienda`, que **tiene** un depósito y una caja y
**delega** en ellos. Cargá engranaje (10 u., $350), resorte (50, $25) y válvula
(3, $1200). Cada línea de la entrada es una venta `producto cantidad`. Al final,
el cierre: ventas, total y stock.

**Para superarla:**
- `Tienda` no guarda productos ni dinero: delega en `Deposito` y `Caja`.
- Las ventas imposibles no cambian nada.

#### Pasos
1. `struct Producto { std::string nombre; int stock = 0; int precio = 0; };`.
2. `class Deposito` con un `std::vector<Producto>`, `cargar(p)` y `int sacar(nombre, cantidad)`: si lo encuentra y alcanza, resta y devuelve `p.precio * cantidad`; si no, `-1`. Agregá `listar() const` → `"  " << nombre << ": " << stock`.
3. `class Caja` con `total_` y `ventas_`, `cobrar(int monto)` y los getters.
4. `class Tienda` con un `Deposito` y una `Caja` privados. `vender(nombre, cantidad)`: `int monto = deposito_.sacar(...)`. Si es negativo, `"No se puede vender "`; si no, `caja_.cobrar(monto)` y `"Vendido: "` (copiá los textos). `cierre()` muestra ventas, total y el stock.
5. En `main`: cargá los tres productos, leé `while (std::cin >> nombre >> cantidad)` y vendé. Al final, `tienda.cierre();`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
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
engranaje 4
valvula 5
resorte 20
valvula 3
tuerca 1
engranaje 6
```

#### Salida esperada
```
Vendido: 4 engranaje por $1400
No se puede vender 5 valvula
Vendido: 20 resorte por $500
Vendido: 3 valvula por $3600
No se puede vender 1 tuerca
Vendido: 6 engranaje por $2100
Cierre: 4 ventas, $7600
  engranaje: 0
  resorte: 30
  valvula: 0
```

#### Solución
```cpp
// Mision 1 - La tienda del taller: Tienda TIENE un Deposito y una Caja.
#include <iostream>
#include <string>
#include <vector>

struct Producto {
    std::string nombre;
    int stock = 0;
    int precio = 0;
};

class Deposito {
public:
    void cargar(const Producto& p) { productos_.push_back(p); }

    // Devuelve el precio total si pudo sacar la cantidad, o -1 si no.
    int sacar(const std::string& nombre, int cantidad)
    {
        for (Producto& p : productos_) {
            if (p.nombre == nombre) {
                if (cantidad <= 0 || cantidad > p.stock) {
                    return -1;
                }
                p.stock -= cantidad;
                return p.precio * cantidad;
            }
        }
        return -1;
    }

    void listar() const
    {
        for (const Producto& p : productos_) {
            std::cout << "  " << p.nombre << ": " << p.stock << "\n";
        }
    }

private:
    std::vector<Producto> productos_;
};

class Caja {
public:
    void cobrar(int monto)
    {
        total_ += monto;
        ventas_++;
    }

    int total() const { return total_; }
    int ventas() const { return ventas_; }

private:
    int total_ = 0;
    int ventas_ = 0;
};

class Tienda {
public:
    void cargar(const Producto& p) { deposito_.cargar(p); }

    void vender(const std::string& nombre, int cantidad)
    {
        int monto = deposito_.sacar(nombre, cantidad);
        if (monto < 0) {
            std::cout << "No se puede vender " << cantidad << " " << nombre << "\n";
            return;
        }
        caja_.cobrar(monto);
        std::cout << "Vendido: " << cantidad << " " << nombre << " por $" << monto << "\n";
    }

    void cierre() const
    {
        std::cout << "Cierre: " << caja_.ventas() << " ventas, $" << caja_.total() << "\n";
        deposito_.listar();
    }

private:
    Deposito deposito_;
    Caja caja_;
};

int main()
{
    Tienda tienda;
    tienda.cargar({"engranaje", 10, 350});
    tienda.cargar({"resorte", 50, 25});
    tienda.cargar({"valvula", 3, 1200});
    std::string nombre;
    int cantidad = 0;
    while (std::cin >> nombre >> cantidad) {
        tienda.vender(nombre, cantidad);
    }
    tienda.cierre();
    return 0;
}
```

#### Al superarla
El cierre del día cuadra al centavo. Oto vuelve a la cocina silbando.

#### Imagen
- Una tienda chiquita con estantes de engranajes y resortes, al lado de la puerta de un comedor.
- Oto (cocinero grandote de bigote de manubrio) cobra con el cucharón en la otra mano; Bron repone un estante.

### Micro-misión R02-N05-P5 · El tren de carga

```meta
lugar: La estación de trenes
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R02-N05-M2
```

#### Escena
Tesla arma un tren de carga con vagones de carbón, agua y hierro.
—Cada carga va a los vagones de su tipo, en orden. Lo que no entre, avisalo.

#### Gheco sugiere
`Vagon::cargar(t)` carga lo que entra en su capacidad libre y **devuelve lo que sobró**.

`Tren` tiene un vector de vagones. `Tren::cargar(tipo, t)` recorre los vagones de ese tipo y le pasa a cada uno lo que sobró del anterior, hasta que no sobre nada. Si al final sigue sobrando, no entró todo.

#### Desafío
Escribí `class Vagon` (tipo, capacidad y carga; `cargar(t)` carga lo que entra y
devuelve lo que sobró) y `class Tren`, que tiene un vector de vagones.
`Tren::cargar(tipo, t)` reparte la carga entre los vagones de ese tipo, en orden, y
devuelve lo que no entró. El tren tiene vagones de carbón (30), agua (20), carbón
(30) y hierro (40). Cada línea de la entrada es una carga `tipo toneladas`.
Mostrá cada carga (y lo que no entró) y el informe final.

**Para superarla:**
- `Tren` recorre sus vagones por referencia para cargarlos.
- La carga que no entra en un vagón pasa al siguiente del mismo tipo.

#### Pasos
1. `class Vagon` con tipo, capacidad y `int carga_ = 0`. `int cargar(int toneladas)`: `int entra = std::min(toneladas, capacidad_ - carga_);`, sumalo y `return toneladas - entra;`.
2. Getters `tipo()`, `carga()` y `capacidad()`.
3. `class Tren` con nombre y `std::vector<Vagon>`, `enganchar(v)` e `int cargar(tipo, toneladas)`: `for (Vagon& v : vagones_)` y, si es del tipo y queda carga, `toneladas = v.cargar(toneladas);`. Devolvé lo que quedó.
4. `informe() const`: el nombre, cada vagón con `"  vagón " << i + 1 << " (" << tipo << "): " << carga << "/" << capacidad` y el total.
5. En `main`: `Tren tren("El Carbonero");` con carbón 30, agua 20, carbón 30 y hierro 40. Leé las cargas, mostrá cada una y, si sobró, `": no entraron " << sobra << " t"`. Al final, `tren.informe();`.
6. Tocá **Ejecutar** y compará.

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

#### Entrada
```
carbon 45
agua 25
hierro 10
carbon 20
madera 5
```

#### Salida esperada
```
Carga de 45 t de carbon
Carga de 25 t de agua: no entraron 5 t
Carga de 10 t de hierro
Carga de 20 t de carbon: no entraron 5 t
Carga de 5 t de madera: no entraron 5 t
El Carbonero:
  vagón 1 (carbon): 30/30
  vagón 2 (agua): 20/20
  vagón 3 (carbon): 30/30
  vagón 4 (hierro): 10/40
  total: 90 t
```

#### Solución
```cpp
// Mision 2 - El tren de carga: un Tren TIENE Vagones, cada uno con su capacidad.
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

class Vagon {
public:
    Vagon(const std::string& tipo, int capacidad) : tipo_(tipo), capacidad_(capacidad) {}

    // Carga lo que entra y devuelve lo que sobro.
    int cargar(int toneladas)
    {
        int entra = std::min(toneladas, capacidad_ - carga_);
        carga_ += entra;
        return toneladas - entra;
    }

    const std::string& tipo() const { return tipo_; }
    int carga() const { return carga_; }
    int capacidad() const { return capacidad_; }

private:
    std::string tipo_;
    int capacidad_;
    int carga_ = 0;
};

class Tren {
public:
    explicit Tren(const std::string& nombre) : nombre_(nombre) {}

    void enganchar(const Vagon& v) { vagones_.push_back(v); }

    // Reparte la carga en los vagones del tipo pedido, en orden. Devuelve lo que no entro.
    int cargar(const std::string& tipo, int toneladas)
    {
        for (Vagon& v : vagones_) {
            if (v.tipo() == tipo && toneladas > 0) {
                toneladas = v.cargar(toneladas);
            }
        }
        return toneladas;
    }

    void informe() const
    {
        int total = 0;
        std::cout << nombre_ << ":\n";
        for (std::size_t i = 0; i < vagones_.size(); i++) {
            const Vagon& v = vagones_[i];
            std::cout << "  vagón " << i + 1 << " (" << v.tipo() << "): " << v.carga() << "/" << v.capacidad() << "\n";
            total += v.carga();
        }
        std::cout << "  total: " << total << " t\n";
    }

private:
    std::string nombre_;
    std::vector<Vagon> vagones_;
};

int main()
{
    Tren tren("El Carbonero");
    tren.enganchar(Vagon("carbon", 30));
    tren.enganchar(Vagon("agua", 20));
    tren.enganchar(Vagon("carbon", 30));
    tren.enganchar(Vagon("hierro", 40));
    std::string tipo;
    int toneladas = 0;
    while (std::cin >> tipo >> toneladas) {
        int sobra = tren.cargar(tipo, toneladas);
        std::cout << "Carga de " << toneladas << " t de " << tipo;
        if (sobra > 0) {
            std::cout << ": no entraron " << sobra << " t";
        }
        std::cout << "\n";
    }
    tren.informe();
    return 0;
}
```

#### Al superarla
El tren sale cargado y con el informe en la mano. Tesla le hace sonar el silbato.

#### Imagen
- Un tren de vagones de bronce cargados de carbón, barriles de agua y hierro, saliendo de una estación.
- Tesla tira de la cuerda del silbato; Bron sube el último barril.

### Micro-misión R02-N05-P6 · El orden del reloj

```meta
lugar: El Gran Reloj de la plaza
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R02-N05-M3
```

#### Escena
Lima arma el Gran Reloj de la plaza pieza por pieza: la caja, el péndulo, las agujas.
—Antes de ejecutarlo, escribí en qué orden se arma y en qué orden se apaga.

#### Gheco sugiere
Las partes de un objeto se construyen en el orden en que están **declaradas** en la clase, aunque la lista de inicialización las nombre en otro orden. Y se destruyen al revés: la última en armarse es la primera en desarmarse.

Si la lista está en otro orden, `-Wall` avisa con una advertencia: ordenala igual que las declaraciones para que no confunda.

#### Desafío
Escribí `class Pieza`, que avisa cuando se arma y cuando se desarma, y
`class Reloj`, que tiene tres piezas (caja, péndulo y agujas, declaradas en ese
orden) y avisa cuando está listo y cuando se apaga. Creá un reloj dentro de un
bloque y observá el orden. **Antes de ejecutar**, escribí el orden que esperás.

Después, probá cambiar el orden de la lista de inicialización (sin cambiar el de
las declaraciones): ¿cambia algo? ¿Qué dice `-Wall`?

**Para superarla:**
- Las piezas se pasan por la lista de inicialización.

#### Pasos
1. `class Pieza` con `explicit Pieza(const std::string& nombre)` que muestra `"  arma "` y un destructor que muestra `"  desarma "`.
2. `class Reloj` con tres piezas privadas, en este orden: `caja_`, `pendulo_` y `agujas_`.
3. Constructor: `Reloj() : caja_("caja"), pendulo_("péndulo"), agujas_("agujas") { std::cout << "  el reloj está listo\n"; }`. Destructor: `"  se apaga el reloj\n"`.
4. En `main`: `"Construir:\n"`, un bloque `{ Reloj r; std::cout << "Destruir:\n"; }`.
5. Antes de ejecutar, anotá el orden que esperás.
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

#### Salida esperada
```
Construir:
  arma caja
  arma péndulo
  arma agujas
  el reloj está listo
Destruir:
  se apaga el reloj
  desarma agujas
  desarma péndulo
  desarma caja
```

#### Solución
```cpp
// Mision 3 - El orden de construccion en la composicion.
#include <iostream>
#include <string>

class Pieza {
public:
    explicit Pieza(const std::string& nombre) : nombre_(nombre) { std::cout << "  arma " << nombre_ << "\n"; }
    ~Pieza() { std::cout << "  desarma " << nombre_ << "\n"; }

private:
    std::string nombre_;
};

class Reloj {
public:
    Reloj() : caja_("caja"), pendulo_("péndulo"), agujas_("agujas")
    {
        std::cout << "  el reloj está listo\n";
    }

    ~Reloj() { std::cout << "  se apaga el reloj\n"; }

private:
    Pieza caja_;          // se construyen en ESTE orden (el de la declaracion)
    Pieza pendulo_;
    Pieza agujas_;
};

int main()
{
    std::cout << "Construir:\n";
    {
        Reloj r;
        std::cout << "Destruir:\n";
    }
    return 0;
}
```

#### Al superarla
El reloj se arma y se apaga en el orden que Bron escribió. Lima le pone una estrella en el papel.

#### Imagen
- Un reloj de plaza enorme a medio armar, con la caja, el péndulo y las agujas a la vista.
- Lima ajusta el péndulo; Bron sostiene una aguja.

### Encargo R02-N05-E1 · La factura del mayorista

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Un `Pedido` **tiene** un `Cliente` (nombre y si es mayorista) y un vector de
`Linea` (producto, cantidad, precio; con `subtotal()`). Los mayoristas tienen 10%
de descuento sobre el total. La primera línea de la entrada es el cliente
(`nombre minorista|mayorista`) y las siguientes, las líneas del pedido. Imprimí la
factura en columnas con 2 decimales.

#### Criterio de aprobación

- El pedido se construye con su cliente.
- El total se calcula a partir de las líneas.
- El descuento depende del cliente.

#### Entrada de ejemplo

```
Ferreteria mayorista
tornillos 200 12.5
tuercas 150 8
llaves 3 4500
```

#### Salida esperada

```
Cliente: Ferreteria (mayorista)
tornillos    200   2500.00
tuercas      150   1200.00
llaves         3  13500.00
TOTAL             15480.00
```

#### Solución de referencia

```cpp
// Encargo del Gremio - La factura: un Pedido TIENE un Cliente y muchas lineas.
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

struct Cliente {
    std::string nombre;
    bool mayorista = false;
};

struct Linea {
    std::string producto;
    int cantidad = 0;
    double precio = 0;
    double subtotal() const { return cantidad * precio; }
};

class Pedido {
public:
    explicit Pedido(const Cliente& c) : cliente_(c) {}

    void agregar(const Linea& l) { lineas_.push_back(l); }

    double total() const
    {
        double t = 0;
        for (const Linea& l : lineas_) {
            t += l.subtotal();
        }
        return cliente_.mayorista ? t * 0.9 : t;
    }

    void imprimir() const
    {
        std::cout << "Cliente: " << cliente_.nombre << (cliente_.mayorista ? " (mayorista)" : "") << "\n";
        for (const Linea& l : lineas_) {
            std::cout << std::left << std::setw(12) << l.producto << std::right << std::setw(4) << l.cantidad
                      << std::setw(10) << l.subtotal() << "\n";
        }
        std::cout << std::left << std::setw(16) << "TOTAL" << std::right << std::setw(10) << total() << "\n";
    }

private:
    Cliente cliente_;
    std::vector<Linea> lineas_;
};

int main()
{
    std::cout << std::fixed << std::setprecision(2);
    std::string nombre, tipo;
    std::cin >> nombre >> tipo;
    Pedido pedido({nombre, tipo == "mayorista"});
    Linea l;
    while (std::cin >> l.producto >> l.cantidad >> l.precio) {
        pedido.agregar(l);
    }
    pedido.imprimir();
    return 0;
}
```

#### Pruebas

##### Minorista
```entrada
Kiosco minorista
alfajores 24 950
gaseosa 6 1800.5
```
```salida
Cliente: Kiosco
alfajores     24  22800.00
gaseosa        6  10803.00
TOTAL             33603.00
```

##### Mayorista con una sola línea
```entrada
Mayorista mayorista
cable 1000 0.75
```
```salida
Cliente: Mayorista (mayorista)
cable       1000    750.00
TOTAL               675.00
```

### Prueba del sello

#### ¿Qué relación modela la composición? ¿Y la herencia?

La composición, "tiene un"; la herencia, "es un".

#### ¿En qué orden se construyen los miembros de una clase?

En el orden en que están declarados, antes del cuerpo del constructor.

#### ¿Qué significa que `Jugador` "delegue" en su mochila?

Que para guardar un objeto le pide a su mochila que lo haga, en vez de hacerlo él.

#### ¿Por qué conviene preferir composición?

Porque es más flexible: las partes se cambian y se prueban por separado, sin exponer todo.

### Soluciones (docente)

Material original: `03-C++/10-Composicion`, con prácticas nuevas fuera del juego (tienda, tren, factura).

## R02-N06 · Herencia

```meta
tipo: tema
padre: R02-N05
precio: 10
criatura: esqueleto
temas: poo.herencia
```

### Crónica

En el archivo de planos hay una carpeta que dice «Autómata» y, adentro, otras más finas: «de carga», «guardián», «jardinero». Y una que dice «pato»: un autómata que vuela **y** nada, con dos carpetas madre.

Bron abre la del pato y le pregunta a Tesla si hace falta. —No —dice Tesla—. Pero quedó lindo. —Lima anota que la herencia múltiple se usa poco y con cuidado.

—No redibujo el esqueleto cada vez —dice {mentor}—. El autómata de carga **es un** autómata, con brazos más fuertes: heredo el plano base y le agrego lo que le falta. Y decido qué de lo heredado sigue a la vista de todos.

### Objetivos

Crear clases **derivadas** que reutilizan una clase **base** (relación "es un"):
llamar al constructor de la base, usar `protected`, agregar datos y métodos,
redefinir un método y llamar a la versión de la base, entender el orden de
construcción y destrucción, la tabla de accesos de la herencia `public`,
`protected` y `private`, y la herencia múltiple.

### Antes de empezar

- Clases, constructores, encapsulamiento y composición (nodos anteriores).

### Explicación

#### "Es un"
```cpp
class Entidad { ... };                  // la base: lo común
class Heroe : public Entidad { ... };   // Heroe ES UNA Entidad
class Enemigo : public Entidad { ... }; // Enemigo ES UNA Entidad
```
`Heroe` **hereda** todo lo público de `Entidad`: puede llamar a `recibir_dano()`,
`vivo()`, `estado()` sin escribirlos de nuevo. Y agrega lo suyo (maná,
experiencia). El `public` de `: public Entidad` dice que lo público de la base
sigue siendo público en la derivada: es el que se usa casi siempre.

#### El constructor de la base
La parte de `Entidad` que hay dentro de un `Heroe` se construye con el constructor
de `Entidad`, y se lo llama **en la lista de inicialización**:
```cpp
Heroe(const std::string& nombre)
    : Entidad(nombre, 120, 18),   // primero, la base
      mana_(50)                   // después, lo propio
{}
```
El orden es **primero la base**, después los miembros propios y después el cuerpo. Al destruir es al revés: primero la derivada y al final la base.

#### `protected`
| Acceso | Desde la propia clase | Desde una derivada | Desde afuera |
|---|---|---|---|
| `public` | sí | sí | sí |
| `protected` | sí | **sí** | no |
| `private` | sí | **no** | no |

Si `Heroe` necesita tocar `ataque_` para subir de nivel, `ataque_` tiene que ser
`protected` en `Entidad`. Usalo con cuidado: lo `protected` es parte de lo que las
derivadas pueden romper. Si alcanza con métodos, mejor.

#### Redefinir un método y usar el de la base
Una derivada puede escribir un método con el mismo nombre que uno de la base. Para
reutilizar la versión de la base, se la nombra con `Base::`:
```cpp
void Enemigo::estado() const
{
    Entidad::estado();                 // lo que ya hacía la base
    std::cout << ", oro " << oro_;     // y lo propio
}
```

#### Varios niveles
Una derivada puede ser base de otra: `Jefe : Enemigo : Entidad`. Un `Jefe` es un
`Enemigo` y también es una `Entidad`.

#### Herencia `public`, `protected` y `private`
El `public` de `class Heroe : public Entidad` también se puede cambiar. Dice **cómo quedan en la derivada** los miembros que vienen de la base. Es la tabla del apunte de la cátedra:

| En la base es… | con `: public Base` queda | con `: protected Base` queda | con `: private Base` queda |
|---|---|---|---|
| `public` | `public` | `protected` | `private` |
| `protected` | `protected` | `protected` | `private` |
| `private` | inaccesible | inaccesible | inaccesible |

Se lee así: el tipo de herencia es un **techo**. Nada queda más abierto que eso, y lo privado de la base nunca se ve desde la derivada (está adentro del objeto, pero solo lo tocan los métodos de la base).

```cpp
class Motor { public: void arrancar(); };
class Auto : private Motor {             // Auto USA un Motor, pero no ES un Motor para los de afuera
public:
    void andar() { arrancar(); }         // adentro de Auto, arrancar() se puede usar
};
Auto a;
a.andar();        // bien
a.arrancar();     // error: 'arrancar' es private dentro de Auto
```
- Si no escribís nada, `class` hereda **`private`** y `struct` hereda **`public`**. Por eso conviene escribirlo siempre.
- Casi siempre se usa `public` (la relación "es un"). Con `private` lo de afuera no puede tratar a un `Auto` como un `Motor`: para "usa un" casi siempre es más claro un **miembro** (composición, el nodo anterior).

#### Herencia múltiple
Una clase puede tener **varias** bases, separadas con comas:
```cpp
class Volador { public: void volar() const; };
class Nadador { public: void nadar() const; };
class Pato : public Volador, public Nadador { };    // un Pato vuela y nada
```
Las bases se construyen en el orden en que están escritas (`Volador`, después `Nadador`). Si dos bases tienen un método con el mismo nombre, hay que decir cuál: `p.Volador::mover()`. Se usa poco (y con cuidado): lo más común es una base con datos y otras que solo piden métodos, como las interfaces de Java.

#### Una limitación (que resuelve el nodo siguiente)
Sin nada más, cuando una función recibe una `Entidad&` y llama a `estado()`, se
ejecuta **siempre** la versión de `Entidad`, aunque el objeto sea un `Enemigo`. Para
que se elija la versión **del tipo real** hace falta `virtual`: eso es el
**polimorfismo**, el próximo nodo.

> **Si venís de C.** En C se imitaba poniendo el struct base como primer campo y
> casteando punteros a mano. En C++ es parte del lenguaje, y el compilador controla
> los tipos.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Herencia: una clase derivada REUTILIZA una base y agrega lo suyo.
 *   Entidad            <- lo comun a todo lo que vive y pelea
 *     |-- Heroe        <- agrega: mana y experiencia
 *     |-- Enemigo      <- agrega: oro que suelta
 */
#include <algorithm>
#include <iostream>
#include <string>

class Entidad {
public:
    Entidad(const std::string& nombre, int vida, int ataque)
        : nombre_(nombre), vida_(vida), vida_max_(vida), ataque_(ataque)
    {
    }

    void recibir_dano(int n)
    {
        vida_ = std::max(0, vida_ - n);
    }

    bool vivo() const { return vida_ > 0; }
    const std::string& nombre() const { return nombre_; }
    int ataque() const { return ataque_; }

    void estado() const
    {
        std::cout << "  " << nombre_ << ": vida " << vida_ << "/" << vida_max_ << ", ataque " << ataque_ << "\n";
    }

protected:            // como private, pero las derivadas SI lo ven
    std::string nombre_;
    int vida_;
    int vida_max_;
    int ataque_;
};

// Heroe ES UNA Entidad, con mana y experiencia.
class Heroe : public Entidad {
public:
    explicit Heroe(const std::string& nombre)
        : Entidad(nombre, 120, 18),       // primero se construye la parte de Entidad
          mana_(50)
    {
    }

    void ganar_exp(int n)
    {
        exp_ += n;
        while (exp_ >= 100) {
            exp_ -= 100;
            subir_nivel();
        }
    }

    int exp() const { return exp_; }

private:
    void subir_nivel()
    {
        ataque_ += 3;                     // protected: la derivada lo puede tocar
        vida_max_ += 20;
        vida_ = vida_max_;
        std::cout << "  ¡" << nombre_ << " sube de nivel! ataque " << ataque_ << "\n";
    }

    int mana_;
    int exp_ = 0;
};

// Enemigo ES UNA Entidad, que suelta oro.
class Enemigo : public Entidad {
public:
    Enemigo(const std::string& nombre, int vida, int ataque, int oro)
        : Entidad(nombre, vida, ataque), oro_(oro)
    {
    }

    int oro() const { return oro_; }

private:
    int oro_;
};

int main()
{
    Heroe lima("Lima");
    Enemigo goblin("Goblin", 30, 9, 12);
    lima.estado();             // metodo heredado de Entidad
    goblin.estado();

    std::cout << "\nLima golpea al Goblin por " << lima.ataque() << ", dos veces:\n";
    goblin.recibir_dano(lima.ataque());
    goblin.recibir_dano(lima.ataque());
    goblin.estado();

    if (!goblin.vivo()) {
        std::cout << "\nGoblin derrotado: suelta " << goblin.oro() << " de oro.\n";
        lima.ganar_exp(80);
        lima.ganar_exp(50);
    }
    std::cout << "\nLima (exp " << lima.exp() << "):\n";
    lima.estado();
    return 0;
}
```

### Salida esperada

```
  Lima: vida 120/120, ataque 18
  Goblin: vida 30/30, ataque 9

Lima golpea al Goblin por 18, dos veces:
  Goblin: vida 0/30, ataque 9

Goblin derrotado: suelta 12 de oro.
  ¡Lima sube de nivel! ataque 21

Lima (exp 30):
  Lima: vida 140/140, ataque 21
```

### ¿Para qué sirve?

La herencia organiza familias de cosas que comparten comportamiento: tipos de cuentas bancarias (caja de ahorro, cuenta corriente), empleados con distintas formas de cobrar, vehículos, figuras geométricas, enemigos de un juego. Los frameworks la usan muchísimo: en Qt, cada ventana hereda de `QWidget`; en un motor de juegos, cada objeto hereda de una clase base de la escena.

### Errores habituales

**Esqueleto: la base no tiene constructor sin parámetros.** Si la derivada no
llama al constructor de la base, C++ busca uno vacío:
```
main.cpp:3:34: error: no matching function for call to ‘Entidad::Entidad()’
main.cpp:2:19: note: candidate: ‘Entidad::Entidad(const std::string&)’
```
Llamalo en la lista de inicialización.

**Esqueleto: tocar algo `private` de la base.**
```
main.cpp:2:55: error: ‘int Entidad::vida_’ is private within this context
```
Si la derivada lo necesita, `protected` (o, mejor, un método de la base).

**Esqueleto: tocar algo `protected` desde afuera.**
```
main.cpp:3:28: error: ‘int Entidad::vida_’ is protected within this context
```

**Ogro: herencia donde iba composición.** `class Auto : public Motor` dice que un
auto **es** un motor. Si la frase "X es un Y" suena rara, es composición.

**Ogro: redefinir y olvidar la base.** Una `Jefe::recibir_dano` que no llama a
`Entidad::recibir_dano` y resta la vida a mano puede saltearse las reglas de la base
(como no bajar de 0).

### Micro-misión R02-N06-P1 · Primero el esqueleto

```meta
lugar: El archivo de planos
personajes: Bron, Tesla
carta: Constructor de la base | AutomataCarga(std::string n) : Automata(n, 100) {} · la base se construye primero, en la lista de inicialización
recompensa: xp 10, oro 10
```

#### Escena
El autómata de carga **es un** autómata, con brazos más fuertes. Bron escribió la clase derivada, pero el Taller se queja: el autómata base no tiene constructor sin datos, y nadie le pasa el nombre ni la batería.

#### Gheco sugiere
La **herencia** permite crear una clase nueva a partir de otra: la **derivada** recibe todo lo de la **base** y le agrega lo suyo.

```cpp
class Perro : public Animal {
public:
    Perro(std::string n) : Animal(n, 4) {}
};
```

Se lee «un `Perro` es un `Animal`». La parte de `Animal` se tiene que construir también: la derivada llama al constructor de la base en su lista de inicialización.

#### Desafío
Construí la parte de `Automata` dentro del de carga.

#### Pasos
1. El constructor de `AutomataCarga` no arma la parte de `Automata`.
2. Agregala primera en la lista: `: Automata(n, 100), kilos_(500)`.
3. Tocá **Ejecutar**. Tiene que salir `Grua (bateria 100%)`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

class Automata {
public:
    Automata(std::string n, int b) : nombre_(n), bateria_(b) {}
    void mostrar() const { std::cout << nombre_ << " (bateria " << bateria_ << "%)\n"; }

private:
    std::string nombre_;
    int bateria_;
};

class AutomataCarga : public Automata {
public:
    explicit AutomataCarga(std::string n) : kilos_(500) {}
    void levantar() const { std::cout << "Levanta " << kilos_ << " kg\n"; }

private:
    int kilos_;
};

int main()
{
    AutomataCarga grua("Grua");
    grua.mostrar();
    grua.levantar();
    return 0;
}
```

#### Salida esperada
```
Grua (bateria 100%)
Levanta 500 kg
```

#### Solución
```cpp
#include <iostream>
#include <string>

class Automata {
public:
    Automata(std::string n, int b) : nombre_(n), bateria_(b) {}
    void mostrar() const { std::cout << nombre_ << " (bateria " << bateria_ << "%)\n"; }

private:
    std::string nombre_;
    int bateria_;
};

class AutomataCarga : public Automata {
public:
    explicit AutomataCarga(std::string n) : Automata(n, 100), kilos_(500) {}
    void levantar() const { std::cout << "Levanta " << kilos_ << " kg\n"; }

private:
    int kilos_;
};

int main()
{
    AutomataCarga grua("Grua");
    grua.mostrar();
    grua.levantar();
    return 0;
}
```

#### Al superarla
La grúa nace con su nombre, la batería llena y los brazos fuertes. Usa `mostrar` sin haberlo escrito: lo heredó.

#### Imagen
- Un archivo de carpetas con la etiqueta «Autómata» y adentro una más fina «de carga».
- Un autómata grúa de bronce levantando un cajón.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) le pasa a Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) la carpeta.

### Micro-misión R02-N06-P2 · Lo que hacía la base, y algo más

```meta
lugar: El archivo de planos
personajes: Bron, Lima
carta: Redefinir | la derivada escribe un método con el mismo nombre · Base::metodo() llama a la versión de la base
recompensa: xp 10, oro 10
```

#### Escena
El autómata guardián muestra su ficha, pero solo dice su turno: se perdió el nombre y la batería, que mostraba el autómata base. Lima quiere las dos cosas.

#### Gheco sugiere
Una derivada puede escribir su propia versión de un método de la base, y aun así reutilizar la de la base: la llama con el nombre de la base adelante.

```cpp
void mostrar() const {
    Animal::mostrar();          // lo que hacía la base
    std::cout << " y ladra";    // lo propio
}
```

#### Desafío
Reutilizá la ficha de la base.

#### Pasos
1. Dentro del `mostrar` de la derivada, antes del `std::cout`, llamá al de la base.
2. Agregá `Automata::mostrar();`.
3. Tocá **Ejecutar**. Tiene que salir `Centinela (bateria 90%) - turno noche`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

class Automata {
public:
    Automata(std::string n, int b) : nombre_(n), bateria_(b) {}
    void mostrar() const { std::cout << nombre_ << " (bateria " << bateria_ << "%)"; }

private:
    std::string nombre_;
    int bateria_;
};

class Guardian : public Automata {
public:
    Guardian(std::string n, std::string turno) : Automata(n, 90), turno_(turno) {}
    void mostrar() const
    {
        std::cout << " - turno " << turno_ << "\n";
    }

private:
    std::string turno_;
};

int main()
{
    Guardian g("Centinela", "noche");
    g.mostrar();
    return 0;
}
```

#### Salida esperada
```
Centinela (bateria 90%) - turno noche
```

#### Solución
```cpp
#include <iostream>
#include <string>

class Automata {
public:
    Automata(std::string n, int b) : nombre_(n), bateria_(b) {}
    void mostrar() const { std::cout << nombre_ << " (bateria " << bateria_ << "%)"; }

private:
    std::string nombre_;
    int bateria_;
};

class Guardian : public Automata {
public:
    Guardian(std::string n, std::string turno) : Automata(n, 90), turno_(turno) {}
    void mostrar() const
    {
        Automata::mostrar();
        std::cout << " - turno " << turno_ << "\n";
    }

private:
    std::string turno_;
};

int main()
{
    Guardian g("Centinela", "noche");
    g.mostrar();
    return 0;
}
```

#### Al superarla
«Centinela (batería 90%) - turno noche.» Lima archiva la ficha completa.

#### Imagen
- Un autómata guardián de bronce con una lámpara en la mano, de noche.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) archiva una ficha.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) le da cuerda al guardián.

### Micro-misión R02-N06-P3 · Lo que ve la derivada

```meta
lugar: El archivo de planos
personajes: Bron, Tesla
carta: protected | private: solo la clase · protected: la clase y sus derivadas · public: todos · lo private de la base nunca lo ve la derivada
recompensa: xp 15, oro 15
```

#### Escena
El autómata jardinero tiene que gastar energía cada vez que riega, y la energía está en la clase base. Bron la declaró `private`, y el jardinero no puede tocarla. Tesla le muestra la tabla de accesos del archivo.

#### Gheco sugiere
Los datos `private` de la base no los ve **nadie** de afuera, ni siquiera las derivadas. Hay un tercer nivel, `protected`: lo ven la clase y sus derivadas, pero no los de afuera.

- `public`: todos;
- `protected`: la clase y sus derivadas;
- `private`: solo la clase.

#### Desafío
Cambiá el acceso del dato para que el jardinero lo pueda usar.

#### Pasos
1. `private` no deja que la derivada vea `energia_`.
2. Cambiá `private:` por `protected:`.
3. Tocá **Ejecutar**. Tiene que salir `Le queda 20`.

#### Código inicial
```cpp
#include <iostream>

class Automata {
public:
    int energia() const { return energia_; }

private:
    int energia_ = 50;
};

class Jardinero : public Automata {
public:
    void regar()
    {
        energia_ -= 15;
        std::cout << "Riega las macetas (energia " << energia_ << ")\n";
    }
};

int main()
{
    Jardinero j;
    j.regar();
    j.regar();
    std::cout << "Le queda " << j.energia() << "\n";
    return 0;
}
```

#### Salida esperada
```
Riega las macetas (energia 35)
Riega las macetas (energia 20)
Le queda 20
```

#### Solución
```cpp
#include <iostream>

class Automata {
public:
    int energia() const { return energia_; }

protected:
    int energia_ = 50;
};

class Jardinero : public Automata {
public:
    void regar()
    {
        energia_ -= 15;
        std::cout << "Riega las macetas (energia " << energia_ << ")\n";
    }
};

int main()
{
    Jardinero j;
    j.regar();
    j.regar();
    std::cout << "Le queda " << j.energia() << "\n";
    return 0;
}
```

#### Al superarla
Dos riegos y le queda energía para uno más. Desde afuera, nadie puede tocarla: solo leerla.

#### Imagen
- Un autómata jardinero de bronce regando macetas en una terraza de la Ciudadela.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) señala una tabla de accesos colgada en la pared.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) la copia en un papel.

### Micro-misión R02-N06-P4 · Los vehículos de la Ciudadela

```meta
lugar: La estación de trenes
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R02-N06-M1
```

#### Escena
Lyn quiere registrar los vehículos de la Ciudadela: autos y motos, algunas con sidecar.
—Todos tienen patente y gastan combustible. Cada uno a su manera.

#### Gheco sugiere
Una base, `Vehiculo`, con lo que todos tienen (patente, ruedas, consumo), y dos derivadas:

```cpp
class Auto : public Vehiculo { ... };
```

Cada derivada llama al constructor de `Vehiculo` en su lista de inicialización (pasándole sus ruedas) y suma lo suyo.

#### Desafío
Escribí `class Vehiculo` (patente, ruedas, consumo cada 100 km; `ficha()` y
`combustible_para(km)`), y dos derivadas: `Auto` (4 ruedas, 7.5 l/100 km, con
cantidad de asientos y `costo_por_persona(km, precio_litro)`) y `Moto` (2 ruedas y
3 l, o 3 ruedas y 4.5 l si tiene sidecar; con `hacer_willy()`). Probá con un auto de
5 asientos y dos motos, una con sidecar.

**Para superarla:**
- Las derivadas llaman al constructor de la base con los valores que corresponden.
- Usan los métodos heredados sin reescribirlos.

#### Pasos
1. `class Vehiculo` con `patente_`, `ruedas_` y `consumo_` `protected`, y su constructor.
2. `combustible_para(double km) const` → `km * consumo_ / 100`. `ficha() const` → `patente_ << ": " << ruedas_ << " ruedas, " << consumo_ << " l/100 km"`.
3. `class Auto : public Vehiculo` con `asientos_`: `Auto(patente, asientos) : Vehiculo(patente, 4, 7.5), asientos_(asientos) {}`. `costo_por_persona(km, precio_litro)` → `combustible_para(km) * precio_litro / asientos_`.
4. `class Moto : public Vehiculo`: `Moto(patente, bool con_sidecar) : Vehiculo(patente, con_sidecar ? 3 : 2, con_sidecar ? 4.5 : 3.0) {}` y `hacer_willy()`.
5. En `main`: `Auto familiar("AB123CD", 5)`, `Moto rapida("A012BCD", false)` y `Moto carga("A999ZZZ", true)`. Mostrá los renglones de la salida.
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

#### Salida esperada
```
AB123CD: 4 ruedas, 7.5 l/100 km
A012BCD: 2 ruedas, 3 l/100 km
A999ZZZ: 3 ruedas, 4.5 l/100 km
Para 300 km: auto 22.5 l, moto 9 l
Costo por persona en auto (300 km, $1200 el litro): $5400
A012BCD levanta la rueda de adelante
```

#### Solución
```cpp
// Mision 1 - Los vehiculos de la Ciudadela: una base y dos derivadas.
#include <iostream>
#include <string>

class Vehiculo {
public:
    Vehiculo(const std::string& patente, int ruedas, double consumo_cada_100)
        : patente_(patente), ruedas_(ruedas), consumo_(consumo_cada_100)
    {
    }

    double combustible_para(double km) const { return km * consumo_ / 100; }

    void ficha() const
    {
        std::cout << patente_ << ": " << ruedas_ << " ruedas, " << consumo_ << " l/100 km\n";
    }

protected:
    std::string patente_;
    int ruedas_;
    double consumo_;
};

class Auto : public Vehiculo {
public:
    Auto(const std::string& patente, int asientos) : Vehiculo(patente, 4, 7.5), asientos_(asientos) {}

    double costo_por_persona(double km, double precio_litro) const
    {
        return combustible_para(km) * precio_litro / asientos_;
    }

private:
    int asientos_;
};

class Moto : public Vehiculo {
public:
    Moto(const std::string& patente, bool con_sidecar)
        : Vehiculo(patente, con_sidecar ? 3 : 2, con_sidecar ? 4.5 : 3.0)
    {
    }

    void hacer_willy() const { std::cout << patente_ << " levanta la rueda de adelante\n"; }
};

int main()
{
    Auto familiar("AB123CD", 5);
    Moto rapida("A012BCD", false);
    Moto carga("A999ZZZ", true);
    familiar.ficha();
    rapida.ficha();
    carga.ficha();
    std::cout << "Para 300 km: auto " << familiar.combustible_para(300) << " l, moto "
              << rapida.combustible_para(300) << " l\n";
    std::cout << "Costo por persona en auto (300 km, $1200 el litro): $"
              << familiar.costo_por_persona(300, 1200) << "\n";
    rapida.hacer_willy();
    return 0;
}
```

#### Al superarla
El registro queda completo. Lyn elige la moto con sidecar para llevar paquetes grandes.

#### Imagen
- Un estacionamiento con un auto de bronce, una moto y una moto con sidecar.
- Lyn se sube a la moto con sidecar; Bron revisa la patente del auto.

### Micro-misión R02-N06-P5 · El Jefe que se enfurece

```meta
lugar: La Arena bajo la Ciudadela
personajes: Bron, Gheco, Tesla
criatura: dragon
recompensa: xp 10, monedas 4
antes: R02-N06-M2
```

#### Escena
Tesla le muestra a Bron cómo se comporta la Quimera cuando se enoja: a la mitad de la vida cambia de fase y pega el doble.
—Pero solo la primera vez. No se enoja dos veces.

#### Gheco sugiere
Tres niveles: `Entidad` → `Enemigo` → `Jefe`. Una derivada puede heredar de otra derivada.

`Jefe::recibir_dano` primero llama a la de la base (`Entidad::recibir_dano(...)`) para restar la vida, y después agrega lo suyo: si es la **primera vez** que la vida queda en la mitad o menos, y sigue viva, pasa a fase 2. Guardá un dato para no entrar dos veces.

`estado()` igual: llama a la de la base y agrega la fase.

#### Desafío
Armá tres niveles: `Entidad` → `Enemigo` (con oro) → `Jefe` (con fase). `Enemigo`
y `Jefe` redefinen `estado()` llamando a la versión de su base y agregando lo suyo.
`Jefe::recibir_dano` usa la de `Entidad` y, la **primera vez** que la vida queda en
la mitad o menos (y sigue viva), pasa a fase 2: duplica el ataque y triplica el oro.
Creá una Quimera (100 de vida, 12 de ataque, 100 de oro); cada número de la entrada
es un golpe, mientras siga viva.

**Para superarla:**
- Cada `estado()` reutiliza el de su base con `Base::estado()`.
- El enfurecimiento pasa una sola vez.
- `Jefe` no resta la vida a mano: usa la de `Entidad`.

#### Pasos
1. `class Entidad` con `nombre_`, `vida_`, `vida_max_` y `ataque_` `protected`. `recibir_dano(n)` → `vida_ = std::max(0, vida_ - n);`, `vivo()` y `estado()` → `nombre_ << ": vida " << vida_ << "/" << vida_max_ << ", ataque " << ataque_`.
2. `class Enemigo : public Entidad` con `oro_`. Su `estado()`: `Entidad::estado();` y `", oro " << oro_`.
3. `class Jefe : public Enemigo` con `int fase_ = 1;` y constructor `Enemigo(nombre, vida, ataque, 100)`.
4. `Jefe::recibir_dano(n)`: `Entidad::recibir_dano(n);`. Si `fase_ == 1 && vida_ <= vida_max_ / 2 && vivo()`: fase 2, `ataque_ *= 2`, `oro_ *= 3` y `"¡" << nombre_ << " se enfurece!\n"`.
5. `Jefe::estado()`: `Enemigo::estado();` y `", fase " << fase_`.
6. En `main`: `Jefe quimera("Quimera", 100, 12);` y `while (std::cin >> golpe && quimera.vivo())` → golpe, estado y salto de renglón. Al final, `"La Quimera resiste."` o `"La Quimera cae."`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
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
20 25 10 30 40
```

#### Salida esperada
```
Quimera: vida 80/100, ataque 12, oro 100, fase 1
Quimera: vida 55/100, ataque 12, oro 100, fase 1
¡Quimera se enfurece!
Quimera: vida 45/100, ataque 24, oro 300, fase 2
Quimera: vida 15/100, ataque 24, oro 300, fase 2
Quimera: vida 0/100, ataque 24, oro 300, fase 2
La Quimera cae.
```

#### Solución
```cpp
// Mision 2 - El Jefe: una derivada de una derivada, que usa la version de la base.
#include <algorithm>
#include <iostream>
#include <string>

class Entidad {
public:
    Entidad(const std::string& nombre, int vida, int ataque)
        : nombre_(nombre), vida_(vida), vida_max_(vida), ataque_(ataque)
    {
    }

    void recibir_dano(int n) { vida_ = std::max(0, vida_ - n); }
    bool vivo() const { return vida_ > 0; }

    void estado() const
    {
        std::cout << nombre_ << ": vida " << vida_ << "/" << vida_max_ << ", ataque " << ataque_;
    }

protected:
    std::string nombre_;
    int vida_;
    int vida_max_;
    int ataque_;
};

class Enemigo : public Entidad {
public:
    Enemigo(const std::string& nombre, int vida, int ataque, int oro) : Entidad(nombre, vida, ataque), oro_(oro) {}
    int oro() const { return oro_; }

    void estado() const
    {
        Entidad::estado();                     // la version de la base, y despues lo propio
        std::cout << ", oro " << oro_;
    }

protected:
    int oro_;
};

class Jefe : public Enemigo {
public:
    Jefe(const std::string& nombre, int vida, int ataque) : Enemigo(nombre, vida, ataque, 100) {}

    void recibir_dano(int n)
    {
        Entidad::recibir_dano(n);
        if (fase_ == 1 && vida_ <= vida_max_ / 2 && vivo()) {
            fase_ = 2;
            ataque_ *= 2;
            oro_ *= 3;
            std::cout << "¡" << nombre_ << " se enfurece!\n";
        }
    }

    void estado() const
    {
        Enemigo::estado();
        std::cout << ", fase " << fase_;
    }

private:
    int fase_ = 1;
};

int main()
{
    Jefe quimera("Quimera", 100, 12);
    int golpe = 0;
    while (std::cin >> golpe && quimera.vivo()) {
        quimera.recibir_dano(golpe);
        quimera.estado();
        std::cout << "\n";
    }
    std::cout << (quimera.vivo() ? "La Quimera resiste." : "La Quimera cae.") << "\n";
    return 0;
}
```

#### Al superarla
La Quimera se enfurece justo a la mitad. Tesla anota en qué golpe pasó, para la pelea de verdad.

#### Imagen
- Una quimera de bronce y cobre con cabeza de león, cuerpo de cabra y cola de serpiente, con las juntas cian encendidas en rojo.
- Bron se cubre detrás de un escudo; Tesla anota desde la tribuna.

### Micro-misión R02-N06-P6 · Tres generaciones

```meta
lugar: El archivo de planos
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R02-N06-M3
```

#### Escena
En el archivo de planos hay tres carpetas una dentro de otra: la abuela, la madre y la nieta.
—¿Quién se arma primero? —pregunta Lima—. Escribilo antes de verlo.

#### Gheco sugiere
Con herencia, un objeto se arma desde la base hacia arriba: primero la parte de `Base`, después la de `Derivada`, y al final la de `Nieta`. Se desarma al revés.

Cada clase llama solo al constructor de su base **inmediata**: `Nieta` llama a `Derivada`, y `Derivada` a `Base`.

#### Desafío
Escribí `Base`, `Derivada : Base` y `Nieta : Derivada`, cada una con un constructor
y un destructor que muestran un mensaje (`Base` recibe un texto en su
constructor). Creá una `Nieta` dentro de un bloque. **Antes de ejecutar**, escribí
el orden que esperás. ¿Por qué `Nieta` no llama explícitamente a `Base`?

**Para superarla:**
- `Derivada` llama al constructor de `Base` con un texto.

#### Pasos
1. `class Base` con `explicit Base(const std::string& quien)` → `"  base de " << quien` y `~Base()` → `"  ~base"`.
2. `class Derivada : public Base`: `Derivada() : Base("derivada") { ... "  cuerpo de derivada" ... }` y su destructor `"  ~derivada"`.
3. `class Nieta : public Derivada`: constructor `"  cuerpo de nieta"` y destructor `"  ~nieta"`.
4. En `main`: `"Nace una nieta:\n"` y un bloque `{ Nieta n; std::cout << "Muere la nieta:\n"; }`.
5. Antes de ejecutar, anotá el orden que esperás. Tocá **Ejecutar** y compará.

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

#### Salida esperada
```
Nace una nieta:
  base de derivada
  cuerpo de derivada
  cuerpo de nieta
Muere la nieta:
  ~nieta
  ~derivada
  ~base
```

#### Solución
```cpp
// Mision 3 - El orden de construccion y destruccion con herencia.
#include <iostream>
#include <string>

class Base {
public:
    explicit Base(const std::string& quien) { std::cout << "  base de " << quien << "\n"; }
    ~Base() { std::cout << "  ~base\n"; }
};

class Derivada : public Base {
public:
    Derivada() : Base("derivada") { std::cout << "  cuerpo de derivada\n"; }
    ~Derivada() { std::cout << "  ~derivada\n"; }
};

class Nieta : public Derivada {
public:
    Nieta() { std::cout << "  cuerpo de nieta\n"; }
    ~Nieta() { std::cout << "  ~nieta\n"; }
};

int main()
{
    std::cout << "Nace una nieta:\n";
    {
        Nieta n;
        std::cout << "Muere la nieta:\n";
    }
    return 0;
}
```

#### Al superarla
El orden sale tal cual lo escribió Bron. Lima le muestra la carpeta del pato «para otro día».

#### Imagen
- Tres carpetas de planos de distinto tamaño, una dentro de otra, sobre una mesa de archivo.
- Lima abre la carpeta más chica; Bron sostiene las otras dos.

### Encargo R02-N06-E1 · Los sueldos de la empresa

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Escribí `class Empleado` (nombre, básico; `aportes()` es el 17% del básico y
`sueldo()` el básico menos los aportes) y dos derivadas: `Vendedor` (suma 5% de sus
ventas) y `Encargado` (suma $15000 por persona a cargo). Cada una redefine
`sueldo()` usando `Empleado::sueldo()`. Mostrá los sueldos de Ana (empleada,
$800000), Bruno (vendedor, $700000, ventas $3000000) y Celi (encargada, $1000000,
6 personas), y los aportes de Celi.

#### Criterio de aprobación

- Las derivadas reutilizan `Empleado::sueldo()`.
- Los aportes se heredan sin cambios.

#### Salida esperada

```
Ana: $664000.00
Bruno: $731000.00
Celi: $920000.00
Aportes de Celi: $170000.00
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Empleados: la base calcula el sueldo basico; cada derivada suma lo suyo.
#include <iomanip>
#include <iostream>
#include <string>

class Empleado {
public:
    Empleado(const std::string& nombre, double basico) : nombre_(nombre), basico_(basico) {}

    double sueldo() const { return basico_ - aportes(); }
    double aportes() const { return basico_ * 0.17; }
    const std::string& nombre() const { return nombre_; }

protected:
    std::string nombre_;
    double basico_;
};

class Vendedor : public Empleado {
public:
    Vendedor(const std::string& nombre, double basico, double ventas)
        : Empleado(nombre, basico), ventas_(ventas)
    {
    }

    double sueldo() const { return Empleado::sueldo() + ventas_ * 0.05; }

private:
    double ventas_;
};

class Encargado : public Empleado {
public:
    Encargado(const std::string& nombre, double basico, int personas)
        : Empleado(nombre, basico), personas_(personas)
    {
    }

    double sueldo() const { return Empleado::sueldo() + personas_ * 15000; }

private:
    int personas_;
};

int main()
{
    std::cout << std::fixed << std::setprecision(2);
    Empleado ana("Ana", 800000);
    Vendedor bruno("Bruno", 700000, 3000000);
    Encargado celi("Celi", 1000000, 6);
    std::cout << ana.nombre() << ": $" << ana.sueldo() << "\n";
    std::cout << bruno.nombre() << ": $" << bruno.sueldo() << "\n";
    std::cout << celi.nombre() << ": $" << celi.sueldo() << "\n";
    std::cout << "Aportes de Celi: $" << celi.aportes() << "\n";
    return 0;
}
```

### Prueba del sello

#### En `class B : protected A`, ¿cómo queda en `B` un método `public` de `A`?

`protected`: lo pueden usar `B` y sus derivadas, pero no los de afuera.

#### Si `A` tiene un dato `private`, ¿puede usarlo un método de una clase derivada?

No, con ningún tipo de herencia: está dentro del objeto, pero solo lo tocan los métodos de `A` (o se lo hace `protected`).

#### ¿Qué herencia usa `class B : A` si no se escribe nada?

`private` (con `struct`, sería `public`).

#### ¿Qué hereda `class Heroe : public Entidad`?

Todos los miembros de `Entidad`; puede usar directamente los públicos y los protegidos.

#### ¿Dónde se llama al constructor de la base?

En la lista de inicialización del constructor de la derivada.

#### ¿En qué orden se construyen la base y la derivada? ¿Y se destruyen?

Se construye primero la base y después la derivada; se destruyen al revés.

#### ¿Qué diferencia hay entre `protected` y `private`?

Las derivadas pueden acceder a lo `protected`, pero no a lo `private`.

#### ¿Cómo llama una derivada a la versión de la base de un método que redefinió?

Con el nombre de la base: `Entidad::estado()`.

### Soluciones (docente)

Material original: `03-C++/08-Herencia`, con prácticas nuevas. A propósito todavía no hay `virtual`: la limitación se menciona y se resuelve en Polimorfismo.

## R02-N07 · Polimorfismo

```meta
tipo: tema
padre: R02-N06
precio: 10
criatura: ogro
temas: poo.polimorfismo, poo.abstractas
```

### Crónica

En el patio, Tesla le da la misma orden a tres autómatas distintos: «¡Trabajá!». El de carga levanta cajas. El soldador enciende una chispa. El jardinero riega las macetas. Y el de Bron, que es una batidora desde hace dos nodos, bate.

—Una orden, cuatro respuestas —sonríe Tesla—. No necesito saber qué autómata tengo adelante: le digo «trabajá» y cada uno sabe cómo.

—Esa es la magia más poderosa de la Ciudadela —dice {mentor}—: **polimorfismo**, «muchas formas». Bron dice que ahora sí sabe para qué le sirve, y nadie le cree.

### Objetivos

Hacer que un mismo llamado ejecute la versión del **tipo real** del objeto:
métodos `virtual`, `override`, métodos virtuales puros y clases abstractas,
destructor virtual, y colecciones de objetos de distintos tipos con
`std::vector<std::unique_ptr<Base>>`. Reconocer el "rebanado" de objetos.

### Antes de empezar

- Herencia (Herencia).
- Referencias y un vistazo a los punteros (Referencias).

### Explicación

#### El problema
Con herencia sola, si una función recibe `const Entidad& e` y llama a
`e.grito()`, se ejecuta **siempre** el `grito()` de `Entidad`, aunque le hayas
pasado un `Guerrero`. El compilador solo mira el tipo **declarado**.

#### `virtual`: elegir según el tipo real
```cpp
class Entidad {
public:
    virtual ~Entidad() = default;
    virtual std::string grito() const { return "..."; }
};
class Guerrero : public Entidad {
public:
    std::string grito() const override { return "¡Por la Ciudadela!"; }
};

void presentar(const Entidad& e) { std::cout << e.grito(); }
presentar(Guerrero{...});   // "¡Por la Ciudadela!"
```
Con `virtual`, cuando se llama por **referencia o puntero a la base**, se ejecuta
la versión del tipo **real** del objeto. Eso es **polimorfismo**: el mismo código
(`e.grito()`) hace cosas distintas según el objeto.

#### `override`: que el compilador controle
En la derivada, `override` dice "estoy redefiniendo un virtual de la base". Si te
equivocás en la firma (un `const` de menos, otro tipo de parámetro), **no compila**.
Sin `override`, habrías creado un método nuevo sin darte cuenta. **Ponelo siempre.**

#### Virtual puro y clases abstractas
```cpp
virtual int ataque() const = 0;
```
El `= 0` dice "la base **no** tiene versión: cada derivada tiene que dar la suya".
Una clase con al menos un virtual puro es **abstracta**: no se pueden crear objetos
de ella (`Entidad e;` no compila), solo de sus derivadas que definan todo. Sirve
para describir **qué** tiene que saber hacer cualquier cosa de esa familia.

#### El destructor virtual
Si vas a destruir derivadas **a través de un puntero a la base** (y lo vas a hacer
con `unique_ptr<Base>`), la base **tiene** que tener destructor virtual:
```cpp
virtual ~Entidad() = default;
```
Sin él, solo se destruye la parte de la base, y eso es comportamiento indefinido. La regla: **si una clase tiene algún método virtual, su destructor es virtual.**

#### Colecciones de objetos de distintos tipos
Un `std::vector<Entidad>` no sirve: cada lugar tiene el tamaño de una `Entidad`, y
un `Guerrero` no entra (se rebana, ver abajo). Se guardan **punteros a la base**:
```cpp
std::vector<std::unique_ptr<Entidad>> grupo;
grupo.push_back(std::make_unique<Guerrero>("Bron"));
grupo.push_back(std::make_unique<Arquera>("Lyn"));
for (const std::unique_ptr<Entidad>& e : grupo) {
    e->atacar(blanco);        // -> para llamar a un método a través de un puntero
}
```
`std::unique_ptr<T>` (de `<memory>`) es un puntero **dueño** de su objeto: cuando el
puntero se destruye (por ejemplo, al destruirse el vector), borra el objeto. No hay
que hacer nada más. `std::make_unique<Guerrero>(args)` crea el objeto con esos
argumentos. En la rama 3 lo vas a ver a fondo; por ahora usalo como receta.

#### El rebanado (*slicing*)
Si pasás una derivada **por valor** a algo que espera la base, se copia **solo la
parte de la base**: el objeto se "rebana" y pierde su tipo real.
```cpp
void por_valor(Pieza p);          // recibe una copia de la parte Pieza
por_valor(engranaje);             // llama a Pieza::describir, no a la de Engranaje
```
Por eso el polimorfismo siempre va **por referencia o por puntero**.

> **Si venís de C.** En C se imitaba con punteros a función dentro de los structs
> (una "tabla" de funciones armada a mano). `virtual` hace exactamente eso, pero lo
> arma y lo controla el compilador.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Polimorfismo: el mismo llamado, y cada objeto responde a su manera.
 */
#include <iostream>
#include <memory>    // std::unique_ptr, std::make_unique
#include <string>
#include <vector>

class Entidad {
public:
    explicit Entidad(const std::string& nombre, int vida) : nombre_(nombre), vida_(vida) {}
    virtual ~Entidad() = default;          // destructor virtual: OBLIGATORIO en una base polimorfica

    // virtual puro (= 0): cada derivada TIENE que definirlo. Entidad pasa a ser abstracta.
    virtual int ataque() const = 0;

    // virtual con una version por defecto: la derivada PUEDE redefinirlo.
    virtual std::string grito() const { return "..."; }

    // No virtual: igual para todos. Pero llama a metodos virtuales.
    void atacar(Entidad& objetivo) const
    {
        std::cout << "  " << nombre_ << " (\"" << grito() << "\") ataca a " << objetivo.nombre_
                  << " por " << ataque() << "\n";
        objetivo.vida_ -= ataque();
    }

    bool vivo() const { return vida_ > 0; }
    const std::string& nombre() const { return nombre_; }

protected:
    std::string nombre_;
    int vida_;
};

class Guerrero : public Entidad {
public:
    explicit Guerrero(const std::string& nombre) : Entidad(nombre, 140) {}
    int ataque() const override { return 20; }                  // override: "redefino un virtual"
    std::string grito() const override { return "¡Por la Ciudadela!"; }
};

class Arquera : public Entidad {
public:
    explicit Arquera(const std::string& nombre) : Entidad(nombre, 90) {}
    int ataque() const override { return 14; }
    std::string grito() const override { return "*silba una flecha*"; }
};

class Slime : public Entidad {
public:
    Slime() : Entidad("Slime", 60) {}
    int ataque() const override { return 5; }
    // no redefine grito(): usa el "..." de la base
};

// Recibe CUALQUIER Entidad por referencia: se ejecuta la version del tipo REAL.
void presentar(const Entidad& e)
{
    std::cout << e.nombre() << " grita: " << e.grito() << "\n";
}

int main()
{
    Guerrero bron("Bron");
    Arquera lyn("Lyn");
    Slime blanco;
    presentar(bron);
    presentar(lyn);
    presentar(blanco);

    // Un vector de objetos de TIPOS DISTINTOS: se guardan punteros a la base.
    // std::unique_ptr es un puntero que borra solo su objeto (lo ves a fondo en la rama 3).
    std::vector<std::unique_ptr<Entidad>> grupo;
    grupo.push_back(std::make_unique<Guerrero>("Bron"));
    grupo.push_back(std::make_unique<Arquera>("Lyn"));
    grupo.push_back(std::make_unique<Slime>());

    std::cout << "\nCada uno ataca al Slime de prueba:\n";
    for (const std::unique_ptr<Entidad>& e : grupo) {
        e->atacar(blanco);             // -> : un metodo del objeto apuntado
    }
    std::cout << "El Slime de prueba " << (blanco.vivo() ? "sigue vivo" : "cae") << ".\n";
    // Entidad e("x", 1);   // ERROR: Entidad es abstracta
    return 0;
}
```

### Salida esperada

```
Bron grita: ¡Por la Ciudadela!
Lyn grita: *silba una flecha*
Slime grita: ...

Cada uno ataca al Slime de prueba:
  Bron ("¡Por la Ciudadela!") ataca a Slime por 20
  Lyn ("*silba una flecha*") ataca a Slime por 14
  Slime ("...") ataca a Slime por 5
El Slime de prueba sigue vivo.
```

### ¿Para qué sirve?

El polimorfismo permite escribir código que funciona con tipos que todavía no existen: una función `dibujar_todo(const std::vector<std::unique_ptr<Figura>>&)` sirve para cualquier figura futura. Así funcionan los sistemas de plugins, los medios de pago de una tienda (efectivo, tarjeta, transferencia), los formatos de exportación (PDF, Excel, CSV), los distintos enemigos de un juego y los widgets de una interfaz gráfica.

### Errores habituales

**Esqueleto: crear un objeto de una clase abstracta.**
```
main.cpp:2:16: error: cannot declare variable ‘f’ to be of abstract type ‘Figura’
main.cpp:1:8: note:   because the following virtual functions are pure within ‘Figura’:
main.cpp:1:51: note:     ‘virtual double Figura::area() const’
```
También pasa si una derivada **se olvidó** de definir algún virtual puro: la nota
dice cuál falta.

**Goblin: `override` que no redefine nada.** Te faltó el `const`:
```
main.cpp:2:23: error: ‘double Circulo::area()’ marked ‘override’, but does not override
```
Gracias a `override` te enterás; sin él, compilaría y el polimorfismo no andaría.

**Troll: base polimórfica sin destructor virtual.**
```
main.cpp:4:28: warning: deleting object of polymorphic class type ‘Figura’ which has non-virtual destructor might cause undefined behavior [-Wdelete-non-virtual-dtor]
```

**Ogro: el rebanado.** Con `std::vector<Entidad>` o un parámetro `Entidad e` por valor, todos terminan comportándose como la base. Usá referencias o punteros.

**Ogro: olvidar `virtual` en la base.** Compila sin avisos y cada llamado por la
base ejecuta la versión de la base. Con `override` en las derivadas, el compilador
te lo marca.

### Micro-misión R02-N07-P1 · Una orden, muchas respuestas

```meta
lugar: El patio de los autómatas
personajes: Bron, Tesla
carta: virtual | virtual void trabajar() const en la base · override en las derivadas · con un puntero o referencia a la base, se ejecuta la del tipo REAL
recompensa: xp 10, oro 10
```

#### Escena
Tesla le da la misma orden a varios autómatas: «¡Trabajá!». Todos responden lo mismo: «trabaja un autómata». El método de la base no es `virtual`, y C++ elige la versión por el tipo del puntero, no del objeto.

#### Gheco sugiere
Imaginá un vector de autómatas de distintos tipos. Si le pedís a cada uno `trabajar()`, querés que cada tipo trabaje **a su manera**. Eso es **polimorfismo**: una misma orden, distintas respuestas.

Para que funcione:

- en la base, el método lleva `virtual` adelante;
- en cada derivada, el método lleva `override` al final.

```cpp
virtual void sonar() const { ... }         // en la base
void sonar() const override { ... }        // en la derivada
```

La base también lleva `virtual ~Base() = default;`, para que se destruya bien.

Los autómatas se guardan como `std::unique_ptr<Automata>`: un puntero que es **dueño** del objeto y lo borra solo cuando ya no se usa. `std::make_unique<Carga>()` crea el objeto y su dueño de una vez (viene en `<memory>`).

#### Desafío
Hacé que cada autómata trabaje a su manera.

#### Pasos
1. En la base, agregá `virtual` adelante de `void trabajar() const`.
2. En las dos derivadas, agregá `override` después de `const`.
3. Tocá **Ejecutar**. Tienen que salir `levanta cajas` y `enciende una chispa`.

#### Código inicial
```cpp
#include <iostream>
#include <memory>
#include <vector>

class Automata {
public:
    virtual ~Automata() = default;
    void trabajar() const { std::cout << "trabaja un automata\n"; }
};

class Carga : public Automata {
public:
    void trabajar() const { std::cout << "levanta cajas\n"; }
};

class Soldador : public Automata {
public:
    void trabajar() const { std::cout << "enciende una chispa\n"; }
};

int main()
{
    std::vector<std::unique_ptr<Automata>> patio;
    patio.push_back(std::make_unique<Carga>());
    patio.push_back(std::make_unique<Soldador>());
    for (const auto& a : patio) {
        a->trabajar();
    }
    return 0;
}
```

#### Salida esperada
```
levanta cajas
enciende una chispa
```

#### Solución
```cpp
#include <iostream>
#include <memory>
#include <vector>

class Automata {
public:
    virtual ~Automata() = default;
    virtual void trabajar() const { std::cout << "trabaja un automata\n"; }
};

class Carga : public Automata {
public:
    void trabajar() const override { std::cout << "levanta cajas\n"; }
};

class Soldador : public Automata {
public:
    void trabajar() const override { std::cout << "enciende una chispa\n"; }
};

int main()
{
    std::vector<std::unique_ptr<Automata>> patio;
    patio.push_back(std::make_unique<Carga>());
    patio.push_back(std::make_unique<Soldador>());
    for (const auto& a : patio) {
        a->trabajar();
    }
    return 0;
}
```

#### Al superarla
Uno levanta cajas, otro enciende una chispa. —Una orden, muchas respuestas —sonríe Tesla.

#### Imagen
- Un patio con autómatas distintos: uno levanta cajas, otro suelda con chispas.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) levanta la mano dando la orden.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) observa.

### Micro-misión R02-N07-P2 · El autómata rebanado

```meta
lugar: El patio de los autómatas
personajes: Bron, Lima
carta: Rebanado | guardar un derivado en un vector<Base> copia SOLO la parte de la base · para muchas clases juntas: vector<unique_ptr<Base>>
recompensa: xp 15, oro 15
```

#### Escena
Bron guardó la batidora de Oto en un `std::vector<Automata>`, y la batidora dejó de batir: el vector guardó solo la parte de autómata. Lima dice que la «rebanaron».

#### Gheco sugiere
Un `std::vector<Automata>` guarda **copias** de la parte de la base: al meter una batidora, se copia solo lo de `Automata` y lo de la batidora se pierde. A eso se le dice **rebanar** (*slicing*).

Para guardar el objeto entero, se guardan **punteros** a él. `std::unique_ptr` (de `<memory>`) es un puntero que además es **dueño** del objeto: lo borra solo cuando ya no se usa.

```cpp
std::vector<std::unique_ptr<Animal>> zoo;
zoo.push_back(std::make_unique<Perro>());
```

#### Desafío
Guardá la batidora sin rebanarla.

#### Pasos
1. Un `std::vector<Automata>` guarda solo la parte de la base: la batidora se «rebana».
2. Cambialo por `std::vector<std::unique_ptr<Automata>> cocina;` y `cocina.push_back(std::make_unique<Batidora>());`.
3. En el `for`: `for (const auto& a : cocina)` y `a->trabajar();`.
4. Tocá **Ejecutar**. Tiene que salir `bate el guiso de Oto`.

#### Código inicial
```cpp
#include <iostream>
#include <memory>
#include <vector>

class Automata {
public:
    virtual ~Automata() = default;
    virtual void trabajar() const { std::cout << "trabaja un automata\n"; }
};

class Batidora : public Automata {
public:
    void trabajar() const override { std::cout << "bate el guiso de Oto\n"; }
};

int main()
{
    std::vector<Automata> cocina;
    cocina.push_back(Batidora());
    for (const Automata& a : cocina) {
        a.trabajar();
    }
    return 0;
}
```

#### Salida esperada
```
bate el guiso de Oto
```

#### Solución
```cpp
#include <iostream>
#include <memory>
#include <vector>

class Automata {
public:
    virtual ~Automata() = default;
    virtual void trabajar() const { std::cout << "trabaja un automata\n"; }
};

class Batidora : public Automata {
public:
    void trabajar() const override { std::cout << "bate el guiso de Oto\n"; }
};

int main()
{
    std::vector<std::unique_ptr<Automata>> cocina;
    cocina.push_back(std::make_unique<Batidora>());
    for (const auto& a : cocina) {
        a->trabajar();
    }
    return 0;
}
```

#### Al superarla
La batidora vuelve a batir. Oto no sabe qué pasó, pero el guiso salió espumoso.

#### Imagen
- Una batidora-autómata cortada al medio con una línea de puntos, al lado de otra entera.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) señala la línea de puntos.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) se rasca la cabeza.

### Micro-misión R02-N07-P3 · El override que no era

```meta
lugar: El patio de los autómatas
personajes: Bron, Tesla
carta: override | si la firma no es IDÉNTICA (hasta el const), no redefine: esconde · override hace que el compilador lo avise
recompensa: xp 15, oro 15
```

#### Escena
El autómata jardinero sigue diciendo «trabaja un automata». Bron jura que redefinió `trabajar`. Tesla mira el código: en la base es `const`; en el jardinero, no. Son **dos** métodos distintos.

#### Gheco sugiere
Para que un método de la derivada **redefina** al de la base, tiene que ser exactamente igual: mismo nombre, mismos parámetros y, también, el mismo `const`. Si difiere en algo, es otro método distinto, y el polimorfismo no lo usa.

Por eso conviene poner siempre `override`: si no coincide con ninguno de la base, el compilador avisa.

#### Desafío
Hacé que el jardinero redefina de verdad el método.

#### Pasos
1. El `trabajar` del jardinero no tiene `const`, así que es otro método distinto.
2. Cambialo por `void trabajar() const override { ... }`.
3. Tocá **Ejecutar**. Tiene que salir `riega las macetas`.

#### Código inicial
```cpp
#include <iostream>
#include <memory>

class Automata {
public:
    virtual ~Automata() = default;
    virtual void trabajar() const { std::cout << "trabaja un automata\n"; }
};

class Jardinero : public Automata {
public:
    void trabajar() { std::cout << "riega las macetas\n"; }
};

int main()
{
    std::unique_ptr<Automata> a = std::make_unique<Jardinero>();
    a->trabajar();
    return 0;
}
```

#### Salida esperada
```
riega las macetas
```

#### Solución
```cpp
#include <iostream>
#include <memory>

class Automata {
public:
    virtual ~Automata() = default;
    virtual void trabajar() const { std::cout << "trabaja un automata\n"; }
};

class Jardinero : public Automata {
public:
    void trabajar() const override { std::cout << "riega las macetas\n"; }
};

int main()
{
    std::unique_ptr<Automata> a = std::make_unique<Jardinero>();
    a->trabajar();
    return 0;
}
```

#### Al superarla
El jardinero riega. Bron agrega `override` en todos lados, por las dudas; Tesla lo aprueba.

#### Imagen
- Un autómata jardinero regando, con una palabra «const» flotando sobre su cabeza.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) señala la palabra.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) escribe «override» en un cartel.

### Micro-misión R02-N07-P4 · Las figuras del vitral

```meta
lugar: El taller de los vitrales
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R02-N07-M1
```

#### Escena
Lima corta vidrios con formas distintas para un vitral: círculos, rectángulos y triángulos.
—Necesito el área de todos juntos. Sin preguntarle a cada uno qué forma es.

#### Gheco sugiere
Una clase **abstracta** es una base que no se puede usar sola: solo sirve para que otras hereden. Sus métodos se declaran **virtuales puros**, con `= 0` y sin código:

```cpp
virtual double area() const = 0;
```

Cada derivada **tiene que** escribirlos. Guardá las figuras en `std::vector<std::unique_ptr<Figura>>` y llamá `f->area()`: cada una responde con su propia cuenta.

Cosas nuevas del código: `nullptr` es el puntero que no apunta a nada; `f.get()` da el puntero común que guarda un `unique_ptr`; `std::sqrt` saca la raíz cuadrada, y `<numbers>` trae constantes como `std::numbers::pi`.

#### Desafío
Escribí `class Figura` **abstracta** con `area()`, `perimetro()` y `nombre()`
virtuales puros, y tres derivadas: `Circulo(r)`, `Rectangulo(a, b)` (que se llama
"cuadrado" si los lados son iguales) y `Triangulo(a, b, c)` (área con la fórmula de
Herón: `s = perímetro / 2`, `área = √(s(s−a)(s−b)(s−c))`). La entrada trae figuras
como `c 2`, `r 3 4`, `t 3 4 5`. Guardalas en un
`std::vector<std::unique_ptr<Figura>>` y mostrá cada una, el área total y la más
grande. Todo con 2 decimales.

**Para superarla:**
- `Figura` es abstracta y tiene destructor virtual.
- Las derivadas usan `override`.
- El recorrido no pregunta el tipo: llama a los métodos virtuales.

#### Pasos
1. `class Figura` con `virtual ~Figura() = default;` y tres virtuales puros: `area()`, `perimetro()` y `nombre()` (todos `const` y `= 0`).
2. `Circulo(r)`: `std::numbers::pi * r_ * r_` y `2 * std::numbers::pi * r_`, nombre `"círculo"`.
3. `Rectangulo(a, b)`: `a_ * b_` y `2 * (a_ + b_)`, nombre `a_ == b_ ? "cuadrado" : "rectángulo"`.
4. `Triangulo(a, b, c)`: perímetro la suma; área con `double s = perimetro() / 2;` y `std::sqrt(s * (s - a_) * (s - b_) * (s - c_))`.
5. En `main`: `std::vector<std::unique_ptr<Figura>> vitral;`. Leé el tipo y, según sea `"c"`, `"r"` o `"t"`, los números y `vitral.push_back(std::make_unique<...>(...))`.
6. `std::fixed << std::setprecision(2)`. Mostrá cada una (`nombre`, área y perímetro), sumá y guardá la mayor (`f.get()`). Al final, `"Vidrio total: "` y `"La pieza más grande: "`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <cmath>
#include <iomanip>
#include <iostream>
#include <memory>
#include <numbers>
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
c 2
r 3 4
t 3 4 5
r 5 5
c 0.5
```

#### Salida esperada
```
círculo: área 12.57, perímetro 12.57
rectángulo: área 12.00, perímetro 14.00
triángulo: área 6.00, perímetro 12.00
cuadrado: área 25.00, perímetro 20.00
círculo: área 0.79, perímetro 3.14
Vidrio total: 56.35
La pieza más grande: cuadrado
```

#### Solución
```cpp
// Mision 1 - Las figuras del vitral: una base abstracta y tres derivadas.
#include <cmath>
#include <iomanip>
#include <iostream>
#include <memory>
#include <numbers>
#include <string>
#include <vector>

class Figura {
public:
    virtual ~Figura() = default;
    virtual double area() const = 0;
    virtual double perimetro() const = 0;
    virtual std::string nombre() const = 0;
};

class Circulo : public Figura {
public:
    explicit Circulo(double r) : r_(r) {}
    double area() const override { return std::numbers::pi * r_ * r_; }
    double perimetro() const override { return 2 * std::numbers::pi * r_; }
    std::string nombre() const override { return "círculo"; }

private:
    double r_;
};

class Rectangulo : public Figura {
public:
    Rectangulo(double a, double b) : a_(a), b_(b) {}
    double area() const override { return a_ * b_; }
    double perimetro() const override { return 2 * (a_ + b_); }
    std::string nombre() const override { return a_ == b_ ? "cuadrado" : "rectángulo"; }

private:
    double a_;
    double b_;
};

class Triangulo : public Figura {
public:
    Triangulo(double a, double b, double c) : a_(a), b_(b), c_(c) {}
    double perimetro() const override { return a_ + b_ + c_; }
    double area() const override
    {
        double s = perimetro() / 2;                        // formula de Heron
        return std::sqrt(s * (s - a_) * (s - b_) * (s - c_));
    }
    std::string nombre() const override { return "triángulo"; }

private:
    double a_;
    double b_;
    double c_;
};

int main()
{
    std::vector<std::unique_ptr<Figura>> vitral;
    std::string tipo;
    while (std::cin >> tipo) {
        if (tipo == "c") {
            double r = 0;
            std::cin >> r;
            vitral.push_back(std::make_unique<Circulo>(r));
        } else if (tipo == "r") {
            double a = 0, b = 0;
            std::cin >> a >> b;
            vitral.push_back(std::make_unique<Rectangulo>(a, b));
        } else if (tipo == "t") {
            double a = 0, b = 0, c = 0;
            std::cin >> a >> b >> c;
            vitral.push_back(std::make_unique<Triangulo>(a, b, c));
        }
    }
    std::cout << std::fixed << std::setprecision(2);
    double total = 0;
    const Figura* mayor = nullptr;
    for (const std::unique_ptr<Figura>& f : vitral) {
        std::cout << f->nombre() << ": área " << f->area() << ", perímetro " << f->perimetro() << "\n";
        total += f->area();
        if (mayor == nullptr || f->area() > mayor->area()) {
            mayor = f.get();
        }
    }
    std::cout << "Vidrio total: " << total << "\n";
    if (mayor != nullptr) {
        std::cout << "La pieza más grande: " << mayor->nombre() << "\n";
    }
    return 0;
}
```

#### Al superarla
El área total sale exacta. Lima corta el vidrio justo y no le sobra ni un pedacito.

#### Imagen
- Vidrios de colores cortados en círculos, rectángulos y triángulos sobre una mesa de luz.
- Lima mide un triángulo; Bron sostiene un círculo contra la ventana.

### Micro-misión R02-N07-P5 · La cuadrilla de autómatas

```meta
lugar: El patio de los autómatas
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R02-N07-M2
```

#### Escena
Tesla tiene una cuadrilla de autómatas: cargadores, soldadores y un aprendiz. Quiere saber cuánto rinde cada uno en un turno.
—La misma orden para todos. Cada uno trabaja a su manera.

#### Gheco sugiere
`Automata` es abstracta, con `trabajar()` y `costo_por_hora()` virtuales puros. Cada derivada trabaja distinto:

- el soldador cuenta sus horas y, cada tres, se enfría (esa hora no produce);
- el aprendiz cada hora produce 5 más que la anterior.

Recorré la cuadrilla con punteros a la base y llamá a los métodos: el `virtual` elige la versión de cada uno.

#### Desafío
Escribí `class Automata` abstracta con `trabajar()` (produce algo en una hora y lo
devuelve) y `costo_por_hora()`. Tres tipos:
- **Cargador**: produce 30 por hora, cuesta 12.
- **Soldador**: produce 45, pero cada tercera hora se enfría y produce 0; cuesta 20.
- **Aprendiz**: la primera hora produce 5 y cada hora produce 5 más; cuesta 4.

Leé la cantidad de horas y, para cada autómata de la cuadrilla, mostrá cuánto
produjo, cuánto costó y cuánto rinde (producción − costo). Probá heredar el
constructor con `using Automata::Automata;`.

**Para superarla:**
- `trabajar()` no es `const`: algunos autómatas guardan estado.
- La cuadrilla es un vector de `unique_ptr<Automata>`.

#### Pasos
1. `class Automata` con `explicit Automata(const std::string& nombre)`, destructor virtual, `virtual int trabajar() = 0;`, `virtual int costo_por_hora() const = 0;` y `nombre()`.
2. `Cargador`: `using Automata::Automata;`, produce 30 y cuesta 12.
3. `Soldador`: guarda `int horas_ = 0;`. `trabajar()` → `horas_++;` y `return horas_ % 3 == 0 ? 0 : 45;`. Cuesta 20.
4. `Aprendiz`: guarda `int ritmo_ = 0;`. `trabajar()` → `ritmo_ += 5;` y `return ritmo_;`. Cuesta 4.
5. En `main`: el vector con `make_unique<Cargador>("Cargo-1")`, `<Soldador>("Chispa")` y `<Aprendiz>("Tuerca")`. Leé las horas.
6. Para cada uno, sumá `trabajar()` las horas que sean, calculá el costo y mostrá `nombre << ": produjo " << produccion << ", costó " << costo << ", rinde " << produccion - costo`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <memory>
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
6
```

#### Salida esperada
```
Cargo-1: produjo 180, costó 72, rinde 108
Chispa: produjo 180, costó 120, rinde 60
Tuerca: produjo 105, costó 24, rinde 81
```

#### Solución
```cpp
// Mision 2 - La cuadrilla de automatas: cada tipo trabaja distinto.
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Automata {
public:
    explicit Automata(const std::string& nombre) : nombre_(nombre) {}
    virtual ~Automata() = default;

    // Hace su trabajo de una hora y devuelve cuanto produjo.
    virtual int trabajar() = 0;
    virtual int costo_por_hora() const = 0;

    const std::string& nombre() const { return nombre_; }

private:
    std::string nombre_;
};

class Cargador : public Automata {
public:
    using Automata::Automata;              // hereda el constructor de la base
    int trabajar() override { return 30; }
    int costo_por_hora() const override { return 12; }
};

class Soldador : public Automata {
public:
    using Automata::Automata;
    int trabajar() override
    {
        horas_++;
        return horas_ % 3 == 0 ? 0 : 45;   // cada tres horas se enfria y no produce
    }
    int costo_por_hora() const override { return 20; }

private:
    int horas_ = 0;
};

class Aprendiz : public Automata {
public:
    using Automata::Automata;
    int trabajar() override
    {
        ritmo_ += 5;                       // aprende: cada hora produce mas
        return ritmo_;
    }
    int costo_por_hora() const override { return 4; }

private:
    int ritmo_ = 0;
};

int main()
{
    std::vector<std::unique_ptr<Automata>> cuadrilla;
    cuadrilla.push_back(std::make_unique<Cargador>("Cargo-1"));
    cuadrilla.push_back(std::make_unique<Soldador>("Chispa"));
    cuadrilla.push_back(std::make_unique<Aprendiz>("Tuerca"));

    int horas = 0;
    std::cin >> horas;
    for (const std::unique_ptr<Automata>& a : cuadrilla) {
        int produccion = 0;
        for (int h = 0; h < horas; h++) {
            produccion += a->trabajar();
        }
        int costo = a->costo_por_hora() * horas;
        std::cout << a->nombre() << ": produjo " << produccion << ", costó " << costo
                  << ", rinde " << produccion - costo << "\n";
    }
    return 0;
}
```

#### Al superarla
El aprendiz termina rindiendo más que el soldador. Tesla lo asciende a cargador.

#### Imagen
- Un patio con autómatas trabajando: uno levanta cajas, otro suelda con chispas y uno chiquito barre.
- Tesla mira un tablero de rendimiento; Bron le da una palmada al autómata chiquito.

### Micro-misión R02-N07-P6 · El rebanado

```meta
lugar: El patio de los autómatas
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R02-N07-M3
```

#### Escena
Lima le pasa el mismo engranaje a tres funciones distintas. Una lo describe bien y las otras… no tanto.
—Anotá qué va a decir cada una antes de verlo.

#### Gheco sugiere
Si una función recibe una `Pieza` **por valor**, se hace una copia de la parte de `Pieza` y lo del `Engranaje` se pierde: se **rebana**, y `describir()` usa la versión de la base.

Si la recibe **por referencia** (`const Pieza&`) o por puntero, no se copia nada: la función trabaja con el objeto real, y el `virtual` llama a la versión del engranaje. Mostrá las dos formas para ver la diferencia.

#### Desafío
Escribí `class Pieza` con `virtual describir()` y `class Engranaje` que lo
redefine. Pasale un engranaje a tres funciones: una que recibe `Pieza` **por
valor**, otra por `const Pieza&` y otra por `const Pieza*`. Después, copiá el
engranaje en una variable `Pieza`. **Antes de ejecutar**, anotá qué va a mostrar
cada una. Explicá en un comentario por qué la primera y la última "se equivocan".

**Para superarla:**
- Muestra las cuatro formas.
- El comentario explica el rebanado.

#### Pasos
1. `class Pieza` con destructor virtual y `virtual std::string describir() const { return "una pieza cualquiera"; }`.
2. `class Engranaje : public Pieza` con `describir() const override` → `"un engranaje de 24 dientes"`.
3. Tres funciones: `por_valor(Pieza p)`, `por_referencia(const Pieza& p)` y `por_puntero(const Pieza* p)`. Cada una muestra su nombre (copiá los espacios de la salida) y `describir()`.
4. En `main`: `Engranaje e;`, las tres llamadas (`&e` para el puntero) y `Pieza copia = e;` con `"copia:          "`.
5. Agregá un comentario: por valor y en la copia se guarda solo la parte `Pieza` (se «rebana»).
6. Antes de ejecutar, anotá qué esperás. Tocá **Ejecutar** y compará.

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

#### Salida esperada
```
por valor:      una pieza cualquiera
por referencia: un engranaje de 24 dientes
por puntero:    un engranaje de 24 dientes
copia:          una pieza cualquiera
```

#### Solución
```cpp
// Mision 3 - El rebanado: por valor se pierde el tipo real; por referencia, no.
#include <iostream>
#include <string>

class Pieza {
public:
    virtual ~Pieza() = default;
    virtual std::string describir() const { return "una pieza cualquiera"; }
};

class Engranaje : public Pieza {
public:
    std::string describir() const override { return "un engranaje de 24 dientes"; }
};

void por_valor(Pieza p)          // se COPIA solo la parte Pieza: se "rebana"
{
    std::cout << "por valor:      " << p.describir() << "\n";
}

void por_referencia(const Pieza& p)
{
    std::cout << "por referencia: " << p.describir() << "\n";
}

void por_puntero(const Pieza* p)
{
    std::cout << "por puntero:    " << p->describir() << "\n";
}

int main()
{
    Engranaje e;
    por_valor(e);
    por_referencia(e);
    por_puntero(&e);
    Pieza copia = e;             // otra vez: la copia es solo una Pieza
    std::cout << "copia:          " << copia.describir() << "\n";
    return 0;
}
```

#### Al superarla
Bron entiende por qué la copia se equivoca. Lima le regala un engranaje entero, sin rebanar.

#### Imagen
- Un engranaje de bronce cortado a la mitad al lado de uno entero, sobre una mesa de taller.
- Lima señala la mitad cortada; Bron sostiene el entero.

### Encargo R02-N07-E1 · Los medios de pago

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Una tienda acepta tres medios de pago, cada uno con su recargo:
- **efectivo**: 10% de descuento (recargo negativo);
- **tarjeta**: 4% por cuota si son 2 o más cuotas (en 1 cuota, sin recargo);
- **transferencia**: $150 fijos si el monto es de $100000 o menos.

Escribí una base abstracta `Pago` con `recargo()` y `medio()` virtuales puros y un
`total()` común. La entrada trae pagos como `efectivo 5000`, `tarjeta 60000 3` o
`transferencia 80000`. Mostrá cada pago con su total y lo cobrado en el día.

#### Criterio de aprobación

- `total()` no es virtual: usa `recargo()`, que sí lo es.
- Agregar un medio nuevo solo requiere una clase nueva.

#### Entrada de ejemplo

```
efectivo 5000
tarjeta 60000 3
transferencia 80000
tarjeta 12000 1
transferencia 250000
```

#### Salida esperada

```
efectivo: $5000.00 -> $4500.00
tarjeta en 3 cuota(s): $60000.00 -> $67200.00
transferencia: $80000.00 -> $80150.00
tarjeta en 1 cuota(s): $12000.00 -> $12000.00
transferencia: $250000.00 -> $250000.00
Total cobrado: $413850.00
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Medios de pago: cada uno calcula su recargo.
#include <iomanip>
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Pago {
public:
    explicit Pago(double monto) : monto_(monto) {}
    virtual ~Pago() = default;
    virtual double recargo() const = 0;
    virtual std::string medio() const = 0;
    double total() const { return monto_ + recargo(); }
    double monto() const { return monto_; }

protected:
    double monto_;
};

class Efectivo : public Pago {
public:
    using Pago::Pago;
    double recargo() const override { return -monto_ * 0.10; }     // 10% de descuento
    std::string medio() const override { return "efectivo"; }
};

class Tarjeta : public Pago {
public:
    Tarjeta(double monto, int cuotas) : Pago(monto), cuotas_(cuotas) {}
    double recargo() const override { return cuotas_ <= 1 ? 0 : monto_ * 0.04 * cuotas_; }
    std::string medio() const override { return "tarjeta en " + std::to_string(cuotas_) + " cuota(s)"; }

private:
    int cuotas_;
};

class Transferencia : public Pago {
public:
    using Pago::Pago;
    double recargo() const override { return monto_ > 100000 ? 0 : 150; }   // costo fijo si es chica
    std::string medio() const override { return "transferencia"; }
};

int main()
{
    std::vector<std::unique_ptr<Pago>> pagos;
    std::string tipo;
    double monto = 0;
    while (std::cin >> tipo >> monto) {
        if (tipo == "efectivo") {
            pagos.push_back(std::make_unique<Efectivo>(monto));
        } else if (tipo == "tarjeta") {
            int cuotas = 1;
            std::cin >> cuotas;
            pagos.push_back(std::make_unique<Tarjeta>(monto, cuotas));
        } else if (tipo == "transferencia") {
            pagos.push_back(std::make_unique<Transferencia>(monto));
        }
    }
    std::cout << std::fixed << std::setprecision(2);
    double cobrado = 0;
    for (const std::unique_ptr<Pago>& p : pagos) {
        std::cout << p->medio() << ": $" << p->monto() << " -> $" << p->total() << "\n";
        cobrado += p->total();
    }
    std::cout << "Total cobrado: $" << cobrado << "\n";
    return 0;
}
```

#### Pruebas

##### Transferencia justo en el tope
```entrada
transferencia 100000
transferencia 100000.01
```
```salida
transferencia: $100000.00 -> $100150.00
transferencia: $100000.01 -> $100000.01
Total cobrado: $200150.01
```

##### Tarjeta en 12 cuotas
```entrada
tarjeta 10000 12
efectivo 0.5
```
```salida
tarjeta en 12 cuota(s): $10000.00 -> $14800.00
efectivo: $0.50 -> $0.45
Total cobrado: $14800.45
```

##### Sin pagos
```entrada
```
```salida
Total cobrado: $0.00
```

### Prueba del sello

#### ¿Qué hace `virtual`?

Que al llamar al método por referencia o puntero a la base, se ejecute la versión del tipo real del objeto.

#### ¿Para qué sirve `override`?

Para que el compilador verifique que el método realmente redefine un virtual de la base.

#### ¿Qué es una clase abstracta? ¿Se pueden crear objetos de ella?

Una clase con al menos un método virtual puro (`= 0`). No se pueden crear objetos de ella, solo de derivadas que definan todo.

#### ¿Por qué la base necesita destructor virtual?

Para que, al destruir una derivada a través de un puntero a la base, se ejecute el destructor correcto.

#### ¿Por qué no sirve `std::vector<Entidad>` para guardar guerreros y arqueras?

Porque cada lugar guarda una `Entidad`: las derivadas se rebanan. Hay que guardar punteros (`unique_ptr<Entidad>`).

### Soluciones (docente)

Material original: `03-C++/09-Polimorfismo`. `std::unique_ptr` se usa como receta; se explica a fondo en la rama 3 (Punteros inteligentes).

## R02-N08 · Programas en varios archivos

```meta
tipo: tema
padre: R02-N07
precio: 10
criatura: esqueleto
temas: prog.modulos, cal.build
```

### Crónica

La Sala de los Planos tiene un orden estricto: en un cajón, la **ficha** de cada máquina (qué hace, qué palancas tiene); en otro, los **planos de detalle** (cómo está hecha por dentro). El que usa una máquina lee la ficha. Solo el que la construye abre el detalle.

Ordenando los cajones, Bron encuentra el **plano de las bisagras** del pedido viejo, dibujado por Tesla. Las medidas no cierran con ninguna puerta de la Ciudadela. Tesla lo agarra, lo mira un rato, y lo vuelve a guardar sin decir nada.

—Un programa de cinco mil líneas en un solo archivo es un plano ilegible —dice {mentor}—. Cada clase va en su par de archivos: la ficha y el detalle. Y un capataz, **CMake**, sabe juntarlos.

### Objetivos

Separar un programa en varios archivos: **headers** (`.h`) con las declaraciones
y **fuentes** (`.cpp`) con las definiciones; evitar las inclusiones dobles;
compilar y enlazar varios `.cpp`; reconocer los errores del enlazador; y armar
un proyecto con **CMake**.

### Antes de empezar

- Clases, herencia y polimorfismo (nodos anteriores).
- Los tres pasos del compilador (Clase 0).

### Explicación

#### Declaración y definición
- Una **declaración** dice que algo existe y cómo se usa: `double altura() const;`
  o `class Torre { ... };` con los prototipos de sus métodos.
- Una **definición** dice cómo está hecho: el cuerpo del método.

Para usar una clase, alcanza con su declaración. Por eso se separan:

| Archivo | Tiene | Lo lee |
|---|---|---|
| `Torre.h` (*header*) | la declaración de la clase | quien **usa** la torre |
| `Torre.cpp` | la definición de cada método | solo el compilador |
| `main.cpp` | el programa que usa las torres | |

#### El header
```cpp
#pragma once
#include <string>

class Torre {
public:
    Torre(const std::string& nombre, int pisos);
    double altura() const;
private:
    std::string nombre_;
    int pisos_;
};
```
- `#pragma once` evita que el header se incluya **dos veces** en el mismo `.cpp`
  (pasaría si `main.cpp` incluye `Torre.h` y también `Arena.h`, que a su vez incluye
  `Torre.h`). La forma clásica equivalente son los *include guards*:
  `#ifndef TORRE_H` / `#define TORRE_H` / … / `#endif`.
- El header incluye **lo que él mismo usa** (`<string>`, porque declara un
  `std::string`).
- Los métodos cortísimos (un getter de una línea) pueden quedar definidos en el
  header.

#### El `.cpp`
```cpp
#include "Torre.h"          // comillas: un archivo del proyecto

double Torre::altura() const
{
    return pisos_ * 3.5;
}
```
Cada método se define con `Clase::` adelante, para decir de qué clase es. `#include
"..."` busca en la carpeta del proyecto; `#include <...>`, en la biblioteca.

#### Compilar varios archivos
```bash
g++ -std=c++20 -Wall -Wextra -o ciudadela main.cpp Torre.cpp
```
Por dentro, cada `.cpp` se compila **por separado** en un archivo objeto (`.o`), y
al final el **enlazador** los une. Se puede hacer en pasos:
```bash
g++ -std=c++20 -Wall -Wextra -c Torre.cpp     # -> Torre.o
g++ -std=c++20 -Wall -Wextra -c main.cpp      # -> main.o
g++ -o ciudadela main.o Torre.o               # enlazar
```
La ventaja: si solo cambiás `main.cpp`, solo se recompila ese. En **Windows**
los comandos son los mismos (en la terminal de MSYS2 o la de VS Code), con
`-o ciudadela.exe`.

En un IDE, varios archivos van en un **proyecto**: en **ZinjaI**, Archivo → Nuevo
proyecto y agregar los `.cpp` y `.h`; en **Code::Blocks**, Archivo → Nuevo →
Proyecto (*Console application*, en C++) y Proyecto → Agregar archivos. El IDE
compila cada `.cpp` y los enlaza solo.

Los errores del **enlazador** se ven distintos: no mencionan una línea, sino un
nombre que "no está definido" o "está definido dos veces".

#### CMake: el capataz
En un proyecto de muchos archivos, nadie escribe el comando de `g++` a mano. Se
usa **CMake**, que lee un archivo `CMakeLists.txt`:
```cmake
cmake_minimum_required(VERSION 3.16)
project(ciudadela CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(ciudadela main.cpp Torre.cpp)
target_compile_options(ciudadela PRIVATE -Wall -Wextra)
```
Y se compila con:
```bash
cmake -B build              # prepara la carpeta build (una sola vez)
cmake --build build         # compila solo lo que cambió
./build/ciudadela           # Linux
build\ciudadela.exe         # Windows
```
Para agregar un archivo nuevo al proyecto, se suma a la lista de
`add_executable`. CMake funciona igual en Linux, Windows y macOS, y lo entienden
todos los editores (VS Code con la extensión *CMake Tools*, CLion, Qt Creator).
Instalalo con `sudo apt install cmake` en Linux; en Windows, con MSYS2
(`pacman -S mingw-w64-ucrt-x86_64-cmake mingw-w64-ucrt-x86_64-ninja`, y después
`cmake -B build -G Ninja`) o con el instalador de `cmake.org`.

#### Cómo entregar un proyecto de varios archivos
Comprimí la carpeta (sin la carpeta `build`) en un `.zip` y subila.

> **Si venís de C.** Es la misma idea que `.h` y `.c`, con clases en vez de
> funciones sueltas, y CMake en lugar de un Makefile escrito a mano.

#### Cómo compilarlo y ejecutarlo

Es un proyecto de varios archivos, así que se compila en tu compu:
- **ZinjaI o Code::Blocks** (Linux y Windows): un proyecto nuevo con los `.cpp` y los `.h`, y **F9**.
- **Terminal:** `g++ -std=c++20 -Wall -Wextra *.cpp -o programa` (en Windows, `-o programa.exe`), o con CMake, como arriba.

### Código de ejemplo

`Torre.h`

```cpp
#pragma once   // que este archivo se incluya una sola vez por .cpp

#include <string>

// La DECLARACION de la clase: que tiene y que sabe hacer (la "interfaz").
class Torre {
public:
    Torre(const std::string& nombre, int pisos);

    void construir(int pisos);
    double altura() const;
    const std::string& nombre() const { return nombre_; }   // los metodos cortisimos pueden quedar aca
    int pisos() const { return pisos_; }

private:
    std::string nombre_;
    int pisos_;
};

// Una funcion libre del mismo modulo: aca solo el prototipo.
void mostrar(const Torre& t);
```

`Torre.cpp`

```cpp
#include "Torre.h"   // comillas: un archivo del proyecto; <...>: de la biblioteca

#include <iostream>

// La DEFINICION de cada metodo: Clase::metodo
Torre::Torre(const std::string& nombre, int pisos) : nombre_(nombre), pisos_(pisos > 0 ? pisos : 1) {}

void Torre::construir(int pisos)
{
    if (pisos > 0) {
        pisos_ += pisos;
    }
}

double Torre::altura() const
{
    return pisos_ * 3.5;
}

void mostrar(const Torre& t)
{
    std::cout << t.nombre() << ": " << t.pisos() << " pisos, " << t.altura() << " m\n";
}
```

`main.cpp`

```cpp
#include "Torre.h"

#include <vector>

int main()
{
    std::vector<Torre> ciudadela = {Torre("Norte", 4), Torre("Reloj", 9), Torre("Faro", -2)};
    ciudadela[0].construir(3);
    for (const Torre& t : ciudadela) {
        mostrar(t);
    }
    return 0;
}
```

`CMakeLists.txt`

```cmake
cmake_minimum_required(VERSION 3.16)
project(ciudadela CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Un ejecutable hecho de varios .cpp (los .h no se listan: los trae el #include)
add_executable(ciudadela main.cpp Torre.cpp)
target_compile_options(ciudadela PRIVATE -Wall -Wextra)
```

### Salida esperada

```
Norte: 7 pisos, 24.5 m
Reloj: 9 pisos, 31.5 m
Faro: 1 pisos, 3.5 m
```

### ¿Para qué sirve?

Todo proyecto real de C++ está partido en decenas o miles de archivos: un motor de juegos, un navegador, una aplicación de escritorio. Separar declaración y definición permite trabajar en equipo (cada uno en su módulo), recompilar solo lo que cambió y reutilizar módulos en otros proyectos. CMake es el sistema de construcción más usado en C++: lo vas a encontrar en casi cualquier repositorio.

### Errores habituales

**Esqueleto: un método declarado y nunca definido.** Compila, pero el enlazador no
lo encuentra:
```
/usr/bin/ld: main.o: in function `main':
main.cpp:(.text+0x32): undefined reference to `Torre::altura() const'
collect2: error: ld returned 1 exit status
```
(Con la terminal en español: "referencia a `Torre::altura() const' sin definir".)
O falta definirlo en el `.cpp`, o el `.cpp` no está en el comando de compilación (o
en `add_executable`).

**Esqueleto: definido dos veces.**
```
Torre.cpp:(.text+0x0): multiple definition of `Torre::altura() const'; Torre2.cpp: first defined here
```
Dos `.cpp` definen lo mismo, o una función **no** `inline` está definida en un
header que incluyen dos `.cpp`.

**Slime: el header sin `#pragma once`.** Incluido dos veces:
```
nog.h:1:8: error: redefinition of ‘struct P’
```

**Esqueleto: definir un método sin incluir su header.**
```
Torre.cpp:1:5: error: ‘Torre’ has not been declared
```

**Ogro: olvidar el `Torre::`.** `double altura() const { ... }` en el `.cpp` define
una función suelta llamada `altura`, no el método. El resultado es otro
"undefined reference".

**Ogro: compilar solo `main.cpp`.** `g++ main.cpp` sin `Torre.cpp` da "undefined
reference" para **todos** los métodos de `Torre`.

### Micro-misión R02-N08-P1 · La ficha y el detalle

```meta
lugar: La Sala de los Planos
personajes: Bron, Lima
carta: Declarar y definir | en la clase se DECLARA int pisos() const; · afuera se DEFINE int Torre::pisos() const { ... } · Torre:: dice de quién es
recompensa: xp 10, oro 10
```

#### Escena
En la Sala de los Planos, la **ficha** de cada máquina va en un cajón y el **detalle** en otro. Bron escribió el detalle del método afuera de la clase, pero se olvidó de decir de qué clase es, y el Taller cree que es una función suelta.

#### Gheco sugiere
En proyectos grandes, cada clase se reparte en dos archivos:

- la **ficha**, `Torre.h`: la clase con sus datos y los métodos **declarados** (solo la primera línea, con `;`);
- el **detalle**, `Torre.cpp`: el código de cada método.

Afuera de la clase, el nombre del método lleva adelante el nombre de la clase y `::`, para que C++ sepa de quién es:

```cpp
int Torre::altura() const { ... }
```

#### Desafío
Decí de qué clase es el método.

#### Pasos
1. Afuera de la clase, el método tiene que decir de qué clase es.
2. Cambiá `int altura() const` por `int Torre::altura() const`.
3. Tocá **Ejecutar**. Tiene que salir `Altura: 36 metros`.

#### Código inicial
```cpp
#include <iostream>

// La ficha (iria en Torre.h)
class Torre {
public:
    explicit Torre(int pisos) : pisos_(pisos) {}
    int altura() const;

private:
    int pisos_;
};

// El detalle (iria en Torre.cpp)
int altura() const
{
    return pisos_ * 3;
}

int main()
{
    Torre t(12);
    std::cout << "Altura: " << t.altura() << " metros\n";
    return 0;
}
```

#### Salida esperada
```
Altura: 36 metros
```

#### Solución
```cpp
#include <iostream>

// La ficha (iria en Torre.h)
class Torre {
public:
    explicit Torre(int pisos) : pisos_(pisos) {}
    int altura() const;

private:
    int pisos_;
};

// El detalle (iria en Torre.cpp)
int Torre::altura() const
{
    return pisos_ * 3;
}

int main()
{
    Torre t(12);
    std::cout << "Altura: " << t.altura() << " metros\n";
    return 0;
}
```

#### Al superarla
Treinta y seis metros. Lima guarda la ficha en un cajón y el detalle en otro, con etiquetas.

#### Imagen
- Dos cajones de un archivo: uno dice «ficha» y otro «detalle».
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) guarda papeles con etiquetas.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene un plano.

### Micro-misión R02-N08-P2 · El esqueleto del enlazador

```meta
lugar: La Sala de los Planos
personajes: Bron, Gheco
criatura: esqueleto
carta: undefined reference | un método DECLARADO que nadie DEFINIÓ · compila, pero el enlazador no encuentra el cuerpo
recompensa: xp 10, oro 10
```

#### Escena
Del cajón de los detalles sale un **esqueleto** que grita «undefined reference». La ficha de la torre promete un método `pisos()`, pero nadie escribió su detalle. Gheco señala la línea del error: no tiene número de línea, tiene un nombre.

#### Gheco sugiere
Si la ficha promete un método y nunca escribís su detalle, el programa compila, pero al final el **enlazador** (el que junta todas las partes) no lo encuentra y da un error como `undefined reference`.

La solución es escribir la definición, con el nombre de la clase y `::` adelante.

#### Desafío
Escribí el detalle que prometió la ficha.

#### Pasos
1. La ficha promete `pisos()`, pero falta su detalle.
2. Arriba de `Torre::altura`, agregá `int Torre::pisos() const { return pisos_; }`.
3. Tocá **Ejecutar**. Tiene que salir `15 pisos, 45 metros`.

#### Código inicial
```cpp
#include <iostream>

class Torre {
public:
    explicit Torre(int pisos) : pisos_(pisos) {}
    int pisos() const;
    int altura() const;

private:
    int pisos_;
};

int Torre::altura() const
{
    return pisos_ * 3;
}

int main()
{
    Torre t(15);
    std::cout << t.pisos() << " pisos, " << t.altura() << " metros\n";
    return 0;
}
```

#### Salida esperada
```
15 pisos, 45 metros
```

#### Solución
```cpp
#include <iostream>

class Torre {
public:
    explicit Torre(int pisos) : pisos_(pisos) {}
    int pisos() const;
    int altura() const;

private:
    int pisos_;
};

int Torre::pisos() const
{
    return pisos_;
}

int Torre::altura() const
{
    return pisos_ * 3;
}

int main()
{
    Torre t(15);
    std::cout << t.pisos() << " pisos, " << t.altura() << " metros\n";
    return 0;
}
```

#### Al superarla
El esqueleto encuentra su cuerpo y se va caminando, contento. Gheco anota: «undefined reference: falta un detalle».

#### Imagen
- Un esqueleto saliendo de un cajón de archivo con un cartel «undefined reference».
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) escribe en una hoja de detalle.
- Gheco (gecko de luz con antiparras) señala el cartel.

### Micro-misión R02-N08-P3 · La ficha que se pegó dos veces

```meta
lugar: La Sala de los Planos
personajes: Bron, Tesla
carta: Guardas | #ifndef TORRE_H · #define TORRE_H · ... · #endif (o #pragma once) · si el header se incluye dos veces, la segunda no pega nada
recompensa: xp 15, oro 15
```

#### Escena
Cuando un `.cpp` incluye dos headers que a su vez incluyen `Torre.h`, la ficha se pega **dos veces** y el Taller grita «redefinition». Tesla le muestra a Bron lo que pasa, pegando la ficha dos veces a mano.

#### Gheco sugiere
Si la misma ficha se incluye dos veces, la clase queda definida dos veces y el compilador se queja. Se evita con **guardas**:

```cpp
#ifndef MAPA_H
#define MAPA_H

// la ficha

#endif
```

La primera vez, `MAPA_H` no existe: se define y se pega la ficha. La segunda, ya existe, y todo se saltea. Acá el archivo está pegado dos veces, así que la guarda va en las dos copias.

#### Desafío
Poné las guardas para que la segunda copia no pegue nada.

#### Pasos
1. Envolvé cada copia de la clase entre guardas.
2. Arriba de cada `class Torre {`: `#ifndef TORRE_H` y `#define TORRE_H`.
3. Debajo de cada `};`, `#endif`.
4. Tocá **Ejecutar**. Tiene que salir `La torre tiene 12 pisos`.

#### Código inicial
```cpp
#include <iostream>

// Torre.h, pegado por el primer #include
class Torre {
public:
    int pisos = 12;
};

// Torre.h otra vez, pegado por un segundo #include
class Torre {
public:
    int pisos = 12;
};

int main()
{
    Torre t;
    std::cout << "La torre tiene " << t.pisos << " pisos\n";
    return 0;
}
```

#### Salida esperada
```
La torre tiene 12 pisos
```

#### Solución
```cpp
#include <iostream>

// Torre.h, pegado por el primer #include
#ifndef TORRE_H
#define TORRE_H
class Torre {
public:
    int pisos = 12;
};
#endif

// Torre.h otra vez, pegado por un segundo #include
#ifndef TORRE_H
#define TORRE_H
class Torre {
public:
    int pisos = 12;
};
#endif

int main()
{
    Torre t;
    std::cout << "La torre tiene " << t.pisos << " pisos\n";
    return 0;
}
```

#### Al superarla
La segunda copia se saltea sola. Mientras ordena los cajones, Bron encuentra el **plano de las bisagras** del Vidriero, dibujado por Tesla. Las medidas no cierran con ninguna puerta. Tesla lo guarda sin decir nada.

#### Imagen
- Dos hojas iguales de una ficha de torre, la segunda tachada con una línea suave.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene un plano de bisagras con medidas raras.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) se lo saca de la mano con cuidado.

### Misión R02-N08-M1 · Separar la cuenta

```meta
entrega: archivo
entorno: local
monedas: 4
xp: 10
extensiones: zip, cpp, h, txt
```

#### Consigna

Tomá la `Cuenta` del Gremio (Encapsulamiento) y separala en `Cuenta.h`,
`Cuenta.cpp` y `main.cpp`, con un `CMakeLists.txt`. Compilá con CMake y probá con
la entrada de ejemplo. Entregá un `.zip` con los cuatro archivos.

#### Criterio de aprobación

- `Cuenta.h` tiene `#pragma once` y solo declaraciones (salvo getters de una línea).
- `Cuenta.cpp` define cada método con `Cuenta::`.
- El `CMakeLists.txt` lista los dos `.cpp` y compila sin advertencias.

#### Entrada de ejemplo

```
d 5000
e 1200
e 9000
d -50
e 3800
d 250.5
```

#### Salida esperada

```
d 5000.00 ok -> $5000.00
e 1200.00 ok -> $3800.00
e 9000.00 rechazado -> $3800.00
d -50.00 rechazado -> $3800.00
e 3800.00 ok -> $0.00
d 250.50 ok -> $250.50
Lima: 4 movimientos, saldo $250.50
```

#### Solución de referencia

```cpp
// ===== Cuenta.h =====
#pragma once

#include <string>
#include <vector>

class Cuenta {
public:
    explicit Cuenta(const std::string& titular);

    bool depositar(double monto);
    bool extraer(double monto);
    double saldo() const { return saldo_; }
    void resumen() const;

private:
    std::string titular_;
    double saldo_ = 0;
    std::vector<double> historial_;
};

// ===== Cuenta.cpp =====
#include "Cuenta.h"

#include <iostream>

Cuenta::Cuenta(const std::string& titular) : titular_(titular) {}

bool Cuenta::depositar(double monto)
{
    if (monto <= 0) {
        return false;
    }
    saldo_ += monto;
    historial_.push_back(monto);
    return true;
}

bool Cuenta::extraer(double monto)
{
    if (monto <= 0 || monto > saldo_) {
        return false;
    }
    saldo_ -= monto;
    historial_.push_back(-monto);
    return true;
}

void Cuenta::resumen() const
{
    std::cout << titular_ << ": " << historial_.size() << " movimientos, saldo $" << saldo_ << "\n";
}

// ===== main.cpp =====
#include "Cuenta.h"

#include <iomanip>
#include <iostream>

int main()
{
    std::cout << std::fixed << std::setprecision(2);
    Cuenta cuenta("Lima");
    char op = ' ';
    double monto = 0;
    while (std::cin >> op >> monto) {
        bool ok = (op == 'd') ? cuenta.depositar(monto) : cuenta.extraer(monto);
        std::cout << op << " " << monto << (ok ? " ok" : " rechazado") << " -> $" << cuenta.saldo() << "\n";
    }
    cuenta.resumen();
    return 0;
}

// ===== CMakeLists.txt =====
cmake_minimum_required(VERSION 3.16)
project(cuenta CXX)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
add_executable(cuenta main.cpp Cuenta.cpp)
target_compile_options(cuenta PRIVATE -Wall -Wextra)
```

### Misión R02-N08-M2 · El módulo de textos

```meta
entrega: archivo
entorno: local
monedas: 4
xp: 10
extensiones: zip, cpp, h, txt
```

#### Consigna

Armá un módulo `texto.h` / `texto.cpp` con cuatro funciones libres:
`mayusculas(s)`, `recortar(s)` (sin espacios al principio ni al final),
`palabras(s)` (un vector con las palabras separadas por espacios) y
`es_palindromo(s)` (ignora espacios y mayúsculas). En `main.cpp`, leé líneas hasta
el final y, para cada una, mostrá el texto recortado entre corchetes, cuántas
palabras tiene, el texto recortado en mayúsculas y si es palíndromo.

Para `recortar` te sirven `s.find_first_not_of(' ')`, `s.find_last_not_of(' ')` y
`s.substr(desde, cantidad)`. Si no encuentran nada, devuelven `std::string::npos`.

#### Criterio de aprobación

- Las funciones se declaran en `texto.h` y se definen en `texto.cpp`.
- El proyecto compila con CMake.
- Usa `static_cast<unsigned char>` antes de `std::toupper`.

#### Entrada de ejemplo

```
  hola mundo  
anita lava la tina
   
C++ en la Ciudadela
```

#### Salida esperada

```
[hola mundo] 2 palabra(s), HOLA MUNDO
[anita lava la tina] 4 palabra(s), ANITA LAVA LA TINA (palíndromo)
[] 0 palabra(s),  (palíndromo)
[C++ en la Ciudadela] 4 palabra(s), C++ EN LA CIUDADELA
```

#### Solución de referencia

```cpp
// ===== texto.h =====
#pragma once

#include <string>
#include <vector>

// Utilidades de texto del Gremio: funciones libres en un modulo propio.
std::string mayusculas(const std::string& s);
std::string recortar(const std::string& s);                  // sin espacios al principio ni al final
std::vector<std::string> palabras(const std::string& s);     // separadas por espacios
bool es_palindromo(const std::string& s);                    // ignora espacios y mayusculas

// ===== texto.cpp =====
#include "texto.h"

#include <cctype>

std::string mayusculas(const std::string& s)
{
    std::string r = s;
    for (char& c : r) {
        c = static_cast<char>(std::toupper(static_cast<unsigned char>(c)));
    }
    return r;
}

std::string recortar(const std::string& s)
{
    std::size_t ini = s.find_first_not_of(' ');
    if (ini == std::string::npos) {
        return "";
    }
    std::size_t fin = s.find_last_not_of(' ');
    return s.substr(ini, fin - ini + 1);
}

std::vector<std::string> palabras(const std::string& s)
{
    std::vector<std::string> r;
    std::string actual;
    for (char c : s) {
        if (c == ' ') {
            if (!actual.empty()) {
                r.push_back(actual);
                actual.clear();
            }
        } else {
            actual += c;
        }
    }
    if (!actual.empty()) {
        r.push_back(actual);
    }
    return r;
}

bool es_palindromo(const std::string& s)
{
    std::string limpio;
    for (char c : mayusculas(s)) {
        if (c != ' ') {
            limpio += c;
        }
    }
    for (std::size_t i = 0; i < limpio.size() / 2; i++) {
        if (limpio[i] != limpio[limpio.size() - 1 - i]) {
            return false;
        }
    }
    return true;
}

// ===== main.cpp =====
#include "texto.h"

#include <iostream>
#include <string>

int main()
{
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::cout << "[" << recortar(linea) << "] ";
        std::cout << palabras(linea).size() << " palabra(s), " << mayusculas(recortar(linea));
        std::cout << (es_palindromo(linea) ? " (palíndromo)" : "") << "\n";
    }
    return 0;
}

// ===== CMakeLists.txt =====
cmake_minimum_required(VERSION 3.16)
project(texto CXX)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
add_executable(texto main.cpp texto.cpp)
target_compile_options(texto PRIVATE -Wall -Wextra)
```

### Misión R02-N08-M3 · Cazar esqueletos del enlazador

```meta
entrega: archivo
entorno: local
monedas: 4
xp: 10
extensiones: txt, md, pdf
```

#### Consigna

Con el proyecto de la torre del ejemplo, provocá a propósito estos cuatro errores,
de a uno, y copiá la **primera línea importante** de cada mensaje:
1. Borrá la definición de `Torre::altura` del `.cpp`.
2. Compilá con `g++ main.cpp` (sin `Torre.cpp`).
3. En `Torre.cpp`, escribí `double altura() const` sin `Torre::`.
4. Sacá el `#pragma once` e incluí `Torre.h` dos veces en `main.cpp`.

Para cada uno, respondé: ¿lo detectó el **compilador** o el **enlazador**? ¿Cómo te
diste cuenta? Entregá las respuestas en un archivo de texto (`.txt` o `.md`).

#### Criterio de aprobación

- Reproduce los cuatro errores y copia el mensaje.
- Distingue bien los de compilador (tienen archivo:línea) y los de enlazador (`undefined reference`, `ld`).

### Encargo R02-N08-E1 · La biblioteca de fechas

```meta
entrega: archivo
entorno: local
monedas: 1
xp: 15
extensiones: zip, cpp, h, txt
```

#### Consigna

La administración del club necesita fechas. Armá `Fecha.h` / `Fecha.cpp` con una
clase `Fecha(dia, mes, anio)` que sabe si es válida (si no, queda en 1/1 de ese
año y `valida()` da `false`), el día del año (1 a 366), `sumar_dias(n)` y funciones
`static` `bisiesto(anio)` y `dias_del_mes(mes, anio)`. Agregá `operator<<` para
mostrarla como `dd/mm/aaaa`. Cada línea de la entrada trae `dia mes anio n`:
mostrá la fecha, su día del año y la fecha `n` días después.

Pista: en el header alcanza con `#include <iosfwd>` para declarar
`std::ostream&`; el `.cpp` incluye `<ostream>`.

#### Criterio de aprobación

- Separa declaración y definición.
- Valida meses y días, con años bisiestos.
- Cruza bien de mes y de año al sumar días.

#### Entrada de ejemplo

```
28 2 2024 2
31 12 2025 1
29 2 2023 0
15 7 2026 200
```

#### Salida esperada

```
28/02/2024 (día 59 del año) + 2 días = 01/03/2024
31/12/2025 (día 365 del año) + 1 días = 01/01/2026
29/2/2023: fecha inválida
15/07/2026 (día 196 del año) + 200 días = 31/01/2027
```

#### Solución de referencia

```cpp
// ===== Fecha.h =====
#pragma once

#include <iosfwd>

class Fecha {
public:
    Fecha(int dia, int mes, int anio);    // si es invalida, queda en 1/1/anio

    bool valida() const { return valida_; }
    int dia_del_anio() const;
    void sumar_dias(int n);               // n >= 0
    int dia() const { return dia_; }
    int mes() const { return mes_; }
    int anio() const { return anio_; }

    static bool bisiesto(int anio);
    static int dias_del_mes(int mes, int anio);

private:
    int dia_;
    int mes_;
    int anio_;
    bool valida_;
};

std::ostream& operator<<(std::ostream& os, const Fecha& f);

// ===== Fecha.cpp =====
#include "Fecha.h"

#include <ostream>

Fecha::Fecha(int dia, int mes, int anio)
    : dia_(dia), mes_(mes), anio_(anio),
      valida_(mes >= 1 && mes <= 12 && dia >= 1 && dia <= dias_del_mes(mes, anio))
{
    if (!valida_) {
        dia_ = 1;
        mes_ = 1;
    }
}

bool Fecha::bisiesto(int anio)
{
    return (anio % 4 == 0 && anio % 100 != 0) || anio % 400 == 0;
}

int Fecha::dias_del_mes(int mes, int anio)
{
    const int DIAS[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    if (mes < 1 || mes > 12) {
        return 0;
    }
    return (mes == 2 && bisiesto(anio)) ? 29 : DIAS[mes - 1];
}

int Fecha::dia_del_anio() const
{
    int total = dia_;
    for (int m = 1; m < mes_; m++) {
        total += dias_del_mes(m, anio_);
    }
    return total;
}

void Fecha::sumar_dias(int n)
{
    for (int i = 0; i < n; i++) {
        dia_++;
        if (dia_ > dias_del_mes(mes_, anio_)) {
            dia_ = 1;
            mes_++;
            if (mes_ > 12) {
                mes_ = 1;
                anio_++;
            }
        }
    }
}

std::ostream& operator<<(std::ostream& os, const Fecha& f)
{
    return os << (f.dia() < 10 ? "0" : "") << f.dia() << "/" << (f.mes() < 10 ? "0" : "") << f.mes() << "/" << f.anio();
}

// ===== main.cpp =====
#include "Fecha.h"

#include <iostream>

int main()
{
    int d = 0, m = 0, a = 0, n = 0;
    while (std::cin >> d >> m >> a >> n) {
        Fecha f(d, m, a);
        if (!f.valida()) {
            std::cout << d << "/" << m << "/" << a << ": fecha inválida\n";
            continue;
        }
        std::cout << f << " (día " << f.dia_del_anio() << " del año)";
        f.sumar_dias(n);
        std::cout << " + " << n << " días = " << f << "\n";
    }
    return 0;
}

// ===== CMakeLists.txt =====
cmake_minimum_required(VERSION 3.16)
project(fechas CXX)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
add_executable(fechas main.cpp Fecha.cpp)
target_compile_options(fechas PRIVATE -Wall -Wextra)
```

### Prueba del sello

#### ¿Qué va en el `.h` y qué en el `.cpp`?

En el `.h`, las declaraciones (la clase con los prototipos de sus métodos); en el `.cpp`, las definiciones (los cuerpos).

#### ¿Para qué sirve `#pragma once`?

Para que un header se incluya una sola vez por archivo `.cpp`, aunque aparezca en varios `#include`.

#### ¿Qué significa "undefined reference"? ¿Quién lo dice?

Que algo se declaró y se usó, pero nadie lo definió (o su `.cpp` no se enlazó). Lo dice el enlazador.

#### ¿Qué diferencia hay entre `#include "Torre.h"` y `#include <string>`?

Con comillas se busca primero en la carpeta del proyecto; con `< >`, en las bibliotecas del sistema.

#### ¿Qué hacen `cmake -B build` y `cmake --build build`?

El primero prepara la carpeta de compilación a partir del `CMakeLists.txt`; el segundo compila lo que cambió.

### Soluciones (docente)

Nodo nuevo como tal (FullCursos lo mencionaba de pasada en `03/12` y `04/14`). Las entregas de varios archivos se suben como `.zip`. En M3 el alumno responde por escrito: se corrige leyendo.

## R02-N09 · Jefe: la Quimera de la Arena

```meta
tipo: jefe
padre: R02-N08
precio: 10
criatura: dragon
insignia: Sello de la Quimera
insignia_descripcion: Venciste a la Quimera de la Arena: dominás clases, herencia y polimorfismo en C++.
usa: poo.polimorfismo, poo.composicion, mem.smart-pointers
```

### Crónica

Bajo la Ciudadela hay una **Arena** donde los artífices prueban sus planos. En la jaula del fondo espera la **Quimera**: cabeza de león, cuerpo de cabra y cola de serpiente, de piezas de bronce que se reacomodan con un ruido de engranajes en cada turno.

Bron intenta preguntarle qué es antes de cada golpe; la Quimera cambia mientras él pregunta. Lima, desde la tribuna, le grita: —¡No le preguntes! ¡Que **responda** sola!

—Cada forma resiste algo distinto —dice {mentor}—. Pero vos ya sabés escribir un código que no pregunta «¿qué sos?»: cada forma responde por sí misma. Cuando la Quimera cae, Tesla le pide la llave mellada a Bron, le agrega una tuerca que se corre, y se la devuelve: **la Llave Ajustable**. —Una llave que sirve para muchas tuercas —dice—. Como un buen constructor.

### Objetivos

Integrar la rama en un proyecto de varios archivos: clases con encapsulamiento,
herencia, polimorfismo con `unique_ptr`, composición y CMake.

### Antes de empezar

- Toda la rama: clases, constructores, encapsulamiento, operadores, composición,
  herencia, polimorfismo y varios archivos.

### Explicación

#### Cómo se enfrenta a un jefe de clases
1. **Leé la consigna y dibujá las clases**: un rectángulo por clase, con sus datos y
   sus métodos. Flechas de "es un" (herencia) y de "tiene un" (composición).
2. **Empezá por la base.** Compilala sola, probala con un `main` chiquito.
3. **Sumá las derivadas de a una.** Con `override` en cada método redefinido.
4. **Recién después, la clase que las usa** (la Arena, la central): recibe y guarda
   `unique_ptr<Base>`, y no pregunta nunca qué tipo tiene cada uno.
5. **El `main` es corto**: arma los objetos y llama a un método.

#### Una pregunta que te salva
Cada vez que escribas `if (tipo == "goblin")` fuera de la fábrica que crea los
objetos, preguntate: ¿no debería ser un método virtual? Si el comportamiento
depende del tipo, el tipo tiene que resolverlo.

#### Pasar dueños: `std::move`
Para darle a otra clase un `unique_ptr` (que sea su nuevo dueño), se usa
`std::move`:
```cpp
void Arena::agregar(std::unique_ptr<Entidad> rival)
{
    oleada_.push_back(std::move(rival));   // la Arena pasa a ser la dueña
}
arena.agregar(std::make_unique<Goblin>());
```
Un `unique_ptr` no se copia (solo puede haber un dueño): se **mueve**. En la rama 3
vas a ver por qué.

#### Guardar una referencia a algo que vive afuera
`Arena` guarda `Heroina& heroina_`: la heroína vive en `main` y la Arena solo la
**usa**. Es seguro porque la heroína vive más que la Arena. Si pudiera morir antes,
sería una referencia colgante.

### ¿Para qué sirve?

Este es el esqueleto de muchísimos programas: una colección de objetos de distintos tipos, todos con la misma interfaz, manejados por una clase que no conoce los detalles. Un editor de dibujo con figuras, un sistema de notificaciones (mail, SMS, WhatsApp), una central de sensores, un juego con enemigos: agregar un tipo nuevo es escribir una clase, sin tocar el resto.

### Errores habituales

**Esqueleto: un `.cpp` que no está en `add_executable`.** "undefined reference" a
todos sus métodos.

**Ogro: el `if` por tipo.** Con `if (rival.nombre() == "Quimera")` dentro de la Arena, cada criatura nueva obliga a tocar la Arena. Que lo resuelva un virtual.

**Troll: copiar un `unique_ptr`.** `oleada_.push_back(rival);` no compila (el mensaje
menciona una "use of deleted function"). Hay que moverlo: `std::move(rival)`.

**Troll: usar un `unique_ptr` después de moverlo.** Después de `std::move(rival)`, `rival` queda vacío, y usarlo es desreferenciar `nullptr`.

**Ogro: el combate infinito.** Si nadie puede dañar a nadie, el bucle no termina, así que poné un límite de rondas.

### Micro-misión R02-N09-P1 · Cada forma resiste algo

```meta
lugar: La Arena bajo la Ciudadela
personajes: Bron, Lima, Tesla
criatura: dragon
carta: Clase abstracta | virtual int danio(const std::string& golpe) const = 0; · cada forma de la Quimera lo calcula a su manera
recompensa: xp 15, oro 15
```

#### Escena
En la jaula del fondo de la Arena espera la **Quimera**: cabeza de león, cuerpo de cabra y cola de serpiente. Cada forma resiste un golpe distinto. Bron escribió las formas, pero la serpiente todavía no sabe qué la lastima.

#### Gheco sugiere
Cada forma es una derivada de `Forma` y escribe su propia versión de `danio(golpe)`. La serpiente recibe el daño entero de un golpe de `"llave"` (20) y la mitad de cualquier otro (10). Copiá la forma de los otros y cambiá la regla.

#### Desafío
Completá la forma de serpiente.

#### Pasos
1. A la serpiente le falta su `danio`.
2. Debajo de `nombre()`, agregá `int danio(const std::string& golpe) const override { return golpe == "llave" ? 20 : 10; }`.
3. Tocá **Ejecutar**. Tiene que salir `serpiente: llave 20, red 10`.

#### Código inicial
```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Forma {
public:
    virtual ~Forma() = default;
    virtual std::string nombre() const = 0;
    virtual int danio(const std::string& golpe) const = 0;
};

class Leon : public Forma {
public:
    std::string nombre() const override { return "leon"; }
    int danio(const std::string& golpe) const override { return golpe == "red" ? 20 : 5; }
};

class Cabra : public Forma {
public:
    std::string nombre() const override { return "cabra"; }
    int danio(const std::string& golpe) const override { return golpe == "palanca" ? 20 : 5; }
};

class Serpiente : public Forma {
public:
    std::string nombre() const override { return "serpiente"; }
};

int main()
{
    std::vector<std::unique_ptr<Forma>> formas;
    formas.push_back(std::make_unique<Leon>());
    formas.push_back(std::make_unique<Cabra>());
    formas.push_back(std::make_unique<Serpiente>());
    for (const auto& f : formas) {
        std::cout << f->nombre() << ": llave " << f->danio("llave") << ", red " << f->danio("red") << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
leon: llave 5, red 20
cabra: llave 5, red 5
serpiente: llave 20, red 10
```

#### Solución
```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Forma {
public:
    virtual ~Forma() = default;
    virtual std::string nombre() const = 0;
    virtual int danio(const std::string& golpe) const = 0;
};

class Leon : public Forma {
public:
    std::string nombre() const override { return "leon"; }
    int danio(const std::string& golpe) const override { return golpe == "red" ? 20 : 5; }
};

class Cabra : public Forma {
public:
    std::string nombre() const override { return "cabra"; }
    int danio(const std::string& golpe) const override { return golpe == "palanca" ? 20 : 5; }
};

class Serpiente : public Forma {
public:
    std::string nombre() const override { return "serpiente"; }
    int danio(const std::string& golpe) const override { return golpe == "llave" ? 20 : 10; }
};

int main()
{
    std::vector<std::unique_ptr<Forma>> formas;
    formas.push_back(std::make_unique<Leon>());
    formas.push_back(std::make_unique<Cabra>());
    formas.push_back(std::make_unique<Serpiente>());
    for (const auto& f : formas) {
        std::cout << f->nombre() << ": llave " << f->danio("llave") << ", red " << f->danio("red") << "\n";
    }
    return 0;
}
```

#### Al superarla
Contra el león, la red; contra la cabra, la palanca, y contra la serpiente, la llave. Lima lo escribe en un cartel y lo cuelga en la tribuna.

#### Imagen
- La Arena bajo la Ciudadela con una jaula al fondo y la Quimera de la Arena (cabeza de león, cuerpo de cabra y cola de serpiente, hecha de piezas de bronce y cobre que se reacomodan con juntas cian).
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene una red, una palanca y su llave.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) cuelga un cartel en la tribuna.

### Micro-misión R02-N09-P2 · La forma de cada turno

```meta
lugar: La Arena bajo la Ciudadela
personajes: Bron, Lima
criatura: dragon
carta: Composición + polimorfismo | la Quimera TIENE tres formas (vector<unique_ptr<Forma>>) · la forma del turno t es formas_[t % 3]
recompensa: xp 15, oro 15
```

#### Escena
La Quimera cambia de forma en cada turno, siempre en el mismo orden: león, cabra, serpiente, león… Bron le pregunta qué es antes de cada golpe, y la Quimera cambia mientras él pregunta.
—¡No le preguntes! —grita Lima desde la tribuna—. ¡Sabé cuál toca!

#### Gheco sugiere
Las formas se turnan en ronda. Con el resto se da la vuelta: la forma del turno `t` (empezando en 0) es `formas_[t % formas_.size()]`. Cuando `t` llega a la cantidad de formas, el resto vuelve a 0.

#### Desafío
Elegí la forma de cada turno con el resto.

#### Pasos
1. Siempre devuelve la forma 0.
2. Usá el resto del turno: `return *formas_[t % formas_.size()];`.
3. Tocá **Ejecutar**. Las formas tienen que ir rotando.

#### Código inicial
```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Forma {
public:
    explicit Forma(std::string n) : nombre_(n) {}
    const std::string& nombre() const { return nombre_; }

private:
    std::string nombre_;
};

class Quimera {
public:
    Quimera()
    {
        formas_.push_back(std::make_unique<Forma>("leon"));
        formas_.push_back(std::make_unique<Forma>("cabra"));
        formas_.push_back(std::make_unique<Forma>("serpiente"));
    }
    const Forma& forma_del_turno(int t) const
    {
        return *formas_[0];
    }

private:
    std::vector<std::unique_ptr<Forma>> formas_;
};

int main()
{
    Quimera q;
    for (int t = 0; t < 5; t++) {
        std::cout << "Turno " << t + 1 << ": " << q.forma_del_turno(t).nombre() << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
Turno 1: leon
Turno 2: cabra
Turno 3: serpiente
Turno 4: leon
Turno 5: cabra
```

#### Solución
```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Forma {
public:
    explicit Forma(std::string n) : nombre_(n) {}
    const std::string& nombre() const { return nombre_; }

private:
    std::string nombre_;
};

class Quimera {
public:
    Quimera()
    {
        formas_.push_back(std::make_unique<Forma>("leon"));
        formas_.push_back(std::make_unique<Forma>("cabra"));
        formas_.push_back(std::make_unique<Forma>("serpiente"));
    }
    const Forma& forma_del_turno(int t) const
    {
        return *formas_[t % formas_.size()];
    }

private:
    std::vector<std::unique_ptr<Forma>> formas_;
};

int main()
{
    Quimera q;
    for (int t = 0; t < 5; t++) {
        std::cout << "Turno " << t + 1 << ": " << q.forma_del_turno(t).nombre() << "\n";
    }
    return 0;
}
```

#### Al superarla
León, cabra, serpiente, león, cabra. Bron ya sabe qué va a ser antes de que la Quimera lo sepa.

#### Imagen
- la Quimera de la Arena (cabeza de león, cuerpo de cabra y cola de serpiente, hecha de piezas de bronce y cobre que se reacomodan con juntas cian) a mitad de un cambio de forma, con las piezas en el aire.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) cuenta los turnos con los dedos.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) grita desde la tribuna.

### Micro-misión R02-N09-P3 · El golpe justo

```meta
lugar: La Arena bajo la Ciudadela
personajes: Bron, Tesla
criatura: dragon
carta: Elegir sin preguntar | cada forma sabe qué la lastima (virtual mejor_golpe()) · el combate no pregunta el tipo: le pide a la forma
recompensa: xp 15, oro 15
```

#### Escena
Bron sigue preguntando «¿sos león?», «¿sos cabra?» con una cadena de `if`. Tesla le borra los `if`: —Que cada forma **responda** cuál es su punto débil.

#### Gheco sugiere
En vez de preguntar el nombre de la forma con una cadena de `if`, preguntale a la forma: cada una ya sabe su `mejor_golpe()` (virtual). Así, si mañana aparece una forma nueva, el combate no cambia.

Cada golpe justo baja 20 de vida.

#### Desafío
Usá el método de cada forma en lugar de la cadena de `if`.

#### Pasos
1. Borrá el `std::string golpe = "llave";` y la cadena de `if`.
2. En su lugar: `std::string golpe = f.mejor_golpe();`.
3. Tocá **Ejecutar**. Tiene que salir `cabra recibe palanca`.

#### Código inicial
```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Forma {
public:
    virtual ~Forma() = default;
    virtual std::string nombre() const = 0;
    virtual std::string mejor_golpe() const = 0;
};

class Leon : public Forma {
public:
    std::string nombre() const override { return "leon"; }
    std::string mejor_golpe() const override { return "red"; }
};

class Cabra : public Forma {
public:
    std::string nombre() const override { return "cabra"; }
    std::string mejor_golpe() const override { return "palanca"; }
};

class Serpiente : public Forma {
public:
    std::string nombre() const override { return "serpiente"; }
    std::string mejor_golpe() const override { return "llave"; }
};

int main()
{
    std::vector<std::unique_ptr<Forma>> formas;
    formas.push_back(std::make_unique<Leon>());
    formas.push_back(std::make_unique<Cabra>());
    formas.push_back(std::make_unique<Serpiente>());
    int vida = 60;
    for (int t = 0; vida > 0; t++) {
        const Forma& f = *formas[t % formas.size()];
        std::string golpe = "llave";
        if (f.nombre() == "leon") {
            golpe = "llave";
        }
        vida -= 20;
        std::cout << f.nombre() << " recibe " << golpe << ", le queda " << vida << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
leon recibe red, le queda 40
cabra recibe palanca, le queda 20
serpiente recibe llave, le queda 0
```

#### Solución
```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Forma {
public:
    virtual ~Forma() = default;
    virtual std::string nombre() const = 0;
    virtual std::string mejor_golpe() const = 0;
};

class Leon : public Forma {
public:
    std::string nombre() const override { return "leon"; }
    std::string mejor_golpe() const override { return "red"; }
};

class Cabra : public Forma {
public:
    std::string nombre() const override { return "cabra"; }
    std::string mejor_golpe() const override { return "palanca"; }
};

class Serpiente : public Forma {
public:
    std::string nombre() const override { return "serpiente"; }
    std::string mejor_golpe() const override { return "llave"; }
};

int main()
{
    std::vector<std::unique_ptr<Forma>> formas;
    formas.push_back(std::make_unique<Leon>());
    formas.push_back(std::make_unique<Cabra>());
    formas.push_back(std::make_unique<Serpiente>());
    int vida = 60;
    for (int t = 0; vida > 0; t++) {
        const Forma& f = *formas[t % formas.size()];
        std::string golpe = f.mejor_golpe();
        vida -= 20;
        std::cout << f.nombre() << " recibe " << golpe << ", le queda " << vida << "\n";
    }
    return 0;
}
```

#### Al superarla
Red al león, palanca a la cabra, llave a la serpiente. La Quimera se tambalea.

#### Imagen
- la Quimera de la Arena (cabeza de león, cuerpo de cabra y cola de serpiente, hecha de piezas de bronce y cobre que se reacomodan con juntas cian) tambaleándose en la Arena.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) golpea con la llave a la cola de serpiente.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) mira desde la tribuna, con el visor bajado.

### Micro-misión R02-N09-P4 · La llave que se ajusta

```meta
lugar: La Arena bajo la Ciudadela
personajes: Bron, Tesla, Lima
criatura: dragon
carta: Constructor con parámetros | Llave(int medida) · una sola clase, muchas llaves · lo que cambia entra por el constructor
recompensa: xp 25, oro 30
item: Llave Ajustable
```

#### Escena
La Quimera cae, y las piezas de bronce quedan quietas en la arena. Tesla le pide a Bron la llave mellada, le agrega una tuerca que se corre, y se la devuelve. —Una llave que sirve para muchas tuercas. Como un buen constructor.
Para probarla, Bron escribe la clase: pero el constructor ignora la medida y todas las llaves salen de 10.

#### Gheco sugiere
El constructor tiene que guardar la medida que recibe en el dato de la llave, en la lista de inicialización: `: medida_(medida)`. Si no, cada llave nace sin medida.

#### Desafío
Hacé que cada llave tenga la medida que se le pide.

#### Pasos
1. El constructor pone 10 en todas las llaves.
2. Cambiá `medida_(10)` por `medida_(medida)`.
3. Tocá **Ejecutar**. Todas tienen que encajar.

#### Código inicial
```cpp
#include <iostream>
#include <vector>

class Llave {
public:
    explicit Llave(int medida) : medida_(10) {}
    bool encaja(int tuerca) const { return tuerca == medida_; }
    int medida() const { return medida_; }

private:
    int medida_;
};

int main()
{
    std::vector<int> tuercas = {8, 13, 10, 19};
    for (int t : tuercas) {
        Llave ajustada(t);
        std::cout << "Tuerca " << t << ": llave de " << ajustada.medida()
                  << (ajustada.encaja(t) ? ", encaja" : ", no encaja") << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
Tuerca 8: llave de 8, encaja
Tuerca 13: llave de 13, encaja
Tuerca 10: llave de 10, encaja
Tuerca 19: llave de 19, encaja
```

#### Solución
```cpp
#include <iostream>
#include <vector>

class Llave {
public:
    explicit Llave(int medida) : medida_(medida) {}
    bool encaja(int tuerca) const { return tuerca == medida_; }
    int medida() const { return medida_; }

private:
    int medida_;
};

int main()
{
    std::vector<int> tuercas = {8, 13, 10, 19};
    for (int t : tuercas) {
        Llave ajustada(t);
        std::cout << "Tuerca " << t << ": llave de " << ajustada.medida()
                  << (ajustada.encaja(t) ? ", encaja" : ", no encaja") << "\n";
    }
    return 0;
}
```

#### Al superarla
Cuatro tuercas, cuatro medidas, una sola llave: **la Llave Ajustable**. Bron la levanta como un trofeo. Para algunos aprendices de la Ciudadela, el camino de las clases termina acá; Bron sigue subiendo.

#### Imagen
- Las piezas de bronce de la Quimera quietas en la arena.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) levanta una llave inglesa cian con una tuerca de bronce que se corre.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) y Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) aplauden.

### Micro-misión R02-N09-P5 · Las tres formas de la Quimera

```meta
lugar: La Arena bajo la Ciudadela
personajes: Bron, Gheco, Lima
criatura: dragon
recompensa: xp 30, monedas 6
antes: R02-N09-M2
```

#### Escena
La Quimera cambia de forma en cada turno: león, cabra o serpiente. Cada forma resiste un arma y cae ante otra. Lima elige el arma de cada golpe.
—No le preguntes qué es. Que responda sola.

#### Gheco sugiere
La Quimera **tiene** sus formas: un vector de `std::unique_ptr<Forma>`. Cada forma sabe su `dano()` y cuánto absorbe con `defensa(arma)`.

En cada turno, la Quimera elige la forma con el resto (`turno % cantidad`) y llama a sus métodos: la llamada virtual hace el resto, sin preguntar qué forma es.

#### Desafío
Ahora la Quimera es una clase que **tiene** sus formas: un vector de
`unique_ptr<Forma>`, donde `Forma` es abstracta con `nombre()`, `dano()` y
`defensa(arma)` (el porcentaje del golpe que absorbe).

| Forma | Daño | Absorbe |
|---|---|---|
| león | 16 | 50%, salvo la **lanza** (0%) |
| cabra | 8 | 30%, salvo el **martillo** (0%) |
| serpiente | 12 | 60%, salvo la **espada** (0%) |

La Quimera tiene 100 de vida; Lima, 80. Cada línea de la entrada es el arma que
usa Lima (fuerza 30). Si el arma no existe, pierde el golpe. Después, si la Quimera
sigue viva, golpea con el daño de su forma y cambia a la siguiente. El duelo
termina cuando alguien cae o se acaba la entrada.

**Para superarla:**
- `Quimera` compone formas polimórficas y no usa `if` por forma.
- El daño efectivo se calcula con la defensa de la forma actual.

#### Pasos
1. `class Forma` abstracta: destructor virtual, `nombre()`, `dano()` y `defensa(const std::string& arma)`, todos `const` y `= 0`.
2. `Leon` → `"león"`, 16 y `arma == "lanza" ? 0 : 50`. `Cabra` → `"cabra"`, 8 y `arma == "martillo" ? 0 : 30`. `Serpiente` → `"serpiente"`, 12 y `arma == "espada" ? 0 : 60`.
3. `class Quimera` con `std::vector<std::unique_ptr<Forma>> formas_`, `actual_ = 0` y `vida_ = 100`. En el constructor, `push_back` de las tres con `make_unique`.
4. `forma()` → `*formas_[actual_]`. `recibir(arma, fuerza)`: `int efectivo = fuerza * (100 - forma().defensa(arma)) / 100;`, restá sin bajar de 0 y devolvelo. `cambiar()` → `actual_ = (actual_ + 1) % formas_.size();`.
5. En `main`: `lima = 80` y `while (lima > 0 && q.vida() > 0 && std::cin >> arma)`. Mostrá el turno; si el arma no es espada, lanza ni martillo, pierde el golpe; si no, `q.recibir(arma, 30)`. Si la Quimera sigue viva, golpea con `q.forma().dano()` y `q.cambiar();`.
6. Al final, uno de los tres mensajes. Copiá los textos de la salida.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <memory>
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
lanza
arco
espada
martillo
martillo
espada
```

#### Salida esperada
```
Turno 1: la Quimera es león
  Lima usa lanza: 30 de daño (Quimera 70)
  La Quimera golpea por 16 (Lima 64)
Turno 2: la Quimera es cabra
  Lima duda con "arco" y pierde el golpe.
  La Quimera golpea por 8 (Lima 56)
Turno 3: la Quimera es serpiente
  Lima usa espada: 30 de daño (Quimera 40)
  La Quimera golpea por 12 (Lima 44)
Turno 4: la Quimera es león
  Lima usa martillo: 15 de daño (Quimera 25)
  La Quimera golpea por 16 (Lima 28)
Turno 5: la Quimera es cabra
  Lima usa martillo: 30 de daño (Quimera 0)
¡La Quimera cae! Lima leyó cada forma.
```

#### Solución
```cpp
// Jefe R02 - La Quimera: una clase que TIENE formas polimorficas y cambia entre ellas.
#include <algorithm>
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Forma {
public:
    virtual ~Forma() = default;
    virtual std::string nombre() const = 0;
    virtual int dano() const = 0;
    // Cuanto del golpe de Lima absorbe esta forma (0 a 100 %).
    virtual int defensa(const std::string& arma) const = 0;
};

class Leon : public Forma {
public:
    std::string nombre() const override { return "león"; }
    int dano() const override { return 16; }
    int defensa(const std::string& arma) const override { return arma == "lanza" ? 0 : 50; }
};

class Cabra : public Forma {
public:
    std::string nombre() const override { return "cabra"; }
    int dano() const override { return 8; }
    int defensa(const std::string& arma) const override { return arma == "martillo" ? 0 : 30; }
};

class Serpiente : public Forma {
public:
    std::string nombre() const override { return "serpiente"; }
    int dano() const override { return 12; }
    int defensa(const std::string& arma) const override { return arma == "espada" ? 0 : 60; }
};

class Quimera {
public:
    Quimera()
    {
        formas_.push_back(std::make_unique<Leon>());
        formas_.push_back(std::make_unique<Cabra>());
        formas_.push_back(std::make_unique<Serpiente>());
    }

    const Forma& forma() const { return *formas_[actual_]; }

    int recibir(const std::string& arma, int fuerza)
    {
        int efectivo = fuerza * (100 - forma().defensa(arma)) / 100;
        vida_ = std::max(0, vida_ - efectivo);
        return efectivo;
    }

    void cambiar() { actual_ = (actual_ + 1) % formas_.size(); }
    int vida() const { return vida_; }

private:
    std::vector<std::unique_ptr<Forma>> formas_;
    std::size_t actual_ = 0;
    int vida_ = 100;
};

int main()
{
    Quimera q;
    int lima = 80;
    int turno = 1;
    std::string arma;
    while (lima > 0 && q.vida() > 0 && std::cin >> arma) {
        std::cout << "Turno " << turno << ": la Quimera es " << q.forma().nombre() << "\n";
        if (arma != "espada" && arma != "lanza" && arma != "martillo") {
            std::cout << "  Lima duda con \"" << arma << "\" y pierde el golpe.\n";
        } else {
            int hecho = q.recibir(arma, 30);
            std::cout << "  Lima usa " << arma << ": " << hecho << " de daño (Quimera " << q.vida() << ")\n";
        }
        if (q.vida() > 0) {
            lima = std::max(0, lima - q.forma().dano());
            std::cout << "  La Quimera golpea por " << q.forma().dano() << " (Lima " << lima << ")\n";
            q.cambiar();
        }
        turno++;
    }
    if (q.vida() == 0) {
        std::cout << "¡La Quimera cae! Lima leyó cada forma.\n";
    } else if (lima == 0) {
        std::cout << "Lima cae. La Quimera cambia de forma y se ríe.\n";
    } else {
        std::cout << "El duelo queda sin terminar.\n";
    }
    return 0;
}
```

#### Al superarla
La Quimera cae en la arena con un ruido de engranajes sueltos. Lima levanta la lima desde la tribuna.

#### Imagen
- Una quimera de bronce desarmándose en el piso de una arena, con piezas de león, cabra y serpiente sueltas.
- Bron levanta la llave inglesa cian; Lima festeja desde la tribuna.

### Misión R02-N09-M1 · La Arena

```meta
entrega: archivo
entorno: local
monedas: 6
xp: 30
extensiones: zip, cpp, h, txt
```

#### Consigna

Armá el proyecto de la Arena en cuatro módulos: `Entidad` (base con `turno` y
`descripcion` virtuales), `Criaturas` (las derivadas), `Arena` y `main`, con su
`CMakeLists.txt`.

- **Entidad**: nombre, vida, vida máxima y ataque. `turno(rival)` golpea con el
  ataque y lo devuelve; `descripcion()` da `Nombre (vida/máx)`; `recibir_dano` y
  `curar` respetan 0 y el máximo.
- **Heroína** (120 de vida, 14 de ataque): cada tercer golpe es crítico (doble, y
  lo anuncia); `descripcion` antepone "Heroína"; `descansar()` cura 30.
- **Slime** (30, 4): en su turno primero se cura 3 y después golpea.
- **Goblin** (40, 8): golpea y se cura la mitad del daño que hizo.
- **Quimera** (110): cambia de forma cada turno, en orden león → cabra → serpiente.
  León: 18 de daño. Cabra: se cura 12 y hace 6. Serpiente: suma 4 al veneno y no
  hace daño propio. **Todas** las formas agregan el veneno acumulado al daño.
  `descripcion` agrega la forma actual.
- **Arena**: guarda una referencia a la heroína y un vector de `unique_ptr<Entidad>`
  (la oleada). Cada combate: la heroína golpea y, si el rival sigue vivo, responde;
  máximo 20 rondas. Entre combates la heroína descansa.

Reproducí exactamente la salida esperada.

#### Criterio de aprobación

- El proyecto está en cuatro módulos y compila con CMake sin advertencias.
- `Arena` no pregunta el tipo de ningún rival.
- Las derivadas usan `override` y reutilizan los métodos de la base.
- La salida coincide con la esperada.

#### Salida esperada

```
Heroína Lima (120/120) entra a la Arena.

-- Entra Slime (30/30) --
  1: Lima golpea por 14
  1: Slime responde por 4  | 116 vs 19
  2: Lima golpea por 14
  2: Slime responde por 4  | 112 vs 8
    ¡golpe crítico!
  3: Lima golpea por 28  | 112 vs 0
>> Slime cae. Heroína Lima (120/120)

-- Entra Goblin (40/40) --
  1: Lima golpea por 14
  1: Goblin responde por 8  | 112 vs 30
  2: Lima golpea por 14
  2: Goblin responde por 8  | 104 vs 20
    ¡golpe crítico!
  3: Lima golpea por 28  | 104 vs 0
>> Goblin cae. Heroína Lima (120/120)

-- Entra Quimera (110/110) [forma: león] --
  1: Lima golpea por 14
    la Quimera ruge como león
  1: Quimera responde por 18  | 102 vs 96
  2: Lima golpea por 14
    la Quimera se cura como cabra
  2: Quimera responde por 6  | 96 vs 94
    ¡golpe crítico!
  3: Lima golpea por 28
    la Quimera muerde como serpiente (veneno 4)
  3: Quimera responde por 4  | 92 vs 66
  4: Lima golpea por 14
    la Quimera ruge como león
  4: Quimera responde por 22  | 70 vs 52
  5: Lima golpea por 14
    la Quimera se cura como cabra
  5: Quimera responde por 10  | 60 vs 50
    ¡golpe crítico!
  6: Lima golpea por 28
    la Quimera muerde como serpiente (veneno 8)
  6: Quimera responde por 8  | 52 vs 22
  7: Lima golpea por 14
    la Quimera ruge como león
  7: Quimera responde por 26  | 26 vs 8
  8: Lima golpea por 14  | 26 vs 0
>> Quimera cae. Heroína Lima (56/120)

=== ¡Lima vence a la Quimera de la Arena! ===
```

#### Solución de referencia

```cpp
// ===== Entidad.h =====
#pragma once

#include <string>

class Entidad {
public:
    Entidad(const std::string& nombre, int vida, int ataque);
    virtual ~Entidad() = default;

    // Lo que hace en su turno contra el rival. Devuelve el danio infligido.
    virtual int turno(Entidad& rival);
    // Cada tipo se describe a su manera.
    virtual std::string descripcion() const;

    void recibir_dano(int n);
    void curar(int n);
    bool vivo() const { return vida_ > 0; }
    const std::string& nombre() const { return nombre_; }
    int vida() const { return vida_; }

protected:
    std::string nombre_;
    int vida_;
    int vida_max_;
    int ataque_;
};

// ===== Entidad.cpp =====
#include "Entidad.h"

#include <algorithm>

Entidad::Entidad(const std::string& nombre, int vida, int ataque)
    : nombre_(nombre), vida_(vida), vida_max_(vida), ataque_(ataque)
{
}

int Entidad::turno(Entidad& rival)
{
    rival.recibir_dano(ataque_);
    return ataque_;
}

std::string Entidad::descripcion() const
{
    return nombre_ + " (" + std::to_string(vida_) + "/" + std::to_string(vida_max_) + ")";
}

void Entidad::recibir_dano(int n)
{
    vida_ = std::max(0, vida_ - n);
}

void Entidad::curar(int n)
{
    vida_ = std::min(vida_max_, vida_ + n);
}

// ===== Criaturas.h =====
#pragma once

#include "Entidad.h"

class Heroina : public Entidad {
public:
    explicit Heroina(const std::string& nombre);
    int turno(Entidad& rival) override;     // cada tercer golpe es critico
    std::string descripcion() const override;
    void descansar();                       // entre rondas recupera 30

private:
    int golpes_ = 0;
};

class Slime : public Entidad {
public:
    Slime();
    int turno(Entidad& rival) override;     // se divide: cada turno recupera 3
};

class Goblin : public Entidad {
public:
    Goblin();
    int turno(Entidad& rival) override;     // roba: golpea y se cura la mitad
};

class Quimera : public Entidad {
public:
    Quimera();
    int turno(Entidad& rival) override;     // cambia de forma cada turno
    std::string descripcion() const override;

private:
    int forma_ = 0;                          // 0 leon, 1 cabra, 2 serpiente
    int veneno_ = 0;
};

// ===== Criaturas.cpp =====
#include "Criaturas.h"

#include <iostream>

// ---------- Heroina ----------
Heroina::Heroina(const std::string& nombre) : Entidad(nombre, 120, 14) {}

int Heroina::turno(Entidad& rival)
{
    golpes_++;
    int dano = (golpes_ % 3 == 0) ? ataque_ * 2 : ataque_;
    if (golpes_ % 3 == 0) {
        std::cout << "    ¡golpe crítico!\n";
    }
    rival.recibir_dano(dano);
    return dano;
}

std::string Heroina::descripcion() const
{
    return "Heroína " + Entidad::descripcion();
}

void Heroina::descansar()
{
    curar(30);
}

// ---------- Slime ----------
Slime::Slime() : Entidad("Slime", 30, 4) {}

int Slime::turno(Entidad& rival)
{
    curar(3);
    return Entidad::turno(rival);
}

// ---------- Goblin ----------
Goblin::Goblin() : Entidad("Goblin", 40, 8) {}

int Goblin::turno(Entidad& rival)
{
    int dano = Entidad::turno(rival);
    curar(dano / 2);
    return dano;
}

// ---------- Quimera ----------
Quimera::Quimera() : Entidad("Quimera", 110, 0) {}

int Quimera::turno(Entidad& rival)
{
    int dano = 0;
    if (forma_ == 0) {                        // leon: golpe fuerte
        dano = 18;
        std::cout << "    la Quimera ruge como león\n";
    } else if (forma_ == 1) {                 // cabra: se cura y cornea suave
        curar(12);
        dano = 6;
        std::cout << "    la Quimera se cura como cabra\n";
    } else {                                  // serpiente: acumula veneno
        veneno_ += 4;
        std::cout << "    la Quimera muerde como serpiente (veneno " << veneno_ << ")\n";
    }
    dano += veneno_;
    rival.recibir_dano(dano);
    forma_ = (forma_ + 1) % 3;
    return dano;
}

std::string Quimera::descripcion() const
{
    const char* formas[] = {"león", "cabra", "serpiente"};
    return Entidad::descripcion() + " [forma: " + formas[forma_] + "]";
}

// ===== Arena.h =====
#pragma once

#include <memory>
#include <vector>

#include "Criaturas.h"

class Arena {
public:
    explicit Arena(Heroina& heroina);
    void agregar(std::unique_ptr<Entidad> rival);
    bool jugar();                    // true si la heroina vence a todos

private:
    bool combate(Entidad& rival);

    Heroina& heroina_;
    std::vector<std::unique_ptr<Entidad>> oleada_;
};

// ===== Arena.cpp =====
#include "Arena.h"

#include <iostream>
#include <utility>

Arena::Arena(Heroina& heroina) : heroina_(heroina) {}

void Arena::agregar(std::unique_ptr<Entidad> rival)
{
    oleada_.push_back(std::move(rival));
}

bool Arena::combate(Entidad& rival)
{
    std::cout << "\n-- Entra " << rival.descripcion() << " --\n";
    int ronda = 1;
    while (heroina_.vivo() && rival.vivo() && ronda <= 20) {
        int d1 = heroina_.turno(rival);
        std::cout << "  " << ronda << ": " << heroina_.nombre() << " golpea por " << d1;
        if (rival.vivo()) {
            std::cout << "\n";
            int d2 = rival.turno(heroina_);
            std::cout << "  " << ronda << ": " << rival.nombre() << " responde por " << d2;
        }
        std::cout << "  | " << heroina_.vida() << " vs " << rival.vida() << "\n";
        ronda++;
    }
    return heroina_.vivo() && !rival.vivo();
}

bool Arena::jugar()
{
    for (const std::unique_ptr<Entidad>& rival : oleada_) {
        if (!combate(*rival)) {
            return false;
        }
        heroina_.descansar();
        std::cout << ">> " << rival->nombre() << " cae. " << heroina_.descripcion() << "\n";
    }
    return true;
}

// ===== main.cpp =====
#include "Arena.h"

#include <iostream>
#include <memory>

int main()
{
    Heroina lima("Lima");
    Arena arena(lima);
    arena.agregar(std::make_unique<Slime>());
    arena.agregar(std::make_unique<Goblin>());
    arena.agregar(std::make_unique<Quimera>());

    std::cout << lima.descripcion() << " entra a la Arena.\n";
    if (arena.jugar()) {
        std::cout << "\n=== ¡Lima vence a la Quimera de la Arena! ===\n";
    } else {
        std::cout << "\n=== Lima cae en la Arena. ===\n";
    }
    return 0;
}

// ===== CMakeLists.txt =====
cmake_minimum_required(VERSION 3.16)
project(arena CXX)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
add_executable(arena main.cpp Entidad.cpp Criaturas.cpp Arena.cpp)
target_compile_options(arena PRIVATE -Wall -Wextra)
```

### Encargo R02-N09-E1 · La central de alarmas

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 30
```

#### Consigna

Una empresa de seguridad tiene una central con cuatro sensores, en este orden: humo
en la cocina (alarma si pasa de 300 ppm), temperatura en la cámara de frío (alarma
fuera de −20 a −15), puerta del depósito (alarma si la lectura no es 0) y
temperatura en la sala de servidores (alarma fuera de 15 a 27).

Escribí una base abstracta `Sensor` (con el lugar, `alarma(lectura)` y `tipo()`) y
sus derivadas. La entrada trae lecturas en rondas: la primera lectura es del primer
sensor, la segunda del segundo… y después de la cuarta se vuelve a empezar. Mostrá
cada alarma con la ronda, y el total.

#### Criterio de aprobación

- La central es un vector de `unique_ptr<Sensor>`.
- Los dos sensores de temperatura son la misma clase con distintos límites.
- Ninguna parte del `main` pregunta el tipo de sensor.

#### Entrada de ejemplo

```
120 -18 0 22
350 -12 0 24
90 -17 1 31
400 -21 0 26
```

#### Salida esperada

```
Ronda 2: ¡ALARMA! humo en cocina (350)
Ronda 2: ¡ALARMA! temperatura en cámara de frío (-12)
Ronda 3: ¡ALARMA! puerta en depósito (1)
Ronda 3: ¡ALARMA! temperatura en sala de servidores (31)
Ronda 4: ¡ALARMA! humo en cocina (400)
Ronda 4: ¡ALARMA! temperatura en cámara de frío (-21)
Alarmas: 6
```

#### Solución de referencia

```cpp
// Encargo del Gremio - La central de alarmas: sensores polimorficos.
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Sensor {
public:
    explicit Sensor(const std::string& lugar) : lugar_(lugar) {}
    virtual ~Sensor() = default;
    // Recibe una lectura y dice si hay que dar la alarma.
    virtual bool alarma(double lectura) const = 0;
    virtual std::string tipo() const = 0;
    const std::string& lugar() const { return lugar_; }

private:
    std::string lugar_;
};

class Humo : public Sensor {
public:
    using Sensor::Sensor;
    bool alarma(double ppm) const override { return ppm > 300; }
    std::string tipo() const override { return "humo"; }
};

class Temperatura : public Sensor {
public:
    Temperatura(const std::string& lugar, double minima, double maxima)
        : Sensor(lugar), minima_(minima), maxima_(maxima)
    {
    }
    bool alarma(double grados) const override { return grados < minima_ || grados > maxima_; }
    std::string tipo() const override { return "temperatura"; }

private:
    double minima_;
    double maxima_;
};

class Puerta : public Sensor {
public:
    using Sensor::Sensor;
    bool alarma(double abierta) const override { return abierta != 0; }
    std::string tipo() const override { return "puerta"; }
};

int main()
{
    std::vector<std::unique_ptr<Sensor>> central;
    central.push_back(std::make_unique<Humo>("cocina"));
    central.push_back(std::make_unique<Temperatura>("cámara de frío", -20, -15));
    central.push_back(std::make_unique<Puerta>("depósito"));
    central.push_back(std::make_unique<Temperatura>("sala de servidores", 15, 27));

    std::size_t i = 0;
    double lectura = 0;
    int alarmas = 0;
    int ronda = 1;
    while (std::cin >> lectura) {
        const Sensor& s = *central[i];
        if (s.alarma(lectura)) {
            std::cout << "Ronda " << ronda << ": ¡ALARMA! " << s.tipo() << " en " << s.lugar() << " (" << lectura << ")\n";
            alarmas++;
        }
        i++;
        if (i == central.size()) {
            i = 0;
            ronda++;
        }
    }
    std::cout << "Alarmas: " << alarmas << "\n";
    return 0;
}
```

#### Pruebas

##### Sin alarmas
```entrada
100 -18 0 20
```
```salida
Alarmas: 0
```

##### Ronda incompleta
```entrada
500 -30
```
```salida
Ronda 1: ¡ALARMA! humo en cocina (500)
Ronda 1: ¡ALARMA! temperatura en cámara de frío (-30)
Alarmas: 2
```

##### Bordes exactos
```entrada
300 -20 0 15
301 -15 0 27
0 -14 2 28
```
```salida
Ronda 2: ¡ALARMA! humo en cocina (301)
Ronda 3: ¡ALARMA! temperatura en cámara de frío (-14)
Ronda 3: ¡ALARMA! puerta en depósito (2)
Ronda 3: ¡ALARMA! temperatura en sala de servidores (28)
Alarmas: 4
```

### Prueba del sello

#### ¿Por qué la Arena guarda `unique_ptr<Entidad>` y no `Entidad`?

Para poder guardar criaturas de distintos tipos sin rebanarlas, y que cada una ejecute su propio `turno`.

#### ¿Por qué para agregar un `unique_ptr` a un vector hace falta `std::move`?

Porque un `unique_ptr` no se copia (tiene un solo dueño): se transfiere.

#### ¿Qué tendrías que cambiar para agregar un Troll a la Arena?

Solo escribir la clase `Troll` (con su `turno`) y agregarla a la oleada; la Arena no cambia.

#### ¿Por qué es seguro que la Arena guarde una referencia a la heroína?

Porque la heroína se crea en `main` antes que la Arena y vive más que ella.

#### En la Quimera del duelo, ¿dónde está la decisión de "cuánto absorbe"?

En cada forma (`defensa`, un método virtual), no en la Quimera.

### Soluciones (docente)

Jefe de la rama 2. M1 reescribe `03-C++/12-ProyectoArena` con polimorfismo real (cada criatura tiene su `turno`) y cuatro módulos. Se entrega como `.zip`.
