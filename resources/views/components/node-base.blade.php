@props(['board' => 'board'])

{{-- La base de mentira de Node (D142): las tablas que armó el programa y las consultas que hizo. Vive dentro de nodeBoard o de
     codeRunner; `board` es el nombre de su variable de Alpine. --}}
<template x-for="table in {{ $board }}?.node?.tables ?? []" :key="table.base + '.' + table.name">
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
<div x-show="{{ $board }}?.node?.queries.length">
    <h4 class="tech-label mb-1">Las consultas que hizo tu programa (la última, arriba)</h4>
    <template x-for="(query, i) in [...({{ $board }}?.node?.queries ?? [])].reverse()" :key="i">
        <p class="border-t border-outline/40 py-1 font-mono break-words text-ink">
            <span x-text="query.sql"></span>
            <span class="text-primary-bright" x-show="query.params?.length" x-text="' ← [' + query.params?.join(', ') + ']'"></span>
            <span x-bind:class="query.error ? 'text-danger' : 'text-ink-muted'" x-text="' · ' + (query.error ?? query.rows + (query.rows === 1 ? ' fila' : ' filas'))"></span>
        </p>
    </template>
</div>
