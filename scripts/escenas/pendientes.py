#!/usr/bin/env python3
"""Lista las micro-misiones de un curso que todavía no tienen su escena en cursos/<curso>/escenas/.

Uso: python3 scripts/escenas/pendientes.py cursos/c [--json] [--prompt ID]

El progreso es la carpeta escenas/: una escena está hecha cuando existe escenas/<ID>.webp.
Con --prompt arma el pedido para Stitch (edit_screens) de esa micro-misión, con las referencias
de los personajes que aparecen (ver docs/ESCENAS.md).
"""
import json
import re
import sys
from pathlib import Path

# Referencias en Stitch por curso: nombre → (proyecto, [pantallas]). Cuerpo entero + circular.
# Gheco: siempre igual al oficial (proyecto 10046788797115308866, gheco-code.webp). Ver docs/ESCENAS.md § Gheco.
# En C++ y PHP la referencia de acá es regenerada y distinta: antes de hacer escenas nuevas ahí, subir la oficial y cambiar el id.
REFS = {
    'c': {
        'project': '12453694413360128121',
        'region': 'Las Forjas de Hierro',
        'ambiente': 'en una ciudad-forja subterránea de piedra volcánica, con fraguas, lava y circuitos encendidos',
        # Por archivo, cuando la región tiene su propio lugar.
        'ambientes': {
            '03-las-minas.md': 'en una mina subterránea de piedra volcánica, con vías, vagonetas, vetas de cristal cian y faroles',
            '04-el-archivo.md': 'en un archivo subterráneo de piedra, con estantes de hierro altísimos, libros encadenados, cajas de fichas y faroles',
            '06-senda-forja-viva.md': 'en una sala de forja subterránea detrás de una puerta de vidrio negro, donde formas de luz cian y naranja se mueven sobre superficies que brillan como pantallas',
            '07-senda-automatas.md': 'en un taller subterráneo de piedra volcánica lleno de autómatas de latón, engranajes, cables, perillas y lucecitas',
        },
        'chars': [
            # (patrón en el texto, nombre, pantallas, aclaración de tamaño)
            (r'(?<!que )\bKira\b', 'Kira', ['14393643890262141765', '14393643890262141939'], ''),
            (r'Ferrum', 'Maese Ferrum', ['10337375498659242332', '10337375498659242906'],
             'Maese Ferrum es HUMANO y NO es un enano. Copiá las proporciones de su imagen de referencia de cuerpo entero: un hombre de unos dos metros, de unas siete cabezas de alto, con piernas largas (la mitad de su altura) y torso ancho (al lado de Kira, le saca una cabeza y media y es mucho más ancho).'),
            (r'Tiz[oó]n', 'Tizón', ['39f0163ef1c4420981621687c35f4e02', 'efeb92bd8d4f4de58e0f3de8f5ffba7e'],
             'Tizón es un ENANO joven, mucho más bajo que Kira: su cabeza le llega a Kira al hombro (piernas cortas, cuerpo ancho; parados sobre el mismo suelo). Tiene cara ancha y redonda y orejas HUMANAS, chicas y redondeadas arriba, como en su referencia (nada de orejas de elfo ni de duende: la parte de arriba de la oreja es una curva redonda, sin punta).'),
            (r'Chispa', 'Chispa', ['f16d155319584836bac46bb188e095f4', '5178cab1b35a43e086faf1d31c715e61'],
             'Chispa es humano, alto y flaco: más alto que Kira.'),
            (r'Hulda', 'Hulda', ['ce52b8c5b55941a78f0b76e1ab7f44ef', '8423b67a3d2f47a68ee4ca91a5bb77c5'],
             'Hulda es una MUJER (sin barba) ENANA fornida, mucho más baja que Kira: con el casco puesto, su cabeza le llega a Kira al hombro (piernas cortas, cuerpo ancho; paradas sobre el mismo suelo). Lleva UN solo pico.'),
            (r'[Aa]rchivero', 'el Archivero', ['0be226861a8f4a8d8e583a582464fb19', '0fc92e97cf90409b8cd34f93e5450941'],
             'El Archivero es un ENANO muy viejo, mucho más bajo que Kira: su cabeza le llega a Kira al hombro (encorvado, de piernas cortas).'),
            (r'G[oó]lem', 'el Gólem de Escoria', ['2283b769ea444726bb504ca2d9c1d97f', '9baac98214ae432cbe4fafe2213e869a'], ''),
            (r'Ara[ñn]a', 'la Araña de las Direcciones', ['7a392ac74b964aa8a3932661c7031056', '7793569acd504ae9a3e211b944ade966'], ''),
            (r'Sanguijuela', 'la Sanguijuela de las Minas', ['f617f9cd0f3c4beb99d914c938de1461', 'a7a2f337ac9840319ca3bfd2f32ffaef'], ''),
            (r'Guardi[aá]n del Archivo', 'el Guardián del Archivo', ['aa13eb15fc834c2fbcdba627bf463772', 'eb43c11139924e9a9f7242be9d3c098e'], ''),
            (r'Drag[oó]n', 'el Dragón bajo la Montaña', ['1beb2b13ac2740e39ec873e25f0a9d2a', '05f46ee7ccb54ec5b3521163315fe841'], ''),
            (r'Salamandra', 'la Salamandra del Horno', ['f00b5bd8e0b541fd925273a2f23e8a1e', 'f94717f4f0ea4451a188eeb0c6077d24'], ''),
            (r'Aut[oó]mata Guardi[aá]n', 'el Autómata Guardián', ['be394c154b3544cd84a0f6cb5304046d', 'ae330b94011143dd97df7dab07894b9c'], ''),
            (r'Gheco|gecko', 'Gheco', ['7475890398726357700'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
        ],
    },
    # D110: el Gólem duerme debajo de las Forjas, así que sus escenas van en el proyecto de C (ahí están Gheco y Kira).
    # 2026-11-12: en el proyecto de los actos IV y V de C# (el propio, 3331690252474888519, quedó bloqueado por Stitch
    # con «invalid argument»); hojas subidas desde la web. Gheco usa la hoja que ya estaba ahí.
    'ensamblador': {
        'project': '9034180179663220768',
        'region': 'El Corazón del Gólem',
        'ambiente': 'adentro de un gólem de bronce gigante: una catedral mecánica de bronce con pátina verde, palancas con visores de luz, paredes de cajoncitos, engranajes enormes y el núcleo de luz ámbar',
        'ambientes': {
            '05-senda-taller-de-aparatos.md': 'en las Forjas de Hierro, una ciudad subterránea de forjas, de noche: talleres de bronce, hornos con fuego naranja, calles de piedra y cables finos de bronce que bajan del gólem gigante',
        },
        'chars': [
            (r'\bNova\b', 'Nova', ['66dcc9173d064f0b981a1d937eb959ea', 'be0d6929ddbc4fce8ce8302f40291e44'],
             'Nova es una chica de 15 años (1,60 m) que flota a unos centímetros del piso: capa oscura de cuello alto con circuitos cian, túnica cerrada, calzas oscuras y botas con suela cian (ropa opaca y cerrada; nunca holograma translúcido).'),
            (r'Ax[oó]n', 'Axón', ['a3f048dbdb0144748446e592787f2bdb', 'c4b3a82e96bb49e689670d429bea0fba'],
             'Axón es un gólem de bronce de cuatro metros: Nova le llega a la rodilla.'),
            (r'(?<!que )\bKira\b', 'Kira', ['14393643890262141765', '14393643890262141939'], ''),
            (r'Gheco|gecko', 'Gheco', ['7475890398726357700'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            (r'\bogro\b', 'un ogro', [], 'El ogro es como en su referencia (la hoja del Ogro de las Banderas, pero SIN su corona ni sus banderas: un ogro común), más alto que Nova, con ropa de cuero cerrada.'),
            (r'esqueleto de bronce', 'el esqueleto del vigía', [], 'El esqueleto del vigía es como en su referencia, pero de BRONCE pulido y tranquilo, sentado.'),
        ],
    },
    'ensamblador-32-64': {
        # D139, fase 10: escenas con stitch2.py y las hojas de scripts/escenas/referencias/14791009055505991284/.
        'project': '14791009055505991284',
        'region': 'La Constelación de Silicio',
        'ambiente': 'en la Constelación de Silicio, una red de estaciones de cobre y cristal en el espacio, con puentes de luz, circuitos y estrellas',
        'ambientes': {
            '00-curso.md': 'en una forja de piedra al pie de un gólem de bronce gigante, con un yunque, brasas naranjas y circuitos cian en las paredes',
            '01-anillos.md': 'en una estación sobre anillos de luz que giran alrededor de un núcleo brillante, con plataformas de silicio y puentes de luz cian',
            '02-supernova.md': 'en la Estación del Rayo, una estación de cobre y cristal en el espacio, con sótanos de cables y luces blanco azuladas',
            '03-red-de-los-reinos.md': 'en la Red de los Reinos, bibliotecas flotantes unidas por puentes de luz, con estanterías gigantes, libros que vuelan, mostradores y ventanas de luz',
            '04-poderes-de-la-estrella.md': 'en el Observatorio de los Poderes, una cúpula de cristal con espejos y fotos de vidrio, o en Ciudad Arcadia, una ciudad de máquinas de juegos con neón',
            '05-el-despertar.md': 'adentro de una máquina que todavía no despertó: pasillos de piedra y metal, cajones, puertas, pisos de vidrio y la primera luz de un amanecer',
        },
        'chars': [
            (r'\bNova\b', 'Nova de Cobre', ['v2'], 'Nova de Cobre es EXACTAMENTE la chica de su hoja: una chica de 15 años (1,60 m), de pelo RUBIO DORADO ondulado que le llega a los hombros, ojos cian y piel clara; capa corta verde petróleo con hombreras y pechera de cobre, el guantelete de cobre en el antebrazo derecho, calzas oscuras y botas marrones; ropa opaca y cerrada. Nunca morocha ni de pelo oscuro.', ['00-curso.md', '01-anillos.md']),
            (r'Supernova|\bNova\b', 'Supernova', ['v2'], 'Supernova es EXACTAMENTE la chica de su hoja: una chica de 15 años (1,60 m), de pelo RUBIO DORADO ondulado hasta los hombros, visor cian transparente sobre los ojos, abrigo largo gris azulado con líneas de luz cian y un núcleo cian en el pecho, el guantelete blanco en el antebrazo derecho y un aro fino de luz cian, con esferitas plateadas, que flota alrededor de la cintura (es un solo aro cerrado, como en su hoja: nunca drones sueltos ni un cinturón con hebilla). Nunca morocha ni de pelo oscuro.', ['02-supernova.md', '03-red-de-los-reinos.md', '04-poderes-de-la-estrella.md']),
            (r'\bNova\b', 'Nova del Despertar', ['v2'], 'Nova del Despertar es EXACTAMENTE la chica de su hoja: una chica de 15 años (1,60 m), de pelo RUBIO DORADO ondulado hasta los hombros y ojos cian, capa corta verde petróleo con bordes dorados, núcleo naranja en el pecho, calzas oscuras y el guantelete blanco de metal en UN solo brazo, el derecho. Nunca morocha ni de pelo oscuro.', ['05-el-despertar.md']),
            (r'Sinapsis|(?<!ojo )gigante de luz', 'Sinapsis', ['v2'], 'Sinapsis es EXACTAMENTE el de su hoja: un gólem de luz de cuatro metros, macizo y de bloques redondeados como piedras, de cristal cian translúcido lleno de venas de luz, con un disco dorado en el pecho y una cabeza chica sin cara humana; nunca dorado entero, ni un hombre musculoso, ni una persona fantasma. Nova le llega a la cintura.'),
            (r'(?<![(])(?<!que )\bKira\b', 'Kira', ['v2'], ''),
            (r'Gheco|gecko', 'Gheco', ['v2'], 'Gheco es EXACTAMENTE el de su hoja: un geco (lagartija) flaco de luz cian claro, con antiparras; nunca un sapo, una rana ni un geco verde. Hay UN SOLO geco en toda la escena: ninguna otra lagartija en paredes, mesas ni rincones.'),
            (r'Portera', 'la Portera', ['v2'], 'La Portera es una señora bajita: le llega al hombro a Nova.', ['R05-N01', 'R05-N02', 'R05-N03', 'R05-N04', 'R05-N05', 'R05-N06']),
            (r'Portera', 'la Portera modernizada', ['v2'], 'La Portera es una señora bajita: le llega al hombro a Nova.', ['R05-N07', 'R05-N08', 'R05-N09', 'R05-N10', 'R05-N11', 'R05-N12']),
            (r'Guardián', 'el Guardián del Anillo 0', ['v2'], 'El Guardián es una armadura colosal: sentado, es el doble de alto que Nova.'),
            (r'Dragón del Despertar|[Dd]ragón', 'el Dragón del Despertar', ['v2'], '', ['05-el-despertar.md']),
            (r'[Ss]lime', 'el Slime de los Anillos', ['v2'], ''),
            (r'[Tt]roll', 'el Troll de la Pila', ['v2'], ''),
            (r'[Dd]ragón', 'el Dragón de las Dos Caras', ['v2'], '', ['01-anillos.md']),
            (r'[Oo]gro', 'el Ogro de la Pila', ['v2'], ''),
            (r'Liche', 'el Liche', ['v2'], ''),
            (r'[Gg]ólem (de hielo|congelado|Congelado)|[Gg]ólem de piedra|[Ee]l gólem', 'el Gólem Congelado', ['v2'], '', ['03-red-de-los-reinos.md']),
            (r'[Ee]spectro', 'el Espectro Intruso', ['v2'], ''),
            (r'Hidra|\bComa\b', 'la Hidra Vectorial', ['v2'], ''),
            (r'[Dd]ragón', 'el Dragón Supernova', ['v2'], '', ['04-poderes-de-la-estrella.md']),
            (r'[Gg]oblin', 'un goblin', ['v2'], ''),
            (r'\b[Oo]rco\b', 'un orco', ['v2'], ''),
            (r'[Ee]squeleto', 'un esqueleto de luz', ['v2'], ''),
            (r'Oráculo', 'el Oráculo', ['v2'], ''),
        ],
    },
    'cpp': {
        'project': '14674491267148198305',
        'region': 'La Ciudadela de los Artífices',
        'ambiente': 'en una ciudadela de relojeros e inventores, con torres de bronce, engranajes enormes, chispas eléctricas cian y talleres llenos de piezas',
        'ambientes': {
            '04-la-gran-biblioteca.md': 'en una biblioteca enorme con cúpula de bronce, estantes altísimos, cajas de piezas ordenadas y escaleras con engranajes',
            '05-el-taller-del-juego.md': 'en un taller de juegos mecánicos de la ciudadela, con tableros, autómatas chicos, engranajes y luces cian',
            '06-los-vitrales.md': 'en la torre más alta de la ciudadela, con vitrales de colores, engranajes de bronce y arcos eléctricos cian',
            '07-senda-linterna-magica.md': 'en una sala oscura de proyección de la ciudadela, con una linterna mágica, vidrios pintados, haces de luz de colores y engranajes',
        },
        'chars': [
            # Solo el cuerpo entero: los circulares de este proyecto llevan el nombre escrito y Stitch lo copiaría.
            # Bron y Gheco se generaron en este proyecto el 2026-10-11 desde sus fichas y sus imágenes (no estaban subidos).
            (r'\bBron\b', 'Bron', ['36fd6421d03b45329e15255c57bf1d96'], 'Bron es un mecánico grandote de 24 años, alto y ancho, con una llave inglesa cian al hombro.'),
            (r'Gheco|gecko', 'Gheco', ['8b96c262b47549dbb5a441fb463377a5'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            (r'\bTesla\b', 'Tesla', ['17568498787211306263'], 'Tesla es un muchacho de estatura mediana (1,75 m), delgado, de pelo en punta y visor cian.'),
            (r'\bLima\b', 'Lima', ['3741430dea15423a86d24bbd54d5c72f'], 'Lima es una chica chiquita (1,52 m), mucho más baja que los demás, con dos rodetes y una lupa de relojera en un ojo.'),
            (r'Maestra Art[ií]fice|[Ii]nspectora', 'la Maestra Artífice', ['4954292303660227400'], 'La Maestra Artífice es una mujer alta (1,72 m), delgada y erguida.'),
            (r'\bLyn\b', 'Lyn', ['bf450970bfd946e4b5f1d4fb29929adf'], 'Lyn es alta (1,74 m), atlética, de piernas de corredora, con UNA trenza rubia oscura.'),
            (r'\bOto\b', 'Oto', ['0dfaf599086548f48aeb6035b93e7ae7'], 'Oto es un cocinero grandote (1,90 m) y panzón, pelado, con un bigote enorme y gorro de cocinero.'),
            (r'Aut[oó]mata de Lat[oó]n', 'el Autómata de Latón', ['878a7317ad314d8b8d737f66e4a1a7fa'], ''),
            (r'Quimera', 'la Quimera de la Arena', ['1aeae621b76a4c9980a77db77057bb6c'], ''),
            (r'M[ií]mico', 'el Mímico del Bestiario', ['6098c0d9ddbe400b8440afc77b3c2b2f'], ''),
            (r'Kraken', 'el Kraken de los Contenedores', ['b3be0c4e051d41f8a974c672c19436f0'], ''),
            (r'Minotauro', 'el Minotauro del Laberinto', ['8fc81d5252ff497ea4ef620899035c67'], ''),
            (r'G[aá]rgola', 'la Gárgola de los Vitrales', ['5d77586f65474573b8727664c878f8ee'], ''),
            (r'Espectro', 'el Espectro de la Linterna', ['45d69362e68640d6ab6f9714fd564c2b'], ''),
        ],
    },
    'php': {
        'project': '12272294721581088244',
        'region': 'El Puerto de los Mensajeros',
        'ambiente': 'en un puerto de noche con muelles de madera, barcos, grúas, faroles, gaviotas y una torre con una campana, con luces violetas y cian',
        'ambientes': {
            '02-el-astillero-de-los-moldes.md': 'en un astillero del puerto, con galpones de madera, moldes de barcos colgados de las paredes, cascos a medio armar y faroles',
            '03-la-oficina-de-correos.md': 'en una oficina de correos dentro de una torre, con tubos de bronce que bajan del techo, casilleros de cartas, mostradores y lámparas violetas',
            '04-la-bodega-del-puerto.md': 'en una bodega de piedra bajo la torre del puerto, con galerías de estanterías llenas de fichas ordenadas, faroles cian y agua que se filtra',
            '05-el-faro.md': 'en un faro alto en la punta del muelle, con una escalera de caracol, palancas de bronce y una lámpara enorme, de noche junto al mar',
            '06-senda-de-la-arena.md': 'en una arena circular de arena rodeada de gradas, junto al puerto, con antorchas y un reloj de arena gigante',
            '07-senda-de-la-ciudadela.md': 'en una fortaleza de piedra clara sobre una colina junto al puerto, con salas ordenadas, estandartes lisos y faroles',
            '08-senda-de-los-mensajes-veloces.md': 'en un palomar de piedra junto al mar, con cientos de palomas mensajeras que entran y salen',
            '09-senda-del-escaparate.md': 'en una calle de tiendas del puerto con vidrieras de madera iluminadas, de noche',
        },
        'chars': [
            # Generados en este proyecto el 2026-10-11 (Nilo y Elefa desde sus imágenes oficiales; el resto, desde sus fichas).
            (r'\bNilo\b', 'Nilo', ['3defe2e1780843e09e4c04400943f0b8'], 'Nilo es un muchacho de 17 años, de estatura mediana (1,70 m) y delgado, con gorra de mensajero y bufanda violeta.'),
            (r'\bElefa\b', 'Elefa', ['ede888afd1934fa6a2d4853f2f4ef6b1'], 'Elefa es una elefanta enorme (2,60 m) erguida en dos patas, con armadura: le saca casi un metro a una persona.'),
            (r'Gheco|gecko', 'Gheco', ['bce6aece6b9c43939e86fd2b757679ad'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            (r'\bIara\b', 'Iara', ['5d09d4c2cd01468999e671616ec88913'], 'Iara es bajita (1,58 m): más baja que Nilo.'),
            (r'Ferm[ií]n|[Bb]odeguero', 'Fermín', ['fc1a64872e8e420ab4ca98a70c73800a'], 'Fermín es un anciano bajo y encorvado.'),
            (r'\bMarea\b|[Ff]arera', 'Marea', ['15758130c92349e88c7ca83c931fcae1'], 'Marea es una mujer alta (1,78 m) y fuerte: más alta que Nilo.'),
            (r'\bPico\b', 'Pico', ['3ddf2b48417d4bab8a5ef77b03ce4227'], 'Pico es una gaviota del tamaño de una gaviota real.'),
            (r'Sirena', 'la Sirena de los Tipos Débiles', ['c71b98ffb0bd4bc88ef712de0201884e'], ''),
            (r'G[oó]lem', 'el Gólem del Astillero', ['52cd0909808b46eea669353b03637714'], ''),
            (r'Gorgona', 'la Gorgona de los Formularios', ['14106957d3df4712bde2186067dece71'], ''),
            (r'Serpiente Marina', 'la Serpiente Marina de las Tablas', ['aac39a769d40417dbbbfd635d747c363'], ''),
            (r'Drag[oó]n del Faro', 'el Dragón del Faro', ['21bb239895d8460c9bfe93d2ea25d0b9'], ''),
            (r'Campe[oó]n Eterno', 'el Campeón Eterno', ['2a4dfe1f32224ac787f4af1606dbfc94'], ''),
            (r'Grifo', 'el Grifo de los Registros', ['c6db8bca36764764b7f36f1ec7f33751'], ''),
            (r'\bOrca\b', 'la Orca de los Mensajes', ['df4d58f03c7f4e7f9606b7015c18b890'], ''),
            (r'Hipocampo', 'el Hipocampo de las Vidrieras', ['ba8ec9a0f5044116baa84f06f72ed9d4'], ''),
        ],
    },
    'html': {
        'project': '9229721314509917104',
        'region': 'Los Talleres de los Vitrales',
        'ambiente': 'en un taller de vitralistas con ventanales de colores, ríos de plomo fundido, hornos y mesas llenas de bocetos y vidrios',
        'chars': [
            (r'\bIris\b', 'Iris', ['16228314456252100662', '16228314456252101368'],
             'Iris lleva UNA SOLA trenza gruesa, de costado, que le cae sobre un hombro (nunca dos trenzas), pelo castaño cobrizo con mechones de colores dentro de la trenza, anteojos redondos.'),
            (r'Tesela', 'Tesela', ['1156350282938354434', '1156350282938353708'],
             'Tesela e Iris son casi de la misma altura (Tesela apenas unos centímetros más alta).'),
            (r'Gheco|gecko', 'Gheco', ['11514129442070458985'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            # Subidos el 2026-10-10. Solo el cuerpo entero: los circulares llevan el nombre escrito y Stitch lo copiaría.
            (r'\bNora\b', 'Nora', ['e01c853235f1406f8ae015a41a3ddb13'],
             'Nora es ciega y alta, más alta que Iris; lleva túnica gris perla y un bastón blanco.'),
            (r'\bTeo\b', 'Teo', ['21a330a7f37f44ae88efae1965f5261c'],
             'Teo es un chico flaco y bajo para su edad, apenas más bajo que Iris, de pelo negro enrulado.'),
            (r'[ÁA]mbar\b', 'Ámbar', ['75ef2e33ad354037aab45fcd703d2d9e'],
             'Ámbar es una señora mayor, baja y redonda, más baja que Iris.'),
            (r'[Ss]lime', 'el Slime de las Etiquetas Huérfanas', ['66e80ef80f2647688427bfdec056c871'], ''),
            (r'[Oo]gro', 'el Ogro de la Cascada', ['ba4b3f1b293f43f4baa369df6491ff00'], ''),
            (r'[Oo]rco', 'el Orco del Desborde', ['7a8f59387a2545509da51e5bce46317f'], ''),
            (r'[Dd]rag[oó]n', 'el Dragón de los Talleres', ['6f9f122674eb41fa91eef6ca0a8a494c'], ''),
        ],
    },
    # D115: la Feria de las Luces está al lado de los Talleres; Nima, Lumina y Gheco ya estaban en el proyecto de HTML,
    # así que las escenas de JS van ahí. La gente nueva se dibujó el 2026-10-30 (ficha de cuerpo entero sobre el fondo
    # de la de Bruno); los de otros cursos (Nilo, Iara, Elefa, Pico, Nova, Axón), descritos desde sus imágenes oficiales.
    # Los actos I a III se hicieron en el proyecto de los Talleres; desde el 2026-11-11 (Acto IV) van a un proyecto
    # chico, porque en el grande cada pedido se cortaba por tiempo. Las hojas se subieron desde la web.
    'csharp': {
        'project': '9034180179663220768',
        'region': 'El Conservatorio de Do Sostenido',
        'cierre': 'Imagen solo de dibujo, sin escritura; telas, carteles, hojas y paredes lisos, sin runas ni símbolos mágicos.',
        'ambiente': 'en un conservatorio gótico de piedra lisa y oscura, de noche, con atriles de madera, velas, faroles y tubos dorados de órgano',
        'ambientes': {
            '06-proyectos.md': 'en un conservatorio gótico de piedra lisa y oscura, de noche; si el lugar es la Arena del Conservatorio, una arena redonda de piedra con gradas de madera, atriles alrededor y faroles; si es el Jardín de los Setos, un laberinto de setos verdes bien recortados con faroles; si es el taller de Don Cedro, un taller de luthier de madera cálida con violines colgados, papelitos pinchados en un clavo y velas',
            '05-la-boveda-y-la-ventanilla.md': 'en un conservatorio gótico de piedra lisa y oscura, de noche; si el lugar es la Bóveda, una bóveda de piedra con una puerta redonda de metal y engranajes de bronce, estantes con partituras enrolladas y faroles azules; si es la Ventanilla de Pedidos, una ventanilla de madera tallada con mostrador, un tubo de bronce para los pedidos y faroles',
            '04-el-archivo-mudo.md': 'en un conservatorio gótico de piedra lisa y oscura, de noche; si el lugar es el Archivo Mudo, un sótano de piedra debajo del archivo, con cajones polvorientos, estantes, velas, telarañas finas y faroles azules',
            '02-el-taller-de-instrumentos.md': 'en un conservatorio gótico de piedra lisa y oscura, de noche; si el lugar es el Taller de Instrumentos, un taller de luthier de madera cálida con mesas de trabajo, violines y chelos colgados, virutas, herramientas, faroles y velas',
            # Las Sendas cruzadas (2026-11-15): cada una en el lugar de la región que visita.
            '07-senda-el-teatro.md': 'en un teatro de títeres de feria, de noche, con un teatrito de madera de telón rojo, butacas de madera, títeres colgados, farolitos y guirnaldas de foquitos amarillos',
            '08-senda-el-golem.md': 'adentro de un gólem gigante de bronce con pátina verde, remaches y engranajes a la vista, con salas de palancas grandes, paredes de interruptores con luces cian y un enorme ojo redondo de cristal; luz cálida de bronce y cian',
            '09-senda-el-puerto.md': 'en la ventanilla de pedidos del conservatorio (una ventanilla de madera tallada con mostrador y un tubo de bronce) o, si el lugar es el muelle o el Puerto, en un puerto de noche con muelles de madera, barcos de vela, una torre de piedra con una campana de bronce y faroles violetas',
            '10-senda-el-arcade.md': 'en el taller desordenado de un chico inventor, de madera, con una máquina de arcade de madera a medio armar con una pantalla de lucecitas en grilla, herramientas y cables; si el lugar es la Feria de las Luces, un puesto de feria de pueblo europea antigua de noche con farolitos y banderines de colores lisos',
        },
        'chars': [
            (r'\bCeci\b', 'Ceci', ['6d9cb3583ce9486fa80bf873f9fecc59'], 'Ceci es una chica de 15 años, bajita, de pecas, con pelo cobrizo en dos rodetes chiquitos y un saco de banda BORDÓ con botones dorados, largo hasta los muslos, abotonado hasta el cuello.'),
            (r'\bClave\b', 'Clave', ['073d8d3f52ca458f9667e7bb00837445'], 'Clave es una mujer de 50, alta y muy derecha, con anteojos redondos dorados, rodete negro con una mecha blanca y capa negra.'),
            (r'\bBemol\b', 'Bemol', ['cd264829c3f4447ca0687617eae85633'], 'Bemol es un chico de 14, gordito, de piel morena, rulos negros, anteojos rectangulares y saco azul petróleo abotonado; lleva un tambor chico.'),
            (r'\bNilo\b', 'Nilo', ['55c53c1c0629482192ef2cf0e90c7370'], 'Nilo es un muchacho de 17 años, con gorra de mensajero y bufanda violeta.'),
            (r'\bNima\b', 'Nima', ['0f9fcc6dde3f450e96c11f25612bdfa3'], 'Nima tiene la piel morena oscura, una trenza negra alta y un saco de cuero negro largo hasta los muslos, cerrado del cuello hasta abajo.'),
            (r'\bBruno\b', 'Bruno', ['aa2b4f906be344918c60e9553fed907c'], 'Bruno es un chico de 12 años, de pelo castaño enrulado, con gorra ROJA al revés, chaleco rojo abotonado sobre camisa clara de mangas largas y pantalón marrón.'),
            (r'Gheco|gecko', 'Gheco', ['11514129442070458985'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            (r'[Ss]lime', 'el Slime Desafinado', ['652d3237f39c48e78bf22f6084d4a53c'], 'El Slime Desafinado es un slime verde brillante y gelatinoso, redondo, con dos ojos grandes un poco bizcos, boca torcida y notas musicales y puntitos flotando adentro.'),
            (r'\bCedro\b', 'Don Cedro', ['36d7ce935eee4cb68b62a43cd27b8ca9'], 'Don Cedro es un luthier de 70 años, bajito y algo encorvado, de barba blanca corta, anteojos redondos dorados y lápiz detrás de la oreja, con camisa crema arremangada, chaleco marrón, delantal largo de cuero con herramientas y pantalón gris.'),
            (r'[Qq]uimera', 'la Quimera de las Mil Partituras', ['e6b99aa8c3a94e2eb5db372ea53ff78b'], 'La Quimera es una criatura de caricatura hecha de partes de instrumentos: cabeza de león de bronce con melena de campanas de trompeta, cuerpo de hojas de partitura sin letras, alas de abanico de papel, patas de madera de violín y cola de cuerdas doradas.'),
            (r'[Dd]rag[oó]n del Conservatorio|\b[Dd]rag[oó]n enorme', 'el Dragón del Conservatorio', ['53fe4104aecd45698805b3820566eefd'], 'El Dragón del Conservatorio es un dragón de caricatura enorme hecho de partituras quemadas plegadas como escamas (papel liso, sin letras ni notas), con ojos de brasa naranja y el pecho que brilla como un horno, con una escama de bronce con forma de sostenido en el medio del pecho; imponente pero simpático, apto para chicos.'),
            (r'\b[Dd]uende\b', 'el Duende de la Ventanilla', ['fe731d813be14373aa5bfc8a45800bc4'], 'El Duende de la Ventanilla es un duende de caricatura chiquito y flaco, hecho de papel plegado color crema como origami (sin letras), con sombrero puntiagudo de papel, orejas puntiagudas, ojos ámbar, sonrisa traviesa y campanillas de bronce en el cinturón y en las puntas de los zapatos.'),
            (r'\b[Ll]iche\b', 'el Liche del Archivo Mudo', ['ed5644f71905434f8edd9abd2a805a3b'], 'El Liche es un liche de caricatura, alto y flaco, con una túnica larga y cerrada de color negro con una esclavina de páginas de papel en blanco sobre los hombros, capucha, cara de calavera redondeada y simpática con ojos de luz cian, guantes grises y un apagavelas de bronce.'),
            (r'[Hh]idra', 'la Hidra del Coro', ['aa188968c3a34b899e9d0907b91b9d23'], 'La Hidra del Coro es una hidra de caricatura con el cuerpo hecho de tubos dorados de órgano y cinco cabezas de cuello largo color marfil con adornos dorados, cada una con la boca abierta cantando; ojos expresivos, sin dientes filosos.'),
            (r'\bTano\b|sombrero de copa', 'Don Tano', ['5ee266e65e5242958dbe87a10b6d24c2'], ''),
            (r'\b[Oo]rcos?\b', 'el Orco del Desborde', ['7a8f59387a2545509da51e5bce46317f'], ''),
            (r'\b[Oo]gros?\b', 'el ogro de la Feria', ['93ecb5ea185a4d848ad0d9c87b381c4d'],
             'El ogro es grandote y simpático, de piel GRIS AZULADA (nunca verde), pelo naranja desgreñado, nariz grande y redonda, dos colmillitos de abajo y orejas chicas pegadas a la cabeza.'),
            (r'Hilv[aá]n', 'Hilván', ['8578289199410683918'], 'Hilván es un HOMBRE ADULTO alto y delgado, de cara adulta y amable, piel clara, pelo negro, chaleco de terciopelo VIOLETA abotonado sobre camisa clara de mangas largas, con hilos dorados en los dedos.'),
            (r'\bElefa\b|elefanta', 'Elefa', ['8578289199410684244'], 'Elefa es una elefanta enorme erguida en dos patas, con casco gris y violeta, armadura gris y violeta con sellos de lacre y un bastón coronado por un sello violeta.'),
            (r'\bPico\b|gaviota regordeta', 'Pico', ['8578289199410687036'], 'Pico es una gaviota blanca y gris, regordeta, con una mancha violeta en un ala, del tamaño de una gaviota de verdad.'),
            (r'Apuntador|[Ff]antasma transparente|figura fantasmal', 'el Apuntador Fantasma', ['814b91b44f2c4076b53ec4a7f4951ae3'], 'El Apuntador Fantasma es un fantasma viejo y flaco de luz celeste translúcida, con anteojitos, barbita blanca en punta, levita abotonada con moño y cola de fantasma en vez de piernas, del alto de un adulto.'),
            (r'Gaviota de Mil|gaviota gigante', 'la Gaviota de Mil Mensajes', ['dad381cb3fe74fb8979e92b57e6bcbd6'], 'La Gaviota de Mil Mensajes es una gaviota GIGANTE hecha de papeles y sobres en blanco arremolinados como plumas, con ojos de lacre violeta y pico amarillo de papel plegado; las cartas no tienen nada escrito.'),
            (r'\bGlitch\b|sprite roto', 'el Glitch del Arcade', ['b5de8f03dd87417d8d848ee84f184e68'], 'El Glitch del Arcade es un sprite de pixel-art roto, del alto de un gato: cabeza redonda con orejitas, cara verde con ojos de pixel brillantes y sonrisa traviesa, cuerpo verde y magenta, brazos cian, manos y pies naranjas, bordes deshilachados con filas de pixeles corridas y pixeles sueltos flotando; travieso, no malo.'),
            (r'\bNova\b', 'Nova', ['3353452561924702120'], 'Nova es una chica de unos 15 años que FLOTA a unos centímetros del piso, de pelo rubio dorado que flota como en el agua, ojos cian brillantes, capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada y botas con suela cian.'),
            (r'Bit Rebelde|bichito de luz roja', 'el Bit Rebelde', ['a69d87d5decc4dbba949bc4be9d7b5e0'], 'El Bit Rebelde es un bichito de luz roja MINÚSCULO, del tamaño de una moneda, con forma de interruptor (una perilla en la cabeza), patitas cortas y ojos de chispa.'),
            (r'\b[Tt]roll\b', 'el troll chiquito de feria', ['1d079c0700224221b55e0b9f9bb68949'],
             'El troll es chiquito, del alto de un nene de seis años: piel color musgo grisáceo, nariz de papa, pelo de paja y chaleco remendado (el de la izquierda en su referencia).'),
        ],
    },
    'javascript': {
        'project': '9229721314509917104',
        'region': 'La Feria de las Luces',
        'siempre': {'Nima': 'c1beb5a9084e4492b1d9fb759dd0eb35'},
        'cierre': 'Imagen solo de dibujo, sin escritura; telas, carteles y paredes lisos, sin runas ni símbolos mágicos.',
        'ambiente': 'en una feria de pueblo europea antigua, de noche, con carpas a rayas, banderines de colores lisos, faroles de vidrio y hierro, guirnaldas de foquitos amarillos, luciérnagas, puestos de madera y una calesita; nada oriental, sin carteles, sin máscaras ni símbolos pintados',
        'ambientes': {
            '02-la-avenida-de-los-faroles.md': 'en una avenida de feria de pueblo europea antigua, de noche, con faroles altos de hierro y vidrio a los dos lados, adoquines, guirnaldas y luciérnagas',
            '03-el-teatro-del-titiritero.md': 'en un teatro de títeres de feria, con telón de terciopelo violeta, escenario de madera con el fondo de tela lisa, títeres colgados y velas, de noche',
            '04-la-torre-de-las-flechas.md': 'en una torre de piedra lisa en el borde de una feria de pueblo europea antigua, sin neones ni carteles luminosos, con dianas, flechas de luz amarilla que cruzan el cielo nocturno y palomas',
            '05-el-taller-del-vidriero.md': 'en el taller abandonado de un vidriero, con vitrales de colores, mesas de vidrio, engranajes, una chimenea y luz de luciérnagas',
            '06-senda-escaparate-vivo.md': 'en una vidriera de los Talleres de los Vitrales armada en la avenida de la feria, con vidrios de colores, telas y faroles',
            '07-senda-palomar.md': 'en un palomar de madera junto a una ventanilla de correos del puerto, de noche, con palomas, sobres con sello violeta y faroles',
            '08-senda-archivo-de-sila.md': 'en el puesto de tiro de la feria convertido en archivo, con cajas de fichas de cartón, cintas y faroles',
            '09-senda-tablero-del-golem.md': 'en el teatro de títeres de la feria de noche, con un tablero de palancas de bronce y lucecitas ámbar, y chimeneas de bronce',
            '10-senda-puesto-de-tiro.md': 'en el puesto de tiro de la feria, con blancos redondos de colores lisos, patos de hojalata en riel, guirnaldas y faroles; sin máscaras ni símbolos pintados',
        },
        'chars': [
            # La segunda referencia es la escena de la calesita (R01-N03-P1): ahí la ropa salió cerrada; con la ficha sola, el modelo liviano a veces le deja la panza al aire.
            (r'\bNima\b', 'Nima', ['2fca95e351484814bbdeb8294f4c623b', 'c1beb5a9084e4492b1d9fb759dd0eb35'], 'Nima aparece UNA sola vez. Nima tiene la piel morena oscura y lleva un saco de cuero negro largo hasta los muslos, cerrado del cuello hasta abajo, que le tapa toda la cintura (si la chaqueta es corta, Stitch le deja la panza al aire).'),
            (r'Lumina', 'Lumina', ['bdf51a14044046ffbd08a31cec35773e'], 'Lumina es una luciérnaga enorme, del tamaño de una persona, que flota: un INSECTO de verdad, como en su referencia (seis patitas, antenas, coronita dorada, alas de vidrio y el abdomen que brilla amarillo); nada de hada ni de cuerpo de persona.'),
            (r'Gheco|gecko', 'Gheco', ['11514129442070458985'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            (r'\bBruno\b', 'Bruno', ['aa2b4f906be344918c60e9553fed907c'], 'Bruno es un chico de 12 años, de pelo castaño enrulado, con gorra ROJA al revés, chaleco rojo abotonado sobre camisa clara de mangas largas y pantalón marrón y zapatillas rojas.'),
            (r'\bTati\b', 'Tati', ['4ed7e467fe034ed48f852420a3cbebf3'], 'Tati es una chica de 11 años, bajita, de piel clara, dos coletitas oscuras con cintas amarillas, blusa verde, delantal amarillo y pollera marrón larga.'),
            (r'\bLucio\b', 'Lucio', ['edd2a5c8a13b42318521115982f1721c'], 'Lucio es un viejo flaco y alto.'),
            (r'\bSaeta\b', 'Saeta', ['ecbeb78a4f69490890b76c7a7da87384'], ''),
            (r'Hilv[aá]n', 'Hilván', ['3c08241be0d04d6cb8ddc5c8a8528ff1'], 'Hilván es un HOMBRE ADULTO alto y delgado, de cara adulta y amable, piel clara (les saca más de una cabeza a los chicos), pelo negro, chaleco de terciopelo VIOLETA abotonado sobre camisa clara de mangas largas (nunca abrigo largo ni camisa oscura).'),
            (r'Mirta', 'Doña Mirta', ['5e23bd2445d0489983d6634747e16bca'], 'Doña Mirta es petisa y redonda.'),
            (r'Bengala', 'Bengala', ['0cdbd18c90b04669bacd4d7eb03c96b0'], ''),
            (r'\bTano\b', 'Don Tano', ['5ee266e65e5242958dbe87a10b6d24c2'], ''),
            (r'Flaco|Ruiz', 'el Flaco Ruiz', ['57cf66ee01a24421aa8e420f3f7e6eb4'], 'El Flaco Ruiz es muy alto y muy flaco.'),
            (r'[Gg]oblin', 'el Goblin de la Coerción', ['28148316780045fbaf6f27a11549832e'], 'El Goblin es petiso, del alto de un chico de ocho años.'),
            (r'[Ff]antasma', 'el Fantasma Undefined', ['44bdd429ecd54a988b766b6b3ba8521d'], ''),
            (r'[ÉE]bano|T[ií]tere sin [Hh]ilos', 'Ébano', ['1cc135a27c12408e920b174fd77323be'], 'Ébano es un títere de madera del tamaño de una persona.'),
            # Los ogros de la Feria (orcos de feria): gris azulado y pelo naranja; verde, el modelo lo dibuja como Shrek.
            (r'\b[Oo](?:gro|rco)s?\b', 'el ogro de la Feria', ['93ecb5ea185a4d848ad0d9c87b381c4d'],
             'El ogro de la Feria es grandote y simpático, de piel GRIS AZULADA (nunca verde), pelo naranja desgreñado, nariz grande y redonda, dos colmillitos de abajo y orejas chicas pegadas a la cabeza.'),
            # «Un troll chiquito y gruñón» es una criatura de feria, no el jefe.
            (r'troll chiquito', 'el troll chiquito de feria', ['1d079c0700224221b55e0b9f9bb68949'],
             'El troll chiquito de feria es del alto de un nene de seis años: piel color musgo grisáceo, nariz de papa, pelo de paja y chaleco remendado (el de la izquierda en su referencia).'),
            (r'\b[Tt]roll\b(?! chiquito)|Respuestas Cruzadas', 'el Troll de las Respuestas Cruzadas', ['4997fb2d079a4e5f8d368df45f4caf0e'], 'El Troll mide dos metros y medio.'),
            (r'[Dd]rag[oó]n', 'el Dragón de los Fuegos Artificiales', ['e52542221e7f4053b78a2b7321ac844c'], ''),
            (r'Polilla', 'la Polilla de los Formularios', ['02a2e1327123409fafe7ed0ed5f2e78e'], 'La Polilla es del tamaño de un perro grande.'),
            (r'[Rr]at[oó]n|[Rr]atoncito', 'el Ratón de la Niebla', ['edba9f307a1c4351825086c4ba8c9dcd'], 'El Ratón es del tamaño de un gato.'),
            (r'Herrumbre', 'la Herrumbre', ['8a4b1435aad54333bc96d273832ba9f2'], ''),
            (r'Gran Pato|[Pp]ato de [Hh]ojalata', 'el Gran Pato de Hojalata', ['53b17af8346c460eac776430f6befe04'], 'El Gran Pato mide tres metros.'),
            (r'\bTeo\b', 'Teo', ['21a330a7f37f44ae88efae1965f5261c'], 'Teo es un chico flaco y bajo para su edad, de pelo negro enrulado.'),
            (r'\bNilo\b', 'Nilo', ['55c53c1c0629482192ef2cf0e90c7370'], 'Nilo es un muchacho de 17 años, con gorra de mensajero y bufanda violeta.'),
            (r'\bIara\b', 'Iara', ['515b0ecf86a04ebd86f6a60c73b44dba'], 'Iara es bajita (1,58 m).'),
            (r'\bElefa\b', 'Elefa', ['33c6f33a7cae4101bda5ec6e633da34d'], 'Elefa es una elefanta enorme (2,60 m) erguida en dos patas.'),
            (r'\bPico\b', 'Pico', ['83822874534548dfaab3da7f4de0cf74'], 'Pico es una gaviota del tamaño de una gaviota real (la de la izquierda en su referencia).'),
            (r'\bNova\b', 'Nova', ['abd7e3f07f164df3b76e1b3389780104'], 'Nova es una chica de 15 años que flota a unos centímetros del piso.'),
            (r'Ax[oó]n', 'Axón', ['83822874534548dfaab3da7f4de0cf74'], 'Axón es un gólem de bronce de cuatro metros (el de la derecha en su referencia).'),
        ],
    },
    'typescript': {
        # El Mirador de las Constelaciones (D115). Gheco, Nima, Elefa y Tesla: las oficiales que subió el docente (2026-11-18).
        'project': '7987528111863289727',
        'region': 'El Mirador de las Constelaciones',
        'cierre': 'Imagen solo de dibujo, sin escritura; carteles, papeles, pizarras y pantallas lisos, sin letras, números ni símbolos.',
        'ambiente': 'en un observatorio steampunk en la cima de una montaña, de noche, con latón, cobre, vapor, engranajes, faroles cálidos y un cielo lleno de constelaciones',
        'ambientes': {
            '00-curso.md': 'en el ascensor de vapor y la entrada del Mirador, un observatorio steampunk de latón en la cima de una montaña, de noche',
            '01-la-sala-de-las-figuras.md': 'en la Sala de las Figuras del Mirador, con vitrinas de vidrio llenas de figuras geométricas de latón, faroles y vapor',
            '02-los-moldes-de-estrellas.md': 'en la fundición del Mirador, debajo de la montaña, con una caldera de cobre, moldes de bronce en fila, carbón y brasas',
            '03-el-telescopio.md': 'en la torre del gran telescopio de latón del Mirador, con lentes, engranajes y el cielo estrellado por la ventana',
            '04-la-cupula.md': 'en la Cúpula del Mirador, con tableros de bronce, palancas, un tubo neumático de latón y el cielo abierto arriba',
            '05-el-atlas-del-vidriero.md': 'en la sala del Gran Planisferio del Mirador, con estrellas de vidrio en brazos de latón y un lienzo de vidrio ahumado',
            '06-senda-catalogo-de-estrellas.md': 'en la biblioteca del Mirador, con estantes de latón, cajas de fichas de cartón sin escritura y faroles',
            '07-senda-correo-neumatico.md': 'junto al tubo neumático del Mirador, con cápsulas de latón, caños, válvulas y vapor',
            '08-senda-fundicion-de-don-pendulo.md': 'en la fundición del Mirador, con la caldera grande, vías de vagonetas, un ascensor de jaula y engranajes',
            '09-senda-herramientas-del-calibre.md': 'en el taller de Rigel, con mesas de trabajo, herramientas de latón, cajones y engranajes',
            '10-senda-planisferio-vivo.md': 'bajo la cúpula del Planisferio, con constelaciones proyectadas en el techo y un lienzo de vidrio grande',
        },
        'chars': [
            (r'\bRigel\b', 'Rigel', ['169e526ab4394f6793be264a45ee772d'], 'Rigel aparece UNA sola vez. Es un chico de 16 años, flaco, de estatura mediana, con la ropa cerrada.'),
            (r'Astrea', 'Astrea', ['f12c34b10e3348159724c81fc31afe3b'], 'Astrea es una lechuza de verdad, más alta que una persona (nunca una mujer).'),
            (r'Fuelle', 'Fuelle', ['20837fe312b54dd19a0a612521802fe3'], 'Fuelle es un zorro mecánico del tamaño de un perro mediano.'),
            (r'Gheco|gecko', 'Gheco', ['10934227677483509139'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            (r'P[eé]ndulo', 'Don Péndulo', ['ea76e5e1acb34f2d86b92b72bae7c7fb'], 'Don Péndulo es bajo, muy viejo y encorvado: más bajo que Rigel.'),
            (r'[Ff]ogonera', 'la fogonera', ['14eb2a0086b54b6aa1c8c13eaffae6b7'], 'La fogonera es alta y fuerte, más alta que Rigel.'),
            (r'\bNima\b', 'Nima', ['2429561718569983230'], 'Nima tiene la piel morena oscura, una trenza negra alta y un saco de cuero negro largo hasta los muslos, cerrado del cuello hasta abajo.'),
            (r'\bElefa\b', 'Elefa', ['14525450941318787061'], 'Elefa es una elefanta enorme (2,60 m) erguida en dos patas, con casco gris y violeta, armadura gris y violeta con sellos de lacre y un bastón coronado por un sello violeta.'),
            (r'\bTesla\b', 'Tesla', ['9194223829305361546'], 'Tesla es un muchacho de estatura mediana (1,75 m), delgado, de pelo en punta y visor cian.'),
            (r'Camale[oó]n', 'el Camaleón Any', ['3ef2e8687fb248bcaf6dceb41131c565'], 'El Camaleón es del tamaño de un caballo.'),
            (r'Mant[ií]cora', 'la Mantícora de las Mil Formas', ['85ec12ecf5d147519f47d5900408187f'], 'La Mantícora es del tamaño de un león grande.'),
            (r'Cerbero|cabezas? de perro|aut[oó]mata de perro', 'el Cerbero de las Uniones', ['acc511e29a8246bc950c5e6d665c430b'], 'El Cerbero tiene TRES cabezas y es del tamaño de un caballo.'),
            (r'Espejismo', 'el Espejismo Null', ['2b8d2ea244614961af9abc08f0ca4dc9'], 'El Espejismo flota y es más alto que una persona.'),
            (r'Drag[oó]n', 'el Dragón de las Constelaciones Rotas', ['c7a6ee79775341149ee93afd824cac59'], 'El Dragón es enorme, llena la sala.'),
            (r'Polilla', 'la Polilla de Bronce', ['ca3f7924d9b34ab38cc35342706a1ab5'], 'La Polilla es del tamaño de un gato.'),
            (r'Falsificador|aut[oó]mata flaco', 'el Autómata Falsificador', ['dcbb76c9f7c644ecbf2f3dccfd29bd3c'], 'El Falsificador es más alto que Rigel y muy flaco.'),
            (r'G[oó]lem', 'el Gólem de Vapor', ['5d3be23188534cd3b1913b701e36e3ac'], 'El Gólem es enorme: le saca dos cuerpos a Rigel.'),
            (r'Urraca', 'la Urraca de Cobre', ['2ec1c615925a442dbf26480a8910de78'], 'La Urraca es del tamaño de un cuervo.'),
            (r'Eclipse', 'el Eclipse de Hierro', ['59e104212ce643648679da13dadaac50'], 'El Eclipse es un disco enorme que flota.'),
            (r'[Gg]oblin', 'un goblin', ['15f7f0e077fa4ed497fd35086a04e581'], 'El goblin de cuerda es chiquito, del tamaño de un gato parado.'),
            (r'[Ee]squeleto', 'un esqueleto', ['73b6b91cb4ca46f887951d66b5fa98a3'], 'El esqueleto de alambre es chiquito, del tamaño de un perro parado.'),
            (r'\b[Oo]gros?\b', 'un ogro', ['947320f99f644d0aa17b64ea0e605572'], 'El ogro de cuerda es del alto de un nene.'),
            (r'\b[Tt]rolls?\b', 'un troll', ['e427f19550794a4485ac9a564f90896f'], 'El troll de cuerda es del alto de un nene.'),
            (r'\b[Oo]rcos?\b', 'un orco', ['40e0c7d6a3684947bf1c0d93b226baa2'], 'El orco de cuerda es del alto de un nene.'),
        ],
    },
    'ingles': {
        # El piloto pasa en los Talleres: mismo proyecto que HTML, con Ada, Eco y el Borrón (generados el 2026-10-13).
        # Las otras temporadas usan el proyecto de su región con las hojas de Ada recreadas ahí (docs/ESCENAS.md):
        # Forjas (C, 12453694413360128121): Ada niña 4eb59d68037844c09f3cf2aafdd77cd4, Ada de 15 a94bdbb01fe44e2eb49eea421419838c.
        # Puerto (PHP, 12272294721581088244): Ada niña fd32dbcd41874f3ebedd1802bb364b76, Ada de 15 ec1abd3a409d48b58277a0408b62d043.
        # Ciudadela (C++, 14674491267148198305): Ada niña d78c472031ae4da8b564180cc607e12b, Ada de 15 888fedb546b049779bc0758f69293c42.
        'project': '9229721314509917104',
        'region': 'Los Talleres de los Vitrales',
        'ambiente': 'en un taller de vitralistas con ventanales de colores, ríos de plomo fundido, hornos y mesas llenas de bocetos y vidrios',
        'chars': [
            (r'\bAda\b', 'Ada', ['edd1d29108534e9084069b9aee2dd5f7'],
             'Ada es una nena de 11 años, chiquita y delgada, más baja que Iris, de pelo rojizo muy enrulado atado con un lápiz y pecas.'),
            (r'\bEco\b', 'Eco', ['f93aa620953b486f880158a75c8625ff'], 'Eco es un pajarito de tinta de luz del tamaño de un puño, redondo, con una sola pluma rulo.'),
            (r'Borr[oó]n', 'el Borrón', ['f8e0d66e911f46c2a908bf67c2850260'], 'El Borrón es una mancha de tinta del tamaño de un gato, de caricatura, simpática.'),
            (r'\bIris\b', 'Iris', ['16228314456252100662', '16228314456252101368'],
             'Iris lleva UNA SOLA trenza gruesa, de costado, que le cae sobre un hombro (nunca dos trenzas), pelo castaño cobrizo con mechones de colores dentro de la trenza, anteojos redondos.'),
            (r'Tesela', 'Tesela', ['1156350282938354434', '1156350282938353708'],
             'Tesela e Iris son casi de la misma altura (Tesela apenas unos centímetros más alta).'),
            (r'Gheco|gecko', 'Gheco', ['11514129442070458985'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            (r'\bNora\b', 'Nora', ['e01c853235f1406f8ae015a41a3ddb13'],
             'Nora es ciega y alta, más alta que Iris; lleva túnica gris perla y un bastón blanco.'),
            (r'\bTeo\b', 'Teo', ['21a330a7f37f44ae88efae1965f5261c'],
             'Teo es un chico flaco y bajo para su edad, apenas más bajo que Iris, de pelo negro enrulado.'),
        ],
    },
    'python': {
        # R01-N02 a R01-N05 ya estaban hechas en este proyecto y se bajaron el 2026-10-14.
        # Baldo, Sila, Maese Horas, el Ermitaño y la Copista se recrearon acá el 2026-10-14 desde sus hojas del proyecto
        # «Plataforma Educativa Web y Móvil» (Stitch solo toma referencias del mismo proyecto). La Hidra no tiene hoja.
        'project': '16828689365976730624',
        'region': 'El Valle de la Serpiente',
        'ambiente': 'en un valle de bosques y ruinas de piedra con musgo, ríos que brillan verde, faroles verdes y runas encendidas',
        'ambientes': {
            '02-objetos-errores.md': 'en la Gran Biblioteca del Valle, con estantes de piedra altísimos, libros encadenados, faroles verdes y runas',
            '03-iteracion-calidad.md': 'en la Torre del Reloj del Valle, con engranajes de piedra y bronce, péndulos, escaleras de caracol y faroles verdes',
        },
        'chars': [
            (r'\bMia\b', 'Mia', ['5963293020836080820'], 'Mia es bajita (1,55 m) y delgada.'),
            (r'\bTilo\b', 'Tilo', ['5696938930910017018'], 'Tilo es un chico bajo, flaco y fibroso, descalzo.'),
            (r'Ofidia', 'Ofidia', ['10928700517117951865'], 'Ofidia es muy alta (1,90 m) y esbelta: le saca más de una cabeza a Mia.'),
            (r'Gheco|gecko', 'Gheco', ['15690829756280996174'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            (r'Guardi[aá]n del Puente', 'el Guardián del Puente', ['13111980321235167624'], ''),
            (r'Archivista', 'el Archivista Corrupto', ['76f4476e7b8e459fa75b72cbe7906fbb'], ''),
            (r'G[oó]lem', 'el Gólem del Reloj', ['11d43dda059d4a2b8de8c6e1c8077d0c'], ''),
            (r'Gremio', 'la Maestra del Gremio de Artífices', ['af588d75f8504efc87b765ab32bb8a30'], ''),
            (r'[Cc]ocinera', 'la Cocinera de la Torre', ['0286d6c0514242c587dfedb64881bbd0'], ''),
            (r'\bBaldo\b', 'Baldo', ['f925f31b24ac4b8598b1374d62e6876a'], 'Baldo es bajito (1,40 m) y panzón: más bajo que Mia.'),
            (r'\bSila\b', 'Sila', ['8eeacad8568a434895102f9f0daeb8ed'], 'Sila es alta y elegante: más alta que Mia.'),
            (r'Maese Horas|\bHoras\b', 'Maese Horas', ['9d0c99c2a2564c4b8731a7b17bcdb4e1'], 'Maese Horas es bajo y de hombros anchos.'),
            (r'Ermita[ñn]o', 'el Ermitaño', ['b8cec726f0b74c688f0a3ac0a4165bf5'], 'El Ermitaño es de estatura mediana, enjuto, apoyado en su bastón.'),
            (r'Copista', 'la Copista', ['62ffc4e5c9ec406e8bd13ae8e2106c3a'], 'La Copista es alta y delgada: más alta que Mia.'),
        ],
    },
    'java': {
        # Las 76 primeras (R00 a R02-N09) ya estaban hechas en este proyecto y se bajaron el 2026-10-14.
        'project': '7393382501138179740',
        'region': 'El Imperio de las Clases',
        'ambiente': 'en una capital imperial de piedra oscura de noche, con vitrales dorados, faroles ámbar y líneas de circuito cian en las juntas',
        'ambientes': {
            '01-la-aduana-del-compilador.md': 'en la Aduana del Compilador, en la muralla del Imperio, de noche, con mostradores de piedra, sellos, pergaminos y faroles',
            '02-la-academia-de-los-moldes.md': 'en la Academia de los Moldes, con fraguas, moldes de bronce, maniquíes de práctica y un patio de armas',
            '03-los-archivos-imperiales.md': 'en los Archivos Imperiales, con estantes altísimos de fichas y pergaminos, escaleras y faroles',
            '04-las-corrientes-del-imperio.md': 'junto al río y los canales de la capital imperial, con esclusas, barcazas, ruedas de agua y una represa',
            '05-la-torre-del-arquitecto.md': 'en la Torre del Arquitecto, con mesas de planos, compases, tazas de café y ventanales altos',
            '06-senda-de-la-boveda-imperial.md': 'en la Bóveda Imperial, un subsuelo de piedra con tablas de registros talladas, cofres y candados',
            '07-senda-del-palacio-de-las-ventanas.md': 'en el Palacio de las Ventanas, con salones llenos de ventanas, marcos, paneles y botones de bronce',
            '08-senda-del-arcade-imperial.md': 'en un salón de juegos mecánicos del Imperio, con máquinas de arcade de madera y bronce y luces de colores',
            '09-senda-del-puerto-de-spring.md': 'en el puerto fluvial del Imperio, con muelles, grúas, mensajeros y cajas de envío',
        },
        'chars': [
            # Zed, Nadia, Kaffa y Gheco están subidos (imágenes oficiales); el resto se generó en el proyecto.
            (r'\bZed\b', 'Zed', ['5522991768613220027'], 'Zed es alto (1,80 m), delgado y fibroso.'),
            (r'\bNadia\b', 'Nadia', ['17346538076052872870'], 'Nadia es de estatura mediana, más baja que Zed, muy erguida.'),
            (r'\bKaffa\b', 'Kaffa', ['8221925489435297833'], 'Kaffa es alto, de hombros anchos, más alto que Zed.'),
            (r'Gheco|gecko', 'Gheco', ['7453549721618962721'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            (r'Escriba', 'el Escriba Jefe', ['b12044f03eb646dca40ac3c69a952478'], 'El Escriba Jefe es bajo, panzón y un poco encorvado.'),
            (r'Maestra de Moldes', 'la Maestra de Moldes', ['8bed9638b6a0475a9f697e8c247b0e30'], 'La Maestra de Moldes es alta y de hombros anchos.'),
            (r'Archivista', 'el Archivista Mayor', ['f64f0eb5f95045789403ea7d4bf54696'], 'El Archivista Mayor es alto y muy flaco, un poco encorvado.'),
            (r'Centinela', 'el Centinela de la Aduana', ['bfbc92368324406189a58eb3b9cdf7a7'], ''),
            (r'Espectro', 'el Espectro Nulo', ['b6fbf7c3ac4f46749c51da175e013dd8'], ''),
            (r'Leviat[aá]n', 'el Leviatán de los Datos', ['564ddbf63164488bb5e1a5660721fcfc'], ''),
            (r'Drag[oó]n', 'el Dragón del Imperio', ['3a3e7acaf4ab4cd390da27dcf3116c2a'], ''),
        ],
    },
    'videojuegos': {
        # Ciudad Arcadia (D126). Mismo proyecto que el Mirador: ahí están Gheco (oficial) y las Kiras que subió el docente
        # (el proyecto «Kira Game Designer Concept» es del editor nuevo de Stitch y el MCP no lo ve).
        'project': '7987528111863289727',
        'region': 'Ciudad Arcadia',
        'cierre': 'Imagen solo de dibujo, sin escritura; carteles, letreros de neón, pantallas y papeles sin letras, números ni símbolos.',
        'ambiente': 'en una ciudad de videojuegos de noche, con calles de neón violeta y cian, máquinas de juegos en las esquinas y atracciones de parque al fondo, sin apuestas ni casino',
        'ambientes': {
            '00-curso.md': 'en la entrada de una ciudad de videojuegos de noche: una boletería de neón, calles con máquinas de juegos apagadas, una vuelta al mundo y una montaña rusa quietas al fondo',
            '01-banco-de-pruebas.md': 'en el Banco de Pruebas: un galpón largo de taller con mesas llenas de pantallas chiquitas, cables, joysticks y piezas de máquinas de juegos, con luces de neón violeta y cian, de noche',
            '02-la-cancha-de-las-paletas.md': 'en la Cancha de las Paletas: un salón enorme con el piso pintado como una cancha de tenis de neón y, en el medio, la máquina de juegos más vieja de la ciudad (dos paletas y una pelota), de noche',
            '03-el-muro-de-ladrillos.md': 'en la plaza del Muro de Ladrillos: una plaza de noche con un paredón altísimo de ladrillos de vidrio de colores y, al pie, una máquina de juegos vieja de madera',
            '04-el-jardin-de-la-serpiente.md': 'en el Jardín de la Serpiente: un jardín escondido de noche, con canteros de flores de vidrio que brillan, caminitos de baldosas y, en el medio, una máquina de juegos vieja de madera',
            '06-la-pista-de-los-biplanos.md': 'en la Pista de los Biplanos: un hangar de madera de noche en las afueras de la ciudad, con biplanos de juguete con alas de tela colgados del techo, una pista larga de pasto afuera y, en el medio, una máquina de juegos vieja con un volante de avión',
            '07-el-tren-fantasma.md': 'en el Tren Fantasma: una estación vieja de noche y un túnel oscuro con un tren de madera pintado de violeta, faroles colgantes y, adentro del túnel, una máquina de juegos vieja con un laberinto azul en la pantalla; nada da miedo, es un paseo simpático',
            '09-la-caja-de-herramientas.md': 'en el Banco de Pruebas de Arcadia, de noche: un galpón de taller con luces de neón violeta y cian, mesas con pantallitas y, en el medio, un gran cajón de madera del Vidriero lleno de cajoncitos con etiquetas (sin letras legibles), al lado de una máquina de juegos',
            '08-la-montana-rusa.md': 'al pie de la Montaña Rusa: una montaña rusa de madera altísima al atardecer, con rieles rojos que suben hasta las nubes, banderitas en cada curva, plataformas de madera y, al pie, una máquina de juegos vieja con un botón grande y redondo para saltar',
            '10-pong-para-dos-compus.md': 'en el fondo de la Cancha de las Paletas, de noche: dos máquinas de juegos gemelas en las dos puntas de un salón largo con el piso pintado como una cancha de neón, unidas por un cable que brilla y corre por el piso, y la máquina vieja de madera oscura del Campeón Invicto al costado',
            '11-el-castillo-del-vidriero.md': 'adentro del Castillo del Vidriero, de noche: salones y pasillos de vidrio de colores que siguen y siguen, piso de baldosas de vidrio, paredes de vitral con bordes de plomo y, al fondo, una puerta redonda de vitral con diez huecos',
            '05-la-torre-que-no-para.md': 'al pie de la Torre que no para: una torre altísima de noche, hecha de bloques de colores apilados, que se pierde entre las nubes, con bloques que caen despacio desde arriba y, al pie, una máquina de juegos vieja de madera con la pantalla angosta y alta',
        },
        'chars': [
            (r'\bKira\b', 'Kira de Arcadia', ['15682724029684616970'], 'Kira es una chica joven de estatura mediana, delgada, con la ropa cerrada y SIEMPRE con UN SOLO brazal de control de juego (cruz, botones y palanquita), en el antebrazo izquierdo, como en su hoja; el antebrazo derecho, sin nada.'),
            (r'\bArcadia\b', 'Arcadia', ['efb10edd28fd4699932a55b33f87d88b'], 'Arcadia es una mujer adulta, un poco más alta que Kira, con el mono mostaza de MANGAS LARGAS y el chaleco negro cerrados.'),
            (r'Doña Ficha', 'Doña Ficha', ['f96862195ad64ac2bc97f9b90f4af2d4'], 'Doña Ficha es una señora mayor, bajita y redonda, más baja que Kira.'),
            (r'Campeón Invicto|del Campeón', 'el Campeón Invicto', ['91ec10cbb0bb4b55a1bd331740e76815'], 'El Campeón Invicto es una máquina de juegos enorme de madera, más alta que Arcadia.'),
            (r'Muro Gruñón|El Muro\b', 'el Muro Gruñón', ['818b2e4d39a341e1b9154b8ec4c2fa8d'], 'El Muro Gruñón es un paredón vivo de ladrillos de vidrio de colores, con ojos y cejas, mucho más alto y ancho que Arcadia.'),
            (r'Serpiente Jardinera', 'la Serpiente Jardinera', ['f362c3dd3ea94a2a8e11303b304f10c0'], 'La Serpiente Jardinera es una serpiente de luz enorme y amable, enroscada, mucho más alta que Arcadia.'),
            (r'Torre que no para|la Torre\b', 'la Torre que no para', ['39c6d347d7f840da93ee006187350165'], 'La Torre que no para es un gigante bonachón de bloques de vidrio de colores, altísimo: le saca tres veces la altura a Kira; ojos de ventana medio dormidos y una pieza en T que gira arriba de la cabeza como sombrero.'),
            (r'Nodriza', 'la Nave Nodriza', ['61c9042faf6b4e258b36bfc6acd74e93'], 'La Nave Nodriza es un dirigible de juguete enorme, del tamaño de una casa, hecho de retazos de tela de colores, con dos ojos de buzo redondos y una sonrisa en la proa, dos hélices atrás y abajo una canasta de mimbre con globos rojos y dos regaderas: es una NAVE, no una persona ni un animal.'),
            (r'[Cc]uatro [Ff]antasmas|[Ff]antasmas? (rojo|rosa|celeste|naranja|redondos?|azules)|[Ll]os fantasmas|[Ll]a fantasma', 'los Cuatro Fantasmas', ['6d42f0fe2dfb492f9922e861225a55f9'], 'Los Cuatro Fantasmas son cuatro fantasmitas redondos como burbujas translúcidas (rojo, rosa con moño, celeste y naranja), con sombrero de copa y guantes blancos, una colita de niebla en vez de piernas, cada uno del tamaño de una pelota de playa; simpáticos y educados, nada de miedo; diseño original, NO los de ningún juego conocido.'),
            (r'Robot Maestro|[Rr]obot gris', 'el Robot Maestro', ['f8b7712097a14d50942a88463ca2a2c1'], 'El Robot Maestro es un robot enorme y redondeado, el doble de alto que Arcadia, gris claro con remaches, cabeza de cúpula, ojos dorados, bigote de tornillos de bronce y moño rojo: un profesor bonachón; es un ROBOT, no una persona.'),
            (r'Latita|robotito de lata', 'Latita', ['35103ff98de04bb9a36a0419a99ff4b6'], 'Latita es un robotito de lata turquesa del tamaño de un gato, con ojos redondos blancos que brillan, una antena con resorte, botitas marrones y un cañoncito de burbujas en un brazo.'),
            (r'Guardián de Vidrio|[Ee]statua (enorme )?de vidrio|[Ee]statua de vidrio enorme', 'el Guardián de Vidrio', ['617b52c7975145fd9e29b72bfc752b65'], 'El Guardián de Vidrio es una estatua viva de vidrio transparente con bordes de plomo como un vitral, alta como dos Kiras, con ojos de vidrio azul oscuro y una luz cálida adentro del pecho (naranja cuando se enoja); solemne, nunca malo.'),
            (r'Gheco|gecko', 'Gheco', ['10934227677483509139'], 'Gheco es un gecko DIMINUTO, del largo de la mano de Kira (UN SOLO gecko en la escena), exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con lente redondo y visor holográfico al costado, sin manchas.'),
            (r'[Gg]litch|bicho pixelado', 'el Glitch', ['3fc790eaa72749f19625c488f35503b4'], 'El glitch es chiquito, como un gato.'),
            (r'Fantasma del Fotograma|copias desfasadas', 'el Fantasma del Fotograma', ['3fc790eaa72749f19625c488f35503b4'], ''),
            (r'Atraviesaparedes|criatura translúcida', 'el Atraviesaparedes', ['3fc790eaa72749f19625c488f35503b4'], 'El Atraviesaparedes es chiquito, del tamaño de una pelota.'),
            (r'Bucle Eterno|aro de luz con ojitos', 'el Bucle Eterno', ['3fc790eaa72749f19625c488f35503b4'], ''),
            (r'Gran Fuga', 'la Gran Fuga de Texturas', ['f2c2411220c44c0b98cf8f7ca29350ec'], 'La Gran Fuga de Texturas es una nube de humo violeta ENORME con forma de ficha redonda (un disco grueso con borde), más grande que Arcadia, con ojitos golosos, una sonrisa pícara, una lengua de humo violeta y una servilleta blanca de babero; adentro le giran fichas doradas robadas y retazos de colores. Golosa, nunca da miedo.'),
            (r'(?<!Gran )Fuga de Texturas', 'la Fuga de Texturas', ['3fc790eaa72749f19625c488f35503b4'], ''),
        ],
    },
    'react': {
        # Prismalia, la Ciudad de Neón (D132, docs/historias/react.md). Vex cambia por rama: cada rama la muestra con el
        # aspecto ganado al final de la anterior (R02 todavía es solo la cabeza), como dicen los #### Imagen; las Sendas,
        # como las describen (S01-S02 con el traje, S03-S04 con la capa). Cada hoja vale solo en sus archivos (5.º elemento).
        'project': '3341349858880405501',
        'region': 'Prismalia',
        'cierre': 'Imagen solo de dibujo, sin escritura; carteles de neón, pantallas y papeles con figuras geométricas, sin letras, números ni símbolos.',
        'ambiente': 'en Prismalia, una ciudad flotante de noche más alta que las nubes, con torres de vidrio de vitral atravesadas por tubos de neón celeste y violeta, pasarelas de luz y carteles de neón con figuras geométricas',
        'ambientes': {
            '00-curso.md': 'en el taller de un vidriero en lo alto de una torre de vidrio, de noche, con mesas de trabajo, piezas de vitral de colores, herramientas y tubos de neón celeste y violeta',
            '01-la-aduana-de-los-contratos.md': 'en un galpón de vidrio de noche con cintas que llevan cajas de luz de un lado al otro, compuertas de cristal y tubos de neón celeste y violeta',
            '02-los-talleres-de-piezas.md': 'en unos talleres de vidrio de noche, con hornos de vidrio encendidos, mesas llenas de piezas de vitral de colores que encastran unas en otras y vitrinas',
            '03-las-avenidas-de-carteles.md': 'en una avenida de noche entre torres de vitral, llena de carteles de neón con figuras geométricas, pasarelas de luz y tranvías de luz',
            '04-el-nucleo-prisma.md': 'en una plaza de noche junto a una gran esfera de luz dentro de una cúpula de cristal, de la que salen hilos de neón hacia toda la ciudad',
            '05-las-antenas-del-borde.md': 'en el borde de una ciudad flotante, de noche, lleno de antenas de vidrio y platos de luz, con un mar de nubes y una aurora celeste y violeta detrás',
            '06-la-torre-del-vidriero.md': 'en una torre de vitral altísima, de noche, con salones de vidrio, escaleras de luz y carteles de neón rotos amontonados',
            '07-el-muelle-de-los-espejos.md': 'en un muelle de espejos al borde de una ciudad flotante, de noche, con escaleras de espejo que bajan hacia un mar de nubes y, a lo lejos, islas',
            '08-senda-tablero-de-arcadia.md': 'en un salón de juegos de vidrio de noche, con máquinas de luz, mesas de juego y carteles de neón con figuras geométricas, entre torres de vitral',
            '09-senda-arcade-de-luz.md': 'en un salón de juegos de vidrio de noche, con máquinas de luz, pantallas con figuras de colores y carteles de neón con figuras geométricas',
            '10-senda-invernadero-de-cristal.md': 'en un invernadero de domo de vidrio en la terraza más alta de una ciudad de cristal, de noche, con plantas de vidrio que brillan (un helecho de prisma, una rosa de vitral, una orquídea de neón, un cactus de cuarzo)',
            '11-senda-estacion-de-tranvias.md': 'en una estación de tranvías de luz de noche: un andén largo de vidrio con tranvías rojos, azules, verdes y violetas y un tablero enorme de salidas colgado del techo, con figuras de colores en vez de letras',
            '12-senda-almacen-de-los-faroles.md': 'de noche, en un galpón de vidrio ámbar del barrio viejo de una ciudad de neón, con estantes altísimos llenos de faroles encendidos',
        },
        'chars': [
            (r'\bVex\b|androide', 'Vex 1 (cabeza)', ['365a8a59eb75427098312d1b84c5e4eb'], 'Vex es una androide adolescente de vitral (cara de paneles de vidrio celeste y violeta, pelo corto de fibras de luz violeta, ojos cian): en esta parte de la historia es SOLO UNA CABEZA, sin cuello largo ni cuerpo, que se apoya en una base redonda de vidrio o en un carrito. Nunca le dibujes cuerpo.', ('00-curso.md', '01-la-aduana-de-los-contratos.md', '02-los-talleres-de-piezas.md')),
            (r'\bVex\b|androide', 'Vex 2 (torso)', ['aa2d9ab6409b4f4c993298af2b894fbe'], 'Vex es una androide adolescente de vitral (cara de paneles de vidrio celeste y violeta, pelo corto de fibras de luz violeta, ojos cian), con la chaqueta negra cerrada de cuello alto y el hueco rectangular VACÍO en el pecho. En esta parte tiene cabeza, torso y brazos (de vidrio), y de la cintura para abajo una columna de vidrio sobre una base redonda: SIN piernas.', ('03-las-avenidas-de-carteles.md',)),
            (r'\bVex\b|androide', 'Vex 3 (piernas)', ['3faaca72e7dc48eda7c10070b4fa16b9'], 'Vex es una androide adolescente de vitral (cara de paneles de vidrio celeste y violeta, pelo corto de fibras de luz violeta, ojos cian), con la chaqueta negra cerrada de cuello alto y el hueco rectangular VACÍO en el pecho. En esta parte ya tiene piernas (pantalón negro y botas) y camina; SIN luz en el estómago.', ('04-el-nucleo-prisma.md',)),
            (r'\bVex\b|androide', 'Vex 4 (núcleo)', ['7ab5cc53b01f4975845e2ff8c3bb8a2e'], 'Vex es una androide adolescente de vitral (cara de paneles de vidrio celeste y violeta, pelo corto de fibras de luz violeta, ojos cian), con la chaqueta negra cerrada de cuello alto y el hueco rectangular VACÍO en el pecho. En esta parte tiene cuerpo entero y, en el estómago, el Núcleo: un ovillo de luz blanca y dorada.', ('05-las-antenas-del-borde.md',)),
            (r'\bVex\b|androide', 'Vex 5 (traje)', ['0abd3e4534134c639f06321fef6e3ab1'], 'Vex es una androide adolescente de vitral (cara de paneles de vidrio celeste y violeta, pelo corto de fibras de luz violeta, ojos cian), con la chaqueta negra cerrada de cuello alto y el hueco rectangular VACÍO en el pecho. En esta parte tiene el traje entero con todas las líneas de neón celeste encendidas y el Núcleo de luz en el estómago.', ('06-la-torre-del-vidriero.md', '08-senda-tablero-de-arcadia.md', '09-senda-arcade-de-luz.md')),
            (r'\bVex\b|androide', 'Vex 6 (capa)', ['0a0aca7541074b898710384227fb986b'], 'Vex es una androide adolescente de vitral (cara de paneles de vidrio celeste y violeta, pelo corto de fibras de luz violeta, ojos cian), con la chaqueta negra cerrada de cuello alto y el hueco rectangular VACÍO en el pecho. En esta parte tiene el traje encendido, el Núcleo de luz en el estómago y una capa larga de hilos de neón celeste y violeta.', ('07-el-muelle-de-los-espejos.md', '10-senda-invernadero-de-cristal.md', '11-senda-estacion-de-tranvias.md', '12-senda-almacen-de-los-faroles.md')),
            (r'\bJexa\b|[Mm]edusa', 'Jexa', ['bab24eea537c4ddb807ef90349192b5d'], 'Jexa es una medusa ENORME de cristal violeta translúcido con borde cian, del tamaño de una casa, que flota en el cielo; sus tentáculos son hilos de neón.'),
            (r'\bZus\b', 'Zus', ['df8b48887f9149b28565757b6b3529dc'], 'Zus es un dron redondo chiquito, del tamaño de una pelota, con UNA hélice arriba y UN ojo ámbar: es una máquina, no una persona.'),
            (r'\bVatio\b', 'Vatio', ['7c1c43440b6e4733b1b9962ae35b524c'], 'Vatio es un lince de vidrio con vetas de neón celeste, del tamaño de un perro mediano.'),
            (r'\bChispa\b', 'Chispa', ['c2812a7fe8bd45cfa84b7932f6b25ba5'], 'Chispa es un lince de vidrio cachorro, más chico que Vatio, con vetas naranjas.'),
            (r'\bOhm\b', 'Ohm', ['2aab838f89884b139cbbf60f2b2b54ee'], 'Ohm es un robot viejo de latón, bajito (más o menos del alto de una mesa), con UN SOLO ojo redondo ámbar como una cámara, ruedas en vez de pies y una escoba de luz.'),
            (r'\bFlux\b', 'Flux', ['d7366b55101841b79d7af6851de992ea'], 'Flux es un muchacho flaco de unos 20 años, más alto que Vex.'),
            (r'\bOnda\b', 'Onda', ['dee2312f74ed4421a17a68f9b3b4173d'], 'Onda es una chica humana de unos 16 años, de la altura de Vex, con manos de persona (no de vidrio).'),
            (r'\bLía\b', 'Lía', ['ba61f8ca51034719b51c2e89d5aa1bf0'], 'Lía es una chica de 12 años, más baja que Vex.'),
            (r'\bTomi\b', 'Tomi', ['12e263d465b94f92a0d844cf71b5d5c6'], 'Tomi es un chico de 11 años, más bajo que Vex.'),
            (r'\bBru\b', 'Bru', ['6c940974a4cd4de7a5d6968775e7ffcd'], 'Bru es un nene de 8 años, el más chico, le llega a Vex al pecho.'),
            (r'Lumen', 'la señora Lumen', ['0b4f949f455c4f2b9c48ff2ab487f6aa'], 'La señora Lumen es una señora mayor, un poco más baja que Vex.'),
            (r'\bAmancio\b|perro guía', 'Amancio', ['797ee554d5584388873c0046d3544499'], 'Amancio es un señor mayor robusto, de bigote canoso, con boina, anteojos oscuros redondos y bastón blanco, y a su lado su perro guía de cristal con arnés.'),
            (r'\bBrizna\b', 'Brizna', ['7430d9fb50de460e9dd77b8f628b0f38'], 'Brizna es una mujer de unos 40 años, más alta que Vex.'),
            (r'\bCarmela\b', 'Carmela', ['5750c6e8d96c4e86995a68d4250fcb35'], 'Carmela es una señora de unos 60 años, de la altura de Vex, con su gorra de jefa con una franja de luz.'),
            (r'\bTesela\b', 'Tesela', ['17601211273450681676'], 'Tesela es una mujer de 22 años (pelo corto tornasolado, monóculo, sobretodo largo negro), sin cola.'),
            (r'\bArcadia\b', 'Arcadia', ['17601211273450682874'], 'Arcadia es una mujer adulta, más alta que Vex, con el mono mostaza de MANGAS LARGAS y el chaleco negro cerrados.'),
            (r'\bElefa\b', 'Elefa', ['17601211273450683376'], ''),
            (r'Gheco|gecko', 'Gheco', ['17601211273450684072'], 'Gheco es un gecko DIMINUTO, del largo de una mano (UN SOLO gecko en la escena), exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con UN SOLO lente redondo y un visor holográfico chico al costado, sin manchas.'),
            (r'[Ee]spectro', 'el Espectro del any', ['205466494af84b6ebf1b09b54cb5ce8f'], 'El Espectro es un fantasma de vidrio empañado sin forma fija, un poco más alto que Vex; nada de miedo.'),
            (r'Ladrón de Vidrios', 'el Ladrón de Vidrios', ['c974f3c679d6428fa3d26b65650745b7'], 'El Ladrón de Vidrios es una sombra flaca sin cara, más alta que Vex, con capucha de humo y guantes de neón violeta (DOS manos, un guante en cada una).'),
            (r'Bestia del Parpadeo', 'la Bestia del Parpadeo', ['9aca00753ec74dfeb0c22b4b39115551'], 'La Bestia del Parpadeo es un cartel enorme y vivo, el triple de alto que Vex, con ojos de estática y una boca de vidrio rajado; sin ningún vehículo.'),
            (r'Gemelo de Espejo', 'el Gemelo de Espejo', ['97072af7d3c040c68194c48f40fd619b'], 'El Gemelo de Espejo es idéntico a Vex pero con un brillo plateado de espejo.'),
            (r'Drones Sin Señal|enjambre', 'los Drones Sin Señal', ['39f8577b7532447cbcf04c3142b73ad4'], 'Los Drones Sin Señal son cientos de drones chiquitos de vidrio que juntos forman un enjambre con forma de pájaro, mucho más grande que Vex.'),
            (r'Dragón de Neón', 'el Dragón de Neón', ['db9c6f0d4f9b425e81caf5b8970df456'], 'El Dragón de Neón es enorme, armado con carteles de neón rotos; apto para chicos, sin sangre.'),
            (r'Fundido', 'el Fundido', ['5497b8cad0504421b4e2250f1965e509'], ''),
            (r'Escarcha', 'la Escarcha', ['1c58370e423041e19f1d22f3c1ff46b4'], 'La Escarcha es un espíritu de hielo con forma de mujer alta, más alta que Vex, con la ropa cerrada.'),
            # La Senda S05 (el Almacén de los Faroles): sus hojas están en el proyecto V2 (stitch2.json).
            (r'Herminia', 'Herminia', [], 'Herminia es una mujer de unos 55 años, robusta, de la altura de Vex, con UN lápiz de luz en el rodete y el overol bordó cerrado.'),
            (r'Fausto', 'Fausto', [], 'Fausto es un muchacho de 17 años, flaco, apenas más alto que Vex.'),
            (r'Falsario', 'el Falsario', [], 'El Falsario es una figura hecha de hojas de papel azul oscuro, sin cara, con un sello chico por sombrero; simpático, nada de miedo.'),
            (r'Tranvía Fantasma', 'el Tranvía Fantasma', ['eadd32354d064927a337e5c329ce73e8'], 'El Tranvía Fantasma es un tranvía antiguo de UN solo vagón hecho de niebla plateada: es un VEHÍCULO, sin cara ni ojos.'),
            (r'[Gg]litch', 'el Glitch', ['17601211273450680478'], 'El Glitch es chiquito, como un gato.'),
        ],
    },
    # La Encuadernadora (D143, docs/historias/git.md). En «Escenas Arcadia (cuenta 2)»: ya están ahí las hojas de Gheco,
    # Mia y Kira que subió el docente. Las que faltan se hacen con los pedidos de docs/escenas-git.md; los ids van acá.
    'git': {
        'project': '16785161260827782111',
        'region': 'La Encuadernadora',
        'cierre': 'Imagen solo de dibujo, sin escritura; hojas, libros, etiquetas y sobres con rayitas y manchas de tinta, sin letras, números ni símbolos.',
        'ambiente': 'en un taller de encuadernación en un sótano de piedra, de noche, con estantes de libros hasta el techo, velas, prensas de madera, carretes de hilo y una mesa grande de trabajo',
        'ambientes': {
            '02-entre-varios.md': 'en un taller de encuadernación de piedra con una ventana grande que da a un muelle de madera sobre el agua, de noche, con botes, faroles y un faro a lo lejos',
        },
        'chars': [
            (r'Colof[oó]n', 'Colofón', [], 'Colofón es un tejón en dos patas, bajo (1,30 m) y panzón, como en su hoja: camisa gris abotonada y delantal de cuero hasta las rodillas.'),
            (r'Gheco|gecko', 'Gheco', ['10886039249749632954'], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: mascota FLACA y ALARGADA, aguamarina claro y liso, antiparras de UN SOLO lente redondo y, sobre el otro ojo, un visor holográfico chico rectangular; cola larga y fina.'),
            (r'\bAda\b', 'Ada', [], 'Ada es una chica de 11 años, chiquita y delgada, con capa CORTA azul petróleo, buzo crema cerrado y los anteojos redondos colgando del cuello.'),
            (r'\bMia\b', 'Mia', ['10886039249749633172'], ''),
            (r'\bKira\b', 'Kira', ['2350041792157002902'], ''),
            (r'\bBron\b', 'Bron', [], 'Bron es un mecánico grandote de 24 años, alto y ancho: el más grande de todos.'),
            (r'[Pp]olilla', 'la Polilla del Olvido', [], 'La Polilla es gris y peluda, con alas de hojas de papel viejo; melancólica, nunca da miedo.'),
            (r'Nudo Ciego|criatura enorme hecha de sogas', 'el Nudo Ciego', [], 'El Nudo Ciego son sogas de barco mojadas y enredadas, sin cara.'),
        ],
    },
    # La Central (D142, docs/historias/node.md). Se genera con stitch2.py: las hojas están en stitch2.json.
    'node': {
        'project': '9319469543672046950',
        'region': 'la Central',
        'cierre': 'Imagen solo de dibujo, sin escritura; papeles, fichas, carteles y tableros con rayitas, colores y luces, sin letras, números ni símbolos.',
        'ambiente': 'en una ciudad subterránea de pasillos de cobre viejo, con miles de cables, lámparas verdes y un tablero de operadora enorme',
        'ambientes': {
            '02-express.md': 'en una estación de tren subterránea de cobre y bronce, con andenes, vagones de bronce, vapor verde y lámparas verdes, dentro de una ciudad llena de cables',
            '03-la-base.md': 'en un archivo subterráneo inmenso, con estantes y cajones de hierro oscuro hasta el techo, manijas de cobre, hilos de cobre y lámparas verdes',
            '04-la-aduana.md': 'en una aduana subterránea de cobre, con mostradores de madera, balanzas, cintas de paquetes y lámparas verdes, dentro de una ciudad llena de cables',
            '05-las-dos-puertas.md': 'en un pasillo largo de cobre que termina en dos puertas altas de bronce, con cables en el techo y lámparas verdes',
            '06-el-ultimo-vagon.md': 'en la ciudad subterránea de cobre llena de cables, con un tren de bronce listo para salir por un túnel, vapor verde y lámparas verdes',
            '07-senda-examenes.md': 'en una biblioteca subterránea redonda, de piedra y cobre, con estantes altos, pilas de hojas y lámparas verdes',
        },
        'chars': [
            (r'\bNima\b', 'Nima', [], 'Nima es una mujer de 20 años, alta, de piel morena oscura, trenza negra alta, campera negra cerrada hasta el cuello con líneas de neón amarillo y auriculares de bronce.'),
            (r'Telma', 'Telma', [], 'Telma es un PULPO enorme color cobre viejo, del tamaño de un escritorio grande, con ocho brazos, ventosas verdes, chaleco verde y auriculares de bronce: un animal, no una persona.'),
            (r'\bRulo\b', 'Rulo', [], 'Rulo es un chico de 13 años, flaquito, le llega a Nima al hombro.'),
            (r'Contestador', 'el Contestador', [], 'El Contestador es una cajita de metal gris del tamaño de un velador, con un parlante por boca y dos bracitos de alambre: una máquina, sin cara ni ojos.'),
            (r'Quirque', 'Quirque', [], 'Quirque es un armadillo en dos patas, bajito (1,10 m: le llega a Nima a la cintura), con gorra y saco azules.'),
            (r'Perpetua', 'Perpetua', [], 'Perpetua es una tortuga gigante, del tamaño de un auto chico, con cajoncitos en el caparazón: un animal en cuatro patas.'),
            (r'[Oo]gro enorme|[Ee]l ogro', 'el Ogro de la Cinta', [], 'El Ogro es gigante, del alto de dos vagones, verde musgo y bonachón.', ('02-express.md',)),
            (r'Falsario, sin máscaras|Evaristo', 'Evaristo', [], 'Evaristo es un hombre flaco de unos 60 años, canoso, de cara amable, sin ninguna máscara.'),
            (r'Falsario(?!, sin)|silueta alta con máscara|silueta de traje gris', 'el Falsario', [], 'El Falsario es un hombre alto y delgado, de traje gris cerrado, guantes blancos y una máscara de papel blanco que le tapa toda la cara.'),
            (r'Nicanora', 'Nicanora', [], 'Nicanora es una osa hormiguera en dos patas, de hocico larguísimo y fino, un poco más baja que Nima.'),
            (r'Doblefondo', 'Doblefondo', [], 'Doblefondo es un goblin verde bajito (1,10 m), de bigote finito y saco a cuadros.'),
            (r'Quién|[Pp]orteros? de bronce|[Ee]l portero|los porteros|dos porteros|cada una con su portero', 'Quién', [], 'Quién es una estatua de bronce viva, muy alta (2,20 m), con gorra de portero y UN solo ojo abierto, verde.', ('05-las-dos-puertas.md', '06-el-ultimo-vagon.md', '07-senda-examenes.md')),
            (r'Podés|porteros de bronce|los porteros|dos porteros|cada una con su portero', 'Podés', [], 'Podés es una estatua de bronce viva, muy alta (2,20 m), pelada, de bigote de bronce y los dos ojos abiertos, ámbar.', ('05-las-dos-puertas.md', '06-el-ultimo-vagon.md', '07-senda-examenes.md')),
            (r'[Dd]ragón', 'el Dragón de los Mil Pedidos', [], 'El Dragón es inmenso, hecho de cables de colores trenzados con lucecitas; simpático, nada de miedo.', ('06-el-ultimo-vagon.md',)),
            (r'[Ee]sfinge', 'la Esfinge', [], 'La Esfinge es de piedra gris, del tamaño de un caballo, acostada, con anteojos de piedra.'),
            (r'\bLucio\b', 'Lucio', [], 'Lucio es un viejo flaco y alto, con gorra de lana y abrigo largo abotonado.'),
            (r'[Dd]oña Mirta', 'Doña Mirta', [], 'Doña Mirta es petisa y redonda.'),
            (r'\bBruno\b', 'Bruno', [], 'Bruno es un muchacho adolescente de 15 años, alto (1,70 m, casi como Nima), de piernas largas, con gorra ROJA al revés y chaleco rojo: no es un nene.'),
            (r'\bTati\b', 'Tati', [], 'Tati es una chica adolescente de 14 años, de 1,60 m, delgada, con dos colitas bajas sobre los hombros, camisa verde de mangas largas, pollera larga y delantal amarillo: no es una nena.'),
            (r'Gheco|gecko', 'Gheco', [], 'Gheco es un gecko chiquito, que cabe en la palma de una mano, exactamente como en su referencia: FLACO y ALARGADO, aguamarina claro y liso, antiparras de UN SOLO lente redondo y, sobre el otro ojo, un visor holográfico chico rectangular; cola larga y fina.'),
        ],
    },
    'react-native': {
        # El Archipiélago de los Espejos (D133, docs/historias/react-native.md). Mismo proyecto que Prismalia: ahí están las
        # hojas de Vex, Gheco, Vatio, Jexa y Elefa. En el camino principal Vex es la de la capa de React con el hueco vacío y
        # el espejo en la mano; en las Sendas, Vex completa (el espejo encajado en el pecho y la capa corta). Kira sale solo
        # dentro del espejo, como videollamada: la describe el #### Imagen, sin referencia en este proyecto.
        'project': '3341349858880405501',
        'region': 'el Archipiélago de los Espejos',
        'cierre': 'Imagen solo de dibujo, sin escritura; los espejos de bolsillo muestran figuras, colores y botones lisos, sin letras, números ni símbolos.',
        'ambiente': 'en un archipiélago de islas chicas de noche, en un mar quieto color pizarra, con puentes de cuerda y de luz entre las islas, faros y, arriba en el cielo, el resplandor lejano de una ciudad flotante',
        'ambientes': {
            '00-curso.md': 'en un muelle de madera de noche con barcas amarradas, un faro blanco encendido y el mar color pizarra; arriba, en el cielo, el resplandor lejano de una ciudad flotante de neón',
            '01-la-isla-de-los-telares.md': 'en una isla de rocas de noche con telares gigantes de madera al aire libre, redes de luz tendidas entre postes, casitas de piedra y el mar color pizarra alrededor',
            '02-el-mercado-flotante.md': 'en un mercado flotante de noche: botes atados unos a otros con toldos de colores y faroles colgados, tablones para cruzar y el mar color pizarra',
            '03-los-puentes-de-niebla.md': 'en puentes de cuerda colgados entre islas chicas, de noche, que se pierden en una niebla blanca y espesa, con faros lejanos y el mar color pizarra',
            '04-la-isla-del-dragon.md': 'en una isla de noche con una playa de arena oscura llena de escamas de espejo grandes como platos y, al fondo, una montaña negra con la punta entre nubes',
            '05-senda-gemas-en-el-bolsillo.md': 'en una playa de arena oscura de noche llena de escamas de espejo, con una fogata chica, estrellas sobre el mar y una montaña negra a lo lejos',
            '06-senda-bitacora-de-las-mareas.md': 'en un faro de noche junto al mar color pizarra: la sala redonda de la linterna con ventanales, una mesa de madera gastada, y afuera otros faros en las islas',
        },
        'chars': [
            (r'\bVex\b|androide', 'Vex en el muelle', ['6d9ecc3a60fb49ffb6bb900c9edd69ff'], 'Vex es una androide adolescente de vitral (cara de paneles de vidrio celeste y violeta, pelo corto de fibras de luz violeta, ojos cian), con la chaqueta negra cerrada de cuello alto, el traje encendido, la capa larga de hilos de neón celeste y violeta y el hueco rectangular VACÍO y oscuro en el pecho. Su espejo de bolsillo es rectangular, de esquinas redondeadas, del tamaño de un celular: lo lleva en la mano.', ('00-curso.md', '01-la-isla-de-los-telares.md', '02-el-mercado-flotante.md', '03-los-puentes-de-niebla.md', '04-la-isla-del-dragon.md')),
            (r'\bVex\b|androide', 'Vex completa', ['5165a29eb8da4f6fa94c659187c36a52'], 'Vex es una androide adolescente de vitral (cara de paneles de vidrio celeste y violeta, pelo corto de fibras de luz violeta, ojos cian), con la chaqueta negra cerrada de cuello alto, el espejo encajado en el pecho que brilla como una pantalla celeste y una capa CORTA, hasta la cintura, de hilos de luz.', ('05-senda-gemas-en-el-bolsillo.md', '06-senda-bitacora-de-las-mareas.md')),
            (r'Reacta|araña', 'Reacta', ['0dc9638118644e739add8bc1014dbea0'], 'Reacta es una araña de cristal celeste translúcido del tamaño de un carro, redondeada y amable, con ojos grandes como anteojos y ocho patas finas como agujas de tejer: una criatura, no una persona.'),
            (r'Anselmo|farero', 'Anselmo', ['a831e2d8a1ab4707b25cca4415eaf667'], 'Anselmo es un señor de unos 70 años, un poco más alto que Vex.'),
            (r'Nácar', 'Doña Nácar', ['7078d9acd549499fb0ed44d07ead6d47'], 'Doña Nácar es una señora de unos 55 años, de la altura de Vex.'),
            (r'\bBruma\b', 'Bruma', ['88f41f0bfdd44162b1768b1910af3442'], 'Bruma es una chica de 14 años, un poco más baja que Vex.'),
            (r'\bMareo\b|mellizos', 'Mareo', ['bc213f331c8f4e4e9e6ef16f970a11df'], 'Mareo es un chico de 10 años (buzo VERDE), le llega a Vex al hombro.'),
            (r'\bOla\b|mellizos', 'Ola', ['bc213f331c8f4e4e9e6ef16f970a11df'], 'Ola es una nena de 10 años (buzo NARANJA), le llega a Vex al hombro.'),
            (r'\bElefa\b', 'Elefa', ['17601211273450683376'], ''),
            (r'\bJexa\b|[Mm]edusa', 'Jexa', ['bab24eea537c4ddb807ef90349192b5d'], 'Jexa es una medusa ENORME de cristal violeta translúcido con borde cian, del tamaño de una casa, que flota en el cielo; sus tentáculos son hilos de neón.'),
            (r'\bZus\b', 'Zus', ['df8b48887f9149b28565757b6b3529dc'], 'Zus es un dron redondo chiquito, del tamaño de una pelota, con UNA hélice arriba y UN ojo ámbar: es una máquina, no una persona.'),
            (r'\bVatio\b|lince', 'Vatio', ['7c1c43440b6e4733b1b9962ae35b524c'], 'Vatio es un lince de vidrio con vetas de neón celeste, del tamaño de un perro mediano.'),
            (r'Gólem de Cristal|gigante de espejos', 'el Gólem de Cristal', ['f359b37ff20c4feba683f8057f9fd713'], 'El Gólem de Cristal es un gigante hecho de pedazos de espejo, el triple de alto que Vex, cabeza redonda SIN cuernos.'),
            (r'Hidra', 'la Hidra de los Re-renders', ['4e72c339a12f4e7bb88ced3f2feed363'], 'La Hidra es una serpiente de mar de cristal verde agua con varias cabezas, mucho más grande que Vex.'),
            (r'Sirena', 'la Sirena Desconectada', ['f4fa8740de9b4aaa9c93cd8fa495fe20'], 'La Sirena es de cristal azul oscuro, con escamas hasta el cuello, mangas largas y un manto de algas cerrado.'),
            (r'Dragón del Archipiélago|[Dd]ragón', 'el Dragón del Archipiélago', ['1537fa4765a8490ebbe73df79c5d78a1'], 'El Dragón del Archipiélago es enorme, de escamas de espejo plateado; apto para chicos, sin sangre.'),
            (r'[Pp]ulpo', 'el Pulpo de las Gemas Locas', ['1764652159c449869a90360c41788217'], 'El Pulpo es violeta de cristal, del tamaño de un bote, con OCHO brazos; juguetón.'),
            (r'Gran Marea|ola viva|ola gigante', 'la Gran Marea', ['8201201389064652a28e68d78228d547'], 'La Gran Marea es una ola viva de agua de mar con ojos de espuma, mucho más alta que un faro chico.'),
            (r'Gheco|gecko', 'Gheco', ['17601211273450684072'], 'Gheco es un gecko DIMINUTO, del largo de una mano (UN SOLO gecko en la escena), exactamente como en su referencia: mascota de caricatura FLACA y ALARGADA (cuello largo, torso angosto, patas finas, cola larga y fina; nunca gordito ni chibi), aguamarina claro translúcido y liso con brillo cian, finas líneas de circuito, antiparras de aviador con UN SOLO lente redondo y un visor holográfico chico al costado, sin manchas.'),
        ],
    },
}

# Hojas de personaje (8 ángulos, docs/ESCENAS.md): una hoja aprobada reemplaza a las referencias sueltas de ese personaje.
ORIGINAL_IDS = {(cfg['project'], char[1]): char[2] for cfg in REFS.values() for char in cfg['chars']}
SHEETS = json.loads((Path(__file__).parent / 'referencias' / 'hojas.json').read_text()) if (Path(__file__).parent / 'referencias' / 'hojas.json').exists() else {}
for cfg in REFS.values():
    cfg['chars'] = [(c[0], c[1], [SHEETS[cfg['project']][c[1]]] if c[1] in SHEETS.get(cfg['project'], {}) else c[2], *c[3:]) for c in cfg['chars']]

MAX_REFS = 8  # más de esto y Stitch empieza a mezclar personajes

HEAD = re.compile(r'^### (?:Micro-misión|Misión|Encargo|Jefe) (\S+) · (.+)$')


def scenes(folder: Path):
    for md in sorted(folder.glob('*.md')):
        lines = md.read_text(encoding='utf-8').splitlines()
        current = None
        fence = 0  # adentro de un bloque de código (los pedidos de Node se separan con «### »)
        for i, line in enumerate(lines):
            f = re.match(r'(`{3,})(.*)', line)
            if f and not fence:
                fence = len(f.group(1))
            elif f and len(f.group(1)) >= fence and not f.group(2).strip():
                fence = 0
            if fence:
                continue
            m = HEAD.match(line)
            if m:
                current = {'id': m.group(1), 'title': m.group(2).strip(), 'file': md.name, 'lugar': '', 'imagen': ''}
                continue
            if line.startswith('### '):
                current = None
            if current is None:
                continue
            if line.startswith('lugar:'):
                current['lugar'] = line.split(':', 1)[1].strip()
            if line.strip() == '#### Imagen':
                body = []
                for nxt in lines[i + 1:]:
                    if nxt.startswith('#'):
                        break
                    body.append(nxt)
                current['imagen'] = '\n'.join(body).strip()
                yield current
                current = None


def done(folder: Path, sid: str) -> bool:
    return any((folder / 'escenas' / f'{sid}.{ext}').exists() for ext in ('webp', 'jpg', 'jpeg', 'png'))


def applies(char: tuple, scene: dict) -> bool:
    """Un personaje con 5.º elemento solo vale en esos archivos (Vex de React: un aspecto por rama) o en las micro-misiones
    cuyo ID empieza así (la Portera de R05: la de siempre hasta el N06, la modernizada desde el N07)."""
    return len(char) < 5 or scene['file'] in char[4] or any(scene['id'].startswith(x) for x in char[4])


def missing_refs(course: str, scene: dict) -> list:
    """Personajes de la escena que todavía no tienen sus imágenes en Stitch."""
    return [c[1] for c in REFS[course]['chars'] if not c[2] and applies(c, scene) and re.search(c[0], scene['imagen'])]


def prompt(course: str, scene: dict) -> dict:
    cfg = REFS[course]
    found = [c for c in cfg['chars'] if applies(c, scene) and re.search(c[0], scene['imagen'])]
    screens, notes = [], []
    has_kira = any(c[1] in ('Kira', 'Kira de Arcadia') for c in found)
    has_iris = any(c[1] == 'Iris' for c in found)
    for _, name, ids, note, *_ in found:
        screens += ids
        if note and not has_kira and ' (al lado de Kira' in note:  # sin Kira, sin la comparación (la haría aparecer)
            note = note.split(' (al lado de Kira')[0] + '.'
        if note and not has_kira:  # sin Kira, el tamaño se dice sin compararla
            note = re.sub(r', mucho más baj.*?\)\.', ', de baja estatura.', note) if ', mucho más baj' in note else note.replace('le llega a Kira al hombro', 'es de baja estatura (enano), mucho menor que un humano').replace('más alto que Kira', 'más alto que un humano promedio')
        if note and not has_iris:  # en HTML, la comparación es con Iris
            note = re.sub(r',? (apenas )?más (alt|baj)[oa] que Iris', '', note)
        if note and ('Kira' not in note or has_kira) and ('Iris' not in note or has_iris):
            notes.append(note)
    if len(screens) > MAX_REFS or len(found) >= 3:  # se quedan los cuerpos enteros (con 3+, Stitch arma viñetas si no)
        screens = [c[2][0] for c in found][:MAX_REFS]
    # Nima lleva siempre su 2.ª referencia (la chaqueta cerrada), aunque se queden solo los cuerpos enteros.
    extra = cfg.get('siempre', {})
    for name, sid in extra.items():
        if name in [c[1] for c in found] and sid not in screens:
            screens.insert(screens.index(next(c[2][0] for c in found if c[1] == name)) + 1, sid)
    names = [re.sub(r' \d \(.*\)$', '', c[1]) for c in found]  # «Vex 3 (piernas)» → «Vex»
    who = ', '.join(names[:-1]) + (' y ' if len(names) > 1 else '') + names[-1] if names else ''
    text = (
        'Generá una IMAGEN NUEVA de escena (no modifiques las imágenes seleccionadas: son referencias de cómo se ven los personajes). '
        + (f'Usá las referencias para que {who} ' + ('tengan' if len(names) > 1 else 'tenga') + ' exactamente su aspecto: misma cara, pelo, ropa, colores y proporciones.' if who else '')
        # Ni el lugar ni la región van con nombre: Stitch los escribe en un cartel. Se describe el ambiente.
        + f'\n\nLa escena ({cfg.get("ambientes", {}).get(scene["file"], cfg["ambiente"])}):\n'
        + scene['imagen']
        + ('\n\nTamaños: ' + ' '.join(notes) if notes else '')
        + '\n\nEstilo: anime/cómic cyber-arcana, 16:9 horizontal (1376×768), de noche, con luz propia. '
        # En JavaScript, el pedido negativo largo lo escribía en los papeles: alcanza con decir que es solo dibujo.
        + cfg.get('cierre', 'Sin texto de ningún tipo: ni letras, ni números, ni carteles, ni títulos, ni rótulos con el nombre del lugar.')
    )
    sheets = set(SHEETS.get(cfg['project'], {}).values())
    if sheets & set(screens):  # una hoja muestra a un solo personaje: sin esto, Stitch podría copiar varios
        text = text.replace('\n\nLa escena (', ' Las referencias con varias figuras son hojas de personaje: varios ángulos de UNA SOLA persona o criatura. Dibujá a cada personaje UNA SOLA VEZ, sin el fondo de la hoja, eligiendo el ángulo que pida la escena.\n\nLa escena (', 1)
    if not has_kira:  # la descripción de Ferrum la nombra: sin Kira en la escena, se saca
        text = text.replace(', más alto y ancho que Kira', '')
    return {'projectId': cfg['project'], 'selectedScreenIds': screens, 'prompt': text}


def main():
    folder = Path(sys.argv[1])
    course = folder.name
    all_scenes = list(scenes(folder))
    pending = [s for s in all_scenes if not done(folder, s['id'])]
    if '--next' in sys.argv:  # el pedido de la primera pendiente cuyos personajes ya tienen referencia
        ready = [s for s in pending if not missing_refs(course, s)]
        if not ready:
            print('Todas hechas.' if not pending else f'Faltan {len(pending)}, todas con personajes sin referencia.')
            return
        sys.argv += ['--prompt', ready[0]['id']]
        print(ready[0]['id'])
    if '--prompt' in sys.argv:
        sid = sys.argv[sys.argv.index('--prompt') + 1]
        scene = next(s for s in all_scenes if s['id'] == sid)
        print(json.dumps(prompt(course, scene), ensure_ascii=False, indent=1))
        return
    if '--json' in sys.argv:
        print(json.dumps(pending, ensure_ascii=False, indent=1))
        return
    print(f'{course}: {len(all_scenes) - len(pending)} de {len(all_scenes)} escenas hechas, faltan {len(pending)}')
    for s in pending:
        miss = missing_refs(course, s)
        print(f'  {s["id"]:14} {s["title"]}' + (f'  (sin referencia: {", ".join(miss)})' if miss else ''))


if __name__ == '__main__':
    main()
