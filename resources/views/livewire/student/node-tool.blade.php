<div @class(['mx-auto flex w-full max-w-7xl flex-col gap-6', 'p-4 sm:p-8' => ! $inWindow, 'p-3' => $inWindow]) x-data="{ open: 'servidor' }">
    @if ($saved)
        @include('livewire.student.partials.saved-header', ['toolLabel' => 'Practicar Node y Express'])
        <x-node-board :code="$saved->code" wire:key="node-{{ $saved->id }}">
            <x-slot:actions>
                @include('livewire.student.partials.saved-actions')
            </x-slot:actions>
            @if ($canConsult)
                <x-slot:footer>
                    @include('livewire.student.partials.saved-chat')
                </x-slot:footer>
            @endif
        </x-node-board>
    @else
        <x-tool-header title="Practicar Node y Express · La Central" :in-window="$inWindow">
            Tu propio servidor, sin instalar nada. Escribís la API, tocás <strong class="text-ink">Encender</strong> y le mandás pedidos. Todo pasa adentro de este
            navegador: el puerto, la base de datos y la red son de mentira, y nadie de afuera puede entrar. Tu proyecto queda acá, por si volvés, y
            no cuenta para el curso. Con <strong class="text-ink">Guardar</strong> queda en <a href="{{ route('student.saved-practices') }}" wire:navigate class="text-primary-bright hover:underline">Mis prácticas</a>.
            ¿No te acordás qué código va? <strong class="text-ink">Códigos</strong>, arriba del editor, abre los códigos HTTP y los errores que ya viste.
        </x-tool-header>

        <nav class="flex flex-wrap gap-2" aria-label="Ejemplos">
            @foreach ($examples as $key => $example)
                <button type="button" x-on:click="open = '{{ $key }}'" data-test="node-example-{{ $key }}"
                    class="rounded-full border px-3 py-1 text-sm transition"
                    x-bind:class="open === '{{ $key }}' ? 'border-primary-bright bg-primary/15 text-white' : 'border-outline text-ink-muted hover:text-ink'">
                    {{ $example['title'] }}
                </button>
            @endforeach
        </nav>

        @foreach ($examples as $key => $example)
            <section x-show="open === '{{ $key }}'" @if (! $loop->first) x-cloak @endif class="flex flex-col gap-3" data-test="node-section-{{ $key }}">
                <p class="text-sm text-ink-muted">{{ $example['about'] }}</p>
                <x-node-board :code="\App\Livewire\Student\NodeTool::example($key)" :keep="'node-'.$key">
                    <x-slot:actions>
                        @include('livewire.student.partials.saved-actions', ['extra' => ", 'node', null"])
                    </x-slot:actions>
                    <x-slot:footer>
                        @include('livewire.student.partials.saved-chat-hint')
                    </x-slot:footer>
                </x-node-board>
            </section>
        @endforeach
    @endif

    <section class="panel flex flex-col gap-2 p-5 text-sm text-ink">
        <h2 class="font-display text-base font-semibold text-white">Lo que hay en la Central</h2>
        <ul class="list-disc space-y-1 ps-5 text-ink-muted">
            <li><strong class="text-ink">Los archivos:</strong> se enciende el de la primera solapa. Con <strong class="text-ink">+</strong> sumás otro (<code>rutas/usuarios.js</code>, <code>datos.json</code>…).</li>
            <li><strong class="text-ink">Los pedidos:</strong> salen de los archivos <code>.http</code>, como los de la extensión REST Client de VS Code. También podés armar uno a mano.</li>
            <li><strong class="text-ink">Los paquetes:</strong> <code>express</code> 5, <code>mysql2</code>, <code>express-validator</code>, <code>jsonwebtoken</code>, <code>bcrypt</code>, <code>passport</code>, <code>passport-jwt</code>, <code>cors</code>, <code>helmet</code> y <code>express-rate-limit</code>. Los de Node se importan con <code>node:</code> o sin él.</li>
            <li><strong class="text-ink">La base:</strong> los archivos <code>.sql</code> se corren solos al encender. El usuario es <code>central</code> y la clave <code>central123</code>. Habla el SQL de MySQL de todos los días; no trae procedimientos, vistas ni disparadores.</li>
            <li><strong class="text-ink">El <code>.env</code></strong> se lee solo. En tu compu hay que pedirlo: <code>node --env-file=.env --watch index.js</code>.</li>
        </ul>
        @if ($course && ! $inWindow)
            <p class="text-xs text-ink-muted">Las explicaciones están en el curso <a href="{{ route('student.course', $course) }}" wire:navigate class="text-primary-bright hover:underline">{{ $course->title }}</a>.</p>
        @endif
    </section>
</div>
