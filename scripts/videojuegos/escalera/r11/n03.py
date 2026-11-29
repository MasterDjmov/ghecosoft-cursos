import motor
import n02

PLANTILLA = motor.crecer(motor.full(n02.PLANTILLA), [
    (r'''
static float camX = 0;''', r'''
#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };
}

static float camX = 0;'''),
    (r'''
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;''', r'''
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);'''),
    (r'''
        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */''', r'''
        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */'''),
    (r'''
        /* La cámara sigue a Kira: la deja en el medio de la pantalla */''', r'''
        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            //@ n1: acá: si la ve (está más cerca que su visión), ir hacia ella a su velocidad
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            //@ else
            (void)distancia;
            //@ end
            //@ n2: acá: si toca a Kira y no es invulnerable, le saca una vida y le da un segundo de invulnerable
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
            //@ end
        }
        //@ n4: acá: sin vidas, se perdió
        if (vidas <= 0) {
            perdio = true;
        }
        //@ end

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */'''),
    (r'''
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);''', r'''
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        //@ n3: acá: mientras es invulnerable, Kira parpadea: un rato se ve y un rato no
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        //@ else
        bool seVe = true;
        //@ end
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }'''),
    (r'''
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);''', r'''
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }'''),
])

NODO = dict(
    codigo='R11-N03', titulo='Los Glitches del castillo', criatura='glitch', padre='R11-N02',
    lugar='El Castillo del Vidriero',
    temas='juegos.ia', usa='col.registros, col.arrays, mem.punteros, juegos.colisiones',
    plantilla=PLANTILLA,
    cronica=r'''
    Mientras Kira junta gemas, por los vidrios del castillo empiezan a pasar manchitas rojas: **Glitches**, decenas, que
    se meten por las rendijas. —Son los errores que quedaron en el castillo cuando él se fue —dice {mentor}—. Treinta
    años sin nadie que los corrija. Si te ven, te persiguen. Y como son errores, atraviesan las paredes.
    ''',
    objetivos=r'''
    Hacer que los Glitches **persigan** a Kira cuando la ven, que al tocarla le **saquen una vida** (con un segundo de
    **invulnerable** después de cada golpe, en el que Kira **parpadea**) y que al quedarse sin vidas se **pierda**.
    ''',
    antes=r'''
    El nodo anterior. De R07: los fantasmas que persiguen (N04). De R08: la energía y el golpe (N06). De R03: el arreglo
    de estructuras.
    ''',
    explicacion=r'''
    #### Los Glitches, en un arreglo de estructuras
    Cada Glitch es un `Bicho`: su caja, su velocidad, hasta dónde ve (`vision`), si la está viendo y si está vivo. Hay
    lugar para doce (`bichos[BICHOS]`); al principio, tres. Para cambiar uno adentro del `for` se usa un **puntero**:
    `Bicho *b = &bichos[i];` y después `b->caja`, como en el buzón de la red.

    #### Ver y perseguir
    La flecha de él hacia Kira es `(hx, hy)`, y su largo es la **distancia** (Pitágoras, como al normalizar en N01). Si
    la distancia es menor que su visión, la vio: va hacia ella con la flecha **normalizada** (dividida por la distancia)
    por su velocidad. Así cada uno va a su ritmo, en línea recta, y atraviesa las paredes (son errores).

    #### El golpe y el segundo invulnerable
    Si un Glitch toca a Kira, le saca una vida. Pero si siguiera tocándola, le sacaría una por cuadro: sesenta por
    segundo. Por eso, después de cada golpe, Kira queda **invulnerable** un segundo (`invulnerable = 1`, y se le resta
    `dt` en cada vuelta): mientras dure, no le pueden pegar.

    #### El parpadeo
    Para que se note, mientras es invulnerable Kira parpadea: `SDL_fmodf(invulnerable, 0.16f)` es el resto de dividir
    por 0,16 (va de 0 a 0,16 una y otra vez). Si es menor que 0,08, no se dibuja: la mitad del tiempo se ve y la mitad
    no, unas seis veces por segundo.

    #### Perder
    Sin vidas, `perdio` es `true`: el `dt` pasa a ser 0 y todo queda quieto, con el cartel. En el nodo 5 vuelve a
    empezar con la R.
    ''',
    para_que=r'''
    Enemigos que te ven y te persiguen, un ratito invulnerable después de un golpe y el parpadeo que lo avisa: es lo más
    común de los juegos de acción, de Zelda en adelante.
    ''',
    errores=r'''
    **Glitch: sesenta golpes por segundo.** Sin el segundo invulnerable, un Glitch que toca a Kira le saca todas las vidas
    en un instante.

    **Perseguir sin normalizar.** Si se suma la flecha entera, el Glitch salta hasta Kira de golpe (o va más rápido
    cuanto más lejos está).

    **Dividir por una distancia 0.** Si está justo encima de ella, la distancia es 0: por eso se mueve solo si es mayor
    que 1.

    **Copiar la estructura en lugar de apuntarla.** `Bicho b = bichos[i];` es una copia: lo que se le cambia no le pasa
    al Glitch de verdad. Con `Bicho *b = &bichos[i];`, sí.
    ''',
    misiones=[
        dict(titulo='Si te ve, te persigue',
             carta='Perseguir | distancia = SDL_sqrtf(hx*hx + hy*hy) · si distancia < vision: caja += (hx, hy) / distancia * velocidad * dt',
             criatura='glitch',
             escena=r'''
             Un Glitch rojo está quieto en el pasillo, cerca de Kira. —Todavía no sabe mirar —dice {mentor}—. Cuando
             aprenda, si estás cerca, va a venir derecho hacia vos.
             ''',
             gheco=r'''
             La flecha `(hx, hy)` y la `distancia` ya están. En lugar de `(void)distancia;`:
             ```c
             b->persigue = distancia < b->vision;
             if (b->persigue && distancia > 1) {
                 b->caja.x += hx / distancia * b->velocidad * dt;
                 b->caja.y += hy / distancia * b->velocidad * dt;
             }
             ```
             `hx / distancia` es la flecha normalizada (mide 1), como en N01. `b` es un puntero al Glitch, por eso `->`. El
             robot no va a moverse: va a esperar dos segundos.
             ''',
             desafio='Si un Glitch ve a Kira, que vaya hacia ella en línea recta, a su velocidad.',
             pasos=['Buscá `/* acá: si la ve (está más cerca que su visión), ir hacia ella a su velocidad */`.',
                    'Borrá el `(void)distancia;` y escribí lo de la sugerencia.',
                    'Tocá **Jugar** y quedate quieta: el Glitch de arriba a la derecha se acerca. Después, **Comprobar**.'],
             eventos='cuadros 120', estado='buscar #eb5046',
             superarla=r'''
             El Glitch levanta un «!» chiquito y va derecho hacia Kira, atravesando el vidrio. Kira da un paso atrás. —Bueno
             —dice—, ahora sí da miedito.
             ''',
             imagen=['Un bicho pixelado rojo y chispeante con un signo de exclamación arriba, atravesando una pared de vidrio.',
                     'Kira da un paso atrás, sorprendida pero decidida.',
                     'Gheco se esconde detrás de la pierna de Kira.']),
        dict(titulo='El golpe',
             carta='Golpe | si toca(kira, b->caja) e invulnerable <= 0: vidas--, invulnerable = 1 (un segundo)',
             escena=r'''
             El Glitch llega hasta Kira, la atraviesa y no pasa nada. —Si te toca, te duele —dice {mentor}—. Pero una vez:
             después tenés un segundo para escaparte.
             ''',
             gheco=r'''
             Adentro del `for` de los Glitches:
             ```c
             if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                 vidas--;
                 invulnerable = 1;
             }
             ```
             `invulnerable` ya baja con el `dt`: después de un golpe, durante un segundo no le pueden pegar. Arriba están
             los corazones. El robot va a quedarse quieto tres segundos.
             ''',
             desafio='Si un Glitch toca a Kira y no es invulnerable, sacale una vida y dale un segundo de invulnerable.',
             pasos=['Buscá `/* acá: si toca a Kira y no es invulnerable, le saca una vida y le da un segundo de invulnerable */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y dejate tocar: se va un corazón por segundo, no todos juntos. Después, **Comprobar**.'],
             eventos='cuadros 180', estado='buscar #eb465a',
             superarla=r'''
             Se va un corazón, y después de un segundo, otro. Kira se escapa corriendo, con el Glitch atrás. —¡Ya entendí!
             —grita—. ¡Ya entendí!
             ''',
             imagen=['Kira corre por un pasillo de vidrio de colores, con un bicho rojo pixelado atrás.',
                     'Cinco corazones rojos flotando, uno de ellos apagándose.',
                     'Arcadia le grita indicaciones desde un costado; Gheco corre en el hombro de Kira.']),
        dict(titulo='Parpadear',
             carta='Parpadeo | seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f) · si no se ve, no se dibuja',
             escena=r'''
             —¿Cómo sé que todavía no me pueden pegar? —pregunta Kira. —Parpadeando —dice {mentor}—. Como en todos los
             juegos: mientras parpadeás, estás a salvo.
             ''',
             gheco=r'''
             En lugar de `bool seVe = true;`:
             ```c
             bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
             ```
             `SDL_fmodf(a, b)` es el **resto** de dividir `a` por `b`, con coma: mientras `invulnerable` baja, el resto va de
             0,16 a 0 una y otra vez. La mitad de las veces es menor que 0,08 y Kira no se dibuja. El robot va a mirar justo
             después del primer golpe.
             ''',
             desafio='Mientras es invulnerable, que Kira no se dibuje la mitad del tiempo, para que parpadee.',
             pasos=['Buscá `/* acá: mientras es invulnerable, Kira parpadea: un rato se ve y un rato no */`.',
                    'Reemplazá el renglón de abajo por el de la sugerencia.',
                    'Tocá **Jugar** y dejate tocar: Kira tiene que parpadear un segundo. Después, **Comprobar**.'],
             eventos='cuadros 178', estado='pixel 320 240',
             superarla=r'''
             Kira parpadea después de cada golpe, y en ese ratito se escapa. Gheco la imita, apareciendo y desapareciendo
             detrás de una columna.
             ''',
             imagen=['Kira con un contorno de luz que titila, corriendo, medio transparente.',
                     'Gheco se asoma y se esconde detrás de una columna de vidrio, jugando.',
                     'Arcadia se ríe al ver a Gheco.']),
        dict(titulo='Sin corazones',
             carta='Perder | si vidas <= 0: perdio = true → dt = 0 y el cartel',
             escena=r'''
             Kira se queda sin corazones y sigue caminando, como si nada. —Si te quedás sin vidas —dice {mentor}—, se
             terminó. Y el castillo tiene que decirlo.
             ''',
             gheco=r'''
             Después del `for` de los Glitches:
             ```c
             if (vidas <= 0) {
                 perdio = true;
             }
             ```
             Con `perdio`, el `dt` pasa a ser 0 (todo quieto) y aparece el cartel. El robot va a quedarse quieto hasta
             perder todo.
             ''',
             desafio='Cuando Kira se queda sin vidas, marcá que se perdió.',
             pasos=['Buscá `/* acá: sin vidas, se perdió */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y dejate tocar cinco veces: tiene que aparecer el cartel. Después, **Comprobar**.'],
             eventos='cuadros 480', estado='textos',
             superarla=r'''
             «LOS GLITCHES GANARON». Todo se queda quieto, los Glitches también, con sus «!» arriba. Kira resopla. —La
             próxima, con algo para defenderme.
             ''',
             imagen=['Una pantalla de juego quieta con bichos rojos pixelados con signos de exclamación arriba.',
                     'Kira sentada en el piso de vidrio, resoplando, con el pelo despeinado.',
                     'Arcadia le extiende la mano para levantarla; Gheco le acerca una gaseosa.']),
    ],
)
