<?php

namespace App\Livewire\Admin\Students;

use App\Enums\Role;
use App\Models\Cohort;
use App\Models\Course;
use App\Models\CourseSubscription;
use App\Models\SavedPractice;
use App\Models\StudentContact;
use App\Models\User;
use App\Services\DelayedStudents;
use App\Services\EnrollmentApprover;
use App\Services\StudentAccounts;
use App\Services\TeacherScope;
use App\Support\CourseActivity;
use App\Support\Maintenance;
use App\Support\Newcomers;
use Carbon\CarbonImmutable;
use Flux\Flux;
use Livewire\Attributes\Locked;
use Livewire\Attributes\Title;
use Livewire\Attributes\Url;
use Livewire\Component;
use Livewire\WithPagination;

/**
 * Alumnos (y, para el administrador, los docentes). Tocar un alumno despliega sus cursos con la
 * comisión de cada uno, para cambiarla ahí mismo. El docente (D72) ve a los alumnos de sus comisiones
 * y busca a los demás (solo nombre y usuario) para sumarlos a una comisión suya. El administrador tiene
 * además «Nuevos»: los que se registraron en los últimos días, para ofrecerles algo o darles una mano.
 */
#[Title('Alumnos')]
class Index extends Component
{
    use WithPagination;

    /** Cuántos días cuenta un alumno como nuevo. */
    public const NEW_DAYS = 7;

    #[Url(as: 'buscar', except: '')]
    public string $search = '';

    /** Administrador: '' alumnos | 'nuevos' (registrados en la última semana) | 'docentes'. Docente: '' sus alumnos | 'sumar' (buscar a los demás). */
    #[Url(as: 'ver', except: '')]
    public string $tab = '';

    #[Locked]
    public ?int $expanded = null;

    /** Administrador: matricular al alumno desplegado en otro curso (o renovarle uno), con su comisión. */
    public string $enrollCourseId = '';

    public string $enrollCohortId = '';

    /** '' = el abono del curso; si no, una clave de EnrollmentApprover::DURATIONS. */
    public string $enrollDuration = '';

    /** El mensaje al alumno desplegado (se propone uno y se puede cambiar). */
    public string $contactBody = '';

    public function updatedEnrollCourseId(): void
    {
        $this->enrollCohortId = '';
    }

    public function updatedSearch(): void
    {
        $this->resetPage();
    }

    public function updatedTab(): void
    {
        $this->reset('expanded');
        $this->resetPage();
    }

    public function toggle(int $id): void
    {
        $this->expanded = $this->expanded === $id ? null : $id;
        $this->reset('enrollCourseId', 'enrollCohortId');
    }

    /**
     * Solo el administrador: lo matricula en un curso como el alta (StudentAccounts::enroll, que pasa por el
     * aprobador). Si ya tuvo abono de ese curso es una renovación: extiende el abono sin volver a dar monedas.
     */
    public function enroll(StudentAccounts $accounts): void
    {
        abort_unless(auth()->user()->isAdmin(), 403);
        $student = User::where('role', Role::Student)->findOrFail($this->expanded);
        $course = Course::find((int) $this->enrollCourseId);
        if (! $course) {
            Flux::toast(variant: 'danger', text: 'Elegí un curso.');

            return;
        }

        $renewal = $student->subscriptions()->where('course_id', $course->id)->exists();
        $duration = $this->enrollDuration === '' ? null : $this->enrollDuration;
        if ($duration !== null && ! array_key_exists($duration, EnrollmentApprover::DURATIONS)) {
            Flux::toast(variant: 'danger', text: 'Elegí una duración de la lista.');

            return;
        }
        $subscription = $accounts->enroll($student, $course, auth()->user(), $this->enrollCohortId === '' ? null : (int) $this->enrollCohortId, $duration);
        $this->reset('enrollCourseId', 'enrollCohortId', 'enrollDuration');

        Flux::toast(variant: 'success', text: $renewal
            ? 'Abono de «'.$course->title.'» renovado hasta el '.$subscription->ends_at->format('d/m/Y').'.'
            : $student->fullName().' quedó inscripto en «'.$course->title.'», con sus monedas y el abono.');
    }

    /** Abre el mensaje al alumno desplegado, con un texto propuesto. */
    public function openContact(): void
    {
        $student = User::where('role', Role::Student)->findOrFail($this->expanded);
        $this->authorize('contact', $student);
        $this->contactBody = StudentAccounts::contactBody($student, auth()->user());
        $this->resetErrorBag();
        Flux::modal('contact')->show();
    }

