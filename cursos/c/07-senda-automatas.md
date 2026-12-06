# RAMA S02 · Senda de los Autómatas: Arduino

```meta
tipo: senda
posicion: 7
```

## S02-N01 · Los Autómatas: el primer autómata

```meta
tipo: tema
padre: R05-N05
precio: 3
moneda: comodin
criatura: slime
ejecutable: no
temas: hw.arduino
```

### Crónica

Por el otro camino de la Encrucijada se llega al **Taller de los Autómatas**. En las mesas hay figuras de latón con ojos de vidrio que se prenden y se apagan, brazos que se mueven solos y campanas que suenan cuando alguien pasa.

Kira prende su primera luz en una placa y se queda mirándola un minuto entero, como si fuera magia. Tizón mide cuánto tarda en parpadear: «Un segundo. Exacto. Bien».

—Hasta ahora tu magia vivía adentro de una pantalla —dice {mentor}—. Acá sale al mundo: prende luces, lee botones, mueve cosas. Y la lengua sigue siendo la misma.

### Objetivos

- Compilar y subir un programa (*sketch*) a una placa Arduino.
- Entender `setup()` y `loop()`, y prender y apagar un pin.
- Hacer varias cosas "a la vez" con `millis()` en lugar de `delay()`.
- Mandar mensajes a la compu por el puerto serie.

### Antes de empezar

Todo el camino principal. El lenguaje de Arduino es **C++**, pero para esta Senda alcanza con lo que ya sabés de C.

### Explicación

#### Las herramientas

Hace falta una placa **Arduino Uno o Nano**, un cable USB y el programa **arduino-cli** (o el IDE de Arduino):

```bash
arduino-cli core install arduino:avr                              # una sola vez
arduino-cli compile --fqbn arduino:avr:uno MiSketch               # compilar (la carpeta y el .ino se llaman igual)
arduino-cli upload -p /dev/ttyACM0 --fqbn arduino:avr:uno MiSketch   # subir a la placa
arduino-cli monitor -p /dev/ttyACM0 -c baudrate=115200            # ver lo que manda por el puerto serie
```

El puerto cambia según el sistema: en **Linux** es `/dev/ttyACM0` (o `/dev/ttyUSB0`), y hay que estar en el grupo `dialout` (`sudo usermod -aG dialout $USER` y volver a iniciar sesión); en **Windows** es `COM3`, `COM4`… (se ve en el Administrador de dispositivos o en el IDE de Arduino), y los comandos son los mismos cambiando `-p /dev/ttyACM0` por `-p COM3`. Con el **IDE de Arduino** (Linux y Windows) no hace falta la terminal: Herramientas → Placa y Puerto, y el botón **Subir**. Las misiones con la placa se entregan como `.zip` con la carpeta del sketch.

#### `setup()` y `loop()`

Un sketch no tiene `main`, sino dos funciones: `setup()` corre **una vez** al encender la placa, y `loop()` corre **para siempre** después. Es el bucle de juego, pero en la placa.

```cpp
void setup()
{
  pinMode(LED_BUILTIN, OUTPUT);     // el pin del LED de la placa, como salida
  Serial.begin(115200);             // el puerto serie, a 115200 baudios
}

void loop()
{
  digitalWrite(LED_BUILTIN, HIGH);  // prender (5 voltios)
  delay(500);                       // esperar medio segundo
  digitalWrite(LED_BUILTIN, LOW);   // apagar
  delay(500);
}
```

#### El problema de `delay()`

Mientras hace `delay(500)`, la placa **no hace nada más**, o sea que no lee botones ni sensores. La solución es la misma idea del *delta time*: mirar el reloj y actuar cuando pasó el tiempo.

```cpp
if (millis() - ultimoCambio >= 400) {   // millis(): milisegundos desde que se encendió
  ultimoCambio = millis();
  // ...cambiar el LED
}
```

`millis()` devuelve un `unsigned long`. La resta `millis() - ultimoCambio` funciona bien incluso cuando el contador da la vuelta (a los 49 días).

#### El puerto serie

`Serial.print` y `Serial.println` mandan texto por el cable USB. Del otro lado, el monitor serie (o un programa tuyo) lo lee. Las dos puntas tienen que usar la **misma velocidad**, 115200.

### Código de ejemplo

```cpp
/*
 * S02-N01 - El primer automata: parpadear sin detener la placa.
 * delay() congela todo; con millis() la placa puede hacer varias cosas "a la vez".
 */
const int LED = LED_BUILTIN;              // pin 13 en el Uno
const unsigned long MEDIO_PERIODO = 400;  // milisegundos

unsigned long ultimoCambio = 0;
bool encendido = false;
unsigned long parpadeos = 0;

void setup()
{
  pinMode(LED, OUTPUT);
  Serial.begin(115200);                  // la misma velocidad que el monitor serie
  Serial.println("Automata listo");
}

void loop()
{
  unsigned long ahora = millis();         // milisegundos desde que se encendio la placa
  if (ahora - ultimoCambio >= MEDIO_PERIODO) {
    ultimoCambio = ahora;
    encendido = !encendido;
    digitalWrite(LED, encendido ? HIGH : LOW);
    if (encendido) {
      parpadeos++;
      Serial.print("parpadeo #");
      Serial.println(parpadeos);
    }
  }
  // aca la placa esta libre para leer botones, sensores, etc.
}
```

### ¿Para qué sirve?

Arduino y placas parecidas están en impresoras 3D, estaciones meteorológicas caseras, sistemas de riego, alarmas, robots educativos y prototipos de productos que después se fabrican. Las máquinas de estados con `millis()` (como el semáforo del encargo) son la forma en que se programan los controladores de ascensores, lavarropas y semáforos de verdad.

### Errores habituales

**Slime: el sketch mal nombrado.** El archivo `.ino` tiene que llamarse igual que su carpeta: `Blink/Blink.ino`.

**Ogro: el monitor mudo o con basura.** Si `Serial.begin` y el monitor tienen distinta velocidad, aparecen caracteres raros o nada.

**Troll: el puerto ocupado.** No se puede subir el sketch mientras el monitor serie tiene el puerto abierto (`Device or resource busy`).

**Ogro: `delay` que traba todo.** Con `delay`, un botón apretado durante la espera no se detecta.

**Goblin: `millis()` en un `int`.** Un `int` del Uno tiene 16 bits, así que a los 32 segundos se desborda. Siempre va `unsigned long`.

### Micro-misión S02-N01-P1 · Parpadear sin delay

```meta
lugar: El Taller de los Autómatas
personajes: Kira, Gheco, Tizón
carta: El tiempo sin frenar | guardar cuándo fue el último cambio · si ya pasó el intervalo, cambiar y anotar el momento · millis() en la placa
recompensa: xp 15, oro 15
```

#### Escena
Kira prende su primera luz y se queda mirándola un minuto entero. Con `delay`, la placa no hace **nada más** mientras espera. Tizón quiere que parpadee y que, a la vez, siga escuchando. Acá no hay placa: se prueba la lógica del autómata sola, con el tiempo y los pines simulados. En la placa de verdad, lo mismo va adentro de loop().

#### Gheco sugiere
En una placa como Arduino, el programa es un bucle que se repite todo el tiempo. Si para hacer parpadear un led esperás medio segundo sin hacer nada, la placa no puede atender nada más mientras tanto (ni un botón).

El truco es **mirar el reloj** en vez de esperar. Guardás en `ultimo` el momento del último cambio, y en cada vuelta preguntás:

```c
if (ahora - ultimo >= INTERVALO) { ... }
```

Si ya pasó el intervalo, cambiás el led y anotás `ultimo = ahora`. Si no, seguís con otras cosas.

#### Desafío
Completá la condición y lo que se anota.

#### Pasos
1. Hay dos `___`.
2. En el `if` va que ya pasó el intervalo desde la última vez: `ahora - ultimo >= INTERVALO`.
3. Después de cambiar el led, anotá cuándo, con `ultimo = ahora`.
4. Tocá **Ejecutar**. Tiene que cambiar cada 500 ms.

#### Código inicial
```c
#include <stdio.h>
#include <stdbool.h>

#define INTERVALO 500

int main(void)
{
    bool led = false;
    unsigned long ultimo = 0;
    for (unsigned long ahora = 0; ahora <= 2000; ahora += 100) {
        if (___) {
            led = !led;
            ___;
            printf("%lu ms: led %s\n", ahora, led ? "prendido" : "apagado");
        }
    }
    return 0;
}
```

#### Salida esperada
```
500 ms: led prendido
1000 ms: led apagado
1500 ms: led prendido
2000 ms: led apagado
```

#### Solución
```c
#include <stdio.h>
#include <stdbool.h>

#define INTERVALO 500

int main(void)
{
    bool led = false;
    unsigned long ultimo = 0;
    for (unsigned long ahora = 0; ahora <= 2000; ahora += 100) {
        if (ahora - ultimo >= INTERVALO) {
            led = !led;
            ultimo = ahora;
            printf("%lu ms: led %s\n", ahora, led ? "prendido" : "apagado");
        }
    }
    return 0;
}
```

#### Al superarla
Cada medio segundo, exacto. Tizón lo mide: «Quinientos. Exacto. Bien». Y la placa sigue libre para escuchar lo que venga.

#### Imagen
- Una placa de electrónica con un led rojo que parpadea, sobre una mesa de latón.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) mira el led, fascinada.
- Tizón (enano joven, pelo rojizo revuelto, hollín en las mejillas, antiparras en la frente, un calibre de bronce colgado del cuello) con un cronómetro.

### Micro-misión S02-N01-P2 · El semáforo del Taller

```meta
lugar: El Taller de los Autómatas
personajes: Kira, Gheco, Chispa
carta: Secuencias con tiempo | un estado y cuánto dura cada uno · al terminar el tiempo, pasar al siguiente · % para volver a empezar
recompensa: xp 15, oro 15
```

#### Escena
La puerta del Taller tiene un semáforo para que los autómatas no choquen. Chispa lo cruza siempre en rojo «porque tiene apuro». Kira programa el ciclo.

#### Gheco sugiere
Un semáforo es una máquina de estados con reloj: verde dura 3000 ms, amarillo 1000 y rojo 2000.

Guardás desde cuándo está en el estado actual. Cuando pasó su duración, se pasa al siguiente y se anota el momento del cambio.

Para pasar al siguiente en ronda (0, 1, 2, 0, 1…) sirve el resto, `(estado + 1) % 3`. Después del 2, `3 % 3` da 0 y vuelve al verde.

#### Desafío
Completá el cambio de estado.

#### Pasos
1. Hay un `___` en `estado = ___;`.
2. Pasá al siguiente y volvé a 0 después del 2, con `(estado + 1) % 3`.
3. Tocá **Ejecutar**. Tiene que salir verde, amarillo, rojo y verde.

#### Código inicial
```c
#include <stdio.h>

int main(void)
{
    const char *nombres[3] = { "verde", "amarillo", "rojo" };
    unsigned long duracion[3] = { 3000, 1000, 2000 };
    int estado = 0;
    unsigned long desde = 0;
    printf("0 ms: verde\n");
    for (unsigned long ahora = 0; ahora <= 8000; ahora += 500) {
        if (ahora - desde >= duracion[estado]) {
            estado = ___;
            desde = ahora;
            printf("%lu ms: %s\n", ahora, nombres[estado]);
        }
    }
    return 0;
}
```

