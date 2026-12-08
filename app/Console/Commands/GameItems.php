<?php

namespace App\Console\Commands;

use App\Models\Course;
use App\Models\Item;
use Illuminate\Console\Command;

/**
 * Los ítems de ejemplo del juego (D90): crea los que faltan y nunca toca los que ya están (el docente los
 * edita y les pone imagen desde Admin → Juego → Ítems). Lo corre deploy.sh en cada actualización.
 */
class GameItems extends Command
{
    protected $signature = 'app:game-items';

    protected $description = 'Crea los ítems de ejemplo del juego que falten (no modifica los existentes)';

    /**
     * Por mundo (slug del curso; null = común). Cada fila: code, name, kind, rarity, bonos, price (null = no
     * se vende), min_level, droppable, description.
     */
    public const CATALOG = [
        'python' => [
            // Armas
            ['code' => 'vara-de-junco', 'name' => 'Vara de Junco', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'Un junco del río, recto y liviano. Para empezar alcanza.'],
            ['code' => 'pluma-de-la-copista', 'name' => 'Pluma de la Copista', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'intelligence' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'Escribe runas tan derechas que hasta cortan.'],
            ['code' => 'baculo-del-interprete', 'name' => 'Báculo del Intérprete', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Lee cada línea en voz alta antes de lanzarla.'],
            ['code' => 'daga-del-indice-cero', 'name' => 'Daga del Índice Cero', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Siempre empieza a contar desde cero, y siempre acierta al primero.'],
            ['code' => 'cetro-de-la-espiral', 'name' => 'Cetro de la Espiral', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Tiene la forma del portal verde. Nadie sabe quién lo talló.'],
            // Ropa
            ['code' => 'tunica-de-aprendiz', 'name' => 'Túnica de Aprendiz', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'La que usan todos los aprendices del Valle.'],
            ['code' => 'capa-del-valle', 'name' => 'Capa del Valle', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Verde como el río; no se moja.'],
            ['code' => 'chaleco-de-escamas', 'name' => 'Chaleco de Escamas', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Escamas del Valle cosidas una por una.'],
            ['code' => 'tunica-runica', 'name' => 'Túnica Rúnica', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 6, 'intelligence' => 2, 'price' => 1300, 'min_level' => 9, 'droppable' => true, 'description' => 'Sus runas se encienden cuando el código corre sin errores.'],
            ['code' => 'manto-de-ofidia', 'name' => 'Manto de Ofidia', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Una escama del vestido de la guardiana, convertida en manto.'],
            // Accesorios
            ['code' => 'anillo-del-bucle', 'name' => 'Anillo del Bucle', 'kind' => 'accessory', 'rarity' => 'common', 'dexterity' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Da vueltas en el dedo sin parar, pero sabe cuándo frenar.'],
            ['code' => 'amuleto-del-traceback', 'name' => 'Amuleto del Traceback', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Se lee de abajo hacia arriba, como los errores. Equipado, en cada expedición te levanta una vez con la mitad de la vida.'],
            ['code' => 'colgante-de-la-sangria', 'name' => 'Colgante de la Sangría', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Cuatro espacios exactos entre cada piedra.'],
            ['code' => 'ojo-del-depurador', 'name' => 'Ojo del Depurador', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Ve el error antes de que pase.'],
            // De la historia (los dan las micro-misiones; algunos sirven en el juego)
            ['code' => 'espiral-de-junco', 'name' => 'Espiral de Junco', 'kind' => 'accessory', 'rarity' => 'common', 'dexterity' => 1, 'luck' => 1, 'description' => 'La encontraste al salir del Laberinto de las Siete Salas.'],
            ['code' => 'espejo-del-troll', 'name' => 'Espejo del Troll', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 3, 'luck' => 2, 'description' => 'Lo que quedó del troll: muestra si dos cosas son la misma o solo iguales.'],
            ['code' => 'pocion-de-curacion', 'name' => 'Poción de Curación', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'El hechizo de curación escrito una sola vez, embotellado. En las expediciones se toma sola si la vida baja mucho.'],
            ['code' => 'bolsa-de-cuero', 'name' => 'Bolsa de cuero', 'kind' => 'story', 'description' => 'La primera bolsa de Mia, del puesto de Baldo: acá guarda el oro.'],
            ['code' => 'llave-del-puente', 'name' => 'Llave del Puente', 'kind' => 'story', 'description' => 'El Guardián del Puente del Juicio la dejó caer en tu mano.'],
            ['code' => 'morral-de-la-posada', 'name' => 'Morral de la Posada', 'kind' => 'story', 'description' => 'Para llevar lo de toda la compañía.'],
            ['code' => 'el-bestiario', 'name' => 'El Bestiario', 'kind' => 'story', 'description' => 'Regalo del Ermitaño: cada criatura del Valle, con su vida, su ataque y su debilidad.'],
            ['code' => 'cofre-de-los-ecos', 'name' => 'Cofre de los Ecos', 'kind' => 'story', 'description' => 'Del tamaño de una nuez. Si lo acercás al oído, repite lo último que dijiste.'],
            ['code' => 'notas-del-viajero', 'name' => 'Notas del Viajero', 'kind' => 'story', 'description' => 'Hojas a medio borrar del Sótano del Bastión, con la marca del vitral.'],
            ['code' => 'pluma-del-archivista', 'name' => 'Pluma del Archivista', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 7, 'intelligence' => 3, 'description' => 'Lo que quedó del Archivista Corrupto: una pluma de plata que todavía escribe sola.'],
            ['code' => 'pieza-de-vitral', 'name' => 'Pieza de Vitral', 'kind' => 'story', 'description' => 'Plomo y vidrio de colores. No es de ningún reloj, pero encaja en uno.'],
            ['code' => 'escudo-de-las-aserciones', 'name' => 'Escudo de las Aserciones', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 7, 'strength' => 1, 'description' => 'Del Gremio de Artífices: lo que se prueba, aguanta.'],
            ['code' => 'reloj-de-arena', 'name' => 'Reloj de Arena', 'kind' => 'special', 'rarity' => 'rare', 'price' => 200, 'min_level' => 5, 'description' => 'Termina al instante la expedición que está en camino. Se gasta al usarlo.'],
            ['code' => 'tunica-encendida', 'name' => 'Túnica Encendida', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 11, 'intelligence' => 4, 'luck' => 2, 'description' => 'La túnica de Mia con todas sus runas encendidas, de los pies a la capucha.'],
            ['code' => 'estante-portatil', 'name' => 'Estante Portátil', 'kind' => 'story', 'description' => 'Para ordenar el pergamino en tomos.'],
            // Materiales de las expediciones (para el crafteo, más adelante)
            ['code' => 'baba-de-slime', 'name' => 'Baba de Slime', 'kind' => 'material', 'rarity' => 'common', 'description' => 'Pegajosa. Huele a comilla sin cerrar.'],
            ['code' => 'diente-de-goblin', 'name' => 'Diente de Goblin', 'kind' => 'material', 'rarity' => 'common', 'description' => 'Un goblin lo perdió mezclando tipos.'],
            ['code' => 'hueso-de-esqueleto', 'name' => 'Hueso de Esqueleto', 'kind' => 'material', 'rarity' => 'common', 'description' => 'De un nombre sin cuerpo.'],
            ['code' => 'colmillo-de-orco', 'name' => 'Colmillo de Orco', 'kind' => 'material', 'rarity' => 'common', 'description' => 'Del que pidió el índice que no estaba.'],
            ['code' => 'musgo-de-troll', 'name' => 'Musgo de Troll', 'kind' => 'material', 'rarity' => 'rare', 'description' => 'Crece debajo de los puentes entre variables.'],
            ['code' => 'garra-de-ogro', 'name' => 'Garra de Ogro', 'kind' => 'material', 'rarity' => 'rare', 'description' => 'El ogro no da error: da esto.'],
            ['code' => 'escama-de-dragon', 'name' => 'Escama de Dragón', 'kind' => 'material', 'rarity' => 'epic', 'description' => 'De las cabezas sueltas de la Hidra y de lo que vigila los lugares más altos del Valle.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'anillo-de-colmillos', 'name' => 'Anillo de Colmillos', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 1, 'strength' => 2, 'luck' => 1, 'description' => 'El Anillo del Bucle, con cinco colmillos de orco engarzados.'],
            ['code' => 'pluma-del-juicio', 'name' => 'Pluma del Juicio', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'intelligence' => 3, 'description' => 'La Pluma de la Copista, endurecida con dientes y huesos: escribe y corta.'],
            ['code' => 'capa-de-musgo', 'name' => 'Capa de Musgo', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'La Capa del Valle, forrada con musgo de troll: nada la atraviesa fácil.'],
            ['code' => 'baculo-de-la-garra', 'name' => 'Báculo de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'intelligence' => 4, 'description' => 'El Báculo del Intérprete, con garras de ogro y escamas de dragón.'],
        ],
        'java' => [
            // Armas
            ['code' => 'ganzua-de-bronce', 'name' => 'Ganzúa de Bronce', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'En el Imperio no abre nada, pero pincha.'],
            ['code' => 'baston-del-aduanero', 'name' => 'Bastón del Aduanero', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'Con él se marca lo que no está declarado.'],
            ['code' => 'sello-cortante', 'name' => 'Sello Cortante', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Un sello de bronce con el borde afilado: aprueba o corta.'],
            ['code' => 'estoque-del-casting', 'name' => 'Estoque del Casting', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Convierte lo que toca al tipo que hace falta.'],
            ['code' => 'compas-de-kaffa', 'name' => 'Compás de Kaffa', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Con este compás se trazaron los planos de la capital.'],
            // Ropa
            ['code' => 'capa-de-viajero', 'name' => 'Capa de Viajero', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'La que llevan los que hacen fila en la Aduana.'],
            ['code' => 'chaqueta-de-la-aduana', 'name' => 'Chaqueta de la Aduana', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Azul, de cuello alto y botones de bronce. Nadia diría que no es para cualquiera.'],
            ['code' => 'armadura-de-los-moldes', 'name' => 'Armadura de los Moldes', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Salió entera del molde, sin una pieza de menos.'],
            ['code' => 'gabardina-encapsulada', 'name' => 'Gabardina Encapsulada', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 6, 'intelligence' => 2, 'price' => 1300, 'min_level' => 9, 'droppable' => true, 'description' => 'Lo de adentro no se toca desde afuera.'],
            ['code' => 'manto-imperial', 'name' => 'Manto Imperial', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Bordado con los planos de todas las catedrales del Imperio.'],
            // Accesorios
            ['code' => 'taza-de-cafe', 'name' => 'Taza de Café', 'kind' => 'accessory', 'rarity' => 'common', 'dexterity' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Siempre caliente. Kaffa tiene una igual.'],
            ['code' => 'anillo-del-punto-y-coma', 'name' => 'Anillo del Punto y Coma', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Nunca te olvidás de cerrar una instrucción.'],
            ['code' => 'monoculo-del-compilador', 'name' => 'Monóculo del Compilador', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Ve el error antes de ejecutar.'],
            ['code' => 'sello-imperial', 'name' => 'Sello Imperial', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'El que lo lleva pasa cualquier Aduana.'],
            // Pociones y de la historia
            ['code' => 'cafe-fuerte', 'name' => 'Café Fuerte', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'Una taza bien cargada. En las expediciones se toma sola si la vida baja mucho.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'taza-encantada', 'name' => 'Taza Encantada', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 1, 'dexterity' => 2, 'luck' => 1, 'description' => 'La Taza de Café con cinco colmillos de orco de asa: el café nunca se enfría.'],
            ['code' => 'sello-dentado', 'name' => 'Sello Dentado', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'intelligence' => 3, 'description' => 'El Bastón del Aduanero con dientes y huesos en la punta: sella y muerde.'],
            ['code' => 'chaqueta-forrada', 'name' => 'Chaqueta Forrada', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'La Chaqueta de la Aduana forrada con musgo de troll: nada la atraviesa fácil.'],
            ['code' => 'estoque-de-la-garra', 'name' => 'Estoque de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'dexterity' => 4, 'description' => 'El Estoque del Casting con garras de ogro y escamas de dragón: convierte y corta.'],
            ['code' => 'llave-maestra', 'name' => 'Llave Maestra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 11, 'intelligence' => 4, 'luck' => 2, 'description' => 'La ganzúa de Zed, transformada al vencer al Dragón del Imperio: abre las puertas que se abren con contratos.'],
            ['code' => 'remo-de-las-corrientes', 'name' => 'Remo de las Corrientes', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'dexterity' => 3, 'strength' => 1, 'description' => 'Lo soltó el Leviatán de los Datos: con él, las corrientes del río te obedecen.'],
            ['code' => 'vitral-del-viajero', 'name' => 'Vitral del Viajero', 'kind' => 'story', 'description' => 'Lo hizo el Vidriero y viajaba en la barcaza Ceibo. La etiqueta dice: «para la ventana más alta de la Torre del Arquitecto».'],
            ['code' => 'amuleto-de-la-campana', 'name' => 'Amuleto de la Campana', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Una campanita de bronce: para que escuches siempre las alarmas. Equipado, en cada expedición te levanta una vez con la mitad de la vida.'],
            ['code' => 'linterna-del-espectro', 'name' => 'Linterna del Espectro', 'kind' => 'accessory', 'rarity' => 'epic', 'defense' => 2, 'intelligence' => 3, 'luck' => 2, 'description' => 'La dejó el Espectro Nulo al apagarse: ilumina donde algo debería estar.'],
            ['code' => 'guantes-del-artesano', 'name' => 'Guantes del Artesano', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'dexterity' => 1, 'description' => 'Te los dio la Maestra de Moldes al vencer a la Quimera: sos aprendiz de la Academia.'],
            ['code' => 'sello-de-entrada', 'name' => 'Sello de Entrada', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 1, 'intelligence' => 2, 'luck' => 1, 'description' => 'Te lo dio el Centinela de la Aduana: ya no sos un colado, estás declarado.'],
            ['code' => 'llave-del-vitral', 'name' => 'Llave del Vitral', 'kind' => 'story', 'description' => 'Plomo y vidrios de colores, con una etiqueta: «para quien llegue». No entra en ninguna cerradura del Imperio… todavía.'],
        ],
        'c' => [
            // Las Forjas (docs/historias/c.md): el carro de Chispa. Armas
            ['code' => 'espada-de-practica', 'name' => 'Espada de Práctica', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'Hierro sin templar, para aprender a medir el golpe. Chispa jura que es «casi nueva».'],
            ['code' => 'martillo-de-aprendiz', 'name' => 'Martillo de Aprendiz', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'En la Forja cada uno tiene el suyo y nadie presta el propio. Este es tuyo.'],
            ['code' => 'sable-del-desborde', 'name' => 'Sable del Desborde', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Corta hasta 255. Al 256, vuelve a cero.'],
            ['code' => 'florete-del-puntero', 'name' => 'Florete del Puntero', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Apunta exacto a la dirección. Nunca a NULL.'],
            ['code' => 'martillo-de-ferrum', 'name' => 'Martillo de Ferrum', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Una copia del de Maese Ferrum, forjada por él mismo. El original no se presta.'],
            // Ropa
            ['code' => 'delantal-de-cuero', 'name' => 'Delantal de Cuero', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'El de todos los aprendices de la Forja, con un bolsillo para la tiza.'],
            ['code' => 'chaleco-de-minero', 'name' => 'Chaleco de Minero', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Reforzado como el de Hulda: las vagonetas no perdonan.'],
            ['code' => 'cota-alineada', 'name' => 'Cota Alineada', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Cada anillo en su lugar y ni un byte de relleno de más.'],
            ['code' => 'capa-ignifuga', 'name' => 'Capa Ignífuga', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 6, 'intelligence' => 2, 'price' => 1300, 'min_level' => 9, 'droppable' => true, 'description' => 'Pasa entre la lava sin chamuscarse. Tizón la midió dos veces.'],
            ['code' => 'armadura-de-la-fragua', 'name' => 'Armadura de la Fragua', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Templada placa por placa en la fragua más honda.'],
            // Accesorios
            ['code' => 'calibre-de-bronce', 'name' => 'Calibre de Bronce', 'kind' => 'accessory', 'rarity' => 'common', 'dexterity' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Como el de Tizón. Lo vas a terminar usando para medir la sopa.'],
            ['code' => 'anillo-del-sizeof', 'name' => 'Anillo del sizeof', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Sabe cuánto pesa cada cosa antes de levantarla.'],
            ['code' => 'antiparras-del-depurador', 'name' => 'Antiparras del Depurador', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Ven el comportamiento indefinido antes de que pase.'],
            ['code' => 'sello-del-yunque', 'name' => 'Sello del Yunque', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Dos golpes en el yunque grabados en bronce: el aplauso de Ferrum.'],
            // Pociones
            ['code' => 'sopa-de-tizon', 'name' => 'Sopa de Tizón', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'Medida al mililitro. En las expediciones se toma sola si la vida baja mucho.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'calibre-afilado', 'name' => 'Calibre Afilado', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 1, 'dexterity' => 2, 'luck' => 1, 'description' => 'El Calibre de Bronce con puntas de colmillo de orco: mide y pincha.'],
            ['code' => 'martillo-dentado', 'name' => 'Martillo Dentado', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'intelligence' => 3, 'description' => 'El Martillo de Aprendiz con dientes de goblin y huesos en la cabeza: cada golpe deja marca.'],
            ['code' => 'chaleco-acolchado', 'name' => 'Chaleco Acolchado', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'El Chaleco de Minero forrado con musgo de troll: ni una piedra lo atraviesa.'],
            ['code' => 'florete-de-la-garra', 'name' => 'Florete de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'dexterity' => 4, 'description' => 'El Florete del Puntero con garras de ogro y escamas de dragón: apunta y corta.'],
            // Lo que gana Kira en la historia
            ['code' => 'espada-rajada', 'name' => 'Espada Rajada', 'kind' => 'story', 'description' => 'La espada de aprendiz de Kira, rajada de punta a mango contra un portón que se abría tirando.'],
            ['code' => 'espada-reforjada', 'name' => 'Espada Reforjada', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'strength' => 2, 'description' => 'Maese Ferrum la reforjó al caer el Gólem de Escoria: «La próxima la forjás vos».'],
            ['code' => Item::CORE_DUMP, 'name' => 'Amuleto del Volcado', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Hulda te lo colgó al cuello después de tu primera caída: guarda lo que pasó antes de cada golpe. Equipado, en cada expedición te levanta una vez con la mitad de la vida.'],
            ['code' => 'hilo-de-las-direcciones', 'name' => 'Hilo de las Direcciones', 'kind' => 'accessory', 'rarity' => 'rare', 'dexterity' => 2, 'intelligence' => 1, 'luck' => 1, 'description' => 'Un hilo de cobre de la tela de la Araña: siempre sabe adónde va.'],
            ['code' => 'lampara-del-minero', 'name' => 'Lámpara del Minero', 'kind' => 'accessory', 'rarity' => 'epic', 'defense' => 2, 'intelligence' => 3, 'luck' => 2, 'description' => 'Te la regaló Hulda al vencer a la Sanguijuela: con su luz, nada se te esconde.'],
            ['code' => 'libro-de-registros-de-plomo', 'name' => 'Libro de Registros de Plomo', 'kind' => 'story', 'description' => 'Estaba en el último cajón del Guardián del Archivo: las medidas exactas del marco que encargó el Vidriero. En la última página: «Fundido bajo la Montaña».'],
            ['code' => 'hoja-templada', 'name' => 'Hoja Templada', 'kind' => 'weapon', 'rarity' => 'legendary', 'attack' => 12, 'strength' => 3, 'dexterity' => 2, 'description' => 'La espada que Kira forjó ella misma frente al Dragón bajo la Montaña, midiendo cada grado.'],
            ['code' => 'matriz-del-marco', 'name' => 'Matriz del Marco', 'kind' => 'story', 'description' => 'El molde de plomo de un vitral enorme que dejó el Vidriero bajo la Montaña, con la inscripción «para quien llegue». El mismo marco que espera en la torre más alta del Imperio.'],
        ],
        'html' => [
            // Los Talleres (docs/historias/html.md): el puesto de Ámbar. Armas
            ['code' => 'cortavidrios-de-aprendiz', 'name' => 'Cortavidrios de Aprendiz', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'Corta en línea recta. Para las curvas, todavía no.'],
            ['code' => 'tenaza-de-plomo', 'name' => 'Tenaza de Plomo', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'Dobla el plomo alrededor de cada vidrio, como una etiqueta: abre y cierra.'],
            ['code' => 'soldador-del-flexbox', 'name' => 'Soldador del Flexbox', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Une las piezas en fila o en columna, y si sobra lugar, lo reparte entre todas.'],
            ['code' => 'punzon-del-selector', 'name' => 'Punzón del Selector', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Entre mil piezas, pincha justo la que nombrás.'],
            ['code' => 'vara-de-la-vitralista', 'name' => 'Vara de la Vitralista', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Una copia de la vara de Tesela, con un vidrio de cada color en la punta. La original no se presta.'],
            // Ropa
            ['code' => 'delantal-de-vitralista', 'name' => 'Delantal de Vitralista', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'El de todos los aprendices de los Talleres, con un bolsillo para los lápices y otro para los vidrios.'],
            ['code' => 'guardapolvo-del-boceto', 'name' => 'Guardapolvo del Boceto', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Manchado de carbonilla: todo vitral empieza en un boceto.'],
            ['code' => 'chaleco-de-la-caja', 'name' => 'Chaleco de la Caja', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Relleno, borde y margen, en ese orden. Nada se sale de la caja.'],
            ['code' => 'capa-adaptable', 'name' => 'Capa Adaptable', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 6, 'intelligence' => 2, 'price' => 1300, 'min_level' => 9, 'droppable' => true, 'description' => 'Se acomoda sola a quien la lleva, sea chico o grande: de la ventanita al ventanal.'],
            ['code' => 'armadura-de-vitral', 'name' => 'Armadura de Vitral', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Placas de vidrio templado unidas con plomo. Cuando le da el sol, nadie te mira la cara.'],
            // Accesorios
            ['code' => 'lupa-de-ambar', 'name' => 'Lupa de Ámbar', 'kind' => 'accessory', 'rarity' => 'common', 'dexterity' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Vidrio amarillo, como los anteojos de Ámbar. Casi sin burbujas: tiene una.'],
            ['code' => 'anillo-del-contraste', 'name' => 'Anillo del Contraste', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Se oscurece cuando un texto no se lee sobre su fondo.'],
            ['code' => 'paleta-de-colores', 'name' => 'Paleta de Colores', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Doce colores, cada uno con su código. Nunca un «rojito».'],
            ['code' => 'broche-del-gremio', 'name' => 'Broche del Gremio', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'El broche de los vitralistas del Gremio, con el rosetón grabado. Se gana, no se compra.'],
            // Pociones
            ['code' => 'limonada-de-ambar', 'name' => 'Limonada de Ámbar', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'En vaso de vidrio amarillo, de la carretilla de Ámbar. En las expediciones se toma sola si la vida baja mucho.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'lupa-dentada', 'name' => 'Lupa Dentada', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 1, 'dexterity' => 2, 'luck' => 1, 'description' => 'La Lupa de Ámbar con un aro de colmillos de orco: mira y muerde.'],
            ['code' => 'tenaza-de-huesos', 'name' => 'Tenaza de Huesos', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'intelligence' => 3, 'description' => 'La Tenaza de Plomo con mangos de hueso y dientes de goblin en la boca.'],
            ['code' => 'guardapolvo-acolchado', 'name' => 'Guardapolvo Acolchado', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'El Guardapolvo del Boceto forrado con musgo de troll: ni una astilla lo atraviesa.'],
            ['code' => 'punzon-de-la-garra', 'name' => 'Punzón de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'dexterity' => 4, 'description' => 'El Punzón del Selector con garras de ogro y escamas de dragón: elige y corta.'],
            // Lo que gana Iris en la historia
            ['code' => 'fragmento-astillado', 'name' => 'Fragmento Astillado', 'kind' => 'story', 'description' => 'El vidrio de colores que abrió el portal. Iris lo quiso colgar sin plomo y se le astilló una punta.'],
            ['code' => 'fragmento-emplomado', 'name' => 'Fragmento Emplomado', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'intelligence' => 2, 'description' => 'Tesela lo emplomó al caer el Slime de las Etiquetas Huérfanas: ahora se sostiene solo, y la luz que pasa corta.'],
            ['code' => Item::VALIDATOR, 'name' => 'Amuleto del Validador', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Un vidrio que se pone rojo donde algo quedó mal cerrado. Equipado, en cada expedición te levanta una vez con la mitad de la vida.'],
            ['code' => 'monoculo-de-cristal', 'name' => 'Monóculo de Cristal', 'kind' => 'accessory', 'rarity' => 'epic', 'defense' => 1, 'intelligence' => 3, 'luck' => 3, 'description' => 'Una copia del de Tesela, tallada por ella al caer el Ogro de la Cascada: ve qué regla le gana a cuál.'],
            ['code' => 'plantilla-del-vidriero', 'name' => 'Plantilla del Vidriero', 'kind' => 'story', 'description' => 'Estaba en el fondo del cofre del Gremio, debajo del Orco del Desborde: una plantilla de vitral redondo con la inscripción «para quien llegue».'],
            ['code' => 'vitral-de-iris', 'name' => 'Vitral de Iris', 'kind' => 'weapon', 'rarity' => 'legendary', 'attack' => 12, 'intelligence' => 3, 'dexterity' => 2, 'description' => 'El primer vitral que Iris colgó entero, con su fragmento en el centro. Lo empezó por la ventanita de la cabaña.'],
            ['code' => 'marco-vacio', 'name' => 'Marco Vacío', 'kind' => 'story', 'description' => 'Estaba en la mesa del taller del Vidriero: un marco de plomo redondo con un hueco del tamaño exacto del fragmento de Iris. Tesela reconoce el plomo de su maestro.'],
        ],
        'cpp' => [
            // La Ciudadela (docs/historias/cpp.md): el puesto de Oto. Armas
            ['code' => 'llave-de-tuercas', 'name' => 'Llave de Tuercas', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'Una llave común de la Ciudadela. Oto la usa para abrir frascos.'],
            ['code' => 'martillo-neumatico', 'name' => 'Martillo Neumático', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'Golpea solo; vos solamente apuntás.'],
            ['code' => 'destornillador-de-plantilla', 'name' => 'Destornillador de Plantilla', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Una sola punta para cualquier tornillo: la elige al girar.'],
            ['code' => 'lanza-del-iterador', 'name' => 'Lanza del Iterador', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Recorre de begin a end sin pasarse nunca de largo.'],
            ['code' => 'bobina-de-tesla', 'name' => 'Bobina de Tesla', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Una de las bobinas del taller de Tesla. Tiene su propio rayo.'],
            // Ropa
            ['code' => 'overol-de-mecanico', 'name' => 'Overol de Mecánico', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'Un bolsillo para cada llave. Bron tiene uno igual, pero más grande.'],
            ['code' => 'chaqueta-de-remaches', 'name' => 'Chaqueta de Remaches', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Remachada a mano, pieza por pieza. Lima diría que eso se hace con un plano.'],
            ['code' => 'coraza-raii', 'name' => 'Coraza RAII', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Se pone sola al entrar y se saca sola al salir.'],
            ['code' => 'capa-de-vapor', 'name' => 'Capa de Vapor', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 6, 'intelligence' => 2, 'price' => 1300, 'min_level' => 9, 'droppable' => true, 'description' => 'Lo que la toca se evapora antes de lastimar.'],
            ['code' => 'armadura-del-artifice', 'name' => 'Armadura del Artífice', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Hecha con un plano, no a mano: salió perfecta la primera vez.'],
            // Accesorios
            ['code' => 'tuerca-de-la-suerte', 'name' => 'Tuerca de la Suerte', 'kind' => 'accessory', 'rarity' => 'common', 'dexterity' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'La que sobró del portón. Nunca encontró su tornillo.'],
            ['code' => 'anillo-del-const', 'name' => 'Anillo del const', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Lo que entra, no cambia.'],
            ['code' => 'visor-del-plano', 'name' => 'Visor del Plano', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Como el de Tesla: ve el plano detrás de cada pieza.'],
            ['code' => 'cronometro-de-lyn', 'name' => 'Cronómetro de Lyn', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Mide cada carrera, y cada programa. Lyn todavía lo está buscando.'],
            // Pociones
            ['code' => 'guiso-de-oto', 'name' => 'Guiso de Oto', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'Receta exacta, gramo por gramo. En las expediciones se toma solo si la vida baja mucho. Si sale violeta, mejor no.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'tuerca-dentada', 'name' => 'Tuerca Dentada', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 1, 'dexterity' => 2, 'luck' => 1, 'description' => 'La Tuerca de la Suerte con colmillos de orco: ahora sí agarra.'],
            ['code' => 'martillo-de-huesos', 'name' => 'Martillo de Huesos', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'intelligence' => 3, 'description' => 'El Martillo Neumático con dientes de goblin y huesos en la cabeza: golpea y muerde.'],
            ['code' => 'chaqueta-acolchada', 'name' => 'Chaqueta Acolchada', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'La Chaqueta de Remaches forrada con musgo de troll: los remaches ya no pinchan.'],
            ['code' => 'lanza-de-la-garra', 'name' => 'Lanza de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'dexterity' => 4, 'description' => 'La Lanza del Iterador con garras de ogro y escamas de dragón: recorre y corta.'],
            // Lo que gana Bron en la historia
            ['code' => 'llave-mellada', 'name' => 'Llave Mellada', 'kind' => 'story', 'description' => 'La llave inglesa cian de Bron, mellada contra el engranaje 47 del portón de la Ciudadela. Faltaban 153.'],
            ['code' => 'engranaje-de-laton', 'name' => 'Engranaje de Latón', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'intelligence' => 1, 'description' => 'El corazón del Autómata de Latón: lo venciste con un plan, no con la llave.'],
            ['code' => 'llave-ajustable', 'name' => 'Llave Ajustable', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'strength' => 1, 'dexterity' => 1, 'description' => 'Tesla le agregó a tu llave una tuerca que se corre al caer la Quimera: una llave para muchas tuercas, como un buen constructor.'],
            ['code' => Item::CATCH, 'name' => 'Amuleto del Catch', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Una red de bronce chiquita: la que te atajó cuando se rompió el andamio. Equipado, en cada expedición te levanta una vez con la mitad de la vida.'],
            ['code' => 'espejo-del-mimico', 'name' => 'Espejo del Mímico', 'kind' => 'accessory', 'rarity' => 'epic', 'defense' => 1, 'intelligence' => 3, 'luck' => 3, 'description' => 'Lo dejó el Mímico al caer: refleja lo que tenés, no lo que sos.'],
            ['code' => 'catalogo-de-plantillas', 'name' => 'Catálogo de Plantillas', 'kind' => 'story', 'description' => 'Lo soltó el Kraken en los sótanos de la Gran Biblioteca. En la página de las bisagras del Vidriero dice: «plantilla, para cualquier marco».'],
            ['code' => 'engranaje-del-portal', 'name' => 'Engranaje del Portal', 'kind' => 'story', 'description' => 'Le colgaba del cuello al Minotauro del Laberinto. Tiene los mismos dientes que las bisagras del Vidriero, y no encaja en ninguna máquina de la Ciudadela.'],
            ['code' => 'llave-universal', 'name' => 'Llave Universal', 'kind' => 'weapon', 'rarity' => 'legendary', 'attack' => 12, 'strength' => 2, 'intelligence' => 3, 'description' => 'Bron dibujó su plano frente a la Gárgola de los Vitrales y Tesla la construyó en el torno: se ajusta a cualquier tuerca de la Ciudadela, como una plantilla.'],
        ],
        'php' => [
            // El Puerto (docs/historias/php.md): el puesto de Fermín. Armas
            ['code' => 'remo-de-estibador', 'name' => 'Remo de Estibador', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'Un remo gastado del primer muelle. Sirve para remar y para espantar goblins.'],
            ['code' => 'gancho-de-grua', 'name' => 'Gancho de Grúa', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'El gancho de la grúa del muelle 2, con un pedazo de cadena. Engancha lo que se cae.'],
            ['code' => 'baston-del-sellador', 'name' => 'Bastón del Sellador', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Una copia chica del bastón de Elefa: no sale nada sin su sello.'],
            ['code' => 'arpon-del-triple-igual', 'name' => 'Arpón del Triple Igual', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Tres puntas iguales: solo acierta si el valor y el tipo coinciden.'],
            ['code' => 'ancla-de-la-capitana', 'name' => 'Ancla de la Capitana', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Un ancla vieja del primer barco de Elefa. Nadie más puede levantarla… casi.'],
            // Ropa
            ['code' => 'chaqueta-de-mensajero', 'name' => 'Chaqueta de Mensajero', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'Muchos bolsillos. Nilo tiene una igual, con un agujero.'],
            ['code' => 'impermeable-de-farera', 'name' => 'Impermeable de Farera', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Amarillo como el de Marea. La tormenta resbala.'],
            ['code' => 'chaleco-de-bolsillos', 'name' => 'Chaleco de Bolsillos', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Como el de Iara: un bolsillo para cada cosa, y cada cosa en su bolsillo.'],
            ['code' => 'capa-de-lacre', 'name' => 'Capa de Lacre', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 6, 'intelligence' => 2, 'price' => 1300, 'min_level' => 9, 'droppable' => true, 'description' => 'Sellada en los bordes: lo que no pasa la revisión, no la atraviesa.'],
            ['code' => 'armadura-de-la-capitana', 'name' => 'Armadura de la Capitana', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Gris y violeta, con sellos en los hombros. Le queda grande a cualquiera que no sea Elefa.'],
            // Accesorios
            ['code' => 'silbato-del-muelle', 'name' => 'Silbato del Muelle', 'kind' => 'accessory', 'rarity' => 'common', 'dexterity' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Si el mensajero no silba, algo anda mal. Con este, silba siempre.'],
            ['code' => 'brujula-del-router', 'name' => 'Brújula del Router', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'No marca el norte: marca la dársena que le toca a cada barco.'],
            ['code' => Item::LIFEBUOY, 'name' => 'Salvavidas del finally', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'El que estaba atado a la grúa «por si acaso», y sacó a Nilo del agua. Equipado, en cada expedición te levanta una vez con la mitad de la vida.'],
            ['code' => 'pluma-de-pico', 'name' => 'Pluma de Pico', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Con la mancha violeta. Pico la perdió robando algo; nadie sabe qué.'],
            // Pociones
            ['code' => 'te-de-fermin', 'name' => 'Té de Fermín', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'Fermín lo toma a la misma hora todos los días, y lo anota. En las expediciones se toma solo si la vida baja mucho.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'silbato-dentado', 'name' => 'Silbato Dentado', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 1, 'dexterity' => 2, 'luck' => 1, 'description' => 'El Silbato del Muelle con colmillos de orco: ahora también muerde.'],
            ['code' => 'gancho-de-huesos', 'name' => 'Gancho de Huesos', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'intelligence' => 3, 'description' => 'El Gancho de Grúa con dientes de goblin y huesos en la cadena.'],
            ['code' => 'impermeable-acolchado', 'name' => 'Impermeable Acolchado', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'El Impermeable de Farera forrado con musgo de troll: ni el frío entra.'],
            ['code' => 'arpon-de-la-garra', 'name' => 'Arpón de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'dexterity' => 4, 'description' => 'El Arpón del Triple Igual con garras de ogro y escamas de dragón: compara y corta.'],
            // Lo que gana Nilo en la historia
            ['code' => 'bolso-roto', 'name' => 'Bolso Roto', 'kind' => 'story', 'description' => 'El bolso de cuero de Nilo, con la costura rota por la tormenta. Lo que entra, se cae por el agujero.'],
            ['code' => 'caracola-de-la-sirena', 'name' => 'Caracola de la Sirena', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'intelligence' => 2, 'description' => 'La dejó la Sirena al callarse. Si la escuchás, te dice el tipo de verdad de cada cosa.'],
            ['code' => 'martillo-del-carpintero', 'name' => 'Martillo del Carpintero de Moldes', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'strength' => 1, 'dexterity' => 1, 'description' => 'Con este se rearmó el Gólem pieza por pieza: cada clava en su lugar.'],
            ['code' => 'bolso-remendado', 'name' => 'Bolso Remendado', 'kind' => 'accessory', 'rarity' => 'epic', 'defense' => 1, 'intelligence' => 3, 'luck' => 3, 'description' => 'Iara le cosió un bolsillo con su nombre bordado, para lo que tiene que recordar. Ya no se cae nada.'],
            ['code' => 'llave-de-la-bodega', 'name' => 'Llave de la Bodega', 'kind' => 'accessory', 'rarity' => 'epic', 'defense' => 2, 'intelligence' => 2, 'luck' => 2, 'description' => 'La soltó la Serpiente Marina al irse al fondo. Abre cualquier estantería, pero solo con la consulta bien hecha.'],
            ['code' => 'ficha-de-la-tormenta', 'name' => 'Ficha de la Noche de la Tormenta', 'kind' => 'story', 'description' => 'Una ficha de hace veinte años: dos envíos sin remitente, sellados con lacre de vidrio de colores, llegaron la noche en que se apagó el Faro.'],
            ['code' => 'morral-del-correo-mayor', 'name' => 'Morral del Correo Mayor', 'kind' => 'armor', 'rarity' => 'legendary', 'defense' => 12, 'intelligence' => 3, 'luck' => 2, 'description' => 'Un compartimiento numerado para cada pedido: nada se pierde y todo se encuentra. Elefa se lo dio a Nilo con el Faro prendido.'],
            ['code' => 'mensaje-para-quien-llegue', 'name' => 'Mensaje para quien llegue', 'kind' => 'story', 'description' => 'El sobre que Elefa guardó veinte años, sellado con vidrio de colores. Al romper el sello, un balcón con cuatro portales.'],
        ],
        // La Feria de las Luces (JavaScript, D115, docs/historias/javascript.md): la tienda de premios del Flaco Ruiz.
        // Lo que dan los jefes (la Ficha del Goblin, el Hilo de Oro…) lo crea el importador con el curso.
        'javascript' => [
            // Armas
            ['code' => 'arco-de-feria', 'name' => 'Arco de Feria', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'De los del puesto de Bruno y Tati: liviano, pintado de rojo y amarillo, y más firme de lo que parece.'],
            ['code' => 'vara-de-farolero', 'name' => 'Vara de Farolero', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'Larga, con mecha en la punta. Lucio tiene una igual y dice que la suya prende mejor.'],
            ['code' => 'arco-de-faroles', 'name' => 'Arco de Faroles', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Lleva dos farolitos atados a las puntas, que se prenden cuando alguien tensa la cuerda.'],
            ['code' => 'honda-del-puesto', 'name' => 'Honda del Puesto', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Tira bolitas de cristal. Dicen que el Vidriero la usaba para voltear patos de hojalata.'],
            ['code' => 'arco-de-cometa', 'name' => 'Arco de Cometa', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Hecho con una vara que cayó del cielo una noche de fuegos. La flecha deja una estela de colores.'],
            // Ropa
            ['code' => 'chaleco-de-feria', 'name' => 'Chaleco de Feria', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'Rojo y abotonado, con un bolsillo para las fichas y otro para lo que sobre.'],
            ['code' => 'abrigo-del-farolero', 'name' => 'Abrigo del Farolero', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Largo y azul, para las noches de avenida. Huele un poco a mecha.'],
            ['code' => 'saco-de-arquera', 'name' => 'Saco de Arquera', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Largo hasta los muslos y reforzado en el hombro. Saeta lo aprueba, y eso es mucho decir.'],
            ['code' => 'coraza-de-vitrales', 'name' => 'Coraza de Vitrales', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Placas de vidrio de colores en un marco de plomo. Resiste golpes, y de noche brilla sola.'],
            // Accesorios
            ['code' => 'libreta-de-la-consola', 'name' => 'Libreta de la Consola', 'kind' => 'accessory', 'rarity' => 'common', 'intelligence' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Para anotar lo que pasó, en el orden en que pasó. Ayuda más de lo que parece.'],
            ['code' => 'reloj-de-saeta', 'name' => 'Reloj de Saeta', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Un relojito de arena de bolsillo. Sirve para aprender lo más difícil de la Torre: esperar.'],
            ['code' => 'ficha-de-la-suerte', 'name' => 'Ficha de la Suerte', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Una ficha de la Feria que siempre cae del mismo lado. Nadie sabe de cuál, hasta que cae.'],
            // Pociones
            ['code' => 'pan-con-miel', 'name' => 'Pan con Miel', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'El de Doña Mirta, todavía tibio. Cura lo que haga falta y levanta el ánimo.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'arco-dentado', 'name' => 'Arco Dentado', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'description' => 'El Arco de Feria con dientes de goblin en las puntas y huesos en la empuñadura. Ya no parece de juguete.'],
            ['code' => 'abrigo-acolchado', 'name' => 'Abrigo Acolchado', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'El Abrigo del Farolero forrado con musgo de troll: abriga, amortigua y no se engancha en las escaleras.'],
            ['code' => 'arco-de-la-garra', 'name' => 'Arco de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'intelligence' => 4, 'description' => 'El Arco de Faroles con garras de ogro y escamas de dragón: los farolitos ahora arden en colores.'],
        ],
        // El Conservatorio de Do Sostenido (C#, D119, docs/historias/csharp.md): el taller de Don Cedro, el luthier.
        // Lo que dan los jefes va al final, con su nombre igual al `item:` de la micro-misión.
        'csharp' => [
            // Armas
            ['code' => 'arco-de-estudio', 'name' => 'Arco de Estudio', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'Un arco de violín de los que se prestan en el Conservatorio. Tiene la crin un poco gastada y mucha paciencia.'],
            ['code' => 'batuta-de-ensayo', 'name' => 'Batuta de Ensayo', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'De madera clara, con mango de corcho. Clave tiene una igual y la golpea contra el atril cuando algo no compila.'],
            ['code' => 'arco-de-crin-de-plata', 'name' => 'Arco de Crin de Plata', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Don Cedro le puso crin plateada y una punta de nácar. Suena limpio aunque la mano tiemble.'],
            ['code' => 'diapason-de-acero', 'name' => 'Diapasón de Acero', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Golpeado contra cualquier cosa, da un La perfecto. A los ogros les zumban los oídos durante horas.'],
            ['code' => 'arco-de-la-tormenta', 'name' => 'Arco de la Tormenta', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Hecho con la madera de un cedro que partió un rayo. Cada nota deja una chispa azul en el aire.'],
            // Ropa
            ['code' => 'chaleco-de-ensayo', 'name' => 'Chaleco de Ensayo', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'Bordó, abotonado hasta arriba, con un bolsillo para el lápiz de las correcciones.'],
            ['code' => 'capa-de-concierto', 'name' => 'Capa de Concierto', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Azul noche, larga y forrada en dorado. Se cierra con un broche en forma de clave de sol.'],
            ['code' => 'levita-del-conservatorio', 'name' => 'Levita del Conservatorio', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'La de los alumnos avanzados: negra, larga y con botones de bronce. Clave dice que pesa lo que pesa la responsabilidad.'],
            ['code' => 'coraza-de-tubos', 'name' => 'Coraza de Tubos', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Placas de bronce con forma de tubos de órgano. Cuando le pegan, suena un acorde y quien pegó se queda escuchando.'],
            // Accesorios
            ['code' => 'metronomo-de-bolsillo', 'name' => 'Metrónomo de Bolsillo', 'kind' => 'accessory', 'rarity' => 'common', 'intelligence' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Tic, tac, tic, tac. Ayuda a hacer las cosas en orden, una por vez.'],
            ['code' => 'partitura-encantada', 'name' => 'Partitura Encantada', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Si la nota está mal escrita, se pone roja antes de que la toques. Como el ensayo general, pero en papel.'],
            ['code' => 'cuerda-de-la-suerte', 'name' => 'Cuerda de la Suerte', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Una cuerda de violín dorada que nunca se corta en medio de un concierto. Don Cedro jura que es la única.'],
            // Pociones
            ['code' => 'te-de-tilo', 'name' => 'Té de Tilo', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'El que Don Cedro toma mientras encola. Calma los nervios antes de subir al escenario y cura los raspones.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'batuta-dentada', 'name' => 'Batuta Dentada', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'description' => 'La Batuta de Ensayo con dientes de goblin y huesos en el mango. Ahora la orquesta obedece rápido.'],
            ['code' => 'capa-de-concierto-acolchada', 'name' => 'Capa de Concierto Acolchada', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'La Capa de Concierto forrada con musgo de troll: abriga en los patios y no hace ruido al caminar.'],
            ['code' => 'arco-de-crin-de-la-garra', 'name' => 'Arco de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'intelligence' => 4, 'description' => 'El Arco de Crin de Plata con garras de ogro y escamas de dragón: las notas salen como zarpazos de luz.'],
            // Lo que gana Ceci en la historia
            ['code' => 'csharp-diapason-verde', 'name' => 'Diapasón Verde', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'luck' => 2, 'description' => 'Lo dejó el Slime Desafinado al disolverse. Zumba bajito cuando falta un punto y coma cerca.'],
            ['code' => 'csharp-compas-perdido', 'name' => 'Compás Perdido', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 4, 'luck' => 2, 'description' => 'Lo dejó el Liche del Archivo Mudo al apagarse: un papel dorado doblado en cuatro, lo único que nunca se animó a borrar. Otra parte de la melodía del Vidriero.'],
            ['code' => 'csharp-campanilla-afinada', 'name' => 'Campanilla Afinada', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 4, 'luck' => 3, 'description' => 'La dejó el Duende de la Ventanilla al quedarse sin voz: una campanilla de vidrio que suena con la nota que le faltaba a la melodía del Vidriero.'],
            ['code' => 'csharp-partitura-del-coro', 'name' => 'Partitura del Coro', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 4, 'luck' => 2, 'description' => 'La dejó la Hidra del Coro al callarse. Una partitura dorada escrita por el Vidriero: otra parte de la melodía de la cajita.'],
            ['code' => 'csharp-escama-de-do-sostenido', 'name' => 'Escama de Do Sostenido', 'kind' => 'accessory', 'rarity' => 'legendary', 'intelligence' => 5, 'luck' => 4, 'description' => 'La dejó el Dragón del Conservatorio cuando Ceci tocó entera la melodía del Vidriero: una escama de bronce con forma de sostenido, tibia todavía. La última parte de la melodía.'],
            ['code' => 'csharp-cuerda-de-la-quimera', 'name' => 'Cuerda de la Quimera', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 3, 'dexterity' => 2, 'luck' => 1, 'description' => 'La cola de la Quimera de las Mil Partituras, enroscada y dorada. Vibra cuando un plano está bien hecho.'],
        ],
        // El Mirador de las Constelaciones (TypeScript, D115, docs/historias/typescript.md): la relojería de Don Péndulo.
        'typescript' => [
            // Armas
            ['code' => 'llave-de-aprendiz', 'name' => 'Llave de Aprendiz', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'Una llave inglesa chica de latón, de las que Tesla regala a sus aprendices. Ajusta cualquier tuerca, si se la mide antes.'],
            ['code' => 'martillo-de-relojero', 'name' => 'Martillo de Relojero', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'Diminuto y preciso. Don Péndulo dice que con un golpe bien medido se arregla lo que mil golpes rompen.'],
            ['code' => 'calibre-del-mirador', 'name' => 'Calibre del Mirador', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Un pie de rey pesado, de bronce, con las mordazas afiladas. Mide primero y pega después.'],
            ['code' => 'lanzatuercas', 'name' => 'Lanzatuercas', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Una ballestita de cobre que dispara tuercas con un soplido de vapor. Los goblins de cuerda le tienen terror.'],
            ['code' => 'baston-de-vapor', 'name' => 'Bastón de Vapor', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Un bastón de latón con una caldera chiquita en el puño. Al golpear, suelta una nube de vapor con chispas azules.'],
            // Ropa
            ['code' => 'chaleco-de-aprendiz', 'name' => 'Chaleco de Aprendiz', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'De cuero marrón, cerrado, con un bolsillo para cada herramienta y uno más para lo que se encuentre.'],
            ['code' => 'guardapolvo-de-la-fundicion', 'name' => 'Guardapolvo de la Fundición', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Largo y gris, de lona gruesa, con manchas de hollín que la fogonera llama condecoraciones.'],
            ['code' => 'gabardina-del-mirador', 'name' => 'Gabardina del Mirador', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Azul noche, larga y cerrada, con botones de latón en forma de estrella. Abriga en las guardias más frías.'],
            ['code' => 'coraza-de-engranajes', 'name' => 'Coraza de Engranajes', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Placas de latón con engranajes que giran al moverse. Cuando la golpean, los dientes se traban y el golpe no pasa.'],
            // Accesorios
            ['code' => 'antiparras-de-repuesto', 'name' => 'Antiparras de Repuesto', 'kind' => 'accessory', 'rarity' => 'common', 'intelligence' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Con lentes intercambiables: una lupa, una azul y una para ver estrellas. Siempre conviene tener otras.'],
            ['code' => 'reloj-de-bolsillo', 'name' => 'Reloj de Bolsillo', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Uno de los de Don Péndulo, con la tapa grabada con una constelación. Nunca se atrasa: espera.'],
            ['code' => 'estrella-de-vidrio', 'name' => 'Estrella de Vidrio', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Una estrella que se soltó del Planisferio y no quiso volver. Brilla más cuando algo encaja.'],
            // Pociones
            ['code' => 'chocolate-de-la-fogonera', 'name' => 'Chocolate de la Fogonera', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'Espeso y caliente, calentado en la caldera grande. Cura los raspones y las noches de guardia.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'llave-de-dientes', 'name' => 'Llave de Dientes', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'description' => 'La Llave de Aprendiz con dientes de goblin en la boca y huesos de alambre en el mango. Ya no parece de aprendiz.'],
            ['code' => 'guardapolvo-forrado', 'name' => 'Guardapolvo Forrado', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'El Guardapolvo de la Fundición forrado con musgo de troll: no deja pasar ni el calor de la caldera.'],
            ['code' => 'calibre-de-la-garra', 'name' => 'Calibre de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'intelligence' => 4, 'description' => 'El Calibre del Mirador con garras de ogro en las mordazas y escamas de dragón en la regla: mide y muerde.'],
        ],
        // Ciudad Arcadia (Videojuegos, D126, docs/VIDEOJUEGOS.md): el canje de fichas de Doña Ficha, en la Boletería.
        'videojuegos' => [
            // Armas
            ['code' => 'paleta-de-la-cancha', 'name' => 'Paleta de la Cancha', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'Una paleta blanca de las máquinas viejas de la Cancha. Devuelve todo lo que le tiran, si llegás a tiempo.'],
            ['code' => 'joystick-de-hierro', 'name' => 'Joystick de Hierro', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'La palanca de una máquina desarmada, con la bola roja bien gastada. Doña Ficha jura que era de un campeón.'],
            ['code' => 'lanzafichas', 'name' => 'Lanzafichas', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Una gomera de neón que tira fichas doradas. Los glitches salen corriendo cuando la ven.'],
            ['code' => 'espada-de-pixeles', 'name' => 'Espada de Píxeles', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Cuadrada, cian y un poco escalonada en los bordes, como en los juegos de antes. Corta derecho, nunca en diagonal.'],
            ['code' => 'baston-del-cubo', 'name' => 'Bastón del Cubo', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Un bastón negro con un cubo de colores en la punta que gira solo. Cuando pega, cada cara brilla de otro color.'],
            // Ropa
            ['code' => 'campera-de-la-boleteria', 'name' => 'Campera de la Boletería', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'Violeta, cerrada, con un bolsillo para las fichas y otro para las fichas de repuesto.'],
            ['code' => 'buzo-de-jugadora', 'name' => 'Buzo de Jugadora', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Con capucha y ribetes de neón magenta. Para las partidas largas de noche.'],
            ['code' => 'mono-de-maquinista', 'name' => 'Mono de Maquinista', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Mostaza y cerrado, como el de Arcadia, con rodilleras para meterse abajo de los gabinetes.'],
            ['code' => 'armadura-de-neon', 'name' => 'Armadura de Neón', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Placas negras con líneas de luz cian que se encienden cuando algo choca. Ningún Atraviesaparedes pasa.'],
            // Accesorios
            ['code' => 'auriculares-gamer', 'name' => 'Auriculares Gamer', 'kind' => 'accessory', 'rarity' => 'common', 'intelligence' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Grandes y acolchados, con una lucecita en cada oreja. Se escucha venir al Bucle Eterno desde lejos.'],
            ['code' => 'ficha-dorada', 'name' => 'Ficha Dorada', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Una de las fichas más viejas de Doña Ficha, con un joystick grabado. Nunca la quiso cambiar por nada, hasta hoy.'],
            ['code' => 'cubo-de-colores', 'name' => 'Cubo de Colores', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Un cubo chico que brilla desde adentro, primo del de Arcadia. Cambia de cara cuando algo encaja.'],
            // Pociones
            ['code' => 'gaseosa-de-la-boleteria', 'name' => 'Gaseosa de la Boletería', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'Burbujeante y violeta, en botella de vidrio. Doña Ficha la vende fría y con sorbete.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'paleta-dentada', 'name' => 'Paleta Dentada', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'description' => 'La Paleta de la Cancha con dientes de goblin en el borde y huesos en el mango. Ya no devuelve: muerde.'],
            ['code' => 'buzo-forrado', 'name' => 'Buzo Forrado', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'El Buzo de Jugadora forrado con musgo de troll: abriga en las noches más frías de la ciudad.'],
            ['code' => 'lanzafichas-de-la-garra', 'name' => 'Lanzafichas de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'intelligence' => 4, 'description' => 'El Lanzafichas con garras de ogro en la horqueta y escamas de dragón en la goma: tira fichas que arden.'],
        ],
        // El Corazón del Gólem (Ensamblador, D110, docs/historias/ensamblador.md): la taberna del pie. Armas
        'ensamblador' => [
            ['code' => 'llave-de-palanca', 'name' => 'Llave de Palanca', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'Una llave de bronce del largo de un brazo. Destraba palancas viejas… y espanta goblins.'],
            ['code' => 'martillo-de-remaches', 'name' => 'Martillo de Remaches', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'El de los enanos que remacharon al Gólem hace siglos. Todavía tiene polvo de bronce.'],
            ['code' => 'vara-del-interruptor', 'name' => 'Vara del Interruptor', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Una vara con un interruptor en la punta: según cómo esté, pega para un lado o para el otro.'],
            ['code' => 'lanza-del-arsenal', 'name' => 'Lanza del Arsenal', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'La cuarta del arsenal del muslo: la que elige Kira cuando sabe cuál es la más débil.'],
            ['code' => 'espada-de-brasa', 'name' => 'Espada de Brasa', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Forjada con una brasa que se le cayó al Dragón del Gólem. Todavía tibia.'],
            // Ropa
            ['code' => 'delantal-de-taberna', 'name' => 'Delantal de Taberna', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'Blanco, con una mancha de sopa que no sale. La tabernera dice que da suerte.'],
            ['code' => 'capa-de-circuitos', 'name' => 'Capa de Circuitos', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Oscura, de cuello alto, con líneas cian: como la de Nova, pero de tela de verdad.'],
            ['code' => 'coraza-de-bronce', 'name' => 'Coraza de Bronce', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Una placa del pecho del Gólem que sobró cuando lo armaron. Tiene pátina verde y un remache de más.'],
            ['code' => 'armadura-de-axon', 'name' => 'Armadura de Axón', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Bronce, engranajes a la vista y un ojo redondo en el pecho. Hace exactamente lo que le ordenás.'],
            // Accesorios
            ['code' => 'lupa-del-paso-a-paso', 'name' => 'Lupa del Paso a Paso', 'kind' => 'accessory', 'rarity' => 'common', 'intelligence' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Mirando por ella, cada orden se ve de a una. Los ogros la odian.'],
            ['code' => 'reloj-sin-agujas', 'name' => 'Reloj sin Agujas', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'El de la última página del grimorio. Las agujas le aparecen cuando hacés bien la cuenta.'],
            ['code' => 'engranaje-de-la-suerte', 'name' => 'Engranaje de la Suerte', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Un engranaje del Gólem que gira solo, para el lado que conviene.'],
            // Pociones
            ['code' => 'aceite-de-rodilla', 'name' => 'Aceite de Rodilla', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'Del barril que la tabernera le regaló al Gólem. Sirve para las rodillas y para los raspones.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'llave-dentada', 'name' => 'Llave Dentada', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'description' => 'La Llave de Palanca con dientes de goblin y huesos en el mango: destraba lo que sea.'],
            ['code' => 'capa-acolchada', 'name' => 'Capa Acolchada de Circuitos', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'La Capa de Circuitos forrada con musgo de troll: abriga y brilla.'],
            ['code' => 'vara-de-la-garra', 'name' => 'Vara de la Garra', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'intelligence' => 4, 'description' => 'La Vara del Interruptor con garras de ogro y escamas de dragón: decide y corta.'],
            // Lo que gana Nova en la historia
            ['code' => 'fragmento-del-vitral', 'name' => 'Fragmento del Vitral', 'kind' => 'story', 'description' => 'Un pedacito de vidrio de colores que apareció en el núcleo la noche en que Nova despertó. Alguien lo mandó desde el portal.'],
            ['code' => 'mochila-de-cinco-bolsillos', 'name' => 'Mochila de Cinco Bolsillos', 'kind' => 'accessory', 'rarity' => 'common', 'dexterity' => 1, 'luck' => 1, 'description' => 'La primera mochila de Nova: cinco bolsillos seguidos y un solo nombre. En el segundo, una pluma.'],
            ['code' => 'espatula-de-luz', 'name' => 'Espátula de Luz', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'dexterity' => 2, 'description' => 'Con ella Nova despegó al Slime de las Palancas, gota por gota. Todavía se le pega algo verde.'],
            ['code' => 'interruptor-del-ogro', 'name' => 'Interruptor del Ogro', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'luck' => 2, 'description' => 'El Ogro de las Banderas lo dejó al irse, riéndose. «Bien jugado, chispita.»'],
            ['code' => 'grimorio-de-los-numeros', 'name' => 'Grimorio de los Números', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 3, 'description' => 'El libro de bronce que Nova lleva colgado del cinturón: imprimir_numero, leer_numero y el reloj sin agujas.'],
            ['code' => 'escudo-de-plato', 'name' => 'Escudo de Plato', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 7, 'strength' => 2, 'description' => 'El plato que el Troll de la Pila ordenó él mismo arriba de la torre, antes de irse. Lo que se apila, se devuelve.'],
            ['code' => 'contrato-del-gremio', 'name' => 'Contrato del Gremio', 'kind' => 'story', 'description' => 'Firmado con pluma de bronce por la jefa del Gremio de Comerciantes. El primer trabajo de verdad del Gólem.'],
            ['code' => 'garrote-de-practica', 'name' => 'Garrote de Práctica', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'strength' => 2, 'description' => 'El del Autómata de Hierro, acolchado. Maese Ferrum se lo dejó a Kira de recuerdo.'],
            ['code' => 'corazon-de-brasa', 'name' => 'Corazón de Brasa', 'kind' => 'accessory', 'rarity' => 'legendary', 'defense' => 3, 'intelligence' => 4, 'luck' => 3, 'description' => 'La luz roja del Dragón del Gólem, que no murió: se apagó y se mezcló con la de Nova. Late despacio, tibia.'],
        ],
        // Crónicas en Inglés (D106, docs/historias/ingles.md): lo de Ada en los Talleres. Primaria es la Ada de 11 (útiles
        // de escuela y de cuento, nada da miedo); Secundaria, la de 15, escribiente del Gremio. Vende Ámbar.
        'ingles-primaria' => [
            // Armas
            ['code' => 'lapiz-de-ada', 'name' => 'Lápiz de Ada', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'El que le ata el pelo. Escribe, y si hace falta, pincha.'],
            ['code' => 'pluma-de-cristal', 'name' => 'Pluma de Cristal', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'intelligence' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'Escribe con tinta de luz cian. Lo que escribe, el Borrón no lo puede comer.'],
            ['code' => 'regla-de-los-renglones', 'name' => 'Regla de los Renglones', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Cada palabra en su renglón: «I am», nunca «am I» (salvo que preguntes).'],
            ['code' => 'crayon-de-los-siete-colores', 'name' => 'Crayón de los Siete Colores', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Red, blue, yellow, green… Teo lo usa para los bocetos y dice los colores todos juntos.'],
            ['code' => 'pluma-del-profe', 'name' => 'Pluma del Profe', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Una copia de la del Cronista del Gremio. Escribe en todas las lenguas, pero contesta en la Común.'],
            // Ropa
            ['code' => 'buzo-de-aprendiz', 'name' => 'Buzo de Aprendiz', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'Abrigado y con un bolsillo para el lápiz de repuesto.'],
            ['code' => 'capa-de-letras', 'name' => 'Capa de Letras', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Azul petróleo, con el borde bordado de letras que se encienden al leer en voz alta.'],
            ['code' => 'delantal-de-tinta', 'name' => 'Delantal de Tinta', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Manchado de todas las tintas del Gremio. Las manchas no se mueven: ya revisaron.'],
            ['code' => 'poncho-de-los-vitrales', 'name' => 'Poncho de los Vitrales', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 6, 'intelligence' => 2, 'price' => 1300, 'min_level' => 9, 'droppable' => true, 'description' => 'Tejido con los colores de los vidrios de Nora: cuando le da el sol, dice su nombre en inglés.'],
            ['code' => 'manto-de-paginas', 'name' => 'Manto de Páginas', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Hecho de páginas del Gran Libro que ya están escritas. El Borrón no se le acerca.'],
            // Accesorios
            ['code' => 'senalador-de-eco', 'name' => 'Señalador de Eco', 'kind' => 'accessory', 'rarity' => 'common', 'dexterity' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Una pluma que se le cayó a Eco. Marca la página justo donde te quedaste.'],
            ['code' => Item::ECHO_FEATHER, 'name' => 'Pluma de Eco', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Eco repite todo, hasta tu último paso. Equipada, en cada expedición te levanta una vez con la mitad de la vida.'],
            ['code' => 'anteojos-de-leer', 'name' => 'Anteojos de Leer', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Redondos y chiquitos, como los que Ada lleva colgados del cuello. Con ellos, ninguna letra se esconde.'],
            ['code' => 'gota-quieta', 'name' => 'Gota Quieta', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Un pedacito del Borrón que alguien leyó en voz alta: se quedó quieto y brilla.'],
            // Pociones
            ['code' => 'chocolatada-de-teo', 'name' => 'Chocolatada de Teo', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'Teo la prepara entre boceto y boceto. En las expediciones se toma sola si la vida baja mucho.'],
        ],
        'ingles-secundaria' => [
            // Armas
            ['code' => 'pluma-de-escribiente', 'name' => 'Pluma de Escribiente', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'La que el Gremio le da a cada escribiente nueva. Ada todavía guarda el lápiz de cuando tenía once.'],
            ['code' => 'pluma-de-tinta-de-luz', 'name' => 'Pluma de Tinta de Luz', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'intelligence' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'La de cristal de siempre, con la punta nueva: escribe más fino y más rápido.'],
            ['code' => 'compas-de-la-cartografa', 'name' => 'Compás de la Cartógrafa', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'Mide la distancia entre dos regiones y entre dos tiempos verbales.'],
            ['code' => 'abrecartas-del-gremio', 'name' => 'Abrecartas del Gremio', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Abre cualquier sobre sin romper el sello. Las cartas «para quien llegue» todavía se resisten.'],
            ['code' => 'pluma-de-tinta-viva', 'name' => 'Pluma de Tinta Viva', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Su tinta se mueve como el Borrón, pero escribe en vez de borrar.'],
            // Ropa
            ['code' => 'chaqueta-del-gremio', 'name' => 'Chaqueta del Gremio', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'Azul petróleo, con el escudo de los escribientes en la manga.'],
            ['code' => 'capa-de-las-regiones', 'name' => 'Capa de las Regiones', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Tiene un parche de cada región que Ada visitó. Quedan lugares libres.'],
            ['code' => 'gabardina-de-la-traductora', 'name' => 'Gabardina de la Traductora', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Con bolsillos para un diccionario de cada lengua arcana. Ninguno está lleno.'],
            ['code' => 'sobretodo-de-la-mensajera', 'name' => 'Sobretodo de la Mensajera', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 6, 'intelligence' => 2, 'price' => 1300, 'min_level' => 9, 'droppable' => true, 'description' => 'Resiste la lluvia del Puerto y el humo de las Forjas. Las cartas adentro llegan secas.'],
            ['code' => 'manto-del-portal', 'name' => 'Manto del Portal', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Bordado con las seis lenguas arcanas y, en el centro, una página que se escribe sola.'],
            // Accesorios
            ['code' => 'brujula-de-las-regiones', 'name' => 'Brújula de las Regiones', 'kind' => 'accessory', 'rarity' => 'common', 'dexterity' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'No marca el norte: marca la región donde alguien necesita una traducción.'],
            ['code' => Item::ECHO_QUILL, 'name' => 'Pluma de Eco Adulto', 'kind' => 'accessory', 'rarity' => 'rare', 'defense' => 2, 'strength' => 1, 'price' => 700, 'min_level' => 5, 'droppable' => true, 'description' => 'Larga como una cinta de tinta. Eco ya no repite palabras sueltas: repite el camino entero. Equipada, en cada expedición te levanta una vez con la mitad de la vida.'],
            ['code' => 'lentes-de-traductora', 'name' => 'Lentes de Traductora', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Los anteojos de leer de siempre, ahora con la montura dorada del Gremio.'],
            ['code' => 'lacre-de-las-cartas', 'name' => 'Lacre de las Cartas', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Un sello de vidrio de colores sin letras, igual al de las cartas «para quien llegue».'],
            // Pociones
            ['code' => 'te-de-ambar', 'name' => 'Té de Ámbar', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'Ámbar lo sirve en un vaso de vidrio casi sin burbujas. En las expediciones se toma solo si la vida baja mucho.'],
        ],
        // Prismalia, la Ciudad de Neón (React, D132, docs/historias/react.md): el puesto de prismas de la señora Lumen.
        'react' => [
            // Armas
            ['code' => 'vara-de-luz', 'name' => 'Vara de Luz', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 2, 'price' => 120, 'min_level' => 1, 'droppable' => true, 'description' => 'Un tubo de neón celeste con mango de vidrio, primo de la escoba de Ohm. Ilumina el camino y espanta la estática.'],
            ['code' => 'cortavidrios', 'name' => 'Cortavidrios', 'kind' => 'weapon', 'rarity' => 'common', 'attack' => 3, 'strength' => 1, 'price' => 300, 'min_level' => 3, 'droppable' => true, 'description' => 'La herramienta de los Talleres de Piezas: una ruedita de diamante que corta el vidrio derecho, si la mano no tiembla.'],
            ['code' => 'arco-de-neon', 'name' => 'Arco de Neón', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'price' => 900, 'min_level' => 6, 'droppable' => true, 'description' => 'De vidrio violeta, con una cuerda de luz. Las flechas son haces que salen de la cuerda y vuelven solos.'],
            ['code' => 'espada-de-vitral', 'name' => 'Espada de Vitral', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 6, 'dexterity' => 2, 'price' => 1200, 'min_level' => 8, 'droppable' => true, 'description' => 'Una hoja de vidrios de colores unidos con plomo. Cuando corta, deja en el aire una estela de colores.'],
            ['code' => 'baculo-del-nucleo', 'name' => 'Báculo del Núcleo', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 9, 'intelligence' => 4, 'droppable' => true, 'description' => 'Un bastón de cristal con una esfera de luz en la punta que late como el Núcleo Prisma. Zus no lo deja tocar.'],
            // Ropa
            ['code' => 'overol-de-pasarela', 'name' => 'Overol de Pasarela', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 2, 'price' => 100, 'min_level' => 1, 'droppable' => true, 'description' => 'Gris y cerrado, con cintas celestes que brillan de noche: el de los que arreglan los carteles allá arriba.'],
            ['code' => 'campera-de-neon', 'name' => 'Campera de Neón', 'kind' => 'armor', 'rarity' => 'common', 'defense' => 3, 'dexterity' => 1, 'price' => 280, 'min_level' => 3, 'droppable' => true, 'description' => 'Violeta, con capucha y ribetes de luz celeste que se encienden solos cuando oscurece.'],
            ['code' => 'gaban-de-cristal', 'name' => 'Gabán de Cristal', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'strength' => 1, 'price' => 850, 'min_level' => 6, 'droppable' => true, 'description' => 'Largo, azul noche y cerrado, con placas de vidrio cosidas en los hombros. Abriga en las torres más altas.'],
            ['code' => 'coraza-de-prisma', 'name' => 'Coraza de Prisma', 'kind' => 'armor', 'rarity' => 'epic', 'defense' => 9, 'intelligence' => 3, 'luck' => 1, 'droppable' => true, 'description' => 'Placas facetadas de cristal que descomponen la luz. Los golpes se desvían como rayos de colores.'],
            // Accesorios
            ['code' => 'gafas-de-prisma', 'name' => 'Gafas de Prisma', 'kind' => 'accessory', 'rarity' => 'common', 'intelligence' => 1, 'luck' => 1, 'price' => 150, 'min_level' => 2, 'droppable' => true, 'description' => 'Como las de la señora Lumen: cada lente ve un color distinto, y juntas ven lo que se esconde.'],
            ['code' => 'brujula-de-senal', 'name' => 'Brújula de Señal', 'kind' => 'accessory', 'rarity' => 'rare', 'intelligence' => 2, 'price' => 900, 'min_level' => 7, 'droppable' => true, 'description' => 'Su aguja de luz no marca el norte: marca la antena más cercana. Se agita cuando un pedido tarda.'],
            ['code' => 'pieza-maestra', 'name' => 'Pieza Maestra', 'kind' => 'accessory', 'rarity' => 'epic', 'intelligence' => 2, 'luck' => 3, 'droppable' => true, 'description' => 'Una pieza de vidrio que encastra en cualquier cartel de Prismalia. Dicen que la talló el Vidriero.'],
            // Pociones
            ['code' => 'licuado-de-aurora', 'name' => 'Licuado de Aurora', 'kind' => 'potion', 'rarity' => 'common', 'heal' => 40, 'price' => 30, 'min_level' => 1, 'description' => 'Violeta abajo y celeste arriba, como la aurora quieta. La señora Lumen lo sirve en un vaso de vidrio tallado.'],
            // Solo se fabrican en el taller (D93)
            ['code' => 'vara-dentada', 'name' => 'Vara Dentada', 'kind' => 'weapon', 'rarity' => 'rare', 'attack' => 5, 'intelligence' => 2, 'description' => 'La Vara de Luz con dientes de goblin en la punta y huesos atados en el mango. Ya no solo ilumina.'],
            ['code' => 'campera-forrada', 'name' => 'Campera Forrada', 'kind' => 'armor', 'rarity' => 'rare', 'defense' => 5, 'dexterity' => 2, 'description' => 'La Campera de Neón forrada con musgo de troll: ni el viento de las torres la atraviesa.'],
            ['code' => 'arco-de-garras', 'name' => 'Arco de Garras', 'kind' => 'weapon', 'rarity' => 'epic', 'attack' => 10, 'intelligence' => 4, 'description' => 'El Arco de Neón con garras de ogro en las puntas y escamas de dragón en el puño: sus haces arden.'],
        ],
        null => [
            ['code' => 'pocion-grande', 'name' => 'Poción Grande', 'kind' => 'potion', 'rarity' => 'rare', 'heal' => 90, 'price' => 80, 'min_level' => 6, 'description' => 'Sirve en cualquier mundo.'],
            ['code' => Item::RESPEC, 'name' => 'Pergamino del Reinicio', 'kind' => 'special', 'rarity' => 'epic', 'price' => 1500, 'min_level' => 5, 'description' => 'Al usarlo sobre un héroe, deja reacomodar sus puntos del principio una vez.'],
        ],
    ];

    /**
     * El pedido de imagen de cada ítem de ejemplo (cómo es el objeto); se completa en los que no tienen uno,
     * nunca pisa lo que escribió el docente. El estilo común lo suma Item::fullImagePrompt().
     */
    public const PROMPTS = [
        // Python: el Valle de la Serpiente (neón verde y cian)
        'vara-de-junco' => 'Una vara recta de junco verde del río, atada con cordel en la empuñadura, con una runa pequeña que brilla en la punta.',
        'pluma-de-la-copista' => 'Una pluma larga de escribir, violeta y lila, con punta de metal afilada como un estilete y una cinta de texto holográfico enroscada.',
        'baculo-del-interprete' => 'Un báculo de madera oscura coronado por una serpiente de piedra que sostiene un cristal verde; líneas de código flotan alrededor del cristal.',
        'daga-del-indice-cero' => 'Una daga fina de acero oscuro con un «0» grabado en la hoja que brilla en cian; guardia con forma de corchetes [ ].',
        'cetro-de-la-espiral' => 'Un cetro de plata con una espiral de luz verde en la punta, como un portal en miniatura que gira; escamas grabadas en el mango.',
        'tunica-de-aprendiz' => 'Una túnica sencilla de aprendiz, gris oscuro, doblada con prolijidad, con un borde verde apagado y una runa cosida en el pecho.',
        'capa-del-valle' => 'Una capa verde musgo con capucha, flotando como si la moviera el viento, con gotas de agua que resbalan sin mojarla.',
        'chaleco-de-escamas' => 'Un chaleco de cuero cubierto de escamas verdes superpuestas, cosidas una por una, con remaches de bronce.',
        'tunica-runica' => 'Una túnica larga azul oscuro con runas bordadas en hilo de luz cian que se encienden en hileras, colgada de un perchero de bronce.',
        'manto-de-ofidia' => 'Un manto amplio de escamas esmeralda y doradas, con una gran escama brillante en el broche, que ondula como el cuerpo de una serpiente.',
        'anillo-del-bucle' => 'Un anillo de plata con forma de flecha circular que vuelve sobre sí misma, con una piedrita verde que gira despacio.',
        'amuleto-del-traceback' => 'Un amuleto con forma de pergamino enroscado colgado de una cadena, con una línea de traceback grabada que brilla en violeta de abajo hacia arriba.',
        'colgante-de-la-sangria' => 'Un colgante con cuatro piedras cian alineadas a la misma distancia exacta, en un marco de plata rectangular.',
        'ojo-del-depurador' => 'Un monóculo dorado con un ojo de luz violeta en el lente, rodeado de pequeños engranajes y un insecto de metal posado en el borde.',
        'espiral-de-junco' => 'Una espiral tejida con junco verde, del tamaño de una mano, con una lucecita en el centro.',
        'espejo-del-troll' => 'Un espejo de mano ovalado, con marco de piedra cubierto de musgo, que refleja dos imágenes iguales desfasadas.',
        'pocion-de-curacion' => 'Un frasco redondo de vidrio con líquido verde luminoso, tapón de corcho y una etiqueta con una cruz.',
        'bolsa-de-cuero' => 'Una bolsita de cuero marrón atada con cordón, con algunas monedas de oro asomando.',
        'llave-del-puente' => 'Una llave grande de piedra negra con la cabeza en forma de serpiente enroscada y ojos verdes de musgo.',
        'morral-de-la-posada' => 'Un morral de lona gastado con muchas correas y parches, con una jarrita colgando del costado.',
        'el-bestiario' => 'Un libro grueso de tapas de cuero verde con dibujos de criaturas en relieve y un monóculo de luz cian apoyado encima.',
        'cofre-de-los-ecos' => 'Un cofrecito del tamaño de una nuez, de bronce, con ondas de sonido talladas en la tapa que vibran en cian.',
        'estante-portatil' => 'Un estante plegable de madera clara, abierto en tres tomos, con tiras de luz que separan cada libro.',
        'notas-del-viajero' => 'Un manojo de hojas viejas, húmedas y a medio borrar, atadas con un hilo, con la marca de agua de un pequeño vitral.',
        'pluma-del-archivista' => 'Una pluma de plata que escribe sola en el aire una línea de tinta violeta; restos de papel picado flotando alrededor.',
        'pieza-de-vitral' => 'Un fragmento de vitral de plomo y vidrios de colores, del tamaño de una moneda grande, que proyecta luces de colores.',
        'escudo-de-las-aserciones' => 'Un escudo redondo de bronce con una gran marca de verificación grabada en el centro que brilla en verde; remaches como engranajes.',
        'reloj-de-arena' => 'Un reloj de arena chiquito de bronce y vidrio, con arena verde luminosa que cae hacia arriba.',
        'tunica-encendida' => 'Una túnica de maga violeta oscura con todas sus runas encendidas en violeta brillante, de los pies a la capucha, que flota con luz propia.',
        'baba-de-slime' => 'Un frasquito con una gota de baba verde pegajosa y translúcida, con burbujas adentro.',
        'diente-de-goblin' => 'Un diente amarillento y puntiagudo de goblin, con una monedita pegada.',
        'hueso-de-esqueleto' => 'Un hueso blanco con runas apagadas grabadas, partido en una punta.',
        'colmillo-de-orco' => 'Un colmillo grande y curvo de orco, con una muesca en la base.',
        'musgo-de-troll' => 'Un puñado de musgo verde oscuro con pequeñas piedras incrustadas, que brilla apenas.',
        'garra-de-ogro' => 'Una garra gruesa y gris de ogro, con la uña rota.',
        'escama-de-dragon' => 'Una escama grande de dragón, verde oscuro iridiscente, con bordes que brillan como brasas.',
        'anillo-de-colmillos' => 'Un anillo de plata grueso con cinco colmillos pequeños de orco engarzados alrededor de una piedra verde.',
        'pluma-del-juicio' => 'Una pluma de escribir violeta con la punta de diente afilado y el cañón reforzado con anillos de hueso tallado.',
        'capa-de-musgo' => 'Una capa verde con capucha, forrada por dentro con musgo de troll que brilla apenas, con piedritas incrustadas.',
        'baculo-de-la-garra' => 'Un báculo de madera oscura con una serpiente de piedra en la punta, rodeada de tres garras de ogro y escamas de dragón que brillan como brasas.',
        // Java: el Imperio de las Clases (dorado de las catedrales y rojo de Zed)
        'ganzua-de-bronce' => 'Una ganzúa larga de bronce con el mango envuelto en cuero negro y un brillo rojo en la punta.',
        'baston-del-aduanero' => 'Un bastón de madera oscura con puntera y empuñadura de bronce, con el escudo de la Aduana grabado.',
        'sello-cortante' => 'Un sello de bronce grande, de mango largo, con el borde afilado como una hoja y la palabra «APROBADO» en relieve.',
        'estoque-del-casting' => 'Un estoque fino de acero con la guarda en forma de paréntesis ( ) y runas doradas en la hoja.',
        'compas-de-kaffa' => 'Un compás de arquitecto enorme, de bronce y oro, con una punta que deja una estela de luz dorada.',
        'capa-de-viajero' => 'Una capa marrón gastada de viajero, con capucha y un parche con el sello de la Aduana.',
        'chaqueta-de-la-aduana' => 'Una chaqueta azul oscuro de cuello alto con botones de bronce y vivos dorados, doblada con prolijidad.',
        'armadura-de-los-moldes' => 'Una armadura de placas gris acero, perfecta y simétrica, con las marcas del molde todavía visibles.',
        'gabardina-encapsulada' => 'Una gabardina negra larga con candados dorados pequeños en los bolsillos y el cuello alto.',
        'manto-imperial' => 'Un manto rojo profundo con planos de catedrales bordados en hilo de oro que brillan.',
        'taza-de-cafe' => 'Una taza de cerámica blanca con borde dorado, café humeante y un hilo de vapor que dibuja un engranaje.',
        'anillo-del-punto-y-coma' => 'Un anillo de bronce con un punto y coma ; de rubí engarzado.',
        'monoculo-del-compilador' => 'Un monóculo dorado con el lente rojo, que proyecta una línea de código marcada en rojo.',
        'sello-imperial' => 'Un sello de lacre dorado con el escudo del Imperio, colgado de una cadena fina.',
        'cafe-fuerte' => 'Un vaso de vidrio grueso con café negro humeante y una franja dorada, con una etiqueta con una cruz.',
        'taza-encantada' => 'Una taza de café humeante de porcelana azul con un asa hecha de cinco colmillos de orco curvados y un vapor que brilla.',
        'sello-dentado' => 'Un bastón de aduanero de madera oscura con un sello de bronce en la punta rodeado de dientes de goblin y pequeños huesos.',
        'chaqueta-forrada' => 'Una chaqueta azul de cuello alto con botones de bronce, forrada por dentro con musgo verde de troll que asoma por los bordes.',
        'estoque-de-la-garra' => 'Un estoque fino y largo con la guarnición hecha de garras de ogro y la hoja cubierta de escamas de dragón que brillan.',
        'llave-maestra' => 'Una llave maestra dorada y larga, con dientes que parecen engranajes y un mango que todavía conserva la forma de una ganzúa vieja, con un brillo cálido.',
        'remo-de-las-corrientes' => 'Un remo largo de madera clara con vetas de luz celeste que se mueven como corrientes de agua, con la pala grabada con olas.',
        'vitral-del-viajero' => 'Un vitral redondo de colores en un marco de plomo, envuelto a medias en una lona gastada, con una etiqueta de papel atada con un hilo.',
        'amuleto-de-la-campana' => 'Un amuleto con forma de campanita de bronce colgada de un cordón de cuero, con un brillo dorado que vibra como si sonara.',
        'linterna-del-espectro' => 'Una linterna antigua de hierro negro con vidrios esmerilados y una llama azul fría adentro, que proyecta un haz de luz pálida.',
        'guantes-del-artesano' => 'Un par de guantes de cuero marrón gastado con remaches y nudillos de bronce, y el sello de la Academia de los Moldes grabado en el dorso.',
        'sello-de-entrada' => 'Un sello de bronce antiguo con mango de piedra gris y la palabra «DECLARADO» en relieve, con un brillo azul en el borde.',
        'llave-del-vitral' => 'Una llave antigua de plomo con la cabeza hecha de vidrios de colores, como un vitral pequeño, con una etiqueta de papel atada.',
        // Las Forjas (C)
        'espada-rajada' => 'Una espada de aprendiz con una grieta que la atraviesa de punta a mango, con líneas cian apagadas en la hoja.',
        'espada-reforjada' => 'Una espada de acero oscuro recién reforjada, con la marca del martillo en la hoja y un brillo naranja de fragua en el filo.',
        Item::CORE_DUMP => 'Un amuleto con forma de gota de lava solidificada colgado de una cadena de hierro, con números chiquitos grabados que brillan en naranja.',
        'hilo-de-las-direcciones' => 'Un ovillo de hilo de cobre brillante con una punta que se estira sola señalando hacia un costado, con destellos cian.',
        'lampara-del-minero' => 'Una lámpara de minero de hierro y bronce con un vidrio grueso y una luz cian intensa adentro, con un gancho para colgar.',
        'libro-de-registros-de-plomo' => 'Un libro grueso con tapas de plomo gris y una cadena de hierro, entreabierto, con medidas y planos de un marco en las páginas.',
        // C: las Forjas de Hierro (naranja fragua, hierro y bronce)
        'espada-de-practica' => 'Una espada corta de hierro sin templar, gris opaco, con la empuñadura envuelta en cuero gastado y una etiqueta de precio de cartón atada con hilo.',
        'martillo-de-aprendiz' => 'Un martillo de herrero chico con cabeza de hierro negro y mango de madera, con las iniciales del dueño marcadas a fuego.',
        'sable-del-desborde' => 'Un sable curvo de acero con el número 255 grabado en la hoja, que brilla en naranja, y un 0 en cian cerca de la punta.',
        'florete-del-puntero' => 'Un florete fino de acero con una flecha grabada en la hoja que brilla en cian y una guardia de bronce con forma de asterisco.',
        'martillo-de-ferrum' => 'Un martillo de forja enorme de hierro negro con runas de enano que brillan en naranja, y un mango de roble con bandas de bronce.',
        'delantal-de-cuero' => 'Un delantal de herrero de cuero marrón con quemaduras chiquitas, un bolsillo con una tiza blanca y correas de bronce.',
        'chaleco-de-minero' => 'Un chaleco de cuero grueso reforzado con placas de hierro, con polvo de roca y un gancho para el farol.',
        'cota-alineada' => 'Una cota de malla de anillos de acero perfectamente alineados en filas, sin huecos, que brilla con un reflejo naranja.',
        'capa-ignifuga' => 'Una capa gris ceniza con bordes de hilo de bronce, con brasas que le caen encima y se apagan sin quemarla.',
        'armadura-de-la-fragua' => 'Una armadura de placas de hierro negro con vetas de lava naranja entre las placas, humeante, sobre un soporte de forja.',
        'calibre-de-bronce' => 'Un calibre de herrero de bronce pulido con marcas de medida grabadas, colgado de un cordón de cuero.',
        'anillo-del-sizeof' => 'Un anillo grueso de hierro con un pequeño número grabado y una piedra naranja que parece una pesa.',
        'antiparras-del-depurador' => 'Unas antiparras de herrero de bronce con lentes cian que muestran líneas de código y un punto rojo de alerta.',
        'sello-del-yunque' => 'Un sello redondo de bronce con un yunque y dos martillos grabados, que brilla con chispas naranjas.',
        'sopa-de-tizon' => 'Un cuenco de hierro con sopa humeante y un calibre de bronce chiquito apoyado en el borde, midiéndola.',
        'calibre-afilado' => 'Un calibre de bronce con las puntas reemplazadas por dos colmillos de orco curvos y afilados.',
        'martillo-dentado' => 'Un martillo de aprendiz con la cabeza rodeada de dientes de goblin y pequeños huesos atados con alambre.',
        'chaleco-acolchado' => 'Un chaleco de minero de cuero con forro de musgo verde de troll que asoma por las costuras.',
        'florete-de-la-garra' => 'Un florete fino de acero con garras de ogro en la guardia y escamas de dragón rojas en la hoja.',
        'hoja-templada' => 'Una espada larga y fina de acero templado con un filo que brilla en cian y una empuñadura envuelta en cuero, con vapor saliendo de la hoja.',
        'matriz-del-marco' => 'Un molde de plomo enorme con la forma de un marco de vitral redondo, con la inscripción «para quien llegue» grabada en el borde.',
        // La Ciudadela (C++)
        'llave-mellada' => 'Una llave inglesa grande de color cian con la boca mellada y un diente de engranaje de bronce todavía trabado adentro.',
        'engranaje-de-laton' => 'Un engranaje de latón pulido del tamaño de una mano, con una ventanita en el centro donde late una luz cian como un corazón de vapor.',
        'llave-ajustable' => 'Una llave inglesa cian con una tuerca de bronce que corre a lo largo del mango para ajustar la boca, con marcas de medida grabadas.',
        Item::CATCH => 'Un amuleto con forma de red tejida en hilo de bronce, colgado de una cadena fina, con nudos que brillan en cian.',
        'espejo-del-mimico' => 'Un espejo de mano ovalado con marco de cera gris que se derrite apenas, y un reflejo levemente distinto al de afuera.',
        'catalogo-de-plantillas' => 'Un libro grande con tapas de bronce y engranajes en el lomo, abierto en un plano de dos bisagras con medidas que no cierran.',
        'engranaje-del-portal' => 'Un engranaje enorme de bronce oscuro con dientes de formas raras, atado a una cadena cortada, con un brillo de vitral entre los dientes.',
        // HTML y CSS: los Talleres de los Vitrales (vidrio iridiscente y plomo)
        'fragmento-astillado' => 'Un fragmento de vidrio de colores iridiscente con una punta astillada, apoyado sobre un paño oscuro.',
        'fragmento-emplomado' => 'Un fragmento de vidrio de colores iridiscente rodeado de un marco de plomo gris, que proyecta rayos de luz de colores.',
        Item::VALIDATOR => 'Un amuleto de vidrio transparente con forma de escudo, colgado de una cadena de plomo, con una marca roja que brilla en el centro.',
        'monoculo-de-cristal' => 'Un monóculo de cristal tallado con facetas de colores y una cadenita de plata.',
        'plantilla-del-vidriero' => 'Una plantilla de papel grueso de un vitral redondo, con la inscripción «para quien llegue» escrita a mano en el borde.',
        'vitral-de-iris' => 'Un vitral redondo chico con un fragmento iridiscente en el centro y vidrios de colores alrededor, que brilla como un sol.',
        'marco-vacio' => 'Un marco de plomo redondo y vacío sobre una mesa de taller polvorienta, con un hueco en el centro.',
        'cortavidrios-de-aprendiz' => 'Un cortavidrios de mano con ruedita de acero y mango de madera clara, con una etiqueta de precio de cartón atada con hilo.',
        'tenaza-de-plomo' => 'Una tenaza de herrero chica con mangos envueltos en cuero y una tira de plomo gris doblada en la boca.',
        'soldador-del-flexbox' => 'Un soldador de estaño con mango de vidrio azul y la punta encendida, con tres piezas de vidrio de colores alineadas en fila delante.',
        'punzon-del-selector' => 'Un punzón fino de acero con mango de vidrio violeta y un aro de luz cian alrededor de la punta.',
        'vara-de-la-vitralista' => 'Una vara larga de madera oscura con un racimo de vidrios de colores en la punta que proyecta luz de arcoíris.',
        'delantal-de-vitralista' => 'Un delantal de cuero marrón con bolsillos llenos de lápices y trocitos de vidrio de colores.',
        'guardapolvo-del-boceto' => 'Un guardapolvo de tela clara manchado de carbonilla negra, colgado de una percha de madera.',
        'chaleco-de-la-caja' => 'Un chaleco acolchado con tres capas de colores bien marcadas (relleno, borde y margen) y botones de vidrio.',
        'capa-adaptable' => 'Una capa de tela iridiscente que cambia de color con la luz, con broche de vidrio redondo.',
        'armadura-de-vitral' => 'Una armadura de placas de vidrio de colores unidas con plomo, que brilla como un vitral con el sol detrás.',
        'lupa-de-ambar' => 'Una lupa redonda de vidrio amarillo ámbar con mango de bronce y una burbujita visible en el vidrio.',
        'anillo-del-contraste' => 'Un anillo de plata con una piedra mitad blanca y mitad negra, partida al medio.',
        'paleta-de-colores' => 'Una paleta de vitralista con doce círculos de vidrio de colores encastrados, sin ninguna letra ni número.',
        'broche-del-gremio' => 'Un broche redondo de plomo y vidrio con un rosetón de colores grabado, sobre un paño de terciopelo.',
        'limonada-de-ambar' => 'Un vaso de vidrio amarillo con limonada fresca y una rodaja de limón, sobre un mostrador de madera.',
        'lupa-dentada' => 'Una lupa de vidrio ámbar rodeada por un aro de colmillos blancos de orco.',
        'tenaza-de-huesos' => 'Una tenaza de herrero con mangos de hueso y dientes de goblin en la boca.',
        'guardapolvo-acolchado' => 'Un guardapolvo claro forrado por dentro con musgo verde, con costuras gruesas.',
        'punzon-de-la-garra' => 'Un punzón largo con garras de ogro en la empuñadura y escamas de dragón rojas en la hoja.',
        // C++: la Ciudadela de los Artífices (bronce, latón y rayos cian)
        'llave-de-tuercas' => 'Una llave de tuercas de acero gris con el mango envuelto en cinta y una tapa de frasco todavía enganchada en la boca.',
        'martillo-neumatico' => 'Un martillo de bronce con un pistón y un tubito de vapor en el mango, con una nube chiquita de vapor saliendo.',
        'destornillador-de-plantilla' => 'Un destornillador de latón con la punta hecha de piezas que se reacomodan, rodeada de un brillo cian.',
        'lanza-del-iterador' => 'Una lanza larga de bronce con una flecha luminosa cian que recorre la vara de punta a punta.',
        'bobina-de-tesla' => 'Una bobina de cobre enrollada sobre un mango de bronce, con rayos celestes que saltan de la punta.',
        'overol-de-mecanico' => 'Un overol de mecánico azul gastado con muchos bolsillos, cada uno con una llave asomando, y manchas de grasa.',
        'chaqueta-de-remaches' => 'Una chaqueta de cuero marrón cubierta de remaches de bronce puestos a mano, algunos torcidos.',
        'coraza-raii' => 'Una coraza de placas de latón que se abren y se cierran solas con engranajes chiquitos en las bisagras.',
        'capa-de-vapor' => 'Una capa gris translúcida hecha de vapor, que se deshace en los bordes, con broche de engranaje.',
        'armadura-del-artifice' => 'Una armadura de bronce pulido con líneas de plano azul grabadas que brillan en cian, sobre un soporte de taller.',
        'tuerca-de-la-suerte' => 'Una tuerca hexagonal de bronce grande, gastada y brillante, colgada de un cordón como un amuleto.',
        'anillo-del-const' => 'Un anillo de acero con un candado diminuto grabado y una piedra celeste quieta.',
        'visor-del-plano' => 'Un visor de bronce de un solo lente con líneas de plano azules que se ven a través del vidrio.',
        'cronometro-de-lyn' => 'Un cronómetro de bolsillo de bronce con la tapa abierta, agujas que brillan en cian y una cadena con una cinta azul.',
        'guiso-de-oto' => 'Un cuenco de bronce con guiso humeante, un cucharón apoyado y una mancha violeta sospechosa en el borde.',
        'tuerca-dentada' => 'Una tuerca de bronce con colmillos de orco curvos encastrados alrededor, colgada de un cordón.',
        'martillo-de-huesos' => 'Un martillo neumático de bronce con la cabeza rodeada de dientes de goblin y huesos atados con alambre.',
        'chaqueta-acolchada' => 'Una chaqueta de remaches forrada con musgo verde de troll que asoma entre los remaches.',
        'lanza-de-la-garra' => 'Una lanza de bronce con garras de ogro en la punta y escamas de dragón rojas a lo largo de la vara.',
        'llave-universal' => 'Una llave inglesa legendaria de bronce y cian con una boca hecha de piezas que se reacomodan solas, rodeada de líneas de plano luminosas.',
        // El Puerto (PHP)
        'remo-de-estibador' => 'Un remo de madera gastado, con la pala astillada y una soga violeta enrollada en el mango.',
        'gancho-de-grua' => 'Un gancho de grúa de hierro oscuro con un tramo de cadena gruesa, con un brillo violeta en la punta.',
        'baston-del-sellador' => 'Un bastón de metal coronado por un sello de lacre violeta redondo con un elefantito en relieve, sin letras.',
        'arpon-del-triple-igual' => 'Un arpón de bronce con tres puntas iguales y paralelas que brillan en cian.',
        'ancla-de-la-capitana' => 'Un ancla enorme de hierro viejo con incrustaciones violetas y una cadena con sellos de lacre.',
        'chaqueta-de-mensajero' => 'Una chaqueta corta azul noche con muchos bolsillos y costuras de luz cian, doblada con prolijidad.',
        'impermeable-de-farera' => 'Un impermeable largo amarillo oscuro de farera, colgado de una percha, con gotas de lluvia que brillan.',
        'chaleco-de-bolsillos' => 'Un chaleco azul petróleo lleno de bolsillos con sobres color crema asomando.',
        'capa-de-lacre' => 'Una capa violeta oscura con el borde sellado por una fila de sellos de lacre violeta.',
        'armadura-de-la-capitana' => 'Una armadura pesada gris y violeta con hombreras redondas con sellos de lacre y tiras de pergamino liso colgando.',
        'silbato-del-muelle' => 'Un silbato de bronce colgado de un cordón violeta, con un pequeño ancla grabada.',
        'brujula-del-router' => 'Una brújula de bronce cuya aguja apunta a una de varias dársenas dibujadas alrededor, con luz cian.',
        Item::LIFEBUOY => 'Un salvavidas redondo blanco con franjas violetas, con una soga atada y gotas de agua, que brilla suave.',
        'pluma-de-pico' => 'Una pluma de gaviota blanca y gris con una mancha violeta brillante, flotando.',
        'te-de-fermin' => 'Una taza de lata con té humeante y una libretita cerrada apoyada al lado.',
        'silbato-dentado' => 'Un silbato de bronce rodeado de colmillos de orco curvos, colgado de un cordón.',
        'gancho-de-huesos' => 'Un gancho de grúa de hierro con dientes de goblin y huesos atados a la cadena con alambre.',
        'impermeable-acolchado' => 'Un impermeable amarillo de farera forrado con musgo verde de troll que asoma por las costuras.',
        'arpon-de-la-garra' => 'Un arpón de tres puntas con garras de ogro en las puntas y escamas de dragón rojas en el mango.',
        'bolso-roto' => 'Un bolso cruzado de cuero marrón gastado con la costura rota y sobres con sello violeta cayéndose por el agujero.',
        'caracola-de-la-sirena' => 'Una caracola marina nacarada, violeta y verde agua, colgada de un cordón de algas, con burbujas brillantes alrededor.',
        'martillo-del-carpintero' => 'Un martillo de carpintero de madera de barco con clavos de bronce y una soga en el mango.',
        'bolso-remendado' => 'Un bolso cruzado de cuero marrón con un parche nuevo cosido con hilo turquesa y un bolsillo bordado, lleno de sobres.',
        'llave-de-la-bodega' => 'Una llave grande de hierro antiguo con la cabeza en forma de estantería con fichas, mojada y con un brillo cian.',
        'ficha-de-la-tormenta' => 'Una ficha de cartón amarillenta y gastada con dos sobres dibujados y un faro apagado, sin letras.',
        'morral-del-correo-mayor' => 'Un morral de cuero fino legendario con muchos compartimientos numerados por puntitos de luz, cierres de bronce y un sello de lacre violeta, rodeado de un aura dorada.',
        'mensaje-para-quien-llegue' => 'Un sobre amarillento viejo sellado con un sello de vidrio de colores (rojo, ámbar, azul), sin letras.',
        // Crónicas en Inglés · Primaria: útiles de escuela de cuento (tinta azul con brillos cian, vidrio de colores)
        'lapiz-de-ada' => 'Un lápiz de madera amarillo, corto y mordido en la punta de atrás, con una cinta roja atada como para sostener un rodete.',
        'pluma-de-cristal' => 'Una pluma de escribir de cristal transparente con tinta de luz cian brillando en la punta, dejando una estela de letras.',
        'regla-de-los-renglones' => 'Una regla de madera clara con renglones grabados y palabras en inglés escritas en orden («I am», «you are»), con el borde brillante.',
        'crayon-de-los-siete-colores' => 'Un crayón grueso de caricatura con siete franjas de colores del arcoíris, con chispas de color saliendo de la punta.',
        'pluma-del-profe' => 'Una pluma larga de ave, plateada y violeta, con el cálamo dorado y runas de varias lenguas flotando alrededor.',
        'buzo-de-aprendiz' => 'Un buzo infantil abrigado azul petróleo, doblado con prolijidad, con un bolsillo del que asoma un lápiz.',
        'capa-de-letras' => 'Una capa corta infantil azul petróleo con el borde bordado de letras del alfabeto que brillan en cian.',
        'delantal-de-tinta' => 'Un delantal de tela cruda manchado con gotas de tinta azul, violeta y cian, con bolsillos para plumas.',
        'poncho-de-los-vitrales' => 'Un poncho infantil tejido con rombos de los colores de un vitral (rojo, ámbar, azul, verde), con reflejos como de vidrio.',
        'manto-de-paginas' => 'Un manto hecho de páginas de libro cosidas, escritas con letra prolija en tinta cian, flotando suavemente.',
        'senalador-de-eco' => 'Una pluma chiquita azul oscura con brillos cian usada como señalador, asomando entre las páginas de un libro.',
        'pluma-de-eco' => 'Una pluma de pájaro azul oscura de tinta con brillos cian, con letritas de luz que se desprenden de ella, colgando de un cordón.',
        'anteojos-de-leer' => 'Unos anteojos redondos chicos de marco de cobre, colgados de un cordón, sobre una página escrita.',
        'gota-quieta' => 'Una gota de tinta negra azulada, quieta y redonda como una perla, con una carita sonriente tenue y un brillo violeta.',
        'chocolatada-de-teo' => 'Una taza de vidrio con chocolatada humeante y un bigote de espuma, con un boceto de colores apoyado al lado.',
        // Crónicas en Inglés · Secundaria: lo de la escribiente del Gremio (más sobrio, cobre, cuero y tinta de luz)
        'pluma-de-escribiente' => 'Una pluma de escribir de cuero y cobre con el escudo del Gremio de los escribientes grabado en la empuñadura.',
        'pluma-de-tinta-de-luz' => 'Una pluma de cristal estilizada con punta de metal fina y una estela de tinta de luz cian que forma palabras.',
        'compas-de-la-cartografa' => 'Un compás de bronce de cartógrafa abierto sobre un mapa antiguo de regiones, con puntas brillantes.',
        'abrecartas-del-gremio' => 'Un abrecartas plateado con forma de pluma, con un sobre lacrado a medio abrir al lado.',
        'pluma-de-tinta-viva' => 'Una pluma negra de la que sale tinta viva que se mueve como humo y forma letras brillantes en el aire.',
        'chaqueta-del-gremio' => 'Una chaqueta juvenil azul petróleo con un escudo bordado en la manga, colgada de una percha.',
        'capa-de-las-regiones' => 'Una capa azul petróleo con parches cosidos de distintas regiones (una serpiente, un engranaje, un yunque, un ancla, un vitral).',
        'gabardina-de-la-traductora' => 'Una gabardina juvenil marrón con muchos bolsillos de los que asoman diccionarios chiquitos.',
        'sobretodo-de-la-mensajera' => 'Un sobretodo largo azul oscuro impermeable, con cartas lacradas asomando de un bolsillo interior.',
        'manto-del-portal' => 'Un manto azul profundo bordado con seis símbolos de lenguajes y una página brillante en el centro que se escribe sola.',
        'brujula-de-las-regiones' => 'Una brújula de bronce cuya aguja es una pluma y cuya esfera muestra seis regiones en vez de puntos cardinales.',
        'pluma-de-eco-adulto' => 'Una pluma larga de ave azul oscura con brillos cian que termina en una cinta de tinta, colgando de un cordón.',
        'lentes-de-traductora' => 'Unos anteojos redondos de marco dorado sobre una carta escrita en dos idiomas.',
        'lacre-de-las-cartas' => 'Un sello de lacre de vidrio de colores (rojo, ámbar, azul) sin letras, con un brillo violeta.',
        'te-de-ambar' => 'Un vaso de vidrio color ámbar con té humeante, con una burbujita atrapada en el vidrio.',
        // JavaScript: la Feria de las Luces (azul noche, faroles amarillos, rojo de feria y vidrio de colores)
        'arco-de-feria' => 'Un arco liviano de madera pintada a rayas rojas y amarillas, con cuerda blanca, estilo puesto de feria.',
        'vara-de-farolero' => 'Una vara larga de madera con una mecha encendida y un pequeño gancho de bronce en la punta.',
        'arco-de-faroles' => 'Un arco de madera oscura con un farolito amarillo encendido atado en cada punta.',
        'honda-del-puesto' => 'Una honda de madera y cuero con una bolita de cristal de colores en el cuero.',
        'arco-de-cometa' => 'Un arco elegante de madera azul noche con una estela de chispas de colores que sale de sus puntas.',
        'chaleco-de-feria' => 'Un chaleco rojo abotonado, con botones dorados y dos bolsillos, doblado de frente.',
        'abrigo-del-farolero' => 'Un abrigo largo azul oscuro abotonado, de lana gruesa, con cuello alto, de frente.',
        'saco-de-arquera' => 'Un saco largo de cuero marrón y tela azul, cerrado, con refuerzo de cuero en un hombro.',
        'coraza-de-vitrales' => 'Una coraza hecha de placas de vidrio de colores en un marco de plomo oscuro, como un vitral, con brillo suave.',
        'libreta-de-la-consola' => 'Una libreta chiquita de tapa azul con un lápiz atado con hilo amarillo; sin letras a la vista.',
        'reloj-de-saeta' => 'Un reloj de arena de bolsillo con marco de bronce y arena dorada brillante.',
        'ficha-de-la-suerte' => 'Una ficha redonda de feria, dorada y roja, con una estrella en el centro y un brillo mágico.',
        'pan-con-miel' => 'Un pan redondo tibio partido al medio, con miel dorada chorreando, sobre una servilleta a cuadros.',
        'arco-dentado' => 'Un arco de feria rojo y amarillo con dientes blancos en las puntas y huesitos atados a la empuñadura.',
        'abrigo-acolchado' => 'Un abrigo largo azul oscuro abotonado y acolchado, con musgo verde asomando en el cuello y los puños.',
        'arco-de-la-garra' => 'Un arco oscuro con farolitos de fuego de colores en las puntas, garras curvas y escamas rojas en la empuñadura.',
        'javascript-ficha-del-goblin' => 'Una ficha de feria grande de bronce, con una galera violeta chiquita grabada en el centro.',
        'javascript-farol-del-fantasma' => 'Un farol antiguo con vidrio celeste translúcido y una luz fría y triste adentro.',
        'javascript-hilo-de-oro' => 'Un ovillo chico de hilo dorado brillante, con una punta suelta que flota.',
        'javascript-flecha-de-regreso' => 'Una flecha de luz cian con plumas blancas, doblada suavemente en forma de arco, como si volviera.',
        'javascript-arco-del-vitral' => 'Un arco majestuoso hecho de vidrio de colores en marco dorado, como un vitral curvado, con cuerda de luz.',
        // TypeScript: el Mirador de las Constelaciones (latón, cobre, vapor y azul de noche)
        'llave-de-aprendiz' => 'Una llave inglesa chica de latón pulido, con la boca ajustable y un engranaje grabado en el mango.',
        'martillo-de-relojero' => 'Un martillo diminuto de relojero, de cabeza de latón y mango de madera oscura, al lado de un tornillito.',
        'calibre-del-mirador' => 'Un calibre (pie de rey) grande de bronce con mordazas afiladas, sin números ni marcas legibles.',
        'lanzatuercas' => 'Una ballesta chica de cobre con una caldera diminuta, cargada con una tuerca de latón, soltando un hilo de vapor.',
        'baston-de-vapor' => 'Un bastón de latón con una caldera chiquita en el puño, soltando vapor con chispas azules.',
        'chaleco-de-aprendiz' => 'Un chaleco de cuero marrón cerrado, con botones de bronce y muchos bolsillos chicos, de frente.',
        'guardapolvo-de-la-fundicion' => 'Un guardapolvo largo de lona gris, abotonado, con manchas de hollín, colgado de un perchero de hierro.',
        'gabardina-del-mirador' => 'Una gabardina larga azul noche, cerrada, con botones de latón en forma de estrella, de frente.',
        'coraza-de-engranajes' => 'Una coraza de placas de latón con engranajes de cobre a la vista y remaches, de frente.',
        'antiparras-de-repuesto' => 'Unas antiparras de latón con correa de cuero y tres lentes de recambio al lado (una lupa, una azul, una oscura).',
        'reloj-de-bolsillo' => 'Un reloj de bolsillo de oro abierto, con engranajes a la vista y una cadena, sin números en la esfera.',
        'estrella-de-vidrio' => 'Una estrella de cinco puntas de vidrio facetado que brilla dorado y celeste, flotando con chispas.',
        'chocolate-de-la-fogonera' => 'Un jarro de lata humeante con chocolate espeso, al lado de una pala de carbón chiquita.',
        'llave-de-dientes' => 'Una llave inglesa de latón con dientes blancos de goblin en la boca y alambre de cobre enrollado en el mango.',
        'guardapolvo-forrado' => 'Un guardapolvo largo gris abotonado y acolchado, con musgo verde asomando en el cuello y los puños.',
        'calibre-de-la-garra' => 'Un calibre grande de bronce con garras curvas de ogro en las mordazas y escamas rojas en la regla.',
        'typescript-escama-del-camaleon' => 'Una escama grande de vidrio emplomado que cambia de color (verde, violeta, naranja y azul), con borde de latón.',
        'typescript-molde-de-la-manticora' => 'Un molde de fundición de bronce con forma de estrella, colgado de un eslabón de cadena, con brillo ámbar.',
        'typescript-collar-del-cerbero' => 'Un collar de latón con tres vidrios redondos engarzados: uno azul, uno verde y uno naranja.',
        'typescript-lente-del-espejismo' => 'Una lente redonda de vidrio transparente con marco fino de latón y un reflejo violeta pálido adentro.',
        'typescript-calibre-del-vidriero' => 'Un calibre antiguo de latón dorado con incrustaciones de estrellas de vidrio celeste, brillando suave.',
        // Videojuegos: Ciudad Arcadia (neón violeta y cian, máquinas de juegos)
        'paleta-de-la-cancha' => 'Una paleta rectangular blanca de máquina de juegos vieja, con mango negro y un brillo de neón cian.',
        'joystick-de-hierro' => 'Una palanca de joystick de hierro con una bola roja gastada en la punta y la base cuadrada arrancada.',
        'lanzafichas' => 'Una gomera de neón violeta cargada con una ficha dorada brillante.',
        'espada-de-pixeles' => 'Una espada cian hecha de píxeles cuadrados, con bordes escalonados y empuñadura negra.',
        'baston-del-cubo' => 'Un bastón negro con un cubo de colores brillante en la punta, girando con chispas.',
        'campera-de-la-boleteria' => 'Una campera violeta cerrada con dos bolsillos llenos de fichas doradas, de frente.',
        'buzo-de-jugadora' => 'Un buzo oscuro con capucha y ribetes de neón magenta, cerrado, de frente.',
        'mono-de-maquinista' => 'Un mono de trabajo mostaza cerrado con rodilleras y muchos bolsillos, de frente.',
        'armadura-de-neon' => 'Una armadura de placas negras con líneas de luz cian encendidas, de frente.',
        'auriculares-gamer' => 'Unos auriculares gamer grandes y acolchados con una lucecita violeta en cada oreja.',
        'ficha-dorada' => 'Una ficha de máquina de juegos dorada y vieja con un joystick grabado, brillando.',
        'cubo-de-colores' => 'Un cubo chico de colores que brilla desde adentro, flotando con chispas.',
        'gaseosa-de-la-boleteria' => 'Una botella de vidrio con gaseosa violeta burbujeante y un sorbete a rayas.',
        'paleta-dentada' => 'Una paleta blanca de máquina de juegos con dientes blancos de goblin en el borde y huesitos atados al mango.',
        'buzo-forrado' => 'Un buzo oscuro con capucha, acolchado, con musgo verde asomando en el cuello y los puños.',
        'lanzafichas-de-la-garra' => 'Una gomera oscura con garras curvas de ogro en la horqueta y escamas rojas, cargada con una ficha en llamas.',
        'videojuegos-paleta-del-campeon' => 'Una paleta rectangular vieja de madera oscura pulida, gastada en la punta, con un anillo de bronce en el mango y un brillo dorado.',
        'videojuegos-destornillador-de-cristal' => 'Un destornillador de cristal transparente, con el mango de vitral de colores unido con plomo y la punta que brilla, con chispitas de colores alrededor.',
        'videojuegos-resorte-dorado' => 'Un resorte de oro en espiral, brillante y elástico, con una base redonda de bronce y chispitas doradas alrededor, como si estuviera por saltar.',
        'videojuegos-boleto-dorado' => 'Un boleto de tren antiguo de cartón dorado, con bordes troquelados y una estrellita perforada, que brilla suave como el oro.',
        'videojuegos-helice-de-plata' => 'Una hélice chiquita de avión de juguete, de dos palas, de plata brillante, con un remache de bronce en el centro y una estela de viento celeste.',
        'videojuegos-pieza-dorada' => 'Una pieza de cuatro cubitos de oro pegados en forma de T, que brilla suave desde adentro, liviana como una pluma, con chispitas doradas.',
        'videojuegos-escama-de-luz' => 'Una escama redondeada de vidrio translúcido que brilla verde y dorada como un vitral, con florcitas de vidrio reflejadas adentro.',
        'videojuegos-ladrillo-arcoiris' => 'Un ladrillo rectangular de vidrio biselado que brilla desde adentro con remolinos rosa, naranja, verde y violeta, con chispitas violetas y cian.',
        'videojuegos-fotograma-congelado' => 'Un cuadrito de vidrio celeste translúcido con la silueta de un fantasma redondo quieta adentro, sin copias.',
        'videojuegos-cable-de-las-dos-puntas' => 'Un cable antiguo trenzado de cobre y vidrio, enrollado, con un enchufe de bronce en cada punta y una chispa cian que corre por adentro.',
        'videojuegos-corazon-de-vitral' => 'Un vidrio redondo de vitral rojo y violeta unido con plomo, con forma de corazón, que late con una luz suave desde adentro.',
        // Ensamblador: el Corazón del Gólem (bronce, pátina verde, engranajes y luz cian)
        'llave-de-palanca' => 'Una llave inglesa grande de bronce con pátina verde, del largo de un brazo, con un remache brillante en el mango.',
        'martillo-de-remaches' => 'Un martillo de herrero de cabeza cuadrada de bronce, con remaches incrustados en la cabeza y polvo dorado.',
        'vara-del-interruptor' => 'Una vara de madera oscura con un interruptor de palanca de bronce en la punta y una lucecita cian encendida.',
        'lanza-del-arsenal' => 'Una lanza de bronce larga con punta en forma de hoja y cintas cian atadas bajo la punta.',
        'espada-de-brasa' => 'Una espada de hoja roja como una brasa, con grietas que brillan naranja y empuñadura de bronce.',
        'delantal-de-taberna' => 'Un delantal blanco de taberna doblado, con una mancha de sopa con forma de corazón y un bolsillo con una cuchara.',
        'capa-de-circuitos' => 'Una capa oscura de cuello alto, petróleo y obsidiana, con líneas de circuitos cian y detalles dorados, colgada de un perchero.',
        'coraza-de-bronce' => 'Una coraza de bronce con pátina verde y remaches, con un remache de más en el centro.',
        'armadura-de-axon' => 'Una armadura de bronce con engranajes a la vista en los hombros y un ojo redondo de cristal cian en el pecho.',
        'lupa-del-paso-a-paso' => 'Una lupa de bronce con el vidrio cian, y a través del vidrio se ven escalones de luz uno por uno.',
        'reloj-sin-agujas' => 'Un reloj de bolsillo de bronce redondo, abierto, sin números y sin agujas, con una chispa cian en el centro.',
        'engranaje-de-la-suerte' => 'Un engranaje de bronce dorado que gira solo en el aire, con un trébol grabado en el centro.',
        'aceite-de-rodilla' => 'Un frasquito de vidrio con aceite dorado espeso y un tapón de corcho, con una gota cayendo por el costado.',
        'llave-dentada' => 'Una llave inglesa de bronce con dientes de goblin incrustados y huesitos atados al mango.',
        'capa-acolchada' => 'Una capa oscura de cuello alto con líneas cian, forrada por dentro con musgo verde suave.',
        'vara-de-la-garra' => 'Una vara con un interruptor de bronce en la punta, rodeada de garras curvas y escamas rojas.',
        'fragmento-del-vitral' => 'Un pedazo triangular de vidrio de colores (rojo, ámbar, azul) que brilla con luz propia, sin letras.',
        'mochila-de-cinco-bolsillos' => 'Una mochila de bronce y cuero con cinco bolsillos iguales en fila; del segundo asoma una pluma de luz cian.',
        'espatula-de-luz' => 'Una espátula ancha de luz cian sólida con mango de bronce, con una gotita verde pegada en la punta.',
        'interruptor-del-ogro' => 'Un interruptor de palanca grande de bronce, arrancado de su tablero, con una lucecita cian encendida.',
        'grimorio-de-los-numeros' => 'Un libro chico de bronce cerrado con un candado abierto, con engranajes grabados en la tapa y una cadena para el cinturón.',
        'escudo-de-plato' => 'Un plato de metal grande y redondo convertido en escudo, con una correa de cuero atrás y marcas de la torre en el borde.',
        'contrato-del-gremio' => 'Un pergamino enrollado atado con cinta, con un sello de lacre en forma de balanza, sin letras visibles.',
        'garrote-de-practica' => 'Un garrote de hierro acolchado con tela gris y remaches, de entrenamiento.',
        'corazon-de-brasa' => 'Un corazón de cristal rojo brasa que late con luz naranja y cian en el centro, engarzado en bronce.',
        // C#: el Conservatorio de Do Sostenido (madera, bronce y azul noche)
        'arco-de-estudio' => 'Un arco de violín sencillo de madera marrón con crin blanca algo gastada y talón negro.',
        'batuta-de-ensayo' => 'Una batuta de director de orquesta de madera clara con mango de corcho redondeado.',
        'arco-de-crin-de-plata' => 'Un arco de violín elegante de madera oscura con crin plateada brillante y punta de nácar.',
        'diapason-de-acero' => 'Un diapasón de acero pulido en forma de horquilla, con ondas de sonido azules suaves alrededor.',
        'arco-de-la-tormenta' => 'Un arco de violín de madera partida por un rayo, con vetas azules luminosas y chispas eléctricas.',
        'chaleco-de-ensayo' => 'Un chaleco bordó abotonado hasta arriba, con un bolsillo y un lápiz asomando.',
        'capa-de-concierto' => 'Una capa larga azul noche forrada en dorado, cerrada con un broche dorado con forma de clave de sol.',
        'levita-del-conservatorio' => 'Una levita negra larga de concierto con botones de bronce y cuello alto.',
        'coraza-de-tubos' => 'Una coraza de bronce hecha de placas con forma de tubos de órgano de distintos largos.',
        'metronomo-de-bolsillo' => 'Un metrónomo chico de madera con forma de pirámide y péndulo de bronce.',
        'partitura-encantada' => 'Una hoja de partitura enrollada con pentagramas que brillan en dorado, sin notas legibles.',
        'cuerda-de-la-suerte' => 'Una cuerda de violín dorada enrollada en espiral, con un brillo cálido.',
        'te-de-tilo' => 'Una taza de porcelana blanca con té de tilo dorado humeante y una ramita de tilo al lado.',
        'batuta-dentada' => 'Una batuta de madera clara con dientes chicos de goblin incrustados y huesos atados en el mango.',
        'capa-de-concierto-acolchada' => 'Una capa larga azul noche acolchada con musgo verde en el forro y broche dorado.',
        'arco-de-crin-de-la-garra' => 'Un arco de violín de madera oscura con garras de ogro en el talón y escamas de dragón rojas a lo largo.',
        'csharp-cuerda-de-la-quimera' => 'Una cuerda de violín dorada enroscada como la cola de un animal, con un brillo violeta y hojitas de partitura sin letras flotando alrededor.',
        'csharp-compas-perdido' => 'Un papel dorado brillante doblado en cuatro, con un pentagrama de luz sin notas ni letras asomando en el borde y una vela chiquita encendida al lado.',
        'csharp-campanilla-afinada' => 'Una campanilla de vidrio transparente con borde dorado y badajo de cristal, colgando de una cinta bordó, con un brillo suave y ondas de sonido de luz alrededor, sin letras.',
        'csharp-partitura-del-coro' => 'Una partitura enrollada de papel dorado brillante, con pentagramas de luz sin notas ni letras, atada con una cinta bordó.',
        'csharp-escama-de-do-sostenido' => 'Una escama de bronce brillante con forma de signo de sostenido (dos rayas verticales cruzadas por dos inclinadas), con bordes dorados y un resplandor tibio naranja, sobre un trozo de papel quemado en los bordes, sin letras ni notas escritas.',
        'csharp-diapason-verde' => 'Un diapasón de cristal verde translúcido, con una gotita verde brillante en la punta.',
        // React: Prismalia, la Ciudad de Neón (vidrio de vitral, neón celeste y violeta)
        'vara-de-luz' => 'Un tubo de neón celeste recto y brillante, con un mango de vidrio esmerilado y una virola plateada.',
        'cortavidrios' => 'Una herramienta de cortar vidrio: mango de plata y una ruedita de diamante en la punta, sobre un trozo de vidrio celeste con un corte recto.',
        'arco-de-neon' => 'Un arco de vidrio violeta translúcido con una cuerda de luz celeste brillante y una flecha de luz apoyada.',
        'espada-de-vitral' => 'Una espada con la hoja de vidrios de colores (celeste, violeta, rosa, ámbar) unidos con plomo, y empuñadura plateada.',
        'baculo-del-nucleo' => 'Un bastón de cristal largo con una esfera de luz celeste en la punta que late, rodeada de anillos de neón violeta.',
        'overol-de-pasarela' => 'Un overol gris cerrado de trabajo, con cintas reflectantes celestes brillantes en el pecho y las piernas, de frente.',
        'campera-de-neon' => 'Una campera violeta cerrada con capucha y ribetes de luz celeste en los bordes, de frente.',
        'gaban-de-cristal' => 'Un gabán largo azul noche, cerrado, con placas de vidrio facetado cosidas en los hombros, de frente.',
        'coraza-de-prisma' => 'Una coraza de placas de cristal facetado que descomponen la luz en reflejos de arcoíris, de frente.',
        'gafas-de-prisma' => 'Unas gafas redondas de montura plateada con lentes de prisma, cada una de un color distinto (celeste y violeta).',
        'brujula-de-senal' => 'Una brújula de vidrio con una aguja de luz celeste que apunta a una antenita grabada en el borde, sin letras.',
        'pieza-maestra' => 'Una pieza de vidrio de colores con forma de rompecabezas, con bordes de plomo, que brilla desde adentro y flota con chispas.',
        'licuado-de-aurora' => 'Un vaso de vidrio tallado con un licuado violeta abajo y celeste arriba, con un sorbete de vidrio.',
        'vara-dentada' => 'Un tubo de neón celeste con dientes blancos de goblin en la punta y huesos atados con alambre en el mango.',
        'campera-forrada' => 'Una campera violeta cerrada con capucha, acolchada, con musgo verde asomando en el cuello y los puños.',
        'arco-de-garras' => 'Un arco de vidrio violeta con garras curvas de ogro en las puntas y escamas rojas de dragón en el puño, con cuerda de luz.',
        'react-velo-del-espectro' => 'Un velo de vidrio finísimo, empañado y translúcido, que flota doblado con brillos plateados, sin cara.',
        'react-guante-del-ladron' => 'Un guante negro de ladrón, de cuero fino, con las puntas de los dedos de vidrio celeste.',
        'react-ojo-de-la-bestia' => 'Un foco redondo de cartel viejo, de vidrio ámbar, que todavía da una luz suave y tranquila.',
        'react-espejo-partido' => 'Un espejo de mano redondo con marco plateado, rajado en varios pedazos que todavía reflejan luz violeta.',
        'react-antena-del-enjambre' => 'Una antenita de dron de vidrio con una lucecita verde en la punta, sobre un puñado de cristales apagados.',
        'react-escama-de-neon' => 'Una escama grande de vidrio de vitral con el borde de neón magenta y celeste, todavía tibia y brillante.',
        'react-pixel-del-glitch' => 'Un cubito de luz de colores, como un píxel gigante, que titila suave y deja caer chispitas cuadradas.',
        'react-filamento-del-fundido' => 'Un filamento de foco viejo enroscado en espiral, de cobre, que vuelve a brillar ámbar dentro de una burbuja de vidrio.',
        'react-agua-de-escarcha' => 'Una regadera chiquita de vidrio con agua celeste helada que brilla, con escarcha en el pico.',
        'react-boleto-de-luz' => 'Un boleto de tranvía hecho de luz plateada y celeste, con el borde troquelado y un tranvía dibujado, sin letras ni números.',
        // Comunes (sirven en cualquier mundo)
        'pocion-grande' => 'Un frasco grande de vidrio facetado con líquido rojo y dorado luminoso, tapón lacrado.',
        Item::RESPEC => 'Un pergamino enrollado con sello de cera dorado, del que salen flechas de luz que vuelven al centro.',
    ];

    public function handle(): int
    {
        $created = 0;
        foreach (self::CATALOG as $slug => $rows) {
            $course = $slug ? Course::where('slug', $slug)->first() : null;
            if ($slug && ! $course) {
                $this->warn("No está el curso «{$slug}»: salteo sus ítems.");

                continue;
            }
            foreach ($rows as $row) {
                $item = Item::firstOrCreate(['code' => $row['code']], [
                    ...$row,
                    'course_id' => $course?->id,
                    'in_shop' => isset($row['price']),
                    'droppable' => $row['droppable'] ?? false,
                ]);
                $created += (int) $item->wasRecentlyCreated;
                if (! $item->image_prompt && isset(self::PROMPTS[$item->code])) {
                    $item->update(['image_prompt' => self::PROMPTS[$item->code]]);
                }
            }
        }
        $this->info("Ítems de ejemplo: {$created} nuevos.");

        return self::SUCCESS;
    }
}
