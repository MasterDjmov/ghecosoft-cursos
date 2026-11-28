import motor
import n05

PLANTILLA = motor.crecer(motor.full(n05.PLANTILLA), [
    ('''
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }''', '''
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    int tipo[FICHAS];      /* 0: una ficha de verdad · 1: una ficha de la Fuga */
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
        tipo[i] = (SDL_rand(4) == 0);    /* una de cada cuatro, más o menos */
    }
    float fuga = 40;       /* el tamaño de la Gran Fuga: crece con cada ficha que se pierde */
    bool perdida = false;  /* ¿la Fuga se comió todo? */
    SDL_Texture *cartel = NULL;'''),
    ('''
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */''', '''
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Audio *sonFuga = MIX_CreateSineWaveAudio(mezcla, 110, 0.3f, 300);                  /* un buuu armado ahí mismo */'''),
    ('''
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;''', '''
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                    tipo[i] = (SDL_rand(4) == 0);
                }
                fuga = 40;
                perdida = false;
                SDL_DestroyTexture(cartel);
                cartel = NULL;
                puntos = 0;'''),
    ('''
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */''', '''
        if (fuga >= 200 && !terminada) {     /* la Fuga se comió todo: la partida termina antes */
            perdida = true;
            quedan = 0;
        }
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */'''),
    ('''
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }''', '''
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            bool atrapada = SDL_HasRectIntersectionFloat(&caja, &latita);
            if (atrapada) {
                //@ n2: acá: si era de la Fuga, en lugar de sumar, resta 3 y suena grave
                if (tipo[i] == 1) {
                    puntos = SDL_max(puntos - 3, 0);
                    MIX_PlayAudio(mezcla, sonFuga);
                } else {
                    puntos++;
                    MIX_PlayAudio(mezcla, sonFicha);
                }
                //@ else
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
                //@ end
            }
            //@ n3: acá: una ficha de verdad que llega al piso se la come la Fuga, y crece
            if (!atrapada && fy[i] > 440 && tipo[i] == 0) {
                fuga += 10;
            }
            //@ end
            if (atrapada || fy[i] > 440) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
                tipo[i] = (SDL_rand(4) == 0);
            }'''),
    ('''
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);''', '''
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            //@ n1: acá: las fichas de la Fuga, teñidas de violeta oscuro
            if (tipo[i] == 1) {
                SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
            }
            //@ end
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            SDL_SetTextureColorMod(imgFicha, 255, 255, 255);   /* y vuelve a sus colores */'''),
    ('''
        SDL_FRect cuadro = { 0, 0, 32, 40 };''', '''
        SDL_SetTextureColorMod(imgFicha, 40, 15, 40);           /* la Gran Fuga: una ficha enorme, casi negra */
        SDL_FRect boca = { 320 - fuga / 2, 100, fuga, fuga / 2 };
        SDL_RenderTexture(lapiz, imgFicha, NULL, &boca);
        SDL_SetTextureColorMod(imgFicha, 255, 255, 255);

        SDL_FRect cuadro = { 0, 0, 32, 40 };'''),
    ('''
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");''', '''
        //@ n4: acá: al terminar, el cartel con letras de verdad, centrado (se arma una sola vez)
        if (terminada && cartel == NULL) {
            const char *texto = perdida ? "La Fuga se comió todo" : "¡La Fuga se quedó con hambre!";
            SDL_Color naranja = { 255, 150, 60, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(grande, texto, 0, naranja);
            cartel = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }
        //@ end
        if (cartel != NULL) {
            SDL_FRect donde = { 320 - cartel->w / 2.0f, 190, cartel->w, cartel->h };
            SDL_RenderTexture(lapiz, cartel, NULL, &donde);
        }
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");'''),
    ('''
    MIX_DestroyAudio(musica);''', '''
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFuga);
    SDL_DestroyTexture(cartel);'''),
])