#### Salida esperada
```
0 ms: verde
3000 ms: amarillo
4000 ms: rojo
6000 ms: verde
```

#### Solución
```c
#include <stdio.h>

int main(void)
{
    const char *nombres[3] = { "verde", "amarillo", "rojo" };
    unsigned long duracion[3] = { 3000, 1000, 2000 };
    int estado = 0;
    unsigned long desde = 0;
    printf("0 ms: verde\n");
    for (unsigned long ahora = 0; ahora <= 8000; ahora += 500) {
        if (ahora - desde >= duracion[estado]) {
            estado = (estado + 1) % 3;
            desde = ahora;
            printf("%lu ms: %s\n", ahora, nombres[estado]);
        }
    }
    return 0;
}
```

#### Al superarla
Verde, amarillo, rojo, verde. Chispa espera el verde por primera vez, y le parece una eternidad. Fueron dos segundos.

#### Imagen
- Un semáforo de latón con tres luces en la puerta del Taller.
- Chispa (mercader alto y flaco, sombrero de ala corta, chaqueta larga con muchos bolsillos, bufanda naranja, diente de oro) esperando, impaciente, con un pie golpeando el piso.

### Micro-misión S02-N01-P3 · Los bits del puerto

```meta
lugar: El Taller de los Autómatas
personajes: Kira, Gheco, Tizón
carta: Pines como bits | un byte puede ser 8 leds · encender: puerto |= (1 << pin) · apagar: puerto &= ~(1 << pin)
recompensa: xp 15, oro 15
```

#### Escena
El autómata tiene 8 leds en el pecho, y el Taller los guarda en un solo byte, con un bit para cada led. Tizón quiere encender el 0 y el 3 y apagar el 7, sin tocar los demás.

#### Gheco sugiere
En una placa, varios leds se manejan con un solo byte, el **puerto**: cada bit es un pin (1 prendido, 0 apagado). Es lo mismo que las banderas de la rama 1:

- para prender el pin `n`, `puerto |= (1 << n);`
- para apagarlo, `puerto &= ~(1 << n);`

`%02X` muestra el byte en hexadecimal con dos cifras y letras mayúsculas.

`0x80` es un número escrito en **hexadecimal** (128). En binario es `10000000`, con el bit 7 prendido.

#### Desafío
Completá el encendido y el apagado.

#### Pasos
1. Hay tres `___`.
2. Para prender un bit se usa `|=`: `puerto |= (1 << 0);` y `puerto |= (1 << 3);`.
3. Para apagarlo se usa `&=` con el `~`: `puerto &= ~(1 << 7);`.
4. Tocá **Ejecutar**. Tiene que terminar con `0x09`.

#### Código inicial
```c
#include <stdio.h>

void mostrar(unsigned char puerto)
{
    for (int pin = 7; pin >= 0; pin--) {
        putchar(puerto & (1 << pin) ? '*' : '.');
    }
    printf("  0x%02X\n", puerto);
}

int main(void)
{
    unsigned char puerto = 0x80;
    mostrar(puerto);
    puerto ___ (1 << 0);
    puerto ___ (1 << 3);
    mostrar(puerto);
    puerto ___ ~(1 << 7);
    mostrar(puerto);
    return 0;
}
```

#### Salida esperada
```
*.......  0x80
*...*..*  0x89
....*..*  0x09
```

#### Solución
```c
#include <stdio.h>

void mostrar(unsigned char puerto)
{
    for (int pin = 7; pin >= 0; pin--) {
        putchar(puerto & (1 << pin) ? '*' : '.');
    }
    printf("  0x%02X\n", puerto);
}

int main(void)
{
    unsigned char puerto = 0x80;
    mostrar(puerto);
    puerto |= (1 << 0);
    puerto |= (1 << 3);
    mostrar(puerto);
    puerto &= ~(1 << 7);
    mostrar(puerto);
    return 0;
}
```

#### Al superarla
Dos leds prendidos, uno apagado, el resto intacto. El pecho del autómata dibuja una carita. Tizón jura que no fue a propósito.

#### Imagen
- El pecho de un autómata de latón con una fila de 8 leds, algunos encendidos.
- Tizón (enano joven, pelo rojizo revuelto, hollín en las mejillas, antiparras en la frente, un calibre de bronce colgado del cuello) sonríe, sospechosamente.

### Misión S02-N01-M1 · SOS en Morse

```meta
entrega: archivo
entorno: local
monedas: 5
xp: 20
extensiones: zip, ino
```

#### Consigna

Hacé que el LED de la placa transmita **SOS** en código Morse, una y otra vez: tres señales cortas, tres largas y tres cortas. Con una unidad de 200 ms: el punto dura 1 unidad y la raya 3; entre señales hay 1 unidad de silencio, entre letras 3 y entre palabras 7. Escribí funciones `senal(unidades)` y `letra(codigo)` (por ejemplo, `letra("...")`). Mandá `... --- ...` por el puerto serie en cada vuelta.

#### Criterio de aprobación

- Respeta los tiempos del Morse con una unidad de 200 ms.
- Usa funciones para la señal y la letra.
- Manda el mensaje por el puerto serie.

#### Solución de referencia

```cpp
/* S02-N01 Mision 1 - SOS en Morse: tres cortos, tres largos, tres cortos, con una pausa. */
const int LED = LED_BUILTIN;
const int PUNTO = 200;                    // la unidad de tiempo del Morse, en ms

void senal(int unidades)
{
  digitalWrite(LED, HIGH);
  delay(PUNTO * unidades);
  digitalWrite(LED, LOW);
  delay(PUNTO);                           // silencio de una unidad entre senales
}

void letra(const char *codigo)
{
  for (int i = 0; codigo[i] != '\0'; i++) {
    senal(codigo[i] == '.' ? 1 : 3);      // punto: 1 unidad; raya: 3
  }
  delay(PUNTO * 2);                       // entre letras: 3 unidades en total
}

void setup()
{
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
}

void loop()
{
  Serial.println("... --- ...");
  letra("...");
  letra("---");
  letra("...");
  delay(PUNTO * 4);                       // entre palabras: 7 unidades en total
}
```

### Misión S02-N01-M2 · Dos ritmos a la vez

```meta
entrega: archivo
entorno: local
monedas: 5
xp: 20
extensiones: zip, ino
```

#### Consigna

Conectá dos LEDs (con su resistencia de 220 Ω) a los pines 12 y 11. Hacé que uno cambie cada 250 ms y el otro cada 700 ms, **a la vez**, sin `delay`. Guardá los datos de cada parpadeo en un `struct` (pin, medio período, último cambio, estado) y actualizalos con una misma función.

#### Criterio de aprobación

- No usa `delay`: todo va con `millis()`.
- Cada LED tiene su struct y se actualiza con la misma función.
- Los dos ritmos son independientes.

#### Solución de referencia

```cpp
/* S02-N01 Mision 2 - Dos ritmos a la vez: dos LEDs con periodos distintos, sin delay. */
const int LED_A = 12, LED_B = 11;

struct Parpadeo {
  int pin;
  unsigned long medioPeriodo;
  unsigned long ultimo;
  bool encendido;
};

Parpadeo leds[] = { { LED_A, 250, 0, false }, { LED_B, 700, 0, false } };

void actualizar(Parpadeo &p, unsigned long ahora)
{
  if (ahora - p.ultimo >= p.medioPeriodo) {
    p.ultimo = ahora;
    p.encendido = !p.encendido;
    digitalWrite(p.pin, p.encendido ? HIGH : LOW);
  }
}

void setup()
{
  for (auto &p : leds) {
    pinMode(p.pin, OUTPUT);
  }
  Serial.begin(115200);
}

void loop()
{
  unsigned long ahora = millis();
  for (auto &p : leds) {
    actualizar(p, ahora);
  }
}
```

### Encargo S02-N01-E1 · El semáforo del Gremio

```meta
entrega: archivo
entorno: local
monedas: 1
xp: 20
extensiones: zip, ino
```

#### Consigna

Con tres LEDs (rojo en el 10, amarillo en el 9, verde en el 8), programá un semáforo: rojo 5 s, verde 4 s, amarillo 1,5 s, y vuelta a empezar. Usá un `enum` para los estados, un array con la duración de cada uno y `millis()`. Avisá cada cambio por el puerto serie.

#### Criterio de aprobación

- Es una máquina de estados con `enum`.
- Las duraciones están en un array.
- No usa `delay`.

#### Solución de referencia

```cpp
/* S02-N01 Encargo - El semaforo del Gremio: una maquina de estados con millis(). */
const int ROJO = 10, AMARILLO = 9, VERDE = 8;

enum Estado { EN_ROJO, EN_VERDE, EN_AMARILLO };
const unsigned long DURACION[] = { 5000, 4000, 1500 };   // ms de cada estado
const char *NOMBRE[] = { "rojo", "verde", "amarillo" };

Estado estado = EN_ROJO;
unsigned long desde = 0;

void mostrar(Estado e)
{
  digitalWrite(ROJO, e == EN_ROJO ? HIGH : LOW);
  digitalWrite(VERDE, e == EN_VERDE ? HIGH : LOW);
  digitalWrite(AMARILLO, e == EN_AMARILLO ? HIGH : LOW);
  Serial.print("semaforo en ");
  Serial.println(NOMBRE[e]);
}

void setup()
{
  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
  Serial.begin(115200);
  mostrar(estado);
}

void loop()
{
  if (millis() - desde >= DURACION[estado]) {
    desde = millis();
    estado = estado == EN_ROJO ? EN_VERDE : estado == EN_VERDE ? EN_AMARILLO : EN_ROJO;
    mostrar(estado);
  }
}
```

### Prueba del sello

#### ¿Qué diferencia hay entre `setup()` y `loop()`?

`setup()` se ejecuta una vez al encender o resetear la placa; `loop()` se repite para siempre después.

#### ¿Por qué conviene `millis()` en lugar de `delay()`?

Porque `delay()` detiene la placa: mientras espera no puede leer botones ni sensores. Con `millis()` se revisa el tiempo sin frenar.

#### ¿Por qué `millis()` se guarda en un `unsigned long`?

Porque crece rápido: en un `int` de 16 bits se desbordaría a los 32 segundos.

#### ¿Qué tiene que coincidir entre la placa y el monitor serie?

La velocidad (los baudios), por ejemplo 115200.

### Soluciones (docente)

Senda basada en `FullCursos/15-Arduino` (01 a 07). Las entregas con placa son archivos; se prueban subiéndolos a un Uno.

## S02-N02 · Botones y perillas

```meta
tipo: tema
padre: S02-N01
precio: 10
criatura: ogro
ejecutable: no
temas: hw.entradas
usa: hw.arduino
```

### Crónica

Los autómatas del Taller no solo hablan: **escuchan**. Tienen botones, palancas y perillas que la gente toca, y responden a cada gesto.

Kira aprieta un botón **una** vez y el autómata cuenta **siete**. Lo aprieta de nuevo: once. Tizón se pasa la tarde mirando el botón con la lupa hasta que lo ve: el contacto **rebota** como una pelota antes de quedarse quieto.

—Un botón parece la cosa más simple del mundo —dice {mentor}—. Hasta que lo mirás de cerca.

### Objetivos

- Leer botones con `INPUT_PULLUP` y filtrar el **rebote**.
- Leer valores analógicos (una perilla, un sensor) con `analogRead` y convertirlos con `map`.
- Controlar el brillo de un LED con PWM (`analogWrite`).

