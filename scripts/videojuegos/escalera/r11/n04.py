import motor
import n03

PLANTILLA = motor.crecer(motor.full(n03.PLANTILLA), [
    (r'''
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;''', r'''
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;'''),
    (r'''
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };''', r'''
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };'''),
    (r'''
    bool perdio = false;''', r'''
    bool perdio = false;
    //@ n2+
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    //@ end
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    //@ n4+
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    //@ end'''),
    (r'''
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }''', r'''
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {
                //@ n1: acá: si ya se enfrió, un espadazo: dura 0,15 segundos, se enfría en 0,35 y es nuevo para todos
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
                //@ end
            }'''),
    (r'''
        if (invulnerable > 0) {
            invulnerable -= dt;
        }''', r'''
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }'''),
    (r'''
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */''', r'''
        //@ n2+
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        //@ end
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */'''),
    (r'''
        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {''', r'''
        /* La caja del espadazo */
        //@ n2: acá: la caja del golpe, de 24 × 24, adelante de Kira: a 26 de su centro, para donde mira
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };
        //@ else
        SDL_FRect espada = { kira.x + kira.w / 2 - 12, kira.y + kira.h / 2 - 12, 24, 24 };
        //@ end

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {'''),
    (r'''
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {''', r'''
            //@ n3: acá: si el espadazo lo toca por primera vez, le saca una vida, lo empuja y, sin vida, se va
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            //@ end
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {'''),
    (r'''
        if (vidas <= 0) {''', r'''
        //@ n4: acá: cada 7 segundos, un Glitch nuevo en una esquina al azar, en el primer lugar libre
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        //@ end
        if (vidas <= 0) {'''),
    (r'''
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }''', r'''
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }'''),
    (r'''
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);''', r'''
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);'''),
])

