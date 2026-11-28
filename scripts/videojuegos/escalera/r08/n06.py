import motor
import n05

PLANTILLA = motor.crecer(motor.full(n05.PLANTILLA), [
    ('''
#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};
''', '''
/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}
'''),
    ('''
    SDL_Init(SDL_INIT_VIDEO);''', '''
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);'''),
    ('''
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);
''', '''
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);
'''),
    ('''
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }''', '''
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */'''),
    ('''
    int puntos = 0;''', '''
    int puntos = 0;
    enum Estado estado = MENU;'''),
    ('''
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }''', '''
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            //@ n1: acá: en el menú, el Enter empieza la partida
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            //@ end
            //@ n4: acá: al terminar, la R deja todo como al principio
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                estado = JUGANDO;
            }
            //@ end'''),
    ('''
                vy = -SALTO;''', '''
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);'''),
    ('''
        antes = ahora;
''', '''
        antes = ahora;
        //@ n1: acá: si no se está jugando, el tiempo no pasa
        if (estado != JUGANDO) {
            dt = 0;
        }
        //@ end
'''),
    ('''
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }''', '''
        //@ n2: acá: si toca los pinches, pierde energía y salta, como con un Resortín
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        //@ end
        //@ n3: acá: caerse o quedarse sin energía es perder; tocar la bandera, ganar
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (toca(latita, 'M') && estado == JUGANDO) {
            estado = GANASTE;
        }
        //@ else
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        //@ end'''),
    ('''
                vy = -350;''', '''
                vy = -350;
                pitido(parlante, 150, 0.3f);'''),
    ('''
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */''', '''
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */'''),
    ('''
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);''', '''
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        //@ n3: acá: los carteles del final
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 276, 230, "SIN ENERGIA");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 248, 230, "LLEGASTE A LA CIMA");
        }
        //@ end
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        //@ n4: acá: avisar que con la R se juega otra vez
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        //@ end
        //@ n1: acá: el menú: el nombre grande y cómo se empieza
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        //@ end'''),
    ('''
    SDL_DestroyRenderer(lapiz);''', '''
    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);'''),
])