### Antes de empezar

El primer autómata (S02-N01).

### Explicación

#### Botones con `INPUT_PULLUP`

Un pin sin conectar lee valores al azar. `INPUT_PULLUP` activa una resistencia interna que lo mantiene en `HIGH`; el botón lo conecta a tierra (`GND`) al apretarlo. Por eso la lógica queda **invertida**:

```cpp
pinMode(2, INPUT_PULLUP);                  // pin 2 ---[botón]--- GND, sin resistencia externa
bool apretado = digitalRead(2) == LOW;     // apretado = LOW
```

#### El rebote

Un botón mecánico, al cerrarse, **rebota**: durante uno o dos milisegundos se abre y se cierra varias veces. Si se cuenta cada cambio, una pulsación cuenta como cinco. La solución es aceptar un cambio solo si se mantuvo **estable** un tiempo (20 ms):

```cpp
if (leido != ultimoLeido) {                // cambió: todavía puede ser rebote
  ultimoLeido = leido;
  ultimoCambio = millis();
}
if (millis() - ultimoCambio > 20 && leido != estable) {
  estable = leido;                         // se mantuvo: es un cambio de verdad
}
```

#### Lo analógico

`analogRead(A0)` mide un voltaje entre 0 y 5 V y devuelve un número entre **0 y 1023**. Una perilla (potenciómetro) con los extremos a 5 V y GND y el medio en A0 da todo el rango. `map(valor, 0, 1023, 0, 100)` convierte a otra escala (una regla de tres entera).

#### PWM: medio encendido

Un pin digital solo puede estar prendido o apagado. `analogWrite(pin, 0..255)` lo prende y apaga muy rápido: con 128 está prendido la mitad del tiempo y el LED se ve a media luz. Solo funciona en los pines marcados con `~` (en el Uno: 3, 5, 6, 9, 10 y 11).

### Código de ejemplo

```cpp
/*
 * S02-N02 - Botones y perillas: un boton con INPUT_PULLUP y antirrebote,
 * y una perilla (potenciometro) leida con analogRead.
 *   boton:  pin 2 ---[ boton ]--- GND      (sin resistencia: la pone INPUT_PULLUP)
 *   perilla: extremos a 5V y GND, el medio a A0
 */
const int BOTON = 2, PERILLA = A0;
const unsigned long ANTIRREBOTE_MS = 20;

int estadoEstable = HIGH, ultimoLeido = HIGH;
unsigned long ultimoCambio = 0;
unsigned long ultimoEnvio = 0;

void setup()
{
  pinMode(BOTON, INPUT_PULLUP);           // suelto: HIGH; apretado: LOW (logica invertida)
  Serial.begin(115200);
}

void loop()
{
  int leido = digitalRead(BOTON);
  if (leido != ultimoLeido) {             // cambio: puede ser rebote, se espera
    ultimoLeido = leido;
    ultimoCambio = millis();
  }
  if (millis() - ultimoCambio > ANTIRREBOTE_MS && leido != estadoEstable) {
    estadoEstable = leido;                // estable el tiempo suficiente: es de verdad
    Serial.println(estadoEstable == LOW ? "BOTON apretado" : "BOTON suelto");
  }

  if (millis() - ultimoEnvio >= 250) {    // la perilla, cuatro veces por segundo
    ultimoEnvio = millis();
    int valor = analogRead(PERILLA);      // 0..1023
    int porcentaje = map(valor, 0, 1023, 0, 100);
    Serial.print("PERILLA ");
    Serial.print(valor);
    Serial.print(" (");
    Serial.print(porcentaje);
    Serial.println("%)");
  }
}
```

### ¿Para qué sirve?

El antirrebote está en todo aparato con botones: controles remotos, teclados, ascensores, microondas. La lectura analógica es la base de cualquier sensor (temperatura, luz, humedad del suelo, fuerza) y el PWM controla el brillo de las pantallas, la velocidad de los motores y la posición de los servos en robótica.

### Errores habituales

**Ogro: la lógica al revés.** Con `INPUT_PULLUP`, apretado es `LOW`. Si no se invierte, el programa cree que el botón está apretado todo el tiempo.

**Ogro: contar los rebotes.** Así, una pulsación cuenta varias veces.

**Ogro: contar mientras se mantiene.** Si contás cada vez que se lee `LOW` en lugar del **flanco** (el momento en que pasa de suelto a apretado), mantenerlo apretado suma sin parar.

**Slime: PWM en un pin sin `~`.** `analogWrite` en un pin sin PWM solo prende o apaga.

**Goblin: la lectura que tiembla.** Las lecturas analógicas varían un poco aunque la perilla esté quieta, así que para avisar cambios hace falta un umbral.

### Micro-misión S02-N02-P1 · El botón que rebota

```meta
lugar: El Taller de los Autómatas
personajes: Kira, Gheco, Tizón
carta: Antirrebote | el contacto rebota unos milisegundos · aceptar el cambio solo si la lectura se mantuvo estable un tiempo · contar al apretar, no al rebotar
recompensa: xp 15, oro 15
```

#### Escena
Kira aprieta un botón **una** vez y el autómata cuenta **siete**. Tizón se pasa la tarde mirando el botón con la lupa hasta que lo ve: el contacto **rebota** como una pelota. Acá no hay placa: se prueba la lógica del autómata sola, con el tiempo y los pines simulados. En la placa de verdad, lo mismo va adentro de loop().

#### Gheco sugiere
Un botón de verdad **rebota**: al apretarlo, durante unos milisegundos la placa lee apretado, suelto, apretado, suelto… muy rápido. Si contaras cada cambio, una sola pulsación contaría como varias.

La solución (*debounce*): guardás la última lectura y desde cuándo está así. El estado «de verdad» recién cambia cuando la lectura se mantuvo igual al menos `ESTABLE` milisegundos. Y la pulsación se cuenta cuando ese estado de verdad pasa a apretado.

#### Desafío
Completá la condición de lectura estable.

#### Pasos
1. Hay un `___` en el `if`.
2. La lectura es estable si no cambió durante `ESTABLE` ms, o sea, `ahora - desde >= ESTABLE`.
3. Tocá **Ejecutar**. Tiene que salir `pulsaciones: 1`.

#### Código inicial
```c
#include <stdio.h>
#include <stdbool.h>

#define ESTABLE 20

int main(void)
{
    /* lecturas cada 5 ms: 1 = apretado (rebota al apretar y al soltar) */
    int lectura[16] = { 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 0 };
    int estable = 0, ultima = 0, pulsaciones = 0;
    unsigned long desde = 0;
    for (int i = 0; i < 16; i++) {
        unsigned long ahora = i * 5;
        if (lectura[i] != ultima) {
            ultima = lectura[i];
            desde = ahora;
        }
        if (___ && ultima != estable) {
            estable = ultima;
            if (estable == 1) {
                pulsaciones++;
                printf("%2lu ms: apretado\n", ahora);
            }
        }
    }
    printf("pulsaciones: %d\n", pulsaciones);
    return 0;
}
```

#### Salida esperada
```
35 ms: apretado
pulsaciones: 1
```

#### Solución
```c
#include <stdio.h>
#include <stdbool.h>

#define ESTABLE 20

int main(void)
{
    /* lecturas cada 5 ms: 1 = apretado (rebota al apretar y al soltar) */
    int lectura[16] = { 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 0 };
    int estable = 0, ultima = 0, pulsaciones = 0;
    unsigned long desde = 0;
    for (int i = 0; i < 16; i++) {
        unsigned long ahora = i * 5;
        if (lectura[i] != ultima) {
            ultima = lectura[i];
            desde = ahora;
        }
        if (ahora - desde >= ESTABLE && ultima != estable) {
            estable = ultima;
            if (estable == 1) {
                pulsaciones++;
                printf("%2lu ms: apretado\n", ahora);
            }
        }
    }
    printf("pulsaciones: %d\n", pulsaciones);
    return 0;
}
```

#### Al superarla
Una pulsación, aunque el contacto rebotó cuatro veces. Tizón guarda la lupa con cariño, porque fue su gran descubrimiento.

#### Imagen
- Un botón de latón visto con lupa, con chispitas de rebote en el contacto.
- Tizón (enano joven, pelo rojizo revuelto, hollín en las mejillas, antiparras en la frente, un calibre de bronce colgado del cuello) con la lupa en la mano, triunfante.

### Micro-misión S02-N02-P2 · La perilla y el servo

```meta
lugar: El Taller de los Autómatas
personajes: Kira, Gheco, Chispa
carta: map() | llevar un valor de un rango a otro · (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min · la perilla da 0 a 1023, el servo va de 0 a 180
recompensa: xp 15, oro 15
```

#### Escena
La perilla del autómata da números de 0 a 1023, y el brazo (un servo) va de 0 a 180 grados. Chispa giró la perilla al máximo y el brazo intentó ir a 1023 grados. Hubo un ruido feo.

#### Gheco sugiere
Una perilla da un número de 0 a 1023, pero un servo (un motorcito que gira a un ángulo) quiere de 0 a 180. Hay que pasar de un rango al otro, y eso es una **regla de tres**.

`mapear(x, in_min, in_max, out_min, out_max)`: cuánto avanzó `x` en el rango de entrada, por el tamaño del rango de salida, dividido el tamaño del rango de entrada, más el comienzo del rango de salida.

Con enteros, **multiplicá antes de dividir**: si dividís primero, la división entera se come los decimales.

#### Desafío
Completá la cuenta de `mapear`.

#### Pasos
1. Hay un `___` en el `return`.
2. Es la regla de tres de un rango al otro, `(x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min`.
3. Tocá **Ejecutar**. `512` tiene que dar 90 grados.

#### Código inicial
```c
#include <stdio.h>

long mapear(long x, long in_min, long in_max, long out_min, long out_max)
{
    return ___;
}

int main(void)
{
    long lecturas[4] = { 0, 512, 767, 1023 };
    for (int i = 0; i < 4; i++) {
        printf("perilla %4ld -> brazo a %3ld grados\n", lecturas[i], mapear(lecturas[i], 0, 1023, 0, 180));
    }
    return 0;
}
```

#### Salida esperada
```
perilla    0 -> brazo a   0 grados
perilla  512 -> brazo a  90 grados
perilla  767 -> brazo a 134 grados
perilla 1023 -> brazo a 180 grados
```

#### Solución
```c
#include <stdio.h>

long mapear(long x, long in_min, long in_max, long out_min, long out_max)
{
    return (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min;
}

int main(void)
{
    long lecturas[4] = { 0, 512, 767, 1023 };
    for (int i = 0; i < 4; i++) {
        printf("perilla %4ld -> brazo a %3ld grados\n", lecturas[i], mapear(lecturas[i], 0, 1023, 0, 180));
    }
    return 0;
}
```

#### Al superarla
De 0 a 180, sin ruidos feos. El brazo del autómata saluda a Chispa. Chispa no sabe si es un saludo o una amenaza.

#### Imagen
- Un brazo de autómata de latón que gira suave, con una perilla al lado.
- Chispa (mercader alto y flaco, sombrero de ala corta, chaqueta larga con muchos bolsillos, bufanda naranja, diente de oro) devuelve el saludo, inseguro.

### Micro-misión S02-N02-P3 · Promediar la perilla

```meta
lugar: El Taller de los Autómatas
personajes: Kira, Gheco, Tizón
carta: Suavizar lecturas | las lecturas analógicas tiemblan · promediar las últimas N con un array circular · la suma se actualiza sin recorrer todo
recompensa: xp 15, oro 15
```

