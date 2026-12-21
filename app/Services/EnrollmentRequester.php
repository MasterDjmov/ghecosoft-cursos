<?php

namespace App\Services;

use App\Enums\RequestKind;
use App\Enums\RequestStatus;
use App\Enums\RequestType;
use App\Models\Course;
use App\Models\CourseSubscription;
use App\Models\EnrollmentRequest;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\PlatformNotification;
use App\Support\UnlockMessages;
use DomainException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

/**
 * El alumno pide entrar a un curso (o renovar el abono), siempre con el
 * comprobante del pago (D145). El docente la aprueba después con EnrollmentApprover.
 */
class EnrollmentRequester
{
    public function pending(User $user, Course $course): ?EnrollmentRequest
    {
        return EnrollmentRequest::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->where('status', RequestStatus::Pending)
            ->latest()
            ->first();
    }

    /** Si ya tuvo un abono en el curso, lo que pide es una renovación (no da monedas). */
    public function kindFor(User $user, Course $course): RequestKind
    {
        return CourseSubscription::where('user_id', $user->id)->where('course_id', $course->id)->exists()
            ? RequestKind::Renewal
            : RequestKind::New;
    }

    public function request(User $user, Course $course, UploadedFile $receipt, ?string $message = null, ?int $cohortId = null): EnrollmentRequest
    {
        if (! $course->is_published) {
            throw new DomainException('El curso no está disponible.');
        }
        if ($course->included_with_any) {
            throw new DomainException('Este curso viene incluido con el abono de cualquier otro: no hace falta pedirlo ni pagarlo aparte.');
        }
        // D126: un curso que pide otro antes no se paga hasta cumplirlo (renovar sí: ya lo venía cursando).
        if ($this->kindFor($user, $course) === RequestKind::New
            && ($missing = app(TreeAccess::class)->missingPrerequisites($user, $course)) !== []) {
            throw new DomainException(UnlockMessages::prerequisites($missing));
        }
        // Las que quedaron de cuando se podía avisar por WhatsApp, sin comprobante, se completan con él.
        $pending = $this->pending($user, $course);
        if ($pending?->receipt_path) {
            throw new DomainException('Ya tenés una solicitud pendiente para este curso.');
        }

        $data = [
            'user_id' => $user->id,
            'course_id' => $course->id,
            'cohort_id' => $course->cohorts()->whereKey($cohortId)->where('is_open_for_enrollment', true)->value('id'),
            'kind' => $this->kindFor($user, $course),
            'type' => RequestType::Receipt,
            'message' => $message ? Str::limit(trim($message), 1000, '') : null,
            'receipt_path' => $receipt->storeAs('receipts', Str::uuid().'.'.Str::lower($receipt->getClientOriginalExtension()), 'local'),
            'receipt_original_name' => Str::limit($receipt->getClientOriginalName(), 250, ''),
        ];

        $request = $pending ? tap($pending)->update($data) : EnrollmentRequest::create($data);

        PlatformNotification::toAdmins(new PlatformNotification(
            'request.new',
            ($request->kind === RequestKind::Renewal ? 'Renovación: ' : 'Nueva inscripción: ').$course->title,
            $user->fullName().' mandó el comprobante.',
            route('admin.requests'),
            'inbox-arrow-down',
        ));

        return $request;
    }

    /** Link de WhatsApp al profe con el mensaje armado, o null si no cargó su número. */
    public function whatsappUrl(User $user, Course $course, RequestKind $kind): ?string
    {
        $number = preg_replace('/\D+/', '', (string) Setting::get('whatsapp_number'));
        if ($number === '') {
            return null;
        }

        $message = strtr((string) Setting::get('whatsapp_message', 'Hola profe, soy {nombre}. Quiero inscribirme en {curso}.'), [
            '{nombre}' => $user->fullName(),
            '{usuario}' => $user->username,
            '{curso}' => $course->title,
        ]);
        if ($kind === RequestKind::Renewal) {
            $message .= ' (renovación del abono)';
        }

        return 'https://wa.me/'.$number.'?text='.rawurlencode($message);
    }
}
