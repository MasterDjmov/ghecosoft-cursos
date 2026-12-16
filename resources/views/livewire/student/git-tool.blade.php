<div @class(['mx-auto flex w-full max-w-6xl flex-col gap-6', 'p-4 sm:p-8' => ! $inWindow, 'p-3' => $inWindow]) x-data="{ open: 'empezar' }">
    <x-tool-header title="La Encuadernadora: la terminal de Git" :in-window="$inWindow">
        Para practicar Git sin miedo a romper nada. Los archivos, la compu de Ada y GitHub son de mentira y viven en este navegador; los comandos y
        lo que contestan son los de verdad. Lo que hiciste queda guardado acá, por si volvés, y no cuenta para el curso.
    </x-tool-header>

    <nav class="flex flex-wrap gap-2" aria-label="Puntos de partida">
        @foreach ($examples as $key => $example)
            <button type="button" x-on:click="open = '{{ $key }}'" data-test="git-example-{{ $key }}" class="rounded-full border px-3 py-1 text-sm transition"
                x-bind:class="open === '{{ $key }}' ? 'border-cyan-300 bg-cyan-400/15 text-white' : 'border-outline text-ink-muted hover:text-ink'">{{ $example['title'] }}</button>
        @endforeach
    </nav>

    @foreach ($examples as $key => $example)
        <section x-show="open === '{{ $key }}'" @if (! $loop->first) x-cloak @endif class="flex flex-col gap-3" data-test="git-section-{{ $key }}">
            <p class="text-sm text-ink-muted">{{ $example['about'] }}</p>
            <x-git-board :script="$example['script']" :people="$example['people'] ?? []" :actions="$example['actions'] ?? []" :keep="$key" />
        </section>
    @endforeach

    <section class="panel flex flex-col gap-2 p-5 text-sm text-ink">
        <h2 class="font-display text-base font-semibold text-white">Lo que hay en la Encuadernadora</h2>
        <ul class="list-disc space-y-1 ps-5 text-ink-muted">
            <li><strong class="text-ink">Git:</strong> <code>init</code>, <code>status</code>, <code>add</code>, <code>commit</code>, <code>log</code>, <code>diff</code>, <code>show</code>, <code>restore</code>, <code>reset</code>, <code>revert</code>, <code>stash</code>, <code>branch</code>, <code>switch</code>, <code>merge</code>, <code>rebase</code>, <code>cherry-pick</code>, <code>tag</code>, <code>remote</code>, <code>clone</code>, <code>fetch</code>, <code>pull</code>, <code>push</code> y más: la lista sale con <code>git help</code>.</li>
            <li><strong class="text-ink">La terminal:</strong> <code>ls</code>, <code>cd</code>, <code>cat</code>, <code>mkdir</code>, <code>echo</code>, <code>cp</code>, <code>mv</code>, <code>rm</code> y <code>nano</code> para editar un archivo. La flecha de arriba repite lo último y Tab completa nombres.</li>
            <li>Los mensajes están en inglés, como los vas a ver en tu compu.</li>
        </ul>
        @if ($course && ! $inWindow)
            <p class="text-xs text-ink-muted">Las explicaciones están en el curso <a href="{{ route('student.course', $course) }}" wire:navigate class="text-primary-bright hover:underline">{{ $course->title }}</a>.</p>
        @endif
    </section>
</div>