#### Escena
La perilla tiembla: 510, 515, 508, 600 (un salto), 512… y el brazo tiembla con ella. Tizón propone promediar las últimas 4 lecturas.

#### Gheco sugiere
Las lecturas de un sensor tiemblan un poco. Para suavizarlas se promedian las últimas 4, y eso es un **promedio móvil**.

Se guardan en un array de 4 que se usa en ronda (posición `i % 4`). Para no sumar todo de nuevo cada vez, al llegar una lectura:

1. restás de la suma la que estaba en ese lugar (la que sale);
2. guardás la nueva en su lugar;
3. la sumás.

El promedio es `suma / 4`, recién cuando ya hay 4 lecturas.

#### Desafío
Completá la actualización de la suma.

#### Pasos
1. Hay dos `___`.
2. Antes de pisar la lectura vieja, restala con `suma -= ventana[pos];`.
3. Después de guardar la nueva, sumala con `suma += ventana[pos];`.
4. Tocá **Ejecutar**. La última tiene que dar `promedio 511`.

#### Código inicial
```c
#include <stdio.h>

#define N 4

int main(void)
{
    int lecturas[8] = { 510, 515, 508, 600, 512, 509, 514, 511 };
    int ventana[N] = { 0 };
    int suma = 0;
    for (int i = 0; i < 8; i++) {
        int pos = i % N;
        suma -= ___;
        ventana[pos] = lecturas[i];
        suma += ___;
        if (i >= N - 1) {
            printf("lectura %d: promedio %d\n", lecturas[i], suma / N);
        }
    }
    return 0;
}
```

#### Salida esperada
```
lectura 600: promedio 533
lectura 512: promedio 533
lectura 509: promedio 532
lectura 514: promedio 533
lectura 511: promedio 511
```

#### Solución
```c
#include <stdio.h>

#define N 4

int main(void)
{
    int lecturas[8] = { 510, 515, 508, 600, 512, 509, 514, 511 };
    int ventana[N] = { 0 };
    int suma = 0;
    for (int i = 0; i < 8; i++) {
        int pos = i % N;
        suma -= ventana[pos];
        ventana[pos] = lecturas[i];
        suma += ventana[pos];
        if (i >= N - 1) {
            printf("lectura %d: promedio %d\n", lecturas[i], suma / N);
        }
    }
    return 0;
}
```

#### Al superarla
El salto de 600 apenas mueve el promedio. El brazo deja de temblar. Tizón, en cambio, tiembla de emoción.

#### Imagen
- Un gráfico de líneas sobre un pergamino: una línea que tiembla y otra suave encima.
- Tizón (enano joven, pelo rojizo revuelto, hollín en las mejillas, antiparras en la frente, un calibre de bronce colgado del cuello) emocionado.

### Misión S02-N02-M1 · El contador de golpes

```meta
entrega: archivo
entorno: local
monedas: 5
xp: 20
extensiones: zip, ino
```

#### Consigna

Contá cuántas veces se aprieta un botón (en el pin 2, con `INPUT_PULLUP`), sin contar rebotes ni sumar mientras se mantiene apretado: se cuenta el **flanco** de suelto a apretado. Mostrá el total por el puerto serie en cada golpe. Si se mantiene apretado 2 segundos, el contador vuelve a cero (una sola vez por pulsación).

#### Criterio de aprobación

- Filtra el rebote con `millis()`.
- Cuenta el flanco, no el estado.
- El reinicio por pulsación larga ocurre una sola vez.

#### Solución de referencia

```cpp
/* S02-N02 Mision 1 - El contador de golpes: cuenta pulsaciones sin rebotes; mantenido 2 s, vuelve a cero. */
const int BOTON = 2;
const unsigned long ANTIRREBOTE_MS = 20, REINICIO_MS = 2000;

int estable = HIGH, ultimoLeido = HIGH;
unsigned long ultimoCambio = 0, apretadoDesde = 0;
unsigned int golpes = 0;
bool reiniciado = false;

void setup()
{
  pinMode(BOTON, INPUT_PULLUP);
  Serial.begin(115200);
  Serial.println("golpes: 0");
}

void loop()
{
  int leido = digitalRead(BOTON);
  if (leido != ultimoLeido) {
    ultimoLeido = leido;
    ultimoCambio = millis();
  }
  if (millis() - ultimoCambio > ANTIRREBOTE_MS && leido != estable) {
    estable = leido;
    if (estable == LOW) {                 // flanco de bajada: se apreto
      apretadoDesde = millis();
      reiniciado = false;
      golpes++;
      Serial.print("golpes: ");
      Serial.println(golpes);
    }
  }
  if (estable == LOW && !reiniciado && millis() - apretadoDesde >= REINICIO_MS) {
    golpes = 0;
    reiniciado = true;
    Serial.println("golpes: 0 (reinicio)");
  }
}
```

### Misión S02-N02-M2 · La perilla y el brillo

```meta
entrega: archivo
entorno: local
monedas: 5
xp: 20
extensiones: zip, ino
```

#### Consigna

Con una perilla en A0 y un LED (con resistencia) en el pin 9, hacé que el brillo del LED siga a la perilla: leé con `analogRead`, convertí de 0–1023 a 0–255 con `map` y escribí con `analogWrite`. Mandá el brillo por el puerto serie solo cuando cambie en 5 o más.

#### Criterio de aprobación

- Convierte con `map` al rango de `analogWrite`.
- Usa un pin con PWM.
- Solo informa cambios mayores a un umbral.

#### Solución de referencia

```cpp
/* S02-N02 Mision 2 - La perilla y el brillo: analogRead -> map -> analogWrite (PWM), avisando solo los cambios. */
const int PERILLA = A0, LED = 9;          // el 9 tiene PWM en el Uno (marcado con ~)

int ultimoBrillo = -1;

void setup()
{
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
}

void loop()
{
  int valor = analogRead(PERILLA);        // 0..1023
  int brillo = map(valor, 0, 1023, 0, 255);
  analogWrite(LED, brillo);               // 0 apagado .. 255 al maximo
  if (abs(brillo - ultimoBrillo) >= 5) {  // umbral: la lectura analogica tiembla un poco
    ultimoBrillo = brillo;
    Serial.print("brillo ");
    Serial.println(brillo);
  }
  delay(10);
}
```

### Encargo S02-N02-E1 · El termómetro del horno

```meta
entrega: archivo
entorno: local
monedas: 1
xp: 20
extensiones: zip, ino
```

#### Consigna

El herrero quiere saber la temperatura del taller. Con un sensor **LM35** en A0 (entrega 10 mV por grado), leé 10 veces, promediá, convertí la lectura a milivoltios (`lectura × 5000 / 1023`) y a grados, y mostrá la temperatura con un decimal cada segundo. (Sin sensor, se puede probar con la perilla).

#### Criterio de aprobación

- Promedia varias lecturas.
- Convierte bien de lectura a milivoltios y a grados.
- Muestra un valor por segundo con un decimal.

#### Solución de referencia

```cpp
/* S02-N02 Encargo - El termometro del horno: sensor LM35 en A0 (10 mV por grado), promedio de 10 lecturas. */
const int SENSOR = A0;
const int MUESTRAS = 10;

void setup()
{
  Serial.begin(115200);
}

void loop()
{
  long suma = 0;
  for (int i = 0; i < MUESTRAS; i++) {
    suma += analogRead(SENSOR);
    delay(5);
  }
  float lectura = suma / (float) MUESTRAS;
  float milivoltios = lectura * 5000.0 / 1023.0;   // 0..1023 -> 0..5000 mV
  float grados = milivoltios / 10.0;                // LM35: 10 mV por grado
  Serial.print("temperatura: ");
  Serial.print(grados, 1);
  Serial.println(" C");
  delay(1000);
}
```

### Prueba del sello

#### ¿Por qué con `INPUT_PULLUP` el botón apretado se lee `LOW`?

Porque la resistencia interna mantiene el pin en `HIGH` y el botón, al apretarse, lo conecta a tierra.

#### ¿Qué es el rebote de un botón y cómo se filtra?

Los cierres y aperturas rápidas del contacto al apretarlo. Se filtra aceptando un cambio solo si se mantuvo estable unos milisegundos.

#### ¿Qué rango devuelve `analogRead` y qué rango acepta `analogWrite`?

`analogRead` devuelve de 0 a 1023; `analogWrite` acepta de 0 a 255.

#### ¿Qué es contar el flanco en lugar del estado?

Contar el momento en que el botón pasa de suelto a apretado, una sola vez, en lugar de contar cada lectura en que está apretado.

### Soluciones (docente)

Basado en `15-Arduino` (02 Botones-Serie, 03 Joystick-Analógico).

## S02-N03 · Hablar con la compu

```meta
tipo: tema
padre: S02-N02
precio: 10
criatura: goblin
ejecutable: no
temas: hw.serie
usa: hw.arduino
```

### Crónica

Los autómatas viejos del Taller trabajan solos. Los nuevos **conversan**: le cuentan a una máquina más grande todo lo que sienten, y reciben órdenes de vuelta por un cable.

El primer autómata de Kira le manda a la compu un mensaje larguísimo, sin pausas ni separadores, y la compu entiende «BANANA». Tizón inventa un idioma de una línea por mensaje, con una letra al principio que dice de qué se trata. Funciona a la primera; él no lo puede creer.

—Para conversar hace falta un idioma que los dos entiendan —dice {mentor}—. Uno simple, que no se rompa si se pierde una palabra.

### Objetivos

- Diseñar un **protocolo de línea** simple y robusto entre la placa y la compu.
- Recibir órdenes en la placa sin bloquear el `loop()`.
- Leer el puerto serie desde un programa de C en la compu (con `termios`).

### Antes de empezar

Botones y perillas (S02-N02). Del camino principal: archivos y `sscanf` (R04-N01) y argumentos (R04-N04).

### Explicación

#### Un protocolo de línea

Las reglas de un protocolo que no se rompe:

- **Texto**, una línea por mensaje, terminada en `\n`: se puede leer con el monitor serie y se interpreta con `sscanf`.
- La placa manda su estado **completo** en cada mensaje (`S 1 0 480 -2`: botón A, botón B, eje x, eje y), no "cambió el botón A". Si se pierde una línea, la siguiente corrige.
- Cada tipo de mensaje empieza con una letra distinta: `S` para el estado, `L` para el LED, `R` para vibrar.

#### Recibir sin bloquear, en la placa

```cpp
while (Serial.available() > 0) {       // solo lo que ya llegó: no espera
  char c = Serial.read();
  if (c == '\n') { /* la orden está completa: interpretarla */ }
  else if (largo < sizeof(orden) - 1) { orden[largo++] = c; }
}
```

#### Leer el puerto desde la compu

En Linux, el puerto serie es un **archivo** (`/dev/ttyACM0` o `/dev/ttyUSB0`). Se abre con `open` y se configura con `termios`: modo crudo (sin eco ni procesamiento) y la misma velocidad que la placa.

```c
int fd = open("/dev/ttyACM0", O_RDWR | O_NOCTTY);
struct termios tio;
tcgetattr(fd, &tio);
cfmakeraw(&tio);
cfsetispeed(&tio, B115200);
cfsetospeed(&tio, B115200);
tcsetattr(fd, TCSANOW, &tio);
```

