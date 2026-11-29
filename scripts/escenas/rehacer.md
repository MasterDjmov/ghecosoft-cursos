# Escenas para rehacer

Lo que el docente marcó al revisarlas una a una en *Admin → Historia → Escenas* (el visor con flechas), más lo que
queda pendiente de otras tandas. Al rehacer una, tacharla acá (o borrar la línea) en el mismo commit.

## Ensamblador (marcadas por el docente el 2026-11-29)

Nota general del docente: **Nova sale casi siempre con trajes distintos**; en algunas lo dejó pasar, en estas no.
Al rehacerlas, Nova va siempre con su hoja (`66dcc917…`, diseño recatado de capa de cuello alto) y Gheco con la suya.

| Escena | Título | Qué está mal |
|---|---|---|
| R01-N02-P7 | El cambio de manos | salen varias partes feas |
| R01-N02-P9 | Las dos llaves | no es la misma personaje |
| R01-N05-P8 | Lo que lee el Gólem | no salen los barrales de la escena anterior |
| R02-N01-P4 | Si dice que sí | sale Kira con dos ruedas atrás |
| R02-N02-P5 | El pulso | Kira le agarra la mano al ogro, pero aparecen dedos del otro lado |
| R02-N04-P3 | La deuda de Gheco | Gheco tiene muchas piernas |
| R02-N04-P5 | Justo en cero | Gheco sale con varias piernas, no es como el original |
| R02-N05-P4 | La muralla | a Nova le salen varias manos |
| R02-N09-P2 | Las noches heladas | Nova tiene varias manos |
| R02-N11-P2 | Tres lugares | ni Nova ni Gheco son iguales |
| R03-N01-P5 | El plato de abajo | Nova está metida dentro de una tira de platos |
| R03-N02-P3 | El plato olvidado | el otro está raramente metido en las piernas de Nova |
| R03-N02-P5 | El cartel | al robot le falta una mano (en la siguiente la tiene) |
| R03-N05-P2 | El atajo del renglón | Nova y Gheco distintos a los originales |
| R03-N05-P3 | El precio que se cortó | Nova tiene varios brazos de más |
| R03-N05-P4 | La etiqueta repetida | Nova distinta |
| R03-N06-P3 | El nombre que se pisa | Nova distinta |
| R03-N07-P3 | Deshacer | todo es distinto |
| R03-N09-P4 | La mano que deja, en otra torre | una mano aparece de la nada |
| R04-N01-P2 | La suma que se pasó | Nova distinta |
| R04-N01-P3 | La resta negativa | Nova distinta |
| R04-N01-P4 | La multiplicación gigante | Nova distinta |
| R04-N01-P5 | Nunca por cero | Nova distinta |
| R04-N02-P3 | Siete intentos | Nova con una mano de más en la cintura |
| R04-N02-P4 | Lo que no cuenta | Nova con una mano de más en la cintura |
| R04-N03-P3 | Las barras de vida | Nova deforme y no es su traje |

Hecha: R01-N05-P3 «Las monedas que dan la vuelta» (Kira con un tercer brazo; 2026-11-29).

## Videojuegos: el brazal de Kira (decidido el 2026-11-29: Clase 0 y R01 primero)

Kira tiene el brazal desde la Clase 0 (Arcadia se lo mira): en toda escena va en el antebrazo **izquierdo**.
Se corrige editando la escena con `edit_screens` [escena, hoja de Kira `e45aeaf3…`] y el pedido «Generate a new image;
do not reuse an existing one. Copy the first image exactly… one change: … bracer on her LEFT forearm… the red-haired
woman has no bracer». Revisar cada una al lado de la original (se pierden objetos, Arcadia sale sin mangas o con
brazal, aparecen letras en carteles o el pedido negativo escrito al pie).

- Hechas (2026-11-29): la Clase 0 (R00-N01-P1 a P4) y R01 entero salvo N04-P1.
- Falta **R01-N04-P1** (Kira y Arcadia con el reloj de bolsillo): tres intentos fallidos (sin brazal porque Gheco
  tapa el brazo; una segunda cabeza de Kira; Gheco sin cuerpo). Probar sacando a Gheco de la mesa o a mano con PIL.
- Ojo: Stitch a veces pone el brazal en el antebrazo derecho (el que se ve) o en los dos; los de dos se rehicieron.
- R02 (2026-11-29): ya lo tenían N02-P2, N02-P4, N03-P1 a P3, N06-P1, N06-P4, N07-P2 y N07-P3 (N06-P2 y P3 no
  tienen a Kira); corregidas las otras 16. Falta **R02-N07-P4** (un chico del fondo salió como mini-Kira con brazal;
  el segundo intento se cortó por tiempo). Las pantallas con letras se desenfocaron con `borronear.py`.
- Después, de a poco: R03 y R04-N01 (desde R04-N02 los pedidos ya nombran el brazal).
- R04-N05-P4 (escena nueva): sacada porque Kira salió de manga corta y sin brazal; está pendiente en `pendientes.py`.
