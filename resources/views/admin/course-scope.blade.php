<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Alcance · {{ $course->title }}</title>
    @fonts
    @vite(['resources/css/app.css'])
    <style>
        @page { size: A4; margin: 0; }
        html, body { background: #060e20; }
        body { color: #cbd5e1; font-family: var(--font-sans); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .sc-bar { position: sticky; top: 0; z-index: 10; display: flex; gap: .75rem; align-items: center; justify-content: center; padding: .75rem; background: #0b1326ee; border-bottom: 1px solid #242e47; font-size: .875rem; }
        .sc-bar button { background: #22d3ee; color: #060e20; font-weight: 600; padding: .5rem 1rem; border-radius: .5rem; }
        .sc-page, .sc-page p, .sc-page li { color: #cbd5e1; }
        .sc-page { width: 210mm; min-height: 297mm; margin: 1.5rem auto; padding: 14mm 14mm 12mm; background: #0b1326; border: 1px solid #242e47; box-sizing: border-box; position: relative; }
        .sc-page h1, .sc-page h2, .sc-page h3 { font-family: var(--font-display); color: #fff; }
        .sc-foot { position: absolute; left: 14mm; right: 14mm; bottom: 6mm; display: flex; justify-content: space-between; font-size: 8pt; color: #64748b; }
        .sc-kicker { font-family: var(--font-mono); font-size: 8pt; letter-spacing: .12em; text-transform: uppercase; color: #22d3ee; }
        .sc-cover { display: flex; flex-direction: column; gap: 8mm; }
        .sc-cover-top { display: flex; gap: 8mm; align-items: center; }
        .sc-cover-top img.logo { width: 34mm; height: 34mm; object-fit: contain; }
        .sc-cover h1 { font-size: 26pt; line-height: 1.1; }
        .sc-cover { justify-content: center; }
        .sc-mosaic { display: grid; grid-template-columns: 2fr 1fr; grid-template-rows: 1fr 1fr; gap: 3mm; height: 92mm; }
        .sc-mosaic img { width: 100%; height: 100%; object-fit: cover; border-radius: 3mm; border: 1px solid #242e47; }
        .sc-mosaic img:first-child { grid-row: span 2; }
        .sc-mosaic.one { grid-template-columns: 1fr; }
        .sc-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm; }
        .sc-stat { background: #131b2e; border: 1px solid #242e47; border-radius: 3mm; padding: 3mm 4mm; }
        .sc-stat b { display: block; font-family: var(--font-display); font-size: 18pt; color: #fff; }
        .sc-stat span { font-size: 8pt; color: #94a3b8; }
        .sc-hero { display: flex; gap: 4mm; align-items: center; }
        .sc-hero img { width: 22mm; height: 22mm; border-radius: 50%; object-fit: cover; border: 2px solid #22d3ee; }
        .sc-index { columns: 2; column-gap: 8mm; font-size: 9pt; }
        .sc-index li { display: block; break-inside: avoid; margin-bottom: 2.5mm; }
        .sc-index b { color: #fff; }
        .sc-unit-head { display: flex; justify-content: space-between; align-items: baseline; gap: 4mm; border-bottom: 1px solid #242e47; padding-bottom: 3mm; margin-bottom: 4mm; }
        .sc-unit-head h2 { font-size: 17pt; line-height: 1.15; }
        .sc-chips { display: flex; flex-wrap: wrap; gap: 1.5mm; margin-bottom: 3mm; }
        .sc-chip { font-size: 7.5pt; padding: .6mm 2.2mm; border-radius: 99px; background: #22d3ee1a; border: 1px solid #22d3ee55; color: #a5f3fc; }
        .sc-nodes { font-size: 8pt; color: #94a3b8; margin-bottom: 5mm; line-height: 1.5; }
        .sc-nodes b { color: #cbd5e1; font-weight: 600; }
        .sc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
        .sc-card { break-inside: avoid; background: #131b2e; border: 1px solid #242e47; border-radius: 3mm; overflow: hidden; display: flex; flex-direction: column; }
        .sc-card > img { width: 100%; aspect-ratio: 2 / 1; object-fit: cover; display: block; }
        .sc-card-body { padding: 3mm 3.5mm 3.5mm; display: flex; flex-direction: column; gap: 2mm; flex: 1; }
        .sc-card h3 { font-size: 10pt; line-height: 1.2; }
        .sc-card .node { font-size: 7pt; color: #64748b; text-transform: uppercase; letter-spacing: .06em; }
        .sc-card p { font-size: 8pt; line-height: 1.4; color: #cbd5e1; }
        .sc-card code { font-family: var(--font-mono); font-size: .92em; color: #a5f3fc; }
        .sc-result-label { font-size: 7pt; color: #22d3ee; text-transform: uppercase; letter-spacing: .08em; margin-top: auto; }
        .sc-console { background: #020617; border: 1px solid #242e47; border-radius: 2mm; padding: 2mm 2.5mm; font-family: var(--font-mono); font-size: 7.5pt; line-height: 1.45; color: #e2e8f0; white-space: pre-wrap; word-break: break-word; }
        .sc-console::before { content: '● ● ●'; display: block; font-size: 5pt; color: #334155; margin-bottom: 1mm; letter-spacing: .1em; }
        .sc-capture { width: 100%; border-radius: 2mm; border: 1px solid #242e47; height: 46mm; object-fit: cover; object-position: top; }
        .sc-capture.whole { object-fit: contain; background: #020617; }
        .sc-board { display: flex; flex-wrap: wrap; gap: 1.5mm; }
        .sc-reg { font-family: var(--font-mono); font-size: 7.5pt; background: #020617; border: 1px solid #f59e0b66; border-radius: 1.5mm; padding: 1mm 2mm; color: #fde68a; }
        .sc-reg b { color: #fff; margin-right: 1.5mm; }
        @media print {
            html, body { background: #0b1326; }
            .sc-bar { display: none; }
            .sc-page { margin: 0; border: 0; break-after: page; height: 297mm; overflow: hidden; }
            .sc-page:last-child { break-after: auto; }
        }
    </style>
</head>
<body>
    <div class="sc-bar">
        <span>Para el PDF: <b>Guardar como PDF</b>, tamaño A4 y con «Gráficos de fondo» activado.</span>
        <button type="button" onclick="window.print()">Guardar como PDF</button>
    </div>

    {{-- Portada --}}
    <section class="sc-page sc-cover">
        <div class="sc-cover-top">
            @if ($course->logoUrl())
                <img class="logo" src="{{ $course->logoUrl() }}" alt="">
            @endif
            <div>
                <div class="sc-kicker">{{ $course->language->label() }} · {{ $course->level->label() }} · Alcance del curso</div>
                <h1>{{ $course->title }}</h1>
            </div>
        </div>


        @if ($course->short_description)
            <p style="font-size: 11pt; line-height: 1.5">{{ $course->short_description }}</p>
        @endif

        <div class="sc-stats">
            <div class="sc-stat"><b>{{ $counts['units'] }}</b><span>unidades y sendas</span></div>
            <div class="sc-stat"><b>{{ $counts['nodes'] }}</b><span>temas (nodos)</span></div>
            <div class="sc-stat"><b>{{ $counts['steps'] }}</b><span>ejercicios que se comprueban solos</span></div>
            <div class="sc-stat"><b>{{ $counts['practices'] }}</b><span>prácticas que corrige el docente</span></div>
        </div>

        @if ($hero)
            <div class="sc-hero">
                <img src="{{ $hero['image'] }}" alt="">
                <p style="font-size: 9.5pt; line-height: 1.5; color: #cbd5e1">Se aprende jugando: el alumno acompaña a <b style="color:#fff">{{ $hero['name'] }}</b> ({{ $hero['title'] }}) por un mundo propio. Cada ejercicio es una escena de la historia, se escribe y se ejecuta en el navegador, sin instalar nada.</p>
            </div>
        @endif

        <div>
            <div class="sc-kicker" style="margin-bottom: 3mm">Recorrido</div>
            <ol class="sc-index">
                @foreach ($units as $unit)
                    <li><b>{{ $unit['kind'] === 'Clase 0' ? 'Clase 0' : $unit['kind'].' '.$unit['code'] }}</b> · {{ $unit['title'] }} <span style="color:#64748b">({{ count($unit['nodes']) }} {{ count($unit['nodes']) === 1 ? 'tema' : 'temas' }})</span></li>
                @endforeach
            </ol>
        </div>

        <div class="sc-foot"><span>{{ config('app.name') }}</span><span>{{ parse_url(config('app.url'), PHP_URL_HOST) }}</span></div>
    </section>

    {{-- Cada unidad: en la primera hoja, el encabezado y 4 ejercicios; las grandes, una hoja más con 6 (CourseScope::pick). --}}
    @php($pageNo = 1)
    @foreach ($units as $unit)
        @php($pages = array_filter([array_slice($unit['samples'], 0, \App\Support\CourseScope::FIRST_PAGE), ...array_chunk(array_slice($unit['samples'], \App\Support\CourseScope::FIRST_PAGE), \App\Support\CourseScope::NEXT_PAGE)]) ?: [[]])
        @foreach ($pages as $samples)
            @php($pageNo++)
            <section class="sc-page">
                @if ($loop->first)
                    <div class="sc-unit-head">
                        <div>
                            <div class="sc-kicker">{{ $unit['kind'] === 'Clase 0' ? 'Clase 0' : $unit['kind'].' '.$unit['code'] }}</div>
                            <h2>{{ $unit['title'] }}</h2>
                        </div>
                    </div>

                    @if ($unit['topics'])
                        <div class="sc-chips">
                            @foreach ($unit['topics'] as $topic)
                                <span class="sc-chip">{{ $topic }}</span>
                            @endforeach
                        </div>
                    @endif

                    <p class="sc-nodes"><b>Temas:</b> {{ implode(' · ', $unit['nodes']) }}</p>
                @else
                    <div class="sc-unit-head">
                        <div class="sc-kicker">{{ $unit['kind'] === 'Clase 0' ? 'Clase 0' : $unit['kind'].' '.$unit['code'] }} · {{ $unit['title'] }} (sigue)</div>
                    </div>
                @endif

                <div class="sc-grid">
                    @foreach ($samples as $sample)
                        <article class="sc-card">
                            <div class="sc-card-body">
                                <h3>{{ $sample['node'] }}</h3>
                                <span class="node">Ejercicio: {{ $sample['title'] }}</span>
                                <p>{!! $sample['challenge'] !!}</p>

                                @if ($result = $sample['result'])
                                    <span class="sc-result-label">Así queda</span>
                                    @switch($result['type'])
                                        @case('capture')
                                            <img @class(['sc-capture', 'whole' => $result['whole'] ?? false]) src="{{ $result['image'] }}" alt="">
                                            @break
                                        @case('board')
                                            <div class="sc-board">
                                                @foreach ($result['registers'] as [$name, $value])
                                                    <span class="sc-reg"><b>{{ $name }}</b>{{ $value }}</span>
                                                @endforeach
                                            </div>
                                            @break
                                        @default
                                            <div class="sc-console">{{ implode("\n", $result['lines']) }}</div>
                                    @endswitch
                                @endif
                            </div>
                        </article>
                    @endforeach
                </div>

                <div class="sc-foot"><span>{{ $course->title }}</span><span>{{ $pageNo }}</span></div>
            </section>
        @endforeach
    @endforeach
</body>
</html>
