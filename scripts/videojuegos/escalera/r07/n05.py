import motor
import n04

PLANTILLA = motor.crecer(motor.full(n04.PLANTILLA), [
    ('''
#define FANTASMAS 4
''', '''
#define FANTASMAS 4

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
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);
''', '''
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);
'''),
    ('''
    float asustados = 0;''', '''
    enum Estado estado = MENU;
    float asustados = 0;'''),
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
            //@ n3: acá: al terminar, la R deja todo como al principio
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                estado = JUGANDO;
            }
            //@ end'''),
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
                    fantasmas[i] = casa[i];
                    puntos += 200;''', '''
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    //@ n4: acá: un plin agudo al comerse un fantasma
                    pitido(parlante, 880, 0.15f);
                    //@ end'''),
    ('''
                } else {
                    vidas--;''', '''
                } else {
                    vidas--;
                    //@ n4: acá: un buuu grave al perder una vida
                    pitido(parlante, 150, 0.4f);
                    //@ end
                    //@ n2: acá: sin vidas, se terminó
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    //@ end'''),
    ('''
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);''', '''
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        //@ n2: acá: sin chispas, ganaste; y los carteles del final
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        //@ end
        //@ n3: acá: avisar que con la R se juega otra vez
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        //@ end
        //@ n1: acá: el menú: el nombre grande y cómo se empieza
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
    codigo='R07-N05', titulo='Menú, fin y revancha', criatura='bucle_eterno', padre='R07-N04',
    lugar='El Tren Fantasma',
    temas='juegos.estados', usa='juegos.sonido, col.matrices, juegos.bucle',
    plantilla=PLANTILLA,
    cronica='''
    Kira pierde la tercera vida… y el farolito vuelve a la salida igual, con -1 vidas, -2, -3. El juego no termina
    nunca, y tampoco empieza: los fantasmas ya caminan apenas se prende la máquina. El aro de luz del **Bucle Eterno**
    da vueltas alrededor del tren. —Como todos los juegos de la ciudad —dice {mentor}—: un menú, un final (ganar o
    perder) y la revancha. Y que suene.
    ''',
    objetivos='''
    Ordenar el juego con **estados** (menú, jugando, perdiste y ganaste), congelando el tiempo fuera de la partida,
    terminarlo al quedarse **sin vidas** o al **comer todas las chispas**, volver a jugar con la **R** y sumarle
    **sonido**.
    ''',
    antes='''
    El nodo anterior. De R06: `dt = 0` fuera de la partida (N05). De R05: el menú con Enter y la revancha (N05). De R01:
    el pitido (N09).
    ''',
    explicacion='''
    #### Cuatro estados
    `MENU`, `JUGANDO`, `PERDISTE` y `GANASTE`. Como en el juego de naves, fuera de la partida se pone `dt = 0`: los
    relojes no avanzan y todo queda quieto con una sola línea.

    #### Dos finales
    Se pierde cuando las vidas llegan a 0. Se gana cuando no queda ninguna chispa: `quedan` ya se cuenta en cada cuadro,
    así que alcanza con preguntar si es 0. Cada final tiene su cartel.

    #### La revancha
    Con la R se rearman las dos matrices de chispas desde el mapa (por eso el mapa es fijo: siempre se puede volver a
    leer), los fantasmas vuelven a la casa (`casa` otra vez), el farolito a la salida y los puntos, las vidas y el susto,
    a como estaban.

    #### El sonido
    El `pitido` de siempre: uno agudo al comerse un fantasma y uno grave y largo al perder una vida.
    ''',
    para_que='''
    Con este nodo, el juego del laberinto está entero: se empieza, se gana o se pierde y se vuelve a empezar. Rearmar todo
    desde el mapa es la misma idea que usan los juegos para reiniciar un nivel.
    ''',
    errores='''
    **Ganar desde el principio.** Si se pregunta `quedan == 0` antes de contar, vale 0 y se gana en el primer cuadro.

    **La revancha sin rearmar las chispas.** El laberinto queda vacío y se gana apenas se aprieta la R.

    **Perder en el menú.** Sin `dt = 0`, los fantasmas caminan en el menú y alcanzan al farolito antes de empezar.

    **Bucle Eterno: no cambiar el estado.** Sin `estado = PERDISTE`, las vidas siguen bajando para siempre.
    ''',
    misiones=[
        dict(titulo='Antes de subir al tren',
             carta='Estados | si estado != JUGANDO: dt = 0 · Enter en el MENU: JUGANDO · cartel EL TREN FANTASMA',
             escena='''
             La máquina se prende y los fantasmas ya están caminando, sin aviso. —Primero el nombre bien grande —dice
             {mentor}—, y que nadie se mueva hasta que el jugador suba al tren.
             ''',
             gheco='''
             Ya están el `enum` (`MENU`, `JUGANDO`, `PERDISTE`, `GANASTE`) y `estado` en `MENU`. Tres cosas:
             1. **Congelar el tiempo**, después de calcular `dt`:
             ```c
             if (estado != JUGANDO) {
                 dt = 0;
             }
             ```
             2. **El Enter empieza**, en los eventos:
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                 estado = JUGANDO;
             }
             ```
             3. **El cartel del menú**, al final del dibujo:
             ```c
             if (estado == MENU) {
                 SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                 SDL_SetRenderScale(lapiz, 3, 3);
                 SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
                 SDL_SetRenderScale(lapiz, 1, 1);
                 SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                 SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
             }
             ```
             El robot va a esperar en el menú y después apretar el Enter.
             ''',
             desafio='Hacé el menú: todo quieto y el cartel hasta que se apriete el Enter.',
             pasos=['Buscá `/* acá: si no se está jugando, el tiempo no pasa */` y escribí el `if` del `dt = 0`.',
                    'Buscá `/* acá: en el menú, el Enter empieza la partida */` y escribí el `if` del Enter.',
                    'Buscá `/* acá: el menú: el nombre grande y cómo se empieza */` y escribí el `if (estado == MENU)`.',
                    'Tocá **Jugar**, mirá el menú y apretá el Enter. Después, **Comprobar**.'],
             eventos='cuadros 120\ntecla Enter\ncuadros 10', estado='buscar #ff3c3c',
             superarla='''
             La pantalla se prende con **EL TREN FANTASMA** en letras amarillas, y los fantasmas esperan en la casa,
             quietitos, con el sombrero en la mano. Kira aprieta el Enter: el tren arranca.
             ''',
             imagen=['La pantalla de la máquina con un cartel amarillo grande sobre el laberinto quieto (sin letras legibles).',
                     'Los cuatro fantasmas esperan en fila en el andén del tren, con el sombrero en la mano.',
                     'Kira sube al vagón de madera violeta; Arcadia le da el boleto; Gheco toca la campana del tren.']),
        dict(titulo='Dos finales',
             carta='Fin | vidas <= 0: PERDISTE · quedan == 0: GANASTE · carteles SE APAGO EL FAROL y TREN ILUMINADO',
             criatura='bucle_eterno',
             escena='''
             El farolito pierde la tercera vida y sigue jugando con -1. El Bucle Eterno da vueltas, feliz. —O se apaga el
             farol, o se ilumina el tren —dice {mentor}—. Pero de alguna manera se termina.
             ''',
             gheco='''
             Tres cosas:
             1. **Perder**, justo después de `vidas--;`:
             ```c
             if (vidas <= 0) {
                 estado = PERDISTE;
             }
             ```
             2. **Ganar**, después de contar las que quedan:
             ```c
             if (quedan == 0 && estado == JUGANDO) {
                 estado = GANASTE;
             }
             ```
             3. **Los carteles**, ahí mismo:
             ```c
             SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
             if (estado == PERDISTE) {
                 SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
             }
             if (estado == GANASTE) {
                 SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
             }
             SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
             ```
             Como el tiempo se congela fuera de `JUGANDO`, al terminar todo se queda quieto. El robot va a empezar y dejar
             que los fantasmas alcancen al farolito tres veces.
             ''',
             desafio='Hacé que se pierda sin vidas y se gane sin chispas, cada uno con su cartel.',
             pasos=['Buscá `/* acá: sin vidas, se terminó */` y escribí el `if` de las vidas.',
                    'Buscá `/* acá: sin chispas, ganaste; y los carteles del final */` y escribí el `if` de ganar y los carteles.',
                    'Tocá **Jugar** y dejate alcanzar tres veces. Después, **Comprobar**.'],
             eventos='tecla Enter\ncuadros 1800', estado='textos',
             superarla='''
             A la tercera, la pantalla dice en amarillo **SE APAGO EL FAROL** y todo se queda quieto. El Bucle Eterno se frena,
             mareado. Kira ya está pensando en la revancha.
             ''',
             imagen=['La pantalla de la máquina con el laberinto quieto y un cartel amarillo en el medio (sin letras legibles).',
                     'Una criatura que es un aro de luz girando se frena, mareada, y se va caminando en zigzag.',
                     'Kira se rasca la cabeza; los cuatro fantasmas le hacen una reverencia de consuelo; Gheco le palmea el hombro.']),
        dict(titulo='Otra vuelta en el tren',
             carta='Revancha | R al terminar: chispas y grandes desde el MAPA · fantasmas[i] = casa[i] · farolito, puntos, vidas y susto como al principio',
             escena='''
             Se apagó el farol y ahí quedó. —¡Otra vuelta! —pide Kira. —Todo como al principio —dice {mentor}—: el mapa no
             cambió nunca, así que las chispas se vuelven a sacar de ahí.
             ''',
             gheco='''
             Con la R, después de ganar o perder, todo vuelve a empezar:
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                 for (int f = 0; f < FILAS; f++) {
                     for (int c = 0; c < COLS; c++) {
                         chispa[f][c] = (MAPA[f][c] == '.');   /* las chispas, desde el mapa */
                         grande[f][c] = (MAPA[f][c] == 'o');
                     }
                 }
                 for (int i = 0; i < FANTASMAS; i++) {
                     fantasmas[i] = casa[i];
                 }
                 x = 10;
                 y = 15;
                 dx = 0;
                 dy = 0;
                 qdx = 0;
                 qdy = 0;
                 puntos = 0;
                 vidas = 3;
                 asustados = 0;
                 estado = JUGANDO;
             }
             ```
             Y avisarlo, abajo del cartel:
             ```c
             if (estado == PERDISTE || estado == GANASTE) {
                 SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
             }
             ```
             ''',
             desafio='Hacé que con la R, al terminar, todo vuelva a empezar.',
             pasos=['Buscá `/* acá: al terminar, la R deja todo como al principio */` y escribí el `if` de la R.',
                    'Buscá `/* acá: avisar que con la R se juega otra vez */` y escribí el `if` del aviso.',
                    'Tocá **Jugar**, perdé y apretá la R. Después, **Comprobar**.'],
             eventos='tecla Enter\ncuadros 1800\ntecla R\ncuadros 3', estado='textos',
             superarla='''
             Kira aprieta la R: el laberinto se llena de chispas otra vez, los fantasmas vuelven a la casa y el farolito a la
             salida. Arriba dice **VIDAS 3**. El tren hace *chu-chuuu* y arranca de nuevo.
             ''',
             imagen=['La pantalla de la máquina con el laberinto lleno de chispas otra vez y los fantasmas en la casa.',
                     'El tren de madera violeta arranca de nuevo por el túnel, echando un humito de chispas.',
                     'Kira, decidida, se acomoda el brazal; Arcadia le guiña un ojo; Gheco tira de la cuerda del silbato.']),
        dict(titulo='Plin y buuu',
             carta='Sonido | al comerse un fantasma: pitido(parlante, 880, 0.15f) · al perder una vida: pitido(parlante, 150, 0.4f)',
             escena='''
             El tren de Kira anda entero, pero mudo. —En el Tren Fantasma todo sonaba —dice {mentor}—: un *plin* cuando
             atrapabas un fantasma y un *buuu* larguísimo cuando te atrapaban a vos.
             ''',
             gheco='''
             Ya están el parlante y la función `pitido`. Dos sonidos, en el choque:
             1. **Al comerse un fantasma**, después de `puntos += 200;`:
             ```c
             pitido(parlante, 880, 0.15f);    /* plin: agudo y cortito */
             ```
             2. **Al perder una vida**, después de `vidas--;`:
             ```c
             pitido(parlante, 150, 0.4f);     /* buuu: grave y largo */
             ```
             El robot va a empezar y dejar que un fantasma alcance al farolito.
             ''',
             desafio='Hacé que suene un plin al comerse un fantasma y un buuu al perder una vida.',
             pasos=['Buscá `/* acá: un plin agudo al comerse un fantasma */` y escribí el primer `pitido`.',
                    'Buscá `/* acá: un buuu grave al perder una vida */` y escribí el segundo.',
                    'Tocá **Jugar** y dejate alcanzar. Después, **Comprobar**.'],
             eventos='tecla Enter\ncuadros 600', estado='sonido',
             superarla='''
             *Buuuuu*: el fantasma rojo alcanza al farolito y el sonido retumba en todo el túnel. Los cuatro fantasmas se tapan
             la boca, avergonzados: —Perdón, perdón, es la costumbre.
             ''',
             imagen=['Los cuatro fantasmas se tapan la boca, avergonzados, mientras unas ondas de sonido salen del parlante de la máquina.',
                     'En la pantalla de la máquina, el fantasma rojo alcanzando al farolito.',
                     'Kira se ríe; Arcadia se tapa los oídos sonriendo; Gheco hace buuu con las manos en la boca.']),
    ],
)
