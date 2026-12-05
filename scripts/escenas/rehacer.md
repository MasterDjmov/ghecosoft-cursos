# Escenas para rehacer

Lo que el docente marcó al revisarlas una a una en *Admin → Historia → Escenas* (el visor con flechas), más lo que
queda pendiente de otras tandas. Al rehacer una, tacharla acá (o borrar la línea) en el mismo commit.

## Ensamblador (marcadas por el docente el 2026-11-29)

Nota general del docente: **Nova sale casi siempre con trajes distintos**; en algunas lo dejó pasar, en estas no.
Al rehacerlas, Nova va siempre con su hoja (`66dcc917…`, diseño recatado de capa de cuello alto) y Gheco con la suya.

**Las 26 están rehechas (2026-11-30).** Lo que anduvo con Stitch, para la próxima:
- Nombrar exactamente qué sobra y qué queda («sacá la mano de la cintura; le quedan dos: una saluda, otra sostiene el cartel»).
- Si al editar Stitch copia el error igual (patas de Gheco, el brazo largo, las dos ruedas), pedir una pose nueva o hacer la
  escena de nuevo desde las hojas, describiendo la escena original.
- Para el traje de Nova: «capa CORTA de cuello alto que termina en los codos, sin tapado largo».
- Si la escena ya no está en Stitch («Requested entity was not found»), hacerla desde las hojas.
- De a una: varias juntas en el proyecto de C se cortan por tiempo.

Hechas: R01-N05-P3 «Las monedas que dan la vuelta» (Kira con un tercer brazo; 2026-11-29) y R02-N05-P4 «La muralla» (2026-11-30: se le pidió a Stitch sacar justo la mano que agarraba la manija del resorte; nombrar cuál mano sobra fue lo que anduvo) y R02-N09-P2 «Las noches heladas» (2026-11-30: sin el puño contra el pecho) y R03-N05-P3 «El precio que se cortó» (2026-11-30: sin el brazo que tocaba el cartel) y R04-N02-P3 «Siete intentos» (2026-11-30: sin la mano en la cintura) y R04-N02-P4 «Lo que no cuenta» (2026-11-30: tenía cuatro manos; se nombró cada una), R02-N04-P5 «Justo en cero» y R03-N09-P4 «La mano que deja, en otra torre» (2026-11-30: ya no estaban en Stitch; se hicieron de nuevo desde las hojas, la mano mecánica ahora sale de una compuerta de la torre) y R02-N02-P5 «El pulso» (2026-11-30: el agarre, mano con mano) y R03-N02-P5 «El cartel» (2026-11-30: el robot con sus dos manos) y R02-N04-P3 «La deuda de Gheco» (2026-11-30: pidiéndole una pose nueva, sentado; si se le pide solo «sacá patas», Stitch lo copia igual) y R04-N01-P2 a P5 (2026-11-30: Nova redibujada con su hoja en el mismo lugar y pose; en P4 hubo que nombrar la capa corta de cuello alto) y R03-N06-P3 «El nombre que se pisa», R03-N05-P2 y P4 (2026-11-30; para que saque el tapado largo hubo que pedir «capa CORTA que termina en los codos») y R01-N05-P8 «Lo que lee el Gólem» (2026-11-30: hecha a partir de P7, que ya tenía el barandal, limpiándole la baba) y R02-N01-P4 «Si dice que sí» (2026-11-30: hecha de nuevo desde las hojas con una sola compuerta; editándola, Stitch la dejaba igual) y R03-N02-P3 «El plato olvidado» (2026-11-30: el troll detrás de la torre) y R03-N01-P5 «El plato de abajo» (2026-11-30: Nova afuera de la torre de platos) y R03-N07-P3 «Deshacer» (2026-11-30: hecha de nuevo en la sala de P2, con Kira y el botón de deshacer) y R04-N03-P3 «Las barras de vida» (2026-11-30: hecha de nuevo desde las hojas; editándola, el brazo largo volvía) y R02-N11-P2 «Tres lugares», R01-N02-P7 «El cambio de manos» y R01-N02-P9 «Las dos llaves» (2026-11-30: ya no estaban en Stitch; hechas desde las hojas, la de P7 con la del ogro, sin ella sale otro bicho).

## Videojuegos: el brazal de Kira (decidido el 2026-11-29: Clase 0 y R01 primero)

Kira tiene el brazal desde la Clase 0 (Arcadia se lo mira): en toda escena va en el antebrazo **izquierdo**.
Se corrige editando la escena con `edit_screens` [escena, hoja de Kira `e45aeaf3…`] y el pedido «Generate a new image;
do not reuse an existing one. Copy the first image exactly… one change: … bracer on her LEFT forearm… the red-haired
woman has no bracer». Revisar cada una al lado de la original (se pierden objetos, Arcadia sale sin mangas o con
brazal, aparecen letras en carteles o el pedido negativo escrito al pie).

