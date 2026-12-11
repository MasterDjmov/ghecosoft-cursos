# RAMA R04 · La Gran Biblioteca: la STL a fondo

```meta
tipo: tronco
posicion: 4
```

## R04-N01 · Plantillas

```meta
tipo: tema
padre: R03-N09
precio: 10
criatura: esqueleto
temas: poo.genericos
```

### Crónica

En lo alto de la Ciudadela está la **Gran Biblioteca**: millones de herramientas ya hechas, probadas por generaciones. Tesla lleva a Bron y a Lima hasta la puerta y se detiene.

—Adentro no hay un plano para cada pieza —dice—. Hay **moldes**: un molde de «caja» sirve para cajas de tornillos, de engranajes o de lo que quieras. —A Lima se le cae la lupa del ojo. —Una sola pieza —susurra— para **cualquier** tuerca.

—Así está hecha toda la biblioteca —dice {mentor}—. Si entendés los moldes, entendés la biblioteca. Bron, por una vez, no pregunta para qué le sirve: está pensando en su llave.

### Objetivos

Escribir **plantillas** (*templates*) de funciones y de clases que sirven para
cualquier tipo; entender la deducción de tipos, los parámetros numéricos (como el
`N` de `std::array`) y los requisitos que impone una plantilla; y limitar los
tipos aceptados con **conceptos** de C++20.

### Antes de empezar

- Funciones y sobrecarga (rama 1).
- Clases y operadores (rama 2).

### Explicación

#### El problema
Con sobrecarga, para tener `maximo` de `int`, de `double` y de `std::string` hay
que escribir tres funciones idénticas salvo el tipo. Una **plantilla** es un
molde que escribe esas versiones por vos:
```cpp
template <typename T>
T maximo(T a, T b)
{
    return (a > b) ? a : b;
}
maximo(10, 5);                    // el compilador genera maximo<int>
maximo(3.5, 7.2);                 // genera maximo<double>
maximo<double>(10, 7.2);          // T dicho a mano (10 y 7.2 son de tipos distintos)
```
`T` es un **tipo parámetro**. El compilador lo **deduce** de los argumentos y
genera ("instancia") una versión para cada tipo que uses. Esto pasa **al
compilar**: en el programa final no hay ningún costo.

#### Los requisitos implícitos
`maximo` usa `>`: sirve para cualquier `T` que tenga `>`. Si le pasás un tipo sin
`>`, el error aparece **adentro** de la plantilla. Para tus propios tipos, definí
el operador que la plantilla necesita.

#### Plantillas de clase
```cpp
template <typename T>
class Caja {
public:
    explicit Caja(const T& valor) : valor_(valor) {}
    const T& ver() const { return valor_; }
private:
    T valor_;
};
Caja<int> monedas(100);
Caja<std::string> arma("espada");
```
Así están hechos `std::vector<T>`, `std::map<K, V>` y casi toda la biblioteca. En
las clases el tipo se escribe entre `< >` (aunque en C++17 muchas veces también se
deduce: `Caja c(100);`).

#### Parámetros que no son tipos
```cpp
template <typename T, int N>
class Estante { T items_[N]; ... };
Estante<std::string, 3> estante;
```
`N` es un número conocido al compilar. Así funciona `std::array<int, 5>`.

#### Conceptos (C++20): decir qué tipos sirven
```cpp
template <std::integral T>        // T tiene que ser un entero
bool es_par(T n) { return n % 2 == 0; }
```
Si alguien llama `es_par(2.5)`, el error es claro y aparece en la llamada, no
adentro. `<concepts>` trae `std::integral`, `std::floating_point`,
`std::totally_ordered` y otros; también podés definir los tuyos:
```cpp
template <typename T>
concept Numero = std::integral<T> || std::floating_point<T>;
```

#### Dónde van las plantillas
Una plantilla se escribe **entera en el header** (`.h`), no se separa en `.cpp`:
el compilador necesita ver todo el molde en cada lugar donde se usa.

> **Si venís de C.** En C, lo genérico se hacía con `void*` (perdiendo los
> tipos, como `qsort`) o con macros. Las plantillas son genéricas **y** revisan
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
 * Plantillas: funciones y clases que sirven para CUALQUIER tipo.
 */
#include <concepts>
#include <iostream>
#include <string>

// Una plantilla de funcion: T es un "tipo parametro".
template <typename T>
T maximo(T a, T b)
{
    return (a > b) ? a : b;
}

// Dos tipos distintos
template <typename A, typename B>
void mostrar_par(const A& a, const B& b)
{
    std::cout << "(" << a << ", " << b << ")\n";
}

// Un concepto (C++20): T tiene que ser un numero entero.
template <std::integral T>
bool es_par(T n)
{
    return n % 2 == 0;
}

// Una plantilla de clase
template <typename T>
class Caja {
public:
    explicit Caja(const T& valor) : valor_(valor) {}
    const T& ver() const { return valor_; }
    void cambiar(const T& nuevo) { valor_ = nuevo; }

private:
    T valor_;
};

// Un parametro que no es un tipo: la capacidad, conocida al compilar (como std::array)
template <typename T, int N>
class Estante {
public:
    bool guardar(const T& x)
    {
        if (cantidad_ == N) {
            return false;
        }
        items_[cantidad_++] = x;
        return true;
    }
    int cantidad() const { return cantidad_; }
    int capacidad() const { return N; }
    const T& operator[](int i) const { return items_[i]; }

private:
    T items_[N]{};
    int cantidad_ = 0;
};

struct Heroe {
    std::string nombre;
    int nivel = 0;
    bool operator>(const Heroe& otro) const { return nivel > otro.nivel; }   // maximo lo necesita
};

int main()
{
    std::cout << "maximo(10, 5) = " << maximo(10, 5) << "\n";                   // T = int
    std::cout << "maximo(3.5, 7.2) = " << maximo(3.5, 7.2) << "\n";             // T = double
    std::cout << "maximo(\"ana\", \"luz\") = " << maximo(std::string("ana"), std::string("luz")) << "\n";
    std::cout << "maximo<double>(10, 7.2) = " << maximo<double>(10, 7.2) << "\n";   // T explicito
    Heroe lima{"Lima", 5}, lyn{"Lyn", 8};
    std::cout << "Héroe de mayor nivel: " << maximo(lima, lyn).nombre << "\n";

    mostrar_par(1, "uno");
    mostrar_par(std::string("vida"), 99.5);
    std::cout << std::boolalpha << "¿14 es par? " << es_par(14) << "\n";

    Caja<int> monedas(100);
    Caja<std::string> arma("espada");
    monedas.cambiar(monedas.ver() + 50);
    std::cout << "Caja<int>: " << monedas.ver() << ", Caja<string>: " << arma.ver() << "\n";

    Estante<std::string, 3> estante;
    for (const char* cosa : {"plano", "compás", "regla", "lupa"}) {
        std::cout << "guardar " << cosa << ": " << (estante.guardar(cosa) ? "sí" : "lleno") << "\n";
    }
    std::cout << estante.cantidad() << "/" << estante.capacidad() << ", el primero: " << estante[0] << "\n";
    return 0;
}
```

### Salida esperada

```
maximo(10, 5) = 10
maximo(3.5, 7.2) = 7.2
maximo("ana", "luz") = luz
maximo<double>(10, 7.2) = 10
Héroe de mayor nivel: Lyn
(1, uno)
(vida, 99.5)
¿14 es par? true
Caja<int>: 150, Caja<string>: espada
guardar plano: sí
guardar compás: sí
guardar regla: sí
guardar lupa: lleno
3/3, el primero: plano
```

### ¿Para qué sirve?

Toda la biblioteca estándar está hecha de plantillas: contenedores, algoritmos, punteros inteligentes. En tus proyectos las vas a usar para escribir una sola vez utilidades que sirven para muchos tipos: un `Vec2<T>` para enteros y decimales, una `Cache<Clave, Valor>`, un `Pool<Objeto>` para los objetos de un juego, funciones de estadística para cualquier número.

### Errores habituales

**Esqueleto: tipos que no coinciden.** En `maximo(10, 7.2)`, ¿`T` es `int` o `double`?
```
main.cpp:2:27: error: no matching function for call to ‘maximo(int, double)’
main.cpp:1:25: note:   template argument deduction/substitution failed:
main.cpp:2:27: note:   deduced conflicting types for parameter ‘T’ (‘int’ and ‘double’)
```
Decíselo, así: `maximo<double>(10, 7.2)`.

**Goblin: el tipo no tiene lo que la plantilla usa.**
```
main.cpp:3:53: error: no match for ‘operator>’ (operand types are ‘Heroe’ and ‘Heroe’)
```
Los errores de plantillas pueden ser **muy** largos. Buscá la primera línea con
`error:` y la línea **de tu archivo** que dice `required from here`.

**Goblin: el concepto no se cumple.** Con conceptos, el mensaje es más claro:
```
main.cpp:3:26: error: no matching function for call to ‘doble(double)’
note: the expression ‘is_integral_v<_Tp> [with _Tp = double]’ evaluated to ‘false’
```

**Esqueleto: la plantilla separada en un `.cpp`.** Si se declara en el `.h` y se define en otro `.cpp`, da «undefined reference» al enlazar. Las plantillas van enteras en el header.

### Micro-misión R04-N01-P1 · Un molde para cualquier tipo

```meta
lugar: La Gran Biblioteca
personajes: Bron, Lima, Tesla
carta: Plantilla de función | template <typename T> T mayor(T a, T b) · el compilador arma una versión por cada tipo con que la llames
recompensa: xp 10, oro 10
```

#### Escena
En la puerta de la Gran Biblioteca, Tesla explica que adentro no hay un plano por pieza, sino **moldes**. A Lima se le cae la lupa del ojo. Bron, en cambio, tiene una función `mayor` que solo sabe de enteros, y con decimales se come la coma.

#### Gheco sugiere
Si escribís una función `mayor` para `int`, otra para `double` y otra para `std::string`, las tres son iguales salvo el tipo. Una **plantilla** (*template*) es un molde: la escribís una vez con un tipo comodín, y C++ arma la versión para cada tipo que uses.

```cpp
template <typename T>
T doble(T x)
{
    return x + x;
}
```

`T` es el comodín: `doble(3)` usa `int` y `doble(1.5)` usa `double`. Solo tiene que tener sentido lo que hacés con `T` (acá, sumar).

#### Desafío
Hacé que `mayor` sirva para cualquier tipo.

#### Pasos
1. Arriba de la función, agregá `template <typename T>`.
2. Cambiá `int mayor(int a, int b)` por `T mayor(T a, T b)`.
3. En `main`, agregá `std::cout << "mayor: " << mayor(std::string("lima"), std::string("bron")) << "\n";`.
4. Tocá **Ejecutar**. Tiene que salir `mayor: lima`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

int mayor(int a, int b)
{
    return a > b ? a : b;
}

int main()
{
    std::cout << "mayor: " << mayor(3, 9) << "\n";
    std::cout << "mayor: " << mayor(2.5, 1.5) << "\n";
    return 0;
}
```

#### Salida esperada
```
mayor: 9
mayor: 2.5
mayor: lima
```

#### Solución
```cpp
#include <iostream>
#include <string>

template <typename T>
T mayor(T a, T b)
{
    return a > b ? a : b;
}

int main()
{
    std::cout << "mayor: " << mayor(3, 9) << "\n";
    std::cout << "mayor: " << mayor(2.5, 1.5) << "\n";
    std::cout << "mayor: " << mayor(std::string("lima"), std::string("bron")) << "\n";
    return 0;
}
```

#### Al superarla
Nueve, dos y medio, y «lima» (que va después de «bron» en el diccionario). Lima se pone colorada.

#### Imagen
- La puerta enorme de la Gran Biblioteca, con moldes de bronce colgados como llaves.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) recoge su lupa del piso.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) señala un molde.

### Micro-misión R04-N01-P2 · La caja de cualquier cosa

```meta
lugar: La Gran Biblioteca
personajes: Bron, Oto
carta: Plantilla de clase | template <typename T> class Caja { T dentro_; }; · Caja<int>, Caja<std::string> · una clase, muchas cajas
recompensa: xp 15, oro 15
```

#### Escena
Bron hizo una caja para guardar tuercas (enteros). Oto quiere una igual para guardar una receta (texto), y la caja de Bron no la acepta.

#### Gheco sugiere
Una clase también puede ser plantilla: `template <typename T>` arriba de la clase, y `T` donde iba el tipo fijo. Al usarla, decís el tipo entre `< >`:

```cpp
Caja<int> numeros(5);
Caja<std::string> palabras("hola");
```

Es lo mismo que hace `std::vector<int>`: es una plantilla de clase.

#### Desafío
Convertí la caja en una plantilla.

#### Pasos
1. Arriba de `class Caja`, agregá `template <typename T>`.
2. Dentro de la clase, cambiá los tres `int` por `T`.
3. En `main`: `Caja<int> tuercas(40);` y `Caja<std::string> receta(...)`.
4. Tocá **Ejecutar**. Tiene que salir `guiso violeta`.

#### Código inicial
```cpp
#include <iostream>
#include <string>

class Caja {
public:
    explicit Caja(int x) : dentro_(x) {}
    const int& abrir() const { return dentro_; }

private:
    int dentro_;
};

int main()
{
    Caja tuercas(40);
    Caja receta(std::string("guiso violeta"));
    std::cout << tuercas.abrir() << "\n";
    std::cout << receta.abrir() << "\n";
    return 0;
}
```

#### Salida esperada
```
40
guiso violeta
```

#### Solución
```cpp
#include <iostream>
#include <string>

template <typename T>
class Caja {
public:
    explicit Caja(T x) : dentro_(x) {}
    const T& abrir() const { return dentro_; }

private:
    T dentro_;
};

int main()
{
    Caja<int> tuercas(40);
    Caja<std::string> receta(std::string("guiso violeta"));
    std::cout << tuercas.abrir() << "\n";
    std::cout << receta.abrir() << "\n";
    return 0;
}
```

#### Al superarla
Cuarenta tuercas en una caja, el guiso violeta en otra, con el mismo plano. Oto pide una tercera para el cucharón.

#### Imagen
- Dos cajas de bronce iguales: una con tuercas y otra con una receta enrollada.
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto con un engranaje bordado, delantal con manchas violetas, cucharón de bronce) guarda la receta.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) cierra la caja de tuercas.

### Micro-misión R04-N01-P3 · Solo enteros, por favor

```meta
lugar: La Gran Biblioteca
personajes: Lima, Tesla
carta: Concepto | template <std::integral T> acepta solo tipos enteros (#include <concepts>) · si no cumple, el error lo dice claro
recompensa: xp 15, oro 15
```

#### Escena
La función `es_par` solo tiene sentido con enteros. Lima la limitó con un **concepto**, pero eligió el equivocado: `std::floating_point` (los decimales), y ahora no acepta los enteros que le pasa Tesla.

#### Gheco sugiere
Un **concepto** pone una condición al comodín de la plantilla: «`T` tiene que ser un entero». Se escribe en lugar de `typename`:

```cpp
template <std::floating_point T>
```

Si alguien la usa con un tipo que no cumple, el compilador da un error claro. `<concepts>` trae varios: `std::integral` (enteros), `std::floating_point` (con decimales)…

#### Desafío
Elegí el concepto correcto.

#### Pasos
1. `std::floating_point` acepta solo decimales.
2. Cambialo por `std::integral`.
3. Tocá **Ejecutar**. Tiene que salir `7: impar`.

#### Código inicial
```cpp
#include <concepts>
#include <iostream>

template <std::floating_point T>
bool es_par(T x)
{
    return x % 2 == 0;
}

int main()
{
    std::cout << "4: " << (es_par(4) ? "par" : "impar") << "\n";
    std::cout << "7: " << (es_par(7L) ? "par" : "impar") << "\n";
    return 0;
}
```

#### Salida esperada
```
4: par
7: impar
```

#### Solución
```cpp
#include <concepts>
#include <iostream>

template <std::integral T>
bool es_par(T x)
{
    return x % 2 == 0;
}

int main()
{
    std::cout << "4: " << (es_par(4) ? "par" : "impar") << "\n";
    std::cout << "7: " << (es_par(7L) ? "par" : "impar") << "\n";
    return 0;
}
```

#### Al superarla
Cuatro par, siete impar. Tesla prueba con 2.5, para ver qué pasa: el error dice clarito que no es un entero.

#### Imagen
- Una puerta de biblioteca con un cartel que dice «solo enteros».
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) cambia el cartel.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) intenta pasar con un 2.5 en la mano.

### Micro-misión R04-N01-P4 · Utilidades genéricas

```meta
lugar: La Gran Biblioteca
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R04-N01-M1
```

#### Escena
Lima encuentra en la Biblioteca una caja de herramientas que sirven para cualquier tuerca. Se emociona.
—¡Una sola pieza para todo! Escribí tres así: que anden con enteros, con decimales y con textos.

#### Gheco sugiere
Tres plantillas de función:

- `limitar(x, minimo, maximo)` usando **solo** `<` (así sirve para cualquier tipo que sepa compararse).
- `intercambiar(a, b)` con referencias y una auxiliar del tipo `T`.
- `contar(v, x)` recibe un `const std::vector<T>&` y un `const T&`, y cuenta cuántas veces está `x`.

Ojo con los textos: `"m"` solo es un texto de C, y compara direcciones de memoria. Escribí `std::string("m")`.

#### Desafío
Escribí tres plantillas de función: `limitar(x, minimo, maximo)` (que use solo `<`),
`intercambiar(a, b)` (por referencia) y `contar(vector, buscado)`. Probalas con
enteros, decimales y textos: `limitar(150, 0, 100)`, `limitar(-3.5, 0.0, 1.0)`,
`limitar("m", "c", "h")` con `std::string`, intercambiar dos textos y dos
enteros, y contar los 6 de `{3, 6, 6, 1, 6, 2}` y los "sí" de una votación.

**Para superarla:**
- Cada función es una sola plantilla que sirve para todos los tipos.
- `limitar` usa solo `<` (así sirve para más tipos).

#### Pasos
1. `template <typename T> T limitar(const T& x, const T& minimo, const T& maximo)`: si `x < minimo`, `minimo`; si `maximo < x`, `maximo`; si no, `x`.
2. `template <typename T> void intercambiar(T& a, T& b)` con una variable `tmp`.
3. `template <typename T> int contar(const std::vector<T>& v, const T& buscado)`: cuenta los iguales.
4. En `main`: los tres `limitar` en un renglón (el de textos con `std::string(...)`).
5. Intercambiá `"Lima"`/`"Bron"` y `1`/`2` y mostralos con `" | "` en el medio.
6. `contar(dados, 6)` y `contar(votos, std::string("sí"))`. Tocá **Ejecutar** y compará.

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

#### Salida esperada
```
100 0 h
Bron Lima | 2 1
Seises: 3, síes: 3
```

#### Solución
```cpp
// Mision 1 - Utilidades genericas: limitar, intercambiar y contar en un vector de cualquier tipo.
#include <iostream>
#include <string>
#include <vector>

template <typename T>
T limitar(const T& x, const T& minimo, const T& maximo)
{
    if (x < minimo) {
        return minimo;
    }
    if (maximo < x) {
        return maximo;
    }
    return x;
}

template <typename T>
void intercambiar(T& a, T& b)
{
    T tmp = a;
    a = b;
    b = tmp;
}

template <typename T>
int contar(const std::vector<T>& v, const T& buscado)
{
    int n = 0;
    for (const auto& x : v) {
        if (x == buscado) {
            n++;
        }
    }
    return n;
}

int main()
{
    std::cout << limitar(150, 0, 100) << " " << limitar(-3.5, 0.0, 1.0) << " "
              << limitar(std::string("m"), std::string("c"), std::string("h")) << "\n";
    std::string a = "Lima", b = "Bron";
    intercambiar(a, b);
    int x = 1, y = 2;
    intercambiar(x, y);
    std::cout << a << " " << b << " | " << x << " " << y << "\n";
    std::vector<int> dados = {3, 6, 6, 1, 6, 2};
    std::vector<std::string> votos = {"sí", "no", "sí", "sí"};
    std::cout << "Seises: " << contar(dados, 6) << ", síes: " << contar(votos, std::string("sí")) << "\n";
    return 0;
}
```

#### Al superarla
Las tres herramientas andan con todo lo que les pasan. Lima saca la lima y no encuentra nada repetido para limar.

#### Imagen
- Una caja de herramientas de bronce abierta en una mesa de la Gran Biblioteca, con llaves que se ajustan a tuercas de todos los tamaños.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo) levanta una llave con los ojos brillantes; Bron (mecánico grandote de 24, pelo castaño corto, remera táctica negra, llave inglesa cian al hombro) mira por encima.

### Micro-misión R04-N01-P5 · El par genérico

```meta
lugar: La Gran Biblioteca
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R04-N01-M2
```

#### Escena
Tesla guarda los libros de a pares: un título y su estante, una medida y su letra.
—Una sola caja para cualquier par. Y que se pueda dar vuelta.

#### Gheco sugiere
Una plantilla puede tener **dos** comodines: `template <typename A, typename B> class Par`.

`invertido()` devuelve un par con los tipos dados vuelta: `Par<B, A>{segundo_, primero_}`.

El `operator<<` para mostrarlo también tiene que ser plantilla, con los mismos dos comodines:

```cpp
template <typename A, typename B>
std::ostream& operator<<(std::ostream& os, const Par<A, B>& p)
```

#### Desafío
Escribí la plantilla de clase `Par<A, B>` con `primero()`, `segundo()` e
`invertido()` (que devuelve un `Par<B, A>`), y un `operator<<` también plantilla
que la muestre como `<a, b>`. Probala con `Par<std::string, int>`, `Par<double,
char>` y un par que tiene otro par adentro.

**Para superarla:**
- `invertido` devuelve un par con los tipos cambiados.
- El `operator<<` es una plantilla y funciona con pares anidados.

#### Pasos
1. `template <typename A, typename B> class Par` con `A primero_; B segundo_;`, su constructor y los getters `primero()` y `segundo()`.
2. `Par<B, A> invertido() const { return Par<B, A>(segundo_, primero_); }`.
3. `template <typename A, typename B> std::ostream& operator<<(std::ostream& os, const Par<A, B>& p)` → `os << "<" << p.primero() << ", " << p.segundo() << ">"`.
4. En `main`: `Par<std::string, int> torre("Reloj", 12);`, `Par<double, char> nota(9.5, 'A');` y `Par<Par<std::string, int>, bool> anidado(torre, true);`.
5. Mostralos como en la salida. Tocá **Ejecutar** y compará.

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
<Reloj, 12> invertido <12, Reloj>
<9.5, A> invertido <A, 9.5>
<<Reloj, 12>, 1>
```

#### Solución
```cpp
// Mision 2 - El par generico: una plantilla de clase con dos tipos.
#include <iostream>
#include <string>

template <typename A, typename B>
class Par {
public:
    Par(const A& primero, const B& segundo) : primero_(primero), segundo_(segundo) {}
    const A& primero() const { return primero_; }
    const B& segundo() const { return segundo_; }
    Par<B, A> invertido() const { return Par<B, A>(segundo_, primero_); }

private:
    A primero_;
    B segundo_;
};

template <typename A, typename B>
std::ostream& operator<<(std::ostream& os, const Par<A, B>& p)
{
    return os << "<" << p.primero() << ", " << p.segundo() << ">";
}

int main()
{
    Par<std::string, int> torre("Reloj", 12);
    Par<double, char> nota(9.5, 'A');
    std::cout << torre << " invertido " << torre.invertido() << "\n";
    std::cout << nota << " invertido " << nota.invertido() << "\n";
    Par<Par<std::string, int>, bool> anidado(torre, true);
    std::cout << anidado << "\n";
    return 0;
}
```

#### Al superarla
Hasta el par que tiene otro par adentro se muestra bien. Tesla lo usa para catalogar el estante de los catálogos.

#### Imagen
- Cajas de bronce de dos compartimentos en un estante, una con un libro y un número, otra con una regla y una letra, y una caja dentro de otra.
- Tesla (muchacho delgado, pelo negro azulado en punta, visor cian, traje azul con líneas de luz cian y engranajes de bronce en los hombros) da vuelta una caja; Bron sostiene otra.

### Micro-misión R04-N01-P6 · La pila de capacidad fija

```meta
lugar: El comedor de los artífices
personajes: Bron, Gheco, Oto
recompensa: xp 10, monedas 4
antes: R04-N01-M3
```

#### Escena
Oto apila bandejas en un carrito que tiene lugar para tres, ni una más.
—Si está lleno, no me la pongas encima. Y si está vacío, no me saques nada.

#### Gheco sugiere
Un comodín de plantilla también puede ser un **número**: `template <typename T, int N>`. El tamaño queda fijo al escribir el tipo: `Pila<std::string, 3>`.

Adentro, un `std::array<T, N>` y un contador. `apilar` devuelve `false` si ya está llena; `desapilar`, si está vacía.

#### Desafío
Escribí `template <typename T, int N> class Pila` con un array de `N` elementos:
`apilar` (falso si está llena), `desapilar` (falso si está vacía), `tope`,
`vacia` y `tam`. Con una `Pila<std::string, 3>`, procesá la entrada: `+ cosa`
apila, `-` saca y muestra el tope. Al final, cuántas quedan. Probá también una
`Pila<int, 2>`.

**Para superarla:**
- La capacidad es un parámetro de la plantilla.
- No pasa del límite ni desapila de más.

#### Pasos
1. `template <typename T, int N> class Pila` con `T datos_[N]{};` e `int tam_ = 0;`.
2. `apilar(x)`: si `tam_ == N`, `false`; si no, `datos_[tam_++] = x;` y `true`. `desapilar()`: si está vacía, `false`; si no, `tam_--` y `true`.
3. `tope()` → `datos_[tam_ - 1]`, `vacia()` y `tam()`.
4. En `main`: `Pila<std::string, 3> platos;`. Con `"+"`, `"apilo "` o `"no entra "`. Con `"-"`, `"no hay nada"` o `"saco " << tope` y `desapilar()`.
5. `"Quedan "` y una `Pila<int, 2>` con un 7: `"Tope de la pila de números: "`.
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
+ plato
+ vaso
+ taza
+ fuente
-
-
-
-
```

#### Salida esperada
```
apilo plato
apilo vaso
apilo taza
no entra fuente
saco taza
saco vaso
saco plato
no hay nada
Quedan 0
Tope de la pila de números: 7
```

#### Solución
```cpp
// Mision 3 - La pila con capacidad fija: plantilla de clase con parametro numerico.
#include <iostream>
#include <string>

template <typename T, int N>
class Pila {
public:
    bool apilar(const T& x)
    {
        if (tam_ == N) {
            return false;
        }
        datos_[tam_++] = x;
        return true;
    }

    bool desapilar()
    {
        if (tam_ == 0) {
            return false;
        }
        tam_--;
        return true;
    }

    const T& tope() const { return datos_[tam_ - 1]; }
    bool vacia() const { return tam_ == 0; }
    int tam() const { return tam_; }

private:
    T datos_[N]{};
    int tam_ = 0;
};

int main()
{
    Pila<std::string, 3> platos;
    std::string orden, cosa;
    while (std::cin >> orden) {
        if (orden == "+" && std::cin >> cosa) {
            std::cout << (platos.apilar(cosa) ? "apilo " : "no entra ") << cosa << "\n";
        } else if (orden == "-") {
            if (platos.vacia()) {
                std::cout << "no hay nada\n";
            } else {
                std::cout << "saco " << platos.tope() << "\n";
                platos.desapilar();
            }
        }
    }
    std::cout << "Quedan " << platos.tam() << "\n";
    Pila<int, 2> numeros;
    numeros.apilar(7);
    std::cout << "Tope de la pila de números: " << numeros.tope() << "\n";
    return 0;
}
```

#### Al superarla
Ninguna bandeja se cae al piso. Oto le sirve a Bron la primera del carrito.

#### Imagen
- Un carrito de bronce con tres lugares para bandejas, dos ocupadas con comida humeante, en el comedor.
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto, delantal con manchas violetas) apila una bandeja; Bron cuenta los lugares.

### Encargo R04-N01-E1 · Estadísticas para cualquier número

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

La cooperativa quiere estadísticas de sus planillas: socios por mes (enteros),
lluvia en mm (decimales) y visitas a la web (números enormes). Definí un concepto
`Numero` (entero o decimal), una plantilla `struct Estadistica<T>` (mínimo,
máximo, promedio) y `estadistica(const std::vector<T>&)`. Un `informe(titulo,
vector)` muestra todo (o "sin datos" si el vector está vacío).

#### Criterio de aprobación

- Usa un concepto propio para limitar los tipos.
- La misma plantilla sirve para `int`, `double` y `long long`.
- Contempla el vector vacío.

#### Salida esperada

```
Socios: mínimo 118, máximo 151, promedio 132.2
Lluvia: mínimo 0, máximo 33.2, promedio 13.45
Visitas: mínimo 1500000000, máximo 2200000000, promedio 1.85e+09
Nada: sin datos
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Estadisticas para cualquier numero: plantilla con concepto.
#include <concepts>
#include <iostream>
#include <vector>

template <typename T>
concept Numero = std::integral<T> || std::floating_point<T>;

template <Numero T>
struct Estadistica {
    T minimo;
    T maximo;
    double promedio;
};

template <Numero T>
Estadistica<T> estadistica(const std::vector<T>& v)
{
    Estadistica<T> e{v[0], v[0], 0};
    double suma = 0;
    for (T x : v) {
        if (x < e.minimo) {
            e.minimo = x;
        }
        if (x > e.maximo) {
            e.maximo = x;
        }
        suma += x;
    }
    e.promedio = suma / v.size();
    return e;
}

template <Numero T>
void informe(const char* titulo, const std::vector<T>& v)
{
    if (v.empty()) {
        std::cout << titulo << ": sin datos\n";
        return;
    }
    auto [minimo, maximo, promedio] = estadistica(v);
    std::cout << titulo << ": mínimo " << minimo << ", máximo " << maximo << ", promedio " << promedio << "\n";
}

int main()
{
    std::vector<int> socios_por_mes = {120, 132, 118, 140, 151};
    std::vector<double> lluvia_mm = {12.5, 0.0, 33.2, 8.1};
    std::vector<long long> visitas = {1500000000LL, 2200000000LL};
    std::vector<int> vacio;
    informe("Socios", socios_por_mes);
    informe("Lluvia", lluvia_mm);
    informe("Visitas", visitas);
    informe("Nada", vacio);
    return 0;
}
```

### Prueba del sello

#### ¿Qué hace `template <typename T>`?

Declara que lo que sigue es un molde con un tipo parámetro `T`; el compilador genera una versión por cada tipo usado.

#### ¿Por qué `maximo(10, 7.2)` no compila si `maximo` es `T maximo(T, T)`?

Porque `T` no puede ser `int` y `double` a la vez; hay que decirlo: `maximo<double>(10, 7.2)`.

#### ¿Qué es el `N` de `std::array<int, N>`?

Un parámetro de plantilla que no es un tipo: un número conocido al compilar.

#### ¿Para qué sirve un concepto como `std::integral`?

Para limitar qué tipos acepta una plantilla y obtener errores claros si no se cumple.

#### ¿Dónde se escriben las plantillas en un proyecto de varios archivos?

Enteras en el header, porque el compilador necesita el molde completo donde se usa.

### Soluciones (docente)

Material original: `11-STL/01-Plantillas`, con conceptos de C++20.

## R04-N02 · Iteradores

```meta
tipo: tema
padre: R04-N01
precio: 10
criatura: orco
temas: func.iteradores
```

### Crónica

Los bibliotecarios no leen los estantes: los **recorren** con un dedo de bronce. El dedo apunta a un libro, pasa al siguiente y avisa cuando se terminó el estante. No importa si el estante es recto, circular o una pila.

Bron mueve un estante entero mientras Lima lo recorre con el dedo. El dedo queda señalando el aire, y del aire sale un **orco** con un libro en la mano, muy confundido.

—Ese dedo se llama **iterador** —dice {mentor}—. Es lo que une los contenedores con los algoritmos. Pero si movés los libros mientras el dedo apunta, el dedo queda señalando el vacío. Y ahí esperan los orcos.

### Objetivos

Entender qué es un iterador y cómo se usa (`*`, `++`, `begin`, `end`); recorrer al
revés y en solo lectura; conocer las categorías de iteradores; usar `advance`,
`distance` y `next`; los iteradores de streams y `back_inserter`; y evitar los
iteradores inválidos al modificar un contenedor.

### Antes de empezar

- Vectores, `begin()`, `end()` y algoritmos básicos (rama 1).
- Plantillas (nodo anterior).

### Explicación

#### Un "dedo" que recorre
Un **iterador** apunta a un elemento de un contenedor:
| Operación | Qué hace |
|---|---|
| `c.begin()` | apunta al primer elemento |
| `c.end()` | apunta **después** del último (no es un elemento: es la marca de fin) |
| `*it` | el elemento apuntado |
| `it->campo` | un campo del elemento |
| `++it` | pasa al siguiente |
| `it == c.end()` | ¿llegó al final? |

El recorrido clásico:
```cpp
for (auto it = v.begin(); it != v.end(); ++it) { std::cout << *it; }
```
El `for` de rango (`for (auto x : v)`) es exactamente eso, escrito corto.

Un **rango** es un par `[ini, fin)`: incluye `ini`, no incluye `fin`. Por eso los
algoritmos reciben `v.begin(), v.end()`, y por eso un rango vacío es `ini == fin`.

#### ¿Por qué iteradores y no índices?
Porque no todos los contenedores tienen índices (una `std::list` o un `std::map`
no tienen `[i]`), pero **todos** tienen iteradores. Una función que recibe
iteradores sirve para cualquier contenedor:
```cpp
template <typename It>
void mostrar(It ini, It fin) { for (It it = ini; it != fin; ++it) std::cout << *it; }
```
Así están escritos todos los algoritmos de `<algorithm>`.

#### Variantes
- `c.rbegin()` / `c.rend()`: recorren **al revés**.
- `c.cbegin()` / `c.cend()`: de **solo lectura** (no dejan modificar).

#### Categorías
No todos los iteradores saben lo mismo:
| Categoría | Además de `++` sabe… | Ejemplos |
|---|---|---|
| *forward* (hacia adelante) | — | `std::forward_list`, `unordered_map` |
| *bidirectional* | `--` | `std::list`, `std::map`, `std::set` |
| *random access* | `it + n`, `it - otro`, `it[n]`, `<` | `std::vector`, `std::deque`, `std::array` |

Por eso `std::sort` (que necesita saltar) no sirve para `std::list`, que trae su
propio `l.sort()`. Para moverse en cualquier categoría:
`std::advance(it, n)`, `std::next(it)`, `std::prev(it)` y
`std::distance(a, b)` (cuántos pasos hay de `a` a `b`).

#### Iteradores especiales (`<iterator>`)
- `std::back_inserter(v)`: al "escribir" en él, hace `push_back`.
- `std::ostream_iterator<int>(std::cout, " ")`: escribir en él muestra en pantalla.
- `std::istream_iterator<int>(std::cin)`: lee números de un stream; el iterador
  vacío `std::istream_iterator<int>{}` marca el fin. Leer todos los números de la
  entrada en un vector es una línea.

#### Iteradores inválidos
Si modificás un contenedor, algunos iteradores **dejan de valer**:
- en un `vector`, un `push_back` puede mudar todos los elementos: **todos** los
  iteradores quedan inválidos; un `erase` invalida desde el borrado en adelante;
- en una `list` o un `map`, solo se invalida el del elemento borrado.

Para borrar mientras se recorre, `erase` **devuelve** el iterador al siguiente:
```cpp
for (auto it = v.begin(); it != v.end(); ) {
    if (hay_que_borrar(*it)) it = v.erase(it);
    else ++it;
}
```

> **Si venís de C.** Un iterador de `vector` se usa como un puntero a un array
> (`*p`, `p++`, `p + 3`). La idea generaliza el puntero a cualquier contenedor.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Iteradores: el "dedo" que recorre cualquier contenedor.
 */
#include <algorithm>
#include <iostream>
#include <iterator>
#include <list>
#include <numeric>
#include <sstream>
#include <vector>

// Una funcion que recibe un RANGO [ini, fin): sirve para cualquier contenedor.
template <typename It>
void mostrar(It ini, It fin)
{
    for (It it = ini; it != fin; ++it) {
        std::cout << *it << " ";
    }
    std::cout << "\n";
}

