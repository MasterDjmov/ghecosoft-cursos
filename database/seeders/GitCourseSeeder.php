<?php

namespace Database\Seeders;

use App\Services\CourseImporter;
use Illuminate\Database\Seeder;
use RuntimeException;

/** Git y GitHub (D143) para desarrollo local: se importa de cursos/git/. */
class GitCourseSeeder extends Seeder
{
    public function run(CourseImporter $importer): void
    {
        $files = collect(glob(base_path('cursos/git/*.md')))->sort()
            ->map(fn (string $file) => ['name' => basename($file), 'content' => file_get_contents($file)])
            ->values()->all();

        $report = $importer->import($files, dryRun: false, assetsDir: base_path('cursos/git'));
        if ($report->errors !== []) {
            throw new RuntimeException("El curso de Git no se pudo importar:\n".implode("\n", $report->errors));
        }
    }
}
