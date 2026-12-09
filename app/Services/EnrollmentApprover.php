<?php

namespace App\Services;

use App\Enums\CoinReason;
use App\Enums\RequestKind;
use App\Enums\RequestStatus;
use App\Models\CourseSubscription;
use App\Models\Currency;
use App\Models\EnrollmentRequest;
use App\Models\User;
use App\Notifications\PlatformNotification;
use Carbon\CarbonInterface;
use DomainException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class EnrollmentApprover
{
    /**
     * Duraciones que se pueden dar al aprobar, en vez del abono del curso: unos días (alguien que rinde
     * y solo necesita un empujón) o varios meses pagados juntos. Clave: número + d (días) o m (meses).
     */
    public const DURATIONS = [
        '5d' => '5 días',
        '7d' => '1 semana',
        '15d' => '15 días',
        '2m' => '2 meses',
        '3m' => '3 meses',
        '6m' => '6 meses',
        '12m' => '1 año',
    ];

    public function __construct(private readonly Ledger $ledger) {}

    /**
     * Inscripción nueva: acredita las monedas del curso (precio del raíz) y abre el abono.
     * Renovación: solo extiende el abono; arranca cuando vence el actual (o hoy).
     * Con $duration (una clave de DURATIONS), el abono dura eso en vez de los días del curso.
     */
    public function approve(EnrollmentRequest $request, User $admin, ?string $note = null, ?string $duration = null): CourseSubscription
    {
        if ($duration !== null && ! array_key_exists($duration, self::DURATIONS)) {
            throw new DomainException('Esa duración no está entre las que se ofrecen.');
        }

        $subscription = DB::transaction(function () use ($request, $admin, $note, $duration) {
            $request = EnrollmentRequest::whereKey($request->id)->lockForUpdate()->firstOrFail();

            if ($request->status !== RequestStatus::Pending) {
                throw new DomainException('La solicitud ya fue revisada.');
            }

            $course = $request->course;
            $student = $request->user;

            $request->forceFill([
                'status' => RequestStatus::Approved,
                'admin_note' => $note,
                'reviewed_at' => now(),
                'reviewed_by' => $admin->id,
            ])->save();

            if ($request->kind === RequestKind::New && $course->root_price > 0) {
                $this->ledger->credit(
                    $student,
                    Currency::forCourse($course),
                    $course->root_price,
                    CoinReason::EnrollmentGrant,
                    $request,
                    $course,
                    by: $admin,
                );
            }

            // Si ya tiene abono (vigente o programado), el nuevo arranca cuando termina el último.
            $latestEnd = CourseSubscription::where('user_id', $student->id)
                ->where('course_id', $course->id)
                ->max('ends_at');
            $startsAt = $latestEnd && now()->lt($latestEnd) ? Carbon::parse($latestEnd) : now();

            // Una renovación sin comisión elegida sigue en la que ya tenía.
            $cohortId = $request->cohort_id ?? CourseSubscription::where('user_id', $student->id)
                ->where('course_id', $course->id)
                ->latest('ends_at')
                ->value('cohort_id');

            return CourseSubscription::create([
                'user_id' => $student->id,
                'course_id' => $course->id,
                'cohort_id' => $cohortId,
                'starts_at' => $startsAt,
                'ends_at' => self::endsAt($startsAt, $duration, $course->subscription_days),
                'enrollment_request_id' => $request->id,
                'granted_by' => $admin->id,
            ]);
        });

        $request->refresh();
        $course = $request->course;
        $request->user->notify(new PlatformNotification(
            'request.approved',
            '¡Aprobada! '.$course->title,
            $request->kind === RequestKind::New
                ? "Recibiste {$course->root_price} ".term('coin.course', $course, $course->root_price).'. Ya podés abrir el curso.'
                : 'Tu abono ahora vence el '.$subscription->ends_at->format('d/m/Y').'.',
            route('student.course', $course),
            'check-circle',
        ));

        return $subscription;
    }

    /** Cuándo vence un abono que arranca en $start: con la duración elegida o con los días del curso. */
    public static function endsAt(CarbonInterface $start, ?string $duration, int $courseDays): CarbonInterface
    {
        if ($duration === null) {
            return $start->copy()->addDays($courseDays);
        }

        $amount = (int) $duration;

        return str_ends_with($duration, 'm') ? $start->copy()->addMonthsNoOverflow($amount) : $start->copy()->addDays($amount);
    }

    public function reject(EnrollmentRequest $request, User $admin, ?string $note = null): void
    {
        DB::transaction(function () use ($request, $admin, $note) {
            $request = EnrollmentRequest::whereKey($request->id)->lockForUpdate()->firstOrFail();

            if ($request->status !== RequestStatus::Pending) {
                throw new DomainException('La solicitud ya fue revisada.');
            }

            $request->forceFill([
                'status' => RequestStatus::Rejected,
                'admin_note' => $note,
                'reviewed_at' => now(),
                'reviewed_by' => $admin->id,
            ])->save();
        });

        $request->refresh();
        $request->user->notify(new PlatformNotification(
            'request.rejected',
            'Solicitud rechazada: '.$request->course->title,
            $note ?: 'Escribile al profe para ver qué pasó.',
            route('student.course', $request->course),
            'x-circle',
        ));
    }
}
