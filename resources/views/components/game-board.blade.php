{{-- D126: la «ventana» del juego (SDL3 de la plataforma). Vive dentro de un x-data="codeRunner(...)" con game: usa
     gamePlaying, gameTitle, gamePads, output, status y error. El lienzo lo pone runners/sdl.js en x-ref="gameScreen". --}}
@props(['name' => 'juego.c'])

<div {{ $attributes->class('flex flex-col bg-[#05070d]') }} data-test="game-board">
    <div class="flex flex-wrap items-center gap-2 border-b border-outline/60 px-3 py-1.5 text-xs">
        <flux:icon name="puzzle-piece" variant="micro" class="text-primary-bright" />
        <span class="min-w-0 flex-1 truncate font-mono text-ink" x-text="gameTitle || 'El juego'">El juego</span>
        <span class="flex items-center gap-1 text-ink-muted" x-show="gamePads > 0" x-cloak title="Joysticks conectados">
            🎮 <span x-text="gamePads"></span>
        </span>
        {{-- D126, fase 6: el .zip con el juego, SDL3 y el lanzador, para jugarlo en la compu (Windows o Linux); se marca el
             sistema de esta compu. --}}
        <div class="relative" x-data="{ zipMenu: false, linux: /linux|x11/i.test(navigator.userAgentData?.platform ?? navigator.platform) && ! /android/i.test(navigator.userAgent) }"
            x-on:click.outside="zipMenu = false" x-on:keydown.escape="zipMenu = false">
            <button type="button" x-on:click="zipMenu = ! zipMenu" x-bind:disabled="gameZipping" data-test="game-zip"
                title="Un .zip con tu juego, SDL3 y un lanzador: se compila y se abre en tu compu con doble clic"
                class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-ink-muted transition hover:bg-surface-high hover:text-ink disabled:opacity-50">
                <flux:icon name="computer-desktop" variant="micro" />
                <span x-text="gameZipping ? 'Armando el .zip…' : 'Para la compu'">Para la compu</span>
            </button>
            <div x-show="zipMenu" x-cloak x-transition.opacity
                class="absolute end-0 top-full z-20 mt-1 flex w-56 flex-col rounded-md border border-outline bg-surface-low p-1 shadow-lg">
                <button type="button" x-on:click="zipMenu = false; gameDownload('windows', @js($name))" data-test="game-zip-windows"
                    class="flex flex-col rounded px-2 py-1.5 text-start hover:bg-surface-high">
                    <span class="text-ink">Bajar para Windows <span x-show="! linux" class="text-ink-muted">(esta compu)</span></span>
                    <span class="text-[11px] text-ink-muted">Doble clic en Jugar.bat</span>
                </button>
                <button type="button" x-on:click="zipMenu = false; gameDownload('linux', @js($name))" data-test="game-zip-linux"
                    class="flex flex-col rounded px-2 py-1.5 text-start hover:bg-surface-high">
                    <span class="text-ink">Bajar para Linux <span x-show="linux" x-cloak class="text-ink-muted">(esta compu)</span></span>
                    <span class="text-[11px] text-ink-muted">./jugar.sh en una terminal</span>
                </button>
                <p class="px-2 pt-1 pb-0.5 text-[11px] leading-snug text-ink-muted">Trae SDL3. Hace falta el compilador de C del curso de C (gcc).</p>
            </div>
        </div>
        {{-- La red de mentira (SDL3_net): otra copia del mismo juego, conectada con esta (anfitrión e invitado). --}}
        <button type="button" x-on:click="gameSecondRun" x-show="gamePlaying && ! gameSecond" x-cloak data-test="game-second"
            title="Abre el mismo juego en otra ventana, conectada con esta por la red de mentira (como dos compus)"
            class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-ink-muted transition hover:bg-surface-high hover:text-ink">
            <flux:icon name="square-2-stack" variant="micro" /> Otra ventana
        </button>
        <button type="button" x-on:click="gameFullscreen" x-show="gamePlaying" x-cloak data-test="game-fullscreen"
            class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-ink-muted transition hover:bg-surface-high hover:text-ink">
            <flux:icon name="arrows-pointing-out" variant="micro" /> Pantalla completa
        </button>
        <button type="button" x-on:click="gameStop" x-show="gamePlaying" x-cloak data-test="game-stop"
            class="inline-flex items-center gap-1 rounded-md bg-danger/15 px-2 py-1 font-medium text-danger transition hover:bg-danger/25">
            <flux:icon name="stop" variant="micro" /> Cerrar el juego
        </button>
    </div>

    {{-- La pantalla: el lienzo se estira al ancho y conserva la forma de la ventana del juego. --}}
    <div class="grid min-h-48 items-center bg-black" x-bind:class="gameSecond && 'gap-1 lg:grid-cols-2'" data-test="game-screen">
        <p class="p-6 text-center text-sm text-ink-muted" x-show="! gameStarted">Tocá <strong class="text-ink">Jugar</strong> para compilar y abrir la ventana del juego<span x-show="gameTest" x-cloak>, o <strong class="text-ink">Comprobar</strong> para que el robot de Arcadia lo pruebe solo</span>.</p>
        <div x-ref="gameScreen" wire:ignore x-show="gameStarted" x-cloak
            class="w-full [&_canvas]:mx-auto [&_canvas]:block [&_canvas]:outline-none [&_canvas]:[image-rendering:pixelated] [&_canvas:focus]:ring-2 [&_canvas:focus]:ring-primary-bright/60"></div>
        <div x-show="gameSecond" x-cloak class="flex flex-col" data-test="game-second-screen">
            <p class="flex items-center justify-between gap-2 bg-surface-low/60 px-2 py-1 font-mono text-[11px] text-ink-muted">
                <span>Ventana 2 · <span x-text="gameSecondStatus"></span></span>
                <button type="button" x-on:click="gameSecondStop" class="text-danger hover:underline">Cerrar</button>
            </p>
            <div x-ref="gameScreen2" wire:ignore
                class="w-full [&_canvas]:mx-auto [&_canvas]:block [&_canvas]:outline-none [&_canvas]:[image-rendering:pixelated] [&_canvas:focus]:ring-2 [&_canvas:focus]:ring-primary-bright/60"></div>
        </div>
    </div>

    <p class="border-t border-outline/60 px-3 py-1.5 font-mono text-[11px]" data-test="game-status"
        x-bind:class="error ? 'text-danger' : (running ? 'text-primary-bright motion-safe:animate-pulse' : 'text-ink-muted')" x-text="status"></p>
    <pre class="max-h-48 overflow-auto border-t border-outline/60 px-3 py-2 font-mono text-xs whitespace-pre-wrap" x-show="output && ! lines" x-cloak
        data-test="game-output" x-bind:class="error ? 'text-danger' : 'text-success'" x-text="output"></pre>
    {{-- Comprobar (micro-misión): lo que vio el robot, renglón por renglón, con ✓ o ✗ frente a lo esperado. --}}
    <div class="max-h-60 overflow-auto border-t border-outline/60 px-3 py-2 font-mono text-xs" x-show="lines" x-cloak data-test="game-lines">
        <template x-for="(line, i) in lines ?? []" :key="i">
            <div class="flex gap-2" x-bind:class="line.ok ? 'text-success' : 'text-warning'">
                <span class="w-4 shrink-0 select-none text-center" x-text="line.ok ? '✓' : '✗'"></span>
                <span class="min-w-0 whitespace-pre-wrap" x-bind:class="line.missing && 'italic opacity-80'"
                    x-text="line.missing ? 'Falta: «' + line.text + '»' : (line.text === '' ? ' ' : line.text)"></span>
            </div>
        </template>
        <p class="mt-1 text-[11px] text-ink-muted">✓ igual a lo esperado · ✗ revisá ese renglón</p>
    </div>
</div>
