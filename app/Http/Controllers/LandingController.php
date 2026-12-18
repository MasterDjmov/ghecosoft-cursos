<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\GlossaryTerm;
use App\Models\NodeStep;
use App\Models\Setting;
use App\Services\Heroes;
use App\Services\Ranking;
use App\Support\Glossary;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Portada pública: qué es, los cursos que más se dictan, "Próximamente", la compañía y sus enemigos,
 * las monedas de cada curso y el top 10 de héroes. Solo datos públicos.
 */
class LandingController
{
    /**
     * Retratos propios de la portada (public/img/personajes), los de la compañía en versión redonda, y qué
     * hace cada uno si el Diccionario no lo dice. El resto sale del Diccionario general con su retrato.
     */
    private const IMAGES = [
        'hero.name' => 'kira', 'mentor.name' => 'profe', 'companion.theory' => 'mia', 'companion.uses' => 'bron',
        'companion.errors' => 'zed', 'companion.guild' => 'gremio',
        'beast.slime' => 'slime', 'beast.goblin' => 'goblin', 'beast.skeleton' => 'esqueleto', 'beast.orc' => 'orco',
        'beast.ogre' => 'ogro', 'beast.troll' => 'troll', 'beast.dragon' => 'dragon',
    ];

    /** Quién pone la cara cuando el nombre no alcanza para encontrarla en la Enciclopedia. */
    private const FACES = ['companion.guild' => 'la-jefa-del-gremio'];

    private const ROLES = [
        'hero.name' => 'La heroína del camino. Cuando empezás, le ponés tu nombre.',
        'mentor.name' => 'El mentor: te guía de punta a punta y corrige tus misiones.',
        'companion.theory' => 'Te explica la teoría de cada paso.',
        'companion.uses' => 'Te cuenta para qué sirve en el mundo real.',
        'companion.errors' => 'Te muestra los errores de siempre y cómo salir.',
        'companion.guild' => 'Te da encargos extra que pagan comodines.',
    ];

    /**
     * Los personajes del Diccionario general con ese prefijo (los de fábrica y las claves propias), en el
     * orden del catálogo, y después los propios de cada curso publicado (Ofidia, la mentora de Python). Sin
     * retrato no se muestran.
     *
     * @param  list<string>  $prefixes
     */
    private function cast(Glossary $glossary, array $prefixes): Collection
    {
        // Todos van con cara (face()): el retrato de la Enciclopedia, en el mismo círculo. Las criaturas sin retrato,
        // con su imagen del Diccionario (un busto del cuerpo entero no sirve para un dragón).
        $beasts = in_array('beast.', $prefixes, true);

        $keys = collect(array_keys(config('glossary')))
            ->merge(GlossaryTerm::whereNull('course_id')->pluck('key'))
            ->unique()
            ->filter(fn (string $key) => Str::startsWith($key, $prefixes) || in_array($key, $prefixes, true));

        $general = $keys->map(function (string $key) use ($glossary, $beasts) {
            $term = $glossary->resolve($key);
            $name = Str::ucfirst($term['singular']);
            $image = isset(self::IMAGES[$key]) ? img_url('img/personajes/'.self::IMAGES[$key].'.webp')
                : ($term['icon_path'] ? Storage::disk('public')->url($term['icon_path']) : null);

            return [...((! $beasts || $this->hasPortrait($name, $key) ? $this->face($name, $key) : null) ?? ['image' => $image, 'bust' => false]), 'name' => $name, 'role' => $term['short_description'] ?: (self::ROLES[$key] ?? null)];
        });

        // Las líderes de cada curso (mentor.name) van en su propia fila: leaders().
        $own = $glossary->courseCharacters($prefixes, publishedOnly: true)
            ->reject(fn (array $term) => $term['key'] === 'mentor.name')
            ->map(fn (array $term) => [
                ...((! $beasts || $this->hasPortrait(Str::ucfirst($term['singular']), $term['key']) ? $this->face(Str::ucfirst($term['singular']), $term['key']) : null)
                    ?? ['image' => $term['icon_path'] ? Storage::disk('public')->url($term['icon_path']) : null, 'bust' => false]),
                'name' => Str::ucfirst($term['singular']),
                'role' => $term['short_description'] ?: (self::ROLES[$term['key']] ?? null),
            ]);

        return $general->values()->concat($own)
            ->filter(fn (array $character) => $character['image'] !== null)
            ->unique('name')
            ->values();
    }

