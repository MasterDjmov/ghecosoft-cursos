import motor
import n01

PLANTILLA = motor.crecer(motor.full(n01.PLANTILLA), [
    (r'''
static float camX = 0;''', r'''
#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

static float camX = 0;'''),
    (r'''
    SDL_FRect kira = { 600, 440, 24, 30 };''', r'''
    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;'''),
    (r'''
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);''', r'''
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        //@ n1: acá: si de costado se metió en una pared, volver justo al borde de esa pared
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        //@ end
        kira.y += dy * 220 * dt;
        //@ n2: acá: lo mismo para arriba y para abajo
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }
        //@ end

        //@ n3: acá: si Kira toca una gema que todavía no juntó, juntarla
        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }
        //@ end'''),
    (r'''
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */''', r'''
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */'''),
    (r'''
        SDL_RenderRect(lapiz, &vista);''', r'''
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        //@ n4: acá: el vitral de la puerta: diez huecos, y los primeros «juntadas» encendidos
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        //@ end'''),
])

NODO = dict(
    codigo='R11-N02', titulo='Paredes de vidrio y gemas', criatura='atraviesaparedes', padre='R11-N01',
    lugar='El Castillo del Vidriero',
    temas='juegos.colisiones', usa='juegos.camara, col.arrays, col.registros',
    plantilla=PLANTILLA,
    cronica=r'''
    Kira camina hacia una pared de vidrio y la atraviesa como si fuera aire. Del otro lado, el **Atraviesaparedes** le
    hace una reverencia: él vive en las paredes que no se cierran. Y en el piso brillan unas piedritas celestes que Kira
    pisa sin que pase nada.

    —Las gemas —dice {mentor}, agachándose—. Hay diez, desparramadas por el castillo. Cada una es una pieza del vitral
    de la puerta redonda.
    ''',
    objetivos=r'''
    Hacer que las paredes de vidrio **frenen** a Kira (de a un eje por vez, como en la Montaña Rusa), **juntar** las gemas
    al tocarlas y mostrar el **vitral de la puerta** con sus diez huecos, que se van encendiendo.
    ''',
    antes=r'''
    El nodo anterior. De R08: los choques de a un eje (N02). De R01: los choques de rectángulos (N06). De R03: el
    arreglo de cosas que se apagan (los ladrillos).
    ''',
    explicacion=r'''
    #### Las paredes, en un arreglo
    `paredes` es un arreglo de rectángulos. Para saber si Kira se metió en una, se recorren todas con un `for` y se
    pregunta con `toca` (los choques de rectángulos de R01).

    #### De a un eje por vez
    Si se mueve en x y en y a la vez y choca, no se sabe para dónde volver. Por eso, como en la Montaña Rusa: **primero**
    se mueve de costado y, si se metió en una pared, se la pone justo al borde (si iba a la derecha, `pared.x - kira.w`;
    si iba a la izquierda, `pared.x + pared.w`). **Después**, lo mismo para arriba y para abajo. Así se desliza por las
    paredes en diagonal, sin trabarse.

    #### Las gemas
    `lugares` dice dónde está cada gema; `juntada[i]` dice si la gema `i` ya se juntó. Al tocar una que no estaba juntada,
    se marca y se suma una a `juntadas`. Las juntadas no se dibujan más.

    #### El vitral de la puerta
    Arriba a la izquierda, los diez huecos del vitral de la puerta redonda: los primeros `juntadas` se encienden en
    dorado. No importa **cuál** gema se juntó: importa cuántas van.

    #### Dónde está Kira
    Abajo se muestra la posición de Kira **en el castillo** (no en la pantalla): sirve para ver que, aunque en la
    pantalla esté siempre en el medio, en el castillo camina.
    ''',
    para_que=r'''
    Mundos con paredes y cosas para juntar: casi todos los juegos de aventura y de laberintos. Y la barra de «cuántas
    te faltan» es de lo primero que mira un jugador.
    ''',
    errores=r'''
    **Atraviesaparedes: mover los dos ejes juntos.** Al chocar en diagonal, Kira se traba o se teletransporta. De a un eje.

    **Volver al lado equivocado.** Si iba a la derecha, el borde es el de la izquierda de la pared (`pared.x - kira.w`),
    y al revés.

    **Juntar la misma gema dos veces.** Sin `juntada[i]`, cada cuadro que Kira está arriba suma una más.
    ''',
    misiones=[
        dict(titulo='Chocar de costado',
             carta='Eje x | kira.x += dx… · por cada pared: si toca: kira.x = dx > 0 ? pared.x - kira.w : pared.x + pared.w',
             criatura='atraviesaparedes',
             escena=r'''
             Kira atraviesa la pared de la derecha y el Atraviesaparedes aplaude. —Primero de costado —dice {mentor}—. Si
             te metiste, volvés justo al borde.
             ''',
             gheco=r'''
             Después de moverla de costado, se mira cada pared:
             ```c
             for (int i = 0; i < PAREDES; i++) {
                 if (toca(kira, paredes[i])) {
                     kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
                 }
             }
             ```
             Si iba a la derecha (`dx > 0`), queda pegada al lado izquierdo de la pared; si no, al derecho. Los dos
             `SDL_clamp` de antes ya no hacen falta: los bordes del castillo también son paredes. El robot va a caminar a la
             derecha, contra una pared, un segundo.
             ''',
             desafio='Si al moverse de costado Kira se metió en una pared, ponela justo al borde de esa pared.',
             pasos=['Buscá `/* acá: si de costado se metió en una pared, volver justo al borde de esa pared */`.',
                    'Debajo, escribí el `for` de la sugerencia.',
                    'Tocá **Jugar** y caminá contra una pared de costado: tiene que frenar. Después, **Comprobar**.'],
             eventos='cuadros 10\napretar D\ncuadros 60\nsoltar D', estado='textos',
             superarla=r'''
             «KIRA EN X 736»: la pared la frena justo en el borde. El Atraviesaparedes golpea el vidrio del otro lado, sin
             poder pasar.
             ''',
             imagen=['Kira apoya la mano en una pared de vidrio de colores que la frena.',
                     'Una criatura translúcida golpea el vidrio del otro lado, sin poder pasar.',
                     'Gheco sentado arriba de la pared de vidrio, mirando.']),
        dict(titulo='Chocar para arriba y para abajo',
             carta='Eje y | kira.y += dy… · por cada pared: si toca: kira.y = dy > 0 ? pared.y - kira.h : pared.y + pared.h',
             escena=r'''
             Ahora Kira baja y atraviesa la pared de abajo. —Lo mismo —dice {mentor}—, para arriba y para abajo.
             ''',
             gheco=r'''
             Después de moverla para arriba o para abajo:
             ```c
             for (int i = 0; i < PAREDES; i++) {
                 if (toca(kira, paredes[i])) {
                     kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
                 }
             }
             ```
             Igual que de costado, pero con `y` y el alto (`h`). Con los dos ejes por separado, Kira se desliza por las
             paredes en diagonal. El robot va a caminar para abajo, contra una pared, un segundo y medio.
             ''',
             desafio='Si al moverse para arriba o para abajo Kira se metió en una pared, ponela justo al borde.',
             pasos=['Buscá `/* acá: lo mismo para arriba y para abajo */`.',
                    'Debajo, escribí el `for` de la sugerencia.',
                    'Tocá **Jugar** y caminá contra una pared de arriba o de abajo. Después, **Comprobar**.'],
             eventos='cuadros 10\napretar S\ncuadros 90\nsoltar S', estado='textos',
             superarla=r'''
             «KIRA EN X 600, Y 630»: la pared de abajo la frena. Kira prueba en diagonal y se desliza pegada al vidrio, sin
             trabarse. El Atraviesaparedes se va a buscar otro castillo.
             ''',
             imagen=['Kira se desliza pegada a una pared de vidrio de colores, en diagonal.',
                     'Una criatura translúcida se va caminando por un pasillo, con una valijita.',
                     'Arcadia golpea el vidrio con los nudillos, conforme.']),
        dict(titulo='Juntar gemas',
             carta='Juntar | por cada gema: si !juntada[i] y toca(kira, gema): juntada[i] = true, juntadas++',
             escena=r'''
             Kira pisa una gema celeste y no pasa nada. —Hay que levantarla —dice {mentor}—. Y una sola vez: no vale
             juntarla sesenta veces por segundo.
             ''',
             gheco=r'''
             Después de moverla, se mira cada gema:
             ```c
             for (int i = 0; i < GEMAS; i++) {
                 SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
                 if (!juntada[i] && toca(kira, gema)) {
                     juntada[i] = true;
                     juntadas++;
                 }
             }
             ```
             `!juntada[i]` es «todavía no la juntó». Las juntadas ya no se dibujan. Hay una gema justo a la derecha de
             donde arranca Kira: el robot va a ir a buscarla.
             ''',
             desafio='Si Kira toca una gema que todavía no juntó, marcala como juntada y sumala.',
             pasos=['Buscá `/* acá: si Kira toca una gema que todavía no juntó, juntarla */`.',
                    'Debajo, escribí el `for` de la sugerencia.',
                    'Tocá **Jugar** y caminá a la derecha hasta la gema. Después, **Comprobar**.'],
             eventos='cuadros 10\napretar D\ncuadros 30\nsoltar D', estado='textos',
             superarla=r'''
             «GEMAS 1/10». Kira levanta la gema: es un pedacito de vidrio celeste, tibio, que late como un corazón. Gheco se
             asoma para verla de cerca.
             ''',
             imagen=['Una gema de vidrio celeste, tibia y brillante, en la palma de Kira.',
                     'Gheco, chiquito, se asoma desde el hombro de Kira para mirar la gema.',
                     'Al fondo, una puerta redonda de vitral apagada con diez huecos vacíos.']),
        dict(titulo='El vitral de la puerta',
             carta='Vitral | diez huecos: si i < juntadas, dorado (255, 220, 0); si no, apagado (60, 50, 90)',
             escena=r'''
             {mentor} señala la puerta redonda del fondo. —Mirá: tiene diez huecos. Que se vea cuántos llevás: un hueco
             encendido por cada gema.
             ''',
             gheco=r'''
             Arriba a la izquierda, diez cuadraditos, uno al lado del otro (de a 16):
             ```c
             for (int i = 0; i < GEMAS; i++) {
                 if (i < juntadas) {
                     SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                 } else {
                     SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
                 }
                 SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
                 SDL_RenderFillRect(lapiz, &hueco);
             }
             ```
             Los primeros `juntadas` van en dorado; el resto, apagados. El robot va a juntar la gema de al lado.
             ''',
             desafio='Dibujá los diez huecos del vitral: encendidos los que ya tienen su gema, apagados los demás.',
             pasos=['Buscá `/* acá: el vitral de la puerta: diez huecos, y los primeros «juntadas» encendidos */`.',
                    'Debajo, escribí el `for` de la sugerencia.',
                    'Tocá **Jugar** y juntá una gema: se tiene que encender un hueco. Después, **Comprobar**.'],
             eventos='cuadros 10\napretar D\ncuadros 30\nsoltar D', estado='buscar #ffdc00',
             superarla=r'''
             Un hueco dorado, nueve apagados. En el fondo del castillo, la puerta redonda hace un clic suave y uno de sus
             vidrios se enciende. Faltan nueve.
             ''',
             imagen=['Una puerta redonda de vitral con uno solo de sus diez vidrios encendido en dorado.',
                     'Kira mira la puerta, decidida; Arcadia le apoya una mano en el hombro.',
                     'Gheco cuenta con los dedos los huecos que faltan.']),
    ],
)
