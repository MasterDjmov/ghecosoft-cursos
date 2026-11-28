import motor
import n02

PLANTILLA = motor.crecer(motor.full(n02.PLANTILLA), [
    ('''
int main(void)''', '''
#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)'''),
    ('''
    int puntos = 0;''', '''
    int puntos = 0;
    //@ n4+
    int vidas = 3;
    //@ end
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */'''),
    ('''
        if (chispa[y][x]) {
            chispa[y][x] = false;''', '''
        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                //@ n2: acá: elegir una de las opciones al azar
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                //@ else
                int elegida = (n > 0) ? opciones[0] : -1;
                //@ end
                //@ n3: acá: el rojo (el 0) elige la opción que lo deja más cerca del farolito
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                //@ end
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        //@ n4: acá: si un fantasma alcanza al farolito, una vida menos y el farolito vuelve a su lugar
        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                vidas--;
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                for (int k = 0; k < FANTASMAS; k++) {
                    fantasmas[k] = casa[k];   /* y los fantasmas vuelven a la casa */
                }
                break;
            }
        }
        //@ end

        if (chispa[y][x]) {
            chispa[y][x] = false;'''),
    ('''
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);''', '''
        //@ n1: acá: dibujar los fantasmas: un cuadrado de su color con dos ojitos blancos
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        //@ end
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        //@ n4: acá: mostrar las vidas en el medio, arriba
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        //@ end'''),
])

