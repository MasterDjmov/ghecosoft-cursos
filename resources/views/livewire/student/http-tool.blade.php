@php($tab = 'inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold transition')
@php($input = 'min-w-40 flex-1 rounded-md border border-outline bg-surface-lowest px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted focus:border-primary-bright focus:outline-none')
<div @class(['mx-auto flex w-full max-w-3xl flex-col gap-3', 'p-4 sm:p-8' => ! $inWindow, 'p-3' => $inWindow])
    x-data="httpTool({{ auth()->id() }}, @js($this->tab))" data-test="http-tool">
    <x-tool-header title="Códigos HTTP y errores" :in-window="$inWindow" :data-tool-limit="2" data-tool-size="560x680">
        El número que contesta una API (200, 404, 500…), cuándo se usa cada uno y cómo se manda. Sirve para Node, PHP, JavaScript
        y todo lo que hable con una API. Y en la otra solapa, los errores habituales de los nodos que ya abriste.
    </x-tool-header>

    <div class="flex flex-wrap gap-1 rounded-md border border-outline p-0.5" role="tablist" aria-label="Qué ver">
        <button type="button" role="tab" class="{{ $tab }}" :class="tab === 'codigos' ? 'bg-primary text-white' : 'text-ink-muted hover:text-ink'" :aria-selected="tab === 'codigos'" @click="tab = 'codigos'" data-test="http-tab-codes">
            <flux:icon name="signal" variant="micro" /> Códigos HTTP
        </button>
        <button type="button" role="tab" class="{{ $tab }}" :class="tab === 'errores' ? 'bg-primary text-white' : 'text-ink-muted hover:text-ink'" :aria-selected="tab === 'errores'" @click="tab = 'errores'" data-test="http-tab-errors">
            <flux:icon name="bug-ant" variant="micro" /> Errores que viste
        </button>
    </div>

    {{-- Los códigos: datos fijos, en el navegador. --}}
    <div x-show="tab === 'codigos'" wire:ignore class="flex flex-col gap-3" data-test="http-codes">
        <div class="flex flex-wrap items-center gap-2">
            <input type="search" x-model="query" placeholder="Buscar: 404, 4xx, repetido, token…" aria-label="Buscar un código" data-test="http-search" class="{{ $input }}">
            <div class="flex rounded-md border border-outline p-0.5 text-xs" role="group" aria-label="Ejemplos en">
                <button type="button" class="rounded px-2 py-1 font-semibold transition" :class="lang === 'express' ? 'bg-surface-high text-white' : 'text-ink-muted hover:text-ink'" @click="lang = 'express'" data-test="http-lang-express">Express</button>
                <button type="button" class="rounded px-2 py-1 font-semibold transition" :class="lang === 'php' ? 'bg-surface-high text-white' : 'text-ink-muted hover:text-ink'" @click="lang = 'php'" data-test="http-lang-php">PHP</button>
            </div>
        </div>

        <p x-show="!groups.length" class="rounded-md border border-outline p-4 text-center text-sm text-ink-muted">No encontré ese código. Probá con el número, como 404, o con 4xx.</p>

        <template x-for="group in groups" :key="group.key">
            <section class="flex flex-col gap-1.5">
                <h2 class="tech-label" x-text="group.title"></h2>
                <template x-for="entry in group.codes" :key="entry.code">
                    <div class="rounded-md border bg-surface-low transition" :class="open === entry.code ? 'border-primary-bright/60' : 'border-outline'" :data-test="'http-' + entry.code">
                        <button type="button" class="flex w-full items-start gap-3 px-3 py-2 text-start" @click="toggle(entry.code)" :aria-expanded="open === entry.code">
                            <span class="w-10 shrink-0 font-mono text-lg font-bold"
                                :class="{ 'text-success': group.tone === 'success', 'text-accent': group.tone === 'info', 'text-warning': group.tone === 'warning', 'text-danger': group.tone === 'danger' }" x-text="entry.code"></span>
                            <span class="min-w-0 flex-1">
                                <span class="block font-mono text-xs text-ink-muted" x-text="entry.name"></span>
                                <span class="block text-sm text-ink" x-text="entry.means"></span>
                            </span>
                            <flux:icon name="chevron-down" variant="micro" class="mt-1 shrink-0 text-ink-muted transition" x-bind:class="open === entry.code && 'rotate-180'" />
                        </button>
                        <div x-show="open === entry.code" x-collapse class="flex flex-col gap-2 border-t border-outline px-3 py-2 text-sm text-ink-muted">
                            <p x-text="entry.when"></p>
                            <p x-show="entry.body === false" class="text-xs text-warning">Va sin cuerpo: lo que mandes no llega.</p>
                            <template x-if="exampleOf(entry)">
                                <div class="relative">
                                    <pre class="overflow-x-auto rounded border border-outline bg-surface-lowest p-2 pe-16 font-mono text-xs text-ink" x-text="exampleOf(entry)"></pre>
                                    <button type="button" class="absolute end-1.5 top-1.5 rounded border border-outline bg-surface-low px-1.5 py-0.5 text-[11px] text-ink-muted hover:border-primary-bright hover:text-ink"
                                        @click="copy(exampleOf(entry))" x-text="copied === exampleOf(entry) ? '¡Copiado!' : 'Copiar'"></button>
                                </div>
                            </template>
                            <p x-show="lang === 'php' && exampleOf(entry)" class="text-xs">En Laravel: <code x-text="'abort(' + entry.code + ')'"></code> o <code x-text="'response()->json($datos, ' + entry.code + ')'"></code>.</p>
                            <p x-show="entry.seen" class="text-xs">En el curso de Node aparece en <span class="font-mono text-ink" x-text="entry.seen"></span>.</p>
                        </div>
                    </div>
                </template>
            </section>
        </template>

        <section x-show="!query" class="flex flex-col gap-1.5" data-test="http-doubts">
            <h2 class="tech-label">Las dudas de siempre</h2>
            <template x-for="doubt in doubts" :key="doubt.q">
                <details class="rounded-md border border-outline bg-surface-low px-3 py-2 text-sm">
                    <summary class="cursor-pointer font-semibold text-ink" x-text="doubt.q"></summary>
                    <p class="mt-1.5 text-ink-muted" x-text="doubt.a"></p>
                </details>
            </template>
        </section>
    </div>

    {{-- Los errores habituales de los nodos abiertos: los dibuja el servidor; acá solo se filtran. --}}
    <div x-show="tab === 'errores'" x-cloak class="flex flex-col gap-3" data-test="http-errors">
        @if ($courses->isEmpty())
            <p class="rounded-md border border-outline p-4 text-center text-sm text-ink-muted">Todavía no abriste ningún nodo con errores habituales. Cuando abras uno, sus errores aparecen acá.</p>
        @else
            <div class="flex flex-wrap items-center gap-2">
                <input type="search" x-model="errorQuery" placeholder="Buscar: ECONNREFUSED, undefined, troll…" aria-label="Buscar un error" data-test="http-error-search" class="{{ $input }}">
                @if ($courses->count() > 1)
                    <select wire:model.live="course" aria-label="Curso" data-test="http-course" class="rounded-md border border-outline bg-surface-lowest px-2 py-1.5 text-sm text-ink focus:border-primary-bright focus:outline-none">
                        @foreach ($courses as $option)
                            <option value="{{ $option->slug }}">{{ $option->title }}</option>
                        @endforeach
                    </select>
                @endif
            </div>

            <p x-show="errorQuery && !@js(array_column($nodeErrors, 'text')).some((text) => matches(text))" class="rounded-md border border-outline p-4 text-center text-sm text-ink-muted">
                No encontré ese error en este curso. Probá con otra palabra, o elegí otro curso.
            </p>

            @foreach ($nodeErrors as $entry)
                <details class="rounded-md border border-outline bg-surface-low" x-show="matches(@js($entry['text']))" :open="errorQuery !== ''" wire:key="error-{{ $entry['code'] }}" data-test="http-error-{{ $entry['code'] }}">
                    <summary class="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm">
                        <span class="font-mono text-xs text-ink-muted">{{ $entry['code'] }}</span>
                        <span class="min-w-0 flex-1 truncate font-semibold text-ink">{{ $entry['title'] }}</span>
                        <a href="{{ $entry['url'] }}" target="{{ $inWindow ? '_blank' : '_self' }}" class="shrink-0 text-xs text-primary-bright hover:underline" @click.stop>Ir al nodo</a>
                    </summary>
                    <div class="markdown border-t border-outline px-3 py-2 text-sm">{!! $entry['html'] !!}</div>
                </details>
            @endforeach
        @endif
    </div>
</div>
