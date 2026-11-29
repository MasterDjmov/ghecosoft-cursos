import motor
import n04

PLANTILLA = motor.crecer(motor.full(n04.PLANTILLA), [
    (r'''
static float camX = 0;''', r'''
enum Estado { INICIO, JUGANDO, PAUSA, FIN };

//@ n4+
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
//@ end

static float camX = 0;'''),
    (r'''
    SDL_Init(SDL_INIT_VIDEO);''', r'''
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);'''),
    (r'''
    SDL_SetRenderVSync(lapiz, 1);''', r'''
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);'''),
    (r'''
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */''', r'''
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */'''),
    (r'''
        while (SDL_PollEvent(&evento)) {''', r'''
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {'''),
    (r'''
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {''', r'''
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                //@ n1: acá: en el inicio, con Enter se empieza a jugar
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                //@ end
                //@ n2: acá: con la P, pausa si se está jugando, y si estaba en pausa, se sigue
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                //@ end
                //@ n3: acá: al terminar, con la R, una partida nueva desde el inicio
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
                //@ end
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {'''),
    (r'''
                    golpe = 0.15f;
                    enfriar = 0.35f;''', r'''
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    //@ n4: acá: el espadazo suena
                    pitido(parlante, 660, 0.04f);
                    //@ end'''),
    (r'''
        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }''', r'''
        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }'''),
    (r'''
                juntada[i] = true;
                juntadas++;''', r'''
                juntada[i] = true;
                juntadas++;
                //@ n4: acá: juntar una gema suena agudo
                pitido(parlante, 880, 0.08f);
                //@ end'''),
    (r'''
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;''', r'''
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                //@ n4: acá: un golpe suena grave
                pitido(parlante, 180, 0.2f);
                //@ end'''),
    (r'''
        if (vidas <= 0) {
            perdio = true;
        }''', r'''
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }'''),
    (r'''
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }''', r'''
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
        }'''),
    (r'''
    SDL_DestroyRenderer(lapiz);''', r'''
    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);'''),
])