    /** Le llega a la campanita y por mail (si contesta el mail, le llega a quien escribió). */
    public function sendContact(StudentAccounts $accounts): void
    {
        $this->validate(['contactBody' => ['required', 'string', 'min:10', 'max:2000']], [], ['contactBody' => 'mensaje']);
        $student = User::where('role', Role::Student)->findOrFail($this->expanded);
        $this->authorize('contact', $student);

        $accounts->contact(auth()->user(), $student, trim($this->contactBody));
        $this->reset('contactBody');
        Flux::modal('contact')->close();
        Flux::toast(variant: 'success', text: 'Mensaje enviado a '.$student->fullName().($student->email ? ' (campanita y mail).' : ' (solo a la campanita: no tiene email).'));
    }

    /** Para eliminar la cuenta desplegada (D87) hay que escribir su usuario. */
    public string $deleteConfirm = '';

    /** Abre la confirmación para eliminar la cuenta desplegada (por ejemplo, una cuenta repetida). Solo el administrador. */
    public function openDelete(): void
    {
        abort_unless(auth()->user()->isAdmin(), 403);
        User::where('role', Role::Student)->findOrFail($this->expanded);
        $this->reset('deleteConfirm');
        $this->resetErrorBag();
        Flux::modal('delete-account')->show();
    }

    /** Eliminar la cuenta desplegada con todo lo suyo (D87), igual que desde la ficha. Solo el administrador. */
    public function deleteAccount(StudentAccounts $accounts): void
    {
        abort_unless(auth()->user()->isAdmin(), 403);
        $student = User::where('role', Role::Student)->findOrFail($this->expanded);
        $this->resetErrorBag();
        if (trim($this->deleteConfirm) !== $student->username) {
            $this->addError('deleteConfirm', 'Escribí exactamente «'.$student->username.'» para confirmar.');

            return;
        }

        $name = $student->fullName();
        $accounts->delete($student);
        $this->reset('deleteConfirm', 'expanded');
        Flux::modal('delete-account')->close();
        Flux::toast(variant: 'success', text: 'Se eliminó la cuenta de '.$name.'.');
    }

    /** Comisión del alumno en un curso ('' = sin comisión). */
    public function assignCohort(StudentAccounts $accounts, int $userId, int $courseId, string $cohortId): void
    {
        $student = User::where('role', Role::Student)->findOrFail($userId);
        $course = Course::whereIn('id', $student->subscriptions()->select('course_id'))->findOrFail($courseId);
        $target = $cohortId === '' ? null : (int) $cohortId;
        $this->authorize('assignCohort', [$student, $course, $target]);

        try {
            $accounts->changeCohort($student, $course, $target);
        } catch (\InvalidArgumentException) {
            Flux::toast(variant: 'danger', text: 'Esa comisión no es de este curso.');

            return;
        }

        Flux::toast(variant: 'success', text: $target ? 'Comisión actualizada.' : 'Quedó sin comisión en este curso.');
    }

    /** Solo el administrador: la cuenta de un docente vuelve a ser de alumno (sus comisiones quedan sin docente). */
    /** Dejarlo entrar aunque haya mantenimiento (D86), para probar como alumno. Solo el administrador. */
    public function toggleMaintenanceAccess(int $userId): void
    {
        abort_unless(auth()->user()->isAdmin(), 403);
        $student = User::where('role', Role::Student)->findOrFail($userId);
        $allowed = Maintenance::toggleAllowed($student);
        Flux::toast(variant: 'success', text: $allowed
            ? $student->fullName().' puede entrar aunque haya mantenimiento.'
            : $student->fullName().' ya no entra durante el mantenimiento.');
    }

    public function demote(int $userId): void
    {
        abort_unless(auth()->user()->isAdmin(), 403);
        $teacher = User::where('role', Role::Teacher)->findOrFail($userId);
        Cohort::where('teacher_id', $teacher->id)->update(['teacher_id' => null]);
        $teacher->forceFill(['role' => Role::Student])->save();
        Flux::toast(variant: 'success', text: $teacher->fullName().' volvió a ser alumno.');
    }

    public function render(TeacherScope $scope)
    {
        $viewer = auth()->user();
        $teachers = $viewer->isAdmin() && $this->tab === 'docentes';
        $finding = $viewer->isTeacher() && $this->tab === 'sumar';
        $recent = $viewer->isAdmin() && $this->tab === 'nuevos';
        $since = now()->subDays(self::NEW_DAYS);
        $term = trim($this->search);

        $query = User::where('role', $teachers ? Role::Teacher : Role::Student)
            ->when($viewer->isTeacher() && ! $finding, fn ($q) => $scope->students($q, $viewer))
            // Buscando a los demás, el docente solo ve nombre y usuario y tiene que escribir algo.
            ->when($finding && mb_strlen($term) < 2, fn ($q) => $q->whereRaw('1 = 0'))
            ->when($term !== '', function ($q) use ($term, $finding) {
                $like = '%'.$term.'%';
                $q->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('last_name', 'like', $like)->orWhere('username', 'like', $like)
                    ->when(! $finding, fn ($w) => $w->orWhere('email', 'like', $like)->orWhere('phone', 'like', $like)->orWhere('dni', 'like', $like)));
            })
            ->when($teachers, fn ($q) => $q->withCount('taughtCohorts'))
            ->when($recent, fn ($q) => $q->where('created_at', '>=', $since)->latest()->latest('id'), fn ($q) => $q->orderBy('last_name')->orderBy('name'));
        $people = $query->paginate(30);

