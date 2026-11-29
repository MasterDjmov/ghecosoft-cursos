import motor
import n05

PLANTILLA = motor.crecer(motor.full(n05.PLANTILLA), [
    (r'''
static float camX = 0;''', r'''
/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;'''),
    (r'''
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */''', r'''
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();'''),
    (r'''
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {''', r'''
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {'''),
    (r'''
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }''', r'''
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;'''),
    (r'''
        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }''', r'''
        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;'''),
    (r'''
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }''', r'''
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                //@ n1: acá: cuando se termina la espera, embiste: fija la flecha hacia Kira y carga medio segundo
                if (guardian.espera <= 0) {
                    guardian.cx = gx / d;
                    guardian.cy = gy / d;
                    guardian.carga = 0.5f;
                    guardian.espera = 2.5f;
                }
                //@ end
                //@ n3: acá: con la mitad de la vida o menos, se enoja: nunca espera más de 1,2 segundos
                if (guardian.vida <= 5 && guardian.espera > 1.2f) {
                    guardian.espera = 1.2f;
                }
                //@ end
            }
            //@ n2: acá: cada espadazo lo toca una sola vez: le saca una vida, lo empuja y, sin vida, cae
            if (golpe > 0 && !guardian.golpeado && toca(espada, guardian.caja)) {
                guardian.golpeado = true;
                guardian.vida--;
                guardian.caja.x += miraX * 20;
                guardian.caja.y += miraY * 20;
                if (guardian.vida <= 0) {
                    guardian.vivo = false;
                }
            }
            //@ end
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }'''),
    (r'''
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */''', r'''
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            //@ n3: acá: enojado, se pone naranja
            if (guardian.vida <= 5) {
                SDL_SetRenderDrawColor(lapiz, 255, 150, 60, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            }
            //@ else
            SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            //@ end
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */'''),
    (r'''
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */''', r'''
        //@ n4: acá: si el Guardián cayó, la puerta escucha: un cartel que se ve 0,6 de cada segundo
        if (!guardian.vivo && estado == JUGANDO && SDL_fmodf(reloj, 1.0f) < 0.6f) {
            char escucha[64];
            SDL_snprintf(escucha, sizeof(escucha), "LA PUERTA ESCUCHA. FALTAN %d GEMAS", GEMAS - juntadas);
            SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(escucha) * 4.0f, 300, escucha);
        }
        //@ end
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */'''),
    (r'''
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);''', r'''
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }'''),
])

GUARDIAN = 'Kira, Gheco, Arcadia, el Guardián de Vidrio'

ENCARGO = r'''
### Encargo R11-N06-E1 · Tu propio juego

```meta
entrega: codigo
entorno: navegador
monedas: 3
xp: 40
```

#### Consigna

Ciudad Arcadia ya anda entera: ahora te toca a vos, como el Vidriero. Armá **tu propio juego** con SDL3, partiendo del
Guardián de las Gemas (el código de abajo) o de cualquier juego de la escalera (el Pong, el Arkanoid, el de la Torre…).

1. Elegí un juego y copialo acá.
2. Hacelo tuyo con **al menos tres cambios** de esta lista (o ideas tuyas parecidas):
   - un tipo nuevo de enemigo (uno rápido y débil, uno lento y duro), con un campo `tipo` en su estructura;
   - un premio que cura o da un poder por un rato;
   - un segundo nivel (otro mapa) al terminar el primero;
   - el récord del mejor tiempo guardado en un archivo (R09-N04);
   - un menú con dificultad o volumen;
   - imágenes, letras o música de la caja de herramientas (R09);
   - jugar de a dos, en la misma compu o en dos (R10).
3. Arriba de todo, en un comentario, contá **qué cambiaste** y **cómo se juega** (las teclas).
4. Probalo con **Jugar** hasta el final, perdiendo y ganando.

Si te trabás, consultá desde acá: el profe ve tu código.

#### Criterio de aprobación

- Compila y se juega de principio a fin: se puede empezar, perder o ganar, y volver a jugar.
- Tiene al menos tres cambios de la lista (o parecidos), y el comentario de arriba dice cuáles son y cómo se juega.
- Usa `dt` para moverse (anda igual en cualquier compu) y libera lo que carga al salir.
- El código está ordenado: nombres claros y comentarios donde algo no se entiende a primera vista.

#### Código inicial

```c
''' + motor.full(PLANTILLA) + r'''
```
'''

