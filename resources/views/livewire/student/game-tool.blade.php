<div @class(['mx-auto flex w-full max-w-5xl flex-col gap-6', 'p-4 sm:p-8' => ! $inWindow, 'p-3' => $inWindow])>
    <x-tool-header title="Juegos con SDL3 (prueba)" :in-window="$inWindow">
        El prototipo de la Ciudad Arcadia (D126): un juego en C con SDL3 que se edita y se juega acá mismo. Es el mismo
        archivo que compila con SDL3 de verdad en la compu.
    </x-tool-header>

    <x-code-runner :code="$starter" language="c" name="pong" keep="sdl-game" game download autocomplete data-test="game-tool" />

    <section class="panel flex flex-col gap-2 p-5 text-sm text-ink">
        <h2 class="font-display text-base font-semibold text-white">Para tener en cuenta</h2>
        <ul class="list-disc space-y-1 ps-5 text-ink-muted [&_code]:text-primary-bright [&_strong]:text-ink">
            <li><strong>Jugar</strong> compila tu código y abre la ventana del juego. Hacé clic en el juego para usar el teclado.</li>
            <li>El joystick o el control de consola se conecta por USB o Bluetooth: tocá un botón para que el navegador lo vea.</li>
            <li>Si el juego no llama nunca a <code>SDL_PollEvent</code>, <code>SDL_RenderPresent</code> ni <code>SDL_Delay</code>, se corta a los 3 segundos: es el Bucle Eterno.</li>
            <li>El texto de <code>SDL_RenderDebugText</code> es de 8 × 8 píxeles y no tiene tildes ni ñ (tampoco en SDL3 real). Para tildes y ñ, SDL3_ttf con <code>assets/fonts/DejaVuSans.ttf</code>, que ya viene. También vienen <code>assets/images/latita.png</code> (una hoja de 4 cuadros de 32 × 40), <code>assets/images/ficha.png</code>, <code>assets/sounds/ficha.wav</code> y <code>assets/music/arcadia.wav</code>.</li>
            <li>Andan también <strong>SDL3_image</strong>, <strong>SDL3_ttf</strong>, <strong>SDL3_mixer</strong> y <strong>SDL3_net</strong>. Los hilos (<code>SDL_CreateThread</code>) se turnan con el juego en cada pausa.</li>
            <li>Lo que el juego guarda con <code>SDL_GetPrefPath</code> (por ejemplo, los récords) queda en este navegador para la próxima vez.</li>
            <li>La red es <strong>de mentira</strong>: no sale a internet. Con <strong>Otra ventana</strong> se abre el mismo juego al lado y se conectan entre sí, como dos compus (uno anfitrión, el otro invitado).</li>
            <li>Anda en Chrome y en Edge actualizados.</li>
            <li><strong>Para la compu</strong> (arriba del juego) te da un <code>.zip</code> con el juego, SDL3 y un lanzador: en Windows, doble clic en <code>Jugar.bat</code>; en Linux, <code>./jugar.sh</code>. Usa el <code>gcc</code> del curso de C. <strong>Bajar</strong> te da solo el <code>.c</code>.</li>
        </ul>
    </section>
</div>
