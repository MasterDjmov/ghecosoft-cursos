@props(['script' => '', 'people' => [], 'actions' => [], 'keep' => null, 'mission' => null, 'play' => null])

{{-- La terminal de la Encuadernadora (D143): a la izquierda se escribe Git; a la derecha se ve qué pasó. --}}
@php
    $tab = '-mb-px border-b-2 px-2.5 py-2 text-xs font-medium whitespace-nowrap transition';
    $hubButton = 'shrink-0 rounded-md bg-success/15 px-2.5 py-1 text-xs font-medium text-success transition hover:bg-success/25';
    $tabs = ['places' => 'Los tres lugares', 'tree' => 'Los commits', 'hub' => 'GitHub'];
@endphp
<div {{ $attributes->class('flex flex-col gap-4') }} x-data="gitBoard(@js(['script' => $script, 'people' => $people, 'keep' => $keep, 'mission' => $mission, 'play' => $play]))">
<div class="@container relative overflow-hidden rounded-xl border border-outline bg-[#04070f]" wire:ignore data-test="git-board" x-bind:data-ready="ready">
    <div class="grid @4xl:grid-cols-2">
        {{-- La terminal --}}
        <section class="flex min-w-0 flex-col border-outline/60 @4xl:border-e" aria-label="Terminal">
            <div class="flex flex-wrap items-center gap-1.5 border-b border-outline/60 px-2 py-1.5">
                @if ($people !== [])
                    <span class="text-xs text-ink-muted">Estás en la compu de</span>
                    <template x-for="p in people" x-bind:key="p.key">
                        <button type="button" x-on:click="sit(p.key)" x-text="p.name" x-bind:data-test="`git-sit-${p.key}`" x-bind:aria-pressed="who === p.key"
                            class="rounded-full border px-2.5 py-1 text-xs transition" x-bind:class="who === p.key ? 'border-cyan-300 bg-cyan-400/15 text-white' : 'border-outline text-ink-muted hover:text-ink'"></button>
                    </template>
                @else
                    <span class="px-1 text-xs text-ink-muted">Terminal</span>
                @endif
                @foreach ($actions as $label => $act)
                    <button type="button" x-on:click="act(@js($act))" x-bind:disabled="! ready || editor" data-test="git-act"
                        class="inline-flex items-center gap-1 rounded-md bg-fuchsia-400/10 px-2.5 py-1 text-xs text-fuchsia-200 transition hover:bg-fuchsia-400/20 disabled:opacity-40">
                        <flux:icon name="user" variant="micro" /> {{ $label }}
                    </button>
                @endforeach
                <template x-for="b in buttons" x-bind:key="b.label">
                    <button type="button" x-on:click="press(b.label)" x-bind:disabled="! ready || editor || b.used" data-test="git-press"
                        class="inline-flex items-center gap-1 rounded-md bg-fuchsia-400/10 px-2.5 py-1 text-xs text-fuchsia-200 transition hover:bg-fuchsia-400/20 disabled:opacity-40">
                        <flux:icon name="user" variant="micro" /> <span x-text="b.label"></span>
                    </button>
                </template>
                <button type="button" x-on:click="if (! events.length || confirm('¿Empezar de nuevo? Se borra lo que hiciste en este ejemplo.')) start(true)" data-test="git-restart"
                    class="ms-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ink-muted transition hover:text-ink">
                    <flux:icon name="arrow-path" variant="micro" /> Empezar de nuevo
                </button>
            </div>
            <div x-ref="screen" @class(['overflow-y-auto p-3 font-mono text-xs leading-5 @4xl:h-[28rem]', 'h-80' => blank($mission), 'h-64' => filled($mission)]) role="log" aria-live="polite" tabindex="0" data-test="git-screen"
                x-on:click="if (! window.getSelection()?.toString()) $refs.line.focus({ preventScroll: true })">
                <p x-show="! ready" class="text-ink-muted">Abriendo la terminal…</p>
                <template x-for="e in entries" x-bind:key="e.id">
                    <div class="mb-2">
                        <p class="break-words whitespace-pre-wrap"><span x-show="people.length > 1 ? e.who !== 'github' : ! ['vos', 'github'].includes(e.who)" class="text-fuchsia-300" x-text="person(e.who) + ' '"></span><span class="text-cyan-300" x-text="e.prompt"></span> <span class="text-ink-muted">$</span> <span class="text-white" x-text="e.command"></span></p>
                        <template x-for="(l, i) in e.lines" x-bind:key="i">
                            <p class="min-h-5 break-words whitespace-pre-wrap" x-bind:class="{ good: 'text-lime-300', bad: 'text-rose-300', hint: 'text-amber-200', commit: 'text-amber-300', hunk: 'text-cyan-300', strong: 'text-white' }[l.tone] ?? 'text-ink'" x-text="l.text"></p>
                        </template>
                    </div>
                </template>
            </div>
            <form x-on:submit.prevent="send" class="flex items-center gap-2 border-t border-outline/60 px-3 py-2 font-mono text-sm">
                <span class="shrink-0 text-xs text-cyan-300" x-text="now.prompt"></span><span class="text-ink-muted" aria-hidden="true">$</span>
                <input x-ref="line" x-model="line" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Escribí un comando" placeholder="git status"
                    x-bind:disabled="! ready || editor" data-test="git-line"
                    x-on:keydown.up.prevent="browse(1)" x-on:keydown.down.prevent="browse(-1)" x-on:keydown.tab="if (line.trim()) { $event.preventDefault(); complete() }"
                    class="min-w-0 flex-1 border-0 bg-transparent p-0 text-white placeholder:text-ink-muted/50 focus:ring-0 focus:outline-none">
                <button type="submit" class="rounded-md bg-primary/15 px-2.5 py-1 text-xs text-primary-bright hover:bg-primary/25" data-test="git-send">Enter</button>
            </form>
        </section>

        {{-- Lo que pasó --}}
        <section class="flex min-w-0 flex-col border-t border-outline/60 @4xl:border-t-0" aria-label="Qué pasó">
            <div class="flex overflow-x-auto overflow-y-hidden border-b border-outline/60 px-1" role="tablist">
                @foreach ($tabs as $key => $label)
                    <button type="button" role="tab" x-on:click="tab = '{{ $key }}'" x-bind:aria-selected="tab === '{{ $key }}'" data-test="git-tab-{{ $key }}" @if ($key === 'hub') x-show="hubs.length" @endif
                        class="{{ $tab }}" x-bind:class="tab === '{{ $key }}' ? 'border-primary-bright text-white' : 'border-transparent text-ink-muted hover:text-ink'">{{ $label }}</button>
                @endforeach
            </div>

            {{-- En un nodo, al ancho de la página, los tres lugares van de izquierda a derecha, debajo de la terminal; con lugar de sobra, al lado. --}}
            <div class="h-80 overflow-y-auto p-3 @2xl:h-auto @2xl:max-h-96 @2xl:min-h-44 @4xl:h-[31rem] @4xl:max-h-none">
                <div x-show="tab === 'places'" data-test="git-places">
                    <p x-show="now.doing" class="mb-3 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-warning" x-text="now.doing + '. git status te dice cómo seguir.'"></p>

                    <div class="flex flex-col gap-3 @2xl:flex-row @2xl:gap-1.5 @4xl:flex-col @4xl:gap-3">
                    <div class="min-w-0 flex-1 rounded-lg border border-outline p-3 @4xl:flex-none">
                        <div class="flex items-center justify-between gap-2">
                            <h3 class="text-sm font-semibold text-white">1 · La carpeta <span class="font-mono text-xs font-normal text-ink-muted" x-text="now.where"></span></h3>
                        </div>
                        <p class="text-xs text-ink-muted">Tus archivos, como están ahora. Tocá uno para editarlo.</p>
                        <ul class="mt-2 flex flex-wrap gap-1.5">
                            <template x-for="f in now.files" x-bind:key="f">
                                <li><button type="button" x-on:click="edit(f)" x-text="f" x-bind:disabled="editor" class="rounded border border-outline px-2 py-0.5 font-mono text-xs text-ink transition hover:border-cyan-300"></button></li>
                            </template>
                            <li x-show="! now.files.length" class="text-xs text-ink-muted">Está vacía. Creá uno: <code>nano cuento.txt</code></li>
                        </ul>
                        <ul class="mt-2 space-y-0.5 font-mono text-xs" x-show="now.folder.length" data-test="git-folder">
                            <template x-for="f in now.folder" x-bind:key="f.path">
                                <li x-bind:class="{ conflict: 'text-rose-300', changed: 'text-amber-200', untracked: 'text-ink-muted' }[f.tone]"><span x-text="f.path"></span> <span class="font-sans opacity-80" x-text="'— ' + f.state"></span></li>
                            </template>
                        </ul>
                        <p x-show="now.repo && ! now.folder.length" class="mt-2 text-xs text-lime-300">Sin cambios para preparar.</p>
                        <p x-show="! now.repo" class="mt-2 text-xs text-ink-muted">Git todavía no la cuida: falta <code>git init</code>.</p>
                    </div>
                    <p class="self-center text-center text-xs text-ink-muted" aria-hidden="true"><span class="@2xl:hidden @4xl:inline">↓ git add</span><span class="hidden leading-tight @2xl:inline @4xl:hidden">git<br>add<br>→</span></p>
                    <div class="min-w-0 flex-1 rounded-lg border border-outline p-3 @4xl:flex-none">
                        <h3 class="text-sm font-semibold text-white">2 · La mesa</h3>
                        <p class="text-xs text-ink-muted">Lo que va a entrar en el próximo commit (en inglés, <em>staging area</em>).</p>
                        <ul class="mt-2 space-y-0.5 font-mono text-xs text-lime-300" data-test="git-table">
                            <template x-for="f in now.table" x-bind:key="f.path">
                                <li><span x-text="f.path"></span> <span class="font-sans opacity-80" x-text="'— ' + f.state"></span></li>
                            </template>
                            <li x-show="! now.table.length" class="font-sans text-ink-muted">Está vacía.</li>
                        </ul>
                    </div>
                    <p class="self-center text-center text-xs text-ink-muted" aria-hidden="true"><span class="@2xl:hidden @4xl:inline">↓ git commit</span><span class="hidden leading-tight @2xl:inline @4xl:hidden">git<br>commit<br>→</span></p>
                    <div class="min-w-0 flex-1 rounded-lg border border-outline p-3 @4xl:flex-none">
                        <h3 class="text-sm font-semibold text-white">3 · La historia</h3>
                        <p class="text-xs text-ink-muted" x-show="now.branch">Estás en la rama <strong class="font-mono text-ink" x-text="now.branch"></strong>.</p>
                        <p class="text-xs text-warning" x-show="now.repo && ! now.branch">No estás en ninguna rama: HEAD apunta directo a un commit.</p>
                        <p class="text-xs text-ink-muted" x-show="now.stash" x-text="`Y hay ${now.stash} ${now.stash === 1 ? 'cambio apartado' : 'cambios apartados'} con git stash.`"></p>
                        <ul class="mt-2 space-y-0.5 text-xs">
                            <template x-for="c in tree.commits.slice(0, 5)" x-bind:key="c.sha">
                                <li><code class="text-warning" x-text="c.short"></code> <span class="text-ink" x-text="c.subject"></span></li>
                            </template>
                            <li x-show="! tree.commits.length" class="text-ink-muted">Todavía no hay ningún commit.</li>
                        </ul>
                    </div>
                    </div>
                </div>

                <div x-show="tab === 'tree'" x-cloak data-test="git-tree">
                    <p class="mb-2 text-xs text-ink-muted">Del más nuevo (arriba) al más viejo. Cada hilo va de un commit a su padre. ➤ marca dónde estás.</p>
                    <x-git-tree tree="tree" />
                </div>

                <div x-show="tab === 'hub'" x-cloak class="flex flex-col gap-4" data-test="git-hub">
                    <p class="text-xs text-ink-muted">El GitHub de mentira: lo que hay ahí es lo que alguien subió con <code>git push</code>. Los botones se llaman como en la página de verdad. Vos sos <strong class="text-ink">alfa</strong>.</p>
                    <template x-for="h in hubs" x-bind:key="h.url">
                        <div class="rounded-lg border border-outline p-3">
                            <div class="mb-1 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h3 class="font-mono text-xs break-all text-fuchsia-200" x-text="h.url + '.git'"></h3>
                                    <p x-show="h.parent" class="text-xs text-ink-muted" x-text="'fork de ' + h.parent"></p>
                                    <p x-show="h.closed" class="text-xs text-ink-muted">No es tuyo: podés leerlo, pero no subir nada.</p>
                                </div>
                                <button type="button" x-show="h.fork" x-on:click="hub('fork ' + h.name)" class="{{ $hubButton }}" data-test="git-fork">Fork</button>
                            </div>
                            <template x-for="b in h.proposals" x-bind:key="b">
                                <p class="my-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-ink">
                                    <span>La rama <strong class="font-mono" x-text="b"></strong> tiene algo nuevo.</span>
                                    <button type="button" x-on:click="hub(`pull request ${h.name} ${b}`)" class="{{ $hubButton }}" data-test="git-propose">Compare &amp; pull request</button>
                                </p>
                            </template>
                            <template x-for="p in h.pulls" x-bind:key="p.n">
                                <p class="my-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-outline px-3 py-2 text-xs text-ink" data-test="git-pull">
                                    <span><strong x-text="'#' + p.n"></strong> <span x-text="p.title"></span> <span class="text-ink-muted" x-text="'· ' + p.from + ' → main'"></span> <span x-bind:class="p.state === 'abierto' ? 'text-success' : 'text-secondary-bright'" x-text="'· ' + p.state"></span></span>
                                    <button type="button" x-show="p.can" x-on:click="hub(`merge ${h.name} ${p.n}`)" class="{{ $hubButton }}" data-test="git-merge-pull">Merge pull request</button>
                                </p>
                            </template>
                            <x-git-tree tree="h.tree" />
                        </div>
                    </template>
                </div>
            </div>
        </section>
    </div>

    {{-- El editor: un archivo o el mensaje de un commit --}}
    <template x-if="editor">
        <div class="absolute inset-0 z-10 flex items-center justify-center bg-black/70 p-3" x-on:keydown.escape.stop="closeEditor(null)">
            <form class="flex max-h-full w-full max-w-2xl flex-col gap-3 rounded-xl border border-outline bg-surface-high p-4" x-on:submit.prevent="closeEditor($refs.editor.value)" role="dialog" aria-modal="true" x-bind:aria-label="editor.title" data-test="git-editor">
                <h3 class="font-mono text-sm text-white" x-text="editor.title"></h3>
                <p x-show="editor.kind !== 'file'" class="text-xs text-ink-muted">El primer renglón es el título. Si lo dejás vacío, se cancela.</p>
                <textarea x-ref="editor" x-init="$el.value = editor.text" rows="12" spellcheck="false" aria-label="Texto"
                    x-on:keydown.ctrl.enter.prevent="closeEditor($el.value)" x-on:keydown.meta.enter.prevent="closeEditor($el.value)"
                    class="min-h-0 w-full flex-1 resize-none rounded-md border border-outline bg-[#04070f] p-3 font-mono text-sm text-white focus:border-cyan-300 focus:outline-none"></textarea>
                <div class="flex justify-end gap-2">
                    <button type="button" x-on:click="closeEditor(null)" class="rounded-md px-3 py-1.5 text-sm text-ink-muted hover:text-ink" data-test="git-editor-cancel">Cerrar sin guardar</button>
                    <button type="submit" class="rounded-md bg-primary/20 px-3 py-1.5 text-sm text-primary-bright hover:bg-primary/30" data-test="git-editor-save">Guardar</button>
                </div>
            </form>
        </div>
    </template>