- Hechas (2026-11-29/30): la Clase 0, R01, R02 y R03 enteros (las que ya lo tenían no se tocaron). R01-N04-P1 salió
  moviendo a Gheco a la otra punta de la mesa; R02-N07-P4, pidiendo que los chicos del fondo no se parezcan a Kira.
- Ojo: Stitch a veces pone el brazal en el antebrazo derecho (el que se ve) o en los dos; los de dos se rehicieron.
  Las pantallas y carteles con letras se tapan con `tapar.py` o se desenfocan con `borronear.py`.
- R04-N01: P1 a P3 ya lo tenían; P4 corregida. **El brazal quedó completo** (desde R04-N02 los pedidos ya lo nombran).
- **Pendientes (el docente lo confirmó el 2026-12-04: siempre el izquierdo):** R09-N01-P4, R09-N04-P1, R10-N02-P4 y R11-N04-P1
  tienen a Kira de frente con el brazal en el brazo derecho. Editarlas (escena + hoja) no crea pantalla nueva: hacerlas de nuevo
  desde las hojas, de perfil o con «presses with her LEFT hand; the bracer on that same forearm». No espejarlas: el mechón
  celeste cambia de lado.
  **Rehechas el 2026-12-04** con la cuenta 2 de Stitch (Flash-Lite, proyecto «Escenas Arcadia (cuenta 2)»), a revisar por el
  docente. Lo que anduvo: poner a Kira **mirando hacia la IZQUIERDA del cuadro** (lo que mira, a la izquierda): así el brazo
  que se ve es el izquierdo y el brazal queda a la vista. Si mira a la derecha, el brazo de adelante es el derecho y sale mal
  (pasó dos veces). En R09-N01-P4 la pantalla salió con un geco: Latita pegada con `pantalla.py` y el cartel con `borronear.py`;
  la criatura de humo quedó con ojos rojos. En R11-N04-P1 Gheco quedó mediano.
- R04-N05-P4 (escena nueva): sacada porque Kira salió de manga corta y sin brazal; está pendiente en `pendientes.py`.

## Videojuegos: Gheco grande (2026-12-03, a criterio del docente)
- R09-N02-P3, R09-N03-P3, R09-N05-P4, R11-N02-P4, R11-N03-P1, R11-N03-P2, R11-N03-P3, R11-N04-P4, R11-N05-P3 y R11-N06-P1: la escena está bien, pero Gheco salió más grande que la mano de Kira. Para
  rehacerlas, ponerlo en la palma de Arcadia o sentado arriba del monitor (así sale chico; decirle «más chico que la mano de Kira» a veces le saca el brazal). R11-N01-P4 rehecha (2026-12-04: Gheco en el hombro de Kira).
  **Rehechas el 2026-12-04 (cuenta 2, Flash-Lite):** R09-N02-P3, R09-N03-P3, R09-N05-P4, R11-N02-P4, R11-N03-P2, R11-N03-P3,
  R11-N04-P4 y R11-N05-P3, a revisar por el docente. Lo que más achica a Gheco: «on Arcadia's open palm» o «on Kira's shoulder»;
  arriba de una máquina o detrás de una columna sale mediano. En R11-N04-P4 las «manchitas rojas» salían como salpicaduras de
  sangre: pedir «glowing red PIXEL SQUARES, NOT liquid, NOT splatter». También R11-N03-P1 (con la hoja del Glitch) y R11-N06-P1
  (con el cuerpo del Guardián: pedir «SMOOTH glass face, no helmet, no plume»; Gheco quedó mediano en el pecho de Arcadia).
  **La lista de Gheco grande quedó completa.** R11-N03-P4 rehecha por los Glitches, pero Gheco sigue mediano.

## Videojuegos: Kira de espaldas y marcianitos (rehechas el 2026-12-04)
- R10-N04-P1, R10-N04-P3 y R10-N05-P3 (Kira de espaldas): hechas de nuevo con «FRONT view» o «PROFILE». Si el brazal sale en el brazo
  derecho, pedir el brazal «en la misma mano que aprieta el botón». R11-N03-P4 se espejó para pasarlo de lado (sirve si no hay letras).
- R11-N01-P3 y R11-N03-P4 (marcianitos): el Glitch se describe como «round pixel blob with cat ears and big eyes (NOT a space invader,
  no antennae)»; si no, Stitch dibuja invasores del espacio.
