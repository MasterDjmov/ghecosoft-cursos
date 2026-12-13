{{-- Referencias (D127): los links y textos para saber más de cada nodo terminado. Como el grimorio: una solapa por
     curso, todo plegado (rama → nodo) y un buscador que filtra en el navegador. --}}
<div class="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-8">
    <header class="flex flex-col gap-1">
        <p class="tech-label">Para saber más</p>
        <h1 class="font-display text-2xl font-semibold text-white sm:text-3xl">Referencias</h1>
        <p class="text-ink-muted">Cada {{ term('node') }} que terminás te deja sus referencias: páginas para consultar y textos que explican un poco más. Se van sumando acá, curso por curso.</p>
    </header>

    @if ($books->isEmpty())
        <div class="panel flex items-start gap-4 p-4" data-test="references-empty">
            <img src="{{ img_url('img/personajes/gheco.webp') }}" alt="" class="size-14 shrink-0 rounded-full border border-primary/40 object-cover">
            <p class="text-sm text-ink">—¡Todavía no hay ninguna! Cuando termines un {{ term('node') }} que tenga referencias, aparecen acá para que las consultes cuando quieras.</p>
        </div>
    @else
        @if ($books->count() > 1)
            <nav class="flex flex-wrap gap-2" aria-label="Cursos" data-test="references-tabs">
                @foreach ($books as $book)
                    <button type="button" wire:click="$set('tab', '{{ $book['course']->slug }}')" wire:key="tab-{{ $book['course']->id }}"
                        @class(['flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition', 'border-primary-bright bg-primary/10 text-white' => $current['course']->is($book['course']), 'border-outline text-ink-muted hover:text-white' => ! $current['course']->is($book['course'])])>
                        <x-course-logo :course="$book['course']" size="size-6" /> {{ \Illuminate\Support\Str::before($book['course']->title, ':') }}
                        <span class="font-mono text-xs">{{ $book['count'] }}</span>
                    </button>
                @endforeach
            </nav>
        @endif

        <div class="flex items-center justify-between gap-3">
            <h2 class="flex items-center gap-2 font-display text-lg font-semibold text-white">
                <x-course-logo :course="$current['course']" size="size-7" /> {{ $current['course']->title }}
            </h2>
            <span class="font-mono text-sm text-ink-muted" data-test="references-count">{{ $current['count'] }} de {{ $totals[$current['course']->id] ?? $current['count'] }} {{ term('node', $current['course'], 2) }}</span>
        </div>

        @php
            $nodeText = fn ($node) => $node->code.' '.$node->title.' '.$node->references;
        @endphp

        <div class="flex flex-col gap-3" wire:key="book-{{ $current['course']->id }}"
            x-data="{
                q: '',
                norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') },
                get searching() { return this.q.trim() !== '' },
                hit(text) { return ! this.searching || this.norm(text).includes(this.norm(this.q.trim())) },
            }">
            <label class="flex items-center gap-2 rounded-lg border border-outline bg-surface-lowest px-3 py-2 focus-within:border-primary-bright">
                <flux:icon name="magnifying-glass" variant="mini" class="text-ink-muted" />
                <input type="search" x-model.debounce.150ms="q" placeholder="Buscar: interrupciones, listas, archivos…" aria-label="Buscar una referencia"
                    class="w-full bg-transparent text-sm text-white outline-none placeholder:text-ink-muted" data-test="references-search">
            </label>

            @foreach ($current['branches'] as $part)
                <details class="group/branch" open wire:key="branch-{{ $part['branch']?->id ?? 0 }}" data-test="references-branch"
                    x-show="hit(@js($part['nodes']->map($nodeText)->implode(' ')))">
                    <summary class="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-outline bg-surface px-4 py-3 hover:border-primary/60">
                        <span class="flex min-w-0 items-center gap-2">
                            @if ($part['branch'])<span class="tech-label shrink-0 text-secondary-bright">{{ $part['branch']->code }}</span>@endif
                            <span class="truncate font-display font-semibold text-white">{{ $part['branch'] ? \Illuminate\Support\Str::after($part['branch']->title, '· ') : 'Primeros pasos' }}</span>
                        </span>
                        <flux:icon name="chevron-down" variant="micro" class="shrink-0 text-ink-muted transition group-open/branch:rotate-180" />
                    </summary>

                    <div class="mt-2 flex flex-col gap-2 ps-2 sm:ps-4">
                        @foreach ($part['nodes'] as $node)
                            <details class="panel group/node overflow-hidden" wire:key="node-{{ $node->id }}" data-test="references-node"
                                x-show="hit(@js($nodeText($node)))" :open="searching || null">
                                <summary class="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5">
                                    <span class="flex min-w-0 flex-col">
                                        <span class="tech-label text-primary-bright">{{ $node->code }}</span>
                                        <span class="truncate font-medium text-white">{{ $node->title }}</span>
                                    </span>
                                    <flux:icon name="chevron-down" variant="micro" class="shrink-0 text-ink-muted transition group-open/node:rotate-180" />
                                </summary>
                                <div class="markdown border-t border-outline/60 p-4 text-sm" data-test="references-body">
                                    {!! \App\Livewire\Student\References::html($node->references) !!}
                                </div>
                            </details>
                        @endforeach
                    </div>
                </details>
            @endforeach

            <p x-show="searching && ! hit(@js($current['branches']->flatMap(fn ($part) => $part['nodes'])->map($nodeText)->implode(' ')))" x-cloak class="text-sm text-ink-muted">
                No hay ninguna referencia con «<span x-text="q.trim()"></span>».
            </p>
        </div>
    @endif
</div>