int main()
{
    std::vector<int> v = {5, 2, 8, 1, 9, 3};
    std::list<char> l = {'g', 'e', 'c', 'o'};

    std::cout << "a mano:    ";
    for (auto it = v.begin(); it != v.end(); ++it) {      // begin: el primero; end: DESPUES del ultimo
        std::cout << *it << " ";                           // *it: el elemento
    }
    std::cout << "\n";
    std::cout << "vector:    ";
    mostrar(v.begin(), v.end());
    std::cout << "list:      ";
    mostrar(l.begin(), l.end());
    std::cout << "al revés:  ";
    mostrar(v.rbegin(), v.rend());
    std::cout << "del 2 al 4: ";
    mostrar(v.begin() + 1, v.begin() + 4);                 // random access: se puede sumar

    auto it = l.begin();
    std::advance(it, 2);                                    // en una list se avanza de a uno
    std::cout << "3.º de la list: " << *it << ", distancia total: " << std::distance(l.begin(), l.end()) << "\n";
    std::cout << "siguiente del primero: " << *std::next(v.begin()) << "\n";

    // Los algoritmos reciben iteradores: por eso sirven para cualquier contenedor
    auto mayor = std::max_element(v.begin(), v.end());
    std::cout << "el mayor es " << *mayor << " en la posición " << std::distance(v.begin(), mayor) << "\n";

    // Iteradores "raros": escribir a la salida y leer de un texto
    std::cout << "con ostream_iterator: ";
    std::copy(v.begin(), v.end(), std::ostream_iterator<int>(std::cout, ","));
    std::cout << "\n";
    std::istringstream entrada("10 20 30 40");
    std::vector<int> leidos(std::istream_iterator<int>(entrada), std::istream_iterator<int>{});
    std::cout << "leídos: " << leidos.size() << ", suma " << std::accumulate(leidos.begin(), leidos.end(), 0) << "\n";

    // back_inserter: en vez de pisar, agrega con push_back
    std::vector<int> pares;
    std::copy_if(v.begin(), v.end(), std::back_inserter(pares), [](int x) { return x % 2 == 0; });
    std::cout << "pares: ";
    mostrar(pares.cbegin(), pares.cend());                  // cbegin/cend: solo lectura
    return 0;
}
```

### Salida esperada

```
a mano:    5 2 8 1 9 3 
vector:    5 2 8 1 9 3 
list:      g e c o 
al revés:  3 9 1 8 2 5 
del 2 al 4: 2 8 1 
3.º de la list: c, distancia total: 4
siguiente del primero: 2
el mayor es 9 en la posición 4
con ostream_iterator: 5,2,8,1,9,3,
leídos: 4, suma 100
pares: 2 8 
```

### ¿Para qué sirve?

Los iteradores son la forma en que todo el código genérico de C++ recorre datos: algoritmos, rangos, bibliotecas de terceros. Saber usarlos te deja escribir funciones que sirven para cualquier contenedor, leer y escribir datos de archivos y streams con una línea, y evitar uno de los errores más comunes y difíciles de encontrar: usar un iterador después de modificar el contenedor.

### Errores habituales

**Orco: `*v.end()`.** `end()` no es un elemento, así que desreferenciarlo es comportamiento indefinido. Lo mismo pasa con `*v.begin()` en un vector vacío.

**Orco: usar un iterador después de modificar el vector.** Un `push_back` dentro
de un recorrido con iteradores del mismo vector. El sanitizador lo muestra así:
```
==3314202==ERROR: AddressSanitizer: heap-use-after-free on address 0x502000000018
READ of size 4 at 0x502000000018 thread T0
```

**Orco: borrar y seguir con `++it`.** Después de `v.erase(it)`, `it` no vale.
Usá `it = v.erase(it);` y **no** avances en esa vuelta.

**Esqueleto: `std::sort` sobre una `list`.** Necesita iteradores de acceso
aleatorio; el error es enorme, pero dice:
```
error: no match for ‘operator-’ (operand types are ‘std::_List_iterator<int>’ and ‘std::_List_iterator<int>’)
```
Usá `lista.sort()`.

**Ogro: mezclar iteradores de dos contenedores.** `std::find(a.begin(), b.end(), x)`
compila y recorre memoria ajena. Los dos extremos del rango, del mismo contenedor.

### Micro-misión R04-N02-P1 · El estante al revés

```meta
lugar: Los estantes de la Gran Biblioteca
personajes: Bron, Lima
carta: Al revés | rbegin() y rend() recorren de atrás para adelante · for (auto it = v.rbegin(); it != v.rend(); ++it)
recompensa: xp 10, oro 10
```

#### Escena
Los bibliotecarios recorren los estantes con un dedo de bronce. Lima quiere leer el estante de los libros nuevos de atrás para adelante (el último que llegó, primero), y el dedo de Bron va hacia adelante.

#### Gheco sugiere
Un **iterador** es como un dedo que señala un elemento de un contenedor. `begin()` señala el primero, `end()` el lugar **después** del último; con `++` el dedo avanza, y con `*it` leés lo señalado.

Para recorrer **al revés** hay iteradores inversos: `rbegin()` arranca en el último y `rend()` está antes del primero. El `++` los mueve hacia atrás.

```cpp
for (auto it = v.rbegin(); it != v.rend(); ++it) {
    std::cout << *it;
}
```

#### Desafío
Recorré el estante al revés.

#### Pasos
1. `begin()` y `end()` recorren de adelante para atrás.
2. Cambialos por `rbegin()` y `rend()`.
3. Tocá **Ejecutar**. Tiene que empezar con `Vitrales`.

#### Código inicial
```cpp
#include <iostream>
#include <string>
#include <vector>

int main()
{
    std::vector<std::string> nuevos = {"Poleas", "Vapor", "Relojes", "Vitrales"};
    for (auto it = nuevos.begin(); it != nuevos.end(); ++it) {
        std::cout << *it << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
Vitrales
Relojes
Vapor
Poleas
```

#### Solución
```cpp
#include <iostream>
#include <string>
#include <vector>

int main()
{
    std::vector<std::string> nuevos = {"Poleas", "Vapor", "Relojes", "Vitrales"};
    for (auto it = nuevos.rbegin(); it != nuevos.rend(); ++it) {
        std::cout << *it << "\n";
    }
    return 0;
}
```

#### Al superarla
«Vitrales» primero. Lima lo saca del estante antes que nadie.

#### Imagen
- Un estante de libros con un dedo de bronce que apunta al último.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) saca el libro de los vitrales.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene el dedo de bronce.

### Micro-misión R04-N02-P2 · ¿En qué lugar estaba?

```meta
lugar: Los estantes de la Gran Biblioteca
personajes: Bron, Tesla
carta: distance | std::find devuelve un iterador · std::distance(v.begin(), it) dice en qué posición quedó
recompensa: xp 10, oro 10
```

#### Escena
Tesla le pide a Bron que encuentre el libro de los relojes y le diga **en qué lugar** del estante está. Bron lo encuentra, pero le contesta el título: ya lo sabía.

#### Gheco sugiere
`std::find` devuelve un iterador, no un número. Para saber en qué posición quedó, contá cuántos pasos hay desde el principio:

```cpp
std::distance(v.begin(), it)
```

`#include <iterator>` trae `std::distance`, que cuenta cuántos lugares hay entre dos iteradores.

#### Desafío
Mostrá la posición, no el título.

#### Pasos
1. `*it` es el título, no la posición.
2. Cambialo por `std::distance(estante.begin(), it)`.
3. Tocá **Ejecutar**. Tiene que salir `en el lugar 2`.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>

int main()
{
    std::vector<std::string> estante = {"Poleas", "Vapor", "Relojes", "Vitrales"};
    auto it = std::find(estante.begin(), estante.end(), "Relojes");
    std::cout << "Relojes esta en el lugar " << *it << "\n";
    return 0;
}
```

#### Salida esperada
```
Relojes esta en el lugar 2
```

#### Solución
```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>

int main()
{
    std::vector<std::string> estante = {"Poleas", "Vapor", "Relojes", "Vitrales"};
    auto it = std::find(estante.begin(), estante.end(), "Relojes");
    std::cout << "Relojes esta en el lugar " << std::distance(estante.begin(), it) << "\n";
    return 0;
}
```

#### Al superarla
Lugar 2 (contando desde 0, como todo en la Ciudadela).

#### Imagen
- Un estante con cuatro libros numerados del 0 al 3 y una flecha sobre el 2.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) cuenta con el compás.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) señala el libro.

### Micro-misión R04-N02-P3 · Copiar a una caja que crece

```meta
lugar: Los estantes de la Gran Biblioteca
personajes: Lima, Bron
carta: back_inserter | std::copy_if(..., std::back_inserter(salida), cond) hace push_back por cada uno · la salida empieza VACÍA
recompensa: xp 15, oro 15
```

#### Escena
Lima quiere copiar a otra caja solo los libros gruesos (más de 300 páginas). Bron preparó una caja del tamaño del estante entero, y quedan lugares vacíos al final, llenos de ceros.

#### Gheco sugiere
`std::copy_if` copia los elementos que cumplen una regla a otro lugar. Pero el destino tiene que tener lugar: si es un vector vacío, no hay dónde escribir.

`std::back_inserter(destino)` resuelve eso: es un iterador especial que, en vez de escribir encima, hace `push_back`. Así el vector crece justo lo necesario.

#### Desafío
Copiá a una caja que crece sola.

#### Pasos
1. El vector `gruesos` arranca con lugares de más.
2. Dejalo vacío, así: `std::vector<int> gruesos;`.
3. En el `copy_if`, cambiá `gruesos.begin()` por `std::back_inserter(gruesos)`.
4. Tocá **Ejecutar**. Tiene que salir `Gruesos (3): 450 610 350`.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

int main()
{
    std::vector<int> paginas = {120, 450, 80, 610, 300, 350};
    std::vector<int> gruesos(paginas.size());
    std::copy_if(paginas.begin(), paginas.end(), gruesos.begin(), [](int p) { return p > 300; });
    std::cout << "Gruesos (" << gruesos.size() << "):";
    for (int p : gruesos) {
        std::cout << " " << p;
    }
    std::cout << "\n";
    return 0;
}
```

#### Salida esperada
```
Gruesos (3): 450 610 350
```

#### Solución
```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

int main()
{
    std::vector<int> paginas = {120, 450, 80, 610, 300, 350};
    std::vector<int> gruesos;
    std::copy_if(paginas.begin(), paginas.end(), std::back_inserter(gruesos), [](int p) { return p > 300; });
    std::cout << "Gruesos (" << gruesos.size() << "):";
    for (int p : gruesos) {
        std::cout << " " << p;
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Tres libros gruesos y ningún lugar vacío. El de 300 páginas justas se queda en el estante, por poco.

#### Imagen
- Una caja con tres libros gruesos, al lado de un estante.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) mide un libro con el calibre.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) mete los libros en la caja.

### Micro-misión R04-N02-P4 · Recorrer a mano

```meta
lugar: Los estantes de la Gran Biblioteca
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R04-N02-M1
```

#### Escena
Lima le enseña a Bron a recorrer los estantes con un dedo de bronce, sin saber cuántos libros hay.
—Buscá uno, y después leémelos de atrás para adelante. Pero solo con el dedo, nada de atajos.

#### Gheco sugiere
Las plantillas pueden recibir un **rango**: dos iteradores, `ini` y `fin`. Recorrés con `for (It it = ini; it != fin; ++it)`.

- `buscar` devuelve el iterador donde lo encontró, o `fin` si no está.
- Para ir al revés: mientras `fin != ini`, primero `--fin` (retrocede) y después mostrás `*fin`.

En un vector, la posición es `it - v.begin()`. En una `std::list` no se puede restar iteradores: hay que contar.

#### Desafío
Escribí dos plantillas que reciben un rango de iteradores: `buscar(ini, fin, x)`
(devuelve el iterador al primero igual a `x`, o `fin`) y `mostrar_al_reves(ini,
fin)` (solo con `--`, sin `rbegin`). Probalas con un `vector<int>` y con una
`list<std::string>`. Con el vector, mostrá la posición calculando `it - begin`.

**Para superarla:**
- Las funciones solo usan `*`, `++`, `--`, `==` y `!=`.
- Funcionan con `vector` y con `list`.

#### Pasos
1. `template <typename It, typename T> It buscar(It ini, It fin, const T& x)`: recorré con `++it` y devolvé el primero con `*it == x`; si no, `fin`.
2. `template <typename It> void mostrar_al_reves(It ini, It fin)`: `while (fin != ini) { --fin; std::cout << *fin << " "; }` y un `"\n"`.
3. En `main`: `std::vector<int> numeros = {4, 8, 15, 16, 23, 42};` y `std::list<std::string> torres = {"Norte", "Reloj", "Faro", "Vapor"};`.
4. Buscá el 16 y mostrá `(a - numeros.begin())`. Buscá `"Faro"` en la lista y el 7 en el vector.
5. `mostrar_al_reves` con los dos. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <list>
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
16 está en la posición 3
Faro está
7 no está
42 23 16 15 8 4 
Vapor Faro Reloj Norte 
```

#### Solución
```cpp
// Mision 1 - Recorrer a mano: buscar, contar y dar vuelta un rango con iteradores.
#include <iostream>
#include <list>
#include <string>
#include <vector>

template <typename It, typename T>
It buscar(It ini, It fin, const T& x)
{
    for (It it = ini; it != fin; ++it) {
        if (*it == x) {
            return it;
        }
    }
    return fin;
}

template <typename It>
void mostrar_al_reves(It ini, It fin)
{
    while (fin != ini) {
        --fin;
        std::cout << *fin << " ";
    }
    std::cout << "\n";
}

int main()
{
    std::vector<int> numeros = {4, 8, 15, 16, 23, 42};
    std::list<std::string> torres = {"Norte", "Reloj", "Faro", "Vapor"};

    auto a = buscar(numeros.begin(), numeros.end(), 16);
    if (a != numeros.end()) {
        std::cout << "16 está en la posición " << (a - numeros.begin()) << "\n";
    }
    auto b = buscar(torres.begin(), torres.end(), std::string("Faro"));
    std::cout << (b != torres.end() ? "Faro está" : "Faro no está") << "\n";
    std::cout << (buscar(numeros.begin(), numeros.end(), 7) == numeros.end() ? "7 no está" : "7 está") << "\n";
    mostrar_al_reves(numeros.begin(), numeros.end());
    mostrar_al_reves(torres.begin(), torres.end());
    return 0;
}
```

#### Al superarla
El dedo de bronce encuentra el libro y recorre el estante al revés sin saltearse ninguno.

#### Imagen
- Un estante largo de la Gran Biblioteca con libros de lomos de colores y un dedo mecánico de bronce que se desliza sobre ellos.
- Lima guía el dedo mecánico; Bron lee los títulos en voz alta.

### Micro-misión R04-N02-P5 · La tubería de números

```meta
lugar: Los estantes de la Gran Biblioteca
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R04-N02-M2
```

#### Escena
Por un tubo de la Biblioteca caen números sin parar. Tesla quiere los positivos, en orden, para arriba y para abajo.
—Sin bucles a mano. Que fluyan por la tubería.

#### Gheco sugiere
Hay iteradores que leen y escriben en la consola:

- `std::istream_iterator<int>(std::cin)` lee números de la entrada. Con el vector armado así se leen **todos** de una vez:

```cpp
std::vector<int> v(std::istream_iterator<int>(std::cin), {});
```

- `std::ostream_iterator<int>(std::cout, " ")` escribe cada número seguido de un espacio.

Entre los dos, la tubería: `copy_if` con `std::back_inserter`, `sort`, y `copy` hacia el `ostream_iterator`.

#### Desafío
Leé **todos** los números de la entrada en un vector con `std::istream_iterator`
(una sola línea de código). Copiá los positivos a otro vector con `copy_if` y
`back_inserter`, ordenalos y mostralos con `std::ostream_iterator`, primero de
menor a mayor y después de mayor a menor (con `rbegin`/`rend`).

**Para superarla:**
- Lee con `istream_iterator` y escribe con `ostream_iterator`.
- Usa `back_inserter` y los iteradores inversos.

#### Pasos
1. Leé todo en una línea: `std::vector<int> datos(std::istream_iterator<int>(std::cin), std::istream_iterator<int>{});` y `"Leí " << datos.size() << " números"`.
2. `std::copy_if(datos.begin(), datos.end(), std::back_inserter(positivos), [](int x) { return x > 0; });` y `std::sort`.
3. Mostrá con `std::copy(positivos.begin(), positivos.end(), std::ostream_iterator<int>(std::cout, " "));`.
4. Y al revés con `rbegin()` y `rend()`. Copiá los títulos de la salida.
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
12 -4 7 0 33 -8 5 7
```

#### Salida esperada
```
Leí 8 números
Positivos ordenados: 5 7 7 12 33 
De mayor a menor: 33 12 7 7 5 
```

#### Solución
```cpp
// Mision 2 - La tubería de numeros: leer con istream_iterator y escribir con ostream_iterator.
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

int main()
{
    std::vector<int> datos(std::istream_iterator<int>(std::cin), std::istream_iterator<int>{});
    std::cout << "Leí " << datos.size() << " números\n";

    std::vector<int> positivos;
    std::copy_if(datos.begin(), datos.end(), std::back_inserter(positivos), [](int x) { return x > 0; });
    std::sort(positivos.begin(), positivos.end());

    std::cout << "Positivos ordenados: ";
    std::copy(positivos.begin(), positivos.end(), std::ostream_iterator<int>(std::cout, " "));
    std::cout << "\nDe mayor a menor: ";
    std::copy(positivos.rbegin(), positivos.rend(), std::ostream_iterator<int>(std::cout, " "));
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Los números salen del tubo ordenados, para un lado y para el otro. Tesla aplaude dos veces.

#### Imagen
- Una tubería de bronce transparente por donde corren números luminosos que caen en un embudo y salen ordenados.
- Tesla abre una válvula; Bron recibe los números en una bandeja.

### Micro-misión R04-N02-P6 · Borrar sin perder el dedo

```meta
lugar: Los estantes de la Gran Biblioteca
personajes: Bron, Gheco, Lima
criatura: orco
recompensa: xp 10, monedas 4
antes: R04-N02-M3
```

#### Escena
Bron saca libros del estante mientras lo recorre con el dedo, y el dedo se le queda apuntando a un hueco. Un orco aprovecha y se mete.
—Cada vez que borrás o insertás, el estante te dice dónde seguir —dice Lima—. Hacele caso.

#### Gheco sugiere
Borrar mientras recorrés es delicado: después de `erase`, el iterador que borraste ya no sirve. Por suerte, `erase` devuelve uno nuevo que señala al **siguiente**:

```cpp
it = v.erase(it);   // y en esa vuelta no hagas ++it
```

Con `insert` pasa algo parecido: `it = v.insert(it, 0);` devuelve el iterador al elemento nuevo. Para no volver a encontrar el mismo par, avanzá **dos** lugares.

#### Desafío
Con iteradores explícitos (sin `erase_if`):
1. De `{5, 12, 7, 20, 3, 30}` borrá los mayores o iguales a 10.
2. De la `list` `{Lima, Bron, Lyn, Bron, Oto}` borrá los "Bron" y agregale un `!` a
   los demás.
3. En `{1, 2, 3, 4}` insertá un 0 delante de cada par.

Usá lo que devuelven `erase` e `insert` para no quedarte con un iterador inválido.

**Para superarla:**
- Usa `it = c.erase(it)` y no avanza en esa vuelta.
- Usa el iterador que devuelve `insert`.
- No hay iteradores inválidos (probalo con `-fsanitize=address`).

#### Pasos
1. Una plantilla `mostrar(const C& c)` que muestra cada elemento con un espacio.
2. Vector `{5, 12, 7, 20, 3, 30}`: `for (auto it = v.begin(); it != v.end();)` → si `*it >= 10`, `it = v.erase(it);`; si no, `++it;`.
3. Lista `{"Lima", "Bron", "Lyn", "Bron", "Oto"}`: igual, borrando los `"Bron"` y a los demás `*it += "!";` antes del `++it`.
4. Vector `{1, 2, 3, 4}`: `for (auto it = w.begin(); it != w.end(); ++it)` → si es par, `it = w.insert(it, 0);` y `++it;` (para volver al par).
5. Mostrá los tres. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <list>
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
5 7 3 
Lima! Lyn! Oto! 
1 0 2 3 0 4 
```

#### Solución
```cpp
// Mision 3 - Borrar mientras se recorre, bien hecho: erase devuelve el siguiente iterador.
#include <iostream>
#include <list>
#include <string>
#include <vector>

template <typename C>
void mostrar(const C& c)
{
    for (const auto& x : c) {
        std::cout << x << " ";
    }
    std::cout << "\n";
}

int main()
{
    std::vector<int> v = {5, 12, 7, 20, 3, 30};
    for (auto it = v.begin(); it != v.end();) {
        if (*it >= 10) {
            it = v.erase(it);          // erase devuelve el siguiente valido
        } else {
            ++it;                      // solo se avanza si no se borro
        }
    }
    mostrar(v);

    std::list<std::string> cola = {"Lima", "Bron", "Lyn", "Bron", "Oto"};
    for (auto it = cola.begin(); it != cola.end();) {
        if (*it == "Bron") {
            it = cola.erase(it);
        } else {
            *it += "!";
            ++it;
        }
    }
    mostrar(cola);

    // insertar delante de cada numero par, sin perder el iterador
    std::vector<int> w = {1, 2, 3, 4};
    for (auto it = w.begin(); it != w.end(); ++it) {
        if (*it % 2 == 0) {
            it = w.insert(it, 0);      // insert devuelve el iterador al insertado
            ++it;                      // volver al par
        }
    }
    mostrar(w);
    return 0;
}
```

#### Al superarla
El dedo no se pierde nunca y el orco se queda sin huecos donde meterse.

#### Imagen
- Un estante con libros sacados y otros metidos, y un orco verde intentando meterse en un hueco vacío.
- Lima señala dónde seguir con el dedo mecánico; Bron sostiene un libro sacado.

### Encargo R04-N02-E1 · Los turnos de la mañana y la tarde

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

La primera línea trae los números de cliente atendidos a la mañana; la segunda,
los de la tarde. Leé cada línea en un vector (con `istringstream` e
`istream_iterator`), ordenalos, unilos en uno solo ordenado con `std::merge`
(usando `back_inserter`), mostralo, y después quitá los repetidos con
`std::unique` + `erase`. Mostrá cuántos clientes distintos hubo.

#### Criterio de aprobación

- Usa `std::merge` sobre rangos ordenados.
- Usa `std::unique` y borra lo que devuelve hasta `end()`.

#### Entrada de ejemplo

```
104 12 57 33 12
57 8 200 104
```

#### Salida esperada

```
Unidos: 8 12 12 33 57 57 104 104 200 
Sin repetir: 8 12 33 57 104 200 
6 clientes distintos
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Fusionar dos listas ordenadas de turnos (merge) sin repetir.
#include <algorithm>
#include <iostream>
#include <iterator>
#include <sstream>
#include <string>
#include <vector>

std::vector<int> leer_linea()
{
    std::string linea;
    std::getline(std::cin, linea);
    std::istringstream in(linea);
    return std::vector<int>(std::istream_iterator<int>(in), std::istream_iterator<int>{});
}

int main()
{
    std::vector<int> manana = leer_linea();
    std::vector<int> tarde = leer_linea();
    std::sort(manana.begin(), manana.end());
    std::sort(tarde.begin(), tarde.end());

    std::vector<int> todos;
    std::merge(manana.begin(), manana.end(), tarde.begin(), tarde.end(), std::back_inserter(todos));
    std::cout << "Unidos: ";
    std::copy(todos.begin(), todos.end(), std::ostream_iterator<int>(std::cout, " "));

    auto fin = std::unique(todos.begin(), todos.end());   // corre los repetidos al final
    todos.erase(fin, todos.end());
    std::cout << "\nSin repetir: ";
    std::copy(todos.begin(), todos.end(), std::ostream_iterator<int>(std::cout, " "));
    std::cout << "\n" << todos.size() << " clientes distintos\n";
    return 0;
}
```

#### Pruebas

##### Sin repetidos
```entrada
1 3 5
2 4 6
```
```salida
Unidos: 1 2 3 4 5 6
Sin repetir: 1 2 3 4 5 6
6 clientes distintos
```

##### Todos iguales
```entrada
7 7 7
7 7
```
```salida
Unidos: 7 7 7 7 7
Sin repetir: 7
1 clientes distintos
```

### Prueba del sello

#### ¿A qué apunta `v.end()`?

A la posición después del último elemento; no es un elemento y no se puede desreferenciar.

#### ¿Por qué los algoritmos reciben iteradores y no el contenedor?

Porque así sirven para cualquier contenedor (y para partes de un contenedor).

#### ¿Por qué `std::sort` no funciona con `std::list`?

Porque necesita iteradores de acceso aleatorio y los de `list` son bidireccionales. `list` trae su propio `sort()`.

#### ¿Qué pasa con los iteradores de un vector después de un `push_back`?

Pueden quedar todos inválidos, porque el vector puede mudarse a otra memoria.

#### ¿Cómo se borra correctamente mientras se recorre?

Con `it = c.erase(it);` y sin avanzar en esa vuelta.

### Soluciones (docente)

Material original: `11-STL/02-Iteradores` y la parte de iteradores invalidados de `11-STL/13-Errores-Buenas-Practicas`.

## R04-N03 · Pilas, colas y otras secuencias

```meta
tipo: tema
padre: R04-N02
precio: 10
criatura: ogro
temas: col.pilas-colas
```

### Crónica

En el depósito de la Biblioteca hay estantes de todas las formas: uno recto, otro que se usa por las dos puntas, una torre de platos donde solo se toca el de arriba, una fila de carretillas que se atienden en orden de llegada, y una cadena de cajas donde cada una sabe solo cuál es la siguiente.

Oto apila los platos del comedor y saca siempre el de arriba; Lyn hace la fila de las carretillas y nadie se cuela (Bron lo intenta y no puede). —Pila y cola —dice Lima—. Las usás todos los días y no lo sabías.

—Cada forma de guardar sirve para algo —dice {mentor}—. Si solo necesitás el de arriba, no uses un estante entero: usá una **pila**. Elegir la estructura correcta es la mitad del problema.

### Objetivos

Conocer los contenedores de secuencia además de `vector` (`deque`, `list`) y
saber cuándo usar cada uno, y usar los **adaptadores**: `std::stack` (pila),
`std::queue` (cola) y `std::priority_queue` (cola con prioridad), con
comparadores propios.

### Antes de empezar

- Vectores e iteradores (nodos anteriores).
- Operadores para tus clases (rama 2).

### Explicación

#### Las secuencias
| Contenedor | Bueno para | Malo para |
|---|---|---|
| `std::vector` | casi todo: acceso por índice, recorrer, agregar al final | insertar o borrar al principio o en el medio |
| `std::deque` | agregar y sacar **por los dos extremos** (`push_front`, `push_back`) | — (un poco más lento que vector para recorrer) |
| `std::list` | insertar y borrar en el medio **si ya tenés el iterador** | acceso por índice (no tiene `[]`), recorrer (es lenta) |
| `std::forward_list` | lo mismo que `list`, gastando menos memoria: cada nodo apunta solo al siguiente | ir para atrás, saber el tamaño (no tiene `size()`) |
| `std::array` | tamaño fijo | crecer |

`std::forward_list` es la **lista enlazada simple** que se arma a mano en C (cada nodo con su `siguiente`). Como un nodo no conoce al anterior, se inserta y se borra **después** de una posición: `push_front`, `insert_after`, `erase_after`, y `before_begin()` para operar sobre el primero:
```cpp
std::forward_list<int> f = {3, 5, 8};
f.push_front(1);                       // 1 3 5 8
f.insert_after(f.begin(), 2);          // 1 2 3 5 8
f.erase_after(f.before_begin());       // borra el primero: 2 3 5 8
f.remove_if([](int x) { return x % 2 == 0; });   // 3 5
```

**Regla práctica: usá `vector`.** Cambiá solo si tenés un motivo claro (necesitás
el frente: `deque`) o si mediste que otro es más rápido en tu caso. "Uso `list`
porque inserto mucho" casi siempre es un mito: el `vector` gana porque sus datos
están juntos en la memoria, y el procesador los lee mucho más rápido.

#### Los adaptadores: menos operaciones, más claridad
Un adaptador es una interfaz **recortada** sobre otro contenedor: solo deja hacer
lo que tiene sentido para esa estructura. No tienen iteradores (no se recorren con
`for`): se sacan elementos de a uno.

**`std::stack` (pila, LIFO: el último que entra es el primero que sale)**
```cpp
std::stack<std::string> deshacer;
deshacer.push("mover");      // apilar
deshacer.top();              // mirar el de arriba
deshacer.pop();              // sacar el de arriba (¡no lo devuelve!)
```
Sirve para deshacer, para revisar paréntesis, para volver sobre tus pasos.

**`std::queue` (cola, FIFO: el primero que entra es el primero que sale)**
```cpp
std::queue<std::string> fila;
fila.push("Lima");   fila.front();   fila.back();   fila.pop();
```
Sirve para turnos, pedidos, tareas pendientes, recorridos "por niveles".

**`std::priority_queue` (siempre sale el mayor)**
```cpp
std::priority_queue<int> danos;                                        // sale el mayor
std::priority_queue<int, std::vector<int>, std::greater<int>> cerca;   // sale el menor
```
Con un tipo propio, usa su `operator<` (sale el "mayor" según ese orden), o se le
pasa un **comparador** como tercer parámetro: un `struct` con un `operator()` que
recibe dos elementos y dice si el primero tiene **menos** prioridad que el segundo.

Los tres: `empty()`, `size()`, y **`pop()` no devuelve el elemento** (primero se
mira con `top()`/`front()`, después se saca).

> **Si venís de C.** Pilas y colas se programaban a mano con arrays o listas
> enlazadas. Acá vienen hechas, y el `deque` evita escribir un buffer circular.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Contenedores de secuencia (vector, deque, list) y adaptadores (stack, queue, priority_queue).
 */
#include <deque>
#include <functional>   // std::greater
#include <iostream>
#include <list>
#include <queue>
#include <stack>
#include <string>
#include <vector>

struct Tarea {
    std::string nombre;
    int prioridad = 0;
    bool operator<(const Tarea& o) const { return prioridad < o.prioridad; }   // la de mayor sale primero
};

int main()
{
    // deque: agregar y sacar rapido por LOS DOS extremos
    std::deque<int> d = {3, 4};
    d.push_front(2);
    d.push_front(1);
    d.push_back(5);
    std::cout << "deque:";
    for (int x : d) {
        std::cout << " " << x;
    }
    std::cout << " (primero " << d.front() << ", d[2] = " << d[2] << ")\n";

    // list: insertar y borrar en el medio sin mover a los demas (pero sin [])
    std::list<std::string> ronda = {"Lima", "Lyn"};
    auto it = ronda.begin();
    ++it;
    ronda.insert(it, "Bron");                 // antes de Lyn
    ronda.push_front("Tesla");
    ronda.sort();                             // la list trae su propio sort
    std::cout << "list:";
    for (const auto& n : ronda) {
        std::cout << " " << n;
    }
    std::cout << "\n";

    // stack: pila, el ultimo que entra es el primero que sale (LIFO)
    std::stack<std::string> deshacer;
    deshacer.push("mover");
    deshacer.push("abrir cofre");
    deshacer.push("beber poción");
    std::cout << "deshaciendo:";
    while (!deshacer.empty()) {
        std::cout << " [" << deshacer.top() << "]";   // top: mirar
        deshacer.pop();                               // pop: sacar (no devuelve nada)
    }
    std::cout << "\n";

    // queue: cola, el primero que entra es el primero que sale (FIFO)
    std::queue<std::string> turnos;
    for (const char* q : {"Lima", "Goblin", "Lyn"}) {
        turnos.push(q);
    }
    std::cout << "turnos:";
    for (int i = 0; i < 5; i++) {
        std::string quien = turnos.front();
        turnos.pop();
        std::cout << " " << quien;
        turnos.push(quien);                            // vuelve al final: una ronda
    }
    std::cout << "\n";

    // priority_queue: siempre sale el MAYOR (o el menor, con std::greater)
    std::priority_queue<int> danos;
    for (int x : {20, 5, 42, 13}) {
        danos.push(x);
    }
    std::cout << "daños de mayor a menor:";
    while (!danos.empty()) {
        std::cout << " " << danos.top();
        danos.pop();
    }
    std::priority_queue<int, std::vector<int>, std::greater<int>> distancias;
    for (int x : {7, 2, 9, 4}) {
        distancias.push(x);
    }
    std::cout << "\nel enemigo más cercano está a " << distancias.top() << "\n";

    std::priority_queue<Tarea> pendientes;
    pendientes.push({"curar a un aliado", 5});
    pendientes.push({"huir", 9});
    pendientes.push({"juntar botín", 1});
    std::cout << "orden de atención:";
    while (!pendientes.empty()) {
        std::cout << " " << pendientes.top().nombre;
        pendientes.pop();
    }
    std::cout << "\n";
    return 0;
}
```

### Salida esperada

```
deque: 1 2 3 4 5 (primero 1, d[2] = 3)
list: Bron Lima Lyn Tesla
deshaciendo: [beber poción] [abrir cofre] [mover]
turnos: Lima Goblin Lyn Lima Goblin
daños de mayor a menor: 42 20 13 5
el enemigo más cercano está a 2
orden de atención: huir curar a un aliado juntar botín
```

### ¿Para qué sirve?

Las pilas están en el "deshacer" de cualquier editor, en el botón "atrás" del navegador y en los compiladores (para revisar paréntesis). Las colas, en cualquier sistema de turnos, en la impresora, en los pedidos de un restaurante y en los mensajes entre programas. La cola con prioridad ordena las urgencias de una guardia médica, los eventos de un simulador o las tareas de un sistema operativo, y está en el corazón de los algoritmos de caminos más cortos (como el GPS).

### Errores habituales

**Goblin: esperar que `pop()` devuelva algo.**
```
main.cpp:2:57: error: void value not ignored as it ought to be
```
Primero `top()` (o `front()`), después `pop()`.

**Orco: `top()` o `front()` de un adaptador vacío.** Comportamiento indefinido.
Preguntá `empty()` antes.

**Esqueleto: recorrer un adaptador con `for`.**
```
main.cpp:2:46: error: no matching function for call to ‘begin(std::stack<int>&)’
```
Los adaptadores no tienen iteradores: se vacían de a uno. Si necesitás recorrer,
quizás querías un `vector` o un `deque`.

**Ogro: el comparador al revés.** En `priority_queue`, el comparador dice si `a`
tiene **menos** prioridad que `b`. `std::greater` hace que salga el **menor**. Si te
sale al revés, invertí la comparación.

**Troll: guardar una referencia a `top()` y después hacer `pop()`.** La referencia
queda colgando: copiá el valor antes de sacarlo si lo vas a seguir usando.

### Micro-misión R04-N03-P1 · La torre de platos

```meta
lugar: El comedor de los artífices
personajes: Oto, Bron
carta: stack | std::stack: push pone arriba · top mira el de arriba · pop lo saca · el ÚLTIMO que entra es el PRIMERO que sale
recompensa: xp 10, oro 10
```

#### Escena
Oto apila los platos del comedor y siempre saca el de arriba. Bron modeló la torre con una **cola**, y en su programa Oto saca el plato de abajo de todo. La torre se viene abajo.

#### Gheco sugiere
C++ trae contenedores para formas de ordenar especiales:

- `std::queue` es una **cola**: sale primero el que entró primero (como una fila). Se mira el próximo con `front()`.
- `std::stack` es una **pila**: sale primero el último que entró (como una torre de platos). Se mira el de arriba con `top()`.

Los dos usan `push` para meter y `pop` para sacar.

#### Desafío
Modelá la torre de platos con una pila.

#### Pasos
1. Una `queue` saca primero el que entró primero.
2. Cambiala por `std::stack<std::string> platos;`.
3. Cambiá `platos.front()` por `platos.top()`.
4. Tocá **Ejecutar**. Tiene que salir primero `plato de postre`.

#### Código inicial
```cpp
#include <iostream>
#include <queue>
#include <stack>
#include <string>

int main()
{
    std::queue<std::string> platos;
    for (std::string p : {"plato hondo", "plato playo", "plato de postre"}) {
        platos.push(p);
    }
    while (!platos.empty()) {
        std::cout << "Oto saca: " << platos.front() << "\n";
        platos.pop();
    }
    return 0;
}
```

#### Salida esperada
```
Oto saca: plato de postre
Oto saca: plato playo
Oto saca: plato hondo
```

#### Solución
```cpp
#include <iostream>
#include <queue>
#include <stack>
#include <string>

int main()
{
    std::stack<std::string> platos;
    for (std::string p : {"plato hondo", "plato playo", "plato de postre"}) {
        platos.push(p);
    }
    while (!platos.empty()) {
        std::cout << "Oto saca: " << platos.top() << "\n";
        platos.pop();
    }
    return 0;
}
```

#### Al superarla
El de postre primero, como corresponde. La torre de platos sigue en pie.

#### Imagen
- Una torre alta de platos sobre una mesada, con el de arriba levantándose.
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto con un engranaje bordado, delantal con manchas violetas, cucharón de bronce) saca el plato de arriba.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene la torre, nervioso.

### Micro-misión R04-N03-P2 · Lo más urgente primero

```meta
lugar: El depósito de la Biblioteca
personajes: Bron, Tesla
carta: priority_queue | top() es siempre el MAYOR · con std::greater<int> pasa a ser el menor · se usa para «lo más urgente primero»
recompensa: xp 10, oro 10
```

#### Escena
Los pedidos de reparación llegan con una urgencia del 1 al 10, y hay que atender primero el más urgente. Bron armó la cola de prioridad al revés, con `std::greater`, y está atendiendo los que pueden esperar.

#### Gheco sugiere
`std::priority_queue` es una fila con prioridad: no sale el que llegó primero, sino el **más importante**. Por defecto, saca siempre el **mayor** con `top()`.

Si se le pasa un comparador distinto (como `std::greater`), se da vuelta y saca el menor.

`#include <functional>` trae los comparadores ya hechos, como `std::greater`.

#### Desafío
Atendé primero lo más urgente.

#### Pasos
1. `std::greater<int>` pone primero al más chico.
2. Dejala sin comparador, así: `std::priority_queue<int> urgencias;`.
3. Tocá **Ejecutar**. Tiene que salir `Orden: 9 7 5 3 1`.

#### Código inicial
```cpp
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main()
{
    std::priority_queue<int, std::vector<int>, std::greater<int>> urgencias;
    for (int u : {3, 9, 1, 7, 5}) {
        urgencias.push(u);
    }
    std::cout << "Orden:";
    while (!urgencias.empty()) {
        std::cout << " " << urgencias.top();
        urgencias.pop();
    }
    std::cout << "\n";
    return 0;
}
```

#### Salida esperada
```
Orden: 9 7 5 3 1
```

#### Solución
```cpp
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main()
{
    std::priority_queue<int> urgencias;
    for (int u : {3, 9, 1, 7, 5}) {
        urgencias.push(u);
    }
    std::cout << "Orden:";
    while (!urgencias.empty()) {
        std::cout << " " << urgencias.top();
        urgencias.pop();
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Nueve, siete, cinco, tres, uno. La caldera de urgencia nueve se arregla a tiempo.

#### Imagen
- Un tablero de pedidos con tarjetas numeradas por urgencia; la 9 en rojo arriba.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) toma la tarjeta 9.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) reordena el tablero.

### Micro-misión R04-N03-P3 · La cadena de cajas

```meta
lugar: El depósito de la Biblioteca
personajes: Lima, Bron
carta: forward_list | cada caja conoce solo la siguiente · insert_after(it, x) mete DESPUÉS de it · before_begin() para el principio
recompensa: xp 15, oro 15
```

#### Escena
En el depósito hay una cadena de cajas donde cada una sabe cuál es la siguiente, y nada más. Lima quiere meter la caja 2 **después** de la 1, y Bron la metió antes que todas.

#### Gheco sugiere
`std::forward_list` es una lista enlazada que solo se recorre hacia adelante. Por eso, para meter un elemento, se dice **después de cuál**: `insert_after(it, x)`.

- `insert_after(f.before_begin(), x)` lo mete al principio (`before_begin()` es un lugar especial antes del primero).
- `insert_after(f.begin(), x)` lo mete después del primero.

#### Desafío
Meté la caja en su lugar.

#### Pasos
1. `before_begin()` mete la caja antes de la primera.
2. Cambialo por `cajas.begin()` (después del 1).
3. Tocá **Ejecutar**. Tiene que salir `Cadena: 1 2 3 4`.

#### Código inicial
```cpp
#include <forward_list>
#include <iostream>

int main()
{
    std::forward_list<int> cajas = {1, 3, 4};
    cajas.insert_after(cajas.before_begin(), 2);
    std::cout << "Cadena:";
    for (int c : cajas) {
        std::cout << " " << c;
    }
    std::cout << "\n";
    return 0;
}
```

#### Salida esperada
```
Cadena: 1 2 3 4
```

#### Solución
```cpp
#include <forward_list>
#include <iostream>

int main()
{
    std::forward_list<int> cajas = {1, 3, 4};
    cajas.insert_after(cajas.begin(), 2);
    std::cout << "Cadena:";
    for (int c : cajas) {
        std::cout << " " << c;
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Uno, dos, tres, cuatro. Lima dice que es como la lista enlazada que en las Forjas se arma a mano; Bron dice que prefiere esta.

#### Imagen
- Una cadena de cajas de madera unidas por eslabones, numeradas del 1 al 4.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) engancha la caja 2.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene la cadena.

### Micro-misión R04-N03-P4 · Paréntesis balanceados

```meta
lugar: El depósito de la Biblioteca
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R04-N03-M1
```

#### Escena
Tesla recibe fórmulas de los aprendices y en la mitad faltan cierres.
—No me digas solo que está mal. Mostrame dónde.

#### Gheco sugiere
Una pila sirve para revisar paréntesis. Guardá pares `{símbolo, posición}`, así sabés dónde está el error:

- cada apertura se apila;
- cada cierre tiene que coincidir con el tope. Si no coincide (o la pila está vacía), el error está en esa posición;
- si al terminar queda algo, el error es la posición del último abierto.

Para marcarlo con `^`, adelante van tantos espacios como la posición: `std::string(pos, ' ')`.

#### Desafío
Cada línea de la entrada es una expresión con `()`, `[]` y `{}`. Con una
`std::stack`, decí si está balanceada. Si no, mostrá debajo una `^` en la posición
del primer error: un cierre que no corresponde, o el último abierto que quedó sin
cerrar. (Guardá en la pila el símbolo y su posición.)

**Para superarla:**
- Usa `std::stack` para los símbolos abiertos.
- Detecta cierres de más, cierres cruzados y aperturas sin cerrar.
- Marca la posición del error.

#### Pasos
1. `bool balanceado(const std::string& s, std::size_t& error)` con `std::stack<std::pair<char, std::size_t>> abiertos;`.
2. Si es apertura, `abiertos.push({c, i});`. Si es cierre, calculá el que corresponde (`'('`, `'['` o `'{'`). Si la pila está vacía o el de arriba no es ese, `error = i;` y `false`. Si no, `pop()`.
3. Al final, si quedó algo abierto, `error = abiertos.top().second;` y `false`. Si no, `true`.
4. En `main`, por cada línea: `"ok:    " << linea` o `"error: " << linea << "\n       " << std::string(error, ' ') << "^"`.
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <stack>
#include <string>
#include <utility>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
(a + b) * [c - {d / e}]
(a + b]
{[()()]}(
x) + (y
```

#### Salida esperada
```
ok:    (a + b) * [c - {d / e}]
error: (a + b]
             ^
error: {[()()]}(
               ^
error: x) + (y
        ^
```

#### Solución
```cpp
// Mision 1 - Parentesis balanceados: una pila de simbolos.
#include <iostream>
#include <stack>
#include <string>
#include <utility>

bool balanceado(const std::string& s, std::size_t& error)
{
    std::stack<std::pair<char, std::size_t>> abiertos;
    for (std::size_t i = 0; i < s.size(); i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            abiertos.push({c, i});
        } else if (c == ')' || c == ']' || c == '}') {
            char esperado = (c == ')') ? '(' : (c == ']') ? '[' : '{';
            if (abiertos.empty() || abiertos.top().first != esperado) {
                error = i;
                return false;
            }
            abiertos.pop();
        }
    }
    if (!abiertos.empty()) {
        error = abiertos.top().second;
        return false;
    }
    return true;
}

int main()
{
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::size_t error = 0;
        if (balanceado(linea, error)) {
            std::cout << "ok:    " << linea << "\n";
        } else {
            std::cout << "error: " << linea << "\n       " << std::string(error, ' ') << "^\n";
        }
    }
    return 0;
}
```

#### Al superarla
Cada fórmula vuelve con su flechita en el lugar del error. Los aprendices las arreglan en un minuto.

#### Imagen
- Una pila de fichas de bronce con paréntesis, corchetes y llaves grabados, al lado de un papel con una fórmula y una flecha roja debajo.
- Tesla marca la flecha; Bron apila las fichas.

### Micro-misión R04-N03-P5 · La fila del banco

```meta
lugar: La ventanilla del banco
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R04-N03-M2
```

#### Escena
El banco de la Ciudadela abrió una ventanilla nueva y Lyn quiere saber cuánto se espera.
—El primero que llega, el primero que atienden. Y avisame cuál fue la fila más larga del día.

#### Gheco sugiere
La fila es una `std::queue<std::string>`:

- cuando alguien llega, `push`;
- al atender, si la fila no está vacía, `front()` para ver quién es y `pop()` para sacarlo.

Después de cada llegada, compará `size()` con la fila más larga hasta ahora. Al final, `front()` y `back()` dicen quién está primero y quién último.

#### Desafío
Simulá la fila de un banco con una `std::queue`. Órdenes: `llega nombre` y
`atender` (atiende al primero, o avisa que no hay nadie). Al final mostrá cuántos se
atendieron, cuál fue la fila más larga, cuántos quedan esperando y, si queda
alguien, quién es el próximo y quién el último.

**Para superarla:**
- Usa `front`, `back`, `push` y `pop`.
- No atiende una fila vacía.

#### Pasos
1. `std::queue<std::string> fila;`, `atendidos = 0` y `std::size_t maxima = 0`.
2. `"llega"`: leé el nombre, `fila.push(nombre);` y actualizá la máxima.
3. `"atender"`: si está vacía, `"La caja espera: no hay nadie"`. Si no, `"Atiende a " << fila.front() << " (quedan " << fila.size() - 1 << ")"`, `fila.pop();` y sumá.
4. Al final, el renglón con los tres números y, si queda alguien, `"Próximo: " << fila.front() << ", último: " << fila.back()`.
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <queue>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
llega Ana
llega Bruno
atender
llega Celi
llega Dami
llega Eli
atender
atender
atender
atender
atender
llega Fede
llega Gabi
```

#### Salida esperada
```
Atiende a Ana (quedan 1)
Atiende a Bruno (quedan 3)
Atiende a Celi (quedan 2)
Atiende a Dami (quedan 1)
Atiende a Eli (quedan 0)
La caja espera: no hay nadie
Atendidos: 5, fila más larga: 4, esperando: 2
Próximo: Fede, último: Gabi
```

#### Solución
```cpp
// Mision 2 - La fila del banco: una queue con clientes que llegan y cajas que atienden.
#include <iostream>
#include <queue>
#include <string>

int main()
{
    std::queue<std::string> fila;
    std::string orden;
    int atendidos = 0;
    std::size_t maxima = 0;
    while (std::cin >> orden) {
        if (orden == "llega") {
            std::string nombre;
            std::cin >> nombre;
            fila.push(nombre);
            if (fila.size() > maxima) {
                maxima = fila.size();
            }
        } else if (orden == "atender") {
            if (fila.empty()) {
                std::cout << "La caja espera: no hay nadie\n";
            } else {
                std::cout << "Atiende a " << fila.front() << " (quedan " << fila.size() - 1 << ")\n";
                fila.pop();
                atendidos++;
            }
        }
    }
    std::cout << "Atendidos: " << atendidos << ", fila más larga: " << maxima << ", esperando: " << fila.size() << "\n";
    if (!fila.empty()) {
        std::cout << "Próximo: " << fila.front() << ", último: " << fila.back() << "\n";
    }
    return 0;
}
```

#### Al superarla
La fila avanza sin que nadie se cuele. Lyn anota el récord en el cronómetro.

#### Imagen
- Una ventanilla de bronce de banco con una fila de gente esperando y un cartel que dice «Próximo».
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes) cuenta la fila; Bron atiende detrás del vidrio.

### Micro-misión R04-N03-P6 · El historial con límite

```meta
lugar: El depósito de la Biblioteca
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R04-N03-M3
```

#### Escena
Lima arma un tablero de dibujo que recuerda las últimas cuatro cosas que hizo, y se puede deshacer y rehacer.
—Si hago algo nuevo después de deshacer, lo que había para rehacer se pierde. Así es la vida.

#### Gheco sugiere
`std::deque` es una fila que se puede usar por los dos lados: `push_back`/`pop_back` al final y `push_front`/`pop_front` al principio.

Dos deques:

- el **historial**: cada acción va al final; si pasa de 4, se olvida la más vieja con `pop_front`;
- el de **rehacer**: `deshacer` pasa la última acción del historial a este; `rehacer` hace lo contrario.

Una acción nueva borra lo que había para rehacer (`clear()`).

#### Desafío
Un editor guarda las **últimas 4** acciones en un `std::deque` (si hay más, olvida la
más vieja con `pop_front`). Cada palabra de la entrada es una acción, salvo
`deshacer` (pasa la última acción a una pila de "rehacer", otro `deque`) y
`rehacer` (la vuelve). Una acción nueva vacía el "rehacer". Después de cada orden,
mostrá el historial y cuántas acciones hay para rehacer.

**Para superarla:**
- Usa las dos puntas del `deque`.
- Nunca guarda más de 4 acciones.
- Una acción nueva borra lo que había para rehacer.

#### Pasos
1. `const std::size_t LIMITE = 4;`, `std::deque<std::string> historial;` y `std::deque<std::string> rehacer;`.
2. `"deshacer"`: si hay historial, `rehacer.push_front(historial.back());` y `historial.pop_back();`.
3. `"rehacer"`: si hay, `historial.push_back(rehacer.front());` y `rehacer.pop_front();`.
4. Otra acción: `historial.push_back(orden);`, `rehacer.clear();` y, si pasa de `LIMITE`, `historial.pop_front();`.
5. Después de cada orden: `orden << " ->"`, el historial y `" | rehacer:" << rehacer.size()`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <deque>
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
escribir negrita pegar deshacer deshacer rehacer copiar cortar mover deshacer rehacer rehacer
```

#### Salida esperada
```
escribir -> escribir | rehacer:0
negrita -> escribir negrita | rehacer:0
pegar -> escribir negrita pegar | rehacer:0
deshacer -> escribir negrita | rehacer:1
deshacer -> escribir | rehacer:2
rehacer -> escribir negrita | rehacer:1
copiar -> escribir negrita copiar | rehacer:0
cortar -> escribir negrita copiar cortar | rehacer:0
mover -> negrita copiar cortar mover | rehacer:0
deshacer -> negrita copiar cortar | rehacer:1
rehacer -> negrita copiar cortar mover | rehacer:0
rehacer -> negrita copiar cortar mover | rehacer:0
```

#### Solución
```cpp
// Mision 3 - El historial con limite: deque que descarta lo mas viejo.
#include <deque>
#include <iostream>
#include <string>

int main()
{
    const std::size_t LIMITE = 4;
    std::deque<std::string> historial;
    std::deque<std::string> rehacer;
    std::string orden;
    while (std::cin >> orden) {
        if (orden == "deshacer") {
            if (!historial.empty()) {
                rehacer.push_front(historial.back());
                historial.pop_back();
            }
        } else if (orden == "rehacer") {
            if (!rehacer.empty()) {
                historial.push_back(rehacer.front());
                rehacer.pop_front();
            }
        } else {
            historial.push_back(orden);
            rehacer.clear();                     // una accion nueva borra el rehacer
            if (historial.size() > LIMITE) {
                historial.pop_front();           // se olvida lo mas viejo
            }
        }
        std::cout << orden << " ->";
        for (const auto& h : historial) {
            std::cout << " " << h;
        }
        std::cout << " | rehacer:" << rehacer.size() << "\n";
    }
    return 0;
}
```

#### Al superarla
El tablero deshace y rehace sin perder nada que no tenga que perder. Lima dibuja un engranaje y lo deshace solo para ver.

#### Imagen
- Un tablero de dibujo de bronce con cuatro casilleros de historial iluminados y dos flechas, una para atrás y otra para adelante.
- Lima toca la flecha de deshacer; Bron mira cómo desaparece un trazo.

### Encargo R04-N03-E1 · La guardia del hospital

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

En la guardia se atiende primero al de **mayor urgencia** (1 a 5) y, con la misma
urgencia, al que **llegó antes**. Escribí un comparador (`struct` con `operator()`)
para una `std::priority_queue<Paciente, std::vector<Paciente>, Comparador>`.
Órdenes: `ingresa nombre urgencia` y `medico` (atiende al siguiente). Al final,
cuántos quedan esperando.

#### Criterio de aprobación

- El comparador desempata por orden de llegada.
- No atiende con la sala vacía.

#### Entrada de ejemplo

```
ingresa Ana 2
ingresa Bruno 5
ingresa Celi 2
medico
ingresa Dami 4
medico
medico
ingresa Eli 5
medico
medico
medico
```

#### Salida esperada

```
Pasa Bruno (urgencia 5)
Pasa Dami (urgencia 4)
Pasa Ana (urgencia 2)
Pasa Eli (urgencia 5)
Pasa Celi (urgencia 2)
Sala vacía
Esperando: 0
```

#### Solución de referencia

```cpp
// Encargo del Gremio - La guardia del hospital: triage con priority_queue.
#include <iostream>
#include <queue>
#include <string>
#include <vector>

struct Paciente {
    std::string nombre;
    int urgencia = 0;     // 1 (leve) a 5 (critico)
    int llegada = 0;      // orden de llegada
};

// Primero la mayor urgencia; con la misma urgencia, el que llego antes.
struct MenosUrgente {
    bool operator()(const Paciente& a, const Paciente& b) const
    {
        if (a.urgencia != b.urgencia) {
            return a.urgencia < b.urgencia;
        }
        return a.llegada > b.llegada;
    }
};

int main()
{
    std::priority_queue<Paciente, std::vector<Paciente>, MenosUrgente> guardia;
    std::string orden;
    int llegada = 0;
    while (std::cin >> orden) {
        if (orden == "ingresa") {
            Paciente p;
            std::cin >> p.nombre >> p.urgencia;
            p.llegada = ++llegada;
            guardia.push(p);
        } else if (orden == "medico") {
            if (guardia.empty()) {
                std::cout << "Sala vacía\n";
            } else {
                const Paciente& p = guardia.top();
                std::cout << "Pasa " << p.nombre << " (urgencia " << p.urgencia << ")\n";
                guardia.pop();
            }
        }
    }
    std::cout << "Esperando: " << guardia.size() << "\n";
    return 0;
}
```

#### Pruebas

##### Médico sin pacientes
```entrada
medico
```
```salida
Sala vacía
Esperando: 0
```

##### Misma urgencia en orden de llegada
```entrada
ingresa A 3
ingresa B 3
ingresa C 3
medico
medico
```
```salida
Pasa A (urgencia 3)
Pasa B (urgencia 3)
Esperando: 1
```

##### Quedan esperando
```entrada
ingresa X 1
ingresa Y 5
```
```salida
Esperando: 2
```

### Prueba del sello

#### ¿Qué diferencia hay entre una pila y una cola?

En la pila sale primero el último que entró (LIFO); en la cola, el primero que entró (FIFO).

#### ¿Qué devuelve `pop()` en `stack`, `queue` o `priority_queue`?

Nada. Para leer el elemento hay que usar `top()` o `front()` antes.

#### ¿Cuál sale primero de una `priority_queue<int>`? ¿Y con `std::greater<int>`?

El mayor; con `std::greater`, el menor.

#### ¿Cuándo conviene un `deque` en vez de un `vector`?

Cuando hay que agregar o sacar elementos por el principio además del final.

#### ¿Por qué casi siempre conviene `vector` antes que `list`?

Porque sus datos están juntos en memoria y el procesador los recorre mucho más rápido; `list` solo gana en casos puntuales.

### Soluciones (docente)

Material original: `11-STL/03-Contenedores-Secuencia` (sin las mediciones de tiempo, que dan distinto en cada compu) y `11-STL/05-Adaptadores`.

## R04-N04 · Mapas y conjuntos a fondo

```meta
tipo: tema
padre: R04-N03
precio: 10
criatura: orco
temas: col.mapas, col.conjuntos
```

### Crónica

El índice de la Gran Biblioteca no es un simple fichero: hay palabras que aparecen en varios libros, búsquedas por rango («todo lo que esté entre la L y la P») y estantes ordenados con reglas raras.

Lyn busca «todo lo de la L a la P» y, entre los resultados, aparece Lima. Lyn se la quiere llevar de regalo; Lima no se deja.

—Los mapas y conjuntos que ya conocés saben mucho más —dice {mentor}—: guardar repetidos, buscar rangos enteros y ordenar como vos les digas.

### Objetivos

Usar `std::multimap` y `std::multiset` (claves repetidas), consultar rangos con
`lower_bound`, `upper_bound` y `equal_range`, aprovechar lo que devuelve `insert`,
y ordenar mapas y conjuntos con comparadores propios.

### Antes de empezar

- `std::map`, `std::set` y `std::unordered_map` (rama 3).
- Iteradores (Iteradores).

### Explicación

#### Lo que devuelve `insert`
```cpp
auto [it, nuevo] = precios.insert({"engranaje", 350});
```
`insert` devuelve un par: un iterador al elemento y un `bool` que dice si **era
nuevo**. Si la clave ya estaba, `insert` **no** la cambia. Para "insertar o
reemplazar", `insert_or_assign`. Para crear el valor solo si falta, `try_emplace`.

#### Claves repetidas: `multimap` y `multiset`
Un `std::map` tiene una sola entrada por clave. Si necesitás varias (varios enemigos
en la misma casilla, varias actividades el mismo día), se usa `std::multimap`:
```cpp
std::multimap<int, std::string> por_casilla;
por_casilla.insert({3, "slime"});
por_casilla.insert({3, "goblin"});
por_casilla.count(3);                          // 2
auto [desde, hasta] = por_casilla.equal_range(3);   // todas las de la clave 3
```
`multimap` no tiene `[]` (¿a cuál de las repetidas se referiría?). `std::multiset`
es un `set` que guarda repetidos: `erase(valor)` borra **todos** los iguales;
`erase(s.find(valor))`, uno solo.

#### Búsquedas por rango
Como `map` y `set` están **ordenados**, saben buscar rangos:
| Función | Devuelve |
|---|---|
| `m.lower_bound(k)` | el primero con clave **≥ k** |
| `m.upper_bound(k)` | el primero con clave **> k** |
| `m.equal_range(k)` | el par `[lower_bound, upper_bound)`: todos los de clave `k` |

"Todo entre `a` y `b`" es `for (auto it = m.lower_bound(a); it != m.upper_bound(b); ++it)`.
Y "el último tramo que empieza antes de `x`" es `std::prev(m.upper_bound(x))`: el
clásico para tablas de tarifas por tramos.

#### Comparadores propios
El tercer parámetro de `map`/`set` es **cómo ordenar**. Por defecto es `<`; con
`std::greater<T>` queda de mayor a menor, y con un `struct` con `operator()` podés
definir cualquier orden:
```cpp
struct PorLargo {
    bool operator()(const std::string& a, const std::string& b) const {
        return a.size() != b.size() ? a.size() < b.size() : a < b;
    }
};
std::set<std::string, PorLargo> armas;
```
Ojo: el `set` considera **iguales** a dos elementos si ninguno es "menor" que el
otro según el comparador. Si `PorLargo` solo comparara el largo, "arco" y "maza"
serían "iguales" y se guardaría solo uno.

#### Cuánto cuesta
| Contenedor | Buscar, insertar, borrar |
|---|---|
| `map`, `set`, `multimap`, `multiset` | O(log n): unos 20 pasos para un millón |
| `unordered_map`, `unordered_set` | O(1) en promedio: casi directo |
| buscar en un `vector` sin ordenar | O(n): recorre todo |

Los `unordered` no tienen `lower_bound` ni orden: si necesitás rangos, `map`.

> **Si venís de C.** Todo esto (un árbol balanceado con búsquedas por rango) en C
> eran cientos de líneas. Acá es una declaración.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Contenedores asociativos a fondo: multimap, multiset, rangos y comparadores.
 */
#include <iostream>
#include <map>
#include <set>
#include <string>

struct PorLargo {                     // un comparador: ordena textos por largo y despues alfabetico
    bool operator()(const std::string& a, const std::string& b) const
    {
        return a.size() != b.size() ? a.size() < b.size() : a < b;
    }
};

int main()
{
    // insert devuelve {iterador, bool}: el bool dice si era nuevo
    std::map<std::string, int> precios;
    auto [it1, nuevo1] = precios.insert({"engranaje", 350});
    auto [it2, nuevo2] = precios.insert({"engranaje", 999});      // ya estaba: NO lo cambia
    std::cout << std::boolalpha << "¿nuevo? " << nuevo1 << ", " << nuevo2 << "; precio: " << it2->second << "\n";
    precios.insert_or_assign("engranaje", 400);                    // este si reemplaza
    std::cout << "tras insert_or_assign: " << precios["engranaje"] << "\n";

    // multimap: una clave puede repetirse (varios enemigos por casilla)
    std::multimap<int, std::string> por_casilla = {{3, "slime"}, {7, "orco"}, {3, "goblin"}, {3, "rata"}};
    std::cout << "en la casilla 3 hay " << por_casilla.count(3) << ":";
    auto [desde, hasta] = por_casilla.equal_range(3);              // el rango de esa clave
    for (auto it = desde; it != hasta; ++it) {
        std::cout << " " << it->second;
    }
    std::cout << "\n";

    // Rangos en un map ordenado: lower_bound y upper_bound
    std::map<int, std::string> eventos = {{800, "abrir"}, {1230, "almuerzo"}, {1500, "entrega"}, {1900, "cierre"}};
    std::cout << "entre las 12:00 y las 16:00:";
    for (auto it = eventos.lower_bound(1200); it != eventos.upper_bound(1600); ++it) {
        std::cout << " " << it->first << "=" << it->second;
    }
    std::cout << "\n";
    auto prox = eventos.lower_bound(1000);                          // el primero >= 1000
    std::cout << "después de las 10:00 viene: " << prox->second << "\n";

    // multiset: ordenado, CON repetidos
    std::multiset<int> tiradas = {4, 6, 2, 6, 6, 1};
    std::cout << "tiradas ordenadas:";
    for (int t : tiradas) {
        std::cout << " " << t;
    }
    std::cout << " (seises: " << tiradas.count(6) << ")\n";
    tiradas.erase(tiradas.find(6));                                 // borra UNO solo
    std::cout << "tras borrar un 6 quedan " << tiradas.count(6) << " seises\n";

    // Un set con comparador propio
    std::set<std::string, PorLargo> armas = {"hacha", "arco", "espada", "maza", "ballesta"};
    std::cout << "armas por largo:";
    for (const auto& a : armas) {
        std::cout << " " << a;
    }
    std::cout << "\n";
    return 0;
}
```

### Salida esperada

```
¿nuevo? true, false; precio: 350
tras insert_or_assign: 400
en la casilla 3 hay 3: slime goblin rata
entre las 12:00 y las 16:00: 1230=almuerzo 1500=entrega
después de las 10:00 viene: almuerzo
tiradas ordenadas: 1 2 4 6 6 6 (seises: 3)
tras borrar un 6 quedan 2 seises
armas por largo: arco maza hacha espada ballesta
```

### ¿Para qué sirve?

Las búsquedas por rango están en cualquier agenda (los turnos entre dos fechas), en las tarifas por tramos (envíos, impuestos, escalas de sueldo), en los rankings y en los índices de un buscador (en qué documentos aparece cada palabra). Los `multimap` modelan relaciones "uno a muchos": un cliente con muchos pedidos, un día con muchas actividades, una casilla con muchos enemigos.

### Errores habituales

**Ogro: creer que `insert` reemplaza.** Si la clave ya estaba, `insert` no hace nada.
Mirá el `bool` que devuelve, o usá `insert_or_assign`.

**Esqueleto: `[]` en un `multimap`.** No existe, así que usá `insert` y `equal_range`.

**Ogro: `multiset::erase(valor)` borra todos.** Para borrar uno solo, `s.erase(s.find(valor))` (si `find` no devuelve `end()`).

**Orco: `std::prev(m.upper_bound(x))` cuando no hay tramo.** Si `x` es menor que la
primera clave, `upper_bound` devuelve `begin()` y `prev` de eso es inválido.
Validá el rango antes.

**Ogro: un comparador que "iguala" de más.** Un `set` con un comparador que solo
mira una parte descarta elementos distintos como si fueran iguales. Desempatá con
otro criterio.

### Micro-misión R04-N04-P1 · Un tema, muchos libros

```meta
lugar: El índice de la Gran Biblioteca
personajes: Bron, Lima
carta: multimap | guarda la misma clave varias veces · equal_range(clave) da el rango de TODAS las que tienen esa clave
recompensa: xp 10, oro 10
```

#### Escena
En el índice, el tema «mapas» aparece en varios libros. Bron lo busca con `find` y le da uno solo: el primero.

#### Gheco sugiere
Un `std::multimap` es un mapa donde la **misma clave puede repetirse**: un tema con varios libros.

Para traer todos los de una clave, `equal_range` devuelve dos iteradores, desde dónde hasta dónde:

```cpp
auto [desde, hasta] = indice.equal_range("vapor");
for (auto it = desde; it != hasta; ++it) {
    std::cout << it->second << "\n";
}
```

`it->first` es la clave y `it->second` el valor.

#### Desafío
Mostrá todos los libros del tema.

#### Pasos
1. `find` devuelve solo el primer libro del tema.
2. Cambialo por `auto [desde, hasta] = indice.equal_range("mapas");`.
3. Recorré `for (auto it = desde; it != hasta; ++it)` y mostrá `"mapas: " << it->second`.
4. Tocá **Ejecutar**. Tienen que salir los tres libros.

#### Código inicial
```cpp
#include <iostream>
#include <map>
#include <string>

int main()
{
    std::multimap<std::string, std::string> indice = {
        {"mapas", "Atlas de las torres"}, {"vapor", "Calderas"}, {"mapas", "Caminos del canal"}, {"mapas", "La plaza"}};
    auto it = indice.find("mapas");
    std::cout << "mapas: " << it->second << "\n";
    return 0;
}
```

#### Salida esperada
```
mapas: Atlas de las torres
mapas: Caminos del canal
mapas: La plaza
```

#### Solución
```cpp
#include <iostream>
#include <map>
#include <string>

int main()
{
    std::multimap<std::string, std::string> indice = {
        {"mapas", "Atlas de las torres"}, {"vapor", "Calderas"}, {"mapas", "Caminos del canal"}, {"mapas", "La plaza"}};
    auto [desde, hasta] = indice.equal_range("mapas");
    for (auto it = desde; it != hasta; ++it) {
        std::cout << "mapas: " << it->second << "\n";
    }
    return 0;
}
```

#### Al superarla
Tres libros de mapas, en el orden en que llegaron al índice. Lima los apila para Lyn, que siempre se pierde.

#### Imagen
- Un fichero del índice con tres tarjetas bajo la palabra «mapas».
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) apila tres libros.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) revisa las tarjetas.

