<?php

namespace App\Services;

use App\Models\Node;
use App\Models\NodeStep;
use App\Models\StepAttempt;
use App\Models\TrialVisit;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Lottery;
use Illuminate\Support\Str;

/**
 * D107: anota lo que hace el alumno para saber dónde se traba: los intentos de las micro-misiones (los fallos
 * los avisa su navegador; acá no se comprueba ni se ejecuta nada) y los nodos que mira. El staff no se anota.
 * La Clase 0 de prueba (D71) no deja registros acá: solo cuántas veces la miró, en trial_visits (D129), para que el
 * administrador vea qué viene probando una cuenta nueva. Los intentos viejos se borran de a poco, sin cron (cada
 * tanto, al anotar uno nuevo); las visitas de prueba, igual.
 */
class ActivityLog
{
    public function __construct(private readonly TreeAccess $access) {}

    /** Meses que se guardan los intentos. */
    public const KEEP_MONTHS = 6;

    /** Largo máximo del código que se guarda con un fallo (el mismo tope que el de la micro-misión superada). */
    public const CODE_LIMIT = 20000;

    public function attempt(User $user, NodeStep $step, bool $passed, ?string $kind = null, ?string $answer = null, ?string $code = null): void
    {
        if ($user->isStaff() || $this->access->isTrial($user, $step->node)) {
            return;
        }
        $answer = $answer === null ? null : Str::limit(trim($answer), 495, '…');
        $kind = $kind === null ? null : Str::limit(preg_replace('/[^a-z_-]/', '', strtolower($kind)), 20, '');
        // El código solo interesa en los fallos: el que acierta queda en la completion.
        $code = $passed || blank($code) ? null : Str::limit($code, self::CODE_LIMIT, '');

        // El mismo fallo seguido (apretar «Ejecutar» sin cambiar nada) cuenta una sola vez.
        if (! $passed) {
            $last = StepAttempt::where('user_id', $user->id)->where('node_step_id', $step->id)->latest('id')->first();
            if ($last && ! $last->passed && $last->kind === $kind && $last->answer === $answer && $last->code === $code) {
                return;
            }
        }

        StepAttempt::create([
            'user_id' => $user->id,
            'node_step_id' => $step->id,
            'node_id' => $step->node_id,
            'course_id' => $step->node->course_id,
            'passed' => $passed,
            'kind' => $kind ?: null,
            'answer' => $answer === '' ? null : $answer,
            'code' => $code,
            'created_at' => now(),
        ]);

        Lottery::odds(1, 200)->winner(fn () => $this->prune())->choose();
    }

    public function visit(User $user, Node $node): void
    {
        if ($user->isStaff()) {
            return;
        }
        if ($this->access->isTrial($user, $node)) {
            $this->trialVisit($user, $node);

            return;
        }
        $now = now();
        DB::table('node_visits')->upsert(
            [['user_id' => $user->id, 'node_id' => $node->id, 'course_id' => $node->course_id, 'visited_on' => $now->toDateString(), 'views' => 1, 'first_at' => $now, 'last_at' => $now]],
            ['user_id', 'node_id', 'visited_on'],
            ['views' => DB::raw('views + 1'), 'last_at' => $now],
        );
    }

    /** D129: la Clase 0 de prueba, una fila por alumno y curso (no va a node_visits: no cuenta en las estadísticas). */
    private function trialVisit(User $user, Node $node): void
    {
        $now = now();
        DB::table('trial_visits')->upsert(
            [['user_id' => $user->id, 'course_id' => $node->course_id, 'views' => 1, 'first_at' => $now, 'last_at' => $now]],
            ['user_id', 'course_id'],
            ['views' => DB::raw('views + 1'), 'last_at' => $now],
        );

        Lottery::odds(1, 200)->winner(fn () => $this->prune())->choose();
    }

    /** Borra los intentos y las visitas de prueba de más de KEEP_MONTHS meses. @return int cuántos borró */
    public function prune(): int
    {
        $old = now()->subMonths(self::KEEP_MONTHS);

        return StepAttempt::where('created_at', '<', $old)->delete() + TrialVisit::where('last_at', '<', $old)->delete();
    }
}
