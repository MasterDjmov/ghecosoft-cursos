<?php

namespace App\Support;

use App\Enums\NodeType;
use App\Models\Course;
use App\Models\CourseInterest;
use App\Models\CourseSubscription;
use App\Models\EnrollmentRequest;
use App\Models\NodeStep;
use App\Models\NodeStepCompletion;
use App\Models\SavedPractice;
use App\Models\TrialVisit;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * D129: qué viene haciendo una cuenta, para ofrecerle o recomendarle algo (Admin → Alumnos → Nuevos y su ficha):
 * cuándo anduvo por última vez, qué Clase 0 está probando (las veces que la miró y las micro-misiones de prueba que
 * superó), de qué cursos pidió aviso, qué abonos pidió y cuántas prácticas guardó. Solo lee: no anota nada.
 */
class Newcomers
{
    /**
     * @param  list<int>  $userIds
     * @return array<int, array{seen: ?CarbonImmutable, trying: list<array{course: Course, views: int, last: ?CarbonImmutable, passed: int, total: int}>, interests: list<string>, requests: list<array{course: string, status: string}>, saved: int}>
     */
    public static function summaries(array $userIds): array
    {
        if ($userIds === []) {
            return [];
        }

        $seen = DB::table('sessions')->whereIn('user_id', $userIds)->groupBy('user_id')
            ->selectRaw('user_id, MAX(last_activity) as last')->pluck('last', 'user_id');

        // La prueba: los cursos de la Clase 0 que miró (trial_visits) o donde superó micro-misiones de la Clase 0, sin
        // abono de ese curso (con abono ya no es prueba: es su curso).
        $subscribed = CourseSubscription::whereIn('user_id', $userIds)->get(['user_id', 'course_id'])
            ->groupBy('user_id')->map(fn ($rows) => $rows->pluck('course_id')->flip());
        $visits = TrialVisit::whereIn('user_id', $userIds)->get()->groupBy('user_id');
        $rootSteps = NodeStep::query()->join('nodes', 'nodes.id', '=', 'node_steps.node_id')
            ->where('nodes.type', NodeType::Root->value)->get(['node_steps.id', 'nodes.course_id']);
        $stepCourse = $rootSteps->pluck('course_id', 'id');
        $totals = $rootSteps->countBy('course_id');
        $passed = NodeStepCompletion::whereIn('user_id', $userIds)->whereIn('node_step_id', $stepCourse->keys())
            ->get(['user_id', 'node_step_id'])->groupBy('user_id')
            ->map(fn ($rows) => $rows->countBy(fn ($row) => $stepCourse[$row->node_step_id]));

        $courseIds = $visits->flatten()->pluck('course_id')->merge($passed->flatMap(fn ($counts) => $counts->keys()))->unique();
        $courses = Course::whereIn('id', $courseIds)->get(['id', 'title', 'slug'])->keyBy('id');

        $interests = CourseInterest::whereIn('user_id', $userIds)->with('course:id,title')->get()->groupBy('user_id');
        $requests = EnrollmentRequest::whereIn('user_id', $userIds)->with('course:id,title')->latest('id')->get()->groupBy('user_id');
        $saved = SavedPractice::whereIn('user_id', $userIds)->groupBy('user_id')->selectRaw('user_id, count(*) as total')->pluck('total', 'user_id');

        $result = [];
        foreach ($userIds as $id) {
            $own = $subscribed[$id] ?? collect();
            $byCourse = ($visits[$id] ?? collect())->keyBy('course_id');
            $trying = collect($byCourse->keys())->merge(($passed[$id] ?? collect())->keys())->unique()
                ->reject(fn ($courseId) => $own->has($courseId) || ! $courses->has($courseId))
                ->map(fn ($courseId) => [
                    'course' => $courses[$courseId],
                    'views' => (int) ($byCourse[$courseId]->views ?? 0),
                    'last' => isset($byCourse[$courseId]) ? CarbonImmutable::parse($byCourse[$courseId]->last_at) : null,
                    'passed' => (int) (($passed[$id] ?? collect())[$courseId] ?? 0),
                    'total' => (int) ($totals[$courseId] ?? 0),
                ])
                ->sortByDesc(fn ($row) => $row['last']?->timestamp ?? 0)->values()->all();

            $result[$id] = [
                'seen' => isset($seen[$id]) ? CarbonImmutable::createFromTimestamp((int) $seen[$id], config('app.timezone')) : null,
                'trying' => $trying,
                'interests' => ($interests[$id] ?? collect())->map(fn ($interest) => $interest->course?->title)->filter()->values()->all(),
                // El último pedido de cada curso.
                'requests' => ($requests[$id] ?? collect())->unique('course_id')
                    ->map(fn ($request) => ['course' => $request->course?->title ?? '—', 'status' => $request->status->label()])->values()->all(),
                'saved' => (int) ($saved[$id] ?? 0),
            ];
        }

        return $result;
    }
}
