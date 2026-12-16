# La Central (historia del curso de Node y Express, D142)

Curso: [../NODE-EXPRESS.md](../NODE-EXPRESS.md) · Contenido: [../../cursos/node/](../../cursos/node/) · Fichas: [PERSONAJES.md](PERSONAJES.md) § La Central.

**La idea.** Debajo de la Feria de las Luces hay una ciudad que nadie ve: **la Central**. Todo lo que se pide arriba baja por un cable, alguien lo atiende y vuelve una respuesta. En JavaScript, Nima aprendió a soltar una flecha y a esperar. Acá descubre **quién atrapa las flechas**, y aprende a contestarlas. Es la etapa 2 de Nima ([LINEA-DE-TIEMPO.md](LINEA-DE-TIEMPO.md)).

Viene de «La Central de los Pedidos» del capítulo 31 de FullCursos, con la misma mentora, Telma. Allá baja Kira; acá, Nima, porque el curso es JavaScript que sale del navegador.

## Qué es cada cosa

| En Node | En la Central |
|---|---|
| el servidor | el tablero y quien lo atiende |
| un pedido | una tira de papel que baja por el cable |
| el verbo | la palanca: la dirección dice con qué cosa; la palanca, qué le hacés |
| el código | la lámpara numerada que se prende antes de hablar |
| una ruta | un pasillo con nombre |
| un solo hilo que no espera | Telma: una sola cabeza y ocho brazos. Enchufa, sigue con otro y vuelve cuando suena |
| sin estado | «No me importa quién fuiste en el pedido anterior. Traeme todo en este» |
| un intermediario | el entrepiso de Rulo |
| Express (R02) | el tren que llega al final de R01 |
| los *middlewares* (R02) | la cinta de gente por la que pasa cada pedido |
| la base de datos (R03) | el archivo de hierro |
| bcrypt y JWT (R05) | la picadora y el pase con sello |

## El arco

| Nodo | Qué pasa |
|---|---|
| R00-N01 | La Feria parpadea. La flecha de Nima se mete por una reja y no vuelve. Baja, conoce a Telma y atiende su primera llamada: es Tati, desde el puesto de tiro |
| R01-N01 | Rulo y las tiras de papel. La línea muda: alguien esperó todo el día. Se oye por primera vez la voz de lata: «¡Todo perfecto!» |
| R01-N02 | Las cinco palancas. Un farol encendido en ningún lado, y el troll de los pedidos repetidos |
| R01-N03 | La hilera de las lámparas. La calle del este está a oscuras y a los veinte reclamos les contestaron 200. ¿Quién atendió? |
| R01-N04 | Balde y pintura: los pasillos con nombre. Rulo, que siempre se perdía, dibuja el primer mapa |
| R01-N05 | Las seis reglas talladas en la pared. Nima encuentra al Contestador, y Telma admite que lo construyó ella |
| R01-N06 | **El Contestador**: no se lo rompe, se le enseña a decir que no. Queda del tamaño de un velador, con una luz de cada color. Llega un tren: *Express* |
| R02 a R06 | por escribir (§ Lo que sigue) |

## Lo que sigue (a definir en cada fase)
- **R02 · Express:** el tren y la cinta. Jefe posible: el Ogro de la Cinta Desordenada (el orden de los *middlewares*).
- **R03 · La base:** el archivo de hierro. Entra **el Falsario**, que no rompe nada: escribe un dato con una comilla de más (inyección SQL).
- **R05 · La seguridad:** el Falsario vuelve con un pase al que le cambió una letra.
- **R06:** el Dragón de los Mil Pedidos. Telma le deja la silla a Nima un rato y sube a comer pan con miel.
- **El portal:** en el registro hay un pedido sin cerrar desde hace treinta años, `GET /portal`. Lo mandó el Vidriero. El cable sigue tibio.

## Cruces
- **La Feria (JavaScript):** Doña Mirta, Bruno, Tati y Bengala son los clientes de arriba. El farol es el recurso que se repite en toda la rama.
- **React (S05, el Almacén de los Faroles):** es el otro lado del mismo pase de JWT. Se cruza en R05.

## Pendiente (fase 5)
- Imágenes: Nima etapa 2 (hoja, 6 aspectos con marco y medallón), Telma, Rulo y el Contestador (cuerpo, retrato y hoja de 8 ángulos), las 36 escenas de R00 y R01, el logo, el fusible, el fondo del mundo y el mapa.
- Juego: protagonista en `config/game.php`, tienda, ítems, expediciones, montura. Hasta entonces el curso no tiene héroe jugable.
- Su temporada en las Crónicas en Inglés.
