<?php

namespace App\Support;

use App\Enums\BranchKind;
use App\Enums\FragmentTrigger;
use App\Enums\NodeType;
use App\Enums\SubmissionStatus;
use App\Models\Course;
use App\Models\CourseCompletion;
use App\Models\Node;
use App\Models\NodeUnlock;
use App\Models\Practice;
use App\Models\StoryFragment;
use App\Models\Submission;
use App\Models\User;
use App\Services\Heroes;
use App\Services\TreeAccess;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Mis Crónicas (D80): la historia de cada curso juntada en un libro que se abre a medida que el alumno
 * aprueba. Todo sale de lo que ya está escrito: la bienvenida (story.course_intro), la crónica de cada
 * nodo, el cierre de cada rama (story.branch_completed) y el epílogo (story.course_completed). Lo que
 * todavía no desbloqueó se ve, pero no se lee: el texto de una página bloqueada nunca sale del servidor.
 */
class Chronicles
{
    /** Qué abrió y qué completó el alumno, de una vez (para no consultar nodo por nodo). */
    private Collection $opened;

    private Collection $completed;

    private Collection $finishedCourses;

    /**
     * @param  bool  $revealAll  la sala de guion del docente (Admin → Historia): todo abierto, con los nodos
     *                           que todavía no tienen crónica marcados para escribirla.
     */
    public function __construct(private readonly User $user, private readonly bool $revealAll = false)
    {
        $this->opened = NodeUnlock::where('user_id', $user->id)->pluck('node_id')->flip();
        $required = Practice::whereIn('node_id', $this->opened->keys())->where('is_required', true)->get(['id', 'node_id'])->groupBy('node_id');
        $approved = Submission::where('user_id', $user->id)->where('status', SubmissionStatus::Approved)->pluck('practice_id')->flip();
        // En un curso que se comprueba solo (inglés, ensamblador) no hay prácticas: el nodo se completa con sus
        // micro-misiones, como en el árbol.
        $selfChecked = Node::whereIn('id', $this->opened->keys())->with('course:id,language')->get(['id', 'course_id'])
            ->filter(fn (Node $node) => $node->course->language->isSelfChecked())->keyBy('id');
        $access = app(TreeAccess::class);
        $this->completed = $this->opened->keys()
            ->filter(fn ($id) => $selfChecked->has($id)
                ? $access->nodeWorkDone($user, $selfChecked->get($id))
                : $required->get($id, collect())->every(fn ($practice) => $approved->has($practice->id)))
            ->flip();
        $this->finishedCourses = CourseCompletion::where('user_id', $user->id)->pluck('course_id')->flip();
    }

    private function done(int $nodeId): bool
    {
        return $this->revealAll || $this->completed->has($nodeId);
    }

    private function open(int $nodeId): bool
    {
        return $this->revealAll || $this->opened->has($nodeId);
    }

    /** Los cursos que empezó (abrió su Clase 0), en el orden del catálogo. */
    public function courses(): Collection
    {
        $courseIds = Node::whereIn('id', $this->opened->keys())->where('type', NodeType::Root)->pluck('course_id');

        return Course::whereIn('id', $courseIds)->orderBy('position')->orderBy('title')->get();
    }