### Micro-misión R04-N04-P2 · De la L a la P

```meta
lugar: El índice de la Gran Biblioteca
personajes: Lyn, Lima
carta: Rangos | lower_bound(x): el primero >= x · upper_bound(x): el primero > x · las palabras que empiezan con P son mayores que "P"
recompensa: xp 15, oro 15
```

#### Escena
Lyn busca «todo lo de la L a la P» y, entre los resultados, aparece Lima. Lyn se la quiere llevar de regalo; Lima no se deja. Pero el rango de Bron se olvida de «Poleas»: corta en `upper_bound("P")`, y «Poleas» es mayor que «P».

#### Gheco sugiere
En un contenedor ordenado (`set`, `map`), `lower_bound(x)` devuelve un iterador al primer elemento que **no es menor** que `x`. Sirve para cortar rangos.

Para «todo lo que empieza con L hasta P»: desde `lower_bound("L")` hasta `lower_bound("Q")`. Todas las palabras que empiezan con P son menores que «Q», así que quedan adentro.

`nombres.upper_bound("P")` da el primer elemento que va **después** de `"P"`: así el pedazo llega hasta la P inclusive.

#### Desafío
Incluí las palabras que empiezan con P.

#### Pasos
1. `upper_bound("P")` corta antes de las palabras que empiezan con P.
2. Cambialo por `nombres.lower_bound("Q")`.
3. Tocá **Ejecutar**. Tiene que salir `Poleas`.

#### Código inicial
```cpp
#include <iostream>
#include <set>
#include <string>

int main()
{
    std::set<std::string> nombres = {"Bron", "Lima", "Lyn", "Oto", "Poleas", "Quimera", "Tesla"};
    auto desde = nombres.lower_bound("L");
    auto hasta = nombres.upper_bound("P");
    std::cout << "De la L a la P:";
    for (auto it = desde; it != hasta; ++it) {
        std::cout << " " << *it;
    }
    std::cout << "\n";
    return 0;
}
```

#### Salida esperada
```
De la L a la P: Lima Lyn Oto Poleas
```

#### Solución
```cpp
#include <iostream>
#include <set>
#include <string>

int main()
{
    std::set<std::string> nombres = {"Bron", "Lima", "Lyn", "Oto", "Poleas", "Quimera", "Tesla"};
    auto desde = nombres.lower_bound("L");
    auto hasta = nombres.lower_bound("Q");
    std::cout << "De la L a la P:";
    for (auto it = desde; it != hasta; ++it) {
        std::cout << " " << *it;
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Lima, Lyn, Oto y Poleas. Lyn se lleva el libro de las poleas, que es lo único que se deja llevar.

#### Imagen
- Un fichero con separadores de letras, de la L a la P resaltados.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) tira de un libro.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) se cruza de brazos.

### Micro-misión R04-N04-P3 · ¿Ya estaba?

```meta
lugar: El índice de la Gran Biblioteca
personajes: Bron, Tesla
carta: insert devuelve un par | auto [it, nuevo] = s.insert(x); · nuevo es false si ya estaba · sirve para avisar repetidos sin buscar antes
recompensa: xp 10, oro 10
```

#### Escena
Tesla registra visitantes en la Biblioteca y quiere avisar cuando alguien ya había venido. Bron busca antes de insertar, pero la condición está al revés y avisa con los nuevos.

#### Gheco sugiere
`insert` de un `set` devuelve un **par**: un iterador al elemento y un `bool` que dice si lo agregó (`true`, era nuevo) o si ya estaba (`false`).

```cpp
auto [it, nuevo] = vistos.insert(x);
if (!nuevo) { ... }
```

Así sabés si estaba sin buscar antes.

#### Desafío
Avisá con los repetidos usando lo que devuelve `insert`.

#### Pasos
1. Después de insertar, `contains` siempre da verdadero.
2. Usá lo que devuelve `insert`: `auto [it, nuevo] = visitas.insert(nombre);`.
3. Mostrá `*it << ": " << (nuevo ? "primera vez" : "ya habia venido")`.
4. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <set>
#include <string>

int main()
{
    std::set<std::string> visitas;
    std::string nombre;
    while (std::cin >> nombre) {
        visitas.insert(nombre);
        std::cout << nombre << ": " << (visitas.contains(nombre) ? "ya habia venido" : "primera vez") << "\n";
    }
    return 0;
}
```

#### Entrada
```
Lyn Bron Lyn Oto Bron
```

#### Salida esperada
```
Lyn: primera vez
Bron: primera vez
Lyn: ya habia venido
Oto: primera vez
Bron: ya habia venido
```

#### Solución
```cpp
#include <iostream>
#include <set>
#include <string>

int main()
{
    std::set<std::string> visitas;
    std::string nombre;
    while (std::cin >> nombre) {
        auto [it, nuevo] = visitas.insert(nombre);
        std::cout << *it << ": " << (nuevo ? "primera vez" : "ya habia venido") << "\n";
    }
    return 0;
}
```

#### Al superarla
Lyn y Bron vinieron dos veces. Oto, una sola: dice que los libros no se comen.

#### Imagen
- Un libro de visitas con nombres repetidos marcados con una estrella.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) firma el libro.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) pone una estrella.

### Micro-misión R04-N04-P4 · La agenda del taller

```meta
lugar: El índice de la Gran Biblioteca
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R04-N04-M1
```

#### Escena
Tesla organiza la semana del taller y varios días tienen más de una actividad.
—Un día, muchas cosas. Y que pueda preguntar por un día o por un rango.

#### Gheco sugiere
Un `std::multimap<int, std::string>`: día → actividad, y un mismo día puede tener varias.

- Las de un día: `equal_range(dia)`.
- Las de un rango de días: desde `lower_bound(desde)` hasta `upper_bound(hasta)` (`upper_bound` da el primero **mayor**, así el día `hasta` queda incluido).

#### Desafío
Guardá una agenda en un `std::multimap<int, std::string>` (día → actividad).
Órdenes: `agendar dia actividad`, `dia N` (todas las actividades de ese día, o
"libre") y `semana desde hasta` (todo lo del rango, con su día). Al final, el total
de actividades.

**Para superarla:**
- Usa `equal_range` para un día y `lower_bound`/`upper_bound` para el rango.
- Permite varias actividades el mismo día.

#### Pasos
1. `std::multimap<int, std::string> agenda;` y leé órdenes.
2. `agendar`: leé día y actividad y `agenda.insert({dia, actividad});`.
3. `dia N`: `auto [ini, fin] = agenda.equal_range(dia);`, `"Día " << dia << ":"` y, si `ini == fin`, `" libre"`; si no, cada actividad.
4. `semana desde hasta`: `"Del " << desde << " al " << hasta << ":"` y `for (auto it = agenda.lower_bound(desde); it != agenda.upper_bound(hasta); ++it)` → `" " << it->first << "-" << it->second`.
5. Al final: `"Total de actividades: " << agenda.size()`. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <map>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
agendar 3 caldera
agendar 5 planos
agendar 3 aceite
agendar 12 inventario
dia 3
dia 4
semana 1 7
agendar 7 reunion
semana 5 12
```

#### Salida esperada
```
Día 3: caldera aceite
Día 4: libre
Del 1 al 7: 3-caldera 3-aceite 5-planos
Del 5 al 12: 5-planos 7-reunion 12-inventario
Total de actividades: 5
```

#### Solución
```cpp
// Mision 1 - La agenda de turnos: multimap de dia -> actividad y consultas por rango.
#include <iostream>
#include <map>
#include <string>

