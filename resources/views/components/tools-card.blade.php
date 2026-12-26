{{-- Herramientas (D120): la calculadora y la tabla son para todos; lo que se puede practicar sin instalar nada, según los cursos de cada uno. --}}
@php($tools = \App\Support\PracticeTools::menu(auth()->user()))
<flux:separator variant="subtle" class="my-2" />
<div class="rounded-xl border border-primary/30 bg-primary/5 p-1 in-data-flux-sidebar-collapsed-desktop:border-0 in-data-flux-sidebar-collapsed-desktop:bg-transparent in-data-flux-sidebar-collapsed-desktop:p-0" data-test="menu-tools">
    <flux:sidebar.group heading="Herramientas" class="grid">
        {{-- D124: lo guardado desde Practicar; late si el profe respondió una consulta. --}}
        @if (\App\Support\PracticeTools::savable(auth()->user()))
            @php($savedReplies = \App\Models\PracticeMessage::whereNotNull('saved_practice_id')->where('student_id', auth()->id())->unreadFor(auth()->user())->count())
            <flux:sidebar.item icon="bookmark" :href="route('student.saved-practices')" :current="request()->routeIs('student.saved-practices') || (request()->routeIs('student.practice-tool', 'student.asm-tool', 'student.js-tool', 'student.react-tool', 'student.node-tool', 'student.x86-tool') && request()->query('practica'))"
                wire:navigate data-test="menu-saved-practices" :badge="$savedReplies ?: null" badge:color="red">
                Mis prácticas
            </flux:sidebar.item>
        @endif
        @foreach (\App\Support\PracticeTools::utilities() as $tool)
            {{-- Un clic abre (o trae adelante) su ventana flotante; el + abre otra más. --}}
            <div class="group relative grid">
                <flux:sidebar.item :icon="$tool['icon']" :href="$tool['url']" :current="request()->routeIs($tool['route'])" :tooltip="$tool['label']"
                    data-tool-window="{{ $tool['url'] }}" data-tool-title="{{ $tool['label'] }}" data-tool-limit="{{ $tool['limit'] }}" data-tool-size="{{ $tool['size'] }}" data-test="menu-{{ $tool['key'] }}">
                    {{ $tool['short'] }}
                </flux:sidebar.item>
                <button type="button" data-tool-window="{{ $tool['url'] }}" data-tool-title="{{ $tool['label'] }}" data-tool-limit="{{ $tool['limit'] }}" data-tool-size="{{ $tool['size'] }}" data-tool-new title="Abrir otra ventana" aria-label="Abrir otra ventana de {{ $tool['label'] }}"
                    class="absolute end-1 top-1/2 grid size-6 in-data-flux-sidebar-collapsed-desktop:hidden -translate-y-1/2 place-items-center rounded text-ink-muted opacity-60 transition hover:bg-surface-high hover:text-ink hover:opacity-100">
                    <flux:icon name="plus" variant="micro" />
                </button>
            </div>
        @endforeach
        {{-- Lo que es para practicar va junto y por el nombre del lenguaje; el ejecutor de Java (para instalar), al final. --}}
        @foreach (collect($tools)->sortBy(fn ($tool) => $tool['key'] === 'java-runner')->values() as $tool)
            @if ($loop->first && $tool['key'] !== 'java-runner')
                <p class="tech-label px-3 pb-1 pt-3 in-data-flux-sidebar-collapsed-desktop:hidden" data-test="menu-practice-heading">Practicar</p>
            @elseif ($tool['key'] === 'java-runner' && ! $loop->first)
                <flux:separator variant="subtle" class="my-1" />
            @endif
            @php($current = str_contains($tool['route'], ':') ? request()->routeIs('student.practice-tool') && request()->route('language') === $tool['key'] : request()->routeIs($tool['route']))
            <div class="group relative grid">
                <flux:sidebar.item :icon="$tool['icon']" :href="$tool['url']" :current="$current" wire:navigate :tooltip="$tool['label']" data-test="menu-{{ $tool['key'] }}">
                    {{ $tool['short'] }}
                </flux:sidebar.item>
                @if ($tool['window'])
                    <button type="button" data-tool-window="{{ $tool['url'] }}" data-tool-title="{{ $tool['label'] }}" title="Abrir en ventana" aria-label="Abrir {{ $tool['label'] }} en ventana"
                        class="absolute end-1 top-1/2 grid size-6 in-data-flux-sidebar-collapsed-desktop:hidden -translate-y-1/2 place-items-center rounded text-ink-muted opacity-60 transition hover:bg-surface-high hover:text-ink hover:opacity-100">
                        <flux:icon name="arrow-top-right-on-square" variant="micro" />
                    </button>
                @endif
            </div>
        @endforeach
    </flux:sidebar.group>
</div>