    /**
     * La cara de un personaje, igual para todos en la portada: su retrato de la Enciclopedia; si no tiene, la del
     * avatar si es protagonista de un curso (public/img/protagonistas) o el busto de su cuerpo entero (`bust`: la
     * vista recorta la cabeza). null si no tiene ninguna.
     *
     * @return array{image: string, bust: bool}|null
     */
    private function hasPortrait(string $name, ?string $key = null): bool
    {
        return is_file(public_path($this->portraitPath($name, $key)));
    }

    private function portraitPath(string $name, ?string $key): string
    {
        return 'img/enciclopedia/'.(self::FACES[$key] ?? Str::slug($name)).'.webp';
    }

    private function face(string $name, ?string $key = null): ?array
    {
        // El medallón entero (solo lo tienen protagonistas, líderes y el jugador: scripts/enciclopedia/imagenes.py, ROUND);
        // si no, la cara cuadrada de la Enciclopedia.
        $medallion = 'img/enciclopedia/'.(self::FACES[$key] ?? Str::slug($name)).'-medallon.webp';
        if (is_file(public_path($medallion))) {
            return ['image' => img_url($medallion), 'bust' => false, 'medallion' => true];
        }
        $portrait = $this->portraitPath($name, $key);
        if (is_file(public_path($portrait))) {
            return ['image' => img_url($portrait), 'bust' => false];
        }
        $hero = collect(config('game.protagonists'))->firstWhere('name', $name);
        if ($hero && is_file(public_path('img/protagonistas/'.$hero['slug'].'/1.webp'))) {
            return ['image' => Heroes::lookUrl($hero, 1), 'bust' => false];
        }
        $body = 'img/enciclopedia/'.(self::FACES[$key] ?? Str::slug($name)).'-cuerpo.webp';

        return is_file(public_path($body)) ? ['image' => img_url($body), 'bust' => true] : null;
    }

    /**
     * La líder de cada curso publicado (Ofidia en Python, Elefa en PHP…), del Diccionario. Sin retrato, la moneda
     * del curso; sin ninguno de los dos, no se muestra.
     */
    private function leaders(Glossary $glossary): Collection
    {
        return $glossary->courseCharacters(['mentor.name'], publishedOnly: true)
            ->map(fn (array $term) => [
                ...($this->face(Str::ucfirst($term['singular']))
                    ?? ['image' => ($path = $term['icon_path'] ?? $glossary->resolve('coin.course', $term['course'])['icon_path']) ? Storage::disk('public')->url($path) : null, 'bust' => false]),
                'name' => Str::ucfirst($term['singular']),
                'course' => Str::before($term['course']->title, ':'),
                'role' => $term['short_description'],
            ])
            ->filter(fn (array $leader) => $leader['image'] !== null)
            ->values();
    }

    /**
     * El protagonista de cada curso publicado (config/game.php, D84) que no esté ya en la compañía: Iris, Nilo,
     * Nova, Ada… Con la cara de su avatar (el primer aspecto), así un curso nuevo suma el suyo solo.
     */
    private function protagonists(Collection $published): Collection
    {
        return $published->map(fn (Course $course) => ($hero = Heroes::cardOf($course)) ? [
            ...($this->face($hero['name']) ?? ['image' => $hero['image'], 'bust' => false]),
            'name' => $hero['name'],
            'role' => $hero['title'].' · '.Str::before($course->title, ':'),
        ] : null)->filter()->values();
    }