int main()
{
    std::multimap<int, std::string> agenda;
    std::string orden;
    while (std::cin >> orden) {
        if (orden == "agendar") {
            int dia = 0;
            std::string actividad;
            std::cin >> dia >> actividad;
            agenda.insert({dia, actividad});
        } else if (orden == "dia") {
            int dia = 0;
            std::cin >> dia;
            auto [ini, fin] = agenda.equal_range(dia);
            std::cout << "Día " << dia << ":";
            if (ini == fin) {
                std::cout << " libre";
            }
            for (auto it = ini; it != fin; ++it) {
                std::cout << " " << it->second;
            }
            std::cout << "\n";
        } else if (orden == "semana") {
            int desde = 0, hasta = 0;
            std::cin >> desde >> hasta;
            std::cout << "Del " << desde << " al " << hasta << ":";
            for (auto it = agenda.lower_bound(desde); it != agenda.upper_bound(hasta); ++it) {
                std::cout << " " << it->first << "-" << it->second;
            }
            std::cout << "\n";
        }
    }
    std::cout << "Total de actividades: " << agenda.size() << "\n";
    return 0;
}
```

#### Al superarla
La agenda le dice a Tesla qué hay cada día y cuándo está libre. Se toma el miércoles.

#### Imagen
- Un calendario de bronce con siete casilleros, algunos con varias tarjetas apiladas y uno vacío.
- Tesla pone una tarjeta en un casillero; Bron lee las del lunes.

### Micro-misión R04-N04-P5 · El ranking vivo

```meta
lugar: La sala de juegos de la Biblioteca
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R04-N04-M2
```

#### Escena
Lyn juega contra todos en la sala de juegos y quiere ver el ranking en vivo.
—Los tres mejores arriba. Y la peor partida también, para reírme.

#### Gheco sugiere
Un `std::multiset` es un conjunto que **acepta repetidos** y los mantiene ordenados. Con `std::greater<Marca>` como segundo dato, ordena de mayor a menor.

Para eso, `Marca` necesita un `operator>`: compara los puntos y, si empatan, el nombre.

Los tres primeros salen desde `begin()`; la peor marca, desde `rbegin()`.

#### Desafío
Cada línea es una partida: `nombre puntos`. Guardalas en un `std::multiset<Marca,
std::greater<Marca>>` (con un `operator>` que ordene por puntos y, si empatan, por
nombre). Mostrá el top 3, cuántas partidas hay y la peor (con `rbegin`).

**Para superarla:**
- El conjunto se mantiene ordenado solo: no hay `sort`.
- Acepta partidas repetidas (es `multiset`).

#### Pasos
1. `struct Marca { int puntos = 0; std::string nombre; }` con `operator>` → `puntos != o.puntos ? puntos > o.puntos : nombre < o.nombre`.
2. `std::multiset<Marca, std::greater<Marca>> ranking;` y leé `nombre puntos`, insertando.
3. `"Top 3:"` y los primeros tres con `"  " << pos << ". " << nombre << " " << puntos`.
4. `"Partidas registradas: "` y `"Peor partida: "` con `ranking.rbegin()`.
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <functional>
#include <iostream>
#include <set>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
Lima 340
Bron 120
Lyn 340
Oto 95
Lima 210
Tesla 500
```

#### Salida esperada
```
Top 3:
  1. Tesla 500
  2. Lima 340
  3. Lyn 340
Partidas registradas: 6
Peor partida: Oto 95
```

#### Solución
```cpp
// Mision 2 - El ranking vivo: multiset ordenado de mayor a menor con std::greater.
#include <functional>
#include <iostream>
#include <set>
#include <string>

struct Marca {
    int puntos = 0;
    std::string nombre;
    bool operator>(const Marca& o) const { return puntos != o.puntos ? puntos > o.puntos : nombre < o.nombre; }
};

int main()
{
    std::multiset<Marca, std::greater<Marca>> ranking;
    Marca m;
    while (std::cin >> m.nombre >> m.puntos) {
        ranking.insert(m);
    }
    std::cout << "Top 3:\n";
    int pos = 1;
    for (auto it = ranking.begin(); it != ranking.end() && pos <= 3; ++it, ++pos) {
        std::cout << "  " << pos << ". " << it->nombre << " " << it->puntos << "\n";
    }
    std::cout << "Partidas registradas: " << ranking.size() << "\n";
    std::cout << "Peor partida: " << ranking.rbegin()->nombre << " " << ranking.rbegin()->puntos << "\n";
    return 0;
}
```

#### Al superarla
Lyn está primera y la peor partida es de Bron. Ella se ríe; él pide la revancha.

#### Imagen
- Un tablero de ranking iluminado en una sala de juegos, con tres nombres arriba en dorado.
- Lyn señala su nombre en el primer lugar; Bron se tapa la cara.

### Micro-misión R04-N04-P6 · El índice de la biblioteca

```meta
lugar: El índice de la Gran Biblioteca
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R04-N04-M3
```

#### Escena
El bibliotecario quiere un índice al final de un libro, con las palabras que se repiten y en qué renglones están.
—Un renglón una sola vez —dice Lima—, aunque la palabra aparezca dos veces en el mismo.

#### Gheco sugiere
Un mapa puede tener un contenedor como valor: `std::map<std::string, std::set<int>>` guarda, para cada palabra, el conjunto de líneas donde aparece.

`indice[palabra].insert(linea)`: si la palabra no estaba, se crea con un set vacío. El set no repite el número de línea aunque la palabra aparezca dos veces en la misma.

Al mostrar, quedate con las que tienen `size() >= 2`.

#### Desafío
Leé líneas de texto y armá un índice: `std::map<std::string, std::set<int>>`, de
cada palabra al conjunto de líneas donde aparece (sin repetir una línea). Mostrá
solo las palabras que aparecen en **dos o más** líneas, con sus números.

**Para superarla:**
- Usa un `set` como valor del `map` para no repetir líneas.
- Filtra las que aparecen en una sola línea.

#### Pasos
1. `std::map<std::string, std::set<int>> indice;`.
2. Por cada línea (numerada): `std::istringstream palabras(linea);` y cada palabra → `indice[p].insert(numero);`.
3. Recorré `for (const auto& [palabra, lineas] : indice)`: si `lineas.size() < 2`, `continue;`. Si no, `palabra << ":"` y cada número.
4. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <map>
#include <set>
#include <sstream>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
el reloj de la torre
la torre del faro
el faro y el reloj
nada que ver
```

#### Salida esperada
```
el: 1 3
faro: 2 3
la: 1 2
reloj: 1 3
torre: 1 2
```

#### Solución
```cpp
// Mision 3 - El diccionario inverso: de cada palabra, en que lineas aparece.
#include <iostream>
#include <map>
#include <set>
#include <sstream>
#include <string>

int main()
{
    std::map<std::string, std::set<int>> indice;
    std::string linea;
    int numero = 0;
    while (std::getline(std::cin, linea)) {
        numero++;
        std::istringstream palabras(linea);
        std::string p;
        while (palabras >> p) {
            indice[p].insert(numero);        // el set no repite la misma linea
        }
    }
    for (const auto& [palabra, lineas] : indice) {
        if (lineas.size() < 2) {
            continue;
        }
        std::cout << palabra << ":";
        for (int n : lineas) {
            std::cout << " " << n;
        }
        std::cout << "\n";
    }
    return 0;
}
```

#### Al superarla
El índice queda prolijo, al final del libro. Lima lo usa para encontrar la palabra «engranaje» en un segundo.

#### Imagen
- Las últimas páginas de un libro grande con un índice de palabras y números de renglón.
- Lima recorre el índice con la lupa; Bron sostiene el libro abierto.

### Encargo R04-N04-E1 · Las tarifas del correo

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

El correo cobra por tramos de peso: desde 0 kg, $1500; desde 1 kg, $2300; desde 5
kg, $4100; desde 10 kg, $6800; desde 25 kg, $12500. No se envía nada de 0 kg o
menos, ni de más de 50 kg. Guardá la tarifa en un `const std::map<double, int>` y
encontrá el tramo de cada peso de la entrada con `std::prev(TARIFA.upper_bound(peso))`.

#### Criterio de aprobación

- Usa `upper_bound` y `std::prev`.
- Rechaza los pesos fuera de rango antes de buscar.
- Muestra el tramo usado.

#### Entrada de ejemplo

```
0.5
1
4.5
5
12
25
60
-2
```

#### Salida esperada

```
0.5 kg: $1500 (tramo desde 0.0 kg)
1.0 kg: $2300 (tramo desde 1.0 kg)
4.5 kg: $2300 (tramo desde 1.0 kg)
5.0 kg: $4100 (tramo desde 5.0 kg)
12.0 kg: $6800 (tramo desde 10.0 kg)
25.0 kg: $12500 (tramo desde 25.0 kg)
60.0 kg: no se envía
-2.0 kg: no se envía
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Las tarifas por tramos: buscar en un map con upper_bound.
#include <iomanip>
#include <iostream>
#include <iterator>
#include <map>

int main()
{
    // desde este peso (kg) en adelante, cuesta tanto el envio
    const std::map<double, int> TARIFA = {{0, 1500}, {1, 2300}, {5, 4100}, {10, 6800}, {25, 12500}};
    double peso = 0;
    std::cout << std::fixed << std::setprecision(1);
    while (std::cin >> peso) {
        if (peso <= 0 || peso > 50) {
            std::cout << peso << " kg: no se envía\n";
            continue;
        }
        auto it = std::prev(TARIFA.upper_bound(peso));   // el ultimo tramo que empieza <= peso
        std::cout << peso << " kg: $" << it->second << " (tramo desde " << it->first << " kg)\n";
    }
    return 0;
}
```

#### Pruebas

##### Bordes
```entrada
0
50
50.01
10
24.99
```
```salida
0.0 kg: no se envía
50.0 kg: $12500 (tramo desde 25.0 kg)
50.0 kg: no se envía
10.0 kg: $6800 (tramo desde 10.0 kg)
25.0 kg: $6800 (tramo desde 10.0 kg)
```

##### Peso mínimo
```entrada
0.01
```
```salida
0.0 kg: $1500 (tramo desde 0.0 kg)
```

### Prueba del sello

#### ¿Qué devuelve `insert` en un `map`? ¿Reemplaza el valor si la clave existía?

Un par (iterador, `bool` "era nuevo"). No reemplaza: para eso está `insert_or_assign`.

#### ¿Qué diferencia hay entre `map` y `multimap`?

`multimap` permite varias entradas con la misma clave (y no tiene `[]`).

#### ¿Qué devuelven `lower_bound(k)` y `upper_bound(k)`?

El primero con clave ≥ k y el primero con clave > k.

#### ¿Cómo recorrés todas las entradas de una clave en un `multimap`?

Con `equal_range(k)`, que devuelve el rango de esa clave.

#### ¿Por qué `unordered_map` no tiene `lower_bound`?

Porque no mantiene orden: no hay "el primero mayor o igual".

### Soluciones (docente)

Material original: `11-STL/04-Contenedores-Asociativos`.

## R04-N05 · Los algoritmos de la biblioteca

```meta
tipo: tema
padre: R04-N04
precio: 10
criatura: ogro
temas: alg.ordenamiento, alg.busqueda
```

### Crónica

En el ala de las herramientas hay más de cien instrumentos colgados: para ordenar, buscar, dar vuelta, rotar, mezclar, sumar. Bron está escribiendo, muy concentrado, un bucle para sumar una columna.

Tesla le alcanza una herramienta sin decir nada. Bron la usa: una línea. Mira su bucle de veinte líneas, mira la herramienta, y le pregunta a Lima si puede guardar el bucle «de recuerdo». Lima ya tiene la lima en la mano.

—Ese bucle ya lo escribió alguien mejor que vos y que yo —dice {mentor}—. Antes de escribir un bucle, preguntate si no hay un algoritmo que lo hace. Casi siempre lo hay. Y para borrar lo que sobra, se **corre** primero y se borra después.

### Objetivos

Conocer y usar los algoritmos principales de `<algorithm>` y `<numeric>`:
generar (`iota`, `fill`), acumular (`accumulate`, `partial_sum`), reordenar
(`reverse`, `rotate`, `stable_sort`, `partial_sort`, `nth_element`), buscar en
rangos ordenados (`binary_search`, `lower_bound`), limpiar (`unique`) y operar
con conjuntos (`set_intersection`, `set_union`, `set_difference`).

### Antes de empezar

- Lambdas (rama 3).
- Iteradores (Iteradores).

### Explicación

#### Por qué usar algoritmos
- **Dicen qué hacen**: `std::count_if(...)` se entiende de un vistazo; un bucle hay
  que leerlo entero.
- **Están probados**: no tienen el "uno de más" que se escapa en un bucle a mano.
- **Son rápidos**: están optimizados para cada contenedor.

Todos reciben un **rango** de iteradores (`begin`, `end`) y muchos, una **lambda**.

#### Un mapa de la caja de herramientas
| Para… | Algoritmos |
|---|---|
| llenar | `std::fill`, `std::iota` (valores consecutivos), `std::generate` |
| acumular (`<numeric>`) | `std::accumulate`, `std::partial_sum`, `std::reduce` |
| buscar | `std::find`, `std::find_if`, `std::count`, `std::count_if`, `std::min_element`, `std::max_element`, `std::minmax_element` |
| preguntar | `std::all_of`, `std::any_of`, `std::none_of`, `std::equal`, `std::is_sorted` |
| reordenar | `std::reverse`, `std::rotate`, `std::shuffle` |
| ordenar | `std::sort`, `std::stable_sort`, `std::partial_sort`, `std::nth_element` |
| en rangos **ordenados** | `std::binary_search`, `std::lower_bound`, `std::upper_bound`, `std::merge`, `std::unique`, `std::set_intersection`, `std::set_union`, `std::set_difference` |
| copiar y transformar | `std::copy`, `std::copy_if`, `std::transform` |

#### Ordenar: cuál usar
- `std::sort`: el más rápido; entre elementos "iguales" no garantiza el orden.
- `std::stable_sort`: respeta el orden original entre iguales (por ejemplo, ordenar
  por largo sin mezclar los del mismo largo).
- `std::partial_sort(b, b + k, e)`: ordena **solo los k primeros** (el podio): más
  rápido que ordenar todo.
- `std::nth_element(b, b + n, e)`: deja en la posición `n` el elemento que iría ahí
  si estuviera ordenado (la mediana) sin ordenar el resto.

#### Búsqueda binaria: solo en rangos ordenados
Si el rango está ordenado, buscar no hace falta recorrerlo: se parte por la mitad
cada vez (con un millón de elementos, unos 20 pasos).
```cpp
std::binary_search(v.begin(), v.end(), 4);     // ¿está?
auto it = std::lower_bound(v.begin(), v.end(), 4);   // dónde está, o dónde iría
```
`lower_bound` también sirve para **insertar en orden**: `v.insert(it, x)` deja el
vector ordenado. Si el rango **no** está ordenado, el resultado es basura (y no
avisa).

#### Quitar repetidos
`std::unique` **no borra**: corre los repetidos **consecutivos** al final y devuelve
dónde empieza la "basura". Por eso se ordena primero y se borra después:
```cpp
std::sort(v.begin(), v.end());
v.erase(std::unique(v.begin(), v.end()), v.end());
```

#### Borrar lo que cumple algo: *erase-remove*
`std::remove` y `std::remove_if` tampoco borran: **corren al principio** los que se quedan y devuelven dónde empieza lo que sobra. El algoritmo no puede achicar el contenedor (solo ve iteradores), así que el borrado lo hace el contenedor con `erase`. Esa pareja se llama el *idiom* **erase-remove**:
```cpp
std::vector<int> v = {4, 7, 2, 9, 1};
v.erase(std::remove_if(v.begin(), v.end(), [](int x) { return x < 5; }), v.end());   // queda 7 9
```
Desde C++20 hay una forma corta que hace las dos cosas: `std::erase_if(v, condicion)` (y `std::erase(v, valor)`). Las listas tienen su propio `remove_if`, que sí borra. Es bueno conocer las dos: en código de antes de C++20 (y en los parciales) vas a ver el erase-remove.

#### El tipo de `accumulate`
`std::accumulate(b, e, 0)` suma en `int`; con `0.0`, en `double`. Con un cuarto
parámetro cambia la operación: `std::accumulate(b, e, 1, std::multiplies<int>())`
multiplica.

> **Si venís de C.** C solo traía `qsort` y `bsearch`. En C++ hay más de cien
> algoritmos, con tipos y para cualquier contenedor.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Los algoritmos de <algorithm> y <numeric>: no escribas bucles que ya existen.
 */
#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

void mostrar(const std::string& t, const std::vector<int>& v)
{
    std::cout << t << ":";
    for (int x : v) {
        std::cout << " " << x;
    }
    std::cout << "\n";
}

int main()
{
    std::vector<int> v(10);
    std::iota(v.begin(), v.end(), 1);                               // 1, 2, ..., 10
    mostrar("iota", v);

    std::cout << "suma " << std::accumulate(v.begin(), v.end(), 0)
              << ", producto de los 5 primeros " << std::accumulate(v.begin(), v.begin() + 5, 1, std::multiplies<int>()) << "\n";

    std::vector<int> acumulado(v.size());
    std::partial_sum(v.begin(), v.end(), acumulado.begin());       // sumas parciales
    mostrar("partial_sum", acumulado);

    std::reverse(v.begin(), v.end());
    mostrar("reverse", v);
    std::rotate(v.begin(), v.begin() + 3, v.end());                // el 4.o pasa a ser el primero
    mostrar("rotate 3", v);

    std::vector<int> datos = {7, 3, 9, 3, 1, 9, 9, 4};
    auto [menor, mayor] = std::minmax_element(datos.begin(), datos.end());
    std::cout << "menor " << *menor << ", mayor " << *mayor << "\n";

    std::vector<int> top3(3);
    std::partial_sort_copy(datos.begin(), datos.end(), top3.begin(), top3.end(), std::greater<int>());
    mostrar("los 3 mayores", top3);

    std::sort(datos.begin(), datos.end());
    mostrar("sort", datos);
    std::cout << "¿está el 4? " << (std::binary_search(datos.begin(), datos.end(), 4) ? "sí" : "no")
              << " (búsqueda binaria: el rango tiene que estar ORDENADO)\n";
    auto primer9 = std::lower_bound(datos.begin(), datos.end(), 9);
    std::cout << "el primer 9 está en la posición " << (primer9 - datos.begin()) << "\n";

    datos.erase(std::unique(datos.begin(), datos.end()), datos.end());   // quitar repetidos (ordenado)
    mostrar("sin repetidos", datos);

    std::vector<std::string> nombres = {"Lyn", "Lima", "Oto", "Bron", "Ana"};
    std::stable_sort(nombres.begin(), nombres.end(),
                     [](const std::string& a, const std::string& b) { return a.size() < b.size(); });
    std::cout << "por largo (estable, respeta el orden original entre iguales):";
    for (const auto& n : nombres) {
        std::cout << " " << n;
    }
    std::cout << "\n";

    std::vector<int> a = {1, 3, 5, 7}, b = {3, 4, 5, 6};
    std::vector<int> comun;
    std::set_intersection(a.begin(), a.end(), b.begin(), b.end(), std::back_inserter(comun));
    mostrar("en los dos", comun);
    std::fill(comun.begin(), comun.end(), 0);
    mostrar("fill 0", comun);
    return 0;
}
```

### Salida esperada

```
iota: 1 2 3 4 5 6 7 8 9 10
suma 55, producto de los 5 primeros 120
partial_sum: 1 3 6 10 15 21 28 36 45 55
reverse: 10 9 8 7 6 5 4 3 2 1
rotate 3: 7 6 5 4 3 2 1 10 9 8
menor 1, mayor 9
los 3 mayores: 9 9 9
sort: 1 3 3 4 7 9 9 9
¿está el 4? sí (búsqueda binaria: el rango tiene que estar ORDENADO)
el primer 9 está en la posición 5
sin repetidos: 1 3 4 7 9
por largo (estable, respeta el orden original entre iguales): Lyn Oto Ana Lima Bron
en los dos: 3 5
fill 0: 0 0
```

### ¿Para qué sirve?

Cualquier planilla, reporte o estadística es una combinación de algoritmos: ordenar las ventas, quedarse con los 10 mejores clientes, buscar un código en una lista ordenada, unir dos listas de contactos sin repetir, calcular sumas acumuladas mes a mes. En un juego: ordenar los objetos por distancia para dibujarlos, elegir los enemigos más cercanos, mezclar un mazo.

### Errores habituales

**Ogro: `binary_search` o `lower_bound` sobre un rango desordenado.** Compila, corre
y devuelve cualquier cosa. Ordená primero.

**Ogro: `unique` sin ordenar.** Solo quita repetidos **consecutivos**, así que `{1, 2, 1}` queda igual.

**Ogro: olvidar el `erase` después de `unique` o `remove_if`.** El vector conserva su tamaño, y los elementos del final son restos sin sentido.

**Goblin: `accumulate` con `0` para decimales.** Trunca cada suma parcial, así que usá `0.0`.

**Orco: el destino sin lugar.** `std::copy(a.begin(), a.end(), b.begin())` con `b`
vacío escribe fuera. Usá `std::back_inserter(b)` o dale tamaño antes.

**Orco: `*max_element` de un rango vacío.** Devuelve `end()`, y desreferenciarlo es indefinido.

### Micro-misión R04-N05-P1 · El tipo de accumulate

```meta
lugar: El ala de las herramientas
personajes: Bron, Tesla
carta: accumulate | std::accumulate(v.begin(), v.end(), 0.0) (#include <numeric>) · el TIPO del valor inicial es el tipo de la suma: con 0 suma enteros
recompensa: xp 10, oro 10
```

#### Escena
Bron estaba escribiendo un bucle de veinte líneas para sumar una columna. Tesla le alcanza una herramienta: `accumulate`. Bron la usa y la suma de los pesos le da **entera**: perdió los decimales.

#### Gheco sugiere
`std::accumulate` (de `<numeric>`) suma todos los elementos de un rango, empezando por un valor inicial:

```cpp
std::accumulate(v.begin(), v.end(), 0)
```

Ojo: el valor inicial decide el tipo de la suma. Con `0` suma en `int` y corta los decimales; con `0.0`, en `double`.

#### Desafío
Sumá los pesos con decimales.

#### Pasos
1. Con `0`, `accumulate` suma enteros y pierde los decimales.
2. Cambialo por `0.0`.
3. Tocá **Ejecutar**. Tiene que salir `Peso total: 8 kg`.

#### Código inicial
```cpp
#include <iostream>
#include <numeric>
#include <vector>

int main()
{
    std::vector<double> pesos = {1.5, 2.25, 3.5, 0.75};
    double total = std::accumulate(pesos.begin(), pesos.end(), 0);
    std::cout << "Peso total: " << total << " kg\n";
    return 0;
}
```

#### Salida esperada
```
Peso total: 8 kg
```

#### Solución
```cpp
#include <iostream>
#include <numeric>
#include <vector>

int main()
{
    std::vector<double> pesos = {1.5, 2.25, 3.5, 0.75};
    double total = std::accumulate(pesos.begin(), pesos.end(), 0.0);
    std::cout << "Peso total: " << total << " kg\n";
    return 0;
}
```

#### Al superarla
Ocho kilos justos, no seis. Bron le pregunta a Lima si puede guardar el bucle de recuerdo. Lima ya tiene la lima en la mano.

#### Imagen
- Una pared con más de cien herramientas colgadas, una de ellas iluminada.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) le alcanza la herramienta.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) esconde una hoja con un bucle larguísimo.

### Micro-misión R04-N05-P2 · Correr y después borrar

```meta
lugar: El ala de las herramientas
personajes: Lima, Bron
carta: erase-remove | std::remove_if NO borra: corre adelante los que quedan y devuelve dónde empieza lo que sobra · v.erase(eso, v.end()) borra
recompensa: xp 15, oro 15
```

#### Escena
Lima le pide a Bron que saque de la lista los libros dañados (los que tienen menos de 100 páginas). Bron usa `std::remove_if`… y la lista sigue teniendo el mismo tamaño, con cosas raras al final.

#### Gheco sugiere
`std::remove_if` tiene un nombre engañoso: **no borra**. Corre hacia adelante los elementos que se quedan y devuelve dónde termina la parte buena; el resto sigue ahí, sin ordenar.

Para borrarlos de verdad, se combina con `erase` (el modismo *erase-remove*):

```cpp
v.erase(std::remove_if(v.begin(), v.end(), regla), v.end());
```

#### Desafío
Completá el *erase-remove*.

#### Pasos
1. `remove_if` corre los que quedan, pero no achica el vector.
2. Envolvelo en un `erase`: `libros.erase(std::remove_if(...), libros.end());`.
3. Mostrá `"Quedan " << libros.size() << " libros:"` y cada uno.
4. Tocá **Ejecutar**. Tiene que salir `Quedan 3 libros: 120 300 210`.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main()
{
    std::vector<int> libros = {120, 40, 300, 95, 210, 15};
    std::remove_if(libros.begin(), libros.end(), [](int p) { return p < 100; });
    std::cout << "Quedan " << libros.size() << " libros\n";
    return 0;
}
```

#### Salida esperada
```
Quedan 3 libros: 120 300 210
```

#### Solución
```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main()
{
    std::vector<int> libros = {120, 40, 300, 95, 210, 15};
    libros.erase(std::remove_if(libros.begin(), libros.end(), [](int p) { return p < 100; }), libros.end());
    std::cout << "Quedan " << libros.size() << " libros:";
    for (int p : libros) {
        std::cout << " " << p;
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Tres libros sanos, y nada raro al final. Lima le cuenta que desde C++20 está `std::erase_if`, que hace las dos cosas; Bron dice que ahora ya sabe por qué.

#### Imagen
- Un carrito con tres libros sanos y, al costado, una pila de libros rotos.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) revisa la pila.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) empuja el carrito.

### Micro-misión R04-N05-P3 · Repetidos que no están juntos

```meta
lugar: El ala de las herramientas
personajes: Bron, Tesla
carta: unique | quita repetidos CONSECUTIVOS · por eso primero se ordena · y como remove, después hace falta el erase
recompensa: xp 15, oro 15
```

#### Escena
La lista de temas pedidos tiene repetidos. Bron usa `unique` y siguen apareciendo: los repetidos no estaban uno al lado del otro.

#### Gheco sugiere
`std::unique` saca repetidos solo si están **juntos** (uno al lado del otro). Por eso, primero se ordena con `std::sort`, así los iguales quedan pegados.

Y como `remove_if`, `unique` no borra: se combina con `erase`:

```cpp
v.erase(std::unique(v.begin(), v.end()), v.end());
```

#### Desafío
Ordená antes de quitar repetidos.

#### Pasos
1. `unique` solo saca los repetidos que están juntos.
2. Antes, ordená: `std::sort(temas.begin(), temas.end());`.
3. Tocá **Ejecutar**. Tiene que salir `Temas: mapas relojes vapor`.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main()
{
    std::vector<std::string> temas = {"vapor", "mapas", "vapor", "relojes", "mapas", "vapor"};
    temas.erase(std::unique(temas.begin(), temas.end()), temas.end());
    std::cout << "Temas:";
    for (const auto& t : temas) {
        std::cout << " " << t;
    }
    std::cout << "\n";
    return 0;
}
```

#### Salida esperada
```
Temas: mapas relojes vapor
```

#### Solución
```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main()
{
    std::vector<std::string> temas = {"vapor", "mapas", "vapor", "relojes", "mapas", "vapor"};
    std::sort(temas.begin(), temas.end());
    temas.erase(std::unique(temas.begin(), temas.end()), temas.end());
    std::cout << "Temas:";
    for (const auto& t : temas) {
        std::cout << " " << t;
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Mapas, relojes, vapor: tres temas, en orden. Tesla dice que así se arma un índice.

#### Imagen
- Un pizarrón con una lista de temas tachados y tres que quedan.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) escribe «índice».
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) tacha repetidos.

### Micro-misión R04-N05-P4 · Las notas del examen

```meta
lugar: El ala de las herramientas
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R04-N05-M1
```

#### Escena
Tesla corrigió el examen de los aprendices y quiere todos los números.
—Sin un solo bucle. La Biblioteca tiene una herramienta para cada cosa.

#### Gheco sugiere
Esta vez, sin escribir ningún bucle: todo con algoritmos.

- **Promedio**: `std::accumulate(v.begin(), v.end(), 0.0)` dividido la cantidad (con `0.0`, la suma es decimal).
- **Mediana**: copiá el vector, ordenalo y tomá el del medio.
- **Mínimo y máximo de una vez**: `std::minmax_element` devuelve dos iteradores.
- **Aprobados**: `std::count_if` con una lambda.
- **¿Ningún cero?**: `std::none_of`.

`std::all_of(…, condición)` da `true` si **todos** cumplen la condición (el contrario de `std::none_of`).

#### Desafío
Leé todas las notas de la entrada con `istream_iterator`. **Sin escribir ningún
bucle**, mostrá: cantidad, promedio (con `accumulate` y `0.0`), mediana (ordenando
una copia; si la cantidad es par, el promedio de las dos del medio), menor y mayor
(`minmax_element`), aprobados (6 o más) y si todos rindieron (ninguna nota 0).
Mostrá las notas ordenadas con `ostream_iterator`.

**Para superarla:**
- No hay bucles escritos a mano.
- La mediana contempla cantidad par e impar.

#### Pasos
1. Leé todo: `std::vector<int> notas(std::istream_iterator<int>(std::cin), std::istream_iterator<int>{});`.
2. Promedio: `std::accumulate(notas.begin(), notas.end(), 0.0) / notas.size()`. Menor y mayor: `auto [menor, mayor] = std::minmax_element(...)`.
3. Aprobados: `std::count_if(..., [](int n) { return n >= 6; })`. Todos rindieron: `std::all_of(..., [](int n) { return n >= 1; })`.
4. Mediana: copiá, ordená y, si la cantidad es impar, la del medio; si es par, el promedio de las dos del medio (`/ 2.0`).
5. Mostrá los renglones de la salida y las ordenadas con `std::copy(..., std::ostream_iterator<int>(std::cout, " "))`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
7 4 10 6 9 2 8 5
```

#### Salida esperada
```
Notas: 8
Promedio: 6.375, mediana: 6.5
Menor: 2, mayor: 10
Aprobados: 5
Todos rindieron
Ordenadas: 2 4 5 6 7 8 9 10 
```

#### Solución
```cpp
// Mision 1 - Las notas del examen: estadistica con algoritmos, sin bucles escritos a mano.
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <vector>

