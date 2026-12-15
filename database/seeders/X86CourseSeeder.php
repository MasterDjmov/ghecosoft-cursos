<?php

namespace Database\Seeders;

use App\Services\CourseImporter;
use Illuminate\Database\Seeder;
use RuntimeException;

/** Ensamblador 32/64 (D139) para desarrollo local: se importa de cursos/ensamblador-32-64/ (va después del 8086, que es su requisito). */
class X86CourseSeeder extends Seeder
{
    public function run(CourseImporter $importer): void
    {
        $files = collect(glob(base_path('cursos/ensamblador-32-64/*.md')))->sort()
            ->map(fn (string $file) => ['name' => basename($file), 'content' => file_get_contents($file)])
            ->values()->all();

        $report = $importer->import($files, dryRun: false, assetsDir: base_path('cursos/ensamblador-32-64'));
        if ($report->errors !== []) {
            throw new RuntimeException("El curso de Ensamblador 32/64 no se pudo importar:\n".implode("\n", $report->errors));
        }
    }
}
