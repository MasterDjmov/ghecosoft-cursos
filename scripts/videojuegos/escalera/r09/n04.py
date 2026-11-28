import motor
import n03

PLANTILLA = motor.crecer(motor.full(n03.PLANTILLA), [
    ('''
#define FICHAS 5
''', '''
#define FICHAS 5

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    //@ n2: acá: abrir el archivo para escribir, escribir el número como texto y cerrarlo
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
    //@ else
    (void)ruta;
    (void)puntos;
    //@ end
}
'''),
    ('''
    bool pausa = false;''', '''
    //@ n1: acá: armar la ruta del archivo en la carpeta propia del juego
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    //@ else
    char ruta[512] = "record.txt";
    //@ end
    int record = leerRecord(ruta);
    bool terminada = false;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;'''),
    ('''
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }''', '''
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            //@ n4: acá: con la B, al terminar, se borra el récord: se guarda un 0
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            //@ end'''),
    ('''
        if (pausa) {
            dt = 0;
        }''', '''
        if (pausa || terminada) {
            dt = 0;
        }'''),
    ('''
        quedan = SDL_max(quedan - dt, 0);''', '''
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            //@ n3: acá: guardar solo si es un récord, y avisar
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
            //@ else
            guardarRecord(ruta, puntos);
            //@ end
        }'''),
    ('''
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }''', '''
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }'''),
])

