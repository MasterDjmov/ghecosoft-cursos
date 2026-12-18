<?php

namespace App\Models;

use App\Enums\SecurityIncidentKind;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/** Un incidente de seguridad (SecurityWatch): quién, qué intentó, dónde, cuándo y con qué código. */
#[Fillable(['user_id', 'kind', 'severity', 'language', 'detail', 'page', 'subject_type', 'subject_id', 'code_excerpt', 'ip', 'user_agent', 'reviewed_at'])]
class SecurityIncident extends Model
{
    protected $attributes = ['severity' => 'media'];

    protected function casts(): array
    {
        return ['kind' => SecurityIncidentKind::class, 'reviewed_at' => 'datetime'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function subject(): MorphTo
    {
        return $this->morphTo();
    }

    public function isHigh(): bool
    {
        return $this->severity === 'alta';
    }
}