NODO = dict(
    codigo='R11-N04', titulo='La espada de luz', criatura='glitch', padre='R11-N03',
    lugar='El Castillo del Vidriero',
    temas='juegos.colisiones', usa='juegos.ia, col.registros, prog.matematica-azar',
    plantilla=PLANTILLA,
    cronica=r'''
    {mentor} abre una vitrina de la entrada. Adentro hay una espada corta de vidrio, apagada, con una etiqueta escrita a
    mano: «para corregir». —El Vidriero no peleaba —dice—: corregía. Un toque de luz, adelante tuyo, y el error se
    achica. Dos toques, y se va.

    Kira la levanta y la agita. No pasa nada, y los Glitches siguen llegando, uno más cada tanto, por las rendijas.
    ''',
    objetivos=r'''
    Dar un **espadazo** con Espacio que dura un instante y se **enfría** antes del siguiente, poner su caja **adelante de
    Kira**, para donde mira, que cada espadazo toque a cada Glitch **una sola vez** (dos toques y se va) y que aparezcan
    Glitches **nuevos** cada 7 segundos.
    ''',
    antes=r'''
    El nodo anterior. De R08: el cañoncito que mira para donde camina Latita (N05). De R06: el lugar libre en un arreglo
    (las balas).
    ''',
    explicacion=r'''
    #### Un espadazo: dos relojes
    Un espadazo no dura para siempre: `golpe` dice cuánto le queda (0,15 segundos) y `enfriar`, cuánto falta para poder
    dar otro (0,35). Los dos bajan con el `dt`. Si se pudiera dar uno por cuadro, alcanzaría con dejar apretado el
    Espacio.

    #### Adelante, para donde mira
    `miraX` y `miraY` guardan la última dirección en que caminó Kira (ya normalizada en N01). La caja del espadazo va a
    26 píxeles de su centro **en esa dirección**: `centro + mira * 26`, y se le resta la mitad de su tamaño (12) para que
    quede centrada ahí. Así, si mira a la izquierda, golpea a la izquierda; en diagonal, en diagonal.

    #### Una vez por espadazo
    Mientras dura el espadazo (9 cuadros), la caja está ahí: si le restara vida en cada cuadro, un solo golpe lo
    borraría. Por eso cada Glitch tiene `golpeado`: el primer cuadro que lo toca le saca una vida y lo marca; los
    siguientes, no. Cada espadazo **nuevo** los desmarca a todos. Además, el golpe lo empuja 40 píxeles para donde mira
    Kira, para darle tiempo.

    #### Glitches nuevos
    Cada 7 segundos (`aparecer`), uno nuevo en una esquina al azar (`SDL_rand(4)`), con una velocidad un poco al azar. Se
    busca el **primer lugar libre** del arreglo (uno que no esté vivo) y se lo pone ahí, como las balas de la Pista de
    los Biplanos. Si no hay lugar, no aparece.
    ''',
    para_que=r'''
    Un ataque con su caja, su duración y su tiempo de espera es la base de cualquier juego de acción. Y que aparezcan más
    enemigos con el tiempo hace que el juego se ponga más difícil solo.
    ''',
    errores=r'''
    **Glitch: un golpe que dura muchos cuadros y pega en todos.** Sin `golpeado`, un espadazo saca todas las vidas de
    una vez.

    **La caja del golpe en el medio de Kira.** Pega para todos lados a la vez. Va adelante, para donde mira.

    **Un espadazo por cuadro.** Sin `enfriar`, dejar apretado el Espacio es invencible.

    **Escribir en un lugar ocupado.** Si el Glitch nuevo va en cualquier lugar, puede pisar a uno vivo. Se busca uno libre.
    ''',
    misiones=[
        dict(titulo='El espadazo',
             carta='Espadazo | si enfriar <= 0: golpe = 0.15f, enfriar = 0.35f, y todos los Glitches con golpeado = false',
             criatura='glitch',
             escena=r'''
             Kira aprieta Espacio con la espada en la mano y no sale nada. —Un toque de luz —dice {mentor}—, cortito. Y
             después, un respiro antes del siguiente.
             ''',
             gheco=r'''
             Cuando se aprieta Espacio, si ya se enfrió el anterior:
             ```c
             if (enfriar <= 0) {
                 golpe = 0.15f;
                 enfriar = 0.35f;
                 for (int i = 0; i < BICHOS; i++) {
                     bichos[i].golpeado = false;
                 }
             }
             ```
             `golpe` y `enfriar` ya bajan con el `dt`, y mientras `golpe > 0` se dibuja la luz. El `for` hace que el
             espadazo sea nuevo para todos los Glitches. El robot va a apretar Espacio y mirar la luz.
             ''',
             desafio='Con Espacio, si ya se enfrió el anterior, dá un espadazo de 0,15 segundos que se enfría en 0,35.',
             pasos=['Buscá `/* acá: si ya se enfrió, un espadazo: dura 0,15 segundos, se enfría en 0,35 y es nuevo para todos */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y apretá Espacio: tiene que aparecer una luz clarita. Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla Espacio\ncuadros 3', estado='buscar #fff0b4',
             superarla=r'''
             Una luz clarita, cortita, sale de la espada de vidrio. Kira la agita de nuevo, enseguida, y no pasa nada: hay
             que esperar un poquito. —Como respirar —dice {mentor}.
             ''',
             imagen=['Una espada corta de vidrio transparente que se enciende con una luz clarita, en la mano de Kira.',
                     'Una vitrina abierta de vidrio con una etiqueta escrita a mano, sin letras legibles.',
                     'Gheco mira la luz de la espada con los ojos muy abiertos.']),
        dict(titulo='Adelante, para donde mira',
             carta='Caja del golpe | { centro x + miraX * 26 - 12, centro y + miraY * 26 - 12, 24, 24 }',
             escena=r'''
             La luz sale del medio de Kira, como una burbuja. —Adelante —dice {mentor}—, para donde mirás. Si no, le pegás
             a tu propia sombra.
             ''',
             gheco=r'''
             En lugar de la caja en el medio:
             ```c
             SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };
             ```
             El centro de Kira, más 26 para donde mira, menos 12 (la mitad de 24) para que la caja quede centrada ahí.
             `miraX` y `miraY` ya guardan la última dirección en que caminó. El robot va a caminar a la izquierda y dar un
             espadazo.
             ''',
             desafio='Poné la caja del golpe adelante de Kira, a 26 píxeles de su centro, para donde mira.',
             pasos=['Buscá `/* acá: la caja del golpe, de 24 × 24, adelante de Kira: a 26 de su centro, para donde mira */`.',
                    'Reemplazá el renglón de abajo por el de la sugerencia.',
                    'Tocá **Jugar**, caminá para un lado y apretá Espacio: la luz sale para ese lado. Después, **Comprobar**.'],
             eventos='cuadros 10\napretar A\ncuadros 10\nsoltar A\ntecla Espacio\ncuadros 3', estado='buscar #fff0b4',
             superarla=r'''
             La luz sale adelante, para donde mira Kira: a la izquierda, a la derecha, en diagonal. Kira practica unos
             espadazos al aire, como en las Forjas. Gheco aplaude cada uno.
             ''',
             imagen=['Kira da un espadazo de luz hacia un costado, en posición de esgrima.',
                     'Un arco de luz clarita adelante de la espada de vidrio.',
                     'Gheco aplaude sentado arriba de una columna de vidrio.']),
        dict(titulo='Corregir',
             carta='Golpear | si golpe > 0, !golpeado y toca(espada, caja): golpeado = true, vida--, empujarlo 40 · vida <= 0: vivo = false',
             escena=r'''
             El Glitch llega, Kira le da un espadazo de lleno y el Glitch ni se entera. —Un toque, y se achica —dice
             {mentor}—. Dos, y se va. Pero un toque por espadazo.
             ''',
             gheco=r'''
             Adentro del `for` de los Glitches, antes de lo de tocar a Kira:
             ```c
             if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                 b->golpeado = true;
                 b->vida--;
                 b->caja.x += miraX * 40;
                 b->caja.y += miraY * 40;
                 if (b->vida <= 0) {
                     b->vivo = false;
                 }
             }
             ```
             Con `golpeado`, cada espadazo lo toca una vez sola. El empujón lo aleja para donde mira Kira. El robot va a
             esperar al Glitch de arriba a la derecha y darle dos espadazos.
             ''',
             desafio='Si el espadazo toca a un Glitch por primera vez, sacale una vida y empujalo; sin vida, que se vaya.',
             pasos=['Buscá `/* acá: si el espadazo lo toca por primera vez, le saca una vida, lo empuja y, sin vida, se va */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, esperá al Glitch y dale dos espadazos. Después, **Comprobar**.'],
             eventos='cuadros 165\ntecla Espacio\ncuadros 30\ntecla Espacio\ncuadros 30\ntecla Espacio\ncuadros 30',
             estado='textos',
             superarla=r'''
             Primer espadazo: el Glitch sale despedido, más chiquito. Segundo: se deshace en chispitas rojas, que se apagan
             en el piso de vidrio. «GLITCHES 2». —Corregido —dice Kira, y sopla la espada.
             ''',
             imagen=['Un bicho rojo pixelado que se deshace en chispitas rojas al tocarlo una luz clarita.',
                     'Kira sopla la punta de su espada de vidrio, como en las películas.',
                     'Arcadia aplaude; Gheco junta una chispita apagada del piso.']),
        dict(titulo='Cada vez más',
             carta='Aparecer | cada 7 s: una esquina con SDL_rand(4) · el primer lugar con !vivo: ponerBicho(i, …, 100 + SDL_rand(60))',
             escena=r'''
             Por las rendijas del vidrio siguen entrando manchitas rojas. —Treinta años de errores —dice {mentor}—. No se
             terminan de una vez: aparecen de a uno, cada tanto.
             ''',
             gheco=r'''
             Cada 7 segundos, un Glitch nuevo en una esquina al azar, en el primer lugar libre:
             ```c
             aparecer -= dt;
             if (aparecer <= 0) {
                 aparecer = 7;
                 const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
                 SDL_FPoint donde = esquinas[SDL_rand(4)];
                 for (int i = 0; i < BICHOS; i++) {
                     if (!bichos[i].vivo) {
                         ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                         break;
                     }
                 }
             }
             ```
             `break` corta el `for` apenas encontró un lugar: si no, llenaría todos. Abajo se cuenta cuántos hay. El robot
             va a escaparse a la izquierda siete segundos.
             ''',
             desafio='Cada 7 segundos, poné un Glitch nuevo en una esquina al azar, en el primer lugar libre del arreglo.',
             pasos=['Buscá `/* acá: cada 7 segundos, un Glitch nuevo en una esquina al azar, en el primer lugar libre */`.',
                    'Debajo, escribí lo de la sugerencia.',
                    'Tocá **Jugar** y esperá: abajo, «GLITCHES» tiene que subir. Después, **Comprobar**.'],
             eventos='cuadros 10\napretar A\ncuadros 430\nsoltar A', estado='textos',
             superarla=r'''
             «GLITCHES 4», y subiendo. Kira se acomoda la espada en la mano. —Que vengan —dice—. Tengo diez gemas para
             juntar.
             ''',
             imagen=['Manchitas rojas que entran por las rendijas de una pared de vidrio de colores.',
                     'Kira en guardia con su espada de luz, decidida, en un pasillo de vidrio.',
                     'Gheco, valiente, en guardia con un palito al lado de Kira.']),
    ],
)
