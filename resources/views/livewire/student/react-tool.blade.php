<div @class(['mx-auto flex w-full max-w-5xl flex-col gap-6', 'p-4 sm:p-8' => ! $inWindow, 'p-3' => $inWindow]) x-data="{ open: 'pieza' }">
    @if ($saved)
        @include('livewire.student.partials.saved-header', ['toolLabel' => 'Practicar React'])
        <x-code-runner :code="$saved->code" language="react" name="App" autocomplete download data-test="react-tool" wire:key="runner-{{ $saved->id }}">
            <x-slot:actions>
                @include('livewire.student.partials.saved-actions')
            </x-slot:actions>
            @if ($canConsult)
                <x-slot:footer>
                    @include('livewire.student.partials.saved-chat')
                </x-slot:footer>
            @endif
        </x-code-runner>
    @else
        <x-tool-header title="Practicar React · El Taller de Vex" :in-window="$inWindow">
            React con TypeScript para practicar lo que quieras. Escribí tu componente (con <code>export default</code>) y se dibuja acá mismo, en tu
            navegador, dentro de una caja: no tiene internet, no ve tu sesión y todo lo que toca es de mentira (el reloj, el almacenamiento, el Puerto
            de Elefa y la dirección de la página), y se borra al terminar. Tu código queda en este navegador, por si volvés, y no cuenta para el curso.
            Con <strong class="text-ink">Guardar</strong> queda en <a href="{{ route('student.saved-practices') }}" wire:navigate class="text-primary-bright hover:underline">Mis prácticas</a>.
        </x-tool-header>

        <nav class="flex flex-wrap gap-2" aria-label="Ejemplos">
            @foreach ($examples as $key => $example)
                <button type="button" x-on:click="open = '{{ $key }}'" data-test="react-example-{{ $key }}"
                    class="rounded-full border px-3 py-1 text-sm transition"
                    x-bind:class="open === '{{ $key }}' ? 'border-primary-bright bg-primary/15 text-white' : 'border-outline text-ink-muted hover:text-ink'">
                    {{ $example['title'] }}
                </button>
            @endforeach
        </nav>

        @foreach ($examples as $key => $example)
            <section x-show="open === '{{ $key }}'" @if (! $loop->first) x-cloak @endif class="flex flex-col gap-3">
                <p class="text-sm text-ink-muted">{{ $example['about'] }}</p>
                <x-code-runner :code="$example['code']" language="react" name="App" :keep="'react-'.$key" autocomplete download data-test="react-tool">
                    <x-slot:actions>
                        @include('livewire.student.partials.saved-actions', ['extra' => ", 'react', null"])
                    </x-slot:actions>
                    <x-slot:footer>
                        @include('livewire.student.partials.saved-chat-hint')
                    </x-slot:footer>
                </x-code-runner>
            </section>
        @endforeach
    @endif

    <section class="panel flex flex-col gap-2 p-5 text-sm text-ink">
        <h2 class="font-display text-base font-semibold text-white">Lo que hay en el taller</h2>
        <ul class="list-disc space-y-1 ps-5 text-ink-muted">
            <li><strong class="text-ink">React 19 con TypeScript:</strong> el compilador revisa los tipos antes de dibujar (la primera vez baja unos 2 MB). Si una pieza no encaja, te dice la línea y no se dibuja nada.</li>
            <li><strong class="text-ink">Se importa como en tu compu:</strong> <code>react</code>, <code>react-dom/client</code>, <code>zustand</code> (y <code>zustand/middleware</code>) y <code>react-router</code>.</li>
            <li><strong class="text-ink">El Tablero</strong> muestra las piezas (los componentes) con sus props y su estado, cuántas veces se dibujó cada una, la ruta, lo guardado y los pedidos al Puerto.</li>
            <li><strong class="text-ink">Los avisos de React</strong> (una lista sin <code>key</code>, un campo sin <code>onChange</code>) aparecen debajo de la salida, con lo que quieren decir.</li>
            <li><strong class="text-ink">El reloj de la caja:</strong> los temporizadores de un <code>useEffect</code> avanzan con el reloj de la caja; el Puerto de Elefa contesta <code>fetch('/puerto/…')</code> sin internet.</li>
            <li><strong class="text-ink">Para la compu</strong> (arriba de la página) te da un <code>.zip</code> con tu app como un proyecto de Vite de verdad, con el Puerto adentro: en Windows, doble clic en <code>Abrir.bat</code>; en Linux, <code>./abrir.sh</code>. Hace falta Node.js 22 o más nuevo (la versión LTS de nodejs.org).</li>
        </ul>
        @if ($course && ! $inWindow)
            <p class="text-xs text-ink-muted">Las explicaciones están en el curso <a href="{{ route('student.course', $course) }}" wire:navigate class="text-primary-bright hover:underline">{{ $course->title }}</a>.</p>
        @endif
    </section>
</div>
