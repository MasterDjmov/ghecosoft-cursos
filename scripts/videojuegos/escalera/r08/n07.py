import motor
import n06

# El robot cruza el nivel: duerme a dos Resortines, salta el escalón y el pozo, sube a la plataforma de los pinches y
# salta a la arena.
ARENA = 'tecla Enter\ncuadros 60\ntecla X\ncuadros 40\napretar Derecha\ncuadros 90\napretar Espacio\ncuadros 30\nsoltar Espacio\ncuadros 20\napretar Espacio\ncuadros 30\nsoltar Espacio\ncuadros 18\nsoltar Derecha\ntecla X\ncuadros 40\napretar Izquierda\ncuadros 13\nsoltar Izquierda\napretar Derecha\napretar Espacio\ncuadros 45\nsoltar Espacio\ncuadros 12\napretar Espacio\ncuadros 45\nsoltar Espacio\ncuadros 10\nsoltar Derecha'

PLANTILLA = motor.crecer(motor.full(n06.PLANTILLA), [
    ('''
/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */''', '''
/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · espacio: aire */'''),
    ('''
    "#   f   E  #  f      ^^^ E        f  M #",''', '''
    "#   f   E  #  f      ^^^ E        f    #",'''),
    ('''
    enum Estado estado = MENU;''', '''
    enum Estado estado = MENU;
    SDL_FRect maestro = { 34 * TILE, 12 * TILE - 32, 64, 64 };   /* el Robot Maestro: grande, al final del nivel */
    float mvx = 0;              /* su velocidad de costado y hacia abajo */
    float mvy = 0;
    float mreloj = 0;           /* cuenta hasta el próximo salto */
    int mvida = 20;
    bool despierto = false;
    struct Bala tuerca = { 0 }; /* la tuerca de goma que tira: una sola */'''),
    ('''
                fichas = 0;
                puntos = 0;
                estado = JUGANDO;''', '''
                fichas = 0;
                puntos = 0;
                maestro = (SDL_FRect){ 34 * TILE, 12 * TILE - 32, 64, 64 };
                mvx = 0;
                mvy = 0;
                mreloj = 0;
                mvida = 20;
                despierto = false;
                tuerca.viva = false;
                estado = JUGANDO;'''),
    ('''
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (toca(latita, 'M') && estado == JUGANDO) {
            estado = GANASTE;
        }''', '''
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        //@ n1: acá: cuando Latita entra a la arena, el Maestro se despierta y la puerta se cierra
        if (latita.x > 29 * TILE) {
            despierto = true;
        }
        if (despierto && latita.x < 28 * TILE) {
            latita.x = 28 * TILE;
        }
        //@ end'''),
    ('''
                    puntos += 100;
                }
            }
        }''', '''
                    puntos += 100;
                }
            }
            //@ n4: acá: si la bala toca al Maestro, le baja la vida; sin vida, ganaste
            if (balas[b].viva && despierto && mvida > 0 && SDL_HasRectIntersectionFloat(&caja, &maestro)) {
                balas[b].viva = false;
                mvida--;
                if (mvida <= 0) {
                    estado = GANASTE;
                }
            }
            //@ end
        }

        if (despierto && mvida > 0) {
            mvy += GRAVEDAD * dt;                       /* el Maestro también tiene gravedad */
            maestro.x += mvx * dt;
            maestro.y += mvy * dt;
            maestro.x = SDL_clamp(maestro.x, 28 * TILE, 38 * TILE - maestro.w);   /* no sale de la arena */
            if (toca(maestro, '#')) {                   /* aterrizó */
                int fila = (int)((maestro.y + maestro.h) / TILE);
                maestro.y = fila * TILE - maestro.h;
                //@ n3: acá: si recién aterriza de un salto, tira una tuerca de goma rodando hacia Latita
                if (mvx != 0 && !tuerca.viva) {
                    tuerca.x = maestro.x + maestro.w / 2 - 8;
                    tuerca.y = maestro.y + maestro.h - 16;
                    tuerca.vx = (latita.x < maestro.x) ? -220 : 220;
                    tuerca.viva = true;
                }
                //@ end
                mvy = 0;
                mvx = 0;
            }
            //@ n2: acá: cada 2 segundos salta hacia donde está Latita
            mreloj += dt;
            if (mreloj >= 2) {
                mreloj = 0;
                mvy = -650;
                mvx = (latita.x < maestro.x) ? -160 : 160;
            }
            //@ end
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&maestro, &latita)) {   /* si la choca */
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }
        if (tuerca.viva) {                              /* la tuerca rueda; si toca a Latita, la lastima */
            tuerca.x += tuerca.vx * dt;
            SDL_FRect rueda = { tuerca.x, tuerca.y, 16, 16 };
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&rueda, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
                tuerca.viva = false;
            }
            if (tuerca.x < 28 * TILE || tuerca.x > 39 * TILE) {
                tuerca.viva = false;
            }
        }'''),
    ('''
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }''', ''),
    ('''
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */''', '''
        for (int f = 0; f < FILAS; f++) {                   /* los pinches */'''),
    ('''
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */''', '''
        if (despierto) {                                    /* la puerta de la arena, cerrada */
            SDL_SetRenderDrawColor(lapiz, 120, 60, 40, 255);
            SDL_FRect puerta = { 27 * TILE + 8 - camara, 9 * TILE, 16, 4 * TILE };
            SDL_RenderFillRect(lapiz, &puerta);
        }
        if (despierto && mvida > 0) {                       /* el Robot Maestro: el cuerpo y los ojos */
            SDL_SetRenderDrawColor(lapiz, 150, 150, 170, 255);
            SDL_FRect cuerpo = { maestro.x - camara, maestro.y, maestro.w, maestro.h };
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_SetRenderDrawColor(lapiz, 255, 200, 0, 255);
            SDL_FRect ojo1 = { maestro.x + 14 - camara, maestro.y + 16, 10, 10 };
            SDL_FRect ojo2 = { maestro.x + 40 - camara, maestro.y + 16, 10, 10 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);   /* su barra de vida */
            SDL_FRect fondo = { 220, 44, 200, 10 };
            SDL_RenderFillRect(lapiz, &fondo);
            SDL_SetRenderDrawColor(lapiz, 255, 120, 60, 255);
            SDL_FRect vida = { 220, 44, mvida * 10, 10 };
            SDL_RenderFillRect(lapiz, &vida);
        }
        if (tuerca.viva) {
            SDL_SetRenderDrawColor(lapiz, 200, 120, 255, 255);
            SDL_FRect rueda = { tuerca.x - camara, tuerca.y, 16, 16 };
            SDL_RenderFillRect(lapiz, &rueda);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */'''),
    ('''
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 276, 230, "SIN ENERGIA");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 248, 230, "LLEGASTE A LA CIMA");
        }''', '''
        if (estado == PERDISTE || estado == GANASTE) {      /* el cartel del final, centrado */
            const char *cartel = (estado == GANASTE) ? "EL MAESTRO TE APLAUDE" : "SIN ENERGIA";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
        }'''),
])

