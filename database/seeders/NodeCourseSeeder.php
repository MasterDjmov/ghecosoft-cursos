<?php

namespace Database\Seeders;

use App\Services\CourseImporter;
use Illuminate\Database\Seeder;
use RuntimeException;

/** Node y Express (D142) para desarrollo local: se importa de cursos/node/. */
class NodeCourseSeeder extends Seeder
{
    public function run(CourseImporter $importer): void
    {
        $files = collect(glob(base_path('cursos/node/*.md')))->sort()
            ->map(fn (string $file) => ['name' => basename($file), 'content' => file_get_contents($file)])
            ->values()->all();

        $report = $importer->import($files, dryRun: false, assetsDir: base_path('cursos/node'));
        if ($report->errors !== []) {
            throw new RuntimeException("El curso de Node no se pudo importar:\n".implode("\n", $report->errors));
        }
    }
}
