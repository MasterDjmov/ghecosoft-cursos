PLANTILLA = r'''
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    //@ n2+
    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    //@ end
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            //@ n3: acá: las flechas eligen hacia dónde va el farolito
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
                if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
                if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
                if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
            }
            //@ end
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            //@ n4: acá: avanzar solo si la casilla de al lado no es pared (y dar la vuelta por el túnel)
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
            //@ else
            x += dx;
            y += dy;
            //@ end
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        //@ n1: acá: dibujar las paredes: un cuadrado azul por cada # del mapa
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        //@ end
        //@ n2: acá: dibujar las chispas que quedan: un cuadradito en el medio de la casilla
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        //@ end
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
'''

NODO = dict(
    codigo='R07-N01', titulo='El laberinto', criatura='atraviesaparedes', padre='R06-N06',
    lugar='El Tren Fantasma',
    temas='col.matrices', usa='prog.cadenas, juegos.entrada, juegos.bucle',
    plantilla=PLANTILLA,
    cronica='''
    El séptimo pedazo de mapa lleva a un rincón de Ciudad Arcadia que nadie visita de noche: una estación vieja con un
    tren de madera pintado de violeta y un cartel de letras gastadas sobre el túnel. —El Tren Fantasma —dice {mentor},
    y se ríe—. No pongas esa cara: los fantasmas de acá son los más educados de la ciudad. Saludan, piden permiso y te
    persiguen con muy buenos modales. Adentro del túnel hay una máquina con un laberinto azul. Algo atraviesa las
    paredes de la pantalla como si no existieran: el **Atraviesaparedes** se mudó al tren.
    ''',
    objetivos='''
    Dibujar el **laberinto** a partir de un **mapa hecho con letras**, poner las **chispas** en una matriz que se
    acuerda de cuáles quedan, mover el **farolito** con las flechas de a una casilla y que las **paredes** lo frenen.
    ''',
    antes='''
    Toda la escalera hasta acá. De R03: el nivel dibujado con letras (N06). De R04: moverse de a una casilla con un
    reloj y dar la vuelta con `%` (N01). De R05: preguntar antes de mover (N02).
    ''',
    explicacion='''
    #### Qué es el juego del laberinto
    Un personaje recorre un laberinto comiendo chispitas. Cuatro fantasmas lo persiguen. Si come una chispa grande,
    por un ratito los fantasmas se asustan y se pueden atrapar. Cuando come todas las chispas, ganó el nivel.

    #### El mapa hecho con letras
    Como los niveles del Arkanoid: el laberinto está **dibujado** en el código, una fila por renglón. `#` es pared,
    `.` es una chispa, `o` una chispa grande y un espacio es un pasillo vacío. `MAPA[f][c]` es la letra de la fila `f`
    y la columna `c`. Para cambiar el laberinto, alcanza con cambiar los dibujitos.

    #### Las chispas: una matriz de `bool`
    El mapa es fijo (`const`): no se puede borrar una chispa de ahí. Por eso las chispas van en otra matriz,
    `chispa[FILAS][COLS]`, que empieza en `true` donde el mapa tiene un punto. Cuando el farolito se come una, esa
    casilla pasa a `false` y deja de dibujarse.

    #### Moverse por casillas, preguntando antes
    Como el Snake: un reloj hace avanzar al farolito una casilla cada `paso`, en la dirección `dx`, `dy`. Y como el
    Tetris: **antes** de avanzar se mira la casilla de al lado; si es `#`, no se mueve. Así nunca queda adentro de una
    pared.

    #### El túnel
    La fila del medio tiene los dos costados abiertos: si el farolito sale por la izquierda, entra por la derecha. Es
    el `%` del Snake: `(x + dx + COLS) % COLS`.
    ''',
    para_que='''
    Dibujar mapas con letras es como se arman los niveles de casi todos los juegos de laberintos, de plataformas y de
    rompecabezas: se cambia el dibujo y el juego cambia, sin tocar el resto del código.
    ''',
    errores='''
    **Dar vuelta fila y columna.** `MAPA[f][c]`: primero la fila. Al dibujar, la `x` sale de la columna y la `y` de la
    fila.

    **Querer borrar la chispa del mapa.** `MAPA` es `const`: no se puede cambiar. Para eso está la matriz `chispa`.

    **Atraviesaparedes: mover y después mirar.** Si se suma `dx` primero, el farolito ya quedó adentro de la pared.

    **El túnel sin `%`.** En la fila del túnel, la casilla de al lado de la columna 0 es la -1, que no existe: con el
    `%` pasa a ser la 20.
    ''',
    misiones=[
        dict(titulo='Las paredes',
             carta='Mapa de letras | for f hasta FILAS · for c hasta COLS · si MAPA[f][c] == \'#\': un cuadrado azul en (OX + c * CELDA, OY + f * CELDA)',
             escena='''
             {mentor} prende la máquina del túnel: la pantalla está negra, con un cuadradito amarillo solo en el medio.
             —El laberinto está escrito en el código —dice—, con numerales. Falta dibujarlo.
             ''',
             gheco='''
             El laberinto está en `MAPA`: 21 renglones de 21 letras. Donde hay un `#` va una pared. Dos `for` pasan por
             todas las casillas:
             ```c
             SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);   /* azul */
             for (int f = 0; f < FILAS; f++) {
                 for (int c = 0; c < COLS; c++) {
                     if (MAPA[f][c] == '#') {                    /* ¿es pared? */
                         SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                         SDL_RenderFillRect(lapiz, &pared);
                     }
                 }
             }
             ```
             `'#'` va entre comillas simples: es **una** letra, no un texto. `OX` y `OY` corren el laberinto para que quede
             en el medio de la ventana.
             ''',
             desafio='Dibujá las paredes del laberinto: un cuadrado azul por cada # del mapa.',
             pasos=['Buscá el comentario `/* acá: dibujar las paredes: un cuadrado azul por cada # del mapa */`.',
                    'Debajo, escribí el color y los dos `for` de la sugerencia.',
                    'Tocá **Jugar**: tiene que verse el laberinto. Después, **Comprobar**.'],
             eventos='cuadros 3', estado='buscar #283cc8',
             superarla='''
             En la pantalla aparece el laberinto, azul y prolijo, con sus pasillos y su túnel. Gheco lo recorre con el dedo
             por el vidrio y se pierde en la segunda esquina.
             ''',
             imagen=['La pantalla de la máquina del túnel con un laberinto de paredes azules sobre fondo negro y un cuadradito amarillo en el medio.',
                     'Arcadia prende la máquina dentro de un túnel de tren viejo de madera pintado de violeta; Kira mira con curiosidad.',
                     'Gheco recorre el laberinto con el dedo sobre el vidrio, perdido.']),
        dict(titulo='Las chispas',
             carta='Matriz de bool | chispa[f][c] = (MAPA[f][c] == \'.\') · dibujar un cuadradito en el medio de cada casilla con chispa',
             escena='''
             El laberinto está vacío. —Los pasillos estaban llenos de chispitas de luz —dice {mentor}—. El farolito se las
             come, y así el tren se ilumina.
             ''',
             gheco='''
             Ya está la matriz `chispa`: empieza en `true` donde el mapa tiene un `.`. Falta dibujarlas: un cuadradito de 4
             × 4 en el medio de cada casilla con chispa:
             ```c
             SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
             for (int f = 0; f < FILAS; f++) {
                 for (int c = 0; c < COLS; c++) {
                     if (chispa[f][c]) {
                         SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                         SDL_RenderFillRect(lapiz, &punto);
                     }
                 }
             }
             ```
             `+ 8`: la casilla mide 20 y la chispa 4; para que quede en el medio, empieza 8 píxeles más allá.
             ''',
             desafio='Dibujá una chispa en el medio de cada casilla que todavía tiene una.',
             pasos=['Buscá `/* acá: dibujar las chispas que quedan: un cuadradito en el medio de la casilla */`.',
                    'Debajo, escribí el color y los dos `for` de la sugerencia.',
                    'Tocá **Jugar**: los pasillos tienen que llenarse de chispas. Después, **Comprobar**.'],
             eventos='cuadros 3', estado='buscar #ffdc96',
             superarla='''
             Los pasillos se llenan de chispitas, doscientas y una, en fila como luces de un tren. Desde el fondo del túnel
             se oye un silbido contento.
             ''',
             imagen=['La pantalla de la máquina con el laberinto azul y los pasillos llenos de chispitas de luz.',
                     'Kira cuenta las chispas con el dedo; Arcadia sonríe.',
                     'Gheco junta una chispa de luz de verdad en la palma, arriba de la máquina.']),
        dict(titulo='El farolito se mueve',
             carta='Dirección | flecha arriba: dx = 0, dy = -1 · abajo: dy = 1 · izquierda: dx = -1 · derecha: dx = 1',
             escena='''
             El cuadradito amarillo es el farolito del tren, y no se mueve. Kira aprieta las flechas: nada. —Es como la
             serpiente del jardín —dice {mentor}—: las flechas eligen para dónde va y el reloj lo hace avanzar.
             ''',
             gheco='''
             El reloj que avanza una casilla cada `paso` ya está. Las flechas solo cambian `dx` y `dy`, en los eventos:
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN) {
                 if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
                 if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
                 if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
                 if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
             }
             ```
             Por ahora atraviesa las paredes: lo arreglamos en la que viene. El robot va a apretar la flecha de la
             izquierda.
             ''',
             desafio='Hacé que las flechas elijan hacia dónde avanza el farolito.',
             pasos=['Buscá `/* acá: las flechas eligen hacia dónde va el farolito */` (en el `while` de los eventos).',
                    'Debajo, escribí el `if` con las cuatro flechas de la sugerencia.',
                    'Tocá **Jugar**, hacé clic en el juego y mové el farolito. Después, **Comprobar**.'],
             eventos='tecla Izquierda\ncuadros 30', estado='buscar #ffe63c',
             superarla='''
             El farolito arranca por el pasillo, casilla por casilla… y atraviesa la primera pared como si nada. Adentro del
             vidrio, el Atraviesaparedes se ríe.
             ''',
             imagen=['La pantalla de la máquina con el farolito amarillo avanzando por un pasillo del laberinto, con rayitas de movimiento.',
                     'Kira aprieta las flechas, concentrada; Arcadia señala la pantalla.',
                     'Gheco sigue al farolito con la cabeza, arriba de la máquina.']),
        dict(titulo='Paredes de verdad',
             carta='Preguntar antes | nx = (x + dx + COLS) % COLS · ny = y + dy · si MAPA[ny][nx] != \'#\': x = nx, y = ny',
             criatura='atraviesaparedes',
             escena='''
             El farolito cruza las paredes y se escapa del laberinto. El Atraviesaparedes aplaude desde adentro del vidrio.
             —En el tren de verdad, las paredes son paredes —dice {mentor}.
             ''',
             gheco='''
             Como en el Tetris: antes de avanzar, se mira la casilla de al lado. En lugar de sumar `dx` y `dy` directo:
             ```c
             int nx = (x + dx + COLS) % COLS;   /* la columna de al lado (con el túnel) */
             int ny = y + dy;                   /* la fila de al lado */
             if (MAPA[ny][nx] != '#') {         /* ¿no es pared? */
                 x = nx;
                 y = ny;
             }
             ```
             El `%` es el del Snake: en la fila del túnel, al salir por la columna 0 se entra por la 20. El robot va a
             apretar la flecha de arriba: justo arriba del farolito hay una pared.
             ''',
             desafio='Hacé que el farolito avance solo si la casilla de al lado no es pared, con el túnel.',
             pasos=['Buscá `/* acá: avanzar solo si la casilla de al lado no es pared (y dar la vuelta por el túnel) */` y borrá las dos líneas de abajo.',
                    'En su lugar, escribí `nx`, `ny` y el `if` de la sugerencia.',
                    'Tocá **Jugar** y chocá contra una pared. Después, **Comprobar**.'],
             eventos='tecla Arriba\ncuadros 30', estado='buscar #ffe63c',
             superarla='''
             El farolito llega a la pared y se queda quieto, esperando. Kira lo lleva por el túnel: sale por un costado y
             entra por el otro. El Atraviesaparedes golpea el vidrio desde adentro, encerrado en su propio laberinto.
             ''',
             imagen=['La pantalla de la máquina con el farolito amarillo frenado contra una pared azul del laberinto.',
                     'Una criatura de gelatina translúcida golpea el vidrio desde adentro de la pantalla, encerrada.',
                     'Kira sonríe; Arcadia asiente; Gheco hace pie contra una pared de juguete.']),
    ],
)
