<?php

namespace Database\Seeders;

use App\Services\CourseImporter;
use Illuminate\Database\Seeder;
use RuntimeException;

/** React Native (D133) para desarrollo local: se importa de cursos/react-native/ (va después de React, que es su requisito). */
class ReactNativeCourseSeeder extends Seeder
{
    public function run(CourseImporter $importer): void
    {
        $files = collect(glob(base_path('cursos/react-native/*.md')))->sort()
            ->map(fn (string $file) => ['name' => basename($file), 'content' => file_get_contents($file)])
            ->values()->all();

        $report = $importer->import($files, dryRun: false, assetsDir: base_path('cursos/react-native'));
        if ($report->errors !== []) {
            throw new RuntimeException("El curso de React Native no se pudo importar:\n".implode("\n", $report->errors));
        }
    }
}