NODO = dict(
    codigo='R11-N06', titulo='Jefe: El Guardián de Vidrio', tipo='jefe', criatura='glitch', padre='R11-N05',
    lugar='El Castillo del Vidriero',
    insignia='Sello del Castillo del Vidriero',
    insignia_descripcion='Terminaste el último juego del Vidriero, El Guardián de las Gemas, en C: un castillo más grande que la pantalla con su cámara y su mapa, paredes de vidrio, diez gemas, Glitches que persiguen, una espada que corrige, inicio, pausa, final, sonido y el Guardián de Vidrio. Y la puerta redonda quedó escuchando.',
    temas='juegos.ia', usa='juegos.estados, juegos.colisiones, juegos.camara, col.registros',
    plantilla=PLANTILLA,
    encargo=ENCARGO,
    cronica=r'''
    Delante de la puerta redonda, una estatua de vidrio enorme abre los ojos: el **Guardián de Vidrio**. Es tan alto como
    dos Kiras, transparente, con los bordes de plomo como un vitral. —Él lo hizo para que cuidara la puerta —dice
    {mentor}— hasta que llegara alguien que supiera jugar. Nunca le enseñó a parar.

    El Guardián da un paso, otro, y embiste: derecho, rapidísimo, como un vidrio que se cae. Un **Glitch** viejo le corre
    por adentro, y la puerta, detrás, sigue apagada, con sus diez huecos.
    ''',
    objetivos=r'''
    Terminar el Guardián de las Gemas con su jefe: un Guardián que camina despacio y **embiste** cada tanto, que cada
    espadazo le saque **una vida** (con su barra), que con la mitad de la vida se **enoje** y embista más seguido, y que
    al caer, la **puerta escuche**.
    ''',
    antes=r'''
    Toda la rama R11. De R08: el jefe con su manera de jugar (N07). De R07: los fantasmas que eligen cuándo perseguir.
    ''',
    explicacion=r'''
    #### Un jefe con dos modos
    El Guardián tiene dos maneras de moverse. Casi siempre **camina despacio** hacia Kira (45 píxeles por segundo). Pero
    tiene un reloj, `espera`: cuando llega a 0, **embiste**: fija la flecha hacia donde está Kira **en ese momento**
    (`cx`, `cy`, normalizada) y sale derecho a 380 durante medio segundo (`carga`), o hasta que choca con Kira. Como la
    flecha queda fija, si Kira se corre a tiempo, el Guardián pasa de largo. Es su patrón: aprenderlo es la manera de
    ganarle.

    #### La vida del jefe
    Diez espadazos, uno por vez (con `golpeado`, como los Glitches), y una barra dorada arriba que se achica: `vida *
    4.8` llega a 48, el ancho del Guardián. Cada espadazo lo empuja un poquito.

    #### Enojarse
    Con la mitad de la vida o menos, el Guardián se pone **naranja** y embiste más seguido (cada 1,2 segundos en lugar de
    2,5). Los jefes cambian a la mitad de la pelea: lo que servía al principio ya no alcanza.

    #### La puerta escucha
    Cuando el Guardián cae, deja el **Corazón de Vitral** en el piso, y la puerta redonda empieza a escuchar: un cartel que
    titila (se ve 0,6 de cada segundo, con `SDL_fmodf(reloj, 1.0f)`) dice cuántas gemas le faltan. Con las diez y el
    Guardián vencido, se gana.

    #### Tu propio juego
    Al final del nodo hay un **Encargo** optativo: tu propio juego, partiendo del Guardián o de cualquier juego de la
    ciudad, con tres cambios tuyos. Lo corrige el profe.
    ''',
    para_que=r'''
    Un jefe con un patrón que se aprende y que cambia a la mitad es lo que hace memorable un juego. Y con esto tenés todo
    para hacer los tuyos: ventana, bucle, teclado, choques, cámara, enemigos, estados, sonido, archivos y red.
    ''',
    errores=r'''
    **Glitch: un jefe que embiste siguiendo a Kira.** Si recalcula la flecha en cada cuadro, es imposible esquivarlo. La
    flecha se fija al empezar la embestida.

    **Un jefe que no cambia.** Si pelea igual de principio a fin, a la mitad ya aburre.

    **Diez golpes en un espadazo.** Sin `golpeado`, cae de una.

    **Ganar sin el jefe.** Con las diez gemas y el Guardián de pie, la puerta no se abre: se gana con las dos cosas.
    ''',
    misiones=[
        dict(titulo='La embestida',
             personajes=GUARDIAN, criatura='glitch',
             carta='Embestida | si espera <= 0: cx = gx / d, cy = gy / d (la flecha hacia Kira, fija), carga = 0.5f, espera = 2.5f',
             escena=r'''
             El Guardián camina hacia Kira, lento, pesado, y nunca hace nada más. —Lo hizo para embestir —dice {mentor}—:
             cada tanto, mira dónde estás y sale derecho. Si te corrés a tiempo, pasa de largo.
             ''',
             gheco=r'''
             Cuando se le termina la espera:
             ```c
             if (guardian.espera <= 0) {
                 guardian.cx = gx / d;
                 guardian.cy = gy / d;
                 guardian.carga = 0.5f;
                 guardian.espera = 2.5f;
             }
             ```
             `gx / d` y `gy / d` es la flecha hacia Kira, de largo 1. Se guarda **en ese momento**: mientras embiste, no la
             cambia. Arriba ya está lo que hace mientras `carga > 0`: ir derecho, a 380. El robot va a empezar y esperar.
             ''',
             desafio='Cuando se le termina la espera, que el Guardián fije la flecha hacia Kira y embista medio segundo.',
             pasos=['Buscá `/* acá: cuando se termina la espera, embiste: fija la flecha hacia Kira y carga medio segundo */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, apretá Enter y mirá: cada tanto, el Guardián sale derecho. Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla Enter\ncuadros 160', estado='buscar #aadcff',
             superarla=r'''
             El Guardián se frena, mira y sale derecho como un vidrio que se cae. Kira salta a un costado justo a tiempo, y
             él pasa de largo, patinando. —Ya te vi —dice Kira.
             ''',
             imagen=['Una estatua enorme de vidrio transparente con bordes de plomo como un vitral, embistiendo por un salón.',
                     'Kira salta a un costado, ágil, esquivando.',
                     'Gheco se tapa los ojos en el hombro de Arcadia.']),
        dict(titulo='Diez espadazos',
             personajes=GUARDIAN,
             carta='Golpear al jefe | si golpe > 0, !golpeado y toca(espada, caja): golpeado = true, vida--, empujarlo 20 · vida <= 0: vivo = false',
             escena=r'''
             Kira le da un espadazo de lleno y el Guardián ni se mueve. —Es de vidrio grueso —dice {mentor}—. Diez toques.
             Y uno por espadazo, como con los Glitches.
             ''',
             gheco=r'''
             Igual que con los Glitches, con su propio `golpeado`:
             ```c
             if (golpe > 0 && !guardian.golpeado && toca(espada, guardian.caja)) {
                 guardian.golpeado = true;
                 guardian.vida--;
                 guardian.caja.x += miraX * 20;
                 guardian.caja.y += miraY * 20;
                 if (guardian.vida <= 0) {
                     guardian.vivo = false;
                 }
             }
             ```
             La barra dorada de arriba ya se dibuja con su vida. Cada espadazo nuevo lo desmarca. El robot va a mirar para
             arriba, esperarlo y darle espadazos.
             ''',
             desafio='Que cada espadazo toque al Guardián una sola vez, le saque una vida y lo empuje; sin vida, cae.',
             pasos=['Buscá `/* acá: cada espadazo lo toca una sola vez: le saca una vida, lo empuja y, sin vida, cae */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, apretá Enter, esperalo y dale espadazos: la barra se achica. Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla Enter\napretar W\ncuadros 1\nsoltar W\n' + '\n'.join(['cuadros 22\ntecla Espacio'] * 8) + '\ncuadros 5', estado='buscar #ffdc00',
             superarla=r'''
             La barra dorada se achica con cada espadazo, y en el vidrio del Guardián aparecen rayitas de luz. Él retrocede
             un paso, sorprendido: hacía treinta años que nadie le hacía nada.
             ''',
             imagen=['Una estatua de vidrio enorme con rayitas de luz en el cuerpo, retrocediendo un paso, sorprendida.',
                     'Kira da un espadazo de luz hacia arriba, en guardia.',
                     'Una barra dorada achicándose arriba de la estatua.']),
        dict(titulo='Se enoja',
             personajes=GUARDIAN,
             carta='Enojo | con vida <= 5: espera = 1.2f (embiste más seguido) y se pinta naranja (255, 150, 60)',
             escena=r'''
             Con la mitad de la vida, el Guardián se planta y se le enciende una luz naranja adentro. —Ahora sí se puso serio
             —dice {mentor}—. Lo que te servía al principio ya no te va a alcanzar.
             ''',
             gheco=r'''
             Son dos lugares. Mientras camina, si le queda la mitad o menos, nunca espera más de 1,2 segundos para la
             próxima embestida:
             ```c
             if (guardian.vida <= 5 && guardian.espera > 1.2f) {
                 guardian.espera = 1.2f;
             }
             ```
             Y al dibujarlo, naranja si está enojado:
             ```c
             if (guardian.vida <= 5) {
                 SDL_SetRenderDrawColor(lapiz, 255, 150, 60, 255);
             } else {
                 SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
             }
             ```
             El robot va a darle espadazos hasta dejarlo con la mitad.
             ''',
             desafio='Con la mitad de la vida o menos, que el Guardián embista más seguido y se ponga naranja.',
             pasos=['Buscá `/* acá: con la mitad de la vida o menos, se enoja: nunca espera más de 1,2 segundos */` y escribí el primer `if`.',
                    'Buscá `/* acá: enojado, se pone naranja */` y reemplazá el renglón de abajo por el segundo.',
                    'Tocá **Jugar** y dale cinco espadazos: se tiene que poner naranja. Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla Enter\napretar W\ncuadros 1\nsoltar W\n' + '\n'.join(['cuadros 22\ntecla Espacio'] * 12) + '\ncuadros 5', estado='buscar #ff963c',
             superarla=r'''
             Naranja, con la luz de adentro encendida, el Guardián embiste una vez, otra, otra. Kira lo esquiva de puro
             reflejo, con el pelo despeinado. Gheco grita desde lejos: —¡Ahora! ¡Cuando pasa de largo!
             ''',
             imagen=['Una estatua de vidrio enorme con una luz naranja encendida adentro, embistiendo.',
                     'Kira esquiva con el pelo despeinado, concentrada.',
                     'Gheco grita con las manos en la boca, desde arriba de una columna.']),
        dict(titulo='La puerta escucha',
             personajes=GUARDIAN, recompensa='xp 20, monedas 5', item='Corazón de Vitral',
             carta='La puerta | si el Guardián cayó y se está jugando: si SDL_fmodf(reloj, 1.0f) < 0.6f, «LA PUERTA ESCUCHA. FALTAN n GEMAS»',
             escena=r'''
             El Guardián cae de rodillas, y la puerta, detrás, hace un ruido largo, como una máquina vieja que arranca. —Algo
             cambió —dice {mentor}—. Que se vea.
             ''',
             gheco=r'''
             Si el Guardián cayó, un cartel que titila (se ve 0,6 de cada segundo):
             ```c
             if (!guardian.vivo && estado == JUGANDO && SDL_fmodf(reloj, 1.0f) < 0.6f) {
                 char escucha[64];
                 SDL_snprintf(escucha, sizeof(escucha), "LA PUERTA ESCUCHA. FALTAN %d GEMAS", GEMAS - juntadas);
                 SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                 SDL_RenderDebugText(lapiz, 320 - SDL_strlen(escucha) * 4.0f, 300, escucha);
             }
             ```
             `reloj` es el tiempo de la partida: el resto de dividirlo por 1 va de 0 a 1 una y otra vez. El robot va a
             ganarle al Guardián.
             ''',
             desafio='Cuando el Guardián cayó, mostrá un cartel que titila con las gemas que le faltan a la puerta.',
             pasos=['Buscá `/* acá: si el Guardián cayó, la puerta escucha: un cartel que se ve 0,6 de cada segundo */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y ganale al Guardián. Después, juntá las diez gemas: es el final. Y después, **Comprobar**.'],
             eventos='cuadros 10\ntecla Enter\napretar W\ncuadros 1\nsoltar W\n' + '\n'.join(['cuadros 22\ntecla Espacio'] * 16) + '\ncuadros 5', estado='textos',
             superarla=r'''
             El Guardián de Vidrio se arrodilla despacio y apoya la frente en el piso. Del pecho se le desprende un vidrio
             redondo, rojo y violeta, que late: el **Corazón de Vitral**. —Gracias —dice, con voz de campana—. Ya puedo
             descansar.

             Kira junta las diez gemas, una por una, y las pone en los huecos de la puerta. La puerta no se abre: se
             **enciende**, como una pantalla. Adentro del vitral, como en la entrada del castillo, titila una sola palabra:
             **EMPEZAR**. Y debajo, con la letra del Vidriero, la que Kira ya leyó en la cabaña de los Talleres: «**para quien
             llegue**».

             {mentor} se queda muda un rato largo. —Es un juego —dice al fin—. El portal es un juego. Un bucle que nunca
             deja de escuchar, esperando que alguien, **del otro lado**, apriete «empezar». Como un servidor con la puerta
             abierta.

             —¿Y quién está del otro lado? —pregunta Kira.

             Nadie contesta. La palabra sigue titilando, paciente, como hace treinta años.
             ''',
             imagen=['Una puerta redonda de vitral encendida como una pantalla, con diez gemas en sus huecos y una luz que titila adentro.',
                     'Una estatua enorme de vidrio arrodillada, descansando, con un vidrio redondo rojo y violeta que late en el piso.',
                     'Kira, Arcadia y Gheco miran la puerta encendida, en silencio, emocionados.']),
    ],
)