int main()
{
    std::vector<int> notas(std::istream_iterator<int>(std::cin), std::istream_iterator<int>{});
    if (notas.empty()) {
        std::cout << "Sin notas\n";
        return 0;
    }
    double promedio = std::accumulate(notas.begin(), notas.end(), 0.0) / notas.size();
    auto [menor, mayor] = std::minmax_element(notas.begin(), notas.end());
    auto aprobados = std::count_if(notas.begin(), notas.end(), [](int n) { return n >= 6; });
    bool todos_rindieron = std::all_of(notas.begin(), notas.end(), [](int n) { return n >= 1; });

    std::vector<int> ordenadas = notas;
    std::sort(ordenadas.begin(), ordenadas.end());
    double mediana = ordenadas.size() % 2 == 1
                         ? ordenadas[ordenadas.size() / 2]
                         : (ordenadas[ordenadas.size() / 2 - 1] + ordenadas[ordenadas.size() / 2]) / 2.0;

    std::cout << "Notas: " << notas.size() << "\n";
    std::cout << "Promedio: " << promedio << ", mediana: " << mediana << "\n";
    std::cout << "Menor: " << *menor << ", mayor: " << *mayor << "\n";
    std::cout << "Aprobados: " << aprobados << "\n";
    std::cout << (todos_rindieron ? "Todos rindieron" : "Hay ausentes (nota 0)") << "\n";
    std::cout << "Ordenadas: ";
    std::copy(ordenadas.begin(), ordenadas.end(), std::ostream_iterator<int>(std::cout, " "));
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Todos los números del examen, sin un bucle. Tesla cuelga las estadísticas en la puerta del aula.

#### Imagen
- Una pared de herramientas de bronce colgadas, cada una con un cartel: sumar, ordenar, contar.
- Tesla elige una herramienta; Bron sostiene una pila de exámenes.

### Micro-misión R04-N05-P5 · El podio de la carrera

```meta
lugar: La pista de la Ciudadela
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R04-N05-M2
```

#### Escena
Terminó la carrera de las torres y Lyn quiere el podio ya.
—No ordenes a todos, que tarda. Solo los tres primeros. Y el tiempo del medio.

#### Gheco sugiere
Para el podio no hace falta ordenar todo:

- `std::partial_sort(v.begin(), v.begin() + 3, v.end(), mas_rapido)` deja ordenados solo los 3 primeros.
- `std::nth_element` pone en su lugar justo el elemento del medio (como si estuviera ordenado), sin ordenar el resto.
- `std::max_element` encuentra al más lento.

Todos reciben la misma lambda `mas_rapido`, que compara los segundos.

#### Desafío
Cada línea es un corredor: `nombre segundos`. Mostrá el podio (los 3 más rápidos)
ordenando **solo esos 3** con `std::partial_sort`, el tiempo mediano con
`std::nth_element` (sin ordenar todo) y el último con `max_element`. Usá una única
lambda `mas_rapido` para las tres cosas.

**Para superarla:**
- Usa `partial_sort` y `nth_element`.
- Reutiliza la misma lambda de comparación.
- Funciona con menos de 3 corredores.

#### Pasos
1. `struct Corredor { std::string nombre; int segundos = 0; };` y leé los corredores.
2. `auto mas_rapido = [](const Corredor& a, const Corredor& b) { return a.segundos < b.segundos; };`.
3. Podio: copiá, `std::size_t k = std::min<std::size_t>(3, podio.size());`, `std::partial_sort(podio.begin(), podio.begin() + k, podio.end(), mas_rapido);` y mostrá los `k` primeros.
4. Mediana: otra copia, `auto medio = copia.begin() + copia.size() / 2;` y `std::nth_element(copia.begin(), medio, copia.end(), mas_rapido);`.
5. Último: `std::max_element(carrera.begin(), carrera.end(), mas_rapido)`. Copiá los textos de la salida.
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
Lima 612
Bron 745
Lyn 598
Oto 701
Tesla 588
Ana 650
Fede 830
```

#### Salida esperada
```
1. Tesla (588 s)
2. Lyn (598 s)
3. Lima (612 s)
Tiempo mediano: 650 s (Ana)
Último: Fede
```

#### Solución
```cpp
// Mision 2 - Los podios: partial_sort y nth_element para no ordenar todo.
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Corredor {
    std::string nombre;
    int segundos = 0;
};

int main()
{
    std::vector<Corredor> carrera;
    Corredor c;
    while (std::cin >> c.nombre >> c.segundos) {
        carrera.push_back(c);
    }
    auto mas_rapido = [](const Corredor& a, const Corredor& b) { return a.segundos < b.segundos; };

    std::vector<Corredor> podio = carrera;
    std::size_t k = std::min<std::size_t>(3, podio.size());
    std::partial_sort(podio.begin(), podio.begin() + k, podio.end(), mas_rapido);   // solo los k primeros ordenados
    for (std::size_t i = 0; i < k; i++) {
        std::cout << i + 1 << ". " << podio[i].nombre << " (" << podio[i].segundos << " s)\n";
    }

    std::vector<Corredor> copia = carrera;
    auto medio = copia.begin() + copia.size() / 2;
    std::nth_element(copia.begin(), medio, copia.end(), mas_rapido);   // el del medio, en su lugar
    std::cout << "Tiempo mediano: " << medio->segundos << " s (" << medio->nombre << ")\n";

    auto ultimo = std::max_element(carrera.begin(), carrera.end(), mas_rapido);
    std::cout << "Último: " << ultimo->nombre << "\n";
    return 0;
}
```

#### Al superarla
El podio sale antes de que los corredores recuperen el aliento. Lyn sube al primer escalón.

#### Imagen
- Un podio de bronce de tres escalones al final de una pista, con corredores llegando cansados.
- Lyn en el escalón más alto con el cronómetro en alto; Bron le cuelga una medalla.

### Micro-misión R04-N05-P6 · Los socios en orden

```meta
lugar: El club de los artífices
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R04-N05-M3
```

#### Escena
El club tiene la lista de socios desordenada y con repetidos. Lima la quiere ordenada, y que siga así.
—Si alguien pregunta por un número que no está, lo sumamos en su lugar.

#### Gheco sugiere
En una lista **ordenada** se puede buscar muy rápido, partiendo a la mitad cada vez: **búsqueda binaria**.

Primero ordená y sacá repetidos (`sort`, y después `erase` + `unique`).

`std::lower_bound(v.begin(), v.end(), x)` te da dónde está `x` o dónde **iría**:

- si ahí está `x` (`*it == x`), es socio;
- si no, `*it` es el siguiente, y `v.insert(it, x)` lo agrega en su lugar sin desordenar.

Cuidado: si `it` es `end()`, no hay siguiente.

#### Desafío
La lista de socios del club es `{1042, 88, 5310, 713, 2204, 88, 91, 4400}`:
ordenala y quitale los repetidos. Cada número de la entrada es una consulta: con
`std::lower_bound`, decí si es socio y en qué posición; si no lo es, decí cuál es el
siguiente número de socio (si hay) y **agregalo en su lugar**, para que la lista
siga ordenada. Al final, comprobá con `std::is_sorted`.

**Para superarla:**
- Usa `lower_bound` para buscar y para insertar en orden.
- La lista sigue ordenada al final.

#### Pasos
1. La lista de socios, `std::sort` y `socios.erase(std::unique(...), socios.end());`. Mostrá `"socios únicos"`.
2. Por cada número: `auto it = std::lower_bound(socios.begin(), socios.end(), n);`.
3. Si `it != socios.end() && *it == n`: `"es socio (posición " << it - socios.begin() << ")"`.
4. Si no: `": no es socio"`, `"; el siguiente número es " << *it` si hay, y `socios.insert(it, n);`.
5. Al final: `"Ahora hay "`, el tamaño y `std::is_sorted(...)`.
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
713 100 5310 9999 1
```

#### Salida esperada
```
7 socios únicos
713: es socio (posición 2)
100: no es socio; el siguiente número es 713
5310: es socio (posición 7)
9999: no es socio
1: no es socio; el siguiente número es 88
Ahora hay 10, ¿sigue ordenado? sí
```

#### Solución
```cpp
// Mision 3 - Busqueda binaria en la lista de socios ordenada.
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main()
{
    std::vector<int> socios = {1042, 88, 5310, 713, 2204, 88, 91, 4400};
    std::sort(socios.begin(), socios.end());
    socios.erase(std::unique(socios.begin(), socios.end()), socios.end());
    std::cout << socios.size() << " socios únicos\n";
    int n = 0;
    while (std::cin >> n) {
        auto it = std::lower_bound(socios.begin(), socios.end(), n);
        if (it != socios.end() && *it == n) {
            std::cout << n << ": es socio (posición " << it - socios.begin() << ")\n";
        } else {
            std::cout << n << ": no es socio";
            if (it != socios.end()) {
                std::cout << "; el siguiente número es " << *it;
            }
            std::cout << "\n";
            socios.insert(it, n);                 // se agrega en su lugar: sigue ordenado
        }
    }
    std::cout << "Ahora hay " << socios.size() << ", ¿sigue ordenado? "
              << (std::is_sorted(socios.begin(), socios.end()) ? "sí" : "no") << "\n";
    return 0;
}
```

#### Al superarla
La lista del club está ordenada de punta a punta. `is_sorted` lo confirma y Lima la cuelga en la puerta.

#### Imagen
- Una lista larga de números de socio colgada en la puerta de un club, con un número nuevo agregado en el medio.
- Lima escribe el número nuevo con su lápiz; Bron sostiene la escalera.

### Encargo R04-N05-E1 · Los invitados del casamiento

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

La primera línea es la lista de invitados de la novia; la segunda, la del novio
(pueden tener repetidos). Ordená y quitá los repetidos de cada una, y mostrá con
algoritmos de conjuntos: los invitados por los dos, la lista final (la unión) y los
que invitó solo la novia.

#### Criterio de aprobación

- Usa `set_intersection`, `set_union` y `set_difference` con `back_inserter`.
- Las listas se ordenan y limpian antes.

#### Entrada de ejemplo

```
Ana Beto Caro Dani Ana Eli
Caro Fede Ana Gabi Caro
```

#### Salida esperada

```
Invitados por los dos (2): Ana Caro 
Lista final (7): Ana Beto Caro Dani Eli Fede Gabi 
Solo de la novia (3): Beto Dani Eli 
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Las listas de invitados: interseccion, union y diferencia.
#include <algorithm>
#include <iostream>
#include <iterator>
#include <sstream>
#include <string>
#include <vector>

std::vector<std::string> leer_lista()
{
    std::string linea;
    std::getline(std::cin, linea);
    std::istringstream in(linea);
    std::vector<std::string> v(std::istream_iterator<std::string>(in), std::istream_iterator<std::string>{});
    std::sort(v.begin(), v.end());
    v.erase(std::unique(v.begin(), v.end()), v.end());
    return v;
}

void mostrar(const std::string& titulo, const std::vector<std::string>& v)
{
    std::cout << titulo << " (" << v.size() << "): ";
    std::copy(v.begin(), v.end(), std::ostream_iterator<std::string>(std::cout, " "));
    std::cout << "\n";
}

int main()
{
    auto novia = leer_lista();
    auto novio = leer_lista();
    std::vector<std::string> ambos, todos, solo_novia;
    std::set_intersection(novia.begin(), novia.end(), novio.begin(), novio.end(), std::back_inserter(ambos));
    std::set_union(novia.begin(), novia.end(), novio.begin(), novio.end(), std::back_inserter(todos));
    std::set_difference(novia.begin(), novia.end(), novio.begin(), novio.end(), std::back_inserter(solo_novia));
    mostrar("Invitados por los dos", ambos);
    mostrar("Lista final", todos);
    mostrar("Solo de la novia", solo_novia);
    return 0;
}
```

#### Pruebas

##### Nadie en común
```entrada
Ana Beto
Caro Dani
```
```salida
Invitados por los dos (0):
Lista final (4): Ana Beto Caro Dani
Solo de la novia (2): Ana Beto
```

##### Listas iguales
```entrada
Ana Beto Ana
Beto Ana
```
```salida
Invitados por los dos (2): Ana Beto
Lista final (2): Ana Beto
Solo de la novia (0):
```

### Prueba del sello

#### ¿Qué hace `std::iota(v.begin(), v.end(), 1)`?

Llena el rango con 1, 2, 3, …

#### ¿Qué diferencia hay entre `sort` y `stable_sort`?

`stable_sort` respeta el orden original entre elementos iguales; `sort` no lo garantiza.

#### ¿Por qué `binary_search` exige un rango ordenado?

Porque parte el rango por la mitad suponiendo el orden; si no está ordenado, el resultado no sirve.

#### ¿Por qué `unique` necesita un `erase` después?

Porque no borra: corre los repetidos al final y devuelve dónde empiezan.

#### ¿Cuándo conviene `partial_sort` en vez de `sort`?

Cuando solo se necesitan los primeros k ordenados (un podio, un top 10).

### Soluciones (docente)

Material original: `11-STL/06-Algoritmos`.

## R04-N06 · Functores y std::function

```meta
tipo: tema
padre: R04-N05
precio: 10
criatura: esqueleto
temas: func.orden-superior
usa: func.lambdas
```

### Crónica

En la sala de control de la Biblioteca hay un tablero de palancas. Cada palanca tiene una tarjeta enganchada: «encender la caldera», «abrir la compuerta», «tocar la campana». Las tarjetas se cambian sin tocar el tablero.

Bron cambia la tarjeta de la campana por una que dice «servir el guiso». Desde ese día, a las doce suena la palanca y Oto sirve el guiso. Nadie se quejó.

—Una acción también puede ser un **dato** —dice {mentor}—: se guarda en una caja, se pasa de mano en mano, se cuelga de una palanca. Cuando alguien tira, pasa lo que dice la tarjeta.

### Objetivos

Escribir **functores** (objetos que se llaman como funciones y guardan estado),
entender que una lambda es un functor que escribe el compilador, y guardar
cualquier cosa "llamable" en un `std::function` para armar tablas de comandos,
listas de reglas y un sistema de eventos.

### Antes de empezar

- Lambdas (rama 3) y algoritmos (nodo anterior).
- Operadores para tus clases (rama 2).

### Explicación

#### Functores: objetos que se llaman
Un **functor** es un objeto de una clase que tiene `operator()`:
```cpp
struct MultiplicarPor {
    int factor;
    void operator()(int& n) const { n *= factor; }
};
MultiplicarPor triple{3};
int x = 5;
triple(x);                                            // x vale 15
std::for_each(v.begin(), v.end(), MultiplicarPor{10});
```
La diferencia con una función: **guarda estado** en sus miembros (`factor`). Un
functor puede ir acumulando mientras recorre, y `std::for_each` **devuelve** el
functor al final para que leas lo que juntó.

#### Una lambda es un functor
Cuando escribís `[factor](int& n) { n *= factor; }`, el compilador crea una clase
con un miembro `factor` y un `operator()`. Las capturas son los miembros. Hoy se
usan lambdas para casi todo; los functores con nombre siguen apareciendo como
**comparadores** de contenedores (`std::greater<int>`, el tercer parámetro de un
`set` o una `priority_queue`) y cuando la misma lógica se reutiliza en muchos
lugares.

#### `std::function`: una caja para cualquier cosa llamable
Cada lambda tiene su propio tipo, que no se puede escribir. Para guardar "algo
que se llama con dos `double` y devuelve un `double`", sea lo que sea, está
`std::function` (de `<functional>`):
```cpp
std::function<double(double, double)> op = [](double a, double b) { return a + b; };
op(3, 4);                                   // 7
op = [](double a, double b) { return a * b; };   // otra, con la misma forma
```
Entre `< >` va la **forma** (la firma): lo que devuelve y, entre paréntesis, lo que
recibe. Se puede guardar una función común, una lambda (con o sin capturas) o un
functor. Un `std::function` vacío se puede preguntar con `if (op)`.

#### Acciones como datos
- **Tabla de comandos**: `std::map<std::string, std::function<...>>`: la entrada
  elige qué acción ejecutar, y agregar un comando es agregar una entrada.
- **Listas de reglas**: un vector de structs con una condición y una acción, que se
  aplican en orden.
- **Eventos** (el patrón *observador*): unos se **suscriben** con una función a un
  evento ("golpe"), otro lo **emite**, y se llaman todas las funciones suscriptas.
  Quien emite no conoce a quien escucha: el sonido, la salud y la interfaz de un
  juego no dependen unos de otros.

#### El costo
`std::function` tiene un pequeño costo (como una llamada virtual). En un algoritmo
que recibe una lambda directa (`std::sort(..., [](...){...})`), no lo uses: pasá la
lambda. Usalo cuando tenés que **guardar** la acción.

> **Si venís de C.** Es un puntero a función, pero puede guardar también lambdas
> con capturas y functores con estado.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Functores y std::function: acciones que se guardan, se pasan y se eligen.
 */
#include <algorithm>
#include <functional>
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>

// Un FUNCTOR: un objeto que se llama como una funcion (tiene operator()) y guarda estado.
struct MultiplicarPor {
    int factor;
    void operator()(int& n) const { n *= factor; }
};

struct ContarPares {
    int pares = 0;
    void operator()(int n)
    {
        if (n % 2 == 0) {
            pares++;
        }
    }
};

// Un bus de eventos: los sistemas se suscriben con una funcion; otro emite.
class Eventos {
public:
    using Oyente = std::function<void(int)>;
    void suscribir(const std::string& evento, Oyente f) { oyentes_[evento].push_back(std::move(f)); }
    void emitir(const std::string& evento, int dato)
    {
        for (auto& f : oyentes_[evento]) {
            f(dato);
        }
    }

private:
    std::map<std::string, std::vector<Oyente>> oyentes_;
};

int main()
{
    std::vector<int> v = {1, 2, 3, 4, 5};
    std::for_each(v.begin(), v.end(), MultiplicarPor{10});
    ContarPares c = std::for_each(v.begin(), v.end(), ContarPares{});    // for_each devuelve el functor
    std::cout << "x10:";
    for (int x : v) {
        std::cout << " " << x;
    }
    std::cout << " (pares: " << c.pares << ")\n";

    // std::function: una "caja" para cualquier cosa que se pueda llamar con esa forma
    std::function<int(int, int)> op = [](int a, int b) { return a + b; };
    std::cout << "op(3, 4) = " << op(3, 4) << "\n";
    int bonus = 100;
    op = [bonus](int a, int b) { return a * b + bonus; };                // otra lambda, misma forma
    std::cout << "op(3, 4) = " << op(3, 4) << "\n";

    // Una tabla de comandos: tecla -> accion
    int oro = 50;
    std::map<char, std::function<void()>> comandos = {
        {'c', [&oro] { oro -= 10; std::cout << "  compra (oro " << oro << ")\n"; }},
        {'v', [&oro] { oro += 20; std::cout << "  vende (oro " << oro << ")\n"; }},
    };
    for (char tecla : std::string("cvvxc")) {
        auto it = comandos.find(tecla);
        if (it != comandos.end()) {
            it->second();
        } else {
            std::cout << "  '" << tecla << "' no hace nada\n";
        }
    }

    // Eventos: salud y sonido no se conocen entre si
    Eventos bus;
    int vida = 100;
    bus.suscribir("golpe", [&vida](int d) { vida -= d; std::cout << "  [salud] vida " << vida << "\n"; });
    bus.suscribir("golpe", [](int) { std::cout << "  [sonido] ¡pum!\n"; });
    bus.emitir("golpe", 30);
    bus.emitir("golpe", 25);
    return 0;
}
```

### Salida esperada

```
x10: 10 20 30 40 50 (pares: 5)
op(3, 4) = 7
op(3, 4) = 112
  compra (oro 40)
  vende (oro 60)
  vende (oro 80)
  'x' no hace nada
  compra (oro 70)
  [salud] vida 70
  [sonido] ¡pum!
  [salud] vida 45
  [sonido] ¡pum!
```

### ¿Para qué sirve?

Guardar acciones es la base de las interfaces gráficas (cada botón guarda qué hacer cuando lo tocan: lo vas a ver en la rama de Qt), de los sistemas de eventos de los motores de juegos, de los atajos de teclado configurables, de los motores de reglas de negocio (descuentos, validaciones, permisos) y de las tareas programadas ("dentro de 5 minutos, hacé esto").

### Errores habituales

**Ogro: llamar a un `std::function` vacío.** Lanza una excepción
(`std::bad_function_call`) y, si nadie la atrapa, el programa se corta. Preguntá
`if (f)` si puede estar vacío.

**Troll: la lambda guardada que capturó por referencia algo que murió.** Un
`std::function` guardado en un bus de eventos que capturó `[&vida]` de una función
que ya terminó: cuando se emita el evento, `vida` ya no existe. Capturá por copia,
o asegurate de que la variable viva más que la suscripción.

**Goblin: la forma no coincide.** Guardar en `std::function<void(int)>` una lambda
que recibe un `std::string` no compila (el mensaje menciona una conversión
imposible).

**Ogro: el functor sin `const`.** Un comparador de `set` o `priority_queue` tiene
que tener `operator()` `const`; si no, no compila.

**Ogro: `for_each` y el estado perdido.** `std::for_each` trabaja con una **copia**
del functor: el estado queda en la copia que devuelve. Si no guardás el valor de
retorno, perdés lo que contó.

### Micro-misión R04-N06-P1 · El contador que se queda

```meta
lugar: La sala de control de la Biblioteca
personajes: Bron, Lima
carta: Functor | un objeto con operator() que guarda estado · for_each trabaja con una COPIA y la devuelve: usá lo que devuelve
recompensa: xp 15, oro 15
```

#### Escena
Bron escribió un functor que cuenta cuántas palancas están arriba. Se lo pasa a `for_each` y después mira su contador: cero. Lima le explica que `for_each` contó con una copia, y la devolvió.

#### Gheco sugiere
Un **functor** es un objeto que se puede llamar como una función, porque su clase tiene un `operator()`. Y como es un objeto, puede **guardar cosas** entre una llamada y otra (como un contador).

`std::for_each` usa una **copia** del functor y, al terminar, la **devuelve**. Para ver la cuenta, guardá lo que devuelve:

```cpp
Contador r = std::for_each(v.begin(), v.end(), Contador{});
```

#### Desafío
Usá el functor que devuelve `for_each`.

#### Pasos
1. `for_each` trabaja con una copia de `c` y devuelve esa copia.
2. Cambiá las dos líneas por `Contador c = std::for_each(palancas.begin(), palancas.end(), Contador{});`.
3. Tocá **Ejecutar**. Tiene que salir `Palancas arriba: 3`.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <vector>

struct Contador {
    int arriba = 0;
    void operator()(bool palanca) { if (palanca) arriba++; }
};

int main()
{
    std::vector<bool> palancas = {true, false, true, true, false};
    Contador c;
    std::for_each(palancas.begin(), palancas.end(), c);
    std::cout << "Palancas arriba: " << c.arriba << "\n";
    return 0;
}
```

#### Salida esperada
```
Palancas arriba: 3
```

#### Solución
```cpp
#include <algorithm>
#include <iostream>
#include <vector>

struct Contador {
    int arriba = 0;
    void operator()(bool palanca) { if (palanca) arriba++; }
};

int main()
{
    std::vector<bool> palancas = {true, false, true, true, false};
    Contador c = std::for_each(palancas.begin(), palancas.end(), Contador{});
    std::cout << "Palancas arriba: " << c.arriba << "\n";
    return 0;
}
```

#### Al superarla
Tres palancas arriba. Lima anota que el contador de verdad es el que vuelve.

#### Imagen
- Un tablero con cinco palancas, tres arriba.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) señala un contador de bronce.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) baja una palanca.

### Micro-misión R04-N06-P2 · Las tarjetas de las palancas

```meta
lugar: La sala de control de la Biblioteca
personajes: Bron, Oto
carta: std::function | std::map<std::string, std::function<void()>> guarda acciones con nombre · comandos["campana"]() la ejecuta
recompensa: xp 10, oro 10
```

#### Escena
Cada palanca del tablero tiene una tarjeta con su acción. Bron cambió la tarjeta de la campana por «servir el guiso»… pero se olvidó de colgarla en la tabla, y la palanca dice «orden desconocida».

#### Gheco sugiere
`std::function<void()>` (de `<functional>`) es una caja que puede guardar **cualquier cosa que se pueda llamar**: una función, una lambda, un functor.

Con un mapa de texto a `std::function` se arma una tabla de órdenes: cada palabra con su acción. Para agregar una, una fila más con su lambda:

```cpp
{"saludo", [] { std::cout << "hola\n"; }},
```

#### Desafío
Colgá la tarjeta que falta.

#### Pasos
1. Falta la tarjeta de la campana, entre la caldera y la compuerta.
2. Agregá `{"campana", [] { std::cout << "Oto sirve el guiso\n"; }},`.
3. Tocá **Ejecutar**. Tiene que salir `Oto sirve el guiso`.

#### Código inicial
```cpp
#include <functional>
#include <iostream>
#include <map>
#include <string>

int main()
{
    std::map<std::string, std::function<void()>> palancas = {
        {"caldera", [] { std::cout << "se enciende la caldera\n"; }},
        {"compuerta", [] { std::cout << "se abre la compuerta\n"; }},
    };
    std::string orden;
    while (std::cin >> orden) {
        if (palancas.contains(orden)) {
            palancas[orden]();
        } else {
            std::cout << "orden desconocida: " << orden << "\n";
        }
    }
    return 0;
}
```

#### Entrada
```
caldera campana compuerta
```

#### Salida esperada
```
se enciende la caldera
Oto sirve el guiso
se abre la compuerta
```

#### Solución
```cpp
#include <functional>
#include <iostream>
#include <map>
#include <string>

int main()
{
    std::map<std::string, std::function<void()>> palancas = {
        {"caldera", [] { std::cout << "se enciende la caldera\n"; }},
        {"campana", [] { std::cout << "Oto sirve el guiso\n"; }},
        {"compuerta", [] { std::cout << "se abre la compuerta\n"; }},
    };
    std::string orden;
    while (std::cin >> orden) {
        if (palancas.contains(orden)) {
            palancas[orden]();
        } else {
            std::cout << "orden desconocida: " << orden << "\n";
        }
    }
    return 0;
}
```

#### Al superarla
Desde ese día, a las doce suena la palanca y Oto sirve el guiso. Nadie se quejó.

#### Imagen
- Un tablero de palancas con tarjetas colgadas; una dice «servir el guiso».
- Oto (cocinero grandote, bigote enorme de manubrio, cabeza afeitada, gorro alto con un engranaje bordado, delantal con manchas violetas, cucharón de bronce) sirve guiso a la hora exacta.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) baja la palanca.

### Micro-misión R04-N06-P3 · Todas las reglas

```meta
lugar: La sala de control de la Biblioteca
personajes: Bron, Tesla
carta: Lista de reglas | std::vector<std::function<bool(int)>> · una presión vale si cumple TODAS: std::all_of sobre las reglas
recompensa: xp 15, oro 15
```

#### Escena
La presión de la caldera tiene tres reglas: ser positiva, no pasar de 100 y ser par (la caldera es rara). La validación de Bron acepta la presión si cumple **alguna**.

#### Gheco sugiere
Dos algoritmos para preguntar por todo un rango:

- `std::any_of`: ¿**alguno** cumple?
- `std::all_of`: ¿**todos** cumplen?

Acá cada elemento es una regla (una `std::function`), y la pregunta es si la presión las cumple todas.

#### Desafío
Exigí todas las reglas.

#### Pasos
1. `any_of` acepta si se cumple una sola regla.
2. Cambialo por `std::all_of`.
3. Tocá **Ejecutar**. Solo el 40 tiene que salir aceptado.

#### Código inicial
```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>

int main()
{
    std::vector<std::function<bool(int)>> reglas = {
        [](int p) { return p > 0; },
        [](int p) { return p <= 100; },
        [](int p) { return p % 2 == 0; },
    };
    for (int presion : {40, 130, 33, -2}) {
        bool ok = std::any_of(reglas.begin(), reglas.end(), [presion](const auto& r) { return r(presion); });
        std::cout << presion << ": " << (ok ? "aceptada" : "rechazada") << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
40: aceptada
130: rechazada
33: rechazada
-2: rechazada
```

#### Solución
```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>

int main()
{
    std::vector<std::function<bool(int)>> reglas = {
        [](int p) { return p > 0; },
        [](int p) { return p <= 100; },
        [](int p) { return p % 2 == 0; },
    };
    for (int presion : {40, 130, 33, -2}) {
        bool ok = std::all_of(reglas.begin(), reglas.end(), [presion](const auto& r) { return r(presion); });
        std::cout << presion << ": " << (ok ? "aceptada" : "rechazada") << "\n";
    }
    return 0;
}
```

#### Al superarla
Solo el 40 pasa las tres reglas. Tesla agrega una cuarta regla en el pizarrón, sin tocar el código: la lista crece sola.

#### Imagen
- Un pizarrón con tres reglas escritas y una cuarta a medio escribir.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) escribe la cuarta regla.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) revisa la caldera.

### Micro-misión R04-N06-P4 · Functores con estado

```meta
lugar: La sala de control de la Biblioteca
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R04-N06-M1
```

#### Escena
Por la sala de control pasan lecturas de los medidores. Tesla quiere un aparato que vaya contando mientras pasan.
—Que recuerde lo que vio. Y otro que diga si cada lectura está en un rango.

#### Gheco sugiere
Un functor puede llevar la cuenta mientras recorre. `Estadistica` tiene cantidad, suma y máximo, y su `operator()(int x)` los actualiza con cada número.

Acordate de que `for_each` trabaja con una copia y la **devuelve**: `Estadistica e = std::for_each(...)`.

`EnRango` guarda `desde` y `hasta` (los recibe en el constructor) y su `operator()` contesta si un número está adentro. Se lo pasás a `count_if` como si fuera una lambda.

#### Desafío
Leé números de la entrada. Escribí el functor `Estadistica` (con cantidad, suma y
máximo, y un método `promedio()`) y aplicalo con `std::for_each`, guardando lo que
devuelve. Escribí el functor `EnRango{desde, hasta}` y usalo con `count_if` para
contar los que están entre 10 y 30 y entre 0 y 9.

**Para superarla:**
- Usa el functor que devuelve `for_each`.
- `EnRango` se configura en su construcción y su `operator()` es `const`.

#### Pasos
1. `struct Estadistica` con `cantidad`, `long long suma` y `maximo`. `operator()(int x)`: actualizá el máximo (o el primero), sumá uno y sumá `x`. `promedio() const`.
2. `struct EnRango { int desde; int hasta; bool operator()(int x) const { return desde <= x && x <= hasta; } };`.
3. Leé los números con `istream_iterator`. `Estadistica e = std::for_each(v.begin(), v.end(), Estadistica{});` y el renglón con los cuatro datos.
4. `std::count_if(v.begin(), v.end(), EnRango{10, 30})` y lo mismo con `{0, 9}`.
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
12 5 33 18 30 7 25 41 10
```

#### Salida esperada
```
9 datos, suma 181, máximo 41, promedio 20.1111
Entre 10 y 30: 5
Entre 0 y 9: 2
```

#### Solución
```cpp
// Mision 1 - Functores con estado: contar, sumar y promediar en una pasada.
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

struct Estadistica {
    int cantidad = 0;
    long long suma = 0;
    int maximo = 0;
    void operator()(int x)
    {
        if (cantidad == 0 || x > maximo) {
            maximo = x;
        }
        cantidad++;
        suma += x;
    }
    double promedio() const { return cantidad == 0 ? 0 : static_cast<double>(suma) / cantidad; }
};

struct EnRango {
    int desde;
    int hasta;
    bool operator()(int x) const { return desde <= x && x <= hasta; }
};

int main()
{
    std::vector<int> v(std::istream_iterator<int>(std::cin), std::istream_iterator<int>{});
    Estadistica e = std::for_each(v.begin(), v.end(), Estadistica{});
    std::cout << e.cantidad << " datos, suma " << e.suma << ", máximo " << e.maximo << ", promedio " << e.promedio() << "\n";
    EnRango normal{10, 30};
    std::cout << "Entre 10 y 30: " << std::count_if(v.begin(), v.end(), normal) << "\n";
    std::cout << "Entre 0 y 9: " << std::count_if(v.begin(), v.end(), EnRango{0, 9}) << "\n";
    return 0;
}
```

#### Al superarla
El aparato recuerda todo y el de rango cuenta exacto. Tesla les pone una etiqueta a cada uno.

#### Imagen
- Dos aparatos de bronce en un tablero: uno con contadores que giran y otro con una ventanita que marca un rango.
- Tesla lee los contadores; Bron alimenta los aparatos con tiras de números.

### Micro-misión R04-N06-P5 · La calculadora de comandos

```meta
lugar: La sala de control de la Biblioteca
personajes: Bron, Gheco, Oto
recompensa: xp 10, monedas 4
antes: R04-N06-M2
```

#### Escena
Oto quiere una calculadora para sus recetas que entienda órdenes escritas.
—«Suma», «por», «promedio»… y si le pido una que no sabe, que me lo diga y no invente.

#### Gheco sugiere
Un `std::map<std::string, std::function<double(double, double)>>`: cada nombre de operación con una lambda que recibe dos números y devuelve el resultado.

Agregar una operación después es una línea: `ops["promedio"] = [](double a, double b) { ... };`.

Antes de llamar, buscá la operación con `find`: si no está, avisás. Si está, la llamás con `it->second(a, b)`.

`std::pow(a, b)` es la potencia: `a` elevado a la `b`.

#### Desafío
Armá un `std::map<std::string, std::function<double(double, double)>>` con las
operaciones `suma`, `resta`, `por`, `potencia` e `hipotenusa`, y agregá `promedio`
después de crear el map. Cada línea de la entrada es `operacion a b`: ejecutala o
avisá que no existe. Al final, listá las operaciones.

**Para superarla:**
- Las operaciones son lambdas guardadas en el map.
- Agregar una operación no cambia el bucle principal.

#### Pasos
1. `std::map<std::string, std::function<double(double, double)>> ops = { ... };` con `suma`, `resta`, `por`, `potencia` (`std::pow`) e `hipotenusa` (`std::hypot`), cada una como lambda.
2. Después: `ops["promedio"] = [](double a, double b) { return (a + b) / 2; };`.
3. Leé `nombre a b`. `auto it = ops.find(nombre);`. Si no está, `nombre << ": no existe"`; si está, `nombre << "(" << a << ", " << b << ") = " << it->second(a, b)`.
4. Al final, `"Operaciones:"` y cada nombre.
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <cmath>
#include <functional>
#include <iostream>
#include <map>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
suma 3 4
potencia 2 10
hipotenusa 3 4
raiz 9 0
promedio 7 10
```

#### Salida esperada
```
suma(3, 4) = 7
potencia(2, 10) = 1024
hipotenusa(3, 4) = 5
raiz: no existe
promedio(7, 10) = 8.5
Operaciones: hipotenusa por potencia promedio resta suma
```

#### Solución
```cpp
// Mision 2 - La calculadora de comandos: un map de texto a std::function.
#include <cmath>
#include <functional>
#include <iostream>
#include <map>
#include <string>

int main()
{
    std::map<std::string, std::function<double(double, double)>> ops = {
        {"suma", [](double a, double b) { return a + b; }},
        {"resta", [](double a, double b) { return a - b; }},
        {"por", [](double a, double b) { return a * b; }},
        {"potencia", [](double a, double b) { return std::pow(a, b); }},
        {"hipotenusa", [](double a, double b) { return std::hypot(a, b); }},
    };
    ops["promedio"] = [](double a, double b) { return (a + b) / 2; };     // se agregan en cualquier momento

    std::string nombre;
    double a = 0, b = 0;
    while (std::cin >> nombre >> a >> b) {
        auto it = ops.find(nombre);
        if (it == ops.end()) {
            std::cout << nombre << ": no existe\n";
        } else {
            std::cout << nombre << "(" << a << ", " << b << ") = " << it->second(a, b) << "\n";
        }
    }
    std::cout << "Operaciones:";
    for (const auto& [n, f] : ops) {
        std::cout << " " << n;
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
La calculadora le saca las cuentas del guiso. Oto la cuelga al lado del cucharón.

#### Imagen
- Una calculadora de bronce con palancas rotuladas «suma», «resta», «por» y «potencia», sobre la mesada de la cocina.
- Oto tira de una palanca; Bron anota el resultado.

### Micro-misión R04-N06-P6 · El bus de eventos

```meta
lugar: La sala de control de la Biblioteca
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R04-N06-M3
```

#### Escena
Lima arma un tablero de avisos: cuando pasa algo, suenan las campanas que estén conectadas.
—Y si una campana molesta, la desenchufamos sin tocar las otras.

#### Gheco sugiere
Un **bus de eventos** avisa a todos los que se anotaron a un evento.

- `suscribir(evento, funcion)` guarda la función en `eventos_[evento][id]`, con un número nuevo (`id`), y lo devuelve. Ese número es como el ticket para desanotarse.
- `desuscribir` borra ese `id` con `erase`.
- Cuando llega un evento, recorrés las funciones anotadas a ese evento y llamás a cada una.

#### Desafío
Escribí `class Eventos` donde `suscribir(evento, funcion)` devuelve un número de
suscripción y `desuscribir(evento, numero)` la quita. Guardá las funciones en un
`std::map<std::string, std::map<int, std::function<...>>>`. Suscribí: los puntos
(suman la moneda), un festejo (`¡+N!`) y los logros (al vencer un jefe). Cada línea
de la entrada es `evento dato`; el evento especial `silencio` desuscribe el festejo.
Al final, puntos y logros.

**Para superarla:**
- `suscribir` devuelve un identificador y `desuscribir` lo usa.
- Quien emite no sabe quién escucha.

#### Pasos
1. `class Eventos` con `using Oyente = std::function<void(const std::string&)>;`, `int siguiente_ = 1;` y `std::map<std::string, std::map<int, Oyente>> oyentes_;`.
2. `suscribir(evento, f)`: `int id = siguiente_++;`, `oyentes_[evento][id] = std::move(f);` y `return id;`. `desuscribir(evento, id)` → `oyentes_[evento].erase(id);`.
3. `emitir(evento, dato)`: llamá a cada oyente de ese evento con `f(dato)`.
4. En `main`: suscribí la suma de puntos (`[&puntos]` con `std::stoi(d)`), el festejo (guardá su id) y los logros del jefe (`[&logros]`).
5. Leé `evento dato`: con `"silencio"`, desuscribí el festejo, `"  (sin festejos)"` y `continue;`. Si no, `bus.emitir(evento, dato);`.
6. Al final: `"Puntos: " << puntos << ", logros: " << logros`. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <functional>
#include <iostream>
#include <map>
#include <string>
#include <utility>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
moneda 10
moneda 5
jefe Autómata
silencio x
moneda 20
jefe Quimera
```

#### Salida esperada
```
  ¡+10!
  ¡+5!
  logro: venciste a Autómata
  (sin festejos)
  logro: venciste a Quimera
Puntos: 35, logros: 2
```

#### Solución
```cpp
// Mision 3 - El bus de eventos del juego: suscribir y desuscribir.
#include <functional>
#include <iostream>
#include <map>
#include <string>
#include <utility>

class Eventos {
public:
    using Oyente = std::function<void(const std::string&)>;

    int suscribir(const std::string& evento, Oyente f)
    {
        int id = siguiente_++;
        oyentes_[evento][id] = std::move(f);
        return id;
    }

    void desuscribir(const std::string& evento, int id) { oyentes_[evento].erase(id); }

    void emitir(const std::string& evento, const std::string& dato)
    {
        for (auto& [id, f] : oyentes_[evento]) {
            f(dato);
        }
    }

private:
    int siguiente_ = 1;
    std::map<std::string, std::map<int, Oyente>> oyentes_;
};

int main()
{
    Eventos bus;
    int puntos = 0;
    int logros = 0;
    bus.suscribir("moneda", [&puntos](const std::string& d) { puntos += std::stoi(d); });
    int festejo = bus.suscribir("moneda", [](const std::string& d) { std::cout << "  ¡+" << d << "!\n"; });
    bus.suscribir("jefe", [&logros](const std::string& quien) { logros++; std::cout << "  logro: venciste a " << quien << "\n"; });

    std::string evento, dato;
    while (std::cin >> evento >> dato) {
        if (evento == "silencio") {
            bus.desuscribir("moneda", festejo);
            std::cout << "  (sin festejos)\n";
            continue;
        }
        bus.emitir(evento, dato);
    }
    std::cout << "Puntos: " << puntos << ", logros: " << logros << "\n";
    return 0;
}
```

#### Al superarla
Las campanas suenan cuando tienen que sonar y la del festejo se calla justo a tiempo. Lima respira aliviada.

#### Imagen
- Un tablero de bronce con campanas conectadas por cables a palancas, una campana desenchufada colgando.
- Lima desenchufa la campana; Bron se tapa los oídos.

### Encargo R04-N06-E1 · Las reglas de descuento

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Un comercio aplica, en orden, las reglas de descuento que correspondan: "socio 10%"
(si es socio), "miércoles 2x" (15% si es miércoles y lleva 2 o más artículos) y
"compra grande −$500" (si el total original es de $10000 o más). Cada regla es un
struct con un nombre y dos `std::function`: una condición y el descuento. Cada línea
de la entrada es `total articulos si|no dia`; mostrá las reglas aplicadas y el
total final.

#### Criterio de aprobación

- Las reglas están en un vector y se aplican en orden.
- Agregar una regla no cambia el bucle.

#### Entrada de ejemplo

```
8000 1 si lunes
12000 3 no miercoles
15000 2 si miercoles
500 1 no sabado
```

#### Salida esperada

```
$8000.00: [socio 10%] -> $7200.00
$12000.00: [miércoles 2x] [compra grande -$500] -> $9700.00
$15000.00: [socio 10%] [miércoles 2x] [compra grande -$500] -> $10975.00
$500.00: -> $500.00
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Las reglas de descuento: una lista de std::function que se aplican en orden.
#include <functional>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

struct Compra {
    double total = 0;
    int articulos = 0;
    bool socio = false;
    std::string dia;
};

struct Regla {
    std::string nombre;
    std::function<bool(const Compra&)> aplica;
    std::function<double(double)> descuento;
};

int main()
{
    const std::vector<Regla> reglas = {
        {"socio 10%", [](const Compra& c) { return c.socio; }, [](double t) { return t * 0.9; }},
        {"miércoles 2x", [](const Compra& c) { return c.dia == "miercoles" && c.articulos >= 2; }, [](double t) { return t * 0.85; }},
        {"compra grande -$500", [](const Compra& c) { return c.total >= 10000; }, [](double t) { return t - 500; }},
    };
    std::cout << std::fixed << std::setprecision(2);
    Compra c;
    std::string socio;
    while (std::cin >> c.total >> c.articulos >> socio >> c.dia) {
        c.socio = (socio == "si");
        double final = c.total;
        std::cout << "$" << c.total << ":";
        for (const auto& r : reglas) {
            if (r.aplica(c)) {
                final = r.descuento(final);
                std::cout << " [" << r.nombre << "]";
            }
        }
        std::cout << " -> $" << final << "\n";
    }
    return 0;
}
```

#### Pruebas

##### Socio con compra grande sin miércoles
```entrada
20000 1 si martes
```
```salida
$20000.00: [socio 10%] [compra grande -$500] -> $17500.00
```

##### Miércoles con un solo artículo
```entrada
5000 1 no miercoles
```
```salida
$5000.00: -> $5000.00
```

##### Justo 10000
```entrada
10000 1 no lunes
```
```salida
$10000.00: [compra grande -$500] -> $9500.00
```

### Prueba del sello

#### ¿Qué es un functor?

Un objeto de una clase con `operator()`: se llama como una función y puede guardar estado.

#### ¿Qué relación hay entre una lambda y un functor?

Una lambda es un functor que el compilador escribe por vos; sus capturas son los miembros.

#### ¿Qué puede guardar un `std::function<int(int)>`?

Cualquier cosa que se llame con un `int` y devuelva un `int`: una función, una lambda o un functor.

#### ¿Qué pasa si llamás a un `std::function` vacío?

Lanza `std::bad_function_call`.