</div>

    @if (filled($mission))
        {{-- Los objetivos de la micro-misión: se tildan solos apenas se cumplen. --}}
        <section class="rounded-lg border border-outline bg-surface-low/60 p-4" aria-label="Objetivos" data-test="git-goals">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-sm font-semibold text-white">Cómo tiene que quedar</h4>
                <button type="button" x-on:click="check" x-bind:disabled="! ready || running || matches === true" data-test="git-check"
                    class="inline-flex items-center gap-1.5 rounded-md bg-success/15 px-2.5 py-1 text-xs font-medium text-success transition hover:bg-success/25 disabled:opacity-50">
                    <flux:icon name="check-badge" variant="micro" /> <span x-text="matches === true ? '¡Listo!' : 'Comprobar'">Comprobar</span>
                </button>
            </div>
            <ul class="mt-2 space-y-1 text-sm" wire:ignore aria-live="polite">
                <template x-for="g in goals" x-bind:key="g.key">
                    <li class="flex items-start gap-2" x-bind:class="g.ok ? 'text-success' : 'text-ink'" x-bind:data-ok="g.ok">
                        <span class="mt-0.5 shrink-0" x-text="g.ok ? '✔' : '○'" aria-hidden="true"></span>
                        <span><span x-text="g.label"></span><span class="sr-only" x-text="g.ok ? ' (cumplido)' : ' (falta)'"></span></span>
                    </li>
                </template>
            </ul>
        </section>
    @endif
    {{ $footer ?? '' }}
</div>