NODO = dict(
    codigo='R08-N06', titulo='Menú, pinches y la cima', criatura='bucle_eterno', padre='R08-N05',
    lugar='La Montaña Rusa',
    temas='juegos.estados', usa='juegos.sonido, prog.funciones, juegos.colisiones',
    plantilla=PLANTILLA,
    cronica='''
    Kira se cae al pozo por décima vez y Latita vuelve al principio, como si nada. Se queda sin energía y sigue
    corriendo, con -1, -2, -3. Y cuando llega a la bandera del final, tampoco pasa nada: el juego no termina nunca. El
    aro de luz del **Bucle Eterno** da vueltas alrededor de la montaña rusa. —Como todos los juegos de la ciudad —dice
    {mentor}—: un menú, los pinches que pinchan, un final para ganar y otro para perder, y la revancha.
    ''',
    objetivos='''
    Ordenar el juego con **estados** (menú, jugando, perdiste y ganaste), que los **pinches** quiten energía, **perder**
    al caerse o quedarse sin energía, **ganar** al tocar la bandera y volver a jugar con la **R**.
    ''',
    antes='''
    El nodo anterior. De R07: los estados, `dt = 0` y la revancha (N05). De R01: el pitido (N09).
    ''',
    explicacion='''
    #### Cuatro estados
    `MENU`, `JUGANDO`, `PERDISTE` y `GANASTE`. Fuera de la partida se pone `dt = 0`: la gravedad, los Resortines y las
    balas quedan quietos con una sola línea.

    #### Los pinches
    `toca` sirve para cualquier letra: `toca(latita, '^')` dice si Latita está tocando unos pinches. Si los toca, pasa lo
    mismo que con un Resortín: pierde energía, salta (más alto) y parpadea.

    #### Dos finales
    Se pierde al quedarse **sin energía** y al **caerse** por un pozo (caerse deja la energía en 0). Se gana al tocar la
    **bandera**: otra vez `toca`, con la letra `M`. Cada final tiene su cartel.

    #### La revancha y una función nueva
    Con la R se rearman las fichas desde el mapa, se apagan las balas, Latita vuelve al principio y la energía, los
    puntos y las fichas, a como estaban. Los Resortines se ponían con dos `for` al empezar; ahora hay que ponerlos dos
    veces (al empezar y en la revancha), así que esos `for` pasaron a una función: `ponerEnemigos(enemigos)` llena el
    arreglo desde el mapa y devuelve cuántos puso. Un arreglo que se le pasa a una función se puede cambiar adentro.

    #### La energía, en una barra
    Cinco cuadraditos: verdes los que quedan, apagados los que se perdieron. Y suena: un «pip» al saltar y un «bonc»
    grave al lastimarse.
    ''',
    para_que='''
    Con este nodo, el juego de plataformas está entero: se empieza, se gana o se pierde y se vuelve a empezar. Pasar a una
    función lo que se usa en dos lugares es una de las costumbres más útiles de la programación.
    ''',
    errores='''
    **Ganar o perder dos veces.** Sin `&& estado == JUGANDO`, al tocar la bandera se gana en cada cuadro y el cartel
    parpadea.

    **Los pinches sin `herida`.** Le sacan toda la energía en un segundo.

    **La revancha sin rearmar.** Si no se vuelven a poner los Resortines y las fichas, el nivel queda vacío.

    **Bucle Eterno: no cambiar el estado.** Sin `estado = PERDISTE`, se sigue jugando con energía negativa para siempre.
    ''',
    misiones=[
        dict(titulo='Antes de subir',
             carta='Estados | si estado != JUGANDO: dt = 0 · Enter en el MENU: JUGANDO · cartel LATITA SALTA',
             escena='''
             La máquina se prende y Latita ya está cayendo, y los Resortines caminando, sin aviso. —Primero el nombre bien
             grande —dice {mentor}—, y que nadie se mueva hasta que el jugador apriete Enter.
             ''',
             gheco='''
             Son tres partes. Que el tiempo no pase fuera de la partida, justo después de calcular `dt`:
             ```c
             if (estado != JUGANDO) {
                 dt = 0;
             }
             ```
             Que el Enter empiece, en los eventos:
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                 estado = JUGANDO;
             }
             ```
             Y el menú, al final del dibujo:
             ```c
             if (estado == MENU) {
                 SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                 SDL_SetRenderScale(lapiz, 3, 3);
                 SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
                 SDL_SetRenderScale(lapiz, 1, 1);
                 SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                 SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
             }
             ```
             El robot va a mirar sin apretar nada.
             ''',
             desafio='Agregá el menú: el tiempo no pasa fuera de la partida, el Enter empieza y se ve el nombre del juego.',
             pasos=['Buscá `/* acá: si no se está jugando, el tiempo no pasa */` y escribí el `if` del `dt`.',
                    'Buscá `/* acá: en el menú, el Enter empieza la partida */` y escribí el `if` del Enter.',
                    'Buscá `/* acá: el menú: el nombre grande y cómo se empieza */` y escribí el `if` del menú.',
                    'Tocá **Jugar**: todo tiene que estar quieto hasta el Enter. Después, **Comprobar**.'],
             eventos='cuadros 30', estado='textos',
             superarla='''
             La máquina se prende con LATITA SALTA en letras grandes y amarillas, y todo espera. Kira aprieta Enter:
             Latita cae, aterriza y la saluda con la antena.
             ''',
             imagen=['La pantalla de la máquina con el menú: el nivel quieto de fondo y el robotito de lata esperando arriba, sin letras.',
                     'Kira, con el dedo sobre la tecla, lista para empezar; Arcadia le da el visto bueno.',
                     'Gheco sentado arriba de la máquina, balanceando las patitas.']),
        dict(titulo='Los pinches',
             carta='Pinches | si herida <= 0 y toca(latita, \'^\'): energia--, herida = 1.5, vy = -500',
             escena='''
             Latita pasa caminando por arriba de los pinches como si fueran pasto. —Son pinches —dice {mentor}—, no
             adornos. Que pinchen.
             ''',
             gheco='''
             `toca` pregunta por cualquier letra del mapa. Con `'^'`, si Latita está tocando pinches:
             ```c
             if (herida <= 0 && toca(latita, '^')) {
                 energia--;
                 herida = 1.5f;
                 vy = -500;                      /* salta más alto que con un Resortín */
                 pitido(parlante, 150, 0.3f);
             }
             ```
             Es lo mismo que pasa cuando la choca un Resortín. El robot va a dormir al Resortín, saltar el escalón y el pozo
             y caminar hasta los pinches.
             ''',
             desafio='Hacé que los pinches le saquen energía a Latita y la hagan saltar y parpadear.',
             pasos=['Buscá `/* acá: si toca los pinches, pierde energía y salta, como con un Resortín */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y pisá los pinches. Después, **Comprobar**.'],
             eventos='tecla Enter\ncuadros 60\ntecla X\ncuadros 40\napretar Derecha\ncuadros 90\napretar Espacio\ncuadros 30\nsoltar Espacio\ncuadros 20\napretar Espacio\ncuadros 30\nsoltar Espacio\ncuadros 26\nsoltar Derecha\ncuadros 6',
             estado='pixel 601 22',
             superarla='''
             ¡Ay! Latita pisa los pinches, pega un salto altísimo y parpadea, y un cuadradito de la barra se apaga. Kira
             la lleva por la plataforma de arriba, que es más segura.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata pegando un salto alto sobre unos pinches grises, parpadeando.',
                     'Kira se tapa un ojo; Arcadia señala la plataforma de arriba.',
                     'Gheco salta con las dos manos en la cola, como si se hubiera pinchado.']),
        dict(titulo='La cima o el pozo',
             carta='Finales | caerse: energia = 0 · energia <= 0: PERDISTE · toca(latita, \'M\'): GANASTE · los carteles',
             escena='''
             Latita se cae al pozo y vuelve al principio, otra vez, para siempre. Y llega a la bandera y no pasa nada.
             —Tiene que poder terminarse —dice {mentor}—. Para bien o para mal.
             ''',
             gheco='''
             En lugar de volver al principio, caerse la deja sin energía. Y quedarse sin energía es perder; tocar la bandera
             (la `M` del mapa), ganar:
             ```c
             if (latita.y > 480) {
                 energia = 0;
             }
             if (energia <= 0 && estado == JUGANDO) {
                 estado = PERDISTE;
             }
             if (toca(latita, 'M') && estado == JUGANDO) {
                 estado = GANASTE;
             }
             ```
             Reemplaza al `if` de volver al principio (borralo). Y en el dibujo, los carteles:
             ```c
             SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
             if (estado == PERDISTE) {
                 SDL_RenderDebugText(lapiz, 276, 230, "SIN ENERGIA");
             }
             if (estado == GANASTE) {
                 SDL_RenderDebugText(lapiz, 248, 230, "LLEGASTE A LA CIMA");
             }
             ```
             El robot va a tirarse al pozo.
             ''',
             desafio='Hacé que caerse o quedarse sin energía sea perder y tocar la bandera, ganar, cada uno con su cartel.',
             pasos=['Buscá `/* acá: caerse o quedarse sin energía es perder; tocar la bandera, ganar */` y borrá el `if` de volver al principio de abajo.',
                    'En su lugar, escribí los tres `if` de la sugerencia.',
                    'Buscá `/* acá: los carteles del final */` y escribí el color y los dos carteles.',
                    'Tocá **Jugar**, perdé una vez y ganá otra. Después, **Comprobar**.'],
             eventos='tecla Enter\ncuadros 60\napretar Derecha\ncuadros 90\napretar Espacio\ncuadros 30\nsoltar Espacio\ncuadros 60',
             estado='textos',
             superarla='''
             Latita se cae al pozo y la máquina dice SIN ENERGIA, en amarillo. Kira vuelve a probar, salta todo, esquiva
             los pinches por arriba y toca la bandera: LLEGASTE A LA CIMA. Desde arriba de la montaña rusa, una banderita
             de verdad flamea.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata festejando al lado de una bandera roja en la punta del nivel.',
                     'Kira levanta los brazos; Arcadia aplaude.',
                     'Gheco planta una banderita roja de juguete arriba de la máquina.']),
        dict(titulo='Otra vuelta',
             carta='Revancha | R al terminar: fichas desde el mapa · cuantos = ponerEnemigos(enemigos) · balas apagadas · Latita, energía y puntos como al principio',
             escena='''
             El cartel dice SIN ENERGIA y la máquina se queda así. Kira aprieta todas las teclas. —En la montaña rusa
             siempre se puede dar otra vuelta —dice {mentor}—. Con la R.
             ''',
             gheco='''
             Con la R, si terminó, se arma todo como al principio. Los Resortines se ponen con la función
             `ponerEnemigos`, la misma que se usa al empezar:
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                 for (int f = 0; f < FILAS; f++) {
                     for (int c = 0; c < COLS; c++) {
                         ficha[f][c] = (MAPA[f][c] == 'f');
                     }
                 }
                 cuantos = ponerEnemigos(enemigos);
                 for (int b = 0; b < BALAS; b++) {
                     balas[b].viva = false;
                 }
                 latita.x = 64;
                 latita.y = 100;
                 vy = 0;
                 mira = 1;
                 energia = 5;
                 herida = 0;
                 fichas = 0;
                 puntos = 0;
                 estado = JUGANDO;
             }
             ```
             Y el aviso, debajo del cartel: `R: OTRA VEZ`. El robot va a perder y apretar la R.
             ''',
             desafio='Hacé que con la R, al terminar, todo vuelva a como estaba al principio y se juegue otra vez.',
             pasos=['Buscá `/* acá: al terminar, la R deja todo como al principio */` y escribí el `if` de la sugerencia.',
                    'Buscá `/* acá: avisar que con la R se juega otra vez */` y escribí: si terminó, `SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");`.',
                    'Tocá **Jugar**, perdé y apretá la R. Después, **Comprobar**.'],
             eventos='tecla Enter\ncuadros 60\napretar Derecha\ncuadros 90\napretar Espacio\ncuadros 30\nsoltar Espacio\ncuadros 60\nsoltar Derecha\ntecla R\ncuadros 5',
             estado='textos',
             superarla='''
             Kira aprieta la R y Latita cae desde el cielo al principio de la montaña, con la barra llena y los Resortines
             otra vez en su lugar. —Otra vuelta —dice Kira, y Arcadia ya está sacando otra ficha del chaleco.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata cayendo al principio del nivel, con la barra de energía llena, sin letras.',
                     'Kira aprieta una tecla con decisión; Arcadia saca una ficha dorada del chaleco.',
                     'Gheco da vuelta un relojito de arena de juguete.']),
    ],
)
