# Bienvenida guiada y cuentas repetidas (D140)

> Propuesta 1, **a revisar** (2026-12-14). No se programa nada sin el OK del docente.

## 1. El problema

Varios alumnos nuevos se registran, entran, no entienden qué hacer con los cursos, se salen y **se crean otra cuenta**. Caso real: la misma persona, dos cuentas con un minuto de diferencia, el mismo teléfono, «Todavía no probó ningún curso». Por eso el docente pidió el botón para borrar alumnos (D87), pero eso arregla después lo que conviene evitar antes.

Hoy, al entrar por primera vez:

- *Mundos* muestra la tarjeta de bienvenida de D130 (texto de Configuración, botón «Elegí un curso para probar»). Es texto, y se cierra.
- Los cursos están en un carrusel 3D. Hay que descubrir que se pasa con las flechas y que «Probar gratis» abre la Clase 0.
- Nadie le dice **con qué usuario entra la próxima vez**. Sospecha fuerte: muchos «se vuelven a registrar» porque no saben con qué entrar.

## 2. Qué se propone

Son tres partes, en este orden de importancia.

### 2.1 Un paseo guiado (lo principal)

Es un recorrido visual de Gheco sobre la pantalla de verdad, no un texto para leer:

- Todo se oscurece menos el lugar que hay que mirar, que queda iluminado (un «foco»).
- Al lado del foco aparece Gheco con un globo corto (dos líneas como mucho) y los botones **Siguiente**, **Atrás** y **Saltar**.
- En los pasos de acción, el alumno **toca él mismo** lo iluminado, y así aprende haciendo.
- Arranca solo la primera vez que entra una cuenta nueva.
- Se puede volver a ver desde el botón **«¿Cómo se usa?»** del menú (o el «?» de Gheco).

Los pasos que se proponen:

| # | Dónde | Foco | Gheco dice (borrador) | Tipo |
|---|---|---|---|---|
| 1 | *Mundos* | El saludo con el nombre | «¡Hola, Sofi! Soy Gheco y te acompaño en la plataforma. Te muestro todo en un minuto.» | Siguiente |
| 2 | *Mundos* | Su usuario (una chapita nueva junto al saludo) | «Este es tu usuario: **@sofi_paz**. Anotalo: con esto y tu clave entrás la próxima vez. No hace falta crear otra cuenta.» | Siguiente |
| 3 | *Mundos* | El carrusel de cursos y sus flechas | «Cada mundo es un curso. Pasalos con las flechas (o deslizando el dedo) y mirá cuál te gusta.» | Toca una flecha |
| 4 | *Mundos* | El botón «Probar gratis» del curso del frente | «La primera clase de cada curso es gratis. Tocá **Probar gratis**.» | Toca el botón |
| 5 | Clase 0 | El cartel de prueba | «Estás en la Clase 0 de prueba: leé, mirá los ejemplos y resolvé los desafíos sin pagar nada.» | Siguiente |
| 6 | Clase 0 | La primera micro-misión y su botón **Ejecutar** | «Esto es una micro-misión: escribís el código acá y tocás **Ejecutar**. Si te trabás, está **Necesito ayuda**.» | Siguiente |
| 7 | Menú lateral | *Mundos*, la campanita y Herramientas | «Desde acá volvés a los cursos. En la campanita te llegan los avisos.» | Siguiente |
| 8 | Final | Gheco solo, en el centro | «Para seguir después de la Clase 0 se abona el curso. Cualquier duda, escribile al profe.» Botones **[WhatsApp del profe]** y **[Listo]**. | Termina |

Detalles:

- **En el celular**: el foco y el globo se acomodan abajo, y el paso 3 dice «deslizá». En el celular el menú lateral está cerrado: el paso 7 primero lo abre.
- **Si toca otra cosa o recarga**: el paso se guarda (`users.tour_step`), así que el paseo sigue donde quedó. Si navega a otro lado, el paseo espera y vuelve a aparecer al regresar a *Mundos* o a la Clase 0.
- **Saltar** lo da por terminado, y Gheco avisa: «Cuando quieras, lo ves de nuevo en ¿Cómo se usa?».
- **Lectura en voz alta** (D123): el globo usa el mismo botón de «leer en voz alta». **Modo enfoque**: el paseo lo respeta.
- **Quién lo ve**: las cuentas que se registran solas (las mismas de D130). A las cuentas que crea el docente se les ofrece, pero no arranca solo. Con abono, los pasos 5 y 8 cambian el texto («ya tenés el curso abierto»).
- **La tarjeta de D130** se queda (es el texto del docente). Se muestra al terminar o saltar el paseo, no encima.
- **Cómo se arma**: con Alpine y `data-tour="paso"` en los elementos de las vistas. No hace falta ninguna biblioteca nueva, y el texto de cada paso queda en un solo archivo. Si un elemento no está en la pantalla (por ejemplo, no hay cursos para probar), ese paso se saltea solo.

