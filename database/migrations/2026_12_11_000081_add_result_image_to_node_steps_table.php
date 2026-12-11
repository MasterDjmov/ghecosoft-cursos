<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** D136, fase 2: la captura de lo que sale al resolver la micro-misión (el juego, la página), para el alcance del curso. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('node_steps', function (Blueprint $table) {
            $table->string('result_image')->nullable()->after('image_path');
        });
    }

    public function down(): void
    {
        Schema::table('node_steps', function (Blueprint $table) {
            $table->dropColumn('result_image');
        });
    }
};
