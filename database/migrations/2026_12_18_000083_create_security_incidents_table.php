<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Incidentes de seguridad (2026-12-18): lo que el código de un alumno intentó y su caja bloqueó (la red, otro worker…)
 * y el código guardado con órdenes peligrosas (CodeScanner). Quién, cuándo, desde dónde y con qué código, para que el
 * administrador pueda actuar (docs/SEGURIDAD.md).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('security_incidents', function (Blueprint $table) {
            $table->id();
            // Quién ejecutó (un aviso de la caja) o quién escribió el código (código guardado).
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('kind', 30);
            $table->string('severity', 10)->default('media');
            $table->string('language', 30)->nullable();
            $table->string('detail', 255);
            // La página donde pasó (la entrega que se estaba corrigiendo, la práctica que se ejecutó).
            $table->string('page', 255)->nullable();
            // Lo que se guardó: la entrega, la práctica guardada, la micro-misión, la consulta.
            $table->nullableMorphs('subject');
            $table->text('code_excerpt')->nullable();
            $table->string('ip', 45)->nullable();
            $table->string('user_agent', 255)->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            $table->index(['reviewed_at', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('security_incidents');
    }
};