NODO = dict(
    codigo='R09-N06', titulo='Jefe: La Gran Fuga de Texturas', tipo='jefe', criatura='fuga_texturas', padre='R09-N05',
    lugar='El Banco de Pruebas',
    insignia='Sello de la Caja de Herramientas',
    insignia_descripcion='Abriste los cajones de la caja de herramientas del Vidriero: imágenes y hojas de sprites con SDL3_image, letras con tildes y ñ con SDL3_ttf, música y efectos con SDL3_mixer, el récord guardado en un archivo, temporizadores, eventos propios e hilos, y todo lo que se carga, liberado.',
    temas='juegos.sprites', usa='juegos.sonido, juegos.guardado, conc.hilos, juegos.estados',
    plantilla=PLANTILLA,
    cronica='''
    Kira cierra el quinto cajón y el Banco de Pruebas se oscurece. Del fondo de la caja de herramientas sale, despacio,
    una nube violeta enorme, con forma de ficha, que se relame con una lengua de humo. —**La Gran Fuga de Texturas**
    —susurra {mentor}—. Es todo lo que nadie liberó en esta ciudad en treinta años: imágenes cargadas y olvidadas,
    letras que nadie cerró, sonidos sueltos. Tiene hambre de todo. Y se disfrazó de ficha.
    ''',
    objetivos='''
    Terminar «Fichas al vuelo» contra la Gran Fuga: **teñir** las fichas falsas, que **resten** y suenen distinto, que
    la Fuga **crezca** con cada ficha que se pierde (y que, si llega a su tamaño máximo, se termine la partida) y un
    **cartel final** con letras de verdad, armado una sola vez.
    ''',
    antes='''
    Toda la rama R09. De R01: liberar lo que se carga (N08). De R08: el jefe con su manera de jugar (N07).
    ''',
    explicacion='''
    #### Una imagen, muchos colores
    No hace falta otra imagen para las fichas falsas: `SDL_SetTextureColorMod` tiñe la misma ficha de violeta oscuro, y
    después se la devuelve a sus colores (255, 255, 255) para la próxima. La Gran Fuga también es la misma ficha, enorme
    y casi negra: una textura se puede dibujar de cualquier tamaño.

    #### Fichas de dos tipos
    `tipo[i]` dice si la ficha es de verdad (0) o de la Fuga (1). Cada vez que una ficha vuelve a caer, se sortea: una
    de cada cuatro, más o menos, es falsa. Atrapar una falsa resta 3 (nunca menos de 0) y suena un «buuu» grave que se
    arma ahí mismo, sin archivo: `MIX_CreateSineWaveAudio(mesa, frecuencia, volumen, milisegundos)`.

    #### La Fuga crece
    Cada ficha **de verdad** que llega al piso sin que Latita la atrape se la come la Fuga: crece 10. Si llega a 200,
    la partida termina antes de tiempo y se perdió. Las falsas que caen no le dan de comer.

    #### El cartel, una vez
    Al terminar, el cartel se arma **una sola vez** (si `cartel` todavía es `NULL`), se dibuja centrado en cada cuadro y
    se libera en la partida nueva y al salir. Como el reloj: nada de armar texturas en cada cuadro.

    #### Liberar todo
    Mirá el final de `main`: cada `IMG_LoadTexture`, `TTF_OpenFont`, `MIX_LoadAudio` y `SDL_AddTimer` tiene su
    `Destroy`, su `Close` o su `Remove`, y el hilo, su `SDL_WaitThread`. Eso es lo que la Fuga no soporta.

    #### ¿Y ahora qué?
    Hay más bibliotecas para cuando quieras seguir solo: **SDL_gpu** dibuja con la placa de video de verdad (el puente a
    OpenGL, que viene en el Cubo del Cielo), **SDL3_rtf** escribe texto con formato y **SDL_shadercross** prepara
    efectos de luz. Y queda un cajón cerrado en la caja de herramientas: «la red».
    ''',
    para_que='''
    Un juego chico con todo lo de un juego grande: imágenes, letras con tildes y ñ, música, efectos, récords que quedan,
    temporizadores, hilos y la memoria en orden. Con esto podés hacer el juego que quieras.
    ''',
    errores='''
    **Teñir y no devolver los colores.** Después de una ficha falsa, todas salen violetas.

    **Restar sin tope.** Sin `SDL_max`, los puntos quedan negativos.

    **Armar el cartel en cada cuadro.** La Fuga engorda 60 veces por segundo.

    **Fuga de Texturas: no liberar el cartel en la partida nueva.** Cada revancha deja uno perdido.
    ''',
    misiones=[
        dict(titulo='Disfrazadas',
             carta='Teñir | si tipo[i] == 1: SDL_SetTextureColorMod(imgFicha, 90, 40, 120) · dibujar · devolver a 255, 255, 255',
             personajes='Kira, Gheco, Arcadia, la Gran Fuga de Texturas',
             escena='''
             Entre las fichas que caen hay algunas que no brillan igual: están heladas, como de humo. Pero en la pantalla se
             ven todas iguales. —Están disfrazadas —dice {mentor}—. Pintalas como son.
             ''',
             gheco='''
             `tipo[i]` ya dice cuál es falsa. Antes de dibujarla, se la tiñe; después del dibujo, la ficha ya vuelve a sus
             colores (eso ya está):
             ```c
             if (tipo[i] == 1) {
                 SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
             }
             ```
             La Gran Fuga de arriba es la misma ficha, enorme y casi negra. El robot va a mirar un rato largo.
             ''',
             desafio='Teñí de violeta oscuro las fichas de la Fuga.',
             pasos=['Buscá `/* acá: las fichas de la Fuga, teñidas de violeta oscuro */` (en el `for` que dibuja las fichas).',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**: algunas fichas tienen que caer violetas. Después, **Comprobar**.'],
             eventos='cuadros 800', estado='pixel 471 198',
             superarla='''
             Las fichas falsas caen violetas, sin brillo, y ya no engañan a nadie. Arriba, la Gran Fuga las mira con la boca
             abierta. —Ahora sí te veo —le dice Kira.
             ''',
             imagen=['Una nube violeta enorme con forma de ficha, con una lengua de humo y ojitos golosos, saliendo de un gran cajón de madera.',
                     'La pantalla de la máquina con fichas doradas y algunas violetas oscuras cayendo.',
                     'Kira señala una ficha violeta; Arcadia frunce el ceño; Gheco se esconde detrás de una lata.']),
        dict(titulo='Las que restan',
             carta='Dos tipos | atrapada y tipo 1: puntos = SDL_max(puntos - 3, 0), sonFuga · si no: puntos++, sonFicha',
             personajes='Kira, Gheco, Arcadia, la Gran Fuga de Texturas',
             escena='''
             Latita atrapa una ficha violeta y suma, como si fuera buena. La Fuga se ríe. —Las falsas te quitan —dice
             {mentor}—. Y que suenen feo, así te acordás.
             ''',
             gheco='''
             Cuando la atrapa, se pregunta de qué tipo era:
             ```c
             if (tipo[i] == 1) {
                 puntos = SDL_max(puntos - 3, 0);     /* nunca menos de 0 */
                 MIX_PlayAudio(mezcla, sonFuga);
             } else {
                 puntos++;
                 MIX_PlayAudio(mezcla, sonFicha);
             }
             ```
             `sonFuga` ya está: un «buuu» armado sin archivo, con `MIX_CreateSineWaveAudio`. Reemplaza a las dos líneas de
             sumar y sonar. El robot va a correr a Latita debajo de una ficha violeta.
             ''',
             desafio='Hacé que atrapar una ficha de la Fuga reste 3 (sin bajar de 0) y suene grave.',
             pasos=['Buscá `/* acá: si era de la Fuga, en lugar de sumar, resta 3 y suena grave */` y borrá las dos líneas de abajo.',
                    'En su lugar, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y atrapá una violeta. Después, **Comprobar**.'],
             eventos='cuadros 790\napretar Derecha\ncuadros 22\nsoltar Derecha\ncuadros 80', estado='textos',
             superarla='''
             Buuu. Latita atrapa una violeta y las fichas bajan. Kira aprende a esquivarlas: atrapar las doradas, dejar caer
             las violetas. La Fuga se relame igual.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata esquivando una ficha violeta y atrapando una dorada.',
                     'Kira hace una mueca al escuchar un sonido feo; Arcadia se tapa una oreja.',
                     'Gheco sacude la cabeza con desaprobación mirando una ficha violeta.']),
        dict(titulo='La Fuga crece',
             carta='Crecer | ficha de verdad que llega al piso sin atrapar: fuga += 10 · con 200, se terminó',
             personajes='Kira, Gheco, Arcadia, la Gran Fuga de Texturas',
             criatura='fuga_texturas',
             escena='''
             Las fichas doradas que Latita no alcanza caen al piso y desaparecen. —No desaparecen —dice {mentor}, mirando
             para arriba—. Se las come ella. Y cada una la hace más grande.
             ''',
             gheco='''
             Cuando una ficha **de verdad** llega al piso sin que Latita la atrape, la Fuga crece:
             ```c
             if (!atrapada && fy[i] > 440 && tipo[i] == 0) {
                 fuga += 10;
             }
             ```
             Ya está la otra mitad: si `fuga` llega a 200, la partida termina y se perdió. La Fuga se dibuja del tamaño de
             `fuga`. El robot va a quedarse quieto: se le van a escapar muchas.
             ''',
             desafio='Hacé que la Fuga crezca 10 por cada ficha de verdad que llega al piso sin ser atrapada.',
             pasos=['Buscá `/* acá: una ficha de verdad que llega al piso se la come la Fuga, y crece */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y dejá caer algunas: la Fuga tiene que crecer. Después, **Comprobar**.'],
             eventos='cuadros 400', estado='pixel 350 125',
             superarla='''
             Cada ficha que se escapa, la Fuga se la traga y se estira, más ancha y más golosa. Kira corre de un lado al
             otro. —¡No le des de comer! —grita Gheco.
             ''',
             imagen=['La nube violeta con forma de ficha, más grande, tragándose una ficha dorada con su lengua de humo.',
                     'Kira corre de un lado al otro frente a la máquina; Arcadia la alienta.',
                     'Gheco agita los brazos gritando, arriba de la máquina.']),
        dict(titulo='Con hambre',
             carta='Cartel | si terminada y cartel == NULL: armar el texto con TTF, una sola vez · dibujarlo centrado en cada cuadro',
             personajes='Kira, Gheco, Arcadia, la Gran Fuga de Texturas',
             recompensa='xp 20, monedas 5', item='Destornillador de Cristal',
             escena='''
             —Si aguantás los veinte segundos —dice {mentor}—, que la máquina lo diga bien grande, con letras de verdad. Y
             armado una sola vez: no le vamos a dar el gusto.
             ''',
             gheco='''
             Al terminar, si el cartel todavía no existe, se arma una vez con la fuente grande:
             ```c
             if (terminada && cartel == NULL) {
                 const char *texto = perdida ? "La Fuga se comió todo" : "¡La Fuga se quedó con hambre!";
                 SDL_Color naranja = { 255, 150, 60, 255 };
                 SDL_Surface *s = TTF_RenderText_Blended(grande, texto, 0, naranja);
                 cartel = SDL_CreateTextureFromSurface(lapiz, s);
                 SDL_DestroySurface(s);
             }
             ```
             Ya se dibuja centrado si `cartel` no es `NULL`, y se libera con la R y al salir. El robot va a jugar una partida
             entera.
             ''',
             desafio='Al terminar, armá una sola vez el cartel del final con SDL3_ttf, según si ganaste o perdiste.',
             pasos=['Buscá `/* acá: al terminar, el cartel con letras de verdad, centrado (se arma una sola vez) */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y aguantá hasta el final. Después, **Comprobar**.'],
             eventos='cuadros 1230', estado='buscar #ff963c',
             superarla='''
             «¡La Fuga se quedó con hambre!», en naranja, en el medio de la pantalla. La nube violeta se encoge, se encoge, y
             del fondo de la caja de herramientas cae, con un tintineo, un **Destornillador de Cristal**: el del Vidriero, que
             la Fuga se había tragado hacía años.

             {mentor} lo levanta a la luz. —Con esto armaba sus máquinas —dice. Después mira el último cajón, el único
             cerrado, con la etiqueta «la red». Tiene un candado con **dos cerraduras**. —Este no se abre solo —dice—. Hacen
             falta dos.
             ''',
             imagen=['Un destornillador de cristal transparente con mango de vitral de colores, cayendo con brillitos dentro de un cajón de madera.',
                     'Un cajoncito de madera cerrado con un candado antiguo de dos cerraduras, en un gran cajón de herramientas.',
                     'Arcadia levanta el destornillador a la luz, emocionada; Kira mira el candado; Gheco espía por una de las cerraduras.']),
    ],
)