    /**
     * El libro de un curso: capítulos (el comienzo, cada rama y el final) con sus páginas y, en su lugar,
     * los fragmentos del docente. Con `$render` en falso no se arma el texto (para contar en el menú).
     *
     * @return list<array{title: string, branch_id: ?int, pages: list<array<string, mixed>>}>
     */
    public function book(Course $course, bool $render = true): array
    {
        $nodes = Node::where('course_id', $course->id)->where('is_published', true)
            ->with('branch:id,title,kind,position')
            ->orderBy('position')
            ->get(['id', 'course_id', 'branch_id', 'type', 'title', 'chronicle', 'beast_key', 'position']);
        $fragments = StoryFragment::where('course_id', $course->id)->orderBy('position')->orderBy('id')->get();
        $after = fn (FragmentTrigger $trigger, ?int $anchor, bool $unlocked, ?string $title = null) => $fragments
            ->filter(fn (StoryFragment $f) => $f->trigger === $trigger && match ($trigger) {
                FragmentTrigger::NodeCompleted => $f->node_id === $anchor,
                FragmentTrigger::BranchCompleted => $f->branch_id === $anchor,
                default => true,
            })
            ->map(fn (StoryFragment $f) => $this->fragmentPage($f, $course, $unlocked, $render, $title))->values()->all();
        // Las historias del Diccionario (en caché): se cuentan igual que se muestran.
        $story = fn (string $key) => Story::get($key, $course, $this->user);

        $nodePages = fn (Collection $group) => $group->flatMap(fn (Node $node) => array_filter([
            $this->nodePage($node, $course, $render),
            ...$after(FragmentTrigger::NodeCompleted, $node->id, $this->done($node->id), $this->open($node->id) ? null : 'Un fragmento por descubrir'),
        ]))->values()->all();

        $chapters = [['title' => 'El comienzo', 'branch_id' => null, 'pages' => array_values(array_filter([
            ($intro = $story('story.course_intro')) ? $this->page('intro', $intro['title'], $intro['html'], true, self::narrator($course)) : null,
            ...$after(FragmentTrigger::CourseStarted, null, true),
            ...$nodePages($nodes->whereNull('branch_id')),
        ]))]];

        $branches = $nodes->whereNotNull('branch_id')->groupBy('branch_id')
            ->sortBy(fn ($group) => [$group->first()->branch->kind === BranchKind::Trunk ? 0 : 1, $group->first()->branch->position]);
        foreach ($branches as $group) {
            $branch = $group->first()->branch;
            $pages = $nodePages($group);
            $done = $this->revealAll || $group->every(fn (Node $node) => $this->completed->has($node->id));
            if ($branch->kind === BranchKind::Trunk && ($end = $story('story.branch_completed'))) {
                $pages[] = $this->page('branch_end', $end['title'], $done ? $end['html'] : null, $done, self::narrator($course), 'Terminá la rama para leer el cierre.');
            }
            $pages = [...$pages, ...$after(FragmentTrigger::BranchCompleted, $branch->id, $done)];
            if ($pages) {
                $chapters[] = ['title' => $branch->title, 'branch_id' => $branch->id, 'pages' => $pages];
            }
        }

        $done = $this->revealAll || $this->finishedCourses->has($course->id);
        $final = [
            ...(($epilogue = $story('story.course_completed')) ? [$this->page('epilogue', $epilogue['title'], $done ? $epilogue['html'] : null, $done, self::narrator($course), 'Terminá el curso para leer el epílogo.')] : []),
            ...$after(FragmentTrigger::CourseCompleted, null, $done),
        ];
        if ($final) {
            $chapters[] = ['title' => 'Epílogo', 'branch_id' => null, 'pages' => $final];
        }

        return array_values(array_filter($chapters, fn ($chapter) => $chapter['pages'] !== []));
    }

    /**
     * Quién cuenta el libro: la narradora del curso si su Diccionario la define (story.narrator: Ada en las
     * Crónicas en Inglés, D106), si no la líder del curso (mentor.name), como en todos los demás.
     */
    public static function narrator(Course $course): string
    {
        return app(Glossary::class)->source('story.narrator', $course) === 'course' ? 'story.narrator' : 'mentor.name';
    }

    /**
     * El retrato ('portrait') o el cuerpo entero ('figure') de quien habla en una página: el del Diccionario y, si
     * la narradora (story.narrator, D106) no tiene, el del protagonista del curso cuando es el mismo personaje.
     */
    public static function speakerImage(string $key, ?Course $course, string $kind): ?string
    {
        $glossary = app(Glossary::class);
        $path = $glossary->resolve($key, $course)[$kind === 'figure' ? 'figure_path' : 'icon_path'];
        if ($path) {
            return Storage::disk('public')->url($path);
        }

        $hero = $course ? Heroes::protagonistOf($course) : null;
        if ($key !== 'story.narrator' || ! $hero || Str::lower($glossary->term($key, $course)) !== Str::lower($hero['name'])) {
            return null;
        }
        $file = $kind === 'figure' ? "img/enciclopedia/{$hero['slug']}-cuerpo.webp" : "img/enciclopedia/{$hero['slug']}.webp";
        if (is_file(public_path($file))) {
            return img_url($file);
        }

        return $kind === 'portrait' && is_file(public_path("img/protagonistas/{$hero['slug']}/1.webp")) ? Heroes::lookUrl($hero, 1) : null;
    }