    /**
     * Lo propio de cada moneda, sin lo que tienen todas («se gana superando las micro-misiones… y abre los nodos»,
     * que la sección ya explica): «La moneda del Puerto: el sello de lacre que cierra cada mensaje despachado. Se gana…»
     * → «El sello de lacre que cierra cada mensaje despachado.» null si no le queda nada.
     */
    private function coinFlavor(?string $description): ?string
    {
        $text = trim(Str::contains((string) $description, ': ') ? Str::after($description, ': ') : (string) $description);
        $own = collect(preg_split('/(?<=\.)\s+/', $text))
            ->reject(fn (string $sentence) => $sentence === '' || Str::startsWith(Str::lower($sentence), 'se gana'))
            ->implode(' ');

        return $own !== '' ? Str::ucfirst($own) : null;
    }

    /**
     * Hasta 5 escenas al azar de los nodos publicados del curso, para el visor de su tarjeta (se ven sin entrar, de chusma).
     *
     * @return list<array{url: string, title: string}>
     */
    /**
     * La cara de la tarjeta de un curso sin protagonista (Git, D143: el héroe es el alumno): su maestro, con el
     * medallón de la Enciclopedia. null si no lo tiene.
     *
     * @return array{name: string, title: string, image: string}|null
     */
    private function mentorCard(Course $course): ?array
    {
        $name = term('mentor.name', $course);
        $path = 'img/enciclopedia/'.Str::slug($name).'-medallon.webp';

        return $name !== '' && is_file(public_path($path))
            ? ['name' => $name, 'title' => term('world.region', $course), 'image' => img_url($path)]
            : null;
    }

    private function scenes(Course $course, int $count = 5): array
    {
        return NodeStep::query()
            ->whereNotNull('image_path')
            ->whereHas('node', fn ($q) => $q->where('course_id', $course->id)->where('is_published', true))
            ->inRandomOrder()->limit($count)->get(['id', 'node_id', 'title', 'image_path'])
            ->map(fn (NodeStep $step) => ['url' => $step->imageUrl(), 'title' => (string) $step->title])
            ->all();
    }

    public function __invoke(Ranking $ranking, Glossary $glossary)
    {
        if (auth()->check()) {
            return redirect()->route('home');
        }

        $catalog = Course::inCatalog()
            ->with('paths')
            ->withCount(['nodes as published_nodes_count' => fn ($q) => $q->where('is_published', true)])
            ->orderBy('position')
            ->get();
        $published = $catalog->where('is_published', true);
        $featured = $published->where('is_featured', true);

        $whatsapp = preg_replace('/\D+/', '', (string) Setting::get('whatsapp_number'));

        return view('landing', [
            'courses' => $featured->isNotEmpty() ? $featured : $published,
            'heroes' => $catalog->mapWithKeys(fn (Course $course) => [$course->id => Heroes::cardOf($course) ?? $this->mentorCard($course)]),
            'scenes' => $published->mapWithKeys(fn (Course $course) => [$course->id => $this->scenes($course)]),
            'upcoming' => $catalog->filter(fn (Course $course) => $course->isUpcoming()),
            'leaders' => $this->leaders($glossary),
            'crew' => $this->cast($glossary, ['hero.name', 'mentor.name', 'companion.'])
                ->concat($this->protagonists($published))->unique('name')->values(),
            'beasts' => $this->cast($glossary, ['beast.']),
            'coins' => $published->map(function (Course $course) use ($glossary) {
                $region = $glossary->resolve('world.region', $course)['singular'];
                $coin = $glossary->resolve('coin.course', $course);

                return [
                    'course' => $course, 'plural' => $coin['plural'], 'icon_path' => $coin['icon_path'],
                    // Sin región propia (inglés), el nombre del curso.
                    'region' => $region === config('glossary')['world.region']['singular'] ? Str::before($course->title, ':') : Str::ucfirst($region),
                    'flavor' => $this->coinFlavor($coin['short_description']),
                ];
            }),
            'wildcard' => $glossary->resolve('coin.wildcard'),
            'top' => $ranking->publicTop(),
            'whatsapp' => $whatsapp !== '' ? $whatsapp : null,
        ]);
    }
}
