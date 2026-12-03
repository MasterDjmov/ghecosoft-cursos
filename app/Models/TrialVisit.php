<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** D129: una cuenta miró la Clase 0 de prueba de un curso (cuántas veces, la primera y la última). */
#[Fillable(['user_id', 'course_id', 'views', 'first_at', 'last_at'])]
class TrialVisit extends Model
{
    public $timestamps = false;

    protected $attributes = ['views' => 1];

    protected function casts(): array
    {
        return ['first_at' => 'datetime', 'last_at' => 'datetime'];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }
}
