import motor
import n05

PLANTILLA = motor.crecer(motor.full(n05.PLANTILLA), [
    ('''
    return MAPA[y][(x + COLS) % COLS] != '#';
}
''', '''
    return MAPA[y][(x + COLS) % COLS] != '#';
}

/* De las opciones, la que deja al fantasma más cerca de la casilla (tx, ty); o más lejos, si «lejos» es true */
static int hacia(struct Fantasma *g, int opciones[], int n, int tx, int ty, bool lejos)
{
    int elegida = opciones[0];
    int mejor = lejos ? -1 : 9999;
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - tx) + SDL_abs(ny - ty);
        if ((!lejos && distancia < mejor) || (lejos && distancia > mejor)) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
    return elegida;
}
'''),
    ('''
    float relojF = 0;''', '''
    float tiempo = 0;      /* cuánto pasó desde que los fantasmas salieron de la casa */
    float relojF = 0;'''),
    ('''
        relojF += dt;''', '''
        tiempo += dt;
        relojF += dt;'''),
    ('''
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */''', '''
            for (int i = 0; i < FANTASMAS; i++) {
                //@ n3: acá: salen de la casa de a uno: el fantasma i espera i * 3 segundos
                if (tiempo < i * 3) {
                    continue;
                }
                //@ end
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */'''),
    ('''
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
                }''', '''
                if (i == 0 && n > 0) {                       /* el rojo: derecho al farolito */
                    elegida = hacia(g, opciones, n, x, y, false);
                }
                //@ n1: acá: el rosa (el 1) apunta 4 casillas adelante del farolito, para cortarle el paso
                if (i == 1 && n > 0) {
                    elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
                }
                //@ end
                //@ n2: acá: el naranja (el 3) es tímido: de lejos persigue, pero de cerca se aleja
                if (i == 3 && n > 0) {
                    bool cerca = SDL_abs(g->x - x) + SDL_abs(g->y - y) < 6;
                    elegida = hacia(g, opciones, n, x, y, cerca);
                }
                //@ end'''),
    ('''
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }''', '''
                if (asustados > 0 && n > 0) {                /* asustados: todos lejos */
                    elegida = hacia(g, opciones, n, x, y, true);
                }'''),
    ('''
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;''', '''
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    tiempo = 0;
                    break;'''),
    ('''
                asustados = 0;
                estado = JUGANDO;''', '''
                asustados = 0;
                tiempo = 0;
                estado = JUGANDO;'''),
    ('''
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);''', '''
        //@ n4: acá: el cartel del final, centrado: ganaste, los fantasmas aplauden
        if (estado == PERDISTE || estado == GANASTE) {
            const char *cartel = (estado == GANASTE) ? "LOS FANTASMAS APLAUDEN" : "SE APAGO EL FAROL";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        }
        //@ else
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        //@ end'''),
])