NODO = dict(
    codigo='R09-N04', titulo='Guardar el récord: archivos', criatura='glitch', padre='R09-N03',
    lugar='El Banco de Pruebas',
    temas='juegos.guardado', usa='arch.texto, prog.cadenas, prog.funciones',
    plantilla=PLANTILLA,
    cronica='''
    Kira hace 9 fichas, su mejor partida. Cierra el juego para ir a buscar un vaso de agua y, cuando vuelve, el récord
    dice 0. El **Glitch** se lo borró, como si nunca hubiera existido. {mentor} abre el cajón de «archivos»: adentro hay
    una libretita con una página por juego, en letra muy prolija. —Lo que queda en la memoria se pierde al cerrar —dice—.
    Lo que se escribe en un archivo, queda.
    ''',
    objetivos='''
    Usar los **archivos** de SDL3 para guardar el récord: armar la **ruta** en la carpeta propia del juego, **escribir**
    el récord al terminar, guardarlo **solo si es un récord nuevo** y **borrarlo**.
    ''',
    antes='''
    El nodo anterior. De C: los archivos con `fopen` (en las Forjas). De R01: los textos con un número adentro (N07).
    ''',
    explicacion='''
    #### Dónde se guarda: la carpeta propia
    Cada sistema guarda las cosas de los programas en un lugar distinto (en Windows, adentro de `AppData`; en Linux, en
    `~/.local/share`). `SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo")` devuelve la carpeta que le corresponde a este
    juego en ese sistema, y la crea si no existe. Se le pega el nombre del archivo con `SDL_snprintf` y se libera con
    `SDL_free` (la armó SDL para nosotros). En la plataforma, esa carpeta **queda guardada en tu navegador**: el récord
    sigue ahí la próxima vez que juegues.

    #### Escribir
    Como `fopen` en C: `SDL_IOFromFile(ruta, "w")` abre para escribir (y borra lo que había); si no se pudo, devuelve
    `NULL`. `SDL_WriteIO(archivo, datos, cuántos)` escribe y `SDL_CloseIO` cierra. El récord se escribe **como texto**
    (`"12"`): así se puede abrir el archivo con cualquier editor y leerlo.

    #### Leer
    Es el espejo: `SDL_IOFromFile(ruta, "r")`, `SDL_ReadIO` para traer las letras y `SDL_atoi` para pasar `"12"` a 12.
    Si el archivo no existe (la primera vez que se juega), `SDL_IOFromFile` devuelve `NULL` y el récord es 0. Ya está en
    la función `leerRecord`, que se usa al empezar y en cada partida nueva.

    #### Solo si es récord
    Al terminar, se compara: si los puntos superan al récord, se guarda y se avisa. Si no, el archivo queda como estaba.
    ''',
    para_que='''
    Récords, partidas guardadas, opciones del jugador, niveles hechos por el jugador: todo eso se guarda en archivos. Y
    la carpeta propia de cada juego es el lugar correcto en cualquier sistema.
    ''',
    errores='''
    **Guardar al lado del juego.** En muchas compus esa carpeta no deja escribir (por ejemplo, en Archivos de programa).
    Para eso está `SDL_GetPrefPath`.

    **No preguntar si abrió.** Si `SDL_IOFromFile` devuelve `NULL` y se escribe igual, el juego se cierra de golpe.

    **Olvidarse de cerrar.** Lo escrito puede quedar a medias si el archivo no se cierra con `SDL_CloseIO`.

    **Glitch: guardar siempre.** Una partida mala pisa el récord bueno.
    ''',
    misiones=[
        dict(titulo='La carpeta propia',
             carta='Ruta | carpeta = SDL_GetPrefPath(empresa, juego) · SDL_snprintf(ruta, …, "%srecord.txt", carpeta) · SDL_free(carpeta)',
             escena='''
             —¿Y dónde la guardo? —pregunta Kira—. ¿Al lado del juego? —En cada compu hay un lugar para eso —dice {mentor}—,
             y SDL sabe cuál es.
             ''',
             gheco='''
             `SDL_GetPrefPath` devuelve la carpeta de este juego (con una barra al final). Se le pega el nombre del archivo y
             se libera la carpeta:
             ```c
             char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
             char ruta[512];
             SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
             SDL_free(carpeta);
             ```
             Reemplaza a `char ruta[512] = "record.txt";`. Abajo de la pantalla se muestra la ruta. El robot va a mirarla.
             ''',
             desafio='Armá la ruta del archivo del récord en la carpeta propia del juego.',
             pasos=['Buscá `/* acá: armar la ruta del archivo en la carpeta propia del juego */` y borrá el renglón de `ruta` de abajo.',
                    'En su lugar, escribí las cuatro líneas de la sugerencia.',
                    'Tocá **Jugar**: abajo tiene que verse la ruta nueva. Después, **Comprobar**.'],
             eventos='cuadros 3', estado='textos',
             superarla='''
             Abajo de la pantalla aparece la ruta: una carpeta con el nombre de GhecoSoft y otra con el nombre del juego.
             —Cada juego, su cajón —dice Arcadia, y le muestra la libretita: una página por juego.
             ''',
             imagen=['Una libretita abierta con una página por juego, con dibujitos de cada máquina en los bordes (sin letras legibles).',
                     'Arcadia muestra la libretita; Kira señala una página vacía.',
                     'Gheco hace de bibliotecario, ordenando cajoncitos de juguete.']),
        dict(titulo='Escribirlo',
             carta='Escribir | SDL_IOFromFile(ruta, "w") · si no es NULL: SDL_snprintf el número · SDL_WriteIO · SDL_CloseIO',
             escena='''
             Termina la partida y el récord se va con ella. —Hay que escribirlo en la libreta —dice {mentor}—, como texto,
             para que cualquiera lo pueda leer.
             ''',
             gheco='''
             En la función `guardarRecord`. Se abre para escribir, se pasa el número a texto y se escribe:
             ```c
             SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir */
             if (archivo != NULL) {
                 char texto[16];
                 int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
                 SDL_WriteIO(archivo, texto, largo);
                 SDL_CloseIO(archivo);
             }
             ```
             `SDL_snprintf` devuelve cuántas letras escribió: es justo lo que hay que guardar. Borrá los dos `(void)` de
             abajo (estaban para que el compilador no avisara que no se usaban). El robot va a jugar una partida entera y
             empezar otra: el récord se vuelve a leer del archivo.
             ''',
             desafio='Escribí el récord en el archivo, como texto, en la función guardarRecord.',
             pasos=['Buscá `/* acá: abrir el archivo para escribir, escribir el número como texto y cerrarlo */` (en `guardarRecord`) y borrá los dos `(void)` de abajo.',
                    'En su lugar, escribí las líneas de la sugerencia.',
                    'Tocá **Jugar**, terminá una partida y apretá la R: el récord tiene que quedar. Después, **Comprobar**.'],
             eventos='cuadros 1230\ntecla R\ncuadros 3', estado='textos',
             superarla='''
             La partida termina, Kira aprieta la R y arriba dice RECORD con sus fichas. Cierra el juego, lo vuelve a abrir:
             ahí sigue. El Glitch revuelve la libreta buscando algo para borrar.
             ''',
             imagen=['Una mano escribiendo un número en una libretita con un lápiz, al lado de la pantalla de la máquina (sin números legibles).',
                     'Kira cierra y vuelve a abrir la máquina, sorprendida de que el récord siga; Arcadia sonríe.',
                     'Gheco abraza la libretita para protegerla.']),
        dict(titulo='Solo los récords',
             carta='Comparar | al terminar: si puntos > record: guardarRecord(ruta, puntos), nuevo = true',
             criatura='glitch',
             escena='''
             Kira juega mal a propósito: 1 ficha. Y el récord de 9 pasa a ser 1. El Glitch aplaude. —La libreta es para los
             récords —dice {mentor}—, no para cualquier partida.
             ''',
             gheco='''
             Al terminar, se guarda **solo** si los puntos superan al récord, y se anota que es nuevo para avisarlo:
             ```c
             if (puntos > record) {
                 guardarRecord(ruta, puntos);
                 nuevo = true;
             }
             ```
             Reemplaza al `guardarRecord(ruta, puntos);` que guardaba siempre. El cartel «NUEVO RECORD» ya se dibuja si
             `nuevo` es `true`. El robot va a jugar una partida entera.
             ''',
             desafio='Hacé que el récord se guarde solo si los puntos lo superan, y que se avise.',
             pasos=['Buscá `/* acá: guardar solo si es un récord, y avisar */` y borrá el `guardarRecord` de abajo.',
                    'En su lugar, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, hacé un récord y después una partida peor. Después, **Comprobar**.'],
             eventos='cuadros 1230', estado='textos',
             superarla='''
             NUEVO RECORD, en amarillo. Kira juega mal otra vez y el récord no se mueve. El Glitch se rasca la cabeza: ya no
             puede pisarlo.
             ''',
             imagen=['La pantalla de la máquina con un cartel amarillo brillante de festejo y estrellitas (sin letras legibles).',
                     'Una criatura pixelada que parpadea, rascándose la cabeza, confundida, al lado de la máquina.',
                     'Kira festeja con los dos brazos; Gheco tira papelitos de colores.']),
        dict(titulo='Empezar de cero',
             carta='Borrar | con la B al terminar: guardarRecord(ruta, 0)',
             escena='''
             Gheco hizo 40 fichas sin querer, apretando todo a la vez, y ahora nadie le gana. —A veces hay que empezar de
             cero —dice {mentor}—. Borrar también es escribir: un 0.
             ''',
             gheco='''
             Con la B, si la partida terminó, se guarda un 0 en el archivo (`"w"` borra lo que había):
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                 guardarRecord(ruta, 0);
             }
             ```
             En la próxima partida, el récord se lee del archivo: 0. El robot va a terminar una partida, apretar la B y
             después la R.
             ''',
             desafio='Hacé que con la B, al terminar, se borre el récord guardando un 0.',
             pasos=['Buscá `/* acá: con la B, al terminar, se borra el récord: se guarda un 0 */` (en los eventos).',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, terminá, apretá la B y la R. Después, **Comprobar**.'],
             eventos='cuadros 1230\ntecla B\ntecla R\ncuadros 3', estado='textos',
             superarla='''
             La B, la R, y el récord vuelve a 0. Gheco suspira aliviado: ahora sí, todos empiezan igual. Arcadia arranca una
             hoja nueva de la libretita.
             ''',
             imagen=['Una goma de borrar enorme pasando por una página de la libretita, que queda en blanco.',
                     'Kira aprieta una tecla; Arcadia arranca una hoja nueva de la libretita.',
                     'Gheco, aliviado, se seca la frente.']),
    ],
)