    /** Una página por cada nodo que tiene crónica. Se lee al completarlo. */
    private function nodePage(Node $node, Course $course, bool $render): ?array
    {
        if (blank($node->chronicle)) {
            // En la sala de guion, el lugar queda marcado para escribirla (o colgarle un fragmento).
            return $this->revealAll ? [...$this->page('empty', $node->title, null, true, self::narrator($course), null, $node->id), 'empty' => true] : null;
        }
        $done = $this->done($node->id);
        $open = $this->open($node->id);
        // El título de un nodo que todavía no abrió tampoco se muestra: nunca ve lo que no abrió.
        $title = $done || $open ? $node->title : 'Una página por descubrir';
        $speaker = $node->type === NodeType::Boss ? ($node->beast_key ?: 'beast.dragon') : self::narrator($course);

        return $this->page('node', $title, $done && $render ? Narrative::render($node->chronicle, $course, $this->user) : null, $done, $speaker,
            $open ? "Completá «{$node->title}» para leer esta página." : 'Seguí avanzando por el árbol para llegar a esta página.', $node->id);
    }

    /** Un fragmento del docente: se abre con lo que cuelga (el nodo, la rama, el curso). */
    private function fragmentPage(StoryFragment $fragment, Course $course, bool $unlocked, bool $render, ?string $lockedTitle): array
    {
        return [
            ...$this->page('fragment', $unlocked ? $fragment->title : ($lockedTitle ?? $fragment->title),
                $unlocked && $render ? Narrative::render($fragment->body, $course, $this->user) : null, $unlocked, self::narrator($course),
                'Seguí avanzando para leer este fragmento.', $fragment->node_id),
            'fragment_id' => $fragment->id,
            'trigger' => $fragment->trigger->label(),
            'image' => $unlocked ? $fragment->imageUrl() : null,
        ];
    }

    private function page(string $kind, string $title, ?string $html, bool $unlocked, string $speaker, ?string $missing = null, ?int $nodeId = null): array
    {
        return [
            'kind' => $kind,
            'title' => $title,
            'html' => $unlocked ? $html : null,
            'unlocked' => $unlocked,
            'speaker' => $speaker,
            'missing' => $unlocked ? null : $missing,
            'node_id' => $nodeId,
            'image' => null,
            'fragment_id' => null,
            'empty' => false,
        ];
    }

    /**
     * El portal (el hilo del misterio): una pieza por curso publicado que la tenga (Diccionario del curso:
     * story.portal_piece), que se lee al terminar ese curso. «Pieza N de M» se ajusta sola con cada curso.
     *
     * @return list<array{course: Course, title: string, html: ?string, unlocked: bool, missing: ?string}>
     */
    public function portal(bool $render = true): array
    {
        return Course::where('is_published', true)->orderBy('position')->orderBy('title')->get()
            ->map(function (Course $course) use ($render) {
                $piece = Story::get('story.portal_piece', $course, $this->user);
                if (! $piece) {
                    return null;
                }
                $done = $this->revealAll || $this->finishedCourses->has($course->id);

                return [
                    'course' => $course,
                    'title' => $done ? $piece['title'] : 'Una pieza por descubrir',
                    'html' => $done && $render ? $piece['html'] : null,
                    'unlocked' => $done,
                    'missing' => $done ? null : 'Terminá «'.Str::before($course->title, ':').'» para que '.app(Glossary::class)->term('mentor.name', $course).' te cuente lo que sabe.',
                ];
            })->filter()->values()->all();
    }

    /** Páginas desbloqueadas en total (el prólogo cuenta): si hay más que las vistas, el menú late. */
    public function unlockedCount(): int
    {
        return 1 + collect($this->portal(render: false))->where('unlocked', true)->count()
            + $this->courses()->sum(fn (Course $course) => collect($this->book($course, render: false))
                ->sum(fn ($chapter) => collect($chapter['pages'])->where('unlocked', true)->count()));
    }

    public function newCount(): int
    {
        return max(0, $this->unlockedCount() - (int) $this->user->chronicles_seen);
    }

    /** Una frase de aliento al azar (Diccionario: story.locked_hints, una por línea). */
    public static function hint(?Course $course, User $user): string
    {
        $lines = collect(preg_split('/\R/', (string) app(Glossary::class)->resolve('story.locked_hints', $course)['lore']))
            ->map(fn ($line) => trim($line))->filter()->values();

        return $lines->isEmpty() ? '' : Narrative::fill(Arr::random($lines->all()), $course, $user);
    }
}
