{{-- El tablero de Nova (D139): la consola del ensamblador x86 de 32/64 bits. Vive dentro de un x-data="codeRunner(...)"
     y usa el mismo estado que el tablero del Gólem (asm, asmMode, asmError, output, status…): cambia la sesión
     (runners/x86/session.js) y lo que se ve: registros (de 32 o de 64 bits), banderas, consola, memoria, pila y la bitácora del sistema. --}}
@props(['name' => 'main.asm'])
@php
    $btn = 'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-40';
    $tab = '-mb-px border-b-2 px-2.5 py-2 text-xs font-medium whitespace-nowrap transition';
    $tabs = ['registers' => 'Registros · banderas', 'screen' => 'Consola', 'memory' => 'Memoria', 'stack' => 'Pila', 'system' => 'Sistema', 'libraries' => 'Bibliotecas', 'machine' => 'Anillo 0', 'flow' => 'Camino'];
@endphp
<div {{ $attributes->class('@container flex flex-col bg-[#04070f]') }} data-test="x86-board">
    <div class="flex flex-wrap items-center gap-1.5 border-b border-outline/60 px-2 py-1.5"
        x-init="let below = false, near = false;
            const update = () => { asmNear = near; asmDock = below && near };
            new IntersectionObserver(([e]) => { below = ! e.isIntersecting && e.boundingClientRect.top > 0; update() }).observe($el);
            new IntersectionObserver(([e]) => { near = e.isIntersecting; update() }).observe($el.closest('[x-data]') ?? $el)">
        <button type="button" x-on:click="asmRun" x-bind:disabled="running" class="{{ $btn }} bg-primary/15 text-primary-bright hover:bg-primary/25" data-test="x86-run">
            <flux:icon name="play" variant="micro" /> <span x-text="asmMode === 'stepping' ? 'Seguir hasta el final' : 'Ejecutar'">Ejecutar</span>
        </button>
        <button type="button" x-on:click="asmStep" x-bind:disabled="running || asmMode === 'waiting'" class="{{ $btn }} bg-warning/15 text-warning hover:bg-warning/25" data-test="x86-step"
            title="Ejecuta una sola orden y muestra qué cambió">
            <flux:icon name="forward" variant="micro" /> <span x-text="asmMode === 'stepping' ? 'Una orden más' : 'Paso a paso'">Paso a paso</span>
        </button>
        <button type="button" x-on:click="asmStepOver" x-show="asmMode === 'stepping' && asm?.canStepOver" x-cloak x-bind:disabled="running" class="{{ $btn }} bg-secondary/15 text-secondary-bright hover:bg-secondary/25" data-test="x86-step-over"
            title="Ejecuta la rutina entera del call (por ejemplo, la del grimorio) y frena al volver">
            <flux:icon name="arrow-uturn-right" variant="micro" /> Saltar la rutina
        </button>
        <button type="button" x-on:click="asmStop" x-show="asmMode !== 'idle'" x-cloak class="{{ $btn }} text-ink-muted hover:bg-surface-high hover:text-ink" data-test="x86-stop">
            <flux:icon name="stop" variant="micro" /> <span x-text="running ? 'Pausar' : 'Reiniciar'">Reiniciar</span>
        </button>
        <span class="ms-auto truncate ps-2 font-mono text-[11px]" x-bind:class="error ? 'text-danger' : 'text-ink-muted'" x-text="status"></span>
        {{-- D139, fase 9: «Para la compu», el .zip con fasm2, el grimorio y un lanzador, para armar el programa en la propia
             compu (Windows o Linux); se marca el sistema de esta compu. --}}
        <div class="relative" x-data="{ zipMenu: false, linux: /linux|x11/i.test(navigator.userAgentData?.platform ?? navigator.platform) && ! /android/i.test(navigator.userAgent) }"
            x-on:click.outside="zipMenu = false" x-on:keydown.escape="zipMenu = false">
            <button type="button" x-on:click="zipMenu = ! zipMenu" x-bind:disabled="asmZipping" data-test="x86-zip"
                title="Un .zip con tu programa, fasm2 y un lanzador: se arma y se ejecuta en tu compu con doble clic"
                class="{{ $btn }} border border-outline text-ink-muted hover:text-ink">
                <flux:icon name="computer-desktop" variant="micro" />
                <span x-text="asmZipping ? 'Armando el .zip…' : 'Para la compu'">Para la compu</span>
            </button>
            <div x-show="zipMenu" x-cloak x-transition.opacity
                class="absolute end-0 top-full z-20 mt-1 flex w-60 flex-col rounded-md border border-outline bg-surface-low p-1 shadow-lg">
                <button type="button" x-on:click="zipMenu = false; asmDownload('windows', @js($name))" data-test="x86-zip-windows"
                    class="flex flex-col rounded px-2 py-1.5 text-start hover:bg-surface-high">
                    <span class="text-ink">Bajar para Windows <span x-show="! linux" class="text-ink-muted">(esta compu)</span></span>
                    <span class="text-[11px] text-ink-muted">Doble clic en Armar.bat</span>
                </button>
                <button type="button" x-on:click="zipMenu = false; asmDownload('linux', @js($name))" data-test="x86-zip-linux"
                    class="flex flex-col rounded px-2 py-1.5 text-start hover:bg-surface-high">
                    <span class="text-ink">Bajar para Linux <span x-show="linux" x-cloak class="text-ink-muted">(esta compu)</span></span>
                    <span class="text-[11px] text-ink-muted">./armar.sh en una terminal</span>
                </button>
                <p class="px-2 pt-1 pb-0.5 text-[11px] leading-snug text-ink-muted">Trae fasm2. Un «format ELF…» es de Linux y un «format PE…», de Windows; un «format binary», un «format PE64 efi» y un /init se prueban en QEMU, en los dos.</p>
            </div>
        </div>
        <button type="button" x-on:click="asmDockPinned = ! asmDockPinned; asmDockOpen = false" class="{{ $btn }} border border-outline text-ink-muted hover:text-ink"
            x-bind:class="asmDockPinned && 'border-primary/60 text-primary-bright'" x-bind:aria-pressed="asmDockPinned" data-test="x86-dock-pin"
            title="Sacar el tablero a una ventana flotante, para ir paso a paso mirando el código">
            <flux:icon name="arrow-top-right-on-square" variant="micro" /> <span x-text="asmDockPinned ? 'Quitar flotante' : 'Flotante'">Flotante</span>
        </button>
    </div>

    {{-- La ventana flotante: los mismos botones, la línea que sigue y los registros que acaban de cambiar. --}}
    <template x-teleport="body">
    <div x-show="asmDock || (asmDockPinned && asmNear)" x-cloak x-transition.opacity
        class="fixed inset-x-2 bottom-2 z-40 mx-auto flex max-w-3xl flex-col gap-1.5 rounded-xl border border-cyan-400/40 bg-[#04070f]/95 p-2 shadow-2xl shadow-black/60 backdrop-blur sm:inset-x-4"
        x-bind:class="asmDockOpen && 'lg:inset-x-auto lg:end-3 lg:top-20 lg:bottom-3 lg:w-[27rem] lg:max-w-none'" data-test="x86-dock">
        <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" x-on:click="asmRun" x-bind:disabled="running" class="{{ $btn }} bg-primary/15 text-primary-bright hover:bg-primary/25">
                <flux:icon name="play" variant="micro" /> <span x-text="asmMode === 'stepping' ? 'Seguir hasta el final' : 'Ejecutar'">Ejecutar</span>
            </button>
            <button type="button" x-on:click="asmStep" x-bind:disabled="running || asmMode === 'waiting'" class="{{ $btn }} bg-warning/15 text-warning hover:bg-warning/25">
                <flux:icon name="forward" variant="micro" /> <span x-text="asmMode === 'stepping' ? 'Una orden más' : 'Paso a paso'">Paso a paso</span>
            </button>
            <button type="button" x-on:click="asmStepOver" x-show="asmMode === 'stepping' && asm?.canStepOver" x-cloak x-bind:disabled="running" class="{{ $btn }} bg-secondary/15 text-secondary-bright hover:bg-secondary/25">
                <flux:icon name="arrow-uturn-right" variant="micro" /> Saltar la rutina
            </button>
            <button type="button" x-on:click="asmStop" x-show="asmMode !== 'idle'" x-cloak class="{{ $btn }} text-ink-muted hover:bg-surface-high hover:text-ink">
                <flux:icon name="stop" variant="micro" /> <span x-text="running ? 'Pausar' : 'Reiniciar'">Reiniciar</span>
            </button>
            <span class="font-mono text-[11px] text-warning" x-show="asm?.line" x-cloak x-text="`línea ${asm?.line}`"></span>
            <span class="ms-auto min-w-0 truncate font-mono text-[11px]" x-bind:class="error ? 'text-danger' : 'text-ink-muted'" x-text="status"></span>
            <button type="button" x-on:click="asmDockOpen = ! asmDockOpen" class="{{ $btn }} border border-outline text-ink-muted hover:text-ink">
                <flux:icon name="chevron-up" variant="micro" class="transition" x-bind:class="asmDockOpen && 'rotate-180'" />
                <span x-text="asmDockOpen ? 'Menos' : 'Más'">Más</span>
            </button>
            <button type="button" x-show="asmDockPinned" x-cloak x-on:click="asmDockPinned = false; asmDockOpen = false" class="{{ $btn }} text-ink-muted hover:bg-surface-high hover:text-ink" aria-label="Cerrar la ventana flotante">
                <flux:icon name="x-mark" variant="micro" />
            </button>
        </div>
        <div x-show="asmDockOpen" x-cloak class="flex min-h-0 flex-1 flex-col">
            <div class="flex items-center gap-1 overflow-x-auto border-b border-outline/60 [scrollbar-width:none]" role="tablist">
                @foreach ($tabs as $key => $label)
                    <button type="button" role="tab" @if ($key === 'libraries') x-show="asm?.libraries" x-cloak @elseif ($key === 'machine') x-show="asm?.pc" x-cloak @endif x-on:click="asmDockPanel = '{{ $key }}'" x-bind:aria-selected="asmDockPanel === '{{ $key }}'" class="{{ $tab }}"
                        x-bind:class="asmDockPanel === '{{ $key }}' ? 'border-cyan-300 text-ink' : 'border-transparent text-ink-muted hover:text-ink'">{{ \Illuminate\Support\Str::before($label, ' ·') }}</button>
                @endforeach
            </div>
            <div class="@container max-h-[45vh] overflow-y-auto pt-2 lg:max-h-none lg:flex-1">
                <x-x86-board-panels dock />
            </div>
        </div>
        <div class="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[11px]" x-show="asm && ! asmDockOpen" x-cloak>
            <template x-for="r in (asm?.registers ?? []).filter((r) => r.name !== 'EIP' && r.name !== 'RIP')" :key="r.name">
                <span x-bind:class="r.changed ? 'text-cyan-300' : 'text-ink-muted'"><span x-text="r.name"></span>=<span x-text="r.value"></span></span>
            </template>
            <template x-for="f in (asm?.flags ?? []).filter((f) => ['ZF', 'SF', 'CF', 'OF'].includes(f.name))" :key="f.name">
                <span x-bind:class="f.changed ? 'text-warning' : 'text-ink-muted'"><span x-text="f.name"></span>=<span x-text="f.value"></span></span>
            </template>
        </div>
        <p class="truncate font-mono text-[11px] text-ink" x-show="asm?.next && ! asmDockOpen && asmMode === 'stepping'" x-cloak x-text="`sigue: ${asm?.next}`"></p>
    </div>
    </template>

    {{-- Los otros archivos del proyecto (D139, fase 6): la biblioteca, el programa que la usa o un .c. Se leen, no se cambian. --}}
    <template x-for="(source, file) in asmFiles" :key="file">
        <details class="border-b border-outline/60 px-3 py-2 text-xs" data-test="x86-file">
            <summary class="cursor-pointer font-mono text-ink"><span x-text="file"></span> <span class="font-sans text-ink-muted" x-text="file.endsWith('.c') ? '· en C, ya compilado: leelo para saber qué te pide' : '· otro archivo del proyecto'"></span></summary>
            <pre class="mt-2 max-h-72 overflow-auto rounded bg-surface-lowest p-2 font-mono text-ink" x-text="source"></pre>
        </details>
    </template>

    {{-- El error de fasm (o de gcc, al enlazar), con su criatura, el mensaje en criollo y el real --}}
    <div x-show="asmError" x-cloak class="flex items-start gap-3 border-b border-danger/30 bg-danger/10 px-3 py-2.5 text-sm" data-test="x86-error">
        <flux:icon name="bug-ant" class="mt-0.5 size-5 shrink-0 text-danger" />
        <div class="min-w-0">
            <p class="font-medium text-danger">
                <span x-text="{ slime: 'Un slime', goblin: 'Un goblin', skeleton: 'Un esqueleto', orc: 'Un orco', ogre: 'Un ogro', troll: 'Un troll', lich: 'El Liche de las Importaciones' }[asmError?.creature] ?? 'Un slime'"></span>
                <span x-show="asmError?.line" x-text="`en la línea ${asmError?.line}`"></span>
                <span x-show="asmError?.file" x-text="`en ${asmError?.file}`"></span>
            </p>
            <p class="text-ink" x-text="asmError?.message"></p>
            <p class="mt-1 font-mono text-[11px] text-ink-muted" x-show="asmError?.raw" x-text="asmError?.raw"></p>
            <p class="mt-0.5 font-mono text-[11px] text-ink-muted" x-show="asmError?.real" x-text="`${asmError?.tool ?? 'fasm'}: ${asmError?.real}`"></p>
        </div>
    </div>

    <div class="flex items-center gap-1 overflow-x-auto border-b border-outline/60 px-2 [scrollbar-width:none]" role="tablist">
        @foreach ($tabs as $key => $label)
            <button type="button" role="tab" @if ($key === 'libraries') x-show="asm?.libraries" x-cloak @elseif ($key === 'machine') x-show="asm?.pc" x-cloak @endif x-on:click="asmPanel = '{{ $key }}'" x-bind:aria-selected="asmPanel === '{{ $key }}'" class="{{ $tab }}"
                x-bind:class="asmPanel === '{{ $key }}' ? 'border-cyan-300 text-ink' : 'border-transparent text-ink-muted hover:text-ink'" data-test="x86-tab-{{ $key }}">
                <span class="relative">{{ $label }}
                    <span class="absolute -end-2 -top-1 flex size-2" x-show="asm?.pulse?.['{{ $key }}'] && asmPanel !== '{{ $key }}'" x-cloak>
                        <span class="absolute inline-flex size-full animate-ping rounded-full bg-cyan-300 opacity-75 [animation-iteration-count:4]"></span>
                        <span class="relative inline-flex size-2 rounded-full bg-cyan-300"></span>
                    </span>
                </span>
            </button>
        @endforeach
        <button type="button" role="tab" x-on:click="asmPanel = 'input'" x-bind:aria-selected="asmPanel === 'input'" class="{{ $tab }} flex items-center gap-1.5"
            x-bind:class="asmPanel === 'input' ? 'border-cyan-300 text-ink' : 'border-transparent text-ink-muted hover:text-ink'">
            Entrada <span class="size-1.5 rounded-full bg-primary-bright" x-show="stdin.trim() !== ''" x-cloak></span>
        </button>
    </div>

    <div class="p-3">
        <p class="text-xs text-ink-muted" x-show="! asm && ! asmError && output === null">
            Tocá <strong class="text-ink">Ejecutar</strong> para correr todo el programa, o <strong class="text-warning">Paso a paso</strong> para ver
            cómo cada orden prende las luces del guantelete de Nova (los registros). Corre acá, en un Linux o un Windows de mentira (según el <code>format</code>; con <code>format binary</code> o <code>format PE64 efi</code>, en una PC sin sistema): lo que escribís también ensambla con fasm en tu compu.
        </p>

        <x-x86-board-panels />

        <div x-show="asmPanel === 'input'" x-cloak>
            <textarea x-model="stdin" rows="3" spellcheck="false" aria-label="Entrada"
                class="w-full rounded-md border border-outline bg-surface-lowest p-2 font-mono text-sm text-ink focus:ring-2 focus:ring-accent focus:outline-none"></textarea>
            <p class="text-xs text-ink-muted">Lo que el programa va a leer del teclado (con read en Linux, ReadFile en Windows): una línea por renglón. Si se acaba, Nova te lo pide. Si el programa abre una ventana, acá va lo que hace la persona, un renglón por cosa: <code>clic 120 64</code>, <code>clic Saludar</code>, <code>escribir Nova</code>, <code>tecla Enter</code>, <code>mantener derecha 500</code> (apretada medio segundo), <code>esperar 500</code>, <code>cerrar</code>. En una PC sin sistema (<code>format binary</code> o <code>format PE64 efi</code>), las teclas van a la BIOS o al firmware, y <code>cerrar</code> la apaga.</p>
        </div>

        {{-- Las ventanas del programa (D139, fase 6): se usan con el mouse y el teclado, y se cierran con la ✕ --}}
        <template x-for="w in asmWindows" :key="w.id">
            <div class="mt-3 flex justify-center" data-test="x86-window">
                <div class="max-w-full overflow-hidden rounded-md border border-slate-400/60 shadow-2xl">
                    <div class="flex items-center justify-between gap-3 bg-white px-3 py-1 text-xs text-slate-900">
                        <span class="truncate" x-text="w.title || '(sin título)'"></span>
                        <button type="button" x-on:click="asmCloseWindow(w.id)" x-bind:disabled="asmMode === 'done'" class="rounded px-2 py-0.5 text-slate-600 hover:bg-red-600 hover:text-white" aria-label="Cerrar la ventana del programa" data-test="x86-window-close">✕</button>
                    </div>
                    <canvas tabindex="0" class="block h-auto max-w-full touch-manipulation outline-none focus-visible:ring-2 focus-visible:ring-cyan-300" x-bind:data-window="w.id" x-bind:width="w.width" x-bind:height="w.height"
                        role="img" x-bind:aria-label="`La ventana del programa: ${w.title}`"
                        x-on:pointerup="asmMouse('click', $event, w.id); $el.focus({ preventScroll: true })" x-on:pointermove="asmMouse('move', $event, w.id)" x-on:contextmenu.prevent x-on:keydown="asmType($event, w.id)" x-on:keyup="asmType($event, w.id)" x-on:blur="asmHold(w.id)"></canvas>
                    {{-- Un juego (SDL2) en el celular: las flechas, para tocar y mantener --}}
                    <div x-show="w.game && asmMode !== 'done'" class="hidden justify-center gap-2 bg-white p-2 pointer-coarse:flex">
                        @foreach ([['←', 37, 'Izquierda'], ['↑', 38, 'Arriba'], ['↓', 40, 'Abajo'], ['→', 39, 'Derecha']] as [$arrow, $vk, $label])
                            <button type="button" class="size-11 touch-none rounded border border-slate-400 text-lg text-slate-900 select-none active:bg-slate-300" aria-label="{{ $label }}"
                                x-on:pointerdown.prevent="asmHold(w.id, {{ $vk }}, true)" x-on:pointerup="asmHold(w.id, {{ $vk }})" x-on:pointercancel="asmHold(w.id, {{ $vk }})" x-on:pointerleave="asmHold(w.id, {{ $vk }})" x-on:contextmenu.prevent>{{ $arrow }}</button>
                        @endforeach
                    </div>
                    <input x-show="w.pc && asmMode !== 'done'" x-cloak class="hidden w-full bg-white px-3 py-2 text-sm text-slate-900 pointer-coarse:block" placeholder="Escribí acá: cada letra va al teclado de la PC" aria-label="El teclado de la PC"
                        autocapitalize="off" autocomplete="off" x-on:input="asmLetters($event, w.id)" x-on:keydown.enter.prevent="asmType($event, w.id)" x-on:keyup.enter="asmType($event, w.id)">
                </div>
            </div>
        </template>

        {{-- Windows: la MessageBox que espera un botón (el programa sigue con el que toques) --}}
        <div x-show="asmMode === 'waiting' && asmWaiting === 'dialog' && asm?.dialog" x-cloak class="mt-3 flex justify-center" data-test="x86-dialog">
            <div class="w-full max-w-sm overflow-hidden rounded-md border border-slate-400/60 bg-[#f3f3f3] text-slate-900 shadow-2xl" role="alertdialog" aria-modal="false" x-bind:aria-label="asm?.dialog?.title">
                <div class="flex items-center justify-between bg-white px-3 py-1.5 text-xs">
                    <span class="truncate" x-text="asm?.dialog?.title"></span>
                    <span class="text-slate-500" aria-hidden="true">✕</span>
                </div>
                <div class="flex items-start gap-3 px-4 py-4 text-sm">
                    <span class="flex size-8 shrink-0 items-center justify-center rounded-full text-base font-bold text-white" x-show="asm?.dialog?.icon"
                        x-bind:class="{ error: 'bg-red-600', warning: 'bg-amber-500', question: 'bg-sky-600', information: 'bg-sky-600' }[asm?.dialog?.icon]"
                        x-text="{ error: '✕', warning: '!', question: '?', information: 'i' }[asm?.dialog?.icon]"></span>
                    <p class="min-w-0 whitespace-pre-wrap break-words pt-1" x-text="asm?.dialog?.text"></p>
                </div>
                <div class="flex justify-end gap-2 border-t border-slate-300 bg-[#e9e9e9] px-3 py-2">
                    <template x-for="b in asm?.dialog?.buttons ?? []" :key="b.id">
                        <button type="button" x-on:click="asmPress(b.id)" class="min-w-20 rounded border border-slate-400 bg-white px-3 py-1 text-sm hover:border-sky-600 hover:bg-sky-50 focus:outline-2 focus:outline-sky-600" x-text="b.label"
                            x-bind:data-test="`x86-dialog-${b.id}`"></button>
                    </template>
                </div>
            </div>
        </div>

        <form x-show="asmMode === 'waiting' && asmWaiting !== 'dialog'" x-cloak class="mt-3 flex items-center gap-2 rounded-md border border-warning/40 bg-warning/10 p-2" x-on:submit.prevent="asmSend" data-test="x86-input">
            <flux:icon name="key" variant="micro" class="text-warning" />
            <span class="text-xs text-warning">Escribí y apretá Enter:</span>
            <input x-ref="asmKey" x-model="asmKey" class="min-w-0 flex-1 rounded border border-outline bg-surface-lowest px-2 py-1 font-mono text-sm text-ink">
            <button type="button" x-on:click="asmEof" class="{{ $btn }} border border-warning/40 text-warning hover:bg-warning/20" data-test="x86-eof"
                title="Le avisa al programa que no hay nada más para leer: es lo que hace Ctrl+D en Linux, o Ctrl+Z y Enter en Windows">Se terminó la entrada</button>
        </form>

        <p class="mt-2 text-xs text-danger" x-show="asmEnd" x-cloak x-text="asmEnd"></p>
        <p class="mt-2 text-xs text-success" x-show="matches === true" x-cloak>✓ Coincide con lo esperado.</p>
    </div>
</div>
