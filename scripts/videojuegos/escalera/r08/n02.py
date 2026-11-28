import motor
import n01

MAPA = r'''
#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}
'''

PLANTILLA = motor.crecer(motor.full(n01.PLANTILLA), [
    ('''
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */
''', '''
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */
''' + MAPA),
    ('''
        latita.x += vx * dt;''', '''
        latita.x += vx * dt;
        //@ n3: acá: si al caminar choca con un bloque, vuelve a donde estaba
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }
        //@ end'''),
    ('''
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }''', '''
        //@ n2: acá: si choca con un bloque al bajar, se para arriba; si choca al subir, se da un cabezazo
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        //@ else
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }
        //@ end
        //@ n4: acá: si se cae por un pozo, vuelve al principio
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        //@ end'''),
    ('''
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);''', '''
        //@ n1: acá: dibujar el nivel: un bloque de madera por cada # del mapa
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        //@ else
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        //@ end'''),
])

NODO = dict(
    codigo='R08-N02', titulo='El nivel de letras', criatura='atraviesaparedes', padre='R08-N01',
    lugar='La Montaña Rusa',
    temas='juegos.colisiones', usa='col.matrices, prog.cadenas, prog.funciones, juegos.fisica',
    plantilla=PLANTILLA,
    cronica='''
    Latita corre y salta, pero el mundo es una sola línea de madera. —La montaña de verdad tiene escalones, plataformas
    y pozos —dice {mentor}, y abre el código—. Está todo dibujado acá, con letras, como el laberinto del tren. Kira
    prueba: Latita salta contra una plataforma y la atraviesa como si fuera de humo. El **Atraviesaparedes** se vino del
    Tren Fantasma, escondido en un vagón.
    ''',
    objetivos='''
    Dibujar el **nivel** a partir de un mapa de letras, que Latita **aterrice** arriba de los bloques y se dé un
    **cabezazo** si los toca subiendo, que **no los atraviese** caminando y que **vuelva al principio** si se cae por un
    pozo.
    ''',
    antes='''
    El nodo anterior. De R07: el mapa dibujado con letras (N01). De R03: chocar y volver (N03).
    ''',
    explicacion='''
    #### El nivel, con letras
    Como el laberinto: una fila por renglón, `#` es un bloque y el espacio es aire. Hay otras letras (`f`, `E`, `^`, `M`)
    que vamos a usar en los próximos nodos; por ahora no se dibujan. Cada casilla mide 32 píxeles y el nivel tiene 40
    columnas: el doble de ancho que la ventana. La otra mitad se va a ver cuando hagamos la cámara.

    #### La función `toca`
    Latita no ocupa una casilla justa: puede estar entre dos. `toca(caja, letra)` calcula qué columnas y qué filas toca
    la caja (dividiendo por `TILE`) y se fija si alguna de esas casillas tiene la letra. Por ahora le preguntamos por
    `'#'`, los bloques; más adelante, por otras.

    #### Moverse de a un eje
    El secreto de los juegos de plataformas: primero se mueve **de costado** y se arregla el choque; después **de arriba
    a abajo** y se arregla el otro. Así se sabe siempre de qué lado vino el golpe.
    - **De costado:** si al caminar quedó adentro de un bloque, vuelve a donde estaba.
    - **De arriba a abajo:** si quedó adentro de un bloque y venía **bajando** (`vy > 0`), aterrizó: se la acomoda justo
      arriba de esa fila. Si venía **subiendo**, se dio un cabezazo: vuelve a donde estaba. En los dos casos, la
      velocidad se hace 0.
    - **¿Está parada?** Se arma una rayita de 1 píxel justo debajo de los pies y se le pregunta a `toca` si pisa un
      bloque. Si pisa, `enSuelo` es `true` y puede saltar.

    #### Los pozos
    Abajo del mapa no hay nada. Si Latita se cae (su `y` pasa el borde de la ventana), vuelve al principio.
    ''',
    para_que='''
    Chocar de a un eje es como se hacen las colisiones en casi todos los juegos de plataformas, desde los más viejos.
    Y la función `toca` sirve para preguntar por cualquier letra del mapa: más adelante, pinches y banderas.
    ''',
    errores='''
    **Mover los dos ejes juntos y después mirar.** Si choca, no se sabe si fue de costado o desde arriba, y Latita se
    engancha en los bordes de las plataformas.

    **Acomodarla mal al aterrizar.** Si solo se vuelve atrás, queda flotando unos píxeles arriba del bloque. Por eso se
    calcula la fila del bloque y se la pone justo encima.

    **Olvidarse de `vy = 0` después del cabezazo.** Sigue empujando para arriba y queda pegada al techo.

    **Atraviesaparedes: chocar solo al caer.** Si no se arregla el choque de costado, camina adentro de los bloques.
    ''',
    misiones=[
        dict(titulo='El nivel',
             carta='Mapa de letras | for f hasta FILAS · for c hasta COLS · si MAPA[f][c] == \'#\': un bloque en (c * TILE, f * TILE)',
             escena='''
             {mentor} señala el código: renglones y renglones de numerales y espacios. —Es la montaña —dice—. Falta
             dibujarla.
             ''',
             gheco='''
             Como las paredes del laberinto: dos `for` que pasan por todas las casillas, y un bloque de madera donde hay un
             `#`:
             ```c
             SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
             for (int f = 0; f < FILAS; f++) {
                 for (int c = 0; c < COLS; c++) {
                     if (MAPA[f][c] == '#') {
                         SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                         SDL_RenderFillRect(lapiz, &bloque);
                     }
                 }
             }
             ```
             Estas líneas reemplazan el piso de antes (borralo). Por ahora Latita sigue parándose en la línea del piso;
             lo arreglamos en la que viene.
             ''',
             desafio='Dibujá el nivel: un bloque de madera por cada # del mapa, en lugar del piso de antes.',
             pasos=['Buscá el comentario `/* acá: dibujar el nivel: un bloque de madera por cada # del mapa */` y borrá las tres líneas del piso de abajo.',
                    'En su lugar, escribí el color y los dos `for` de la sugerencia.',
                    'Tocá **Jugar**: tiene que verse el nivel con sus plataformas. Después, **Comprobar**.'],
             eventos='cuadros 3', estado='pixel 150 330',
             superarla='''
             En la pantalla aparece la montaña: el piso con un pozo, un escalón, una plataforma en el aire. Latita la mira
             desde abajo con la antena parada.
             ''',
             imagen=['La pantalla de la máquina con un nivel de bloques de madera: piso, un escalón, una plataforma en el aire y un pozo, bajo un cielo violeta.',
                     'Arcadia señala el código en una pantallita al costado; Kira mira el nivel con curiosidad.',
                     'Gheco se sienta en el borde de la máquina, con las patitas colgando.']),
        dict(titulo='Aterrizar',
             carta='Choque al bajar | si toca(latita, \'#\'): si vy > 0: latita.y = fila * TILE - latita.h · si no: cabezazo · vy = 0 · enSuelo = toca(pies, \'#\')',
             escena='''
             Kira lleva a Latita hasta el pozo… y Latita camina por el aire, sobre la línea del piso que ya no se ve.
             —Ahora el piso son los bloques —dice {mentor}—: donde no hay bloque, no hay piso.
             ''',
             gheco='''
             Después de moverla de arriba a abajo, preguntamos si quedó adentro de un bloque:
             ```c
             if (toca(latita, '#')) {
                 if (vy > 0) {                                         /* venía bajando: aterrizó */
                     int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                     latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
                 } else {                                              /* venía subiendo: cabezazo */
                     latita.y -= vy * dt;
                 }
                 vy = 0;
             }
             SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita debajo de los pies */
             enSuelo = toca(pies, '#');
             ```
             La última parte pregunta si hay un bloque **justo debajo de los pies**: si hay, está parada y puede saltar.
             Todo esto reemplaza a `enSuelo = false` y al `if` del piso de antes (borralos). El robot va a caminar hasta
             el pozo.
             ''',
             desafio='Hacé que Latita aterrice arriba de los bloques y se dé un cabezazo si los toca subiendo.',
             pasos=['Buscá `/* acá: si choca con un bloque al bajar, se para arriba; si choca al subir, se da un cabezazo */` y borrá `enSuelo = false` y el `if` del piso de abajo.',
                    'En su lugar, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, saltá abajo de la plataforma y caminá hasta el pozo. Después, **Comprobar**.'],
             eventos='cuadros 60\napretar Derecha\ncuadros 150\nsoltar Derecha\ncuadros 2', estado='buscar #3cc8b4',
             superarla='''
             Latita salta abajo de la plataforma y se da un «tonc» en la cabeza. Después camina hasta el borde del pozo… y
             se cae. —Bueno —dice Kira—, por lo menos ahora el pozo es un pozo.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata cayendo por un pozo entre dos bloques de madera.',
                     'Kira se tapa la boca; Arcadia se ríe.',
                     'Gheco se asoma al borde del pozo de juguete con cuidado.']),
        dict(titulo='Paredes de madera',
             carta='Choque de costado | después de latita.x += vx * dt: si toca(latita, \'#\'): latita.x -= vx * dt',
             criatura='atraviesaparedes',
             escena='''
             Latita llega al escalón… y lo atraviesa caminando, como si fuera de humo. Adentro del vidrio, el
             Atraviesaparedes saluda.
             ''',
             gheco='''
             Primero de costado: justo después de moverla con `vx`, si quedó adentro de un bloque, vuelve:
             ```c
             if (toca(latita, '#')) {
                 latita.x -= vx * dt;     /* vuelve a donde estaba */
             }
             ```
             Como lo hacemos **antes** de moverla de arriba a abajo, sabemos que este choque fue de costado. Para subir al
             escalón, hay que saltar. El robot va a caminar hacia el escalón.
             ''',
             desafio='Hacé que Latita no atraviese los bloques caminando.',
             pasos=['Buscá `/* acá: si al caminar choca con un bloque, vuelve a donde estaba */` (justo después de `latita.x += vx * dt`).',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y caminá contra el escalón. Después, **Comprobar**.'],
             eventos='cuadros 60\napretar Derecha\ncuadros 120\nsoltar Derecha\ncuadros 2', estado='buscar #3cc8b4',
             superarla='''
             Latita llega al escalón y se frena, empujando con las dos manos. Kira la hace saltar: sube al escalón de un
             brinco. El Atraviesaparedes golpea el vidrio desde adentro: otra vez encerrado.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata frenado contra un escalón de madera, empujando con las manos.',
                     'Una criatura de gelatina translúcida golpea el vidrio desde adentro de la pantalla, encerrada.',
                     'Kira sonríe; Arcadia asiente; Gheco empuja una pared de juguete imitando a Latita.']),
        dict(titulo='El pozo',
             carta='Volver al principio | si latita.y > 480: latita.x = 64, latita.y = 100, vy = 0',
             escena='''
             Latita se cae por el pozo… y sigue cayendo, para siempre, abajo de la pantalla. Kira espera. Nada. —Hay que
             sacarla de ahí —dice {mentor}—. Por ahora, que vuelva al principio.
             ''',
             gheco='''
             Si su `y` pasa el borde de abajo de la ventana (480), ya se cayó. La devolvemos adonde arrancó:
             ```c
             if (latita.y > 480) {
                 latita.x = 64;
                 latita.y = 100;
                 vy = 0;
             }
             ```
             Más adelante caerse va a costar caro; por ahora, vuelve. El robot va a saltar el escalón y caerse por el pozo.
             ''',
             desafio='Hacé que Latita vuelva al principio si se cae por un pozo.',
             pasos=['Buscá `/* acá: si se cae por un pozo, vuelve al principio */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y tirate al pozo. Después, **Comprobar**.'],
             eventos='cuadros 60\napretar Derecha\ncuadros 90\napretar Espacio\ncuadros 30\nsoltar Espacio\ncuadros 70\nsoltar Derecha\ncuadros 60',
             estado='buscar #3cc8b4',
             superarla='''
             Latita se cae por el pozo… y aparece arriba, en el principio, cayendo desde el cielo con la antena para
             arriba. Aterriza, se sacude y mira a Kira como diciendo «otra vez». Kira se ríe.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata cayendo desde arriba al principio del nivel, con una flechita curva desde el pozo.',
                     'Kira se ríe; Arcadia levanta el pulgar.',
                     'Gheco sostiene una cuerda de juguete como para rescatar a alguien.']),
    ],
)