NODO = dict(
    codigo='R07-N03', titulo='Los fantasmas educados', criatura='bucle_eterno', padre='R07-N02',
    lugar='El Tren Fantasma',
    temas='juegos.ia', usa='col.registros, prog.matematica-azar, prog.funciones',
    plantilla=PLANTILLA,
    cronica='''
    De la casita del medio del laberinto salen cuatro fantasmas redondos, uno rojo, uno rosa, uno celeste y uno
    naranja. Se sacan el sombrero, saludan con una reverencia… y se quedan quietos en la pantalla, sin saber qué
    hacer. —Muy educados, pero no saben caminar —dice {mentor}—. Hay que enseñarles a elegir por dónde ir. Y al rojo,
    que es el más curioso, a seguir al farolito. Mientras tanto, un aro de luz da vueltas y vueltas en el mismo
    pasillo: el **Bucle Eterno**.
    ''',
    objetivos='''
    Guardar los **fantasmas** en un arreglo de structs, dibujarlos, hacer que en cada paso **elijan al azar** un pasillo
    (sin dar media vuelta), que el rojo **persiga** al farolito eligiendo el pasillo que lo deja más cerca, y que si
    alguno lo alcanza se pierda una **vida**.
    ''',
    antes='''
    El nodo anterior. De R06: un arreglo de structs (N02). De R02: la máquina que sigue a la pelota (N04).
    ''',
    explicacion='''
    #### Los fantasmas: un arreglo de structs
    Cada fantasma tiene su casilla (`x`, `y`), su dirección (`dx`, `dy`) y su color (`r`, `g`, `b`). Hay cuatro, en el
    arreglo `fantasmas`. Tienen su propio reloj, un poquito más lento que el del farolito.

    #### Un puntero a cada fantasma
    `struct Fantasma *g = &fantasmas[i];` hace que `g` **apunte** al fantasma `i`. Con la flecha, `g->x`, se lee o se
    cambia su `x` directamente en el arreglo. Es más corto que escribir `fantasmas[i].x` cada vez.

    #### Elegir un pasillo
    En cada paso, el fantasma mira las cuatro direcciones (`DX` y `DY`) y anota en `opciones` las que no son pared y no
    son volver para atrás (si no, iría y vendría en el mismo lugar, como el Bucle Eterno). Después elige una al azar con
    `SDL_rand(n)`. Si no le queda ninguna (un callejón), ahí sí da media vuelta.

    #### El rojo persigue
    En lugar de elegir al azar, el rojo prueba cada opción y calcula la **distancia** que le quedaría hasta el farolito:
    cuántas casillas de costado más cuántas de alto (`SDL_abs` da el número sin el signo). Se queda con la más chica. No
    es perfecto (a veces una pared lo engaña), y por eso se lo puede esquivar.

    #### Una vida menos
    Si algún fantasma está en la misma casilla que el farolito, se pierde una vida, el farolito vuelve a la salida y los
    fantasmas, a la casa: `casa` guarda cómo arrancan y con `=` se copia un struct entero.
    ''',
    para_que='''
    «Mirar las opciones y elegir la mejor según una cuenta» es la inteligencia artificial más simple de los juegos: con
    ella se hacen enemigos que persiguen, que huyen o que patrullan, cambiando solo la cuenta.
    ''',
    errores='''
    **Dejar que den media vuelta.** Con la vuelta entre las opciones, los fantasmas tiemblan en el mismo pasillo: es el
    Bucle Eterno.

    **`opciones[SDL_rand(4)]`.** Hay `n` opciones anotadas, no 4: si se elige más allá de `n`, sale basura.

    **La distancia con signo.** Sin `SDL_abs`, estar 3 casillas a la izquierda (-3) parece «más cerca» que estar al lado.

    **Mover una copia.** Con `struct Fantasma g = fantasmas[i];` (sin `*` ni `&`), `g` es una copia: se mueve la copia y el
    fantasma del arreglo se queda quieto.
    ''',
    misiones=[
        dict(titulo='Salen de la casa',
             carta='Dibujar structs | para cada fantasma: un cuadrado con su color (r, g, b) y dos ojitos blancos',
             escena='''
             De la casita del medio salen cuatro fantasmas, se sacan el sombrero y saludan. En la pantalla, en cambio, no se
             ve ninguno. —Están, pero nadie los dibuja —dice {mentor}.
             ''',
             gheco='''
             Ya está el arreglo `fantasmas`, cada uno con su casilla y su color. Para cada uno, un cuadrado de su color y dos
             ojitos blancos:
             ```c
             for (int i = 0; i < FANTASMAS; i++) {
                 SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
                 SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
                 SDL_RenderFillRect(lapiz, &cuerpo);
                 SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
                 SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
                 SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                 SDL_RenderFillRect(lapiz, &ojo1);
                 SDL_RenderFillRect(lapiz, &ojo2);
             }
             ```
             Cada fantasma trae su color en `r`, `g` y `b`: un solo `for` los dibuja a todos. Los ojitos se ubican a partir
             del cuerpo (`cuerpo.x + 3`).
             ''',
             desafio='Dibujá los cuatro fantasmas, cada uno de su color y con dos ojitos blancos.',
             pasos=['Buscá `/* acá: dibujar los fantasmas: un cuadrado de su color con dos ojitos blancos */`.',
                    'Debajo, escribí el `for` de la sugerencia.',
                    'Tocá **Jugar**: tienen que verse los cuatro fantasmas. Después, **Comprobar**.'],
             eventos='cuadros 3', estado='buscar #ff3c3c',
             superarla='''
             Cuatro fantasmitas de colores aparecen en el medio del laberinto, con sus ojitos redondos. Salen de la casa en
             fila, muy ordenados, siempre por el mismo camino.
             ''',
             imagen=['Cuatro fantasmas redondos y simpáticos (rojo, rosa, celeste y naranja) con sombrero de copa, haciendo una reverencia en el túnel del tren.',
                     'En la pantalla de la máquina, cuatro cuadraditos de colores con ojitos blancos en el medio del laberinto azul.',
                     'Kira saluda a los fantasmas con la mano; Arcadia se ríe; Gheco les devuelve la reverencia.']),
        dict(titulo='Cada uno por su lado',
             carta='Al azar | opciones: las direcciones sin pared y sin media vuelta · elegida = opciones[SDL_rand(n)]',
             criatura='bucle_eterno',
             escena='''
             Los cuatro fantasmas caminan en fila, siempre por el mismo pasillo, siempre doblando para el mismo lado. El
             Bucle Eterno da vueltas con ellos. —Que cada uno elija —dice {mentor}—. Una opción al azar.
             ''',
             gheco='''
             Ya está el `for` que anota en `opciones` las direcciones posibles (sin pared y sin volver para atrás). Ahora
             siempre elige la primera; que elija **una al azar**:
             ```c
             int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
             ```
             - `n` es cuántas opciones anotó; `SDL_rand(n)` da un número del 0 a `n - 1`.
             - Si no hay ninguna (`n` es 0), `-1`: más abajo eso significa dar media vuelta.

             El robot va a esperar dos segundos.
             ''',
             desafio='Hacé que cada fantasma elija al azar uno de los pasillos posibles.',
             pasos=['Buscá `/* acá: elegir una de las opciones al azar */` y borrá la línea de abajo.',
                    'En su lugar, escribí la línea de la sugerencia, con `SDL_rand(n)`.',
                    'Tocá **Jugar** y mirá a los fantasmas repartirse. Después, **Comprobar**.'],
             eventos='cuadros 120', estado='buscar #ff96c8',
             superarla='''
             Los fantasmas se reparten por el laberinto, cada uno por su lado: uno dobla, otro sigue, otro baja. El Bucle
             Eterno se queda dando vueltas solo, aburrido, y se va.
             ''',
             imagen=['La pantalla de la máquina con los cuatro fantasmitas de colores repartidos por distintos pasillos del laberinto.',
                     'Una criatura que es un aro de luz girando se aleja aburrida por el túnel del tren.',
                     'Kira sigue a un fantasma con el dedo; Arcadia sonríe; Gheco tira una moneda al aire.']),
        dict(titulo='El rojo es curioso',
             carta='Perseguir | para el fantasma 0: de las opciones, la que deja menor SDL_abs(nx - x) + SDL_abs(ny - y)',
             escena='''
             El fantasma rojo se saca el sombrero ante Kira: —Disculpe, señorita, ¿me permite seguirla? Tengo mucha
             curiosidad por su farolito. —Dale —se ríe Kira—, si me alcanzás.
             ''',
             gheco='''
             El rojo es el fantasma 0. En lugar de elegir al azar, prueba cada opción y se queda con la que lo deja **más
             cerca** del farolito:
             ```c
             if (i == 0 && n > 0) {
                 int mejor = 9999;                          /* una distancia enorme, para empezar */
                 for (int k = 0; k < n; k++) {
                     int nx = g->x + DX[opciones[k]];       /* adónde llegaría con esta opción */
                     int ny = g->y + DY[opciones[k]];
                     int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                     if (distancia < mejor) {
                         mejor = distancia;
                         elegida = opciones[k];
                     }
                 }
             }
             ```
             La distancia es cuántas casillas de costado más cuántas de alto le faltan. `SDL_abs` saca el signo: -3 pasa a
             ser 3. El robot va a esperar tres segundos.
             ''',
             desafio='Hacé que el fantasma rojo elija siempre el pasillo que lo deja más cerca del farolito.',
             pasos=['Buscá `/* acá: el rojo (el 0) elige la opción que lo deja más cerca del farolito */`.',
                    'Debajo, escribí el `if` con el `for` de la sugerencia.',
                    'Tocá **Jugar** y mirá cómo te sigue el rojo. Después, **Comprobar**.'],
             eventos='cuadros 180', estado='buscar #ff3c3c',
             superarla='''
             El fantasma rojo sale de la casa y va derecho hacia el farolito, doblando en cada esquina hacia donde está Kira.
             A veces una pared lo engaña y da un rodeo. —Muy educado —dice Kira—, pero insistente.
             ''',
             imagen=['El fantasma rojo, redondo y simpático, con sombrero de copa, hace una reverencia a Kira en el túnel del tren.',
                     'En la pantalla de la máquina, el fantasmita rojo siguiendo al farolito amarillo por los pasillos, con una línea punteada.',
                     'Kira se ríe; Arcadia se tapa la boca; Gheco se esconde detrás de la máquina.']),
        dict(titulo='Tres vidas',
             carta='Choque | si un fantasma está en la casilla del farolito: vidas-- · el farolito vuelve a (10, 15) y se queda quieto',
             escena='''
             El fantasma rojo alcanza al farolito y… nada: lo atraviesa con mucha educación y sigue de largo. —En el juego,
             si te alcanzan, perdés una vida —dice {mentor}—. Tres, nada más.
             ''',
             gheco='''
             Ya está `vidas` en 3. Dos cosas:
             1. **El choque**, en cada cuadro, después de mover a los fantasmas:
             ```c
             for (int i = 0; i < FANTASMAS; i++) {
                 if (fantasmas[i].x == x && fantasmas[i].y == y) {   /* ¿misma casilla? */
                     vidas--;
                     x = 10;          /* el farolito vuelve a la salida… */
                     y = 15;
                     dx = 0;          /* …y se queda quieto */
                     dy = 0;
                     qdx = 0;
                     qdy = 0;
                     for (int k = 0; k < FANTASMAS; k++) {
                         fantasmas[k] = casa[k];   /* los fantasmas vuelven a la casa */
                     }
                     break;
                 }
             }
             ```
             `casa` guarda cómo salen los fantasmas: con `=` se copia un struct entero. El `break` corta el `for`: ya hubo
             un choque.
             2. **Las vidas**, arriba en el medio:
             ```c
             SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
             ```
             El robot va a dejar el farolito quieto y esperar a que el rojo lo alcance.
             ''',
             desafio='Hacé que si un fantasma alcanza al farolito se pierda una vida y el farolito vuelva a la salida.',
             pasos=['Buscá `/* acá: si un fantasma alcanza al farolito, una vida menos y el farolito vuelve a su lugar */` y escribí el `for` de la sugerencia.',
                    'Buscá `/* acá: mostrar las vidas en el medio, arriba */` y escribí el texto.',
                    'Tocá **Jugar** y dejate alcanzar. Después, **Comprobar**.'],
             eventos='cuadros 600', estado='textos',
             superarla='''
             El rojo alcanza al farolito: *¡bu!*, muy bajito. Arriba queda **VIDAS 2** y el farolito vuelve a la salida. El
             fantasma se saca el sombrero: —Mil disculpas, señorita. Es mi trabajo.
             ''',
             imagen=['El fantasma rojo, con sombrero de copa, se disculpa haciendo una reverencia muy educada.',
                     'En la pantalla de la máquina, el farolito de vuelta en la salida y un contador blanco arriba (sin letras legibles).',
                     'Kira se ríe; Arcadia aplaude; Gheco le devuelve el saludo al fantasma.']),
    ],
)
