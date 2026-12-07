<?php

namespace Database\Seeders;

use App\Services\CourseImporter;
use Illuminate\Database\Seeder;
use RuntimeException;

/** React (D132) para desarrollo local: se importa de cursos/react/ (sus escenas, cuando estén). */
class ReactCourseSeeder extends Seeder
{
    public function run(CourseImporter $importer): void
    {
        $files = collect(glob(base_path('cursos/react/*.md')))->sort()
            ->map(fn (string $file) => ['name' => basename($file), 'content' => file_get_contents($file)])
            ->values()->all();

        $report = $importer->import($files, dryRun: false, assetsDir: base_path('cursos/react'));
        if ($report->errors !== []) {
            throw new RuntimeException("El curso de React no se pudo importar:\n".implode("\n", $report->errors));
        }
    }
}