#### ¿Para qué sirve un bus de eventos?

Para que distintas partes del programa reaccionen a un evento sin conocerse entre sí.

### Soluciones (docente)

Material original: `11-STL/07-Functores-Lambdas` y `09-Functional`, con el ejercicio de desuscribir resuelto.

## R04-N07 · Vistas y ranges

```meta
tipo: tema
padre: R04-N06
precio: 10
criatura: troll
temas: func.streams
```

### Crónica

En la sala de lectura nadie se lleva los libros: se usa un **lente**. Apuntás el lente a una página y leés sin copiarla. Y los lentes se encadenan: uno que solo muestra los mapas, otro que solo deja ver los títulos, otro que solo deja ver los tres primeros.

Bron se pone tres lentes juntos, para probar, y lo único que ve es el título del tercer mapa. Lima dice que es exactamente lo que tenía que ver.

—Un lente no es dueño de nada —advierte {mentor}—. Si alguien se lleva el libro mientras mirás, el lente muestra el vacío. Pero bien usados, te ahorran copiar bibliotecas enteras.

### Objetivos

Usar **vistas** que miran datos sin copiarlos: `std::string_view` para textos y
`std::span` para secuencias; usar los algoritmos de `std::ranges` con proyecciones;
y encadenar **views** perezosas (`filter`, `transform`, `take`, `drop`, `reverse`,
`iota`, `keys`) con `|`.

### Antes de empezar

- Textos, lambdas y algoritmos (ramas 3 y 4).
- Iteradores (Iteradores).

### Explicación

#### `std::string_view`: mirar un texto sin copiarlo
Un `std::string_view` (de `<string_view>`) es un par "dónde empieza, cuánto mide"
que **mira** un texto de otro. Como parámetro acepta `std::string`, literales
`"..."` y pedazos de texto, **sin copiar**:
```cpp
int contar_vocales(std::string_view s);
contar_vocales(nombre);          // un std::string
contar_vocales("murciélago");    // un literal: sin crear un std::string
```
Tiene casi todo lo de `std::string` para leer (`size`, `find`, `substr`, `[]`,
`starts_with`), y su `substr` **no copia**. Además, `remove_prefix(n)` y
`remove_suffix(n)` achican la vista (no el texto).

#### `std::span<T>`: lo mismo para secuencias
Un `std::span` (de `<span>`) mira una secuencia **contigua** de elementos: un
`vector`, un `array` o un pedazo de ellos.
```cpp
int suma(std::span<const int> datos);    // lee (const)
void normalizar(std::span<double> datos); // puede modificar lo que mira
suma(v);   suma(arr);   suma(std::span(v).subspan(2, 3));   std::span(v).first(3);
```

#### La regla de oro de las vistas
Una vista **no es dueña**: si el dato original muere, la vista queda colgando.
- Usalas **como parámetros** (ahí son perfectas: el dato vive mientras dura la
  llamada).
- **No** las guardes más allá de la vida del dato.
- **Nunca** devuelvas una vista a una variable local ni la hagas a partir de un
  `std::string` temporal.

#### `std::ranges`: algoritmos que reciben el contenedor
Desde C++20, casi todos los algoritmos tienen una versión en `std::ranges` que
recibe el contenedor entero y acepta una **proyección** (qué campo comparar):
```cpp
std::ranges::sort(horda);                                  // en vez de sort(begin, end)
std::ranges::sort(horda, {}, &Enemigo::vida);              // ordenar por el campo vida
std::ranges::sort(gremio, std::ranges::greater{}, &Artifice::nivel);   // de mayor a menor
std::ranges::find(gremio, "vapor", &Artifice::taller);     // buscar por un campo
std::ranges::count_if(v, pred);
```

#### Views: transformaciones perezosas y encadenables
Una **view** (de `<ranges>`) es una "receta" que se aplica **recién al recorrer**,
sin crear contenedores intermedios. Se encadenan con `|` y se leen de izquierda a
derecha:
```cpp
auto nombres = horda
    | std::views::filter([](const Enemigo& e) { return e.vivo(); })
    | std::views::transform([](const Enemigo& e) { return e.nombre; });
for (const auto& n : nombres) { ... }       // recién acá se filtra y transforma
```
| View | Qué hace |
|---|---|
| `std::views::filter(pred)` | deja pasar los que cumplen |
| `std::views::transform(f)` | cambia cada uno por `f(x)` |
| `std::views::take(n)` / `drop(n)` | los primeros `n` / saltea los primeros `n` |
| `std::views::reverse` | al revés |
| `std::views::iota(a, b)` | los números de `a` a `b - 1` (sin guardarlos) |
| `std::views::keys` / `values` | las claves / los valores de un `map` |

Las views también **miran**: el contenedor tiene que seguir vivo mientras las
usás. Para guardar el resultado, recorrelo y cargá un vector.

> **Si venís de C.** `string_view` y `span` son lo que en C era "puntero + largo",
> pero con tipos y con todos los métodos. Las views no tienen equivalente: en C
> cada paso era un bucle y un array intermedio.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Vistas: string_view y span miran datos sin copiarlos; ranges los encadenan.
 */
#include <algorithm>
#include <iostream>
#include <map>
#include <ranges>
#include <span>
#include <string>
#include <string_view>
#include <vector>

// Acepta std::string, literales y pedazos de texto, sin copiar nada.
int contar_vocales(std::string_view s)
{
    int n = 0;
    for (char c : s) {
        if (std::string_view("aeiouAEIOU").find(c) != std::string_view::npos) {
            n++;
        }
    }
    return n;
}

// Acepta vector, array o un pedazo de ellos.
int suma(std::span<const int> datos)
{
    int total = 0;
    for (int x : datos) {
        total += x;
    }
    return total;
}

struct Enemigo {
    std::string nombre;
    int vida;
    bool vivo() const { return vida > 0; }
};

int main()
{
    std::string nombre = "Lima de la Ciudadela";
    std::cout << "vocales: " << contar_vocales(nombre) << " y " << contar_vocales("murciélago") << "\n";
    std::string_view sv = nombre;
    std::cout << "el apellido, sin copiar: " << sv.substr(8) << "\n";

    std::vector<int> v = {1, 2, 3, 4, 5, 6, 7, 8};
    std::cout << "suma de todo: " << suma(v) << ", del medio: " << suma(std::span(v).subspan(2, 3)) << "\n";

    // ranges: algoritmos que reciben el contenedor entero
    std::vector<Enemigo> horda = {{"orco", 55}, {"slime", 0}, {"goblin", 35}, {"rata", 8}, {"troll", 90}};
    std::ranges::sort(horda, {}, &Enemigo::vida);        // ordenar POR un campo (proyeccion)
    std::cout << "por vida:";
    for (const auto& e : horda) {
        std::cout << " " << e.nombre;
    }
    std::cout << "\n";

    // views: transformaciones PEREZOSAS y encadenables con |
    auto vivos_fuertes = horda
        | std::views::filter([](const Enemigo& e) { return e.vivo(); })
        | std::views::filter([](const Enemigo& e) { return e.vida >= 30; })
        | std::views::transform([](const Enemigo& e) { return e.nombre; });
    std::cout << "vivos con 30 o más:";
    for (const auto& n : vivos_fuertes) {                // recien aca se hace el trabajo
        std::cout << " " << n;
    }
    std::cout << "\n";

    std::cout << "cuadrados de los pares del 1 al 20, los 4 primeros:";
    for (int x : std::views::iota(1, 21)
                     | std::views::filter([](int n) { return n % 2 == 0; })
                     | std::views::transform([](int n) { return n * n; })
                     | std::views::take(4)) {
        std::cout << " " << x;
    }
    std::cout << "\n";

    std::map<std::string, int> oro = {{"Bron", 12}, {"Lima", 50}, {"Lyn", 30}};
    std::cout << "héroes:";
    for (const auto& n : std::views::keys(oro)) {
        std::cout << " " << n;
    }
    std::cout << " | al revés:";
    for (int x : v | std::views::reverse | std::views::drop(5)) {
        std::cout << " " << x;
    }
    std::cout << "\n";
    return 0;
}
```

### Salida esperada

```
vocales: 9 y 4
el apellido, sin copiar: la Ciudadela
suma de todo: 36, del medio: 12
por vida: slime rata goblin orco troll
vivos con 30 o más: goblin orco troll
cuadrados de los pares del 1 al 20, los 4 primeros: 4 16 36 64
héroes: Bron Lima Lyn | al revés: 3 2 1
```

### ¿Para qué sirve?

Las vistas se usan en todo código que procesa muchos datos sin querer copiarlos: analizadores de archivos de texto y logs, lectores de protocolos de red, motores de juegos que pasan pedazos de arrays de vértices, procesamiento de audio. Los ranges hacen que las consultas sobre colecciones ("los 5 clientes con más compras que viven en La Rioja") se escriban como se piensan, en una línea que se lee de izquierda a derecha.

### Errores habituales

**Troll: devolver una vista de algo local.** No hay aviso con `-Wall`: el programa
compila y lee memoria liberada. El sanitizador lo encuentra:
```
==3314202==ERROR: AddressSanitizer: heap-use-after-free on address 0x502000000018
```

**Troll: una vista de un temporal.**
`std::string_view sv = std::string("hola") + "!";` mira un texto que muere al final
de esa misma línea.

**Troll: la vista de un vector que después crece.** Un `span` a un vector que hace
`push_back` puede quedar mirando la memoria vieja.

**Ogro: pensar que la view ya hizo el trabajo.** Una view no calcula nada hasta que
se recorre; si la recorrés dos veces, calcula dos veces.

**Goblin: `string_view` no termina en `'\0'`.** Si una función vieja de C necesita
un texto terminado en cero, `sv.data()` no sirve: pasale un `std::string(sv)`.

### Micro-misión R04-N07-P1 · Primero filtrar, después mirar

```meta
lugar: La sala de lectura
personajes: Bron, Lima
carta: Views | v | std::views::filter(cond) | std::views::transform(f) · se aplican EN ORDEN, sin copiar nada · el orden cambia el resultado
recompensa: xp 15, oro 15
```

#### Escena
En la sala de lectura se encadenan lentes: uno que deja ver solo los capítulos pares, otro que duplica el número de página. Bron los puso al revés: primero duplica y después filtra, y todos los números le quedan pares.

#### Gheco sugiere
Las **vistas** (`std::views`, de `<ranges>`) son lentes que se ponen sobre un contenedor sin copiarlo. Se encadenan con `|`, de izquierda a derecha:

- `std::views::filter(regla)` deja pasar solo los que cumplen;
- `std::views::transform(regla)` cambia cada uno.

```cpp
auto lente = v | std::views::filter(es_impar) | std::views::transform(triple);
```

El orden importa: primero se filtra y después se transforma lo que quedó.

#### Desafío
Ordená los lentes.

#### Pasos
1. Primero se duplica y después se filtran los pares, así que quedan todos.
2. Invertí el orden: primero `std::views::filter(...)` y después `std::views::transform(...)`.
3. Tocá **Ejecutar**. Tiene que salir `Paginas: 4 8 12`.

#### Código inicial
```cpp
#include <iostream>
#include <ranges>
#include <vector>

int main()
{
    std::vector<int> capitulos = {1, 2, 3, 4, 5, 6};
    auto lente = capitulos | std::views::transform([](int c) { return c * 2; })
                           | std::views::filter([](int c) { return c % 2 == 0; });
    std::cout << "Paginas:";
    for (int p : lente) {
        std::cout << " " << p;
    }
    std::cout << "\n";
    return 0;
}
```

#### Salida esperada
```
Paginas: 4 8 12
```

#### Solución
```cpp
#include <iostream>
#include <ranges>
#include <vector>

int main()
{
    std::vector<int> capitulos = {1, 2, 3, 4, 5, 6};
    auto lente = capitulos | std::views::filter([](int c) { return c % 2 == 0; })
                           | std::views::transform([](int c) { return c * 2; });
    std::cout << "Paginas:";
    for (int p : lente) {
        std::cout << " " << p;
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Cuatro, ocho, doce: solo los pares, duplicados. Lima dice que es exactamente lo que tenía que ver.

#### Imagen
- Tres lentes de bronce encadenados frente a un libro abierto.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) mira a través de los lentes.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) cambia el orden de dos lentes.

### Micro-misión R04-N07-P2 · Los tres mejores

```meta
lugar: La sala de lectura
personajes: Lyn, Bron
carta: ranges::sort con proyección | std::ranges::sort(v, std::greater{}, &Marca::puntos) ordena por ese campo · std::views::take(3) mira los tres primeros
recompensa: xp 15, oro 15
```

#### Escena
Lyn quiere el podio de la carrera: los tres con más puntos. Bron ordena por puntos, pero de menor a mayor, y en el podio quedan los últimos.

#### Gheco sugiere
`std::ranges::sort` es un `sort` más cómodo: recibe el contenedor entero, un comparador y una **proyección** (qué campo mirar):

```cpp
std::ranges::sort(alumnos, std::less{}, &Alumno::edad);
```

`std::less{}` ordena de menor a mayor y `std::greater{}`, de mayor a menor.

`tabla | std::views::take(3)` mira solo los **tres primeros** elementos, sin copiar nada.

#### Desafío
Ordená de mayor a menor.

#### Pasos
1. `std::less{}` ordena de menor a mayor.
2. Cambialo por `std::greater{}`.
3. Tocá **Ejecutar**. Tiene que empezar con `Lyn 340`.

#### Código inicial
```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <ranges>
#include <string>
#include <vector>

struct Marca {
    std::string nombre;
    int puntos;
};

int main()
{
    std::vector<Marca> tabla = {{"Bron", 120}, {"Lyn", 340}, {"Lima", 210}, {"Oto", 95}, {"Tesla", 300}};
    std::ranges::sort(tabla, std::less{}, &Marca::puntos);
    for (const Marca& m : tabla | std::views::take(3)) {
        std::cout << m.nombre << " " << m.puntos << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
Lyn 340
Tesla 300
Lima 210
```

#### Solución
```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <ranges>
#include <string>
#include <vector>

struct Marca {
    std::string nombre;
    int puntos;
};

int main()
{
    std::vector<Marca> tabla = {{"Bron", 120}, {"Lyn", 340}, {"Lima", 210}, {"Oto", 95}, {"Tesla", 300}};
    std::ranges::sort(tabla, std::greater{}, &Marca::puntos);
    for (const Marca& m : tabla | std::views::take(3)) {
        std::cout << m.nombre << " " << m.puntos << "\n";
    }
    return 0;
}
```

#### Al superarla
Lyn, Tesla y Lima en el podio. Tesla dice que corrió en contra de su voluntad.

#### Imagen
- Un podio de tres escalones de bronce.
- Lyn (mensajera de 19, alta, pecas, trenza rubia oscura, ropa de corredora azul y blanca, botas con resortes de bronce, cronómetro de bolsillo) en el escalón más alto.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) aplaude desde abajo.

### Micro-misión R04-N07-P3 · La cuenta regresiva

```meta
lugar: La sala de lectura
personajes: Bron, Tesla
carta: iota | std::views::iota(1, 6) da 1, 2, 3, 4, 5 (el 6 no entra) · | std::views::reverse los da vuelta
recompensa: xp 10, oro 10
```

#### Escena
Para cerrar la sala de lectura, la campana da una cuenta regresiva del 5 al 1. La de Bron arranca en 4: `iota(1, 5)` no incluye el 5.

#### Gheco sugiere
`std::views::iota(desde, hasta)` genera los números de `desde` hasta `hasta`, **sin incluir** `hasta`: `iota(1, 4)` es 1, 2, 3.

Con `| std::views::reverse` los recorre al revés.

#### Desafío
Hacé que la cuenta arranque en 5.

#### Pasos
1. `iota(1, 5)` llega hasta el 4: el final no se incluye.
2. Cambialo por `std::views::iota(1, 6)`.
3. Tocá **Ejecutar**. Tiene que salir `Cierre: 5 4 3 2 1`.

#### Código inicial
```cpp
#include <iostream>
#include <ranges>

int main()
{
    std::cout << "Cierre:";
    for (int n : std::views::iota(1, 5) | std::views::reverse) {
        std::cout << " " << n;
    }
    std::cout << "\n";
    return 0;
}
```

#### Salida esperada
```
Cierre: 5 4 3 2 1
```

#### Solución
```cpp
#include <iostream>
#include <ranges>

int main()
{
    std::cout << "Cierre:";
    for (int n : std::views::iota(1, 6) | std::views::reverse) {
        std::cout << " " << n;
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Cinco, cuatro, tres, dos, uno: la sala se cierra a tiempo. Lyn llega corriendo al «uno», como siempre.

#### Imagen
- Una campana sobre la puerta de la sala de lectura y un cartel con números del 5 al 1.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) tira de la cuerda de la campana.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) cierra la puerta.

### Micro-misión R04-N07-P4 · Partir sin copiar

```meta
lugar: La sala de lectura
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R04-N07-M1
```

#### Escena
En la sala de lectura llegan registros larguísimos separados por comas. Lima no quiere hacer copias.
—Mirá los pedazos sin cortar el papel. Y sacales los espacios de las puntas.

#### Gheco sugiere
`std::string_view` mira un pedazo de un texto **sin copiarlo**: es liviano, ideal para partir.

- `texto.find(sep, desde)` busca el separador desde una posición.
- `texto.substr(inicio, cantidad)`, en un `string_view`, devuelve otra vista, sin copiar.
- Los pedazos vacíos (dos separadores seguidos) también cuentan.

Para `recortar` espacios: `remove_prefix(n)` y `remove_suffix(n)` achican la vista por adelante o por atrás.

#### Desafío
Escribí `partir(std::string_view texto, char sep)`, que devuelve un
`std::vector<std::string_view>` con los pedazos (incluidos los vacíos entre dos
separadores seguidos), y `recortar(std::string_view)`, que quita los espacios de
las puntas con `remove_prefix`/`remove_suffix`. Cada línea de la entrada es un
registro separado por comas: mostrá cuántos campos tiene y cada uno recortado
entre corchetes.

**Para superarla:**
- Ninguna función copia texto: todo son vistas.
- El `std::string` de la línea sigue vivo mientras se usan las vistas.
- Contempla campos vacíos.

#### Pasos
1. `std::vector<std::string_view> partir(std::string_view texto, char sep)`: `inicio = 0` y un `while (true)`. `pos = texto.find(sep, inicio);` y `partes.push_back(texto.substr(inicio, pos - inicio));`. Si `pos == std::string_view::npos`, `break;`; si no, `inicio = pos + 1;`.
2. `std::string_view recortar(std::string_view s)`: mientras empiece con espacio, `s.remove_prefix(1);`; mientras termine con espacio, `s.remove_suffix(1);`.
3. En `main`: `std::string linea;` (el texto vive acá) y por cada línea `auto campos = partir(linea, ',');`.
4. Mostrá `campos.size() << " campos:"` y cada uno como `" [" << recortar(c) << "]"`.
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <iostream>
#include <string>
#include <string_view>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
Lima, artífice , 27
Bron,,guerrero
  solo  
```

#### Salida esperada
```
3 campos: [Lima] [artífice] [27]
3 campos: [Bron] [] [guerrero]
1 campos: [solo]
```

#### Solución
```cpp
// Mision 1 - Partir sin copiar: split con string_view.
#include <iostream>
#include <string>
#include <string_view>
#include <vector>

std::vector<std::string_view> partir(std::string_view texto, char sep)
{
    std::vector<std::string_view> partes;
    std::size_t inicio = 0;
    while (true) {
        std::size_t pos = texto.find(sep, inicio);
        partes.push_back(texto.substr(inicio, pos - inicio));
        if (pos == std::string_view::npos) {
            break;
        }
        inicio = pos + 1;
    }
    return partes;
}

std::string_view recortar(std::string_view s)
{
    while (!s.empty() && s.front() == ' ') {
        s.remove_prefix(1);
    }
    while (!s.empty() && s.back() == ' ') {
        s.remove_suffix(1);
    }
    return s;
}

int main()
{
    std::string linea;                                  // el texto VIVE aca: las vistas lo miran
    while (std::getline(std::cin, linea)) {
        auto campos = partir(linea, ',');
        std::cout << campos.size() << " campos:";
        for (auto c : campos) {
            std::cout << " [" << recortar(c) << "]";
        }
        std::cout << "\n";
    }
    return 0;
}
```

#### Al superarla
Los registros quedan separados y limpios, y el papel sigue entero. Lima lo dobla y lo guarda.

#### Imagen
- Un papel largo en una mesa de lectura con marcos de bronce que señalan pedazos sin cortarlo.
- Lima acomoda un marco sobre el papel; Bron lee entre corchetes.

### Micro-misión R04-N07-P5 · Normalizar con span

```meta
lugar: La sala de lectura
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R04-N07-M2
```

#### Escena
Tesla compara lecturas de distintos sensores y quiere todas en la misma escala.
—Una sola función. Que sirva para un vector, para un array y para un pedazo.

#### Gheco sugiere
`std::span<double>` (de `<span>`) mira un bloque de elementos seguidos, sin importar de dónde vienen: un vector, un `std::array` o una parte de ellos. La función no necesita saber cuál.

Para normalizar, buscá el mayor (`std::ranges::max`) y dividí cada valor por él (cuidado si el mayor es 0).

`mostrar` recibe `std::span<const double>`: con `const`, promete que no cambia nada.

#### Desafío
Escribí `normalizar(std::span<double>)`, que divide cada valor por el mayor
(si el mayor es 0, no hace nada), y `mostrar(std::span<const double>)`.
Normalizá un `vector` de lecturas de un sensor, un `std::array` de viento y solo los
**3 primeros** de otro vector (con `std::span(v).first(3)`). Todo con 2 decimales.

**Para superarla:**
- Las mismas funciones sirven para `vector` y `array`.
- La versión que modifica recibe `span<double>` y la que lee `span<const double>`.

#### Pasos
1. `void normalizar(std::span<double> datos)`: si está vacío o el mayor (`*std::max_element(...)`) es 0, no hagas nada. Si no, dividí cada uno (`for (double& x : datos)`).
2. `void mostrar(std::span<const double> datos)` → cada valor con un espacio.
3. En `main`: `std::fixed << std::setprecision(2)`. `std::vector<double> sensor = {12, 30, 24, 6, 15};` y `std::array<double, 4> viento = {3, 9, 18, 36};`. Normalizá y mostrá los dos.
4. `std::vector<double> temps = {10, 20, 40, 5, 8};` y `normalizar(std::span(temps).first(3));`. Mostralo entero.
5. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <array>
#include <iomanip>
#include <iostream>
#include <span>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Salida esperada
```
sensor: 0.40 1.00 0.80 0.20 0.50
viento: 0.08 0.25 0.50 1.00
temps (3 primeros): 0.25 0.50 1.00 5.00 8.00
```

#### Solución
```cpp
// Mision 2 - Normalizar lecturas con span: la funcion no sabe si es vector o array.
#include <algorithm>
#include <array>
#include <iomanip>
#include <iostream>
#include <span>
#include <vector>

void normalizar(std::span<double> datos)
{
    if (datos.empty()) {
        return;
    }
    double mayor = *std::max_element(datos.begin(), datos.end());
    if (mayor == 0) {
        return;
    }
    for (double& x : datos) {
        x /= mayor;
    }
}

void mostrar(std::span<const double> datos)
{
    for (double x : datos) {
        std::cout << " " << x;
    }
    std::cout << "\n";
}

int main()
{
    std::cout << std::fixed << std::setprecision(2);
    std::vector<double> sensor = {12, 30, 24, 6, 15};
    std::array<double, 4> viento = {3, 9, 18, 36};
    normalizar(sensor);
    normalizar(viento);
    std::cout << "sensor:";
    mostrar(sensor);
    std::cout << "viento:";
    mostrar(viento);
    std::vector<double> temps = {10, 20, 40, 5, 8};
    normalizar(std::span(temps).first(3));              // solo los 3 primeros
    std::cout << "temps (3 primeros):";
    mostrar(temps);
    return 0;
}
```

#### Al superarla
Todas las lecturas quedan entre 0 y 1. Tesla las pone una al lado de la otra y por fin se pueden comparar.

#### Imagen
- Tres medidores de bronce distintos con agujas que apuntan a la misma escala del 0 al 1.
- Tesla compara los medidores con el visor; Bron ajusta una aguja.

### Micro-misión R04-N07-P6 · Consultas al Gremio

```meta
lugar: La sede del gremio
personajes: Bron, Gheco, Lyn
recompensa: xp 10, monedas 4
antes: R04-N07-M3
```

#### Escena
El Gremio le pide a Lyn varias listas de sus artífices para repartir invitaciones.
—Los mejores, los relojeros, cuántos aprendices… ¡Y no me copies la lista para cada pregunta!

#### Gheco sugiere
Consultas sobre la tabla con `ranges`:

- ordenar por nivel con una proyección: `std::ranges::sort(v, std::greater{}, &Artifice::nivel)`;
- las vistas `views::take(n)` (los primeros n), `views::filter` y `views::transform`, sin copiar nada;
- buscar por un campo: `std::ranges::find(v, "vapor", &Artifice::taller)`.

#### Desafío
Cada línea trae un artífice: `nombre taller nivel`. Ordenalos de mayor a menor
nivel con `std::ranges::sort` y una proyección. Con views, mostrá: los 3 de mayor
nivel (`take`), los nombres del taller de "relojes" (`filter` + `transform`),
cuántos aprendices hay (nivel menor que 3, con `std::ranges::count_if`) y el primero
del taller de "vapor" (con `std::ranges::find` y una proyección).

**Para superarla:**
- Usa proyecciones (`&Artifice::nivel`, `&Artifice::taller`).
- Encadena views con `|`.

#### Pasos
1. `struct Artifice { std::string nombre; std::string taller; int nivel = 0; };` y leelos.
2. `std::ranges::sort(gremio, std::ranges::greater{}, &Artifice::nivel);`.
3. Los 3 primeros: `gremio | std::views::take(3)` → `nombre << "(" << nivel << ")"`.
4. Los de relojes: `gremio | std::views::filter([](const Artifice& x) { return x.taller == "relojes"; }) | std::views::transform([](const Artifice& x) { return x.nombre; })`.
5. `std::ranges::count_if(gremio, [](const Artifice& x) { return x.nivel < 3; })` y `std::ranges::find(gremio, "vapor", &Artifice::taller)`. Copiá los títulos de la salida.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <ranges>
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
Lima relojes 5
Bron vapor 7
Lyn relojes 2
Oto vapor 3
Tesla faros 10
Ana relojes 1
```

#### Salida esperada
```
Los 3 de mayor nivel: Tesla(10) Bron(7) Lima(5)
Del taller de relojes: Lima Lyn Ana
Aprendices: 2
El de más nivel en vapor: Bron
```

#### Solución
```cpp
// Mision 3 - Consultas con ranges sobre la tabla de artifices.
#include <algorithm>
#include <iostream>
#include <ranges>
#include <string>
#include <vector>

struct Artifice {
    std::string nombre;
    std::string taller;
    int nivel = 0;
};

int main()
{
    std::vector<Artifice> gremio;
    Artifice a;
    while (std::cin >> a.nombre >> a.taller >> a.nivel) {
        gremio.push_back(a);
    }
    std::ranges::sort(gremio, std::ranges::greater{}, &Artifice::nivel);

    std::cout << "Los 3 de mayor nivel:";
    for (const auto& x : gremio | std::views::take(3)) {
        std::cout << " " << x.nombre << "(" << x.nivel << ")";
    }
    std::cout << "\n";

    std::cout << "Del taller de relojes:";
    for (const auto& n : gremio
                             | std::views::filter([](const Artifice& x) { return x.taller == "relojes"; })
                             | std::views::transform([](const Artifice& x) { return x.nombre; })) {
        std::cout << " " << n;
    }
    std::cout << "\n";

    auto aprendices = std::ranges::count_if(gremio, [](const Artifice& x) { return x.nivel < 3; });
    auto primero_vapor = std::ranges::find(gremio, "vapor", &Artifice::taller);
    std::cout << "Aprendices: " << aprendices << "\n";
    if (primero_vapor != gremio.end()) {
        std::cout << "El de más nivel en vapor: " << primero_vapor->nombre << "\n";
    }
    return 0;
}
```

#### Al superarla
Lyn sale con las listas en el bolso y ninguna se repite. Los aprendices reciben su invitación primero.

#### Imagen
- Un tablero del Gremio con fichas de artífices ordenadas por nivel, algunas resaltadas con luz cian.
- Lyn mete invitaciones en el bolso; Bron le dicta nombres.

### Encargo R04-N07-E1 · El log del servidor

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Cada línea de un log tiene la forma `[NIVEL] mensaje` (o está rota). Escribí
`analizar(std::string_view)`, que separa el nivel y el mensaje (las líneas sin
corchetes van con nivel `?`). Mostrá cuántas líneas hay de cada nivel y, con views,
los mensajes de los `ERROR`.

#### Criterio de aprobación

- El análisis usa `string_view` y solo copia al guardar el resultado.
- Los errores se listan con `filter` + `transform`.

#### Entrada de ejemplo

```
[INFO] servidor iniciado
[ERROR] no se pudo abrir la base
[WARN] memoria al 80%
línea rota sin nivel
[INFO] 12 usuarios conectados
[ERROR] tiempo agotado en /pedidos
```

#### Salida esperada

```
?: 1
ERROR: 2
INFO: 2
WARN: 1
Errores:
  no se pudo abrir la base
  tiempo agotado en /pedidos
```

#### Solución de referencia

```cpp
// Encargo del Gremio - El log del servidor: analizar lineas con string_view y ranges.
#include <algorithm>
#include <iostream>
#include <map>
#include <ranges>
#include <string>
#include <string_view>
#include <vector>

struct Entrada {
    std::string nivel;
    std::string mensaje;
};

Entrada analizar(std::string_view linea)
{
    std::size_t abre = linea.find('[');
    std::size_t cierra = linea.find(']');
    if (abre == std::string_view::npos || cierra == std::string_view::npos || cierra < abre) {
        return {"?", std::string(linea)};
    }
    std::string_view resto = linea.substr(cierra + 1);
    while (!resto.empty() && resto.front() == ' ') {
        resto.remove_prefix(1);
    }
    return {std::string(linea.substr(abre + 1, cierra - abre - 1)), std::string(resto)};
}

int main()
{
    std::vector<Entrada> log;
    std::string linea;
    while (std::getline(std::cin, linea)) {
        log.push_back(analizar(linea));
    }
    std::map<std::string, int> por_nivel;
    for (const auto& e : log) {
        por_nivel[e.nivel]++;
    }
    for (const auto& [nivel, n] : por_nivel) {
        std::cout << nivel << ": " << n << "\n";
    }
    std::cout << "Errores:\n";
    for (const auto& m : log
                             | std::views::filter([](const Entrada& e) { return e.nivel == "ERROR"; })
                             | std::views::transform([](const Entrada& e) { return e.mensaje; })) {
        std::cout << "  " << m << "\n";
    }
    return 0;
}
```

#### Pruebas

##### Sin errores
```entrada
[INFO] todo bien
[WARN] cuidado
```
```salida
INFO: 1
WARN: 1
Errores:
```

##### Corchetes raros
```entrada
[] vacío
[ERROR]sin espacio
ERROR sin corchetes
```
```salida
: 1
?: 1
ERROR: 1
Errores:
  sin espacio
```

### Prueba del sello

#### ¿Qué ventaja tiene recibir `std::string_view` en vez de `const std::string&`?

Acepta también literales y pedazos de texto sin crear un `std::string` (sin copiar).

#### ¿Cuál es la regla de oro de las vistas?

Que no son dueñas: el dato que miran tiene que seguir vivo mientras se usan.

#### ¿Qué hace `std::ranges::sort(v, {}, &Enemigo::vida)`?

Ordena el vector comparando el campo `vida` de cada enemigo.

#### ¿Cuándo se ejecuta el trabajo de `v | std::views::filter(f)`?

Recién al recorrer el resultado: las views son perezosas.

#### ¿Qué da `std::views::iota(1, 5)`?

Los números 1, 2, 3 y 4, sin guardarlos en ningún contenedor.

### Soluciones (docente)

Material original: `11-STL/08-StringView-Span` y `11-Ranges`. `std::ranges::to` (C++23) no está en g++ 13, por eso los resultados se recorren con `for`.

## R04-N08 · Un contenedor propio

```meta
tipo: tema
padre: R04-N07
precio: 10
criatura: orco
temas: poo.genericos
usa: func.iteradores
```

### Crónica

En el taller de la Biblioteca, Lima fabricó un estante raro: circular, donde el libro nuevo empuja al más viejo fuera del estante. Nadie sabía cómo catalogarlo… hasta que le puso un **dedo de bronce** que sabía recorrerlo.

Bron le pregunta para qué le sirve un estante que tira libros. Lima le muestra el registro de la caldera: solo importan las últimas cien lecturas, y el estante guarda exactamente esas. Bron se queda callado; Lima lo anota como una victoria.

—No hace falta que la Biblioteca conozca tu estante —dice {mentor}—. Si le das un dedo que sepa avanzar y mostrar, todas las herramientas de la Biblioteca funcionan con él. Gratis.

### Objetivos

Escribir un contenedor propio (una plantilla de clase) con un **iterador**
mínimo, para que funcionen con él el `for` de rango y todos los algoritmos de la
biblioteca; y reutilizar los iteradores de un contenedor interno cuando alcanza.

### Antes de empezar

- Plantillas e iteradores (nodos anteriores).
- Operadores para tus clases (rama 2).

### Explicación

#### La idea que atraviesa la biblioteca
Los **contenedores** guardan, los **iteradores** recorren y los **algoritmos**
operan sobre rangos de iteradores. Un algoritmo como `std::accumulate` no sabe si
le pasás un `vector` o tu propio contenedor: solo usa `*`, `++` y `!=`. Así que
**si tu contenedor da iteradores válidos, toda la biblioteca funciona con él**.

#### Qué necesita un contenedor
Dos métodos: `begin()` y `end()`, que devuelven iteradores. Con eso ya funcionan
el `for` de rango y los algoritmos.

#### Qué necesita un iterador (el mínimo, *forward*)
```cpp
class iterator {
public:
    // "etiquetas" que leen los algoritmos para saber qué pueden hacer
    using iterator_category = std::forward_iterator_tag;
    using value_type = T;
    using difference_type = std::ptrdiff_t;
    using pointer = const T*;
    using reference = const T&;

    iterator() = default;
    reference operator*() const { ... }           // el elemento actual
    iterator& operator++() { ...; return *this; } // ++it: avanzar
    iterator operator++(int) { auto c = *this; ++*this; return c; }   // it++
    bool operator==(const iterator& o) const { ... }   // != sale solo (C++20)
};
```
Lo que el iterador guarda por dentro depende del contenedor: en el `RingBuffer`,
un puntero al buffer y una posición lógica (0, 1, 2… desde el más viejo), que se
convierte en posición real con `(ini + pos) % N`.

#### Cuando alcanza con prestar iteradores
Si tu contenedor guarda los datos en un `std::vector` (como una `Matriz` que
guarda sus filas una detrás de otra), no hace falta escribir un iterador: devolvé
los del vector.
```cpp
auto begin() { return datos_.begin(); }
auto end() { return datos_.end(); }
auto begin() const { return datos_.begin(); }   // y las versiones const
auto end() const { return datos_.end(); }
```

#### Categorías, otra vez
Con `++`, tu iterador es *forward*: alcanza para `accumulate`, `find`, `count_if`,
`max_element`, `for_each` y el `for` de rango. Para `std::sort` haría falta *random
access* (`+`, `-`, `<`, `[]`). Agregar `--` lo hace *bidirectional* (y permite
recorrer al revés).

#### Contenedores que no guardan nada
Un "contenedor" puede **generar** sus elementos al recorrerlo: un `Rango(1, 10, 2)`
cuyo iterador solo guarda el número actual y el paso. No ocupa memoria por
elemento, y los algoritmos funcionan igual (así funciona `std::views::iota`).

> **Si venís de C.** En C, cada estructura necesitaba sus propias funciones de
> recorrido y su propio "sumar", "buscar", "máximo". Acá escribís el iterador una
> vez y reutilizás cien algoritmos.

#### Cómo compilarlo y ejecutarlo

- **Acá mismo:** tocá **Ejecutar** en el ejemplo.
- **ZinjaI o Code::Blocks** (Linux y Windows): abrí el archivo y apretá **F9**.
- **Terminal** (VS Code o la de tu sistema):
  - Linux: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa` y `./programa`
  - Windows: `g++ -std=c++20 -Wall -Wextra main.cpp -o programa.exe` y `programa.exe`

### Código de ejemplo

