@props(['code' => '', 'keep' => null])

{{-- La Central (D142): un proyecto de Node y Express (resources/js/tools/node-board.js). A la izquierda los archivos y la
     consola; a la derecha, los pedidos con sus respuestas. El servidor corre en una caja escondida, sandbox="allow-scripts"
     sin mismo origen ni red (resources/js/runners/js-caja.js): nada de afuera le llega y no toca la compu de nadie. --}}
@php($button = 'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition disabled:opacity-50')
<div {{ $attributes->class('flex flex-col gap-4') }} data-test="node-board"
    x-data="nodeBoard(@js(['code' => (string) $code, 'keep' => $keep ? 'practice:'.auth()->id().':'.$keep : null]))">
    <div class="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {{-- El proyecto --}}
        <div class="code-window min-w-0 overflow-hidden rounded-lg border border-outline bg-surface-lowest transition focus-within:border-primary-bright/60">
            <div class="flex flex-wrap items-center gap-2 border-b border-outline bg-surface-low px-3 py-1.5">
                <span class="size-2.5 shrink-0 rounded-full" x-bind:class="live ? 'bg-success motion-safe:animate-pulse' : error ? 'bg-danger' : 'bg-outline'" aria-hidden="true"></span>
                <span class="min-w-0 truncate font-mono text-xs text-ink" x-text="status" data-test="node-status">Apagado</span>
                <div class="ms-auto flex shrink-0 items-center gap-1">
                    <button type="button" x-on:click="restore" x-show="code !== original" x-cloak title="Volver al ejemplo" class="{{ $button }} text-ink-muted hover:bg-surface-high hover:text-ink">
                        <flux:icon name="arrow-uturn-left" variant="micro" /> <span class="hidden sm:inline">Restaurar</span>
                    </button>
                    <button type="button" x-on:click="stop" x-show="live" x-cloak data-test="node-stop" class="{{ $button }} text-danger hover:bg-danger/15">
                        <flux:icon name="stop" variant="micro" /> Apagar
                    </button>
                    <button type="button" x-on:click="start" x-bind:disabled="running" title="Encender (Ctrl+Enter en el editor)" data-test="node-start" class="{{ $button }} bg-primary/15 text-primary-bright hover:bg-primary/25">
                        <flux:icon name="play" variant="micro" /> <span x-text="running ? 'Encendiendo…' : live ? 'Reiniciar' : 'Encender'">Encender</span>
                    </button>
                    {{ $actions ?? '' }}
                </div>
            </div>

            <div class="flex items-end gap-1 overflow-x-auto border-b border-outline bg-surface-low/60 px-2 pt-1.5" role="tablist" aria-label="Archivos del proyecto">
                <template x-for="(file, i) in files" :key="file">
                    <button type="button" role="tab" x-on:click="selectFile(i)" x-bind:aria-selected="fileTab === i" x-bind:title="i === 0 ? file + ' (el que se enciende)' : file" data-test="node-file"
                        class="flex shrink-0 items-center gap-1.5 rounded-t-md border border-b-0 px-3 py-1.5 font-mono text-xs transition"
                        x-bind:class="fileTab === i ? 'border-outline bg-surface-lowest text-white' : 'border-transparent text-ink-muted hover:bg-surface-high hover:text-ink'">
                        <span class="size-2 rounded-full" x-bind:class="{ js: 'bg-[#fbbf24]', json: 'bg-[#fbbf24]', sql: 'bg-[#34d399]', http: 'bg-[#22d3ee]', env: 'bg-[#f472b6]' }[file.split('.').pop()] ?? 'bg-[#64748b]'"></span>
                        <span x-text="file"></span>
                    </button>
                </template>
                <button type="button" x-on:click="adding = ! adding; addError = ''; $nextTick(() => $refs.newName?.focus())" title="Agregar un archivo" aria-label="Agregar un archivo" data-test="node-add"
                    class="shrink-0 rounded-t-md px-2 py-1.5 text-ink-muted hover:bg-surface-high hover:text-ink"><flux:icon name="plus" variant="micro" /></button>
                <button type="button" x-show="fileTab > 0" x-cloak x-on:click="removeFile" title="Borrar este archivo" aria-label="Borrar este archivo"
                    class="ms-auto shrink-0 rounded-t-md px-2 py-1.5 text-ink-muted hover:bg-danger/15 hover:text-danger"><flux:icon name="trash" variant="micro" /></button>
            </div>
            <form x-show="adding" x-cloak x-on:submit.prevent="addFile" class="flex flex-wrap items-center gap-2 border-b border-outline px-3 py-2">
                <input x-ref="newName" x-model="newName" placeholder="rutas/usuarios.js" aria-label="Nombre del archivo nuevo" data-test="node-new-name" autocomplete="off" spellcheck="false"
                    class="min-w-0 flex-1 rounded-md border border-outline bg-surface-low px-2 py-1 font-mono text-xs text-ink focus:ring-2 focus:ring-accent focus:outline-none">
                <button type="submit" class="{{ $button }} bg-primary/15 text-primary-bright hover:bg-primary/25">Agregar</button>
                <p x-show="addError" x-text="addError" class="w-full text-xs text-warning" role="alert"></p>
            </form>

            <div x-ref="editors" wire:ignore class="[&_.cm-editor]:max-h-[32rem] [&_.cm-scroller]:overflow-auto"></div>

            {{-- La consola y la base --}}
            <div class="border-t border-outline bg-[#05070d]">
                <div class="flex items-center gap-1 border-b border-outline/60 px-2" role="tablist">
                    @foreach (['output' => 'Consola', 'base' => 'La base'] as $value => $label)
                        <button type="button" role="tab" x-on:click="tab = '{{ $value }}'" x-bind:aria-selected="tab === '{{ $value }}'" data-test="node-tab-{{ $value }}"
                            @if ($value === 'base') x-show="board?.node?.tables.length || board?.node?.queries.length" x-cloak @endif
                            class="-mb-px border-b-2 px-2.5 py-2 text-xs font-medium transition"
                            x-bind:class="tab === '{{ $value }}' ? 'border-primary-bright text-ink' : 'border-transparent text-ink-muted hover:text-ink'">{{ $label }}</button>
                    @endforeach
                </div>
                <div x-show="tab === 'output'" class="flex max-h-80 flex-col gap-1 overflow-auto p-3" role="tabpanel">
                    <x-compiler-loading />
                    <pre class="min-h-12 font-mono text-sm whitespace-pre-wrap" x-show="output !== null" x-cloak x-bind:class="error ? 'text-danger' : 'text-success'" x-text="output" data-test="node-output"></pre>
                    <template x-for="(note, i) in notes" :key="'n' + i"><p class="text-xs text-warning" x-text="'ⓘ ' + note"></p></template>
                    <p class="text-xs text-ink-muted" x-show="output === null">Tocá <strong class="text-ink">Encender</strong> (o Ctrl+Enter en el editor). Acá sale lo que el programa escribe con <code class="font-mono">console.log</code>.</p>
                </div>
                <div x-show="tab === 'base'" x-cloak class="flex max-h-96 flex-col gap-4 overflow-auto p-3 text-xs" role="tabpanel" data-test="node-base">
                    <template x-for="table in board?.node?.tables ?? []" :key="table.base + '.' + table.name">
                        <div>
                            <h4 class="mb-1 font-mono text-secondary-bright"><span x-text="table.name"></span> <span class="text-ink-muted" x-text="'· ' + table.total + (table.total === 1 ? ' fila' : ' filas')"></span></h4>
                            <div class="overflow-x-auto rounded border border-outline/60">
                                <table class="w-full font-mono text-ink">
                                    <thead class="bg-surface-low text-ink-muted"><tr><template x-for="column in table.columns" :key="column"><th class="px-2 py-1 text-start font-medium" x-text="column"></th></template></tr></thead>
                                    <tbody>
                                        <template x-for="(row, r) in table.rows" :key="r"><tr class="border-t border-outline/40"><template x-for="(cell, c) in row" :key="c"><td class="max-w-56 truncate px-2 py-1" x-bind:class="cell === null && 'text-ink-muted italic'" x-bind:title="cell" x-text="cell === null ? 'NULL' : cell"></td></template></tr></template>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </template>
                    <div x-show="board?.node?.queries.length">
                        <h4 class="tech-label mb-1">Las consultas que hizo tu programa (la última, arriba)</h4>
                        <template x-for="(query, i) in [...(board?.node?.queries ?? [])].reverse()" :key="i">
                            <p class="border-t border-outline/40 py-1 font-mono break-words text-ink">
                                <span x-text="query.sql"></span>
                                <span class="text-primary-bright" x-show="query.params?.length" x-text="' ← [' + query.params?.join(', ') + ']'"></span>
                                <span x-bind:class="query.error ? 'text-danger' : 'text-ink-muted'" x-text="' · ' + (query.error ?? query.rows + (query.rows === 1 ? ' fila' : ' filas'))"></span>
                            </p>
                        </template>
                    </div>
                </div>
            </div>
        </div>

        {{-- Los pedidos --}}
        <div class="flex min-w-0 flex-col gap-3 rounded-lg border border-outline bg-surface-lowest p-3 lg:sticky lg:top-4" data-test="node-requests">
            <h3 class="tech-label flex items-center gap-1"><flux:icon name="paper-airplane" variant="micro" /> Pedidos</h3>
            <div class="flex max-h-56 flex-col gap-1 overflow-y-auto" x-show="requests.length" x-cloak>
                <template x-for="(request, i) in requests" :key="i">
                    <button type="button" x-on:click="send(request.text)" x-bind:disabled="sending || running" data-test="node-request"
                        class="flex items-center gap-2 rounded-md border border-outline/60 px-2 py-1.5 text-start text-xs transition hover:border-primary-bright/60 hover:bg-primary/10 disabled:opacity-60">
                        <span class="w-14 shrink-0 font-mono font-semibold" x-bind:class="{ GET: 'text-success', POST: 'text-warning', PUT: 'text-primary-bright', PATCH: 'text-primary-bright', DELETE: 'text-danger' }[request.method] ?? 'text-ink'" x-text="request.method"></span>
                        <span class="min-w-0 flex-1"><span class="block truncate font-mono text-ink" x-text="request.url"></span><span class="block truncate text-ink-muted" x-show="request.title" x-text="request.title"></span></span>
                        <flux:icon name="play" variant="micro" class="shrink-0 text-ink-muted" />
                    </button>
                </template>
            </div>

            <details class="rounded-md border border-outline/60 text-xs">
                <summary class="cursor-pointer px-2 py-1.5 text-ink-muted hover:text-ink" data-test="node-by-hand">Armar uno a mano</summary>
                <form x-on:submit.prevent="sendTyped" class="flex flex-col gap-2 border-t border-outline/60 p-2">
                    <div class="flex gap-2">
                        <select x-model="method" aria-label="Verbo" class="rounded-md border border-outline bg-surface-low px-2 py-1.5 font-mono text-ink focus:ring-2 focus:ring-accent focus:outline-none">
                            @foreach (['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as $verb)<option>{{ $verb }}</option>@endforeach
                        </select>
                        <input x-model="url" aria-label="Dirección" placeholder="/productos" spellcheck="false" autocomplete="off" data-test="node-url"
                            class="min-w-0 flex-1 rounded-md border border-outline bg-surface-low px-2 py-1.5 font-mono text-ink focus:ring-2 focus:ring-accent focus:outline-none">
                        <button type="submit" x-bind:disabled="sending || running" data-test="node-send" class="{{ $button }} bg-primary/15 text-primary-bright hover:bg-primary/25">Mandar</button>
                    </div>
                    <textarea x-show="method !== 'GET'" x-cloak x-model="body" rows="4" spellcheck="false" aria-label="Cuerpo en JSON" placeholder='{ "nombre": "Queso" }'
                        class="w-full rounded-md border border-outline bg-surface-low p-2 font-mono text-ink focus:ring-2 focus:ring-accent focus:outline-none"></textarea>
                    <input x-model="token" aria-label="Pase (token)" placeholder="Pase (JWT), si hace falta" spellcheck="false" autocomplete="off"
                        class="w-full rounded-md border border-outline bg-surface-low px-2 py-1.5 font-mono text-ink focus:ring-2 focus:ring-accent focus:outline-none">
                </form>
            </details>

            <div class="flex max-h-[32rem] flex-col gap-2 overflow-y-auto" aria-live="polite">
                <p class="text-xs text-ink-muted" x-show="! answers.length && ! sending">Tocá un pedido: si el servidor está apagado, se enciende solo. Acá sale lo que contesta.</p>
                <p class="text-xs text-primary-bright motion-safe:animate-pulse" x-show="sending" x-cloak>Esperando la respuesta…</p>
                <template x-for="answer in answers" :key="answer.id">
                    <article class="rounded-md border border-outline/60 bg-[#05070d] p-2 font-mono text-xs" data-test="node-answer">
                        <p class="flex flex-wrap items-center gap-x-2 text-ink-muted">
                            <span class="break-all" x-text="answer.method ? answer.method + ' ' + answer.path : ''"></span>
                            <strong x-show="answer.status" x-bind:class="{ ok: 'text-success', info: 'text-primary-bright', warn: 'text-warning', bad: 'text-danger' }[kind(answer.status)]" x-text="answer.status + ' ' + answer.statusText"></strong>
                            <button type="button" x-show="answer.headers" x-on:click="showHeaders = showHeaders === answer.id ? null : answer.id" class="ms-auto text-ink-muted hover:text-ink" x-text="showHeaders === answer.id ? 'Ocultar cabeceras' : 'Cabeceras'"></button>
                        </p>
                        <dl x-show="showHeaders === answer.id" class="mt-1 text-ink-muted">
                            <template x-for="([name, value], i) in answer.headers ?? []" :key="i"><div class="break-all"><span class="text-secondary-bright" x-text="name"></span>: <span x-text="value"></span></div></template>
                        </dl>
                        <p x-show="answer.notes" class="mt-1 whitespace-pre-wrap text-warning" x-text="answer.notes"></p>
                        <pre class="mt-1 whitespace-pre-wrap break-words" x-bind:class="answer.error ? 'text-danger' : 'text-ink'" x-text="answer.error ? answer.text : answer.body || '(sin cuerpo)'"></pre>
                    </article>
                </template>
            </div>
        </div>
    </div>

    {{-- La caja donde vive el servidor: no se ve. --}}
    <div x-ref="box" wire:ignore aria-hidden="true" class="pointer-events-none fixed size-px overflow-hidden opacity-0" style="left: 0; bottom: 0"></div>

    {{ $footer ?? '' }}
</div>
