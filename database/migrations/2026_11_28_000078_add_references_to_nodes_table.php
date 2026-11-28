<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * D127: las referencias de cada nodo (links y textos para saber más, en markdown). El alumno las ve en
 * *Referencias* cuando termina el nodo, como las cartas del grimorio.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('nodes', function (Blueprint $table) {
            $table->text('references')->nullable()->after('common_errors');
        });
    }

    public function down(): void
    {
        Schema::table('nodes', function (Blueprint $table) {
            $table->dropColumn('references');
        });
    }
};