```cpp
/*
 * Un contenedor propio que la STL entiende: RingBuffer (buffer circular).
 * Guarda los ultimos N valores: lo nuevo pisa lo mas viejo.
 */
#include <algorithm>
#include <array>
#include <cstddef>
#include <iostream>
#include <iterator>
#include <numeric>

template <typename T, std::size_t N>
class RingBuffer {
public:
    void push(const T& valor)
    {
        datos_[fin_] = valor;
        fin_ = (fin_ + 1) % N;
        if (tam_ < N) {
            tam_++;
        } else {
            ini_ = (ini_ + 1) % N;          // ya estaba lleno: se pisa el mas viejo
        }
    }

    std::size_t size() const { return tam_; }
    bool empty() const { return tam_ == 0; }

    // Un iterador minimo: *, ++, == y los "tipos" que piden los algoritmos.
    class iterator {
    public:
        using iterator_category = std::forward_iterator_tag;
        using value_type = T;
        using difference_type = std::ptrdiff_t;
        using pointer = const T*;
        using reference = const T&;

        iterator() = default;
        iterator(const RingBuffer* rb, std::size_t pos) : rb_(rb), pos_(pos) {}
        reference operator*() const { return rb_->datos_[(rb_->ini_ + pos_) % N]; }
        iterator& operator++()
        {
            ++pos_;
            return *this;
        }
        iterator operator++(int)
        {
            iterator copia = *this;
            ++pos_;
            return copia;
        }
        bool operator==(const iterator& o) const { return pos_ == o.pos_; }

    private:
        const RingBuffer* rb_ = nullptr;
        std::size_t pos_ = 0;
    };

    iterator begin() const { return iterator(this, 0); }
    iterator end() const { return iterator(this, tam_); }

private:
    std::array<T, N> datos_{};
    std::size_t ini_ = 0;
    std::size_t fin_ = 0;
    std::size_t tam_ = 0;
};

int main()
{
    RingBuffer<int, 5> ultimos;
    for (int i = 1; i <= 8; i++) {
        ultimos.push(i);
        std::cout << "push " << i << ":";
        for (int x : ultimos) {                // el for de rango usa begin() y end()
            std::cout << " " << x;
        }
        std::cout << "\n";
    }
    // Los algoritmos de la STL funcionan sin escribir nada mas
    std::cout << "suma " << std::accumulate(ultimos.begin(), ultimos.end(), 0)
              << ", máximo " << *std::max_element(ultimos.begin(), ultimos.end())
              << ", pares " << std::count_if(ultimos.begin(), ultimos.end(), [](int x) { return x % 2 == 0; }) << "\n";

    RingBuffer<double, 4> fps;
    for (double f : {58.0, 61.0, 60.0, 59.0, 62.0, 60.0}) {
        fps.push(f);
    }
    std::cout << "FPS promedio de las últimas 4 mediciones: "
              << std::accumulate(fps.begin(), fps.end(), 0.0) / fps.size() << "\n";
    return 0;
}
```

### Salida esperada

```
push 1: 1
push 2: 1 2
push 3: 1 2 3
push 4: 1 2 3 4
push 5: 1 2 3 4 5
push 6: 2 3 4 5 6
push 7: 3 4 5 6 7
push 8: 4 5 6 7 8
suma 30, máximo 8, pares 3
FPS promedio de las últimas 4 mediciones: 60.25
```

### ¿Para qué sirve?

Los contenedores propios aparecen cuando los de la biblioteca no alcanzan: buffers circulares para los últimos N eventos (historial de daño, promedios de FPS, logs rotativos), matrices para imágenes y mapas de juegos, grafos, árboles especiales, estructuras que leen un archivo enorme sin cargarlo entero. Dándoles iteradores, se integran con todo el resto del código sin adaptadores.

### Errores habituales

**Orco: `end()` mal calculado.** Si `end()` no coincide con el iterador al que llega
el recorrido (por ejemplo, un `Rango` de a 3 que salta por encima de `hasta`), el
`for` no termina nunca. `end()` tiene que ser **exactamente** el primer iterador
"después del último".

**Esqueleto: faltan los `using` del iterador.** Algunos algoritmos (o
`std::iterator_traits`) no compilan: el mensaje menciona `iterator_category` o
`value_type`.

**Goblin: falta la versión `const`.** Una función que recibe `const Matriz&` y hace
`for (int x : m)` no compila si solo hay `begin()` no `const`.

**Esqueleto: `std::sort` con un iterador *forward*.** Hace falta *random access*.
Si lo necesitás, devolvé iteradores de un `vector` interno o implementá los
operadores que faltan.

**Troll: un iterador que sobrevive a su contenedor.** Guarda un puntero al
contenedor: si el contenedor muere, el iterador apunta a nada.

### Micro-misión R04-N08-P1 · El estante que se deja recorrer

```meta
lugar: El taller de la Biblioteca
personajes: Bron, Lima
carta: begin y end | un contenedor propio con begin() y end() funciona con el for de rango y con los algoritmos · se pueden prestar los iteradores del vector de adentro
recompensa: xp 10, oro 10
```

#### Escena
Bron hizo una clase `Estante` y quiere recorrerla con un `for` de rango. El Taller no lo deja: el estante tiene `begin()`, pero le falta `end()`.

#### Gheco sugiere
El `for` de rango funciona con **cualquier** clase que tenga `begin()` y `end()`. Si tu clase guarda un vector adentro, alcanza con devolver los de ese vector:

```cpp
auto begin() const { return datos_.begin(); }
```

Y `end()` igual.

#### Desafío
Completá lo que necesita el `for` de rango.

#### Pasos
1. El `for` de rango necesita `begin()` y `end()`.
2. Debajo de `begin()`, agregá `auto end() const { return libros_.end(); }`.
3. Tocá **Ejecutar**. Tienen que salir `Poleas` y `Vapor`.

#### Código inicial
```cpp
#include <iostream>
#include <string>
#include <vector>

class Estante {
public:
    void poner(const std::string& libro) { libros_.push_back(libro); }
    auto begin() const { return libros_.begin(); }

private:
    std::vector<std::string> libros_;
};

int main()
{
    Estante e;
    e.poner("Poleas");
    e.poner("Vapor");
    for (const auto& libro : e) {
        std::cout << libro << "\n";
    }
    return 0;
}
```

#### Salida esperada
```
Poleas
Vapor
```

#### Solución
```cpp
#include <iostream>
#include <string>
#include <vector>

class Estante {
public:
    void poner(const std::string& libro) { libros_.push_back(libro); }
    auto begin() const { return libros_.begin(); }
    auto end() const { return libros_.end(); }

private:
    std::vector<std::string> libros_;
};

int main()
{
    Estante e;
    e.poner("Poleas");
    e.poner("Vapor");
    for (const auto& libro : e) {
        std::cout << libro << "\n";
    }
    return 0;
}
```

#### Al superarla
El estante se deja recorrer, y de yapa funciona con todos los algoritmos de la Biblioteca. Gratis.

#### Imagen
- Un estante de madera con dos libros y un dedo de bronce apoyado en el primero.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) acomoda los libros.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) prueba el dedo de bronce.

### Micro-misión R04-N08-P2 · Las últimas lecturas

```meta
lugar: El taller de la Biblioteca
personajes: Lima, Bron
carta: Plantilla con número | template <std::size_t N> class Ultimas · guarda solo las últimas N (con deque: push_back y, si sobra, pop_front)
recompensa: xp 15, oro 15
```

#### Escena
Lima fabricó un estante raro: cuando llega una lectura nueva y no hay lugar, la más vieja se cae. Así guarda siempre las últimas N lecturas de la caldera. El de Bron nunca tira nada.

#### Gheco sugiere
La clase guarda solo las últimas `N` lecturas en un `std::deque`: después de agregar al final, si quedaron más de `N`, saca la más vieja del principio con `pop_front()`.

`N` es un parámetro numérico de la plantilla, y `begin()`/`end()` devuelven los del deque, así se recorre con un `for` de rango.

#### Desafío
Hacé que el estante guarde solo las últimas `N`.

#### Pasos
1. Después del `push_back`, si hay más de `N`, sacá el más viejo.
2. Agregá `if (datos_.size() > N) { datos_.pop_front(); }`.
3. Tocá **Ejecutar**. Tiene que salir `Ultimas lecturas: 90 95 70`.

#### Código inicial
```cpp
#include <deque>
#include <iostream>

template <std::size_t N>
class Ultimas {
public:
    void agregar(int x)
    {
        datos_.push_back(x);
    }
    auto begin() const { return datos_.begin(); }
    auto end() const { return datos_.end(); }

private:
    std::deque<int> datos_;
};

int main()
{
    Ultimas<3> caldera;
    for (int lectura : {80, 85, 90, 95, 70}) {
        caldera.agregar(lectura);
    }
    std::cout << "Ultimas lecturas:";
    for (int x : caldera) {
        std::cout << " " << x;
    }
    std::cout << "\n";
    return 0;
}
```

#### Salida esperada
```
Ultimas lecturas: 90 95 70
```

#### Solución
```cpp
#include <deque>
#include <iostream>

template <std::size_t N>
class Ultimas {
public:
    void agregar(int x)
    {
        datos_.push_back(x);
        if (datos_.size() > N) {
            datos_.pop_front();
        }
    }
    auto begin() const { return datos_.begin(); }
    auto end() const { return datos_.end(); }

private:
    std::deque<int> datos_;
};

int main()
{
    Ultimas<3> caldera;
    for (int lectura : {80, 85, 90, 95, 70}) {
        caldera.agregar(lectura);
    }
    std::cout << "Ultimas lecturas:";
    for (int x : caldera) {
        std::cout << " " << x;
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Noventa, noventa y cinco, setenta: las tres últimas. Bron le pregunta para qué sirve un estante que tira libros, y se contesta solo antes de que Lima abra la boca.

#### Imagen
- Un estante circular de bronce con tres lugares y un libro cayéndose por el borde.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) ajusta el estante.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) ataja el libro que cae.

### Micro-misión R04-N08-P3 · El dedo de bronce propio

```meta
lugar: El taller de la Biblioteca
personajes: Bron, Tesla
carta: Iterador mínimo | operator* da el valor · operator++ avanza · operator!= compara con el final · con eso anda el for de rango
recompensa: xp 15, oro 15
```

#### Escena
Tesla le pide a Bron un contenedor que no guarda nada: cuenta del 1 al N. Para eso hace falta un dedo de bronce propio. El de Bron avanza, pero cuando le preguntan dónde está, contesta siempre 0.

#### Gheco sugiere
Un iterador propio necesita, como mínimo, tres operadores:

- `operator*`: devuelve el valor que señala;
- `operator++`: avanza al siguiente;
- `operator!=`: dice si todavía no llegó al final.

Con eso, el `for` de rango ya puede recorrerlo.

#### Desafío
Hacé que el iterador diga su valor.

#### Pasos
1. `operator*` devuelve siempre 0.
2. Cambialo por `return actual_;`.
3. Tocá **Ejecutar**. Tiene que salir `Cuenta: 1 2 3 4 5`.

#### Código inicial
```cpp
#include <iostream>

class Cuenta {
public:
    explicit Cuenta(int n) : n_(n) {}

    struct Iter {
        int actual_;
        int operator*() const { return 0; }
        Iter& operator++() { ++actual_; return *this; }
        bool operator!=(const Iter& otro) const { return actual_ != otro.actual_; }
    };

    Iter begin() const { return Iter{1}; }
    Iter end() const { return Iter{n_ + 1}; }

private:
    int n_;
};

int main()
{
    std::cout << "Cuenta:";
    for (int x : Cuenta(5)) {
        std::cout << " " << x;
    }
    std::cout << "\n";
    return 0;
}
```

#### Salida esperada
```
Cuenta: 1 2 3 4 5
```

#### Solución
```cpp
#include <iostream>

class Cuenta {
public:
    explicit Cuenta(int n) : n_(n) {}

    struct Iter {
        int actual_;
        int operator*() const { return actual_; }
        Iter& operator++() { ++actual_; return *this; }
        bool operator!=(const Iter& otro) const { return actual_ != otro.actual_; }
    };

    Iter begin() const { return Iter{1}; }
    Iter end() const { return Iter{n_ + 1}; }

private:
    int n_;
};

int main()
{
    std::cout << "Cuenta:";
    for (int x : Cuenta(5)) {
        std::cout << " " << x;
    }
    std::cout << "\n";
    return 0;
}
```

#### Al superarla
Uno, dos, tres, cuatro, cinco, sin guardar ni un número. Tesla dice que eso es lo que hace `views::iota` por dentro.

#### Imagen
- Un dedo de bronce hecho a mano, con un engranaje chiquito en la punta que cuenta.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) lo prueba.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) le da cuerda.

### Micro-misión R04-N08-P4 · El rango que no guarda nada

```meta
lugar: El taller de la Biblioteca
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R04-N08-M1
```

#### Escena
Tesla le muestra a Bron una regla que nunca termina: marca números de a saltos, pero no tiene ninguno pintado.
—Los calcula cuando los mirás. Y sabe dónde parar, aunque el salto no caiga justo.

#### Gheco sugiere
Un rango que **no guarda nada**: genera los números a medida que se recorre.

El iterador guarda el número actual y el paso: `++` suma el paso y `*` devuelve el actual.

`end()` tiene que ser el primer valor de la secuencia que ya no entra: `desde + cantidad * paso`. La `cantidad` de números se calcula redondeando para arriba, para que el `!=` coincida justo y el bucle termine.

Los `using` de arriba (`iterator_category`, `value_type`, `difference_type`…) le cuentan a la biblioteca estándar qué clase de iterador es: así los algoritmos lo saben usar. Se copian tal cual.

#### Desafío
Escribí `class Rango(desde, hasta, paso = 1)` que representa los números `desde,
desde + paso, …` menores que `hasta`, **sin guardarlos**: su iterador solo guarda el
número actual y el paso. Calculá bien `end()` (el primer valor que "ya no entra",
alineado con el paso) para que el recorrido termine siempre. Cada línea de la
entrada es `desde hasta paso`: mostrá los números, su suma (`accumulate`) y cuántos
son múltiplos de 3 (`count_if`).

**Para superarla:**
- El iterador tiene los `using` y los operadores mínimos.
- Funcionan el `for` de rango, `accumulate` y `count_if`.
- El recorrido termina aunque `hasta - desde` no sea múltiplo del paso, y con rangos vacíos.

#### Pasos
1. `class Rango` con `desde_`, `hasta_` y `paso_` (si el paso no es positivo, 1).
2. Una clase `iterator` adentro, con los cinco `using` (`iterator_category = std::forward_iterator_tag`, `value_type = int`, `difference_type`, `pointer` y `reference`), `actual_` y `paso_`.
3. En el iterador: `operator*` → `actual_`, `++` (prefijo y sufijo) suma el paso y `operator==` compara `actual_`.
4. `begin()` → `iterator(desde_, paso_)`. `end()`: `int pasos = (hasta_ > desde_) ? (hasta_ - desde_ + paso_ - 1) / paso_ : 0;` y `iterator(desde_ + pasos * paso_, paso_)`.
5. En `main`, por cada línea: `Rango r(desde, hasta, paso);`, los números, `" | suma " << std::accumulate(r.begin(), r.end(), 0)` y los múltiplos de 3 con `std::count_if`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <iterator>
#include <numeric>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
1 10 1
0 20 3
5 5 1
2 11 4
```

#### Salida esperada
```
[1, 10) de a 1: 1 2 3 4 5 6 7 8 9 | suma 45, múltiplos de 3: 3
[0, 20) de a 3: 0 3 6 9 12 15 18 | suma 63, múltiplos de 3: 7
[5, 5) de a 1: | suma 0, múltiplos de 3: 0
[2, 11) de a 4: 2 6 10 | suma 18, múltiplos de 3: 1
```

#### Solución
```cpp
// Mision 1 - El rango de numeros: un "contenedor" que no guarda nada (genera al recorrer).
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <iterator>
#include <numeric>

class Rango {
public:
    Rango(int desde, int hasta, int paso = 1) : desde_(desde), hasta_(hasta), paso_(paso > 0 ? paso : 1) {}

    class iterator {
    public:
        using iterator_category = std::forward_iterator_tag;
        using value_type = int;
        using difference_type = std::ptrdiff_t;
        using pointer = const int*;
        using reference = int;

        iterator() = default;
        iterator(int actual, int paso) : actual_(actual), paso_(paso) {}
        int operator*() const { return actual_; }
        iterator& operator++()
        {
            actual_ += paso_;
            return *this;
        }
        iterator operator++(int)
        {
            iterator c = *this;
            actual_ += paso_;
            return c;
        }
        bool operator==(const iterator& o) const { return actual_ == o.actual_; }

    private:
        int actual_ = 0;
        int paso_ = 1;
    };

    iterator begin() const { return iterator(desde_, paso_); }
    iterator end() const
    {
        int pasos = (hasta_ > desde_) ? (hasta_ - desde_ + paso_ - 1) / paso_ : 0;
        return iterator(desde_ + pasos * paso_, paso_);   // el primero que ya no entra
    }

private:
    int desde_;
    int hasta_;
    int paso_;
};

int main()
{
    int desde = 0, hasta = 0, paso = 0;
    while (std::cin >> desde >> hasta >> paso) {
        Rango r(desde, hasta, paso);
        std::cout << "[" << desde << ", " << hasta << ") de a " << paso << ":";
        for (int x : r) {
            std::cout << " " << x;
        }
        std::cout << " | suma " << std::accumulate(r.begin(), r.end(), 0)
                  << ", múltiplos de 3: " << std::count_if(r.begin(), r.end(), [](int x) { return x % 3 == 0; }) << "\n";
    }
    return 0;
}
```

#### Al superarla
La regla recorre sus números y se detiene en el lugar justo. Tesla se la regala a Bron.

#### Imagen
- Una regla de bronce sin números pintados, con un cursor que proyecta números de luz a medida que se mueve.
- Tesla mueve el cursor; Bron cuenta los saltos.

### Micro-misión R04-N08-P5 · El anillo que rechaza

```meta
lugar: El taller de la Biblioteca
personajes: Bron, Gheco, Lima
recompensa: xp 10, monedas 4
antes: R04-N08-M2
```

#### Escena
En la sala de espera de la Biblioteca hay tres sillas. Lima quiere anotar a los últimos que llegaron y, aparte, no dejar entrar a nadie si está lleno.
—El mismo anillo. Uno pisa al más viejo; el otro dice «no hay lugar».

#### Gheco sugiere
Un parámetro de plantilla también puede ser un valor de un `enum class`: `AlLlenarse modo = AlLlenarse::Pisar`. Así se elige el comportamiento al escribir el tipo.

En `push`, `if constexpr (modo == AlLlenarse::Rechazar)` decide **al compilar**: si está lleno, rechaza (`return false`). En modo pisar, escribe encima del más viejo.

`pop` saca el más viejo y avanza el inicio (con `%` para dar la vuelta).

#### Desafío
Agregale al `RingBuffer` un tercer parámetro de plantilla: un `enum class
AlLlenarse { Pisar, Rechazar }` (por defecto `Pisar`). Con `Rechazar`, `push`
devuelve `false` si está lleno; agregá `pop()` (saca el más viejo). Usá un anillo
de 3 que pisa como historial de los últimos en llegar, y otro de 3 que rechaza como
**sala** de espera. Órdenes: `entra nombre` (a los dos) y `sale` (de la sala). Al
final, mostrá los dos con una plantilla `mostrar` que use `std::for_each`.

**Para superarla:**
- La política es un parámetro de la plantilla.
- Los dos anillos funcionan con `for_each`.

#### Pasos
1. `enum class AlLlenarse { Pisar, Rechazar };` y `template <typename T, std::size_t N, AlLlenarse politica = AlLlenarse::Pisar> class Anillo` con `std::array<T, N> datos_{}`, `ini_`, `fin_` y `tam_`.
2. `push(v)`: si está lleno y la política es `Rechazar`, `false`. Si no, guardá en `fin_`, avanzalo con `% N` y, si ya estaba lleno, avanzá también `ini_`. Si no, `tam_++`.
3. `pop()`: si está vacío, `false`; si no, avanzá `ini_` y `tam_--`.
4. Un `iterator` con su posición `p_`: `operator*` → `a_->datos_[(a_->ini_ + p_) % N]`. `begin()` → posición 0 y `end()` → `tam_`.
5. `template <typename C> void mostrar(titulo, const C& c)` con `std::for_each`.
6. En `main`: `Anillo<std::string, 3> historial;` y `Anillo<std::string, 3, AlLlenarse::Rechazar> sala;`. `entra`: a los dos (si la sala rechaza, `"La sala está llena: " << quien << " espera"`). `sale`: `sala.pop();`. Al final, mostrá los dos.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <array>
#include <cstddef>
#include <iostream>
#include <iterator>
#include <numeric>
#include <string>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
entra Ana
entra Beto
entra Caro
entra Dani
sale
entra Eli
entra Fede
```

#### Salida esperada
```
La sala está llena: Dani espera
La sala está llena: Fede espera
Últimos 3 en llegar: Dani Eli Fede
En la sala: Beto Caro Eli
```

#### Solución
```cpp
// Mision 2 - El RingBuffer que rechaza: una politica al llenarse, como parametro de la plantilla.
#include <algorithm>
#include <array>
#include <cstddef>
#include <iostream>
#include <iterator>
#include <numeric>
#include <string>

enum class AlLlenarse { Pisar, Rechazar };

template <typename T, std::size_t N, AlLlenarse politica = AlLlenarse::Pisar>
class Anillo {
public:
    bool push(const T& v)
    {
        if (tam_ == N && politica == AlLlenarse::Rechazar) {
            return false;
        }
        datos_[fin_] = v;
        fin_ = (fin_ + 1) % N;
        if (tam_ < N) {
            tam_++;
        } else {
            ini_ = (ini_ + 1) % N;
        }
        return true;
    }

    bool pop()                              // saca el mas viejo
    {
        if (tam_ == 0) {
            return false;
        }
        ini_ = (ini_ + 1) % N;
        tam_--;
        return true;
    }

    std::size_t size() const { return tam_; }

    class iterator {
    public:
        using iterator_category = std::forward_iterator_tag;
        using value_type = T;
        using difference_type = std::ptrdiff_t;
        using pointer = const T*;
        using reference = const T&;
        iterator() = default;
        iterator(const Anillo* a, std::size_t p) : a_(a), p_(p) {}
        reference operator*() const { return a_->datos_[(a_->ini_ + p_) % N]; }
        iterator& operator++()
        {
            ++p_;
            return *this;
        }
        iterator operator++(int)
        {
            iterator c = *this;
            ++p_;
            return c;
        }
        bool operator==(const iterator& o) const { return p_ == o.p_; }

    private:
        const Anillo* a_ = nullptr;
        std::size_t p_ = 0;
    };

    iterator begin() const { return iterator(this, 0); }
    iterator end() const { return iterator(this, tam_); }

private:
    std::array<T, N> datos_{};
    std::size_t ini_ = 0;
    std::size_t fin_ = 0;
    std::size_t tam_ = 0;
};

template <typename C>
void mostrar(const std::string& titulo, const C& c)
{
    std::cout << titulo << ":";
    std::for_each(c.begin(), c.end(), [](const auto& x) { std::cout << " " << x; });
    std::cout << "\n";
}

int main()
{
    Anillo<std::string, 3> historial;                         // pisa
    Anillo<std::string, 3, AlLlenarse::Rechazar> sala;         // rechaza
    std::string orden, quien;
    while (std::cin >> orden) {
        if (orden == "entra" && std::cin >> quien) {
            historial.push(quien);
            if (!sala.push(quien)) {
                std::cout << "La sala está llena: " << quien << " espera\n";
            }
        } else if (orden == "sale") {
            sala.pop();
        }
    }
    mostrar("Últimos 3 en llegar", historial);
    mostrar("En la sala", sala);
    return 0;
}
```

#### Al superarla
La sala nunca tiene más de tres y el historial siempre muestra a los últimos. Lima se sienta en la silla del medio.

#### Imagen
- Una sala de espera con tres sillas de bronce en círculo y un cartel «Completo», y al lado un anillo de fichas con nombres.
- Lima se sienta en una silla; Bron pone el cartel.

### Micro-misión R04-N08-P6 · La matriz de alturas

```meta
lugar: El taller de la Biblioteca
personajes: Bron, Gheco, Tesla
recompensa: xp 10, monedas 4
antes: R04-N08-M3
```

#### Escena
Tesla trae el mapa de alturas de un terreno donde van a construir una torre nueva.
—Una matriz que guarde todo en fila, y que se pueda recorrer de una. Los pozos, a cero.

#### Gheco sugiere
Una matriz que guarda todo en un solo vector, una fila detrás de la otra. La casilla de la fila `f` y la columna `c` está en `f * columnas_ + c`.

Con `operator()` se usa como `m(f, c)`.

`begin()` y `end()` devuelven los del vector (con sus versiones `const`): así el `for` de rango y los algoritmos recorren la matriz entera. Por ejemplo, `std::replace_if(m.begin(), m.end(), es_pozo, 0)`.

#### Desafío
Escribí `template <typename T> class Matriz` que guarda sus datos en un
`std::vector<T>` (fila por fila), se accede con `m(fila, columna)` (con versión
`const`) y **presta** los iteradores del vector (`begin`/`end`, también `const`).
Leé filas, columnas y las alturas de un terreno **con el `for` de rango**. Mostrala,
su suma, la cima, y reemplazá los pozos (negativos) por 0 con `std::replace_if`.

**Para superarla:**
- No escribe un iterador: reutiliza los del vector.
- El `operator()` tiene versión `const` y no `const`.
- Funciona con algoritmos que modifican (`replace_if`).

#### Pasos
1. `template <typename T> class Matriz` con `filas_`, `columnas_` y `std::vector<T> datos_(filas * columnas, inicial)`.
2. `T& operator()(f, c)` y su versión `const` → `datos_[f * columnas_ + c]`. Getters `filas()` y `columnas()`.
3. Prestá los iteradores del vector: `begin()` y `end()`, en versión normal y `const`.
4. Una plantilla `mostrar(const Matriz<T>& m)` que muestra fila por fila, separando con espacios.
5. En `main`: leé filas y columnas, `Matriz<int> alturas(filas, columnas);` y `for (int& x : alturas) std::cin >> x;`. Mostrala, `"Suma: "` con `accumulate` y `"Cima: "` con `max_element`.
6. `std::replace_if(alturas.begin(), alturas.end(), [](int x) { return x < 0; }, 0);`, `"Sin pozos:"` y mostrala.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <numeric>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
3 4
2 5 -1 3
7 -3 4 1
0 6 2 -2
```

#### Salida esperada
```
2 5 -1 3
7 -3 4 1
0 6 2 -2
Suma: 24
Cima: 7
Sin pozos:
2 5 0 3
7 0 4 1
0 6 2 0
```

#### Solución
```cpp
// Mision 3 - La matriz: un contenedor 2D con operator() y begin/end que la recorren entera.
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <numeric>
#include <vector>

template <typename T>
class Matriz {
public:
    Matriz(std::size_t filas, std::size_t columnas, const T& inicial = T{})
        : filas_(filas), columnas_(columnas), datos_(filas * columnas, inicial)
    {
    }

    T& operator()(std::size_t f, std::size_t c) { return datos_[f * columnas_ + c]; }
    const T& operator()(std::size_t f, std::size_t c) const { return datos_[f * columnas_ + c]; }
    std::size_t filas() const { return filas_; }
    std::size_t columnas() const { return columnas_; }

    // Se reutilizan los iteradores del vector: la matriz se recorre fila por fila.
    auto begin() { return datos_.begin(); }
    auto end() { return datos_.end(); }
    auto begin() const { return datos_.begin(); }
    auto end() const { return datos_.end(); }

private:
    std::size_t filas_;
    std::size_t columnas_;
    std::vector<T> datos_;
};

template <typename T>
void mostrar(const Matriz<T>& m)
{
    for (std::size_t f = 0; f < m.filas(); f++) {
        for (std::size_t c = 0; c < m.columnas(); c++) {
            std::cout << m(f, c) << (c + 1 < m.columnas() ? " " : "\n");
        }
    }
}

int main()
{
    std::size_t filas = 0, columnas = 0;
    std::cin >> filas >> columnas;
    Matriz<int> alturas(filas, columnas);
    for (int& x : alturas) {                          // cargar con el for de rango
        std::cin >> x;
    }
    mostrar(alturas);
    std::cout << "Suma: " << std::accumulate(alturas.begin(), alturas.end(), 0) << "\n";
    std::cout << "Cima: " << *std::max_element(alturas.begin(), alturas.end()) << "\n";
    std::replace_if(alturas.begin(), alturas.end(), [](int x) { return x < 0; }, 0);   // sin pozos
    std::cout << "Sin pozos:\n";
    mostrar(alturas);
    return 0;
}
```

#### Al superarla
El terreno queda parejo y la cima, marcada. Tesla clava ahí la primera estaca de la torre.

#### Imagen
- Una maqueta de terreno hecha de bloques de bronce de distintas alturas, con un banderín cian en la cima.
- Tesla clava el banderín; Bron rellena un pozo con arena.

### Encargo R04-N08-E1 · El promedio móvil de ventas

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 15
```

#### Consigna

Una tienda quiere el promedio de ventas de los **últimos 7 días**. Escribí una
plantilla `Ultimos<T, N>` que guarda los últimos N valores (pisando el más viejo) y
tiene `begin`/`end` (acá el orden no importa: se promedia). Cada número de la
entrada es la venta de un día: mostrá el promedio de los días guardados, y marcá un
"pico" si con la semana completa la venta supera 1.5 veces el promedio.

#### Criterio de aprobación

- El promedio se calcula con `std::accumulate` sobre el contenedor propio.
- Nunca guarda más de 7 valores.

#### Entrada de ejemplo

```
100 120 90 110 105 95 100 240 98 102
```

#### Salida esperada

```
Día 1: 100.0 | promedio de 1 días: 100.0
Día 2: 120.0 | promedio de 2 días: 110.0
Día 3: 90.0 | promedio de 3 días: 103.3
Día 4: 110.0 | promedio de 4 días: 105.0
Día 5: 105.0 | promedio de 5 días: 105.0
Día 6: 95.0 | promedio de 6 días: 103.3
Día 7: 100.0 | promedio de 7 días: 102.9
Día 8: 240.0 | promedio de 7 días: 122.9  <- ¡pico de ventas!
Día 9: 98.0 | promedio de 7 días: 119.7
Día 10: 102.0 | promedio de 7 días: 121.4
```

#### Solución de referencia

```cpp
// Encargo del Gremio - Promedio movil de ventas: los ultimos 7 dias con un buffer circular.
#include <array>
#include <cstddef>
#include <iomanip>
#include <iostream>
#include <iterator>
#include <numeric>

template <typename T, std::size_t N>
class Ultimos {
public:
    void push(const T& v)
    {
        datos_[fin_] = v;
        fin_ = (fin_ + 1) % N;
        if (tam_ < N) {
            tam_++;
        }
    }
    std::size_t size() const { return tam_; }
    bool lleno() const { return tam_ == N; }
    // Aca el orden no importa (se promedia): se recorren los tam_ datos guardados.
    auto begin() const { return datos_.begin(); }
    auto end() const { return datos_.begin() + tam_; }

private:
    std::array<T, N> datos_{};
    std::size_t fin_ = 0;
    std::size_t tam_ = 0;
};

int main()
{
    Ultimos<double, 7> semana;
    double venta = 0;
    int dia = 0;
    std::cout << std::fixed << std::setprecision(1);
    while (std::cin >> venta) {
        dia++;
        semana.push(venta);
        double promedio = std::accumulate(semana.begin(), semana.end(), 0.0) / semana.size();
        std::cout << "Día " << dia << ": " << venta << " | promedio de " << semana.size() << " días: " << promedio;
        if (semana.lleno() && venta > promedio * 1.5) {
            std::cout << "  <- ¡pico de ventas!";
        }
        std::cout << "\n";
    }
    return 0;
}
```

#### Pruebas

##### Menos de una semana
```entrada
50 60
```
```salida
Día 1: 50.0 | promedio de 1 días: 50.0
Día 2: 60.0 | promedio de 2 días: 55.0
```

##### Ventas iguales sin picos
```entrada
100 100 100 100 100 100 100 100
```
```salida
Día 1: 100.0 | promedio de 1 días: 100.0
Día 2: 100.0 | promedio de 2 días: 100.0
Día 3: 100.0 | promedio de 3 días: 100.0
Día 4: 100.0 | promedio de 4 días: 100.0
Día 5: 100.0 | promedio de 5 días: 100.0
Día 6: 100.0 | promedio de 6 días: 100.0
Día 7: 100.0 | promedio de 7 días: 100.0
Día 8: 100.0 | promedio de 7 días: 100.0
```

##### Pico justo en el límite
```entrada
100 100 100 100 100 100 100 150 151
```
```salida
Día 1: 100.0 | promedio de 1 días: 100.0
Día 2: 100.0 | promedio de 2 días: 100.0
Día 3: 100.0 | promedio de 3 días: 100.0
Día 4: 100.0 | promedio de 4 días: 100.0
Día 5: 100.0 | promedio de 5 días: 100.0
Día 6: 100.0 | promedio de 6 días: 100.0
Día 7: 100.0 | promedio de 7 días: 100.0
Día 8: 150.0 | promedio de 7 días: 107.1
Día 9: 151.0 | promedio de 7 días: 114.4
```

### Prueba del sello

#### ¿Qué necesita un contenedor para funcionar en un `for` de rango?

Los métodos `begin()` y `end()` que devuelvan iteradores.

#### ¿Qué operaciones necesita como mínimo un iterador *forward*?

`*` (el elemento), `++` (avanzar) y `==` (comparar), más los `using` de sus tipos.

#### ¿Por qué `std::accumulate` funciona con tu `RingBuffer` sin cambiar nada?

Porque solo usa iteradores, y el `RingBuffer` los provee.

#### ¿Cuándo no hace falta escribir un iterador propio?

Cuando los datos están en un contenedor interno (como un `vector`) y alcanza con devolver sus iteradores.

#### ¿Por qué `std::sort` no funcionaría con el iterador del `RingBuffer`?

Porque es *forward* y `sort` necesita *random access*.

### Soluciones (docente)

Material original: `11-STL/12-Contenedor-Propio`, con los ejercicios del README (política al llenarse) resueltos.

## R04-N09 · Jefe: el Kraken de los Contenedores

```meta
tipo: jefe
padre: R04-N08
precio: 10
criatura: dragon
insignia: Sello del Kraken
insignia_descripcion: Venciste al Kraken de los Contenedores: dominás la biblioteca estándar de C++.
usa: col.pilas-colas, func.streams, err.opcionales
```

### Crónica

En los sótanos inundados de la Gran Biblioteca vive el **Kraken de los Contenedores**: un pulpo gigante que saca un tentáculo por cada pasillo y lleva estantes enteros enganchados en las ventosas. Hace siglos que desordena todo lo que toca.

Lima no sabe nadar y se queda en la escalera, con la lima en alto, dando indicaciones. Bron baja con el agua hasta el pecho.

—No lo vas a encontrar recorriendo pasillo por pasillo —dice {mentor}—. El contenedor justo para cada cosa, algoritmos en vez de bucles, eventos que avisen solos. Ordená la Biblioteca y el Kraken no tiene dónde esconderse. Cuando el último tentáculo suelta su estante, cae al agua **el Catálogo de Plantillas**: ahí está la bisagra del Vidriero, catalogada como **plantilla**, «para cualquier marco».

### Objetivos

Integrar la rama en programas completos: contenedores bien elegidos,
algoritmos, lambdas, `optional`, `std::function`, ranges y entrada robusta.

### Antes de empezar

- Toda la rama: plantillas, iteradores, contenedores, adaptadores, algoritmos,
  functores, `std::function`, vistas y ranges.

### Explicación

#### Cómo se enfrenta este jefe
1. **Elegí los contenedores primero.** Por cada dato, preguntate: ¿lo busco por
   clave? (`map` o `unordered_map`), ¿lo recorro en orden? (`vector`), ¿saco
   siempre el más urgente? (`priority_queue`), ¿puede faltar? (`optional`).
2. **Escribí las operaciones como algoritmos**: cada vez que empieces un bucle,
   buscá si hay uno que lo haga (`any_of`, `count_if`, `erase_if`, `find`).
3. **Separá la entrada del resto**: una función que lee una opción de forma robusta,
   y el resto del programa no se preocupa por el teclado.

#### Un menú a prueba de todo
Si el usuario escribe una letra donde va un número, `std::cin` queda en estado de
error y hay que **limpiarlo** antes de seguir:
```cpp
int leer_opcion()
{
    int op = 0;
    while (!(std::cin >> op)) {
        if (std::cin.eof()) return 0;               // se terminó la entrada
        std::cin.clear();                           // quitar el estado de error
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');   // tirar la línea
        std::cout << "Opción inválida: ";
    }
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');   // el Enter
    return op;
}
```
`std::numeric_limits` viene de `<limits>`: el `max()` dice "todo lo que haya".

#### Un "sistema de entidades"
Los motores de juegos modernos no hacen una clase por tipo de cosa: cada
**entidad** es un conjunto de datos opcionales (tiene vida, o no; ataca, o no;
persigue, o no), y los **sistemas** recorren las entidades que tienen lo que les
interesa. Con `optional` para los datos, algoritmos y views para los sistemas, y
`std::function` para los eventos, queda todo desacoplado.

### ¿Para qué sirve?

El menú robusto es la base de cualquier herramienta de consola; la lista de tareas es, en chico, un gestor de pedidos o de tickets. El sistema de entidades es exactamente cómo se organizan los motores de juegos modernos (Unity DOTS, Bevy, EnTT), y el despacho por prioridad es cómo trabaja la logística de un correo o de una aplicación de delivery.

### Errores habituales

**Goblin: el menú que enloquece con una letra.** Sin `clear()` e `ignore()`, `cin`
queda en error y el menú se repite para siempre.

**Ogro: el bucle a mano donde había un algoritmo.** No es un error, pero es donde se esconden los «uno de más». Si existe `count_if`, usalo.

**Orco: modificar el vector mientras lo recorrés.** En el sistema de entidades, borrar entidades dentro del recorrido rompe los iteradores, así que marcalas y después usá `erase_if`.

**Troll: guardar un puntero a un elemento de un vector que después cambia.** Un
`Entidad*` que devolvió `buscar` deja de valer después de un `erase_if` o un
`push_back`. Volvé a buscar.

**Ogro: `*optional` sin preguntar.** En el sistema de entidades, una poción no tiene
vida: `*e.vida` sin preguntar es comportamiento indefinido.

### Micro-misión R04-N09-P1 · El tentáculo más fuerte

```meta
lugar: Los sótanos inundados de la Gran Biblioteca
personajes: Bron, Lima
criatura: dragon
carta: priority_queue de pares | std::priority_queue<std::pair<int, std::string>> ordena por el primero (la fuerza) · top() es el más fuerte
recompensa: xp 15, oro 15
```

#### Escena
En los sótanos inundados vive el **Kraken de los Contenedores**, que saca un tentáculo por cada pasillo. Lima no sabe nadar y se queda en la escalera, dando indicaciones. Bron tiene que atacar primero el tentáculo más fuerte, pero su cola los guarda por nombre.

#### Gheco sugiere
Una `std::priority_queue` de pares los ordena por el **primer** valor del par (y, si empatan, por el segundo). Si querés que el más fuerte salga primero, la fuerza tiene que ir primero: `{fuerza, nombre}`.

#### Desafío
Ordená los tentáculos por fuerza.

#### Pasos
1. La cola de prioridad ordena por el primer valor del par.
2. Dalo vuelta: `std::priority_queue<std::pair<int, std::string>>`, `push({fuerza, pasillo})` y `auto [f, p] = tentaculos.top();`.
3. Tocá **Ejecutar**. Tiene que empezar con `sur (fuerza 75)`.

#### Código inicial
```cpp
#include <iostream>
#include <queue>
#include <string>
#include <utility>

