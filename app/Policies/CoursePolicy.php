<?php

namespace App\Policies;

use App\Enums\Language;
use App\Models\Course;
use App\Models\User;
use App\Services\TreeAccess;

class CoursePolicy
{
    public function __construct(private readonly TreeAccess $access) {}

    /** La ficha del curso (descripción, inscripción) es visible si está publicado. */
    public function view(User $user, Course $course): bool
    {
        return $course->is_published;
    }

    /**
     * El árbol se ve con el raíz abierto (y para siempre, aunque venza el abono) o mientras
     * se prueba la Clase 0 (D71): los demás nodos se ven cerrados, con su nombre y precio.
     */
    public function viewTree(User $user, Course $course): bool
    {
        return $user->isStaff() || $this->access->isRootOpen($user, $course) || $this->access->canTryCourse($user, $course);
    }

    /**
     * El protagonista del curso (D89): quien ve el árbol o tiene el abono vigente, aunque todavía no haya
     * abierto la Clase 0 (recién aprobado).
     */
    public function play(User $user, Course $course): bool
    {
        return $this->viewTree($user, $course) || ($course->is_published && $this->access->hasActiveSubscription($user, $course));
    }

    /**
     * Herramientas → Gólem 8086 (D110): el tablero suelto, para practicar fuera de las micro-misiones. Con el abono
     * vigente de un curso de Ensamblador (como entregar o consultar); el staff, siempre.
     */
    public function useAsmTool(User $user, Course $course): bool
    {
        return $course->language === Language::Asm
            && ($user->isStaff() || ($course->is_published && $this->access->hasActiveSubscription($user, $course)));
    }

    /**
     * Herramientas → La Forja (D139): el tablero de Nova suelto (x86 de 32/64 bits). Con el abono vigente de un curso
     * de Ensamblador x86; el staff, siempre.
     */
    public function useX86Tool(User $user, Course $course): bool
    {
        return $course->language === Language::X86
            && ($user->isStaff() || ($course->is_published && $this->access->hasActiveSubscription($user, $course)));
    }

    /**
     * Herramientas → La Encuadernadora (D143): la terminal de Git suelta. Con el abono que habilita un curso de Git (si
     * viene incluido, el de cualquier curso); el staff, siempre.
     */
    public function useGitTool(User $user, Course $course): bool
    {
        return $course->language === Language::Git
            && ($user->isStaff() || ($course->is_published && $this->access->hasActiveSubscription($user, $course)));
    }

    /**
     * Herramientas → La caja de la Feria (D115): JavaScript suelto, para practicar fuera de las micro-misiones. Con el
     * abono vigente de un curso de JavaScript; el staff, siempre.
     */
    public function useJsTool(User $user, Course $course): bool
    {
        return in_array($course->language, [Language::JavaScript, Language::TypeScript], true)
            && ($user->isStaff() || ($course->is_published && $this->access->hasActiveSubscription($user, $course)));
    }

    /**
     * Herramientas → La Central (D142): Node y Express sueltos, para practicar fuera de las micro-misiones. Con el
     * abono vigente de un curso de Node; el staff, siempre.
     */
    public function useNodeTool(User $user, Course $course): bool
    {
        return $course->language === Language::Node
            && ($user->isStaff() || ($course->is_published && $this->access->hasActiveSubscription($user, $course)));
    }

    /**
     * Herramientas → El Taller de Vex (D132): React suelto, para practicar fuera de las micro-misiones. Con el abono
     * vigente de un curso de React; el staff, siempre.
     */
    public function useReactTool(User $user, Course $course): bool
    {
        return $course->language === Language::React
            && ($user->isStaff() || ($course->is_published && $this->access->hasActiveSubscription($user, $course)));
    }

    /**
     * Herramientas → Practicar (D120): un editor suelto del lenguaje del curso (qué curso habilita qué lenguaje, en
     * PracticeTools). Con el abono vigente; el staff, siempre.
     */
    public function usePracticeTool(User $user, Course $course): bool
    {
        return $user->isStaff() || ($course->is_published && $this->access->hasActiveSubscription($user, $course));
    }

    /**
     * Reiniciar el propio progreso en el curso (D117): el staff siempre (prueba los cursos sin abono); el alumno, con el
     * abono vigente, porque con el vencido no podría volver a abrir lo que borra.
     */
    public function restart(User $user, Course $course): bool
    {
        return $user->isStaff() || $this->access->hasActiveSubscription($user, $course);
    }

    /** El ranking del curso, solo para los que entraron (la Clase 0 de prueba no cuenta, D71). */
    public function viewRanking(User $user, Course $course): bool
    {
        return $user->isStaff() || $this->access->isRootOpen($user, $course);
    }
}