NODO = dict(
    codigo='R08-N07', titulo='Jefe: El Robot Maestro', tipo='jefe', criatura='glitch', padre='R08-N06',
    lugar='La Montaña Rusa',
    insignia='Sello de la Montaña Rusa',
    insignia_descripcion='Subiste a la cima de la Montaña Rusa: un juego de plataformas entero, con la gravedad y el salto, el nivel de letras, los choques de a un eje, la cámara, el fondo lejano, las fichas, los Resortines que patrullan, el cañoncito, los pinches, el menú, los dos finales, la revancha y el Robot Maestro.',
    temas='juegos.ia', usa='juegos.fisica, juegos.colisiones, juegos.estados, juegos.camara',
    plantilla=PLANTILLA,
    cronica='''
    Cuando Latita toca la bandera, la montaña rusa entera tiembla. La bandera se dobla, el piso del final se abre como un
    escenario y sube, con un ruido de engranajes, un robot enorme, gris y prolijo, con los ojos dorados y un bigote de
    tornillos. Se acomoda el moño. —Buenas tardes, señorita —le dice a Kira, con voz de profesor—. Soy **el Robot
    Maestro**. Yo le enseñé a Latita a saltar. Si quiere la cima, tendrá que mostrarme que aprendió: yo salto, yo ruedo
    tuercas de goma, y usted esquiva y apunta. Es el último examen de la Montaña Rusa.
    ''',
    objetivos='''
    Terminar el juego de plataformas contra el Robot Maestro: una **arena** que se cierra al entrar, un jefe que **salta**
    hacia Latita con la misma gravedad que ella, que **tira tuercas** de goma al aterrizar y que pierde **vida** con cada
    burbuja, hasta el cartel final.
    ''',
    antes='''
    Toda la rama R08. De R06: el jefe con su barra de vida (N06). De R07: el cartel final centrado (N06).
    ''',
    explicacion='''
    #### La arena
    El final del nivel ya no tiene bandera: ahí espera el Maestro. Cuando Latita pasa la columna 29, se despierta, y una
    puerta se cierra detrás: Latita no puede volver para atrás de la columna 28. Es la manera de los juegos de
    plataformas de decir «ahora, el jefe».

    #### El jefe tiene la misma física
    El Maestro es otra caja con su `mvx` y su `mvy`, la misma gravedad y el mismo aterrizaje que Latita (se lo acomoda
    arriba de la fila que pisó). Saltar, para él, también es tirarse para arriba: `mvy = -650`, y de costado hacia donde
    está Latita. Un reloj, `mreloj`, cuenta los 2 segundos entre salto y salto. `SDL_clamp` lo deja adentro de la arena.

    #### La tuerca de goma
    Cuando aterriza **de un salto** (se sabe porque todavía tiene velocidad de costado, `mvx != 0`), tira una tuerca que
    rueda por el piso hacia Latita. Es una sola `struct Bala`: si todavía está rodando, no tira otra. Hay que saltarla.

    #### La vida del Maestro
    Cada burbuja que lo toca le baja un punto de vida, y la barra de arriba se achica (mide `mvida * 10` píxeles). Con 0,
    ganaste. Y el cartel del final, centrado como siempre: `320 - letras * 4`.
    ''',
    para_que='''
    Un jefe que usa la misma física que el jugador es la base de muchísimos jefes de los juegos de plataformas: saltan,
    caen y chocan con las mismas reglas, y por eso se pueden esquivar. Y el juego de plataformas completo es tu séptimo
    juego entero: lo vas a poder bajar y jugar en tu compu.
    ''',
    errores='''
    **Tirar una tuerca en cada cuadro.** Si se tira cada vez que toca el piso (y no solo al aterrizar de un salto), sale
    una tuerca detrás de otra sin parar.

    **El jefe sin gravedad.** Salta y se va volando para siempre.

    **Olvidarse de la puerta.** Latita vuelve para atrás y el Maestro se queda saltando solo en la arena.

    **Glitch: dibujar al Maestro sin restar la cámara.** Queda en otro lugar que su caja: las burbujas pasan de largo y
    los choques no coinciden con lo que se ve.
    ''',
    misiones=[
        dict(titulo='La arena',
             carta='Arena | si latita.x > 29 * TILE: despierto = true · si despierto y latita.x < 28 * TILE: latita.x = 28 * TILE',
             personajes='Kira, Gheco, Arcadia, el Robot Maestro',
             escena='''
             El Robot Maestro espera al final de la montaña, con las manos atrás, pero no se mueve. —Un examen empieza
             cuando el alumno entra al aula —dice—. Y una vez adentro, la puerta se cierra.
             ''',
             gheco='''
             Si Latita pasa la columna 29, el Maestro se despierta. Y si ya está despierto, no la deja volver para atrás de
             la columna 28:
             ```c
             if (latita.x > 29 * TILE) {
                 despierto = true;
             }
             if (despierto && latita.x < 28 * TILE) {
                 latita.x = 28 * TILE;       /* la puerta cerrada */
             }
             ```
             El Maestro, su barra y la puerta ya se dibujan cuando `despierto` es `true`. El robot va a cruzar todo el nivel.
             ''',
             desafio='Hacé que el Maestro se despierte cuando Latita entra a la arena y que la puerta no la deje volver.',
             pasos=['Buscá `/* acá: cuando Latita entra a la arena, el Maestro se despierta y la puerta se cierra */`.',
                    'Debajo, escribí los dos `if` de la sugerencia.',
                    'Tocá **Jugar** y llegá hasta el final del nivel. Después, **Comprobar**.'],
             eventos=ARENA + '\ncuadros 5', estado='buscar #9696aa',
             superarla='''
             Latita entra a la arena y detrás se cierra una puerta de madera, ¡clac! El Robot Maestro abre los ojos dorados,
             hace una reverencia y arriba aparece su barra de vida, larga y naranja.
             ''',
             imagen=['Un robot enorme, gris y prolijo, con ojos dorados, bigote de tornillos y un moño, hace una reverencia al pie de una montaña rusa de madera.',
                     'En la pantalla de la máquina, el robotito de lata frente a un robot gris grande, con una puerta cerrada detrás.',
                     'Kira traga saliva; Arcadia le apoya una mano en el hombro; Gheco se acomoda un moñito de juguete.']),
        dict(titulo='El salto del Maestro',
             carta='Salto del jefe | mreloj += dt · si mreloj >= 2: mreloj = 0, mvy = -650, mvx = Latita a la izquierda ? -160 : 160',
             personajes='Kira, Gheco, Arcadia, el Robot Maestro',
             escena='''
             —Lección número uno —dice el Maestro, y no se mueve—. Ah, perdón: primero tengo que acordarme de saltar.
             ''',
             gheco='''
             El Maestro ya tiene gravedad y aterriza como Latita. Falta que salte: cada 2 segundos, se tira para arriba y
             hacia donde está Latita:
             ```c
             mreloj += dt;
             if (mreloj >= 2) {
                 mreloj = 0;
                 mvy = -650;                                   /* para arriba */
                 mvx = (latita.x < maestro.x) ? -160 : 160;    /* hacia Latita */
             }
             ```
             Si te cae encima, te saca energía: hay que correrse. El robot va a entrar a la arena y esperar.
             ''',
             desafio='Hacé que el Maestro salte cada 2 segundos hacia donde está Latita.',
             pasos=['Buscá `/* acá: cada 2 segundos salta hacia donde está Latita */`.',
                    'Debajo, escribí el reloj y el `if` de la sugerencia.',
                    'Tocá **Jugar**, entrá a la arena y esquivá los saltos. Después, **Comprobar**.'],
             eventos=ARENA + '\ncuadros 150', estado='buscar #9696aa',
             superarla='''
             El Maestro dobla las rodillas, ¡boing!, y sale volando hacia Latita. Cae con un «tum» que hace temblar la
             pantalla. Kira se corre justo a tiempo. —Muy bien —dice el Maestro—. Primera lección aprobada.
             ''',
             imagen=['El robot gris enorme saltando por el aire con las rodillas dobladas, con el moño volando.',
                     'En la pantalla de la máquina, el robot grande en el aire y el robotito de lata corriéndose.',
                     'Kira se agacha con los brazos en la cabeza; Arcadia se ríe; Gheco se agarra fuerte del hombro de Kira.']),
        dict(titulo='La tuerca de goma',
             carta='Al aterrizar | si mvx != 0 y !tuerca.viva: tuerca al pie del Maestro, vx hacia Latita (±220), viva = true',
             personajes='Kira, Gheco, Arcadia, el Robot Maestro',
             escena='''
             —Lección número dos —dice el Maestro, y saca de un bolsillo una tuerca violeta de goma—: lo que rueda por el
             piso se salta.
             ''',
             gheco='''
             Cuando aterriza **de un salto** (todavía tiene `mvx`, la velocidad de costado), tira la tuerca, si no hay otra
             rodando:
             ```c
             if (mvx != 0 && !tuerca.viva) {
                 tuerca.x = maestro.x + maestro.w / 2 - 8;        /* a sus pies */
                 tuerca.y = maestro.y + maestro.h - 16;
                 tuerca.vx = (latita.x < maestro.x) ? -220 : 220; /* hacia Latita */
                 tuerca.viva = true;
             }
             ```
             Va adentro del `if` del aterrizaje, **antes** de `mvx = 0` (después ya no se sabe si venía de un salto). La
             tuerca ya rueda y lastima. El robot va a entrar a la arena y esperar el primer salto.
             ''',
             desafio='Hacé que el Maestro, al aterrizar de un salto, tire una tuerca de goma que rueda hacia Latita.',
             pasos=['Buscá `/* acá: si recién aterriza de un salto, tira una tuerca de goma rodando hacia Latita */` (adentro del aterrizaje del Maestro).',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, entrá a la arena y saltá las tuercas. Después, **Comprobar**.'],
             eventos=ARENA + '\ncuadros 175', estado='buscar #c878ff',
             superarla='''
             El Maestro aterriza, ¡tum!, y una tuerca violeta sale rodando por el piso, boing, boing. Kira la salta en el
             último momento. —Segunda lección aprobada —dice el Maestro, y se acomoda el bigote.
             ''',
             imagen=['Una tuerca violeta de goma rodando por un piso de madera, con rayitas de movimiento, hacia la cámara.',
                     'En la pantalla de la máquina, el robotito de lata saltando por arriba de una tuerca violeta.',
                     'Kira salta de verdad al mismo tiempo; Arcadia aplaude; Gheco esquiva una tuerca de juguete.']),
        dict(titulo='El examen final',
             carta='Vida del jefe | si la bala viva toca al Maestro despierto: bala apagada, mvida-- · si mvida <= 0: GANASTE',
             personajes='Kira, Gheco, Arcadia, el Robot Maestro',
             recompensa='xp 20, monedas 5', item='Resorte Dorado',
             escena='''
             Las burbujas de Latita pasan a través del Maestro como si fuera de aire. —Lección número tres —dice él—: un
             buen examen se puede aprobar. Si sus burbujas me tocan veinte veces, la cima es suya.
             ''',
             gheco='''
             En el `for` de las balas, como con los Resortines: si una bala viva toca al Maestro despierto, se apaga y le
             baja la vida. Sin vida, ganaste:
             ```c
             if (balas[b].viva && despierto && mvida > 0 && SDL_HasRectIntersectionFloat(&caja, &maestro)) {
                 balas[b].viva = false;
                 mvida--;
                 if (mvida <= 0) {
                     estado = GANASTE;
                 }
             }
             ```
             La barra ya se achica sola (mide `mvida * 10`) y el cartel del final ya está centrado. El robot va a entrar a
             la arena y disparar muchas veces.
             ''',
             desafio='Hacé que cada burbuja que toca al Maestro le baje la vida y que, sin vida, ganes.',
             pasos=['Buscá `/* acá: si la bala toca al Maestro, le baja la vida; sin vida, ganaste */` (en el `for` de las balas).',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y aprobá el examen. Después, **Comprobar**.'],
             eventos=ARENA + '\ntecla X\ncuadros 6' * 30, estado='textos',
             superarla='''
             La última burbuja toca al Maestro, que se queda quieto, se saca el sombrero que no tenía y aplaude despacio,
             con sus manos de metal: **EL MAESTRO TE APLAUDE**, dice la máquina, en el medio y en amarillo. Latita salta de
             alegría y el Maestro le revuelve la antena.

             —Examen aprobado —dice—. Tenga, señorita: un **Resorte Dorado**. Con esto, Latita saltaba hasta las nubes
             cuando era chiquita.

             En la pantalla aparece **otro pedazo del mapa del Vidriero**: el centro de Ciudad Arcadia, un castillo de
             vidrio de colores, altísimo, con una puerta redonda que brilla como un portal. {mentor} se queda callada un
             rato largo. —El Castillo del Vidriero —dice al fin—. Es el último.
             ''',
             imagen=['El robot gris enorme aplaudiendo emocionado con sus manos de metal, al lado del robotito de lata que salta de alegría, en la cima de una montaña rusa.',
                     'En la pantalla de la máquina, un pedazo de mapa antiguo con un castillo altísimo de vidrio de colores y una puerta redonda que brilla.',
                     'Kira sostiene un resorte dorado que brilla; Arcadia mira el mapa en silencio, emocionada; Gheco rebota sobre el resorte.']),
    ],
)