Como es un archivo, se lee con `read` y se escribe con `write`. Los programas de esta Senda, si no reciben la ruta del puerto como argumento, leen la **entrada estándar**: así se prueban sin placa, con un archivo de líneas `S ...`.

#### Compilar el programa de la compu

```bash
gcc -std=c11 -Wall -Wextra -o lector lector.c
./lector /dev/ttyACM0          # con la placa
./lector < prueba.txt          # sin placa
```

En **Windows**, `termios.h` no existe: el programa se compila igual sin la parte del puerto (queda la lectura por entrada estándar) y se prueba con `lector.exe < prueba.txt`. Para leer la placa en vivo en Windows, usá el **Monitor serie** del IDE de Arduino, o compilá y corré el lector dentro de **WSL** (un Linux dentro de Windows).

### Código de ejemplo

```cpp
/*
 * S02-N03 - El protocolo: la placa manda su estado COMPLETO en una linea,
 *   S <A> <B> <x> <y>\n        (30 veces por segundo; 1 = apretado; ejes de -512 a 511)
 * y entiende ordenes de la compu:
 *   L1\n / L0\n                (prender o apagar el LED)
 */
const int PIN_A = 2, PIN_B = 3, EJE_X = A0, EJE_Y = A1, LED = LED_BUILTIN;

char orden[16];
byte largo = 0;
unsigned long ultimoEnvio = 0;

void setup()
{
  pinMode(PIN_A, INPUT_PULLUP);
  pinMode(PIN_B, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
}

void loop()
{
  // 1. recibir: se junta la linea de a un caracter, sin bloquear
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '\n') {
      orden[largo] = '\0';
      if (orden[0] == 'L') {
        digitalWrite(LED, orden[1] == '1' ? HIGH : LOW);
      }
      largo = 0;
    } else if (largo < sizeof(orden) - 1) {
      orden[largo++] = c;
    }
  }
  // 2. mandar el estado completo cada 33 ms (si se pierde una linea, la proxima corrige)
  if (millis() - ultimoEnvio >= 33) {
    ultimoEnvio = millis();
    Serial.print("S ");
    Serial.print(!digitalRead(PIN_A));
    Serial.print(' ');
    Serial.print(!digitalRead(PIN_B));
    Serial.print(' ');
    Serial.print(analogRead(EJE_X) - 512);
    Serial.print(' ');
    Serial.println(analogRead(EJE_Y) - 512);
  }
}
```

### ¿Para qué sirve?

Los protocolos de línea de texto están en todos lados: los módems y los módulos GPS hablan con comandos de texto, las impresoras 3D reciben G-code línea por línea, y muchos sensores industriales mandan su estado así. Leer un puerto serie desde C es lo que hacen los programas que controlan máquinas, estaciones meteorológicas y robots desde una compu.

### Errores habituales

**Troll: el `loop()` bloqueado.** Esperar con `while (!Serial.available())` congela la placa hasta que llegue algo.

**Orco: la orden sin límite.** Juntar caracteres sin controlar el tamaño del array desborda la memoria (y en la placa hay muy poca).

**Goblin: el `\r` escondido.** Algunos monitores mandan `\r\n`, y si no se descarta el `\r`, la orden `LED 1` no coincide.

**Ogro: mandar solo los cambios.** Si se pierde el mensaje «soltó el botón», la compu cree que sigue apretado para siempre.

**Troll: el puerto sin configurar.** Sin `termios`, el sistema procesa los bytes (eco, fin de línea) y los mensajes llegan mezclados.

### Micro-misión S02-N03-P1 · Una línea por mensaje

```meta
lugar: El Taller de los Autómatas
personajes: Kira, Gheco, Tizón
carta: Protocolo de texto | una línea por mensaje · la primera letra dice qué es · S temperatura, B botón · lo que no se entiende, se ignora
recompensa: xp 15, oro 15
```

#### Escena
El primer autómata de Kira le manda a la compu un mensaje larguísimo sin pausas y la compu entiende «BANANA». Tizón inventa un idioma: **una línea por mensaje**, con una letra al principio que dice de qué se trata.

#### Gheco sugiere
La placa y la compu se hablan por un cable mandando texto, una línea por mensaje. Cada mensaje empieza con una letra que dice qué es: `S 23` es un sensor con su valor y `B 1` es el botón.

Para separarlo, `sscanf(linea, "%c %d", &tipo, &valor)` tiene que devolver 2. Si no devuelve 2, o la letra no es `S` ni `B`, el mensaje no se entiende, y lo contás como ignorado.

#### Desafío
Completá la lectura del mensaje.

#### Pasos
1. Hay un `___` en el `if`.
2. Leé la letra y el número del renglón y fijate que salgan los dos, con `sscanf(linea, "%c %d", &tipo, &valor) == 2`.
3. Tocá **Ejecutar**. Tiene que terminar con `ignoradas: 2`.

#### Código inicial
```c
#include <stdio.h>

int main(void)
{
    char linea[50];
    char tipo;
    int valor, ignoradas = 0;
    while (fgets(linea, sizeof linea, stdin) != NULL) {
        if (___ && (tipo == 'S' || tipo == 'B')) {
            printf(tipo == 'S' ? "sensor: %d grados\n" : "boton: %d\n", valor);
        } else {
            ignoradas++;
        }
    }
    printf("ignoradas: %d\n", ignoradas);
    return 0;
}
```

#### Entrada
```
S 23
B 1
BANANA
S 25

B 0
```

#### Salida esperada
```
sensor: 23 grados
boton: 1
sensor: 25 grados
boton: 0
ignoradas: 2
```

#### Solución
```c
#include <stdio.h>

int main(void)
{
    char linea[50];
    char tipo;
    int valor, ignoradas = 0;
    while (fgets(linea, sizeof linea, stdin) != NULL) {
        if (sscanf(linea, "%c %d", &tipo, &valor) == 2 && (tipo == 'S' || tipo == 'B')) {
            printf(tipo == 'S' ? "sensor: %d grados\n" : "boton: %d\n", valor);
        } else {
            ignoradas++;
        }
    }
    printf("ignoradas: %d\n", ignoradas);
    return 0;
}
```

#### Al superarla
Cuatro mensajes entendidos, dos ignorados, ni una banana. Funciona a la primera; Tizón no lo puede creer y lo prueba tres veces más.

#### Imagen
- Un cable que une un autómata de latón con una compu; por el cable viajan renglones de luz.
- Tizón (enano joven, pelo rojizo revuelto, hollín en las mejillas, antiparras en la frente, un calibre de bronce colgado del cuello) incrédulo.

### Micro-misión S02-N03-P2 · La suma de control

```meta
lugar: El Taller de los Autómatas
personajes: Kira, Gheco, Chispa
carta: Checksum | el que manda agrega un número calculado con los datos · el que recibe lo recalcula · si no coincide, el mensaje se dañó en el camino
recompensa: xp 15, oro 15
```

#### Escena
Chispa se paró arriba del cable y algunos mensajes llegan cambiados. Kira agrega a cada mensaje una **suma de control**: si no coincide, el mensaje se descarta.

#### Gheco sugiere
Por un cable, a veces un mensaje llega dañado. Para darse cuenta, quien manda agrega una **suma de control**, que es un número calculado con el valor. Acá es `suma = valor % 97`.

Quien recibe vuelve a hacer la cuenta con el valor que le llegó. Si no da la misma suma, algo se dañó en el camino.

#### Desafío
Completá la comprobación.

#### Pasos
1. Hay un `___` en el `if`.
2. El valor está sano si su resto por 97 es igual a la suma que vino, o sea, `valor % 97 == suma`.
3. Tocá **Ejecutar**. `240` tiene que salir dañado.

#### Código inicial
```c
#include <stdio.h>

int main(void)
{
    char linea[50];
    char tipo;
    int valor, suma;
    while (fgets(linea, sizeof linea, stdin) != NULL) {
        if (sscanf(linea, "%c %d %d", &tipo, &valor, &suma) != 3) {
            continue;
        }
        if (___) {
            printf("valor %d: ok\n", valor);
        } else {
            printf("valor %d: danado, se descarta\n", valor);
        }
    }
    return 0;
}
```

#### Entrada
```
S 230 36
S 251 57
S 240 99
```

#### Salida esperada
```
valor 230: ok
valor 251: ok
valor 240: danado, se descarta
```

#### Solución
```c
#include <stdio.h>

int main(void)
{
    char linea[50];
    char tipo;
    int valor, suma;
    while (fgets(linea, sizeof linea, stdin) != NULL) {
        if (sscanf(linea, "%c %d %d", &tipo, &valor, &suma) != 3) {
            continue;
        }
        if (valor % 97 == suma) {
            printf("valor %d: ok\n", valor);
        } else {
            printf("valor %d: danado, se descarta\n", valor);
        }
    }
    return 0;
}
```

#### Al superarla
El mensaje dañado no pasa. Chispa se baja del cable. Dice que estaba «revisando la instalación».

#### Imagen
- Un cable con un mensaje de luz que se pone rojo al pasar por debajo del pie de alguien.
- Chispa (mercader alto y flaco, sombrero de ala corta, chaqueta larga con muchos bolsillos, bufanda naranja, diente de oro) parado arriba del cable, silbando.

### Misión S02-N03-M1 · La consola del Gremio

```meta
entrega: archivo
entorno: local
monedas: 5
xp: 20
extensiones: zip, ino
```

#### Consigna

Programá la placa para que responda órdenes de texto por el puerto serie, sin importar mayúsculas y sin bloquear el `loop()`:

- `HOLA` responde un saludo.
- `LED 1` / `LED 0`: prende o apaga el LED de la placa y lo confirma.
- `LEER` responde el valor de A0.
- Con cualquier otra cosa, `No entiendo: ...`.

Juntá cada orden hasta el `\n`, descartando el `\r` y sin pasarte de 40 caracteres.

#### Criterio de aprobación

- Junta la línea sin bloquear y sin desbordar.
- Ignora mayúsculas y el `\r`.
- Responde las cuatro órdenes y avisa las desconocidas.

#### Solución de referencia

```cpp
/* S02-N03 Encargo - La consola del Gremio: la placa responde ordenes de texto por el puerto serie. */
const int LED = LED_BUILTIN, SENSOR = A0;
String linea = "";

void responder(String orden)
{
  orden.trim();
  orden.toUpperCase();
  if (orden == "HOLA") {
    Serial.println("Hola, soy el automata del Gremio.");
  } else if (orden == "LED 1" || orden == "LED 0") {
    digitalWrite(LED, orden == "LED 1" ? HIGH : LOW);
    Serial.println(orden == "LED 1" ? "LED prendido" : "LED apagado");
  } else if (orden == "LEER") {
    Serial.print("A0 = ");
    Serial.println(analogRead(SENSOR));
  } else if (orden.length() > 0) {
    Serial.print("No entiendo: ");
    Serial.println(orden);
  }
}

void setup()
{
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
  Serial.println("Ordenes: HOLA, LED 1, LED 0, LEER");
}

void loop()
{
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '\n') {
      responder(linea);
      linea = "";
    } else if (c != '\r' && linea.length() < 40) {
      linea += c;
    }
  }
}
```

### Misión S02-N03-M2 · El lector de la compu

```meta
entrega: codigo
entorno: local
monedas: 5
xp: 20
```

#### Consigna

Escribí en C el programa de la compu que lee el estado del control (`S a b x y`, como manda el sketch del ejemplo). Si recibe la ruta del puerto como argumento, lo abre y lo configura con `termios`; si no, lee la entrada estándar.