### 2.2 «Tu cuenta quedó lista»: mostrar el usuario

Al terminar el registro, antes de *Mundos*, aparece una pantalla corta:

- El **usuario** en grande, con el botón **Copiar**, y el aviso «Anotalo o sacale una captura: con esto entrás la próxima vez».
- Se recuerda la clave que eligió: «tu clave es la que acabás de escribir; si te la olvidás, la recuperás con tu mail» (o con el profe, si no dejó mail).
- Un botón **«Empezar el paseo»**, que lleva al paso 1.

Además, el mail y la campanita de bienvenida (D130) suman la línea «Tu usuario es @…», si todavía no la tienen. El login acepta usuario **o** mail, y se le dice así: «Usuario o mail».

### 2.3 Avisar si ya tiene cuenta

Al registrarse, si el **teléfono** ya pertenece a otra cuenta (comparando solo los dígitos), o si el **nombre y apellido** coinciden con una cuenta creada en las últimas 24 horas, el formulario no crea la cuenta enseguida. Primero avisa:

> Parece que ya tenés una cuenta. Entrá con tu usuario, o recuperá tu clave. Si no sos vos, seguí igual.

Botones: **[Entrar]**, **[Recuperar la clave]**, **[Escribirle al profe]** y **[Crear otra igual]**.

- **No se muestra el usuario de la otra cuenta**. Si se mostrara, cualquiera podría escribir un teléfono ajeno y averiguar el usuario de esa persona (hay menores). La recuperación va por mail, o la hace el profe por WhatsApp.
- El mail ya es único, así que con el mail no hace falta nada nuevo, solo que el mensaje de error diga lo mismo («ese mail ya tiene una cuenta: entrá o recuperá tu clave»).
- Es un aviso, no un bloqueo. Dos hermanos pueden compartir un teléfono.

### 2.4 Para el docente: las posibles repetidas

En *Alumnos → Nuevos* (D129) se marca con **«¿Repetida?»** la cuenta que comparte teléfono, o nombre y apellido, con otra. Va con un enlace a la otra y con el botón de borrar (D87) a mano.

También se anota cuánto del paseo hizo cada cuenta nueva: hasta qué paso llegó, si lo saltó o si lo terminó. Así se ve si sirve: si casi todos se van en el paso 4, el problema está en el carrusel.

## 3. Fases

1. **El paseo** (2.1) sobre *Mundos* y la Clase 0, con «¿Cómo se usa?» en el menú, y su prueba en Chrome (computadora y celular).
2. **«Tu cuenta quedó lista»** y el **aviso de cuenta repetida** (2.2 y 2.3), con sus tests de Pest.
3. **Para el docente** (2.4): la marca de repetidas y el avance del paseo en *Nuevos*.

Cada fase se frena para que el docente la pruebe con una cuenta nueva.

Base de datos (con una migración nueva):

- en `users`: `tour_step` (null = no empezó) y `tour_done_at`;
- nada más: las repetidas se calculan al mostrar, sin columnas.

## 4. Para decidir

1. ¿Los textos de Gheco van **fijos** (los escribimos acá), o **editables en Configuración**, como la bienvenida de D130? Propuesta: fijos. Son muchos y van atados a cada paso.
2. ¿El paseo arranca solo **también para las cuentas que crea el docente**? Propuesta: no; se les ofrece con un botón.
3. ¿En el paso 8 va el **WhatsApp del profe**? Ya está en Configuración (D130).
4. Cuenta repetida: ¿alcanza con avisar y dejar seguir? ¿O, cuando coincide el teléfono, se pide escribirle al profe?
5. ¿Hace falta un paseo corto **dentro de cada curso** la primera vez que se abre (el árbol, las monedas, el abono)? Propuesta: después, si el primero da resultado.