int main()
{
    std::priority_queue<std::pair<std::string, int>> tentaculos;
    std::string pasillo;
    int fuerza = 0;
    while (std::cin >> pasillo >> fuerza) {
        tentaculos.push({pasillo, fuerza});
    }
    while (!tentaculos.empty()) {
        auto [p, f] = tentaculos.top();
        std::cout << "Tentaculo del " << p << " (fuerza " << f << ")\n";
        tentaculos.pop();
    }
    return 0;
}
```

#### Entrada
```
norte 30
sur 75
este 50
oeste 10
```

#### Salida esperada
```
Tentaculo del sur (fuerza 75)
Tentaculo del este (fuerza 50)
Tentaculo del norte (fuerza 30)
Tentaculo del oeste (fuerza 10)
```

#### Solución
```cpp
#include <iostream>
#include <queue>
#include <string>
#include <utility>

int main()
{
    std::priority_queue<std::pair<int, std::string>> tentaculos;
    std::string pasillo;
    int fuerza = 0;
    while (std::cin >> pasillo >> fuerza) {
        tentaculos.push({fuerza, pasillo});
    }
    while (!tentaculos.empty()) {
        auto [f, p] = tentaculos.top();
        std::cout << "Tentaculo del " << p << " (fuerza " << f << ")\n";
        tentaculos.pop();
    }
    return 0;
}
```

#### Al superarla
Sur, este, norte, oeste: Bron los suelta en ese orden y el Kraken retrocede hacia el fondo.

#### Imagen
- Un sótano inundado con estanterías medio hundidas y el Kraken de los Contenedores (pulpo gigante de piel azul oscura con ventosas que brillan, que lleva cajas, estantes y libros enganchados en los tentáculos).
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) con el agua hasta el pecho, sosteniendo su llave.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) en la escalera, con la lima en alto.

### Micro-misión R04-N09-P2 · Cada libro a su estante

```meta
lugar: Los sótanos inundados de la Gran Biblioteca
personajes: Bron, Tesla
criatura: dragon
carta: map de vectores | std::map<std::string, std::vector<std::string>> · estantes[tema].push_back(libro) agrupa por tema
recompensa: xp 15, oro 15
```

#### Escena
El Kraken desordenó todo: los libros flotan mezclados. Para que no tenga dónde esconderse, cada libro tiene que volver al estante de su tema. Bron los pone todos en el mismo estante.

#### Gheco sugiere
Un mapa de tema a vector agrupa: `estantes[tema].push_back(titulo);`. Si el tema no existía, se crea con un vector vacío y se le agrega el libro.

Después recorrés el mapa: cada tema con su lista de libros, y los temas salen en orden alfabético.

#### Desafío
Agrupá los libros por tema.

#### Pasos
1. Todos los libros van al estante `"todo"`.
2. Cambialo por `estantes[tema].push_back(titulo);`.
3. Tocá **Ejecutar**. Tiene que salir `mapas: Atlas Caminos`.

#### Código inicial
```cpp
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main()
{
    std::map<std::string, std::vector<std::string>> estantes;
    std::string tema, titulo;
    while (std::cin >> tema >> titulo) {
        estantes["todo"].push_back(titulo);
    }
    for (const auto& [t, libros] : estantes) {
        std::cout << t << ":";
        for (const auto& l : libros) {
            std::cout << " " << l;
        }
        std::cout << "\n";
    }
    return 0;
}
```

#### Entrada
```
mapas Atlas
vapor Calderas
mapas Caminos
relojes Pendulos
vapor Valvulas
```

#### Salida esperada
```
mapas: Atlas Caminos
relojes: Pendulos
vapor: Calderas Valvulas
```

#### Solución
```cpp
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main()
{
    std::map<std::string, std::vector<std::string>> estantes;
    std::string tema, titulo;
    while (std::cin >> tema >> titulo) {
        estantes[tema].push_back(titulo);
    }
    for (const auto& [t, libros] : estantes) {
        std::cout << t << ":";
        for (const auto& l : libros) {
            std::cout << " " << l;
        }
        std::cout << "\n";
    }
    return 0;
}
```

#### Al superarla
Mapas, relojes y vapor, cada uno en su estante. El Kraken busca un hueco donde meterse y no encuentra ninguno.

#### Imagen
- Estanterías ordenadas que emergen del agua, cada una con un cartel de tema.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) pone un libro en su estante.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) lee los carteles desde una pasarela.

### Micro-misión R04-N09-P3 · Avisar sin mirar

```meta
lugar: Los sótanos inundados de la Gran Biblioteca
personajes: Lima, Bron
criatura: dragon
carta: Eventos | std::vector<std::function<void(const std::string&)>> oyentes · al pasar algo se llama a todos · nadie tiene que estar mirando
recompensa: xp 15, oro 15
```

#### Escena
Cuando el Kraken saca un tentáculo, todos tienen que enterarse: Lima desde la escalera, Bron desde el agua. Bron armó la lista de oyentes, pero cuando suena la alarma no le avisa a nadie.

#### Gheco sugiere
La alarma guarda una lista de **oyentes**: funciones (`std::function`) que quieren enterarse. Cuando suena, no necesita saber quiénes son: recorre la lista y llama a cada una con el pasillo.

```cpp
for (const auto& o : oyentes_) {
    o(pasillo);
}
```

#### Desafío
Hacé que la alarma avise a todos los oyentes.

#### Pasos
1. Después del `std::cout` de la alarma, avisá a cada oyente.
2. Agregá `for (const auto& o : oyentes_) { o(pasillo); }`.
3. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <functional>
#include <iostream>
#include <string>
#include <vector>

class Alarma {
public:
    void escuchar(std::function<void(const std::string&)> f) { oyentes_.push_back(f); }
    void avisar(const std::string& pasillo)
    {
        std::cout << "ALARMA en el pasillo " << pasillo << "\n";
    }

private:
    std::vector<std::function<void(const std::string&)>> oyentes_;
};

int main()
{
    Alarma alarma;
    alarma.escuchar([](const std::string& p) { std::cout << "  Lima grita: cuidado en el " << p << "!\n"; });
    alarma.escuchar([](const std::string& p) { std::cout << "  Bron nada hacia el " << p << "\n"; });
    alarma.avisar("norte");
    alarma.avisar("sur");
    return 0;
}
```

#### Salida esperada
```
ALARMA en el pasillo norte
  Lima grita: cuidado en el norte!
  Bron nada hacia el norte
ALARMA en el pasillo sur
  Lima grita: cuidado en el sur!
  Bron nada hacia el sur
```

#### Solución
```cpp
#include <functional>
#include <iostream>
#include <string>
#include <vector>

class Alarma {
public:
    void escuchar(std::function<void(const std::string&)> f) { oyentes_.push_back(f); }
    void avisar(const std::string& pasillo)
    {
        std::cout << "ALARMA en el pasillo " << pasillo << "\n";
        for (const auto& o : oyentes_) {
            o(pasillo);
        }
    }

private:
    std::vector<std::function<void(const std::string&)>> oyentes_;
};

int main()
{
    Alarma alarma;
    alarma.escuchar([](const std::string& p) { std::cout << "  Lima grita: cuidado en el " << p << "!\n"; });
    alarma.escuchar([](const std::string& p) { std::cout << "  Bron nada hacia el " << p << "\n"; });
    alarma.avisar("norte");
    alarma.avisar("sur");
    return 0;
}
```

#### Al superarla
Cada vez que asoma un tentáculo, Lima grita y Bron ya está nadando hacia ahí. El Kraken no sorprende a nadie.

#### Imagen
- Una campana de alarma colgada sobre el agua del sótano, sonando.
- Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) grita desde la escalera.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) nada hacia un tentáculo.

### Micro-misión R04-N09-P4 · El catálogo de plantillas

```meta
lugar: Los sótanos inundados de la Gran Biblioteca
personajes: Bron, Tesla, Lima
criatura: dragon
carta: Plantilla + optional | template <typename C> std::optional<...> buscar(const C& cont, ...) sirve para cualquier contenedor
recompensa: xp 25, oro 30
item: Catálogo de Plantillas
```

#### Escena
El último tentáculo del Kraken suelta su estante, y cae al agua un libro de tapas de bronce: un **catálogo**. Para encontrar en él la página de las bisagras del Vidriero, Bron escribió un buscador que solo sirve para vectores, y el catálogo es una lista.

#### Gheco sugiere
Si el buscador solo usa un `for` de rango y `==`, sirve para cualquier contenedor que se pueda recorrer. Hacelo plantilla: `template <typename Contenedor>` arriba, y que reciba `const Contenedor& c`.

#### Desafío
Convertí el buscador en una plantilla.

#### Pasos
1. Arriba de la función, agregá `template <typename Contenedor>`.
2. Cambiá el tipo del primer parámetro por `const Contenedor& c`.
3. Tocá **Ejecutar**. Tienen que salir las dos páginas.

#### Código inicial
```cpp
#include <iostream>
#include <list>
#include <optional>
#include <string>
#include <vector>

std::optional<int> buscar(const std::vector<std::string>& c, const std::string& buscado)
{
    int pagina = 1;
    for (const auto& x : c) {
        if (x == buscado) {
            return pagina;
        }
        pagina++;
    }
    return std::nullopt;
}

int main()
{
    std::vector<std::string> estante = {"poleas", "bisagras"};
    std::list<std::string> catalogo = {"engranajes", "resortes", "valvulas", "bisagras"};
    for (const auto& r : {buscar(estante, "bisagras"), buscar(catalogo, "bisagras")}) {
        if (r) {
            std::cout << "Bisagras en la pagina " << *r << "\n";
        } else {
            std::cout << "No hay bisagras\n";
        }
    }
    return 0;
}
```

#### Salida esperada
```
Bisagras en la pagina 2
Bisagras en la pagina 4
```

#### Solución
```cpp
#include <iostream>
#include <list>
#include <optional>
#include <string>
#include <vector>

template <typename Contenedor>
std::optional<int> buscar(const Contenedor& c, const std::string& buscado)
{
    int pagina = 1;
    for (const auto& x : c) {
        if (x == buscado) {
            return pagina;
        }
        pagina++;
    }
    return std::nullopt;
}

int main()
{
    std::vector<std::string> estante = {"poleas", "bisagras"};
    std::list<std::string> catalogo = {"engranajes", "resortes", "valvulas", "bisagras"};
    for (const auto& r : {buscar(estante, "bisagras"), buscar(catalogo, "bisagras")}) {
        if (r) {
            std::cout << "Bisagras en la pagina " << *r << "\n";
        } else {
            std::cout << "No hay bisagras\n";
        }
    }
    return 0;
}
```

#### Al superarla
Página 4 del **Catálogo de Plantillas**: las bisagras del Vidriero, catalogadas como **plantilla**, «para cualquier marco». Tesla las mira un largo rato. Lima, desde la escalera, pregunta si ya puede bajar.

#### Imagen
- Un libro de tapas de bronce abierto sobre el agua, en la página de dos bisagras.
- Bron (mecánico grandote de 24 años, pelo castaño corto peinado hacia arriba, remera táctica negra, cinturón de herramientas, rodilleras con luz ámbar, llave inglesa cian al hombro) sostiene el libro con cuidado.
- Tesla (muchacho delgado de pelo negro azulado en punta, visor cian, traje azul ajustado con líneas de luz cian y engranajes de bronce en los hombros) mira la página; Lima (aprendiz de relojera de 16, chiquita, dos rodetes castaños con un lápiz clavado, lupa de relojero en un ojo, delantal azul petróleo, una lima en la mano) espera en la escalera.

### Micro-misión R04-N09-P5 · La lista de tareas del Gremio

```meta
lugar: La sede del gremio
personajes: Bron, Gheco, Lima
recompensa: xp 30, monedas 6
antes: R04-N09-M1
```

#### Escena
Antes de bajar a los sótanos, el Gremio quiere una lista de tareas para que nadie se olvide de nada.
—Con menú —dice Lima—. Y que no se rompa si alguien aprieta una letra.

#### Gheco sugiere
Un menú robusto con algoritmos:

- leé la opción como texto y convertila; si no es un número, avisás y volvés a preguntar. Si `getline` falla, salí del menú;
- **agregar**: no vacías ni repetidas (`std::any_of` para ver si ya está);
- **limpiar** las hechas: `std::erase_if`;
- **ordenar** con las urgentes primero: `std::stable_sort` (mantiene el orden de llegada entre iguales);
- **resumen**: `std::count_if`.

`std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n')` tira todo lo que quedó en el renglón (de `<limits>`), y `std::cin.eof()` dice si ya no hay más entrada.

#### Desafío
Programá una lista de tareas con un menú: **1** agregar (no vacías ni repetidas),
**2** ver (numeradas, con `[x]` las hechas), **3** marcar como hecha (por número),
**4** limpiar las hechas (y decir cuántas), **5** ordenar (las urgentes, que
empiezan con `!`, primero; después alfabético; con un orden estable) y mostrar,
**6** resumen (total, hechas y urgentes pendientes), **0** salir. El menú no se
rompe si se escribe una letra, y termina bien si se acaba la entrada. Usá
algoritmos (`any_of`, `for_each`, `erase_if`, `stable_sort`, `count_if`), no bucles
a mano.

**Para superarla:**
- `leer_opcion` limpia el error con `clear` e `ignore`.
- Usa algoritmos con lambdas en cada operación.

#### Pasos
1. `struct Tarea { std::string texto; bool hecha = false; }` con `urgente() const` → empieza con `'!'`.
2. `int leer_opcion()`: `while (!(std::cin >> op))`: si `std::cin.eof()`, `return 0;`. Si no, `std::cin.clear();`, `std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');` y `"Opción inválida, escribí un número: "`. Después, otro `ignore` y `return op;`.
3. `mostrar(tareas)` con `std::for_each`: `n++ << ". [" << (t.hecha ? "x" : " ") << "] " << t.texto`, o `"(no hay tareas)"`.
4. El menú: copiá el texto de la salida y leé con `leer_opcion()`. 1: `getline` y rechazá vacías o repetidas (`std::any_of`). 2: mostrar. 3: marcar por número (o `"No existe la tarea "`).
5. 4: `std::erase_if` de las hechas y `"Borradas: "`. 5: `std::stable_sort` (urgentes primero, después alfabético) y mostrar. 6: el resumen con `std::count_if`.
6. Al salir: `"¡Hasta luego!"`. Tocá **Ejecutar** y compará.

#### Código inicial
```cpp
#include <algorithm>
#include <iostream>
#include <limits>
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
1
comprar aceite
1
!revisar caldera
1
comprar aceite
x
1
barrer
1

2
3
1
3
9
6
5
4
2
0
```

#### Salida esperada
```
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
Tarea: 
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
Tarea: 
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
Tarea: 
Esa tarea ya existe.
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: Opción inválida, escribí un número: 
Tarea: 
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
Tarea: 
La tarea no puede estar vacía.
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
1. [ ] comprar aceite
2. [ ] !revisar caldera
3. [ ] barrer
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
Número: 
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
Número: 
No existe la tarea 9.
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
3 tareas, 1 hechas, 1 urgentes pendientes
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
1. [ ] !revisar caldera
2. [ ] barrer
3. [x] comprar aceite
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
Borradas: 1
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
1. [ ] !revisar caldera
2. [ ] barrer
1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: 
¡Hasta luego!
```

#### Solución
```cpp
// Jefe R04 - La lista de tareas del Gremio: menu robusto y algoritmos de la STL.
#include <algorithm>
#include <iostream>
#include <limits>
#include <string>
#include <vector>

struct Tarea {
    std::string texto;
    bool hecha = false;
    bool urgente() const { return !texto.empty() && texto[0] == '!'; }
};

int leer_opcion()
{
    int op = 0;
    while (!(std::cin >> op)) {
        if (std::cin.eof()) {
            return 0;
        }
        std::cin.clear();                                                     // limpiar el error
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');   // tirar la linea
        std::cout << "Opción inválida, escribí un número: ";
    }
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    return op;
}

void mostrar(const std::vector<Tarea>& tareas)
{
    if (tareas.empty()) {
        std::cout << "(no hay tareas)\n";
        return;
    }
    int n = 1;
    std::for_each(tareas.begin(), tareas.end(), [&n](const Tarea& t) {
        std::cout << n++ << ". [" << (t.hecha ? "x" : " ") << "] " << t.texto << "\n";
    });
}

int main()
{
    std::vector<Tarea> tareas;
    int op = -1;
    while (op != 0) {
        std::cout << "1 agregar, 2 ver, 3 hecha, 4 limpiar hechas, 5 ordenar, 6 resumen, 0 salir: ";
        op = leer_opcion();
        std::cout << "\n";
        if (op == 1) {
            std::string texto;
            std::cout << "Tarea: ";
            std::getline(std::cin, texto);
            std::cout << "\n";
            auto igual = [&texto](const Tarea& t) { return t.texto == texto; };
            if (texto.empty()) {
                std::cout << "La tarea no puede estar vacía.\n";
            } else if (std::any_of(tareas.begin(), tareas.end(), igual)) {
                std::cout << "Esa tarea ya existe.\n";
            } else {
                tareas.push_back({texto});
            }
        } else if (op == 2) {
            mostrar(tareas);
        } else if (op == 3) {
            std::cout << "Número: ";
            int n = leer_opcion();
            std::cout << "\n";
            if (n >= 1 && n <= static_cast<int>(tareas.size())) {
                tareas[n - 1].hecha = true;
            } else {
                std::cout << "No existe la tarea " << n << ".\n";
            }
        } else if (op == 4) {
            auto borradas = std::erase_if(tareas, [](const Tarea& t) { return t.hecha; });
            std::cout << "Borradas: " << borradas << "\n";
        } else if (op == 5) {
            std::stable_sort(tareas.begin(), tareas.end(), [](const Tarea& a, const Tarea& b) {
                if (a.urgente() != b.urgente()) {
                    return a.urgente();                  // las urgentes primero
                }
                return a.texto < b.texto;
            });
            mostrar(tareas);
        } else if (op == 6) {
            auto urgentes = std::count_if(tareas.begin(), tareas.end(), [](const Tarea& t) { return t.urgente() && !t.hecha; });
            auto hechas = std::count_if(tareas.begin(), tareas.end(), [](const Tarea& t) { return t.hecha; });
            std::cout << tareas.size() << " tareas, " << hechas << " hechas, " << urgentes << " urgentes pendientes\n";
        } else if (op != 0) {
            std::cout << "No existe la opción " << op << ".\n";
        }
    }
    std::cout << "¡Hasta luego!\n";
    return 0;
}
```

#### Al superarla
La lista del Gremio queda ordenada, con las urgentes arriba. Lima tacha la primera: «bajar a los sótanos».

#### Imagen
- Una pizarra del Gremio con una lista de tareas, algunas con [x] y las urgentes marcadas con un signo de admiración rojo.
- Lima tacha una tarea con tiza; Bron se ajusta el cinturón de herramientas.

### Micro-misión R04-N09-P6 · Los tentáculos del Kraken

```meta
lugar: Los sótanos inundados de la Gran Biblioteca
personajes: Bron, Gheco, Lima
criatura: dragon
recompensa: xp 30, monedas 6
antes: R04-N09-M2
```

#### Escena
En los sótanos, el Kraken saca tentáculos de cada estante inundado. Lima baja con una poción y la lima en la mano.
—Cada tentáculo es una entidad. Si las tenemos ordenadas, lo vencemos.

#### Gheco sugiere
Un pequeño sistema de entidades. Algunas pistas:

- las entidades viven en el `Mundo`, cada una con su `id`;
- para saber quién está en cada casilla, un `std::unordered_map` de casilla a ids (el **índice espacial**);
- `views::filter` elige a las que persiguen;
- `erase_if` saca las que se quedaron sin vida;
- antes de borrar una, se avisa a los suscriptos del evento de muerte.

#### Desafío
Armá un pequeño **sistema de entidades** en una grilla de 10 × 5. Cada `Entidad`
tiene id, nombre, símbolo, posición, `optional<int>` vida, `optional<int>` ataque y si
persigue. Un `Mundo` guarda un vector de entidades y ofrece:
- `crear` (asigna el id), `buscar(id)` (con `std::ranges::find` y proyección);
- `mover_perseguidores(objetivo)`: los que persiguen dan un paso hacia el
  objetivo (primero en x, después en y), recorriendo con `views::filter`;
- `combatir(id)`: arma un **índice espacial** (`unordered_map` de casilla → ids) y
  hace que la heroína intercambie golpes con cada enemigo de su casilla;
- `recoger(pos)`: quita (con `erase_if`) y devuelve lo que no tiene vida y está en
  esa casilla;
- `limpiar_muertos()`: avisa a los suscriptos (`std::function`) de cada muerte y
  los borra;
- `dibujar`: cada entidad con su símbolo (`@` Lima, `t` tentáculo, `K` el Kraken,
  `+` la poción); si dos comparten casilla, se ve la última creada.

Lima (40 de vida, 12 de ataque) empieza en (0, 2); hay dos tentáculos que persiguen,
el Kraken quieto en (8, 2) y una poción (+20 de vida) en (3, 2). La entrada es una
palabra con los pasos de Lima (`d` derecha, `i` izquierda, `a` arriba, `b` abajo).
En cada turno: mover a Lima, recoger, mover perseguidores, combatir y limpiar.

**Para superarla:**
- Usa `optional` para los datos que pueden faltar y pregunta antes de usarlos.
- Usa un índice espacial con `unordered_map`.
- Las muertes se avisan por un evento (`std::function`).

#### Pasos
1. `struct Posicion { int x = 0; int y = 0; }` con `operator==` por defecto. `struct Entidad` con id, nombre, símbolo, `pos`, `std::optional<int> vida`, `std::optional<int> ataque` y `bool persigue`.
2. `class Mundo` con `entidades_`, `siguiente_` y una lista de oyentes de muerte (`std::function<void(const Entidad&)>`). `crear(e)` asigna el id. `buscar(id)` → `std::ranges::find(entidades_, id, &Entidad::id)` (o `nullptr`).
3. `mover_perseguidores(objetivo)`: con `std::views::filter` de los que persiguen, un paso en x y, si ya está en esa x, en y.
4. `combatir(id)`: un `std::unordered_map<int, std::vector<int>>` de casilla (`y * 100 + x`) a ids. Con cada enemigo vivo y con ataque en la casilla de Lima, intercambian golpes y se muestra el choque.
5. `recoger(pos)`: `std::erase_if` de lo que no tiene vida en esa casilla, devolviendo los nombres. `limpiar_muertos()`: avisá a los oyentes y borralos. `dibujar(ancho, alto)` con un `std::map` de casillas a símbolos.
6. En `main`: creá a Lima, los dos tentáculos, el Kraken y la poción (datos de la consigna). Suscribí el aviso de muerte. Por cada paso: mover a Lima, recoger (+20 de vida), mover perseguidores, combatir y limpiar. Dibujá al principio y al final, y el renglón final.
7. Tocá **Ejecutar** y compará turno por turno.

#### Código inicial
```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <map>
#include <optional>
#include <ranges>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

int main()
{
    // Escribí tu programa acá
    return 0;
}
```

#### Entrada
```
dddddddbd
```

#### Salida esperada
```
..........
.....t....
@..+....K.
......t...
..........
Turno 1: Lima va a (1, 2)
Turno 2: Lima va a (2, 2)
Turno 3: Lima va a (3, 2)
  Lima junta poción (vida 60)
  Lima y tentáculo chocan: tentáculo queda en 3, Lima en 54
Turno 4: Lima va a (4, 2)
  Lima y tentáculo chocan: tentáculo queda en -9, Lima en 48
  [evento] cae tentáculo
Turno 5: Lima va a (5, 2)
Turno 6: Lima va a (6, 2)
Turno 7: Lima va a (7, 2)
Turno 8: Lima va a (7, 3)
  Lima y tentáculo chocan: tentáculo queda en 3, Lima en 42
Turno 9: Lima va a (8, 3)
  Lima y tentáculo chocan: tentáculo queda en -9, Lima en 36
  [evento] cae tentáculo
..........
..........
........K.
........@.
..........
Lima sigue en pie; enemigos caídos: 2, entidades: 2
```

#### Solución
```cpp
// Jefe R04 - El sistema de entidades: el Kraken y sus tentaculos en una grilla.
#include <algorithm>
#include <functional>
#include <iostream>
#include <map>
#include <optional>
#include <ranges>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

struct Posicion {
    int x = 0;
    int y = 0;
    bool operator==(const Posicion&) const = default;
};

struct Entidad {
    int id = 0;
    std::string nombre;
    char simbolo = '?';
    Posicion pos;
    std::optional<int> vida;          // no todas tienen vida (una pocion no)
    std::optional<int> ataque;        // no todas atacan
    bool persigue = false;            // IA: avanza hacia la heroina
};

class Mundo {
public:
    using Oyente = std::function<void(const Entidad&)>;

    int crear(Entidad e)
    {
        e.id = siguiente_++;
        entidades_.push_back(e);
        return e.id;
    }

    void al_morir(Oyente f) { muertes_.push_back(std::move(f)); }

    Entidad* buscar(int id)
    {
        auto it = std::ranges::find(entidades_, id, &Entidad::id);
        return it == entidades_.end() ? nullptr : &*it;
    }

    // IA: los que persiguen dan un paso hacia el objetivo (primero en x, despues en y).
    void mover_perseguidores(const Posicion& objetivo)
    {
        for (auto& e : entidades_ | std::views::filter([](const Entidad& x) { return x.persigue; })) {
            if (e.pos.x != objetivo.x) {
                e.pos.x += (objetivo.x > e.pos.x) ? 1 : -1;
            } else if (e.pos.y != objetivo.y) {
                e.pos.y += (objetivo.y > e.pos.y) ? 1 : -1;
            }
        }
    }

    // Combate: todos los que comparten casilla con la heroina y tienen ataque intercambian golpes.
    void combatir(int id_heroina)
    {
        Entidad* h = buscar(id_heroina);
        std::unordered_map<int, std::vector<int>> por_casilla;          // indice espacial: casilla -> ids
        for (const auto& e : entidades_) {
            por_casilla[e.pos.y * 100 + e.pos.x].push_back(e.id);
        }
        for (int id : por_casilla[h->pos.y * 100 + h->pos.x]) {
            Entidad* e = buscar(id);
            if (id == id_heroina || !e->vida || !e->ataque || *e->vida <= 0) {
                continue;
            }
            *e->vida -= *h->ataque;
            *h->vida -= *e->ataque;
            std::cout << "  " << h->nombre << " y " << e->nombre << " chocan: " << e->nombre << " queda en " << *e->vida
                      << ", " << h->nombre << " en " << *h->vida << "\n";
        }
    }

    // Juntar: lo que no tiene vida y esta en la misma casilla, se recoge.
    std::vector<std::string> recoger(const Posicion& p)
    {
        std::vector<std::string> juntado;
        std::erase_if(entidades_, [&](const Entidad& e) {
            bool es_objeto = !e.vida && e.pos == p;
            if (es_objeto) {
                juntado.push_back(e.nombre);
            }
            return es_objeto;
        });
        return juntado;
    }

    void limpiar_muertos()
    {
        for (const auto& e : entidades_) {
            if (e.vida && *e.vida <= 0) {
                for (auto& f : muertes_) {
                    f(e);
                }
            }
        }
        std::erase_if(entidades_, [](const Entidad& e) { return e.vida && *e.vida <= 0; });
    }

    void dibujar(int ancho, int alto) const
    {
        std::map<std::pair<int, int>, char> marcas;
        for (const auto& e : entidades_) {
            marcas[{e.pos.y, e.pos.x}] = e.simbolo;
        }
        for (int y = 0; y < alto; y++) {
            for (int x = 0; x < ancho; x++) {
                auto it = marcas.find({y, x});
                std::cout << (it == marcas.end() ? '.' : it->second);
            }
            std::cout << "\n";
        }
    }

    std::size_t cantidad() const { return entidades_.size(); }

private:
    int siguiente_ = 1;
    std::vector<Entidad> entidades_;
    std::vector<Oyente> muertes_;
};

int main()
{
    Mundo mundo;
    int lima = mundo.crear({0, "Lima", '@', {0, 2}, 40, 12, false});
    mundo.crear({0, "tentáculo", 't', {5, 1}, 15, 6, true});
    mundo.crear({0, "tentáculo", 't', {6, 3}, 15, 6, true});
    mundo.crear({0, "Kraken", 'K', {8, 2}, 60, 9, false});
    mundo.crear({0, "poción", '+', {3, 2}, std::nullopt, std::nullopt, false});

    int caidos = 0;
    mundo.al_morir([&caidos](const Entidad& e) {
        caidos++;
        std::cout << "  [evento] cae " << e.nombre << "\n";
    });

    std::string pasos;
    std::cin >> pasos;                            // d = derecha, i = izquierda, a = arriba, b = abajo
    mundo.dibujar(10, 5);
    int turno = 1;
    for (char p : pasos) {
        Entidad* h = mundo.buscar(lima);
        if (h == nullptr) {
            break;
        }
        h->pos.x += (p == 'd') - (p == 'i');
        h->pos.y += (p == 'b') - (p == 'a');
        std::cout << "Turno " << turno++ << ": Lima va a (" << h->pos.x << ", " << h->pos.y << ")\n";
        for (const auto& cosa : mundo.recoger(h->pos)) {
            h->vida = *h->vida + 20;
            std::cout << "  Lima junta " << cosa << " (vida " << *h->vida << ")\n";
        }
        mundo.mover_perseguidores(h->pos);
        mundo.combatir(lima);
        mundo.limpiar_muertos();
    }
    mundo.dibujar(10, 5);
    Entidad* h = mundo.buscar(lima);
    std::cout << (h ? "Lima sigue en pie" : "Lima cayó") << "; enemigos caídos: " << caidos
              << ", entidades: " << mundo.cantidad() << "\n";
    return 0;
}
```

#### Al superarla
El Kraken se hunde y en el agua flota el Catálogo de Plantillas. Lima lo abre en la página de la bisagra: era una plantilla, hecha para cualquier marco.

#### Imagen
- Un sótano inundado de la Gran Biblioteca con estantes hundidos y tentáculos de bronce saliendo del agua, y un kraken enorme al fondo.
- Lima levanta una poción brillante; Bron, con agua hasta la cintura, sostiene la llave inglesa cian.

### Encargo R04-N09-E1 · El despacho de pedidos

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 30
```

#### Consigna

Un depósito despacha pedidos por orden de **vencimiento** (el que vence antes sale
primero; si empatan, el de menor número). Órdenes: `pedido numero zona vence
bultos` y `camion capacidad`: cada camión sale 30 minutos después del anterior y
carga pedidos en orden mientras entren (se detiene en el primero que no entra). Un
pedido cargado después de su vencimiento queda **atrasado**. Al final, mostrá los
bultos por zona, los atrasados (con `views::transform` sobre un vector) y cuántos
quedan.

#### Criterio de aprobación

- Usa `priority_queue` con un comparador que desempata.
- Acumula por zona en un `map`.
- Lista los atrasados con una view.

#### Entrada de ejemplo

```
pedido 1 norte 50 4
pedido 2 sur 20 3
pedido 3 norte 90 6
pedido 4 centro 40 2
camion 6
pedido 5 sur 70 5
camion 10
camion 4
```

#### Salida esperada

```
Camión (min 30): #2 #4
Camión (min 60): #1 #5
Camión (min 90):
Bultos por zona: centro=2 norte=4 sur=8
Atrasados: #2 #1
Quedan: 1
```

#### Solución de referencia

```cpp
// Encargo del Gremio - El despacho de pedidos: prioridad por vencimiento y reporte por zona.
#include <iostream>
#include <map>
#include <queue>
#include <ranges>
#include <string>
#include <vector>

struct Pedido {
    int numero = 0;
    std::string zona;
    int vence = 0;          // hora limite, en minutos desde la apertura
    int bultos = 0;
};

struct VenceDespues {
    bool operator()(const Pedido& a, const Pedido& b) const
    {
        return a.vence != b.vence ? a.vence > b.vence : a.numero > b.numero;
    }
};

int main()
{
    std::priority_queue<Pedido, std::vector<Pedido>, VenceDespues> pendientes;
    std::map<std::string, int> bultos_por_zona;
    std::vector<Pedido> atrasados;
    int reloj = 0;
    std::string orden;
    while (std::cin >> orden) {
        if (orden == "pedido") {
            Pedido p;
            std::cin >> p.numero >> p.zona >> p.vence >> p.bultos;
            pendientes.push(p);
        } else if (orden == "camion") {
            int capacidad = 0;
            std::cin >> capacidad;
            reloj += 30;
            std::cout << "Camión (min " << reloj << "):";
            while (!pendientes.empty() && pendientes.top().bultos <= capacidad) {
                Pedido p = pendientes.top();
                pendientes.pop();
                capacidad -= p.bultos;
                bultos_por_zona[p.zona] += p.bultos;
                if (p.vence < reloj) {
                    atrasados.push_back(p);
                }
                std::cout << " #" << p.numero;
            }
            std::cout << "\n";
        }
    }
    std::cout << "Bultos por zona:";
    for (const auto& [zona, b] : bultos_por_zona) {
        std::cout << " " << zona << "=" << b;
    }
    std::cout << "\nAtrasados:";
    for (int n : atrasados | std::views::transform(&Pedido::numero)) {
        std::cout << " #" << n;
    }
    std::cout << (atrasados.empty() ? " ninguno" : "") << "\nQuedan: " << pendientes.size() << "\n";
    return 0;
}
```

#### Pruebas

##### Camión sin pedidos
```entrada
camion 10
```
```salida
Camión (min 30):
Bultos por zona:
Atrasados: ninguno
Quedan: 0
```

##### Pedido que no entra en ningún camión
```entrada
pedido 1 norte 100 50
camion 10
camion 20
```
```salida
Camión (min 30):
Camión (min 60):
Bultos por zona:
Atrasados: ninguno
Quedan: 1
```

##### Empate de vencimiento
```entrada
pedido 7 sur 60 1
pedido 3 norte 60 1
camion 5
```
```salida
Camión (min 30): #3 #7
Bultos por zona: norte=1 sur=1
Atrasados: ninguno
Quedan: 0
```

### Prueba del sello

#### ¿Por qué hay que llamar a `std::cin.clear()` después de una lectura fallida?

Porque `cin` queda en estado de error y todas las lecturas siguientes fallan hasta limpiarlo.

#### ¿Qué contenedor usarías para sacar siempre el pedido que vence antes?

Una `priority_queue` con un comparador por vencimiento.

#### ¿Por qué la poción tiene `std::nullopt` como vida?

Porque no es un ser vivo: con `optional`, "no tiene vida" es distinto de "tiene 0 de vida".

#### ¿Qué gana el sistema de entidades con el índice espacial?

Encontrar quién está en una casilla sin recorrer todas las entidades.

#### ¿Por qué conviene avisar las muertes con eventos?

Porque quien cuenta, anima o suma puntos no necesita estar dentro del `Mundo`: se suscribe.

### Soluciones (docente)

Jefe de la rama 4. M1 es `11-STL/14-ToDo-List` ampliada (hechas, urgentes, orden estable). M2 reescribe en chico `11-STL/15-Proyecto` (sistema de entidades). El texto del menú se muestra entero en la salida esperada porque la entrada viene de un archivo.
