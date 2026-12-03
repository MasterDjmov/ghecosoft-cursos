<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * D129: qué Clase 0 de prueba mira una cuenta sin abono de ese curso (una fila por alumno y curso), para que el
 * administrador vea en «Nuevos» qué viene probando. Aparte de node_visits: no se mezcla con las estadísticas.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('trial_visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('views')->default(1);
            $table->timestamp('first_at');
            $table->timestamp('last_at')->index();
            $table->unique(['user_id', 'course_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trial_visits');
    }
};
