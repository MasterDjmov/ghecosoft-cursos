<?php

namespace App\Support;

use App\Enums\Language;
use App\Models\Branch;
use App\Models\Course;
use App\Models\Node;
use App\Models\NodeStep;
use App\Services\Heroes;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * El alcance de un curso en imágenes (D136): para mostrárselo a otro docente sin contar todo el contenido.
 * Por unidad, sus temas, sus nodos y unos pocos ejercicios de muestra con el desafío y la imagen de lo que sale (sin las escenas de la historia).
 * Nunca lleva el código ni las soluciones.
 */
class CourseScope
{
    /** Cuántos ejercicios de muestra entran en la primera hoja de una unidad (con su encabezado) y en las siguientes. */
    public const FIRST_PAGE = 4;

    public const NEXT_PAGE = 6;

    /** Desde cuántos nodos una unidad lleva una segunda hoja de ejercicios (llena, para que no quede media hoja vacía). */
    public const BIG_UNIT = 10;

    /** Hasta cuántas líneas de salida se muestran en la consola de un ejercicio. */
    public const OUTPUT_LINES = 12;

    /**
     * @return array{course: Course, hero: array|null, counts: array<string, int>, units: list<array>}
     */
    public static function build(Course $course): array
    {
        $nodes = $course->nodes()->where('is_published', true)
            ->with(['steps' => fn ($q) => $q->orderBy('position'), 'practices' => fn ($q) => $q->whereNull('retired_at')->orderBy('position')])
            ->orderBy('position')->get();
        $topics = TopicCatalog::topics();

        $units = [];
        $roots = $nodes->filter(fn (Node $node) => $node->isRoot());
        if ($roots->isNotEmpty()) {
            $units[] = self::unit('R00', 'Clase 0', 'Clase 0', $roots, $course, $topics);
        }
        foreach ($course->branches()->orderBy('position')->get() as $branch) {
            $branchNodes = $nodes->where('branch_id', $branch->id)->reject(fn (Node $node) => $node->isRoot());
            if ($branchNodes->isNotEmpty()) {
                $units[] = self::unit($branch->code, $branch->title, self::kindLabel($branch), $branchNodes, $course, $topics);
            }
        }

        return [
            'course' => $course,
            'hero' => Heroes::cardOf($course),
            'counts' => [
                'units' => count($units),
                'nodes' => $nodes->count(),
                'steps' => $nodes->sum(fn (Node $node) => $node->steps->count()),
                'practices' => $nodes->sum(fn (Node $node) => $node->practices->count()),
            ],
            'units' => $units,
        ];
    }

    private static function kindLabel(Branch $branch): string
    {
        return match (true) {
            $branch->kind === 'path' || str_starts_with((string) $branch->code, 'S') => 'Senda',
            (bool) $branch->is_extra => 'Extra',
            default => 'Unidad',
        };
    }

    /**
     * @param  Collection<int, Node>  $nodes
     */
    private static function unit(string $code, string $title, string $kind, Collection $nodes, Course $course, array $topics): array
    {
        $topicTitles = $nodes->flatMap(fn (Node $node) => (array) $node->topics)->unique()
            ->map(fn (string $key) => $topics[$key]['title'] ?? null)->filter()->values()->all();

        return [
            'code' => $code,
            'title' => $title,
            'kind' => $kind,
            'topics' => $topicTitles,
            'nodes' => $nodes->map(fn (Node $node) => $node->title)->values()->all(),
            'samples' => self::pick($nodes)->map(fn (array $pair) => self::sample($pair[0], $pair[1], $course))->filter()
                // La captura es de la práctica o del ejemplo del nodo: dos ejercicios del mismo nodo no la repiten.
                ->values()->unique(fn (array $sample, int $i) => $sample['result']['image'] ?? "sin-captura-{$i}")->values()->all(),
        ];
    }

    /**
     * Los ejercicios de muestra, repartidos a lo largo de la unidad: la última micro-misión con resultado de unos
     * pocos nodos (el primero, el último y los del medio) o, si la unidad tiene menos nodos que muestras, varias
     * micro-misiones repartidas entre todos.
     *
     * @param  Collection<int, Node>  $nodes
     * @return Collection<int, array{0: Node, 1: NodeStep|null}>
     */
    public static function pick(Collection $nodes): Collection
    {
        $nodes = $nodes->filter(fn (Node $node) => $node->steps->isNotEmpty() || $node->practices->isNotEmpty())->values();
        $target = $nodes->count() >= self::BIG_UNIT ? self::FIRST_PAGE + self::NEXT_PAGE : self::FIRST_PAGE;
        if ($nodes->count() >= $target) {
            return self::spread($nodes, $target)->map(fn (Node $node) => [$node,
                $node->steps->reverse()->first(fn (NodeStep $step) => filled($step->expected_output)) ?? $node->steps->last()]);
        }

        $steps = $nodes->flatMap(fn (Node $node) => $node->steps->map(fn (NodeStep $step) => [$node, $step]))->values();
        $withOutput = $steps->filter(fn (array $pair) => filled($pair[1]->expected_output))->values();

        return $steps->isEmpty()
            ? $nodes->map(fn (Node $node) => [$node, null])
            : self::spread($withOutput->count() >= $target ? $withOutput : $steps, $target);
    }

