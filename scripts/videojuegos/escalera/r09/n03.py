import motor
import n02

PLANTILLA = motor.crecer(motor.full(n02.PLANTILLA), [
    ('''
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */''', '''
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */'''),
    ('''
    SDL_Init(SDL_INIT_VIDEO);''', '''
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);'''),
    ('''
    float quedan = 20;''', '''
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    //@ n2: acá: que la música suene en la pista, dando vueltas para siempre
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    //@ end
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;'''),
    ('''
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }''', '''
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            //@ n3: acá: la P pausa el juego y la música, y la vuelve a soltar
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            //@ end
            //@ n4: acá: las flechas de arriba y de abajo suben y bajan el volumen de la música
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
            //@ end'''),
    ('''
        antes = ahora;
''', '''
        antes = ahora;
        if (pausa) {
            dt = 0;
        }
'''),
    ('''
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }''', '''
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                //@ n1: acá: el plin de la ficha, en la mesa de mezcla
                MIX_PlayAudio(mezcla, sonFicha);
                //@ end
            }'''),
    ('''
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);''', '''
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }'''),
    ('''
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);''', '''
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);'''),
])

NODO = dict(
    codigo='R09-N03', titulo='Música y efectos: SDL3_mixer', criatura='bucle_eterno', padre='R09-N02',
    lugar='El Banco de Pruebas',
    temas='juegos.sonido', usa='juegos.entrada, juegos.estados',
    plantilla=PLANTILLA,
    cronica='''
    El juego se ve hermoso y está mudo. Los pitidos que hacíamos a mano sirven para un «plin», pero no para una
    canción, y si suenan dos a la vez se pisan. {mentor} abre el cajón de «música»: adentro hay un disco chiquito y una
    mesa de mezcla de juguete, con perillas. —Una canción que da vueltas, los efectos encima, y el volumen en tu mano
    —dice—. Para eso está esta biblioteca.
    ''',
    objetivos='''
    Usar **SDL3_mixer** para hacer sonar un **efecto** desde un archivo, una **música** que se repite sin parar en su
    **pista**, **pausarla** junto con el juego y manejar el **volumen**.
    ''',
    antes='''
    El nodo anterior. De R01: el sonido armado a mano con `SDL_AudioStream` (N09).
    ''',
    explicacion='''
    #### Qué es SDL3_mixer
    SDL sabe mandar muestras al parlante, pero hay que armarlas y mezclarlas a mano. **SDL3_mixer** es una **mesa de
    mezcla**: lee archivos de sonido (WAV, OGG, MP3), los hace sonar **a la vez** sin que se pisen y maneja pistas con su
    volumen y su pausa.

    #### Las piezas
    - `MIX_CreateMixerDevice` arma la mesa de mezcla conectada al parlante.
    - `MIX_LoadAudio(mesa, archivo, true)` carga un sonido (el `true`: decodificarlo ya, para que no tarde al sonar).
    - **Para un efecto corto**, `MIX_PlayAudio(mesa, sonido)`: suena una vez y listo; si se llama otra vez, suena encima.
    - **Para la música**, una **pista** (`MIX_CreateTrack`) con su sonido (`MIX_SetTrackAudio`). La pista se puede pausar,
      seguir y cambiar de volumen.

    #### Las vueltas, con opciones
    `MIX_PlayTrack(pista, opciones)` recibe un juego de **opciones con nombre** (`SDL_PropertiesID`). La que importa acá
    es `MIX_PROP_PLAY_LOOPS_NUMBER`: cuántas vueltas más. Con `-1`, para siempre.

    #### Pausa y volumen
    `MIX_PauseTrack` y `MIX_ResumeTrack` pausan y siguen la pista. `MIX_SetTrackGain(pista, volumen)` cambia el volumen,
    de 0 (muda) a 1 (como está grabada). La pausa del juego es la de siempre: `dt = 0`.

    #### En tu compu
    - **Windows:** en **UCRT64**, `pacman -S mingw-w64-ucrt-x86_64-sdl3-mixer`, y sumá `sdl3-mixer` al `pkg-config`.
    - **Linux:** Ubuntu todavía no la trae como paquete: se baja de `github.com/libsdl-org/SDL_mixer` y se compila con
      `cmake -S . -B build && cmake --build build && sudo cmake --install build`. Si bajás el juego desde la plataforma,
      el paquete ya la trae.
    - Copiá los sonidos en `assets/`, al lado del juego.
    ''',
    para_que='''
    La música y los efectos hacen la mitad de un juego: sin sonido, hasta el mejor se siente vacío. Y la pausa con su
    música es lo primero que alguien prueba en un juego nuevo.
    ''',
    errores='''
    **Cargar el sonido al atrapar la ficha.** Se lee el archivo cada vez: tarda y llena la memoria. Se carga una vez, al
    empezar.

    **Música sin vueltas.** Sin `-1`, la canción suena una vez y el juego sigue en silencio.

    **Pausar el juego y no la música.** Todo se congela y la música sigue como si nada.

    **El volumen sin tope.** Sin `SDL_clamp`, se puede bajar a -0,3 o subir a 5.
    ''',
    misiones=[
        dict(titulo='El plin',
             carta='Efecto | MIX_PlayAudio(mezcla, sonFicha): suena una vez, encima de lo que esté sonando',
             escena='''
             Latita atrapa una ficha y no pasa nada: ni un ruidito. —Las fichas de verdad hacen plin —dice {mentor}, y deja
             caer una sobre la mesa. Plin.
             ''',
             gheco='''
             La mesa de mezcla ya está armada (`mezcla`) y el sonido ya está cargado (`sonFicha`). Cuando atrapa una ficha:
             ```c
             MIX_PlayAudio(mezcla, sonFicha);
             ```
             Suena una vez; si atrapa otra enseguida, suena encima, sin cortar la primera. El robot va a esperar que
             Latita atrape una.
             ''',
             desafio='Hacé sonar el efecto de la ficha cada vez que Latita atrapa una.',
             pasos=['Buscá `/* acá: el plin de la ficha, en la mesa de mezcla */` (adentro del `if` de atraparla).',
                    'Debajo, escribí el renglón de la sugerencia.',
                    'Tocá **Jugar** y atrapá fichas, con el sonido prendido. Después, **Comprobar**.'],
             eventos='cuadros 600', estado='sonido',
             superarla='''
             Plin. Plin, plin. Cada ficha suena cuando Latita la atrapa, y dos seguidas suenan una encima de la otra. Kira
             juega con los ojos cerrados, solo escuchando.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata atrapando una ficha dorada, con notitas de sonido saliendo.',
                     'Arcadia deja caer una ficha sobre una mesa; Kira escucha con la mano en la oreja.',
                     'Gheco hace sonar un triangulito de juguete.']),
        dict(titulo='La canción del Banco',
             carta='Música | opciones = SDL_CreateProperties() · MIX_PROP_PLAY_LOOPS_NUMBER = -1 · MIX_PlayTrack(pista, opciones)',
             escena='''
             {mentor} pone el disco chiquito en la mesa de mezcla. —Es la canción del Banco de Pruebas —dice—. El Vidriero la
             silbaba. Que dé vueltas y vueltas, como el juego.
             ''',
             gheco='''
             La música ya está cargada y puesta en su pista. Para que suene para siempre, se le pasan **opciones con nombre**:
             ```c
             SDL_PropertiesID opciones = SDL_CreateProperties();
             SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
             MIX_PlayTrack(pista, opciones);
             SDL_DestroyProperties(opciones);
             ```
             Las opciones se arman, se usan y se tiran. El robot va a mirar enseguida, antes de atrapar ninguna ficha.
             ''',
             desafio='Hacé que la música suene en su pista, dando vueltas para siempre.',
             pasos=['Buscá `/* acá: que la música suene en la pista, dando vueltas para siempre */`.',
                    'Debajo, escribí las cuatro líneas de la sugerencia.',
                    'Tocá **Jugar** con el sonido prendido. Después, **Comprobar**.'],
             eventos='cuadros 3', estado='sonido',
             superarla='''
             Una canción alegre, de máquina vieja, llena el Banco de Pruebas, y cuando termina vuelve a empezar sin que se
             note el corte. Arcadia la tararea con los ojos cerrados. —Así la silbaba —dice bajito.
             ''',
             imagen=['Un disco chiquito girando en una mesa de mezcla de juguete con perillas de colores, con notas musicales en el aire.',
                     'Arcadia tararea con los ojos cerrados, emocionada; Kira la mira con ternura.',
                     'Gheco baila arriba de la mesa de mezcla.']),
        dict(titulo='Pausa',
             carta='Pausar | P: pausa = !pausa · si pausa: MIX_PauseTrack(pista) · si no: MIX_ResumeTrack(pista)',
             escena='''
             Arcadia apaga la luz del taller y el juego sigue, la música sigue, y Latita pierde todas las fichas. —Una pausa
             de verdad congela todo —dice—. También la música.
             ''',
             gheco='''
             La P da vuelta `pausa` (si era `false`, pasa a `true`, y al revés), y la pista la acompaña:
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                 pausa = !pausa;
                 if (pausa) {
                     MIX_PauseTrack(pista);
                 } else {
                     MIX_ResumeTrack(pista);
                 }
             }
             ```
             El juego ya se congela (`dt = 0` si `pausa`) y el cartel ya se dibuja. El robot va a apretar la P.
             ''',
             desafio='Hacé que la P pause el juego y la música, y que otra P los suelte.',
             pasos=['Buscá `/* acá: la P pausa el juego y la música, y la vuelve a soltar */` (en el `while` de los eventos).',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y apretá la P dos veces. Después, **Comprobar**.'],
             eventos='cuadros 30\ntecla P\ncuadros 10', estado='textos',
             superarla='''
             La P congela todo: las fichas quietas en el aire, Latita a mitad de un paso y la canción en una nota. Otra P, y
             todo sigue desde ahí, la música también.
             ''',
             imagen=['La pantalla de la máquina con todo congelado: fichas quietas en el aire y el robotito de lata a mitad de un paso, con un símbolo de pausa.',
                     'Kira con el dedo en una tecla; Arcadia, congelada en una pose graciosa a mitad de un baile.',
                     'Gheco quieto como una estatua.']),
        dict(titulo='El volumen',
             carta='Volumen | flecha arriba: +0,1 · abajo: -0,1 · SDL_clamp(volumen, 0, 1) · MIX_SetTrackGain(pista, volumen)',
             escena='''
             La música suena un poco fuerte para las once de la noche. —Las perillas —dice {mentor}—. Con las flechas de
             arriba y abajo.
             ''',
             gheco='''
             Cada flecha suma o resta 0,1. `SDL_clamp` lo deja entre 0 y 1, y la pista toma el volumen nuevo:
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                 volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                 volumen = SDL_clamp(volumen, 0, 1);
                 MIX_SetTrackGain(pista, volumen);
             }
             ```
             La barra de abajo ya mide `volumen * 100`. El robot va a bajar el volumen cinco veces.
             ''',
             desafio='Hacé que las flechas de arriba y abajo suban y bajen el volumen de la música, entre 0 y 1.',
             pasos=['Buscá `/* acá: las flechas de arriba y de abajo suben y bajan el volumen de la música */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y probá las flechas. Después, **Comprobar**.'],
             eventos='tecla Abajo\ntecla Abajo\ntecla Abajo\ntecla Abajo\ntecla Abajo\ncuadros 3', estado='pixel 170 460',
             superarla='''
             La barra baja, la música baja. Kira la deja a la mitad, justo para escuchar el plin de las fichas encima.
             Arcadia le guiña un ojo: —Así se mezcla.
             ''',
             imagen=['Una mesa de mezcla de juguete con una perilla girada a la mitad y una barra de luces verdes por la mitad.',
                     'Kira gira una perilla con cuidado; Arcadia le guiña un ojo.',
                     'Gheco se tapa las orejas y después se las destapa, aliviado.']),
    ],
)