NODO = dict(
    codigo='R07-N06', titulo='Jefe: Los Cuatro Fantasmas', tipo='jefe', criatura='glitch', padre='R07-N05',
    lugar='El Tren Fantasma',
    insignia='Sello del Tren Fantasma',
    insignia_descripcion='Iluminaste el Tren Fantasma: un juego de laberinto entero, con el mapa de letras, las chispas, la flecha que espera, los cuatro fantasmas con su manera de perseguir, las chispas grandes, el susto que avisa, el menú, los dos finales, la revancha y el sonido.',
    temas='juegos.ia', usa='prog.funciones, col.registros, juegos.estados, juegos.bucle',
    plantilla=PLANTILLA,
    cronica='''
    Cuando Kira junta su primer millar de puntos, el tren se detiene en el medio del túnel. Las luces parpadean y los
    cuatro fantasmas se ponen en fila, se acomodan la corbata y se sacan el sombrero al mismo tiempo. —Señorita —dice el
    rojo, con voz de mayordomo—, hasta ahora jugamos de a uno. Pero el Vidriero nos hizo distintos: yo voy derecho, mi
    hermana Rosa se adelanta, el Celeste camina como le parece y el Naranja… bueno, el Naranja es tímido. Si ilumina el
    tren entero con los cuatro a la vez, le daremos el aplauso que merece. Son **los Cuatro Fantasmas**, los dueños del
    Tren Fantasma.
    ''',
    objetivos='''
    Terminar el juego del laberinto contra los Cuatro Fantasmas: una **función** que elige el pasillo hacia (o lejos de)
    cualquier casilla, que el **rosa** apunte adelante del farolito, que el **naranja** sea tímido, que **salgan de la
    casa de a uno** y un **cartel final centrado**.
    ''',
    antes='''
    Toda la rama R07. De R04: la función que pregunta (N05). De R06: el jefe con su manera de atacar (N06).
    ''',
    explicacion='''
    #### Una función para no repetir
    El rojo elegía el pasillo más cercano al farolito; asustados, todos elegían el más lejano. Era la misma cuenta dos
    veces. Ahora está en una función: `hacia(g, opciones, n, tx, ty, lejos)` devuelve la opción que deja al fantasma más
    cerca de la casilla `(tx, ty)`, o más lejos si `lejos` es `true`. Con una sola función se arma la manera de ser de
    cada fantasma: solo cambia **a qué casilla apunta**.

    #### Cada uno con lo suyo
    - **El rojo** apunta al farolito.
    - **La rosa** apunta 4 casillas **adelante** del farolito (`x + 4 * dx`): trata de cortarle el paso.
    - **El celeste** sigue eligiendo al azar.
    - **El naranja** es tímido: si está lejos (6 casillas o más), persigue; si está cerca, se aleja.

    #### Salir de a uno
    `tiempo` cuenta desde que los fantasmas salieron de la casa. El fantasma `i` espera `i * 3` segundos: el rojo sale
    enseguida, la rosa a los 3, el celeste a los 6 y el naranja a los 9. `continue` saltea al que todavía espera y sigue
    con el próximo. Cuando atrapan al farolito, todos vuelven a la casa y `tiempo` vuelve a 0.

    #### El cartel del final
    Si ganaste, «LOS FANTASMAS APLAUDEN»; si no, «SE APAGO EL FAROL». Centrado como siempre: `320 - letras * 4`.
    ''',
    para_que='''
    Con una misma función y distintos objetivos se arman enemigos con personalidad: el que embiste, el que embosca, el
    que duda. Y el juego del laberinto completo es tu sexto juego entero: lo vas a poder bajar y jugar en tu compu.
    ''',
    errores='''
    **Copiar la cuenta en cada fantasma.** Funciona, pero si hay un error hay que arreglarlo cuatro veces. Con `hacia`,
    se arregla una.

    **La rosa apuntando afuera del mapa.** `x + 4 * dx` puede ser una casilla de pared o fuera del laberinto: no importa,
    `hacia` solo mide distancias, nunca lee esa casilla.

    **`break` en lugar de `continue`.** `break` corta el `for` entero: si el rosa espera, el celeste y el naranja tampoco
    se mueven aunque les toque.

    **Glitch: olvidarse de `tiempo = 0`.** Después de un choque, los fantasmas vuelven a la casa pero salen todos juntos.
    ''',
    misiones=[
        dict(titulo='La rosa se adelanta',
             carta='Emboscada | si i == 1: elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false)',
             personajes='Kira, Gheco, Arcadia, los Cuatro Fantasmas',
             escena='''
             La fantasma rosa hace una reverencia: —Mi hermano va derecho hacia usted, señorita. Yo prefiero esperarla donde
             va a estar.
             ''',
             gheco='''
             Ya está la función `hacia`: elige la opción que deja al fantasma más cerca (o más lejos) de una casilla. El rojo
             ya la usa con `x`, `y`. La rosa es el fantasma 1 y apunta **4 casillas adelante** del farolito:
             ```c
             if (i == 1 && n > 0) {
                 elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
             }
             ```
             Si el farolito va a la izquierda (`dx = -1`), la rosa apunta a `x - 4`: lo espera más adelante. El robot va a
             mover el farolito y esperar.
             ''',
             desafio='Hacé que la fantasma rosa apunte 4 casillas adelante del farolito.',
             pasos=['Buscá `/* acá: el rosa (el 1) apunta 4 casillas adelante del farolito, para cortarle el paso */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y mirá cómo te corta el paso. Después, **Comprobar**.'],
             eventos='tecla Enter\ntecla Izquierda\ncuadros 300', estado='buscar #ff96c8',
             superarla='''
             La rosa no te sigue: aparece adelante, en la esquina a la que ibas. Kira frena justo a tiempo y la saluda. —Muy
             astuta —dice—. —Gracias, señorita —responde la rosa, y se acomoda el sombrero.
             ''',
             imagen=['La fantasma rosa, redonda y simpática con sombrero de copa y un lazo, espera con elegancia en una esquina del túnel.',
                     'En la pantalla de la máquina, el fantasmita rosa cortándole el paso al farolito en una esquina.',
                     'Kira frena sorprendida; Arcadia se ríe; Gheco señala a la rosa.']),
        dict(titulo='El naranja es tímido',
             carta='Timidez | si i == 3: cerca = distancia < 6 · elegida = hacia(g, opciones, n, x, y, cerca)',
             personajes='Kira, Gheco, Arcadia, los Cuatro Fantasmas',
             escena='''
             El fantasma naranja se esconde detrás de sus hermanos. —Es que… de lejos me animo —dice, colorado—, pero cuando
             la tengo cerca me da vergüenza.
             ''',
             gheco='''
             El naranja es el fantasma 3. Primero mira qué tan cerca está; si está a menos de 6 casillas, se aleja:
             ```c
             if (i == 3 && n > 0) {
                 bool cerca = SDL_abs(g->x - x) + SDL_abs(g->y - y) < 6;
                 elegida = hacia(g, opciones, n, x, y, cerca);   /* cerca: lejos = true */
             }
             ```
             El último parámetro de `hacia` dice si se aleja: le pasamos `cerca` directamente. El robot va a esperar con el
             farolito quieto.
             ''',
             desafio='Hacé que el fantasma naranja persiga de lejos y se aleje cuando está a menos de 6 casillas.',
             pasos=['Buscá `/* acá: el naranja (el 3) es tímido: de lejos persigue, pero de cerca se aleja */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y mirá cómo se acerca y se arrepiente. Después, **Comprobar**.'],
             eventos='tecla Enter\ncuadros 700', estado='buscar #ffaa3c',
             superarla='''
             El naranja se acerca, se acerca… y a seis casillas pega la vuelta, colorado. Después vuelve a intentarlo. Kira le
             sonríe: —No muerdo, eh.
             ''',
             imagen=['El fantasma naranja, redondo y tímido con sombrero de copa, se esconde colorado detrás de una columna del túnel.',
                     'En la pantalla de la máquina, el fantasmita naranja alejándose del farolito con una flecha curva.',
                     'Kira le sonríe con ternura; Arcadia le hace señas de que se acerque; Gheco le ofrece una flor.']),
        dict(titulo='De a uno',
             carta='Salida | tiempo += dt · en el for de los fantasmas: si tiempo < i * 3: continue',
             personajes='Kira, Gheco, Arcadia, los Cuatro Fantasmas',
             escena='''
             —Señorita —dice el rojo—, en el Tren Fantasma no se sale todos juntos, que es de mala educación. Primero yo, después
             mi hermana, después el Celeste… y el Naranja cuando se anime.
             ''',
             gheco='''
             Ya está `tiempo`, que cuenta desde que salieron de la casa (y vuelve a 0 cuando atrapan al farolito). Al principio
             del `for` de los fantasmas:
             ```c
             if (tiempo < i * 3) {     /* el fantasma i espera i * 3 segundos */
                 continue;             /* lo saltea y sigue con el próximo */
             }
             ```
             El rojo (0) sale enseguida, la rosa (1) a los 3 segundos, el celeste (2) a los 6 y el naranja (3) a los 9.
             `continue` no corta el `for` como `break`: solo saltea esta vuelta. El robot va a empezar y esperar dos
             segundos.
             ''',
             desafio='Hacé que los fantasmas salgan de la casa de a uno: el fantasma i espera i * 3 segundos.',
             pasos=['Buscá `/* acá: salen de la casa de a uno: el fantasma i espera i * 3 segundos */` (al principio del `for` de los fantasmas).',
                    'Debajo, escribí el `if` con `continue` de la sugerencia.',
                    'Tocá **Jugar** y mirá cómo salen en orden. Después, **Comprobar**.'],
             eventos='tecla Enter\ncuadros 120', estado='buscar #ffaa3c',
             superarla='''
             El rojo sale primero, con una reverencia. Tres segundos después, la rosa. Después el celeste. Y a los nueve
             segundos, el naranja asoma, colorado, y sale corriendo. —Ahora sí, todos con modales —dice el rojo.
             ''',
             imagen=['Los cuatro fantasmas saliendo de una casita en fila, uno detrás del otro, cada uno haciendo una reverencia.',
                     'En la pantalla de la máquina, el fantasmita rojo afuera y los otros tres esperando en la casa del medio.',
                     'Kira aplaude; Arcadia mira el reloj; Gheco les abre la puerta de la casita como un portero.']),
        dict(titulo='El aplauso',
             carta='Cartel centrado | cartel = estado == GANASTE ? "LOS FANTASMAS APLAUDEN" : "SE APAGO EL FAROL" · x = 320 - SDL_strlen(cartel) * 4',
             personajes='Kira, Gheco, Arcadia, los Cuatro Fantasmas',
             recompensa='xp 20, monedas 5', item='Boleto Dorado',
             escena='''
             —Si ilumina el tren entero —dice el rojo—, que la máquina lo anuncie en el medio, como corresponde: que los
             fantasmas aplauden. Y si no, con todo respeto, que diga que se apagó el farol.
             ''',
             gheco='''
             En lugar de los dos carteles de antes (corridos a ojo), uno solo, centrado:
             ```c
             if (estado == PERDISTE || estado == GANASTE) {
                 const char *cartel = (estado == GANASTE) ? "LOS FANTASMAS APLAUDEN" : "SE APAGO EL FAROL";
                 SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                 SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
                 SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
             }
             ```
             Cada letra mide 8 píxeles: un texto de `n` letras, centrado, empieza en `320 - n * 4` (como los carteles de todos
             los jefes). El robot va a empezar y dejar que lo atrapen tres veces.
             ''',
             desafio='Cambiá los carteles del final por uno centrado: LOS FANTASMAS APLAUDEN si ganaste, SE APAGO EL FAROL si no.',
             pasos=['Buscá `/* acá: el cartel del final, centrado: ganaste, los fantasmas aplauden */` y borrá las líneas de los dos carteles de abajo.',
                    'En su lugar, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y jugá hasta el final. Después, **Comprobar**.'],
             eventos='tecla Enter\ncuadros 1800', estado='buscar #ffdc00',
             superarla='''
             La última chispa se apaga en la pantalla y el tren entero se enciende, vagón por vagón. La máquina dice, en
             amarillo y en el medio, **LOS FANTASMAS APLAUDEN**. Y aplauden de verdad: los cuatro, con los guantes blancos,
             mientras el tren da una vuelta de honor por el túnel.

             El rojo se saca de la galera un boleto que brilla como el oro: el **Boleto Dorado**. —Para que vuelva cuando
             quiera, señorita. Sin hacer la fila.

             En la pantalla aparece **otro pedazo del mapa del Vidriero**: una montaña rusa altísima, con rieles que suben
             hasta las nubes y plataformas flotando en el aire. {mentor} se frota las manos: —La Montaña Rusa. Ahí se salta.
             ''',
             imagen=['Los cuatro fantasmas redondos (rojo, rosa, celeste y naranja) con sombrero de copa y guantes blancos, aplaudiendo emocionados junto al tren iluminado.',
                     'En la pantalla de la máquina, un pedazo de mapa antiguo con una montaña rusa altísima y plataformas en el aire.',
                     'Kira sostiene un boleto que brilla como el oro; Arcadia mira el mapa, entusiasmada; Gheco viaja en el techo del tren iluminado.']),
    ],
)