    /** `$count` elementos repartidos parejo: el primero, el último y los del medio. */
    private static function spread(Collection $items, int $count): Collection
    {
        $items = $items->values();
        $total = $items->count();
        if ($total <= $count) {
            return $items;
        }

        return collect(range(0, $count - 1))->map(fn (int $i) => (int) round($i * ($total - 1) / ($count - 1)))
            ->unique()->map(fn (int $i) => $items[$i])->values();
    }

    private static function sample(Node $node, ?NodeStep $step, Course $course): ?array
    {
        $practice = $node->practices->first(fn ($practice) => $practice->reference_desktop) ?? $node->practices->first();
        if (! $step && ! $practice) {
            return null;
        }

        return [
            'code' => $step?->code,
            'node' => $node->title,
            'title' => $step?->title ?? $practice->title,
            'challenge' => self::firstParagraph(Narrative::fill($step?->challenge ?? $practice->instructions, $course)),
            // La captura de la micro-misión (D136, fase 2: el juego, la página) o, si no, la de la práctica o el ejemplo del nodo.
            'result' => self::result($course, $step, self::thumb($step?->result_image ?? $practice?->reference_desktop ?? $node->example_reference_desktop, 640), (bool) $step?->result_image),
        ];
    }

    /**
     * Una copia chica en JPEG de una imagen del disco público, para que el PDF no pese decenas de megas
     * (Chrome mete las imágenes enteras). Se arma una vez y queda en scope-thumbs/.
     */
    public static function thumb(?string $path, int $px): ?string
    {
        if (! $path) {
            return null;
        }
        $disk = Storage::disk('public');
        $thumb = 'scope-thumbs/'.$px.'/'.sha1($path).'.jpg';
        if (! $disk->exists($thumb)) {
            $image = $disk->exists($path) && function_exists('imagejpeg') ? @imagecreatefromstring((string) $disk->get($path)) : false;
            if (! $image) {
                return $disk->url($path);
            }
            $small = imagesx($image) > $px ? imagescale($image, $px, -1, IMG_BICUBIC) : $image;
            @mkdir(dirname($disk->path($thumb)), 0755, true);
            if (! $small || ! imagejpeg($small, $disk->path($thumb), 78)) {
                return $disk->url($path);
            }
        }

        return $disk->url($thumb);
    }

    /**
     * Cómo queda: la captura (HTML), el tablero (Ensamblador) o la consola con la salida esperada.
     *
     * @return array{type: string, image?: string, lines?: list<string>, registers?: list<array{0: string, 1: string}>}|null
     */
    public static function result(Course $course, ?NodeStep $step, ?string $capture, bool $whole = false): ?array
    {
        if ($capture) {
            // La de la micro-misión (recortada) se ve entera; la de una página de HTML, desde arriba.
            return ['type' => 'capture', 'image' => $capture, 'whole' => $whole];
        }
        $output = trim((string) $step?->expected_output, "\n");
        if ($output === '') {
            return null;
        }

        // Lo que se comprueba como estado (el tablero, el robot de los juegos, el inspector) empieza con « Estado ».
        if (str_starts_with($output, ' Estado ')) {
            if ($course->language !== Language::Asm) {
                return null;
            }
            $registers = collect(explode("\n", $output))->skip(1)
                ->map(fn (string $line) => array_map('trim', explode('=', $line, 2)))
                ->filter(fn (array $pair) => count($pair) === 2)->values()->all();

            return $registers ? ['type' => 'board', 'registers' => $registers] : null;
        }
        if ($course->language === Language::Html) {
            return null; // Lo que lee el inspector no es lo que se ve.
        }

        // Lo que mide el robot de Arcadia (dónde está cada color, un píxel, un sonido) no dice nada a quien lee:
        // de su estado quedan solo los textos de la pantalla.
        $lines = array_values(array_filter(explode("\n", $output), fn (string $line) => ! preg_match('/^\s*(buscar|pixel|sonido|pitido|ventana|termin)/u', $line)));
        if ($lines && str_contains(end($lines), 'Estado ──')) {
            array_pop($lines);
        }
        if (! $lines) {
            return null;
        }
        if (count($lines) > self::OUTPUT_LINES) {
            $lines = [...array_slice($lines, 0, self::OUTPUT_LINES - 1), '…'];
        }

        return ['type' => 'console', 'lines' => $lines];
    }

    /** El primer párrafo del texto, sin bloques de código, en HTML seguro. */
    public static function firstParagraph(?string $markdown): string
    {
        $text = preg_replace('/```.*?```/s', '', (string) $markdown);
        $first = collect(preg_split('/\n\s*\n/', trim($text)))->first(fn ($p) => trim($p) !== '' && ! str_starts_with(trim($p), '**Para superarla') && ! str_starts_with(trim($p), '**Se comprueba')) ?? '';
        $first = trim(preg_replace('/\s*\n\s*/', ' ', $first));

        return Str::inlineMarkdown(Str::limit($first, 260), ['html_input' => 'escape', 'allow_unsafe_links' => false]);
    }
}
