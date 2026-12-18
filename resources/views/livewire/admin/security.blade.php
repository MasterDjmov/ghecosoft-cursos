<div class="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-8">
    <x-admin.page-header title="Seguridad"
        subtitle="Lo que la caja de los ejecutores bloqueó y el código guardado con órdenes que buscan salir de la caja. «Alta» es código ajeno que intentó usar la sesión del staff, o código que solo sirve para atacar." />

    <div class="flex flex-wrap items-end gap-3">
        <flux:select wire:model.live="filter" label="Mostrar" class="max-w-xs">
            <flux:select.option value="pending">Sin revisar ({{ $pending }})</flux:select.option>
            <flux:select.option value="high">Solo los de gravedad alta</flux:select.option>
            <flux:select.option value="all">Todos</flux:select.option>
        </flux:select>
        @if ($pending)
            <flux:button size="sm" variant="ghost" icon="check" wire:click="reviewAll" wire:confirm="¿Marcar todos como revisados?">Marcar todos como revisados</flux:button>
        @endif
    </div>

    <div class="flex flex-col gap-3">
        @forelse ($incidents as $incident)
            <article class="panel flex flex-col gap-3 p-4" wire:key="incident-{{ $incident->id }}" data-test="incident">
                <div class="flex flex-wrap items-center gap-2">
                    <flux:badge size="sm" :color="$incident->isHigh() ? 'red' : 'amber'">{{ $incident->isHigh() ? 'Alta' : 'Media' }}</flux:badge>
                    <span class="font-medium text-white">{{ $incident->kind->label() }}</span>
                    @if ($incident->language)
                        <span class="font-mono text-xs text-ink-muted">{{ $incident->language }}</span>
                    @endif
                    <flux:spacer />
                    <span class="text-sm text-ink-muted">{{ $incident->created_at->format('d/m/Y H:i:s') }}</span>
                    @if ($incident->reviewed_at)
                        <flux:badge size="sm" color="green">Revisado</flux:badge>
                    @endif
                </div>

                <dl class="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                    <dt class="text-ink-muted">Cuenta</dt>
                    <dd>
                        @if ($incident->user)
                            @if ($incident->user->isStaff())
                                <span class="text-white">{{ $incident->user->fullName() }}</span>
                            @else
                                <a href="{{ route('admin.students.show', $incident->user) }}" wire:navigate class="text-primary-bright hover:underline">{{ $incident->user->fullName() }}</a>
                            @endif
                            <span class="text-ink-muted">· {{ $incident->user->username }} · {{ $incident->user->role->label() }}@if ($incident->user->blocked_at) · <span class="text-red-300">pausada</span>@endif</span>
                        @else
                            <span class="text-ink-muted">(cuenta borrada)</span>
                        @endif
                    </dd>
                    <dt class="text-ink-muted">Qué pasó</dt>
                    <dd class="text-ink">{{ $incident->detail }}</dd>
                    @if ($incident->page)
                        <dt class="text-ink-muted">Dónde</dt>
                        <dd class="font-mono text-xs break-all text-ink">{{ $incident->page }}</dd>
                    @endif
                    @if ($url = $this->subjectUrl($incident))
                        <dt class="text-ink-muted">Lo guardado</dt>
                        <dd><a href="{{ $url }}" wire:navigate class="text-primary-bright hover:underline">Ver la entrega</a></dd>
                    @elseif ($incident->subject_type)
                        <dt class="text-ink-muted">Lo guardado</dt>
                        <dd class="text-ink-muted">{{ class_basename($incident->subject_type) }} #{{ $incident->subject_id }}</dd>
                    @endif
                    <dt class="text-ink-muted">Desde</dt>
                    <dd class="text-xs text-ink-muted">IP {{ $incident->ip ?? '—' }} · {{ $incident->user_agent ?? '—' }}</dd>
                </dl>

                @if ($incident->code_excerpt)
                    <details>
                        <summary class="cursor-pointer text-sm text-primary-bright">Ver el código</summary>
                        <pre class="mt-2 max-h-80 overflow-auto rounded-md bg-black p-3 font-mono text-xs whitespace-pre-wrap text-slate-200">{{ $incident->code_excerpt }}</pre>
                    </details>
                @endif

                <div class="flex flex-wrap gap-2">
                    @unless ($incident->reviewed_at)
                        <flux:button size="sm" icon="check" wire:click="review({{ $incident->id }})">Marcar revisado</flux:button>
                    @endunless
                    @if ($incident->user && ! $incident->user->isAdmin() && ! $incident->user->blocked_at)
                        <flux:button size="sm" variant="danger" icon="pause" wire:click="pause({{ $incident->id }})"
                            wire:confirm="¿Pausar la cuenta de {{ $incident->user->username }}? Se cierran sus sesiones y no puede entrar hasta que la reactives desde su ficha.">Pausar la cuenta</flux:button>
                    @endif
                </div>
            </article>
        @empty
            <p class="panel p-6 text-center text-ink-muted">Nada por acá. 👍</p>
        @endforelse
    </div>

    {{ $incidents->links() }}
</div>