Mostrá **solo los cambios**: `A apretado` / `A suelto`, lo mismo con B, y la dirección del joystick (`arriba`, `abajo izquierda`, `centro`…) usando una zona muerta de 60. Ignorá las líneas que no son de estado y, al final, mostrá cuántas líneas leíste y cuántas ignoraste.

#### Criterio de aprobación

- Con argumento abre y configura el puerto; sin argumento lee la entrada.
- Interpreta las líneas `S` con `sscanf` e ignora las demás.
- Muestra solo los cambios, con zona muerta.

#### Entrada de ejemplo

```
Arduino listo
S 0 0 3 -2
S 0 0 5 1
S 1 0 4 0
S 1 0 480 2
S 0 0 470 -350
basura
S 0 1 0 0
S 0 0 -2 510
```

#### Salida esperada

```
A apretado
joystick: derecha
A suelto
joystick: arriba derecha
B apretado
joystick: centro
B suelto
joystick: abajo
9 líneas leídas, 2 ignoradas
```

#### Solución de referencia

```c
/*
 * S02-N03 Mision 2 - El lector de la compu: lee el estado del control por el puerto serie
 * y avisa solo los cambios. Uso: ./lector /dev/ttyACM0   (o sin argumento: lee la entrada)
 */

#define _DEFAULT_SOURCE           /* para cfmakeraw y las velocidades de termios */
#include <errno.h>
#include <fcntl.h>
#include <stdbool.h>
#include <stdio.h>
#include <string.h>
#include <termios.h>
#include <unistd.h>

typedef struct {
    int a, b, x, y;
} Control;

/* Abre el puerto serie en modo crudo a 115200. Sin ruta, lee la entrada estandar (para probar sin placa). */
static int abrir_puerto(const char *ruta)
{
    if (ruta == NULL) {
        return STDIN_FILENO;
    }
    int fd = open(ruta, O_RDWR | O_NOCTTY);
    if (fd < 0) {
        perror(ruta);
        return -1;
    }
    if (isatty(fd)) {
        struct termios tio;
        tcgetattr(fd, &tio);
        cfmakeraw(&tio);                  /* sin eco ni procesamiento: byte a byte */
        cfsetispeed(&tio, B115200);
        cfsetospeed(&tio, B115200);
        tio.c_cflag |= CLOCAL | CREAD;
        tcsetattr(fd, TCSANOW, &tio);
    }
    return fd;
}

/* Lee una linea completa (sin el \n). Devuelve false al terminar la entrada. */
static bool leer_linea(int fd, char *linea, size_t tam)
{
    size_t n = 0;
    char c;
    for (;;) {
        ssize_t r = read(fd, &c, 1);
        if (r == 0 || (r < 0 && errno != EINTR)) {
            return n > 0 && (linea[n] = '\0', true);
        }
        if (r < 0) {
            continue;
        }
        if (c == '\n') {
            linea[n] = '\0';
            return true;
        }
        if (c != '\r' && n < tam - 1) {
            linea[n++] = c;
        }
    }
}

/* "S a b x y" -> Control. Las lineas que no son de estado se ignoran. */
static bool interpretar(const char *linea, Control *c)
{
    return sscanf(linea, "S %d %d %d %d", &c->a, &c->b, &c->x, &c->y) == 4;
}

#define ZONA_MUERTA 60              /* el joystick quieto no da exactamente 0 */

static int direccion(int eje)
{
    return eje > ZONA_MUERTA ? 1 : eje < -ZONA_MUERTA ? -1 : 0;
}

int main(int argc, char *argv[])
{
    int fd = abrir_puerto(argc > 1 ? argv[1] : NULL);
    if (fd < 0) {
        return 1;
    }
    Control antes = { 0, 0, 0, 0 }, ahora;
    char linea[64];
    int lineas = 0, invalidas = 0;
    while (leer_linea(fd, linea, sizeof linea)) {
        lineas++;
        if (!interpretar(linea, &ahora)) {
            invalidas++;
            continue;
        }
        if (ahora.a != antes.a) printf("A %s\n", ahora.a ? "apretado" : "suelto");
        if (ahora.b != antes.b) printf("B %s\n", ahora.b ? "apretado" : "suelto");
        int dx = direccion(ahora.x), dy = direccion(ahora.y);
        if (dx != direccion(antes.x) || dy != direccion(antes.y)) {
            const char *vertical = dy < 0 ? "arriba" : dy > 0 ? "abajo" : "";
            const char *horizontal = dx < 0 ? "izquierda" : dx > 0 ? "derecha" : "";
            if (dx == 0 && dy == 0) {
                printf("joystick: centro\n");
            } else {
                printf("joystick: %s%s%s\n", vertical, dx != 0 && dy != 0 ? " " : "", horizontal);
            }
        }
        antes = ahora;
    }
    printf("%d líneas leídas, %d ignoradas\n", lineas, invalidas);
    if (fd != STDIN_FILENO) {
        close(fd);
    }
    return 0;
}
```

#### Pruebas

##### Sin estados
```entrada
hola
chau
```
```salida
2 líneas leídas, 2 ignoradas
```

##### Zona muerta
```entrada
S 0 0 59 -59
S 0 0 61 0
S 0 0 0 -61
S 0 0 -61 61
```
```salida
joystick: derecha
joystick: arriba
joystick: abajo izquierda
4 líneas leídas, 0 ignoradas
```

##### Botones juntos
```entrada
S 1 1 0 0
S 0 0 0 0
S 1 1 0 0
```
```salida
A apretado
B apretado
A suelto
B suelto
A apretado
B apretado
3 líneas leídas, 0 ignoradas
```

### Prueba del sello

#### ¿Por qué conviene que la placa mande su estado completo en cada línea?

Porque si se pierde una línea, la siguiente corrige, y el estado nunca queda desactualizado.

#### ¿Cómo recibe órdenes la placa sin bloquear el `loop()`?

Leyendo solo lo que ya llegó (`Serial.available()`) y juntando los caracteres hasta el `\n`.

#### ¿Qué es `/dev/ttyACM0` para un programa de C?

Un archivo: se abre con `open`, se configura con `termios` y se lee y escribe con `read` y `write`.

#### ¿Para qué sirve que el programa de la compu lea la entrada estándar si no recibe el puerto?

Para probarlo sin placa, con un archivo de líneas de ejemplo.

### Soluciones (docente)

Basado en `15-Arduino` (04 PC-a-Placa, 05 Protocolo, 06 PC-LeerSerie, reescrito en C). La misión 2 es C de la compu: se corrige con la entrada de ejemplo.

## S02-N04 · Jefe de los Autómatas: el Autómata Guardián

```meta
tipo: jefe
padre: S02-N03
precio: 10
criatura: dragon
ejecutable: no
insignia: Artífice de Autómatas
insignia_descripcion: Venciste al Autómata Guardián: tu código mueve el mundo real desde una placa.
usa: hw.serie, hw.entradas
```

### Crónica

En el fondo del Taller espera el **Autómata Guardián**, de latón, con cables a la vista y leds por ojos. No tiene espada: tiene un joystick de bronce y una fila de luces en el pecho. Desafía a Kira a recorrer la mazmorra del Dragón… pero con **su** control.

Kira agarra el joystick como si fuera una espada. El Guardián pita, ofendido. Ella lo suelta, respira, y lo vuelve a agarrar con dos dedos.

—Es la prueba de todo artífice —dice {mentor}—. Que la placa y la compu trabajen juntas, cada una en lo suyo.

### Objetivos

- Usar la placa como **control** de un programa de la compu, en las dos direcciones.
- Convertir un estado continuo (el joystick) en acciones discretas (un paso por inclinación).
- Mostrar datos de la compu en el mundo físico (LEDs en binario).

### Antes de empezar

Toda la Senda de los Autómatas y la mazmorra del jefe final (R05-N04).

### Explicación

#### El reparto del trabajo

- **La placa** lee botones y joystick y los manda (`S a b x y`) 30 veces por segundo. Obedece órdenes simples (`R150` es vibrar 150 ms, y `P7`, mostrar 7 en los LEDs).
- **La compu**: tiene el juego (la mazmorra) y decide qué pasa.

Ninguna de las dos espera a la otra: cada una lee lo que hay y sigue.

#### De un eje a un paso

El joystick manda un valor continuo (de −512 a 511). Para moverse de a una casilla:

1. Se decide la dirección con un **umbral** (más de 300 hacia un lado).
2. Se da **un** paso solo cuando pasa de centrado a inclinado (el **flanco**, como con los botones). Mantenerlo inclinado no sigue avanzando.

#### Números en luces

Con 4 LEDs se muestra un número de 0 a 15 en **binario**: el LED del bit `k` se prende si `(n >> k) & 1`. Son los operadores de bits del principio del camino.

### Código de ejemplo

```cpp
/*
 * S02-N03 - El protocolo: la placa manda su estado COMPLETO en una linea,
 *   S <A> <B> <x> <y>\n        (30 veces por segundo; 1 = apretado; ejes de -512 a 511)
 * y entiende ordenes de la compu:
 *   L1\n / L0\n                (prender o apagar el LED)
 */
const int PIN_A = 2, PIN_B = 3, EJE_X = A0, EJE_Y = A1, LED = LED_BUILTIN;

char orden[16];
byte largo = 0;
unsigned long ultimoEnvio = 0;

void setup()
{
  pinMode(PIN_A, INPUT_PULLUP);
  pinMode(PIN_B, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
}

void loop()
{
  // 1. recibir: se junta la linea de a un caracter, sin bloquear
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '\n') {
      orden[largo] = '\0';
      if (orden[0] == 'L') {
        digitalWrite(LED, orden[1] == '1' ? HIGH : LOW);
      }
      largo = 0;
    } else if (largo < sizeof(orden) - 1) {
      orden[largo++] = c;
    }
  }
  // 2. mandar el estado completo cada 33 ms (si se pierde una linea, la proxima corrige)
  if (millis() - ultimoEnvio >= 33) {
    ultimoEnvio = millis();
    Serial.print("S ");
    Serial.print(!digitalRead(PIN_A));
    Serial.print(' ');
    Serial.print(!digitalRead(PIN_B));
    Serial.print(' ');
    Serial.print(analogRead(EJE_X) - 512);
    Serial.print(' ');
    Serial.println(analogRead(EJE_Y) - 512);
  }
}
```

### ¿Para qué sirve?

Es la arquitectura de los controles de videojuegos, los simuladores de manejo y las máquinas arcade (una placa lee los botones y le habla a la compu), y también la de los paneles de control industriales, donde un microcontrolador lee sensores y una compu toma las decisiones y muestra el estado.

### Errores habituales

El Guardián combina a las criaturas de la Senda:

- **Ogro**: dar un paso por cada línea recibida, así que mantener el joystick recorre media mazmorra de golpe. Hay que detectar el flanco.
- **Ogro**: sin umbral, el temblor del joystick centrado produce pasos fantasma.
- **Troll**: escribir al puerto sin revisar lo que devuelve `write`.
- **Orco**: mostrar en 4 LEDs un número mayor a 15 (se limita con `constrain`).
- **Goblin**: el `\r` al final de las órdenes.

### Micro-misión S02-N04-P1 · El joystick de bronce

