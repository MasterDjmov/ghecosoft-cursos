<?php

namespace App\Support;

use App\Models\Course;
use App\Models\Node;
use App\Models\NodeUnlock;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Herramientas → Códigos HTTP y errores: los «Errores habituales» (`nodes.common_errors`) de los nodos que el alumno ya
 * abrió, todos juntos para buscarlos. Un nodo que no abrió no aparece (tampoco la Clase 0 de prueba); el staff ve todos.
 */
class CommonErrors
{
    /** Los nodos que este usuario puede repasar, con errores escritos. */
    private static function nodes(User $user): Builder
    {
        $query = Node::query()->whereNotNull('common_errors')->where('common_errors', '!=', '');

        return $user->isStaff()
            ? $query
            : $query->whereIn('id', NodeUnlock::where('user_id', $user->id)->select('node_id'));
    }

    /** @return Collection<int, Course> */
    public static function courses(User $user): Collection
    {
        return Course::whereIn('id', self::nodes($user)->select('course_id'))->orderBy('position')->get();
    }

    /**
     * @return list<array{code: string, title: string, url: string, html: string, text: string}>
     */
    public static function of(User $user, Course $course): array
    {
        return self::nodes($user)->where('course_id', $course->id)->orderBy('code')->get()
            ->map(function (Node $node) use ($course, $user) {
                $html = Narrative::render($node->common_errors, $course, $user);

                return [
                    'code' => (string) $node->code,
                    'title' => $node->title,
                    'url' => route('student.node', [$course, $node]),
                    'html' => $html,
                    // Para buscar, sin las marcas: minúsculas y sin acentos (lo mismo hace la vista con lo que se escribe).
                    'text' => self::searchable("{$node->code} {$node->title} ".strip_tags($html)),
                ];
            })->all();
    }

    public static function searchable(string $text): string
    {
        return mb_strtolower(Str::ascii(html_entity_decode($text, ENT_QUOTES | ENT_HTML5)));
    }
}