NODO = dict(
    codigo='R11-N05', titulo='El castillo entero: inicio, pausa, final y sonido', criatura='bucle_eterno',
    padre='R11-N04', lugar='El Castillo del Vidriero',
    temas='juegos.estados', usa='juegos.sonido, prog.enums, juegos.bucle',
    plantilla=PLANTILLA,
    cronica=r'''
    Kira junta gemas, corrige Glitches y se cansa, pero el castillo no la deja parar: no hay pausa, no hay final, no se
    puede volver a empezar. Las gemas suenan sin sonido y los golpes, también. El aro del **Bucle Eterno** da vueltas en
    el techo: un juego que no termina nunca es su lugar favorito.

    En la entrada del castillo hay una pantalla vieja, apagada, con un cartel que se adivina debajo del polvo:
    «EMPEZAR». {mentor} lo limpia con la manga y se queda mirándolo.
    ''',
    objetivos=r'''
    Armar el juego entero con **estados** (inicio, jugando, pausa y final): empezar con Enter, la pausa con la P, una
    partida nueva con la R y los **sonidos** de juntar, golpear y recibir un golpe.
    ''',
    antes=r'''
    El nodo anterior. De R02: el menú con un `enum` (N05) y los pitidos (N06). De R01: el sonido (N09).
    ''',
    explicacion=r'''
    #### Los estados
    `enum Estado { INICIO, JUGANDO, PAUSA, FIN }` dice en qué parte está el juego. Fuera de `JUGANDO`, el `dt` es 0:
    nada se mueve, pero se sigue dibujando (con el cartel de ese estado arriba).
    - **INICIO**: el cartel «EL GUARDIAN DE LAS GEMAS» y «ENTER: EMPEZAR».
    - **JUGANDO**: el juego.
    - **PAUSA**: todo quieto; con la P se sigue.
    - **FIN**: se perdió (sin vidas) o se ganó (las diez gemas); con la R, otra vez.

    #### Una partida nueva
    Volver a empezar es poner **todo** como al principio: Kira en su lugar, las gemas sin juntar, las vidas, los relojes
    y los Glitches (se apagan todos y se ponen los tres del principio). Ese bloque está una vez, arriba del bucle de
    eventos, y se hace cuando `empezarDeNuevo` es `true`. Así la R solo tiene que pedirlo.

    #### Ganar
    Con las diez gemas, `gano` es `true` y el estado pasa a FIN, con el cartel «LA PUERTA TIENE SUS DIEZ GEMAS». Juntarlas
    todas lleva un buen rato: es para jugarlo vos.

    #### Los sonidos
    El `pitido` de R01: un sonido armado con un seno, sin archivos. Uno agudo y corto para juntar una gema, uno más
    cortito para el espadazo y uno grave para recibir un golpe. Distintos, para que se sepa qué pasó sin mirar.
    ''',
    para_que=r'''
    Un juego de verdad tiene su pantalla de inicio, su pausa, su final y su «otra vez». Con eso, el Guardián de las Gemas
    está completo: se puede jugar de principio a fin, perder, ganar y volver a empezar.
    ''',
    errores=r'''
    **Bucle Eterno: un juego sin final ni pausa.** Nadie lo puede dejar ni empezar de nuevo.

    **Olvidarse algo en la partida nueva.** Si las gemas no se desmarcan, la partida nueva arranca ganada; si los Glitches
    no se apagan, arranca con todos los de la anterior.

    **Que el espadazo ande en la pausa.** Por eso el Espacio pregunta `estado == JUGANDO`.

    **La misma tecla para dos cosas.** La P pausa y despausa: con `else if`, para que no haga las dos en la misma vuelta.
    ''',
    misiones=[
        dict(titulo='Enter: empezar',
             carta='Inicio | estado == INICIO y tecla == SDLK_RETURN: estado = JUGANDO',
             criatura='bucle_eterno',
             escena=r'''
             El castillo arranca con su cartel: «EL GUARDIAN DE LAS GEMAS», «ENTER: EMPEZAR». Kira aprieta Enter y el
             cartel no se va. —Es la primera puerta del juego —dice {mentor}—: hay que poder abrirla.
             ''',
             gheco=r'''
             En los eventos de tecla:
             ```c
             if (estado == INICIO && tecla == SDLK_RETURN) {
                 estado = JUGANDO;
             }
             ```
             `SDLK_RETURN` es el Enter. Mientras está en `INICIO`, el `dt` es 0 y nada se mueve. El robot va a apretar Enter
             y mirar la pantalla.
             ''',
             desafio='Que en el inicio, con Enter, se empiece a jugar.',
             pasos=['Buscá `/* acá: en el inicio, con Enter se empieza a jugar */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y apretá Enter: el cartel se tiene que ir. Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla Enter\ncuadros 5', estado='textos',
             superarla=r'''
             Enter, y el cartel se va: el castillo se despierta con sus Glitches y sus gemas. Kira mira la pantalla vieja de la
             entrada: también dice «EMPEZAR». —Él dejaba todos sus juegos así —dice {mentor}—, esperando.
             ''',
             imagen=['Una pantalla vieja en la entrada de un castillo de vidrio, con un cartel brillante sin letras legibles.',
                     'Kira aprieta un botón grande y redondo al lado de la pantalla.',
                     'Arcadia mira la pantalla, pensativa; Gheco sopla el polvo de un rincón.']),
        dict(titulo='Pausa',
             carta='Pausa | P en JUGANDO: PAUSA · P en PAUSA: JUGANDO (con else if)',
             escena=r'''
             —¡Un segundo, que me pica la nariz! —dice Kira, y el castillo sigue. Un Glitch le pega mientras se rasca. —Todo
             juego tiene pausa —dice {mentor}.
             ''',
             gheco=r'''
             La misma tecla para entrar y para salir:
             ```c
             if (tecla == SDLK_P && estado == JUGANDO) {
                 estado = PAUSA;
             } else if (tecla == SDLK_P && estado == PAUSA) {
                 estado = JUGANDO;
             }
             ```
             El `else` hace falta: sin él, la P pasa a PAUSA y, en el renglón siguiente, de vuelta a JUGANDO. El robot va a
             empezar, jugar un ratito y apretar la P.
             ''',
             desafio='Con la P, que el juego se pause, y con otra P, que siga.',
             pasos=['Buscá `/* acá: con la P, pausa si se está jugando, y si estaba en pausa, se sigue */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, apretá Enter y después la P: tiene que decir «PAUSA». Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla Enter\ncuadros 20\ntecla P\ncuadros 5', estado='textos',
             superarla=r'''
             «PAUSA». Los Glitches se quedan quietos en el aire, con sus «!» arriba. Kira se rasca la nariz tranquila. Gheco
             aprovecha para dibujarle bigotes a uno.
             ''',
             imagen=['Bichos rojos pixelados congelados en el aire en un pasillo de vidrio, como en una foto.',
                     'Kira se rasca la nariz, tranquila.',
                     'Gheco le dibuja bigotes con un marcador a un bicho congelado.']),
        dict(titulo='Otra vez',
             carta='Otra vez | estado == FIN y tecla == SDLK_R: empezarDeNuevo = true, estado = INICIO',
             escena=r'''
             Los Glitches ganan y Kira quiere otra. Aprieta la R y nada. —Volver a empezar es poner todo como al principio
             —dice {mentor}—. Eso ya está armado: la R solo lo tiene que pedir.
             ''',
             gheco=r'''
             Al final, con la R:
             ```c
             if (estado == FIN && tecla == SDLK_R) {
                 empezarDeNuevo = true;
                 estado = INICIO;
             }
             ```
             Con `empezarDeNuevo`, en la vuelta siguiente se pone todo como al principio (el bloque de arriba del bucle de
             eventos). El robot va a perder (quieto, sin defenderse) y apretar la R.
             ''',
             desafio='Al terminar, con la R, pedí una partida nueva y volvé al inicio.',
             pasos=['Buscá `/* acá: al terminar, con la R, una partida nueva desde el inicio */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, perdé y apretá la R: tiene que volver al inicio, con todo nuevo. Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla Enter\ncuadros 560\ntecla R\ncuadros 5', estado='textos',
             superarla=r'''
             «EL GUARDIAN DE LAS GEMAS», de nuevo, con cinco corazones y tres Glitches. Kira se arremanga. —Ahora sí.
             ''',
             imagen=['Kira se arremanga frente a la pantalla del castillo, decidida.',
                     'Cinco corazones rojos que se vuelven a encender de a uno.',
                     'Gheco aprieta un botón grande con las dos manos.']),
        dict(titulo='Que suene',
             carta='Sonidos | gema: pitido(parlante, 880, 0.08f) · espadazo: pitido(parlante, 660, 0.04f) · golpe: pitido(parlante, 180, 0.2f)',
             escena=r'''
             Kira junta una gema en silencio, corrige un Glitch en silencio y recibe un golpe en silencio. —En un juego —dice
             {mentor}—, el sonido te cuenta lo que pasó antes de que lo mires.
             ''',
             gheco=r'''
             Son tres lugares, con el `pitido` de R01:
             ```c
             pitido(parlante, 880, 0.08f);     /* al juntar una gema: agudo */
             ```
             ```c
             pitido(parlante, 660, 0.04f);     /* el espadazo: cortito */
             ```
             ```c
             pitido(parlante, 180, 0.2f);      /* un golpe: grave */
             ```
             Cada uno va donde dice su `/* acá */`. El robot va a empezar y juntar la gema de al lado.
             ''',
             desafio='Que suene un pitido al juntar una gema, otro al dar un espadazo y otro al recibir un golpe.',
             pasos=['Buscá `/* acá: juntar una gema suena agudo */` y escribí el primero.',
                    'Buscá `/* acá: el espadazo suena */` y `/* acá: un golpe suena grave */`, y escribí los otros dos.',
                    'Tocá **Jugar** y probá los tres. Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla Enter\napretar D\ncuadros 30\nsoltar D', estado='sonido',
             superarla=r'''
             Tilín al juntar, fiu al dar un espadazo, bum al recibir un golpe. El castillo suena por primera vez en treinta
             años, y {mentor} cierra los ojos para escucharlo. El Bucle Eterno, aburrido de un juego que ya termina, se va
             por una rendija.
             ''',
             imagen=['Notas musicales de luz que salen de las paredes de vidrio de colores de un castillo.',
                     'Arcadia escucha con los ojos cerrados, emocionada, con los auriculares gamer al cuello.',
                     'Un aro de luz con ojitos se va por una rendija, aburrido.']),
    ],
)
