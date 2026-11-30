<?php

namespace App\Policies;

use App\Models\SavedPractice;
use App\Models\User;

/**
 * D124: cada uno abre, cambia y borra solo sus prácticas guardadas (también el administrador: Gate::before lo exceptúa).
 * D128: el administrador y el docente de sus comisiones las leen desde la ficha del alumno (`review`), sin cambiarlas.
 */
class SavedPracticePolicy
{
    public function view(User $user, SavedPractice $practice): bool
    {
        return $practice->user_id === $user->id;
    }

    /** D128: leerla (y bajarla) desde la ficha del alumno: el administrador, o el docente que lo tiene en una comisión. */
    public function review(User $user, SavedPractice $practice): bool
    {
        $owner = $practice->user;

        return $owner !== null && $owner->isStudent() && ($user->isAdmin() || $user->can('viewStudent', $owner));
    }

    public function update(User $user, SavedPractice $practice): bool
    {
        return $practice->user_id === $user->id;
    }

    public function delete(User $user, SavedPractice $practice): bool
    {
        return $practice->user_id === $user->id;
    }
}
