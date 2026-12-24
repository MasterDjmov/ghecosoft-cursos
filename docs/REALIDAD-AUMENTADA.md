# Realidad aumentada (D148, idea anotada, sin programar)

Pedido del docente (2026-12-24): escanear una habitación o un lugar y después hacer aparecer objetos 2D o pixel art encima, «como Pokémon GO pero primero escaneando la zona». Por ahora solo queda anotado: no se programa sin su OK.

## 1. Dos cosas distintas

| | Mapa de afuera (lo de Pokémon GO) | Habitación escaneada (lo pedido) |
|---|---|---|
| Cómo se ubica | GPS del celular sobre un mapa de calles | La cámara detecta piso, mesas y paredes |
| Precisión | 5 a 10 m: «hay algo en esta plaza» | Centímetros: «hay algo sobre esta mesa» |
| En el navegador | Fácil (ubicación + un mapa como Leaflet) | WebXR: bien en Android con Chrome |
| iPhone | Sí | No en Safari (sin WebXR): hace falta app nativa |

## 2. Por qué 2D / pixel art

- Cada objeto es una imagen plana que siempre mira a la cámara (*billboard*): estilo «papel pegado en el mundo».
- Evita el problema de los modelos 3D (Hunyuan3D o Rodin, Blender, esqueleto y animación; ver la idea Blender → Godot).
- Las imágenes salen de lo que ya hay (bestiario, ítems, monturas, Gheco) o de Stitch.

## 3. Lo difícil: que la habitación se recuerde

Escanear y poner cosas en el momento es sencillo; que mañana sigan en el mismo lugar no. Las apps nativas reconocen el lugar (ARCore en Android, ARKit en iPhone); en el navegador casi no se puede.

**Truco propuesto: un cartel impreso como punto de partida.** Un código o un dibujo pegado en la pared o el piso. La app lo reconoce, lo toma como el centro y guarda cada objeto relativo a él. Así:
- el docente «arma» un aula con criaturas escondidas;
- cada alumno que apunta al cartel las ve en el mismo lugar;
- cada aula puede tener su cartel con sus propias criaturas.

Con un cartel impreso y MindAR también anda en iPhone, pero sin detectar superficies.

## 4. Fases propuestas

1. **Prototipo web para Android, fuera de la plataforma:** escanear (grilla sobre lo detectado), aparecen 3 a 5 sprites sobre piso y mesas, tocarlos para atraparlos.
2. **El cartel:** guardar el aula relativa al cartel y volver a verla igual otro día.
3. **Unirlo al juego de la plataforma:** criaturas del bestiario, ítems al inventario (siempre por `Inventory`, nunca a mano), expediciones.
4. **iPhone o detección más fina:** app nativa (Godot o Unity), solo si hace falta.

## 5. Límites y preguntas abiertas

- Claude no tiene celular ni cámara: escribe el código y lo prueba en la compu hasta donde se pueda; en el celular lo prueba el docente.
- ¿Para los alumnos dentro de la plataforma, para la propaganda de los cursos o para algo aparte?
- ¿Cuántos alumnos tienen Android? Si muchos tienen iPhone, conviene empezar por el cartel con MindAR.
- ¿Qué se atrapa y qué da: solo una figurita del bestiario, o premios del juego (oro, ítems)?
- El mapa de afuera con GPS (criaturas en plazas o en la escuela) queda como otra idea posible.
