<?php

namespace App\Livewire\Admin;

use App\Models\SecurityIncident;
use App\Models\Submission;
use App\Services\SingleSession;
use Flux\Flux;
use Livewire\Attributes\Title;
use Livewire\Attributes\Url;
use Livewire\Component;
use Livewire\WithPagination;

/**
 * Seguridad (2026-12-18, docs/SEGURIDAD.md): lo que la caja de los ejecutores bloqueó y el código guardado con órdenes
 * peligrosas, con quién, cuándo, desde qué IP y con qué código. Desde acá se marca revisado o se pausa la cuenta.
 */
#[Title('Seguridad')]
class Security extends Component
{
    use WithPagination;

    #[Url(as: 'ver', except: 'pending')]
    public string $filter = 'pending';

    public function updatedFilter(): void
    {
        $this->resetPage();
    }

    public function review(int $id): void
    {
        SecurityIncident::findOrFail($id)->update(['reviewed_at' => now()]);
        Flux::toast(variant: 'success', text: 'Marcado como revisado.');
    }

    public function reviewAll(): void
    {
        SecurityIncident::whereNull('reviewed_at')->update(['reviewed_at' => now()]);
        Flux::toast(variant: 'success', text: 'Todos marcados como revisados.');
    }

    /** Pausa la cuenta (como desde la ficha): se cortan sus sesiones y no puede volver a entrar hasta reactivarla. */
    public function pause(int $id, SingleSession $sessions): void
    {
        $incident = SecurityIncident::with('user')->findOrFail($id);
        $user = $incident->user;
        if (! $user || $user->isAdmin() || $user->id === auth()->id()) {
            Flux::toast(variant: 'danger', text: 'Esa cuenta no se puede pausar desde acá.');

            return;
        }
        $sessions->block($user);
        Flux::toast(variant: 'success', text: "Cuenta de {$user->username} pausada: se cerraron sus sesiones.");
    }

    public function subjectUrl(SecurityIncident $incident): ?string
    {
        return match (true) {
            $incident->subject instanceof Submission => route('admin.submissions.show', $incident->subject),
            default => null,
        };
    }

    public function render()
    {
        $incidents = SecurityIncident::with(['user', 'subject'])
            ->when($this->filter === 'pending', fn ($q) => $q->whereNull('reviewed_at'))
            ->when($this->filter === 'high', fn ($q) => $q->where('severity', 'alta'))
            ->latest()->paginate(20);

        return view('livewire.admin.security', [
            'incidents' => $incidents,
            'pending' => SecurityIncident::whereNull('reviewed_at')->count(),
        ]);
    }
}