        return view('livewire.admin.students.index', [
            'people' => $people,
            'teachers' => $teachers,
            'finding' => $finding,
            'recent' => $recent,
            // D129: qué viene probando cada uno, para ofrecerle algo.
            'newcomers' => $recent ? Newcomers::summaries($people->pluck('id')->all()) : [],
            'newCount' => $viewer->isAdmin() ? User::where('role', Role::Student)->where('created_at', '>=', $since)->count() : 0,
            'active' => CourseSubscription::active()->whereIn('user_id', $people->pluck('id'))->pluck('user_id')->flip(),
            // Cursos cuyo último abono ya venció (para marcarlo en rojo sin desplegar al alumno).
            'expired' => CourseSubscription::whereIn('user_id', $people->pluck('id'))
                ->groupBy('user_id', 'course_id')->havingRaw('MAX(ends_at) < ?', [now()])
                ->get(['user_id', 'course_id'])->countBy('user_id'),
            'detail' => $this->expanded && ! $teachers ? $this->detail($this->expanded, $viewer, $scope) : null,
            'enrollCourses' => $viewer->isAdmin() && $this->expanded && ! $teachers ? Course::orderBy('title')->get(['id', 'title', 'is_published']) : collect(),
            'enrollCohorts' => $this->enrollCourseId !== '' ? Cohort::where('course_id', (int) $this->enrollCourseId)->orderBy('name')->get() : collect(),
            'maintenanceAllowed' => array_flip(Maintenance::allowedIds()),
            'maintenanceOn' => Maintenance::platform() || Maintenance::courseIds() !== [],
            'delayedCount' => app(DelayedStudents::class)->for($viewer)->count(),
            // Los mensajes que ya le mandaron al desplegado (el último arriba).
            // D128: cuántas prácticas guardó el desplegado (se leen en su ficha).
            'savedCount' => $this->expanded && ! $teachers ? SavedPractice::where('user_id', $this->expanded)->count() : 0,
            'contacts' => $this->expanded && ! $teachers ? StudentContact::where('user_id', $this->expanded)->with('sender:id,name,last_name')->latest('id')->limit(3)->get() : collect(),
        ]);
    }

    /**
     * Los cursos del alumno desplegado: su comisión en cada uno y a cuáles la puede cambiar quien mira.
     *
     * @return list<array<string, mixed>>
     */
    private function detail(int $userId, User $viewer, TeacherScope $scope): array
    {
        $student = User::where('role', Role::Student)->find($userId);
        if (! $student) {
            return [];
        }
        $mine = $viewer->isTeacher() ? $scope->cohortIds($viewer) : null;
        $subscriptions = $student->subscriptions()->with(['course.cohorts.teacher:id,name,last_name', 'cohort.teacher:id,name,last_name'])
            ->orderByDesc('ends_at')->get();
        // XP del curso y los últimos días (activo o no), contando desde su primer abono en cada curso.
        $activity = CourseActivity::for($student, $subscriptions->groupBy('course_id')
            ->map(fn ($subs) => CarbonImmutable::parse($subs->min('starts_at')))->all());

        return $subscriptions->unique('course_id')
            ->map(function ($subscription) use ($student, $viewer, $mine, $activity, $scope) {
                $course = $subscription->course;
                $options = $course->cohorts->filter(fn (Cohort $cohort) => $mine === null || in_array($cohort->id, $mine, true))->values();

                return [
                    'course' => $course,
                    'cohort' => $subscription->cohort,
                    'active' => $subscription->ends_at->isFuture(),
                    'endsAt' => $subscription->ends_at,
                    // Buscando alumnos de otros («sumar»), el docente no ve cómo le va en los cursos que no le da.
                    'activity' => $viewer->isAdmin() || $scope->teaches($viewer, $student, $course) ? $activity[$course->id] : null,
                    'options' => $options,
                    'canChange' => $viewer->isAdmin() || ($options->isNotEmpty() && $viewer->can('assignCohort', [$student, $course, null])),
                    // Sin comisiones propias en ese curso (y sin estar en la de otro docente): el link para crear una.
                    'needsCohort' => $options->isEmpty() && $viewer->can('assignCohort', [$student, $course, null]),
                ];
            })->values()->all();
    }
}
