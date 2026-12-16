@props(['tree'])

{{-- El árbol de commits (D143), del más nuevo al más viejo. `tree`: la expresión de Alpine con los datos (runners/git/view.js). --}}
<div {{ $attributes->class('relative overflow-x-auto') }}>
    <p x-show="! {{ $tree }}.commits.length" class="py-3 text-xs text-ink-muted">Todavía no hay ningún commit.</p>
    <div class="relative flex min-w-max" x-show="{{ $tree }}.commits.length">
        {{-- Un <template> adentro de un <svg> no anda en Alpine: cada hilo es su propio dibujo. --}}
        <div class="relative shrink-0" aria-hidden="true" x-bind:style="`width: ${size({{ $tree }}).width}px; height: ${size({{ $tree }}).height}px`">
            <template x-for="l in {{ $tree }}.links" x-bind:key="l.key">
                <svg class="absolute inset-0 size-full overflow-visible"><path x-bind:d="link(l)" x-bind:stroke="linkColor(l)" fill="none" stroke-width="2" stroke-opacity="0.75" /></svg>
            </template>
            <template x-for="c in {{ $tree }}.commits" x-bind:key="c.sha">
                <span class="absolute -translate-1/2 rounded-full border-2" x-bind:class="c.head ? 'size-4' : 'size-3'"
                    x-bind:style="`left: ${x(c.lane)}px; top: ${y(c.row)}px; background: ${c.merge ? '#04070f' : color(c.lane)}; border-color: ${c.head ? '#ffffff' : color(c.lane)}`"></span>
            </template>
        </div>
        <ol class="flex flex-col">
            <template x-for="c in {{ $tree }}.commits" x-bind:key="c.sha">
                <li class="flex h-[34px] items-center gap-2 ps-1 pe-3 text-xs whitespace-nowrap" data-test="git-commit">
                    <code class="font-mono text-warning" x-text="c.short"></code>
                    <template x-for="label in c.labels" x-bind:key="label.kind + label.text">
                        <span class="rounded-full border px-2 py-0.5 font-mono text-[11px]"
                            x-bind:class="{ head: 'border-cyan-300 bg-cyan-400/20 text-white', branch: 'border-cyan-300/40 text-cyan-200', remote: 'border-fuchsia-300/50 text-fuchsia-200', tag: 'border-amber-300/50 text-amber-200' }[label.kind]"
                            x-text="(label.kind === 'head' && label.text !== 'HEAD' ? '➤ ' : '') + label.text"></span>
                    </template>
                    <span class="text-ink" x-text="c.subject"></span>
                    <span class="text-ink-muted" x-text="'· ' + c.author"></span>
                </li>
            </template>
        </ol>
    </div>
    <p x-show="{{ $tree }}.more" class="text-xs text-ink-muted" x-text="`… y ${ {{ $tree }}.more } más viejos`"></p>
</div>
