<?php

namespace App\Livewire\Student;

use App\Models\Node;
use App\Services\TreeAccess;
use App\Support\Markdown;
use Illuminate\Support\Collection;
use Livewire\Attributes\Title;
use Livewire\Attributes\Url;
use Livewire\Component;

/**
 * Referencias (D127): los links y textos para saber más de cada nodo (`nodes.references`, la sección
 * «### Referencias» del .md). Como el grimorio, se van sumando: las de un nodo aparecen cuando el alumno lo termina
 * (`TreeAccess::isCompleted`). Las que faltan solo se cuentan: su texto y su nodo no salen del servidor.
 * El staff las ve todas, para revisarlas.
 */
#[Title('Referencias')]
class References extends Component
{
    #[Url(as: 'curso')]
    public string $tab = '';

    /** El markdown de las referencias, con los links que abren en otra pestaña. */
    public static function html(?string $text): string
    {
        return str_replace('<a href="', '<a target="_blank" rel="noopener noreferrer" href="', Markdown::render($text));
    }

    public function render(TreeAccess $access)
    {
        $user = auth()->user();
        $staff = $user->isStaff();

        /** @var Collection<int, Node> $nodes */
        $nodes = Node::with('course', 'branch')
            ->whereNotNull('references')->where('references', '!=', '')
            ->where('is_published', true)
            ->whereHas('course', fn ($q) => $q->where('is_published', true))
            ->get()
            ->sortBy('code', SORT_NATURAL);

        $open = $nodes->filter(fn (Node $node) => $staff || $access->isCompleted($user, $node));

        $books = $open->groupBy('course_id')
            ->map(fn ($courseNodes) => [
                'course' => $courseNodes->first()->course,
                'branches' => $courseNodes->groupBy(fn (Node $node) => $node->branch_id ?? 0)
                    ->map(fn ($branchNodes) => ['branch' => $branchNodes->first()->branch, 'nodes' => $branchNodes->values()])
                    ->values(),
                'count' => $courseNodes->count(),
            ])
            ->sortBy(fn ($book) => $book['course']->title)
            ->values();

        $current = $books->first(fn ($book) => $book['course']->slug === $this->tab) ?? $books->first();

        return view('livewire.student.references', [
            'books' => $books,
            'current' => $current,
            // Cuántas tiene cada curso en total: las que faltan se cuentan, sin mostrar de qué nodo son.
            'totals' => $nodes->countBy('course_id'),
        ]);
    }
}
