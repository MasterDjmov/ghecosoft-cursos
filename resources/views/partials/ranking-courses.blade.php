{{--
    Top de la landing: las monedas de los cursos donde más XP sumó el héroe (hasta 3, de mayor a menor), como las
    insignias de lenguajes de un perfil. En el podio, con su XP abajo; en la lista ($compact), solo la moneda.
--}}
@php($compact ??= false)
@if ($courses !== [])
    <ul @class(['flex items-start', 'flex-wrap justify-center gap-1.5 pt-1 sm:gap-2' => ! $compact, 'gap-1' => $compact]) data-test="ranking-courses" aria-label="Los cursos donde más experiencia sumó">
        @foreach ($courses as $item)
            <li @class([
                    'flex flex-col items-center rounded-lg border border-outline bg-surface-high',
                    'gap-1 p-1 sm:min-w-15 sm:p-1.5' => ! $compact,
                    'p-1' => $compact,
                ]) title="{{ $item['course']->title }}: {{ number_format($item['xp'], 0, ',', '.') }} {{ term('xp.short') }}">
                <x-coin-icon :currency="$item['currency']" :size="$compact ? 'size-6 sm:size-7' : 'size-7 sm:size-11'" />
                @unless ($compact)
                    <span class="font-mono text-[10px] leading-none text-ink-muted">{{ number_format($item['xp'], 0, ',', '.') }}</span>
                @endunless
                <span class="sr-only">{{ $item['course']->title }}</span>
            </li>
        @endforeach
    </ul>
@endif
