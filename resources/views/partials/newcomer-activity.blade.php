{{--
    D129: qué viene haciendo una cuenta (App\Support\Newcomers), para ofrecerle o recomendarle algo. $summary es lo de
    un alumno; sin nada que contar, dice que todavía no probó nada.
--}}
@php($quiet = ! $summary['trying'] && ! $summary['interests'] && ! $summary['requests'] && ! $summary['saved'])
<div class="flex flex-col gap-0.5 text-xs text-ink-muted" data-test="newcomer-activity">
    <span>
        @if ($summary['seen'])
            <span @class(['text-success' => $summary['seen']->gt(now()->subMinutes(10))])>Activo {{ $summary['seen']->diffForHumans() }}</span>
        @else
            Sin sesión abierta
        @endif
        @if ($quiet)
            · Todavía no probó ningún curso
        @endif
    </span>
    @if ($summary['trying'])
        <span data-test="newcomer-trying">
            <span class="text-primary-bright">Probando:</span>
            @foreach ($summary['trying'] as $trial)
                <span class="text-ink">{{ $trial['course']->title }}</span>
                ({{ collect([
                    $trial['views'] ? ($trial['views'] === 1 ? 'miró la Clase 0' : 'miró la Clase 0 '.$trial['views'].' veces') : null,
                    $trial['total'] ? $trial['passed'].' de '.$trial['total'].' micro-misiones' : null,
                    $trial['last']?->diffForHumans(),
                ])->filter()->join(' · ') }}){{ $loop->last ? '' : ',' }}
            @endforeach
        </span>
    @endif
    @if ($summary['requests'])
        <span data-test="newcomer-requests"><span class="text-primary-bright">Pidió abono:</span>
            {{ collect($summary['requests'])->map(fn ($r) => $r['course'].' ('.mb_strtolower($r['status']).')')->join(', ') }}</span>
    @endif
    @if ($summary['interests'])
        <span data-test="newcomer-interests"><span class="text-primary-bright">Pidió aviso de:</span> {{ implode(', ', $summary['interests']) }}</span>
    @endif
    @if ($summary['saved'])
        <span><span class="text-primary-bright">Mis prácticas:</span> {{ $summary['saved'] === 1 ? 'guardó 1' : 'guardó '.$summary['saved'] }}</span>
    @endif
</div>