```meta
lugar: El Taller de los Autómatas
personajes: Kira, Gheco, Tizón
criatura: dragon
carta: Zona muerta | el joystick en reposo no da exactamente el centro · lo que está cerca del centro cuenta como quieto · el resto da la dirección
recompensa: xp 20, oro 20
```

#### Escena
En el fondo del Taller espera el **Autómata Guardián**, con un joystick de bronce. Kira lo agarra como si fuera una espada. El Guardián pita, ofendido. Ella lo suelta, respira, y lo vuelve a agarrar con dos dedos.
En reposo, el joystick no marca 512 exacto: marca 509, 515… y el personaje camina solo.

#### Gheco sugiere
Un joystick casi nunca queda exactamente en el centro: quieto puede marcar 509 o 517. Por eso se usa una **zona muerta**: todo lo que está cerca del centro se toma como quieto.

- entre `CENTRO - ZONA` y `CENTRO + ZONA`: quieto;
- más abajo, izquierda;
- más arriba, derecha.

#### Desafío
Completá la condición de la zona muerta.

#### Pasos
1. Hay un `___` en el `if`.
2. Está quieto si cae cerca del centro, entre `CENTRO - ZONA` y `CENTRO + ZONA`, o sea, `x > CENTRO - ZONA && x < CENTRO + ZONA`.
3. Tocá **Ejecutar**. `540` tiene que salir `quieto`.

#### Código inicial
```c
#include <stdio.h>

#define CENTRO 512
#define ZONA 40

const char *direccion(int x)
{
    if (___) {
        return "quieto";
    }
    return x < CENTRO ? "izquierda" : "derecha";
}

int main(void)
{
    int x;
    while (scanf("%d", &x) == 1) {
        printf("%d: %s\n", x, direccion(x));
    }
    return 0;
}
```

#### Entrada
```
509
515
100
900
540
```

#### Salida esperada
```
509: quieto
515: quieto
100: izquierda
900: derecha
540: quieto
```

#### Solución
```c
#include <stdio.h>

#define CENTRO 512
#define ZONA 40

const char *direccion(int x)
{
    if (x > CENTRO - ZONA && x < CENTRO + ZONA) {
        return "quieto";
    }
    return x < CENTRO ? "izquierda" : "derecha";
}

int main(void)
{
    int x;
    while (scanf("%d", &x) == 1) {
        printf("%d: %s\n", x, direccion(x));
    }
    return 0;
}
```

#### Al superarla
El personaje se queda quieto cuando tiene que quedarse quieto. El Guardián deja de pitar. Las luces del pecho se ponen verdes, una por una.

#### Imagen
- El Autómata Guardián (autómata de latón del tamaño de un perro grande, cables a la vista, leds por ojos y un servomotor en cada articulación) con un joystick de bronce en la mano extendida.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) lo agarra con dos dedos, concentrada.

### Micro-misión S02-N04-P2 · La placa y la compu, cada una en lo suyo

```meta
lugar: El Taller de los Autómatas
personajes: Kira, Gheco, Tizón, Maese Ferrum
criatura: dragon
carta: Todo junto | la placa manda una línea por evento · la compu interpreta y mueve el juego · cada parte en lo suyo, con un idioma simple
recompensa: xp 30, oro 30
```

#### Escena
Última prueba del Guardián: recorrer la mazmorra del Dragón con **su** control. La placa manda `J` con la dirección y `B` cuando se aprieta el botón (que abre puertas). La compu mueve a Kira.

#### Gheco sugiere
Por cada línea que llega:

- `J -1` o `J 1` mueve a Kira un lugar a la izquierda o a la derecha;
- `B 1` abre la puerta, pero solo si Kira está justo al lado (la puerta está en la posición 4).

Kira no puede pasar la puerta cerrada. Cuando llega a la salida (6) con la puerta abierta, se gana.

#### Desafío
Completá el movimiento y la apertura de la puerta.

#### Pasos
1. Hay dos `___`.
2. Si la nueva posición vale, Kira se mueve con `pos = nueva;`.
3. El botón abre la puerta solo si Kira está justo antes, o sea, `pos == PUERTA - 1`.
4. Tocá **Ejecutar**. Tiene que terminar con `el guardian se inclina`.

#### Código inicial
```c
#include <stdio.h>
#include <stdbool.h>

#define PUERTA 4
#define SALIDA 6

int main(void)
{
    char linea[20], tipo;
    int valor, pos = 0;
    bool abierta = false;
    while (fgets(linea, sizeof linea, stdin) != NULL && pos < SALIDA) {
        if (sscanf(linea, "%c %d", &tipo, &valor) != 2) {
            continue;
        }
        if (tipo == 'J') {
            int nueva = pos + valor;
            if (nueva == PUERTA && !abierta) {
                printf("la puerta esta cerrada\n");
            } else if (nueva >= 0) {
                ___;
                printf("Kira en %d\n", pos);
            }
        } else if (tipo == 'B' && valor == 1 && ___) {
            abierta = true;
            printf("se abre la puerta\n");
        }
    }
    printf(pos == SALIDA ? "el guardian se inclina\n" : "todavia no\n");
    return 0;
}
```

#### Entrada
```
J 1
J 1
J 1
J 1
B 1
J 1
J 1
J 1
```

#### Salida esperada
```
Kira en 1
Kira en 2
Kira en 3
la puerta esta cerrada
se abre la puerta
Kira en 4
Kira en 5
Kira en 6
el guardian se inclina
```

#### Solución
```c
#include <stdio.h>
#include <stdbool.h>

#define PUERTA 4
#define SALIDA 6

int main(void)
{
    char linea[20], tipo;
    int valor, pos = 0;
    bool abierta = false;
    while (fgets(linea, sizeof linea, stdin) != NULL && pos < SALIDA) {
        if (sscanf(linea, "%c %d", &tipo, &valor) != 2) {
            continue;
        }
        if (tipo == 'J') {
            int nueva = pos + valor;
            if (nueva == PUERTA && !abierta) {
                printf("la puerta esta cerrada\n");
            } else if (nueva >= 0) {
                pos = nueva;
                printf("Kira en %d\n", pos);
            }
        } else if (tipo == 'B' && valor == 1 && pos == PUERTA - 1) {
            abierta = true;
            printf("se abre la puerta\n");
        }
    }
    printf(pos == SALIDA ? "el guardian se inclina\n" : "todavia no\n");
    return 0;
}
```

#### Al superarla
Kira llega a la salida. El Autómata Guardián se inclina, las luces del pecho todas en verde, y pita una melodía corta. Tizón jura que es una canción de las Forjas. Ferrum, que la conoce, no dice nada y se seca un ojo.

#### Imagen
- El Autómata Guardián (autómata de latón del tamaño de un perro grande, cables a la vista, leds por ojos y un servomotor en cada articulación) inclinado, con todas las luces del pecho en verde.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) con el joystick en la mano.
- Maese Ferrum (herrero humano enorme, NO es enano: mide unos dos metros, de piernas largas, más alto y ancho que Kira, pelo gris peinado hacia atrás, barba gris larga trenzada, ojo derecho cibernético naranja, delantal de cuero y brazos de armadura) se seca un ojo disimuladamente.

### Misión S02-N04-M1 · La mazmorra con control

```meta
entrega: codigo
entorno: local
monedas: 6
xp: 30
```

#### Consigna

Escribí en C la mazmorra de la exploración (el mapa del jefe final) movida por el control: el programa lee líneas `S a b x y` (del puerto si recibe su ruta, o de la entrada estándar).

- La dirección sale del eje con más inclinación, con un umbral de 300 (`y` negativa es arriba).
- Se da **un paso** solo al pasar de centrado a inclinado.
- Las paredes frenan (`Pared.`) y le piden a la placa que vibre mandando `R150\n` (sin placa, mostrá `(el control vibra)`); los tesoros suman 10 de oro; la `S` termina.
- Al final, mostrá si salió, los pasos y el oro.

#### Criterio de aprobación

- Un paso por inclinación (flanco), con umbral.
- Frena en las paredes y pide vibrar.
- Lee del puerto o de la entrada estándar.

#### Entrada de ejemplo

```
S 0 0 0 0
S 0 0 0 -500
S 0 0 0 0
S 0 0 500 0
S 0 0 0 0
S 0 0 500 0
S 0 0 0 0
S 0 0 0 500
S 0 0 0 0
S 0 0 0 500
S 0 0 0 0
S 0 0 500 0
S 0 0 0 0
S 0 0 500 0
S 0 0 0 0
S 0 0 0 -500
S 0 0 0 0
S 0 0 0 -500
S 0 0 0 0
S 0 0 500 0
S 0 0 0 0
S 0 0 500 0
S 0 0 0 0
S 0 0 500 0
S 0 0 0 0
S 0 0 500 0
S 0 0 0 0
S 0 0 500 0
S 0 0 0 0
S 0 0 500 0
S 0 0 0 0
S 0 0 0 500
S 0 0 0 0
S 0 0 0 500
S 0 0 0 0
S 0 0 0 500
S 0 0 0 0
S 0 0 0 500
S 0 0 0 0
```

#### Salida esperada

```
Pared.
  (el control vibra)
¡Tesoro! Oro: 10
¡Saliste con el control! Pasos: 18. Oro: 10.
```

#### Solución de referencia

```c
/*
 * S02-N04 Mision 1 - La mazmorra con control: el heroe de la mazmorra del jefe final
 * se mueve con el joystick. Un paso por cada vez que se inclina (no uno por linea);
 * al chocar una pared, la compu le pide a la placa que vibre (R150).
 * Uso: ./mazmorra /dev/ttyACM0   (o sin argumento: lee la entrada)
 */

#define _DEFAULT_SOURCE           /* para cfmakeraw y las velocidades de termios */
#include <errno.h>
#include <fcntl.h>
#include <stdbool.h>
#include <stdio.h>
#include <string.h>
#include <termios.h>
#include <unistd.h>

typedef struct {
    int a, b, x, y;
} Control;

/* Abre el puerto serie en modo crudo a 115200. Sin ruta, lee la entrada estandar (para probar sin placa). */
static int abrir_puerto(const char *ruta)
{
    if (ruta == NULL) {
        return STDIN_FILENO;
    }
    int fd = open(ruta, O_RDWR | O_NOCTTY);
    if (fd < 0) {
        perror(ruta);
        return -1;
    }
    if (isatty(fd)) {
        struct termios tio;
        tcgetattr(fd, &tio);
        cfmakeraw(&tio);                  /* sin eco ni procesamiento: byte a byte */
        cfsetispeed(&tio, B115200);
        cfsetospeed(&tio, B115200);
        tio.c_cflag |= CLOCAL | CREAD;
        tcsetattr(fd, TCSANOW, &tio);
    }
    return fd;
}

/* Lee una linea completa (sin el \n). Devuelve false al terminar la entrada. */
static bool leer_linea(int fd, char *linea, size_t tam)
{
    size_t n = 0;
    char c;
    for (;;) {
        ssize_t r = read(fd, &c, 1);
        if (r == 0 || (r < 0 && errno != EINTR)) {
            return n > 0 && (linea[n] = '\0', true);
        }
        if (r < 0) {
            continue;
        }
        if (c == '\n') {
            linea[n] = '\0';
            return true;
        }
        if (c != '\r' && n < tam - 1) {
            linea[n++] = c;
        }
    }
}

/* "S a b x y" -> Control. Las lineas que no son de estado se ignoran. */
static bool interpretar(const char *linea, Control *c)
{
    return sscanf(linea, "S %d %d %d %d", &c->a, &c->b, &c->x, &c->y) == 4;
}

#include <stdlib.h>

#define FILAS 7
#define COLUMNAS 13
#define UMBRAL 300

static const char *MAPA[FILAS] = {
    "#############",
    "#@..#...$...#",
    "#.#.#.###.#.#",
    "#.#...#$..#.#",
    "#.###.#.###.#",
    "#$........#S#",
    "#############",
};

static int fd_puerto = -1;

static void vibrar(void)
{
    if (fd_puerto != STDIN_FILENO && fd_puerto >= 0) {
        if (write(fd_puerto, "R150\n", 5) != 5) {
            perror("vibrar");
        }
    } else {
        printf("  (el control vibra)\n");
    }
}

int main(int argc, char *argv[])
{
    fd_puerto = abrir_puerto(argc > 1 ? argv[1] : NULL);
    if (fd_puerto < 0) {
        return 1;
    }
    char mapa[FILAS][COLUMNAS + 1];
    int fila = 0, columna = 0, oro = 0, pasos = 0;
    for (int f = 0; f < FILAS; f++) {
        strcpy(mapa[f], MAPA[f]);
        char *arroba = strchr(mapa[f], '@');
        if (arroba != NULL) {
            fila = f;
            columna = (int) (arroba - mapa[f]);
            *arroba = '.';
        }
    }

    bool inclinado = false, salio = false;
    Control c;
    char linea[64];
    while (!salio && leer_linea(fd_puerto, linea, sizeof linea)) {
        if (!interpretar(linea, &c)) {
            continue;
        }
        int df = 0, dc = 0;
        if (abs(c.x) > abs(c.y)) {
            dc = c.x > UMBRAL ? 1 : c.x < -UMBRAL ? -1 : 0;
        } else {
            df = c.y > UMBRAL ? 1 : c.y < -UMBRAL ? -1 : 0;
        }
        bool ahora = df != 0 || dc != 0;
        if (ahora && !inclinado) {                 /* recien se inclino: un paso */
            char destino = mapa[fila + df][columna + dc];
            if (destino == '#') {
                printf("Pared.\n");
                vibrar();
            } else {
                fila += df;
                columna += dc;
                pasos++;
                if (destino == '$') {
                    oro += 10;
                    mapa[fila][columna] = '.';
                    printf("¡Tesoro! Oro: %d\n", oro);
                } else if (destino == 'S') {
                    salio = true;
                }
            }
        }
        inclinado = ahora;
    }
    printf("%s Pasos: %d. Oro: %d.\n", salio ? "¡Saliste con el control!" : "Se cortó la conexión.", pasos, oro);
    return 0;
}
```

#### Pruebas

##### Sin estados
```entrada
```
```salida
Se cortó la conexión. Pasos: 0. Oro: 0.
```

##### Siempre centrado
```entrada
S 0 0 0 0
S 0 0 10 10
```
```salida
Se cortó la conexión. Pasos: 0. Oro: 0.
```

##### Inclinado sin volver al centro
```entrada
S 0 0 500 0
S 0 0 500 0
S 0 0 500 0
```
```salida
Se cortó la conexión. Pasos: 1. Oro: 0.
```

### Misión S02-N04-M2 · El marcador de oro

```meta
entrega: archivo
entorno: local
monedas: 6
xp: 30
extensiones: zip, ino
```

#### Consigna

Programá la placa para que muestre un número de 0 a 15 en **binario** con 4 LEDs (pines 8 a 11, el bit 0 en el 8). La compu manda `P<n>\n` (por ejemplo `P7`): la placa lo limita a 0–15, prende los LEDs con los operadores de bits y confirma por el puerto serie mostrando el número y sus 4 bits (`marcador: 7 = 0111`).

#### Criterio de aprobación

- Junta la orden sin bloquear.
- Prende cada LED con `(n >> bit) & 1`.
- Limita el número a 0–15 y lo confirma en binario.

#### Solución de referencia

```cpp
/* S02-N04 Mision 2 - El marcador de oro: la compu manda "P<n>" y la placa muestra n (0 a 15) en binario con 4 LEDs. */
const int LEDS[4] = { 8, 9, 10, 11 };     // bit 0 en el 8 ... bit 3 en el 11
char orden[12];
byte largo = 0;

void mostrar(int n)
{
  for (int bit = 0; bit < 4; bit++) {
    digitalWrite(LEDS[bit], (n >> bit) & 1 ? HIGH : LOW);   // los operadores de bits del camino principal
  }
  Serial.print("marcador: ");
  Serial.print(n);
  Serial.print(" = ");
  for (int bit = 3; bit >= 0; bit--) {
    Serial.print((n >> bit) & 1);
  }
  Serial.println();
}

void setup()
{
  for (int i = 0; i < 4; i++) {
    pinMode(LEDS[i], OUTPUT);
  }
  Serial.begin(115200);
  mostrar(0);
}

void loop()
{
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '\n') {
      orden[largo] = '\0';
      if (orden[0] == 'P') {
        int n = atoi(orden + 1);
        mostrar(constrain(n, 0, 15));
      }
      largo = 0;
    } else if (largo < sizeof(orden) - 1) {
      orden[largo++] = c;
    }
  }
}
```

### Encargo S02-N04-E1 · El registro de la sesión

```meta
entrega: codigo
entorno: local
monedas: 1
xp: 30
```

#### Consigna

Para ver cómo se usa el control, escribí en C un programa que lea una sesión (líneas `S a b x y`, del puerto o de la entrada estándar) y muestre: cuántos estados llegaron (y cuántos segundos son, a 30 por segundo), cuántas veces se apretó cada botón (contando flancos) y el recorrido de cada eje (mínimo y máximo).

#### Criterio de aprobación

- Cuenta las pulsaciones por flanco.
- Calcula el recorrido de los ejes.
- Ignora las líneas que no son de estado.

#### Entrada de ejemplo

```
S 0 0 0 0
S 1 0 0 0
S 1 0 200 0
S 0 0 511 -12
S 1 0 300 -512
S 0 1 -490 0
S 0 1 -512 480
S 0 0 0 0
S 1 1 0 0
```

#### Salida esperada

```
Estados recibidos: 9 (unos 0.3 segundos a 30 por segundo)
Pulsaciones: A 3, B 2
Recorrido del joystick: x de -512 a 511, y de -512 a 480
```

#### Solución de referencia

```c
/* S02-N04 Encargo - El registro de la sesion: estadisticas de una partida con el control. */

#define _DEFAULT_SOURCE           /* para cfmakeraw y las velocidades de termios */
#include <errno.h>
#include <fcntl.h>
#include <stdbool.h>
#include <stdio.h>
#include <string.h>
#include <termios.h>
#include <unistd.h>

typedef struct {
    int a, b, x, y;
} Control;

/* Abre el puerto serie en modo crudo a 115200. Sin ruta, lee la entrada estandar (para probar sin placa). */
static int abrir_puerto(const char *ruta)
{
    if (ruta == NULL) {
        return STDIN_FILENO;
    }
    int fd = open(ruta, O_RDWR | O_NOCTTY);
    if (fd < 0) {
        perror(ruta);
        return -1;
    }
    if (isatty(fd)) {
        struct termios tio;
        tcgetattr(fd, &tio);
        cfmakeraw(&tio);                  /* sin eco ni procesamiento: byte a byte */
        cfsetispeed(&tio, B115200);
        cfsetospeed(&tio, B115200);
        tio.c_cflag |= CLOCAL | CREAD;
        tcsetattr(fd, TCSANOW, &tio);
    }
    return fd;
}

/* Lee una linea completa (sin el \n). Devuelve false al terminar la entrada. */
static bool leer_linea(int fd, char *linea, size_t tam)
{
    size_t n = 0;
    char c;
    for (;;) {
        ssize_t r = read(fd, &c, 1);
        if (r == 0 || (r < 0 && errno != EINTR)) {
            return n > 0 && (linea[n] = '\0', true);
        }
        if (r < 0) {
            continue;
        }
        if (c == '\n') {
            linea[n] = '\0';
            return true;
        }
        if (c != '\r' && n < tam - 1) {
            linea[n++] = c;
        }
    }
}

/* "S a b x y" -> Control. Las lineas que no son de estado se ignoran. */
static bool interpretar(const char *linea, Control *c)
{
    return sscanf(linea, "S %d %d %d %d", &c->a, &c->b, &c->x, &c->y) == 4;
}

int main(int argc, char *argv[])
{
    int fd = abrir_puerto(argc > 1 ? argv[1] : NULL);
    if (fd < 0) {
        return 1;
    }
    Control c, antes = { 0, 0, 0, 0 };
    int estados = 0, pulsaciones_a = 0, pulsaciones_b = 0, max_x = 0, min_x = 0, max_y = 0, min_y = 0;
    char linea[64];
    while (leer_linea(fd, linea, sizeof linea)) {
        if (!interpretar(linea, &c)) {
            continue;
        }
        estados++;
        pulsaciones_a += c.a && !antes.a;          /* se cuenta el flanco, no cada linea */
        pulsaciones_b += c.b && !antes.b;
        if (c.x > max_x) max_x = c.x;
        if (c.x < min_x) min_x = c.x;
        if (c.y > max_y) max_y = c.y;
        if (c.y < min_y) min_y = c.y;
        antes = c;
    }
    printf("Estados recibidos: %d (unos %.1f segundos a 30 por segundo)\n", estados, estados / 30.0);
    printf("Pulsaciones: A %d, B %d\n", pulsaciones_a, pulsaciones_b);
    printf("Recorrido del joystick: x de %d a %d, y de %d a %d\n", min_x, max_x, min_y, max_y);
    return 0;
}
```

#### Pruebas

##### Un solo estado
```entrada
S 0 0 0 0
```
```salida
Estados recibidos: 1 (unos 0.0 segundos a 30 por segundo)
Pulsaciones: A 0, B 0
Recorrido del joystick: x de 0 a 0, y de 0 a 0
```

##### Botones apretados todo el tiempo
```entrada
S 1 1 5 5
S 1 1 6 6
S 1 1 7 7
```
```salida
Estados recibidos: 3 (unos 0.1 segundos a 30 por segundo)
Pulsaciones: A 1, B 1
Recorrido del joystick: x de 0 a 7, y de 0 a 7
```

##### Con líneas basura
```entrada
basura
S 0 0 0 0
otra
S 1 0 -1 1
```
```salida
Estados recibidos: 2 (unos 0.1 segundos a 30 por segundo)
Pulsaciones: A 1, B 0
Recorrido del joystick: x de -1 a 0, y de 0 a 1
```

### Prueba del sello

#### ¿Qué hace la placa y qué hace la compu en el proyecto?

La placa lee el control y obedece órdenes simples; la compu tiene el juego y decide qué pasa.

#### ¿Por qué se da un paso solo al pasar de centrado a inclinado?

Porque llegan 30 estados por segundo: si se diera un paso por línea, mantener el joystick avanzaría muchas casillas de golpe.

#### ¿Cómo se sabe si el LED del bit 2 va prendido para mostrar el 6?

Con `(6 >> 2) & 1`, que da 1, porque el 6 es `0110` en binario.

#### ¿Para qué sirve el umbral del joystick?

Para ignorar el pequeño temblor del joystick centrado y no dar pasos fantasma.

### Soluciones (docente)

Jefe basado en `15-Arduino/07-ControlArcade`, reescrito en C y conectado a la mazmorra del jefe final del camino principal.
