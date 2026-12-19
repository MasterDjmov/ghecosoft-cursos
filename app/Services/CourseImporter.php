<?php

namespace App\Services;

use App\Enums\BranchKind;
use App\Enums\CourseLevel;
use App\Enums\Language;
use App\Enums\NodeType;
use App\Enums\PracticeEnvironment;
use App\Enums\SubmissionMode;
use App\Enums\SubmissionStatus;
use App\Models\Badge;
use App\Models\Branch;
use App\Models\Course;
use App\Models\Currency;
use App\Models\GlossaryTerm;
use App\Models\Node;
use App\Models\NodeStep;
use App\Models\NodeStepCompletion;
use App\Models\Practice;
use App\Models\PracticeMessage;
use App\Models\Submission;
use App\Rules\SafeUpload;
use App\Support\AsmState;
use App\Support\CourseImport\CourseFileParser;
use App\Support\CourseImport\ImportReport;
use App\Support\EnglishExercise;
use App\Support\GameMission;
use App\Support\GitState;
use App\Support\Glossary;
use App\Support\JsMission;
use App\Support\PracticeReferences;
use App\Support\TopicCatalog;
use App\Support\X86Project;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

/**
 * Importa un curso completo desde el formato de docs/FORMATO-CURSO.md (Fase 7).
 *
 * - Todo va en una transacción: con un error no se guarda nada. En modo "revisar" se deshace
 *   al final, así el informe dice exactamente qué pasaría.
 * - Actualiza por código (R01, R01-N02, R01-N02-M1): reimportar no duplica ni borra, y el
 *   progreso de los alumnos (aperturas, entregas, movimientos) queda intacto.
 * - Lo que está en la base y no en el archivo no se toca: solo se avisa.
 */
class CourseImporter
{
    /** Claves del diccionario que valen para toda la plataforma (el resto va al curso). */
    private const GENERAL_KEYS = ['world.name', 'hero.name', 'coin.wildcard', 'xp', 'xp.short', 'level'];

    private const GENERAL_PREFIXES = ['level.', 'companion.', 'state.'];

    private const NODE_TYPES = [
        'raiz' => NodeType::Root, 'tema' => NodeType::Topic, 'jefe' => NodeType::Boss, 'extra' => NodeType::Extra,
        'ventana' => NodeType::Window, 'senda' => NodeType::Topic,
    ];

    private const LEVELS = [
        'desde cero' => CourseLevel::Beginner, 'inicial' => CourseLevel::Beginner, 'intermedio' => CourseLevel::Intermediate, 'avanzado' => CourseLevel::Advanced,
    ];

    private const MODES = [
        'codigo' => SubmissionMode::Code, 'archivo' => SubmissionMode::File, 'ambos' => SubmissionMode::Both,
        'codigo y archivo' => SubmissionMode::Both, 'ninguna' => SubmissionMode::None, 'sin entrega' => SubmissionMode::None,
    ];

    private ImportReport $report;

    private Course $course;

    /** La carpeta del curso, para las capturas de «Cómo debe quedar» (D77); null si se importa desde la web. */
    private ?string $assetsDir = null;

    private bool $dryRun = true;

    /** @param  list<array{name: string, content: string}>  $files */
    public function import(array $files, bool $dryRun = true, ?string $assetsDir = null): ImportReport
    {
        $this->report = new ImportReport;
        $this->assetsDir = $assetsDir ? (realpath($assetsDir) ?: null) : null;
        $this->dryRun = $dryRun;
        $data = (new CourseFileParser)->parse($files, $this->report);
        $this->validate($data);

        if (! $this->report->ok()) {
            return $this->report;
        }

        DB::beginTransaction();
        try {
            $this->apply($data);
        } catch (Throwable $e) {
            DB::rollBack();
            report($e);
            $this->report->error('No se pudo importar: '.$e->getMessage());

            return $this->report;
        }

        if ($dryRun || ! $this->report->ok()) {
            DB::rollBack();
            $dryRun && $this->report->ok() && $this->report->note('Revisión: no se guardó nada. Si está bien, importalo.');
        } else {
            DB::commit();
            Glossary::flush(null);
            Glossary::flush($this->course->id);
            $this->report->courseUrl = route('admin.courses.tree', $this->course);
        }

        return $this->report;
    }

    /** Errores que se ven sin tocar la base. */
    private function validate(array $data): void
    {
        $meta = $data['course']['meta'];
        foreach (['slug', 'titulo', 'lenguaje'] as $key) {
            if (blank($meta[$key] ?? null)) {
                $this->report->error("Falta «{$key}» en el bloque meta de # CURSO.");
            }
        }
        if (filled($meta['slug'] ?? null) && ! preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $meta['slug'])) {
            $this->report->error('El slug del curso va en minúsculas y con guiones: «python» o «python-desde-cero».');
        }
        if (filled($meta['nivel'] ?? null) && ! isset(self::LEVELS[CourseFileParser::normalize($meta['nivel'])])) {
            $this->report->error("Nivel «{$meta['nivel']}» desconocido (desde_cero, intermedio, avanzado).");
        }
        if (filled($meta['lenguaje'] ?? null) && ! Language::tryFrom(Str::lower($meta['lenguaje']))) {
            $this->report->error("Lenguaje «{$meta['lenguaje']}» desconocido. Valores: ".collect(Language::cases())->pluck('value')->implode(', ').'.');
        }

        if ($data['nodes'] === []) {
            $this->report->error('El archivo no tiene nodos (## R01-N01 · Título).');

            return;
        }

        $codes = [];
        $roots = 0;
        foreach ($data['nodes'] as $node) {
            $where = $node['where'];
            if (isset($codes[$node['code']])) {
                $this->report->error("{$where}: el nodo {$node['code']} está repetido.");
            }
            $codes[$node['code']] = true;

            $type = Str::lower(CourseFileParser::normalize($node['meta']['tipo'] ?? 'tema'));
            if (! isset(self::NODE_TYPES[$type])) {
                $this->report->error("{$where}: tipo «{$node['meta']['tipo']}» desconocido (raiz, tema, jefe, extra, ventana).");
            }
            $roots += $type === 'raiz' ? 1 : 0;

            $stepCodes = [];
            $courseLanguage = Language::tryFrom(Str::lower($meta['lenguaje'] ?? ''));
            $english = $courseLanguage?->isLibrary() ?? false;
            $asm = $courseLanguage?->isAssembler() ?? false;
            $x86 = $courseLanguage === Language::X86;
            foreach ($node['steps'] ?? [] as $step) {
                if (isset($stepCodes[$step['code']])) {
                    $this->report->error("{$step['where']}: la micro-misión {$step['code']} está repetida en el nodo.");
                }
                $stepCodes[$step['code']] = true;
                // Inglés (D106): se comprueba con su «Ejercicio» en el navegador, no con una salida.
                if ($english) {
                    $parsed = EnglishExercise::parse((string) ($step['fields']['checks'] ?? ''));
                    foreach (blank($step['fields']['checks'] ?? null) ? ['no tiene «Ejercicio»'] : $parsed['errors'] as $problem) {
                        $this->report->error("{$step['where']}: la micro-misión {$step['code']} {$problem}.");
                    }

                    continue;
                }
                // Git (D143): cómo tiene que quedar el repositorio (App\Support\GitState).
                if ($courseLanguage === Language::Git) {
                    $checks = (string) ($step['fields']['checks'] ?? '');
                    if (trim($checks) === '') {
                        $this->report->error("{$step['where']}: la micro-misión {$step['code']} no tiene «Estado esperado»: sin él no se puede comprobar sola.");
                    }
                    foreach (GitState::invalidLines($checks) as $bad) {
                        $this->report->error("{$step['where']}: la micro-misión {$step['code']} tiene un «Estado esperado» que no se entiende: «{$bad}» (por ejemplo: rama = main, commits = 2, mesa = vacía, archivo cuento.txt contiene «hola» = sí).");
                    }

                    continue;
                }
                // Ensamblador (D110): alcanza con la salida o con el «Estado esperado» (registros, banderas, memoria).
                if ($asm && filled($step['fields']['checks'] ?? null)) {
                    foreach (AsmState::invalidLines((string) $step['fields']['checks'], $x86) as $bad) {
                        $example = $x86 ? 'EAX = 2Ah, ZF = 1, [vida] = 100, byte [letra] = 41h, código = 0' : 'AX = 1234h, ZF = 1, [pociones] = 4';
                        $this->report->error("{$step['where']}: la micro-misión {$step['code']} tiene un «Estado esperado» que no se entiende: «{$bad}» (por ejemplo: {$example}).");
                    }
                } elseif (blank($step['fields']['expected_output'] ?? null)) {
                    $this->report->error("{$step['where']}: la micro-misión {$step['code']} no tiene «Salida esperada»: sin ella no se puede comprobar sola.");
                }
                // Ensamblador 32/64 (D139, fase 6): los otros archivos del proyecto.
                if ($x86) {
                    foreach (X86Project::problems($step['fields']) as $problem) {
                        $this->report->error("{$step['where']}: la micro-misión {$step['code']} {$problem}.");
                    }
                }
                // JavaScript (D115): los eventos y lo guardado al empezar, en renglones que la caja entienda.
                if (in_array($courseLanguage, [Language::JavaScript, Language::TypeScript, Language::React, Language::Node], true)) {
                    foreach (JsMission::problems($step['fields']) as $problem) {
                        $this->report->error("{$step['where']}: la micro-misión {$step['code']} {$problem}.");
                    }
                }
                // Node (D142): sin pedidos ni consola no hay nada que comparar; y si se escribe otro archivo, hace falta el que se enciende (salvo un archivo de pruebas, que corre solo).
                if ($courseLanguage === Language::Node) {
                    $file = trim((string) ($step['fields']['main'] ?? '')) ?: 'index.js';
                    if ($file !== 'index.js' && ! str_ends_with($file, '.test.js') && ! isset(JsMission::files((string) ($step['fields']['files'] ?? ''))['index.js'])) {
                        $this->report->error("{$step['where']}: en la micro-misión {$step['code']} se escribe «{$file}», pero falta «index.js» (el que se enciende) en «Archivos».");
                    }
                }
                // Juegos (D126): la prueba del robot de Arcadia, en renglones que entienda.
                if ($courseLanguage === Language::C && GameMission::isGame($step['fields']['starter_code'] ?? null)) {
                    foreach (GameMission::problems($step['fields']) as $problem) {
                        $this->report->error("{$step['where']}: la micro-misión {$step['code']} {$problem}.");
                    }
                }
                // HTML y CSS no imprime nada: sin inspector, la micro-misión no se puede comprobar (D102).
                if (Str::lower($meta['lenguaje'] ?? '') === Language::Html->value && blank($step['fields']['checks'] ?? null)
                    && in_array(Str::lower($step['fields']['starter_language'] ?? 'html'), ['html', ''], true)) {
                    $this->report->error("{$step['where']}: la micro-misión {$step['code']} es de HTML y no tiene «Inspector»: sin él no se puede comprobar sola.");
                }
            }

            $practiceCodes = [];
            foreach ($node['practices'] as $practice) {
                if (isset($practiceCodes[$practice['code']])) {
                    $this->report->error("{$practice['where']}: la práctica {$practice['code']} está repetida en el nodo.");
                }
                $practiceCodes[$practice['code']] = true;

                $mode = CourseFileParser::normalize($practice['meta']['entrega'] ?? 'codigo');
                if (! isset(self::MODES[$mode])) {
                    $this->report->error("{$practice['where']}: entrega «{$practice['meta']['entrega']}» desconocida (codigo, archivo, ambos, ninguna).");
                }
                $extensions = array_map('trim', explode(',', Str::lower(str_replace('.', '', (string) ($practice['meta']['extensiones'] ?? '')))));
                if ($blocked = array_intersect($extensions, SafeUpload::BLOCKED)) {
                    $this->report->error("{$practice['where']}: por seguridad no se aceptan entregas ".implode(', ', $blocked).'.');
                }
                $environment = CourseFileParser::normalize($practice['meta']['entorno'] ?? 'navegador');
                if (! in_array($environment, ['navegador', 'local'], true)) {
                    $this->report->error("{$practice['where']}: entorno «{$practice['meta']['entorno']}» desconocido (navegador o local).");
                }
                foreach ($practice['tests'] as $number => $test) {
                    $label = "{$practice['where']}: {$practice['code']}, prueba ".($number + 1).($test['name'] !== '' ? " «{$test['name']}»" : '');
                    if ($test['expected'] === null) {
                        $this->report->warning("{$label} sin salida: no se guarda (completala con app:course-tests --fill).");
                    }
                }
                if ($practice['tests'] !== [] && in_array(self::MODES[$mode] ?? null, [SubmissionMode::File, SubmissionMode::None], true)) {
                    $this->report->warning("{$practice['where']}: {$practice['code']} tiene pruebas pero se entrega como archivo o sin entrega: no se van a poder correr.");
                }
            }
        }

        if ($roots !== 1) {
            $this->report->error("El curso tiene que tener exactamente un nodo con «tipo: raiz» (hay {$roots}).");
        }
    }

    private function apply(array $data): void
    {
        $this->course = $this->applyCourse($data['course']);
        $this->report->courseTitle = $this->course->title;
        Currency::forCourse($this->course);

        $this->applyGlossary($data['glossary']);
        $branches = $this->applyBranches($data['branches']);
        $nodes = $this->applyNodes($data['nodes'], $branches);
        $this->applyParents($data['nodes'], $nodes);
        $this->applyRequirements($data['nodes'], $nodes);
        $this->applyPrerequisites($data['course']['meta']);
        $this->checkCycles();
        $this->checkEconomy($data['nodes'], $nodes);
        $this->reportLeftovers($data, $nodes);
    }

    private function applyCourse(array $course): Course
    {
        $meta = $course['meta'];
        $model = Course::firstOrNew(['slug' => $meta['slug']]);
        $model->fill(array_filter([
            'title' => $meta['titulo'] ?? null,
            'short_description' => $meta['descripcion_corta'] ?? null,
            'description' => $course['description'] ?: null,
            'language' => Str::lower($meta['lenguaje']),
            'root_price' => isset($meta['precio_raiz']) ? (int) $meta['precio_raiz'] : null,
            'subscription_days' => isset($meta['dias_abono']) ? (int) $meta['dias_abono'] : null,
            'syllabus' => ($course['syllabus'] ?? '') ?: null,
            'level' => isset($meta['nivel']) ? self::LEVELS[CourseFileParser::normalize($meta['nivel'])] ?? null : null,
            'is_featured' => isset($meta['destacado']) ? self::yes($meta['destacado']) : null,
            'is_upcoming' => isset($meta['proximamente']) ? self::yes($meta['proximamente']) : null,
            // D111: las micro-misiones completan el nodo (y las que vienen de una misión pagan monedas del curso).
            'steps_complete_nodes' => isset($meta['micromisiones_completan']) ? self::yes($meta['micromisiones_completan']) : null,
            // D143: viene incluido con el abono de cualquier curso (Git).
            'included_with_any' => isset($meta['incluido_con_cualquier_abono']) ? self::yes($meta['incluido_con_cualquier_abono']) : null,
        ], fn ($value) => $value !== null));

        // "publicado" vale solo al crear: después se publica u oculta desde el admin.
        if (! $model->exists) {
            $model->is_published = self::yes($meta['publicado'] ?? 'no');
            $model->position = (int) Course::max('position') + 1;
        }
        $this->save('curso', $model);

        return $model;
    }

    private function applyGlossary(array $rows): void
    {
        foreach ($rows as $row) {
            if (! preg_match('/^[a-z0-9_]+(\.[a-z0-9_]+)*$/', $row['key'])) {
                $this->report->warning("{$row['where']}: clave «{$row['key']}» inválida (minúsculas y puntos); se ignora.");

                continue;
            }
            $general = match ($row['scope']) {
                'general', 'plataforma' => true,
                'curso' => false,
                default => in_array($row['key'], self::GENERAL_KEYS, true) || Str::startsWith($row['key'], self::GENERAL_PREFIXES),
            };
            $gender = match (CourseFileParser::normalize($row['gender'])) {
                'f', 'femenino' => 'f',
                'm', 'masculino', '' => 'm',
                default => null,
            };
            if ($gender === null) {
                $this->report->warning("{$row['where']}: género «{$row['gender']}» desconocido (f o m); se usa m.");
                $gender = 'm';
            }

            $term = GlossaryTerm::firstOrNew(['key' => $row['key'], 'course_id' => $general ? null : $this->course->id]);
            $term->fill([
                'singular' => Str::limit($row['singular'], 255, ''),
                'plural' => $row['plural'] !== '' ? Str::limit($row['plural'], 255, '') : null,
                'gender' => $gender,
                'short_description' => $row['short_description'] !== '' ? Str::limit($row['short_description'], 255, '') : null,
                'lore' => $row['lore'] !== '' ? str_replace('<br>', "\n", $row['lore']) : null,
            ]);
            $this->save('diccionario', $term);
        }
    }

    /** @return array<string, Branch> código → rama */
    private function applyBranches(array $branches): array
    {
        $result = Branch::where('course_id', $this->course->id)->whereNotNull('code')->get()->keyBy('code')->all();

        foreach ($branches as $code => $branch) {
            $kind = match (CourseFileParser::normalize($branch['meta']['tipo'] ?? 'tronco')) {
                'extra', 'extras' => BranchKind::Extra,
                'senda' => BranchKind::Path,
                'tronco' => BranchKind::Trunk,
                default => null,
            };
            if ($kind === null) {
                $this->report->error("Rama {$code}: tipo «{$branch['meta']['tipo']}» desconocido (tronco, extra o senda).");

                continue;
            }
            $model = $result[$code] ?? new Branch(['course_id' => $this->course->id, 'code' => $code]);
            $model->fill([
                'title' => $branch['title'],
                'position' => (int) ($branch['meta']['posicion'] ?? $branch['order']),
                'kind' => $kind,
            ]);
            $this->save('ramas', $model);
            $result[$code] = $model;
        }

        return $result;
    }

    /** @return array<string, Node> código → nodo */
    private function applyNodes(array $nodes, array $branches): array
    {
        $existing = Node::where('course_id', $this->course->id)->whereNotNull('code')->get()->keyBy('code');
        $wildcard = Currency::wildcard();
        $positions = [];
        $result = [];

        foreach ($nodes as $node) {
            $meta = $node['meta'];
            $where = $node['where'];
            $typeKey = CourseFileParser::normalize($meta['tipo'] ?? 'tema');
            $type = self::NODE_TYPES[$typeKey];
            if ($typeKey === 'senda') {
                $this->report->warning("{$where}: «senda» es un tipo de rama (# RAMA con «tipo: senda»); el nodo se guarda como tema.");
            }

            $model = $existing[$node['code']] ?? null;
            if ($model === null && $type === NodeType::Root) {
                // El raíz que ya existía (por ejemplo, el del curso demo) adopta el código.
                $model = Node::where('course_id', $this->course->id)->where('type', NodeType::Root)->first();
            }
            if ($model && $model->isRoot() !== ($type === NodeType::Root)) {
                $this->report->error("{$where}: el nodo {$node['code']} no puede pasar de raíz a otro tipo ni al revés.");

                continue;
            }
            $model ??= new Node(['course_id' => $this->course->id]);

            $branchCode = Str::upper($meta['rama'] ?? $node['branch'] ?? '');
            if ($type === NodeType::Root && $branchCode !== '') {
                $this->report->warning("{$where}: el raíz no va en una rama (ponelo antes de la primera # RAMA); se ignora la rama.");
            }
            $branch = null;
            if ($type !== NodeType::Root && $branchCode !== '') {
                $branch = $branches[$branchCode] ?? null;
                if (! $branch) {
                    $this->report->error("{$where}: la rama {$branchCode} no existe.");

                    continue;
                }
            }

            $currency = CourseFileParser::normalize($meta['moneda'] ?? 'curso');
            if ($currency === 'comodin' && $type === NodeType::Root) {
                $this->report->warning("{$where}: el raíz se paga siempre con la moneda del curso.");
            }

            $beast = $meta['criatura'] ?? null;
            if (filled($beast)) {
                $beast = Str::startsWith($beast, 'beast.') ? Str::lower($beast) : 'beast.'.Str::slug($beast, '_');
            }

            $fields = $node['fields'];
            $positionKey = $branch?->id ?? 0;
            $model->fill([
                'code' => $node['code'],
                'title' => Str::limit($node['title'], 255, ''),
                'type' => $type,
                'branch_id' => $branch?->id,
                'position' => $type === NodeType::Root ? 0 : ($positions[$positionKey] = ($positions[$positionKey] ?? 0) + 1),
                'price' => $type === NodeType::Root ? $this->course->root_price : (int) ($meta['precio'] ?? ($model->exists ? $model->price : 10)),
                'price_currency_id' => $type !== NodeType::Root && $currency === 'comodin' ? $wildcard->id : null,
                'video_url' => $meta['video'] ?? null,
                'chronicle' => $fields['chronicle'] ?? null,
                'objectives' => $fields['objectives'] ?? null,
                'before_you_start' => $fields['before_you_start'] ?? null,
                'content' => $fields['content'] ?? null,
                'example_code' => $fields['example_code'] ?? null,
                'example_language' => filled($fields['example_code'] ?? null) ? $this->course->language->value : null,
                // "ejecutable: no": el ejemplo se muestra y se copia, pero no se corre en el navegador (pygame, hardware…).
                'example_runnable' => self::yes($meta['ejecutable'] ?? 'si'),
                'sample_input' => $fields['sample_input'] ?? null,
                'expected_output' => $fields['expected_output'] ?? null,
                'use_cases' => $fields['use_cases'] ?? null,
                'common_errors' => $fields['common_errors'] ?? null,
                'references' => $fields['references'] ?? null,
                'beast_key' => $beast ?: null,
                'topics' => $this->topics($meta['temas'] ?? '', $where, 'temas'),
                'uses' => $this->topics($meta['usa'] ?? '', $where, 'usa'),
                'self_check' => $node['self_check'] ?: null,
                'teacher_solutions' => $fields['teacher_solutions'] ?? null,
                ...$this->references(['references' => $node['example_references'] ?? [], 'where' => $where, 'code' => $node['code'].' (ejemplo)'], $model,
                    ['mobile' => 'example_reference_mobile', 'desktop' => 'example_reference_desktop']),
            ]);
            // Un nodo nuevo se publica salvo que diga lo contrario; uno existente cambia solo si el archivo lo dice.
            if (isset($meta['publicado']) || ! $model->exists) {
                $model->is_published = self::yes($meta['publicado'] ?? 'si');
            }
            if ($type === NodeType::Root) {
                $model->parent_id = null;
            }
            // Todo nodo publicado tiene al menos una obligatoria: un nodo sin hojas no se gana ni se completa.
            $hasRequired = collect($node['practices'])->contains(fn ($p) => isset($p['meta']['obligatoria']) ? self::yes($p['meta']['obligatoria']) : $p['required_default']);
            // Un curso que se comprueba solo (D106) no tiene prácticas: el nodo se completa con sus micro-misiones.
            // En uno donde las micro-misiones completan el nodo (D111), alcanza con micro-misiones u obligatorias.
            if ($this->course->steps_complete_nodes && ! $hasRequired && ($node['steps'] ?? []) !== []) {
                // nada que avisar
            } elseif ($this->course->language->isSelfChecked()) {
                if (($node['steps'] ?? []) === [] && $model->is_published) {
                    $this->report->warning("{$where}: el nodo {$node['code']} no tiene micro-misiones: se completa apenas se abre.");
                }
            } elseif (! $hasRequired) {
                $model->is_published
                    ? $this->report->error("{$where}: el nodo {$node['code']} no tiene ninguna práctica obligatoria (una ### Misión). Todo nodo publicado necesita al menos una; si todavía no está listo, poné «publicado: no».")
                    : $this->report->warning("{$where}: el nodo {$node['code']} no tiene prácticas obligatorias; queda sin publicar hasta que tenga una.");
            }
            $model->badge_id = $type === NodeType::Boss ? $this->badgeFor($node) : null;
            $this->save('nodos', $model);
            $result[$node['code']] = $model;

            // Primero las micro-misiones: las que vienen de una misión («antes:», D111) la buscan antes de que se retire.
            $this->applySteps($model, $node['steps'] ?? []);
            $this->applyPractices($model, $node);
        }

        return $result;
    }

    private function badgeFor(array $node): ?int
    {
        $name = $node['meta']['insignia'] ?? null;
        if (blank($name)) {
            $this->report->warning("{$node['where']}: el jefe {$node['code']} no tiene «insignia».");

            return null;
        }
        $badge = Badge::firstOrNew(['code' => Str::slug($this->course->slug.'-'.$node['code'], '_')]);
        $badge->fill([
            'course_id' => $this->course->id,
            'name' => Str::limit($name, 255, ''),
            'description' => filled($node['meta']['insignia_descripcion'] ?? null) ? Str::limit($node['meta']['insignia_descripcion'], 255, '') : null,
        ]);
        $this->save('insignias', $badge);

        return $badge->id;
    }

    private function applyPractices(Node $node, array $data): void
    {
        $existing = $node->exists ? Practice::where('node_id', $node->id)->whereNotNull('code')->get()->keyBy('code') : collect();

        foreach ($data['practices'] as $index => $practice) {
            $meta = $practice['meta'];
            $fields = $practice['fields'];
            $mode = self::MODES[CourseFileParser::normalize($meta['entrega'] ?? 'codigo')];
            $required = isset($meta['obligatoria']) ? self::yes($meta['obligatoria']) : $practice['required_default'];
            $usesFile = in_array($mode, [SubmissionMode::File, SubmissionMode::Both], true);

            $model = $existing[$practice['code']] ?? new Practice(['node_id' => $node->id, 'code' => $practice['code']]);
            if ($model->exists && $model->is_required !== $required && $model->hasStudentActivity()) {
                $this->report->warning("{$practice['where']}: {$practice['code']} cambia de ".($required ? 'optativa a obligatoria' : 'obligatoria a optativa').' y ya tiene entregas de alumnos.');
            }
            if ($required && blank($fields['approval_criteria'] ?? null) && $mode !== SubmissionMode::None) {
                $this->report->warning("{$practice['where']}: {$practice['code']} no tiene «Criterio de aprobación».");
            }

            $model->fill([
                'title' => Str::limit($practice['title'], 255, ''),
                'instructions' => $fields['instructions'] ?? null,
                'approval_criteria' => $fields['approval_criteria'] ?? null,
                'is_required' => $required,
                'submission_mode' => $mode,
                'environment' => CourseFileParser::normalize($meta['entorno'] ?? 'navegador') === 'local' ? PracticeEnvironment::Local : PracticeEnvironment::Browser,
                'allowed_extensions' => $usesFile ? (Str::of($meta['extensiones'] ?? '')->lower()->replaceMatches('/[\s.]+/', '')->toString() ?: null) : null,
                'starter_code' => $fields['starter_code'] ?? null,
                'sample_input' => $fields['sample_input'] ?? null,
                'expected_output' => $mode === SubmissionMode::None ? null : ($fields['expected_output'] ?? null),
                ...$this->references($practice, $model),
                'reference_solution' => $fields['reference_solution'] ?? null,
                'coin_reward' => max(0, (int) ($meta['monedas'] ?? $meta['recompensa'] ?? 0)),
                'xp_reward' => max(0, (int) ($meta['xp'] ?? 10)),
                'position' => $index + 1,
            ]);
            $this->save('prácticas', $model);
            $this->applyTests($model, $practice['tests']);
        }

        // D111: la que se sacó del archivo se borra si nadie la usó; si tiene entregas, consultas o marcas, se retira
        // (deja de verse y de ser obligatoria, y el docente sigue viendo lo que se entregó).
        $missing = $existing->keys()->diff(collect($data['practices'])->pluck('code'));
        foreach ($missing as $code) {
            $practice = $existing[$code];
            if ($practice->hasStudentActivity() || PracticeMessage::where('practice_id', $practice->id)->exists()) {
                $practice->forceFill(['retired_at' => now(), 'is_required' => false]);
                $this->save('prácticas', $practice);
                $this->report->note("La práctica {$code} de {$node->code} ya no está en el archivo y tiene entregas: quedó retirada.");
            } else {
                $practice->delete();
                $this->report->note("La práctica {$code} de {$node->code} ya no está en el archivo: se borró.");
            }
        }
    }

    /**
     * D111: una micro-misión que viene de una misión («antes: R01-N01-M1»): quien tenía esa misión aprobada la tiene
     * superada, sin volver a cobrar (la XP y las monedas ya las pagó la misión).
     */
    private function carryOver(Node $node, NodeStep $step, string $practiceCode): void
    {
        $practice = Practice::withoutGlobalScope(Practice::ACTIVE)->where('node_id', $node->id)->where('code', $practiceCode)->first();
        // En una base nueva la misión nunca existió: no hay nada que pasar.
        if (! $practice) {
            return;
        }
        $approved = Submission::where('practice_id', $practice->id)->where('status', SubmissionStatus::Approved)
            ->orderBy('reviewed_at')->get()->unique('user_id');
        foreach ($approved as $submission) {
            $completion = NodeStepCompletion::firstOrCreate(
                ['user_id' => $submission->user_id, 'node_step_id' => $step->id],
                ['completed_at' => $submission->reviewed_at ?? now(), 'code' => $submission->code],
            );
            if ($completion->wasRecentlyCreated) {
                $this->report->note("{$step->code}: superada para el alumno #{$submission->user_id}, que tenía {$practiceCode} aprobada.");
            }
        }
    }

    /**
     * Micro-misiones (D84): se actualizan por su ID (R01-N01-P1), así no se pierde quién las superó. Las que
     * ya no están en el archivo se borran (no tienen entregas: solo quién las superó, y la XP queda en el libro).
     * La imagen se busca en «escenas/<ID>.webp|jpg|jpeg|png» de la carpeta del curso, en mayúsculas o minúsculas
     * (o en la ruta de «imagen:»).
     */
    private function applySteps(Node $node, array $steps): void
    {
        $existing = NodeStep::where('node_id', $node->id)->get()->keyBy('code');

        foreach ($steps as $index => $step) {
            $meta = $step['meta'];
            $fields = $step['fields'];
            [$cardTitle, $cardBody] = array_pad(array_map('trim', explode('|', (string) ($meta['carta'] ?? ''), 2)), 2, null);
            $reward = (string) ($meta['recompensa'] ?? '');

            $model = $existing[$step['code']] ?? new NodeStep(['node_id' => $node->id, 'code' => $step['code']]);
            // Inglés (D106): el ejercicio se guarda armado y el navegador avisa «superada» al resolverlo.
            $english = $this->course->language->isLibrary();
            if ($english) {
                $fields['checks'] = json_encode(EnglishExercise::parse((string) ($fields['checks'] ?? ''))['exercise'], JSON_UNESCAPED_UNICODE);
                $fields['expected_output'] = EnglishExercise::PASSED;
            }
            // Ensamblador (D110): la salida esperada lleva debajo el informe del estado, como lo arma el navegador.
            if ($this->course->language->isAssembler() && filled($fields['checks'] ?? null)) {
                $fields['expected_output'] = AsmState::expected($fields['expected_output'] ?? null, (string) $fields['checks'], $this->course->language === Language::X86);
            }
            if ($this->course->language === Language::X86) {
                $fields['checks'] = X86Project::encode($fields);
            }
            if ($this->course->language === Language::Git) {
                $fields['expected_output'] = GitState::expected((string) ($fields['checks'] ?? ''));
            }
            // JavaScript (D115): la página, los eventos, el Estado y lo guardado viajan juntos (JSON) en `checks`.
            if (in_array($this->course->language, [Language::JavaScript, Language::TypeScript, Language::React, Language::Node], true)) {
                $fields['checks'] = JsMission::encode($fields);
            }
            // Juegos (D126): los eventos y lo que se mira al final viajan juntos (JSON) en `checks`.
            if ($this->course->language === Language::C && GameMission::isGame($fields['starter_code'] ?? null)) {
                $fields['checks'] = GameMission::encode($fields);
            }
            $model->fill([
                'position' => $index + 1,
                'title' => Str::limit($step['title'], 255, ''),
                'place' => Str::limit($meta['lugar'] ?? '', 255, '') ?: null,
                'characters' => Str::limit($meta['personajes'] ?? '', 255, '') ?: null,
                'creature' => filled($meta['criatura'] ?? null) ? Str::lower($meta['criatura']) : null,
                'card_title' => $cardTitle ? Str::limit($cardTitle, 255, '') : null,
                'card_body' => $cardBody ? Str::limit($cardBody, 500, '') : null,
                'xp_reward' => preg_match('/xp\s*(\d+)/i', $reward, $m) ? (int) $m[1] : 10,
                'gold_reward' => preg_match('/oro\s*(\d+)/i', $reward, $m) ? (int) $m[1] : 0,
                // D111: la que viene de una misión paga las monedas del curso que pagaba la misión.
                'coin_reward' => preg_match('/monedas\s*(\d+)/i', $reward, $m) ? (int) $m[1] : 0,
                'item' => Str::limit($meta['item'] ?? '', 255, '') ?: null,
                'scene' => $fields['scene'] ?? null,
                'translation' => $fields['translation'] ?? null,
                'words' => $fields['words'] ?? null,
                'hint' => $fields['hint'] ?? null,
                'challenge' => $fields['challenge'] ?? null,
                'guide' => $fields['guide'] ?? null,
                'starter_code' => $fields['starter_code'] ?? null,
                // Solo si el bloque del código inicial es de otro lenguaje que el curso (```sql en Java).
                'language' => $this->stepLanguage($fields['starter_language'] ?? null),
                'sample_input' => $fields['sample_input'] ?? null,
                'checks' => $fields['checks'] ?? null,
                'expected_output' => $fields['expected_output'] ?? '',
                'solution' => $fields['solution'] ?? null,
                'success_text' => $fields['success_text'] ?? null,
                'unlocks' => Str::limit($meta['se_abre'] ?? '', 500, '') ?: null,
                'image_prompt' => $fields['image_prompt'] ?? null,
                ...$this->stepImage($step, $model),
                ...$this->stepResult($step),
            ]);
            $this->save('micro-misiones', $model);
            if ($model->coin_reward > 0 && ! $this->course->steps_complete_nodes) {
                $this->report->warning("{$step['where']}: {$step['code']} paga monedas, pero el curso no tiene «micromisiones_completan: si»: no las va a pagar.");
            }
            if (filled($meta['antes'] ?? null) && $model->exists) {
                $this->carryOver($node, $model, Str::upper(trim($meta['antes'])));
            }
        }

        $codes = collect($steps)->pluck('code');
        foreach ($existing->keys()->diff($codes) as $code) {
            $existing[$code]->delete();
            $this->report->note("La micro-misión {$code} de {$node->code} ya no está en el archivo: se borró.");
        }
    }

    /** El lenguaje propio de una micro-misión: el del bloque del código inicial, si es otro que el del curso. */
    private function stepLanguage(?string $fence): ?string
    {
        $language = $fence ? Language::tryFrom($fence) : null;
        // D139: los bloques de x86 también se escriben ```asm (es su extensión): son del curso, no del 8086.
        if ($language === Language::Asm && $this->course->language === Language::X86) {
            return null;
        }
        // D142: el código de Node se escribe en bloques ```javascript: corre en Node, no en la Feria.
        if ($language === Language::JavaScript && $this->course->language === Language::Node) {
            return null;
        }

        return $language && $language !== $this->course->language ? $language->value : null;
    }

    /**
     * La captura de lo que sale al resolverla (D136, fase 2: el juego, la página), si está en «salidas/<ID>.webp|png|jpg»
     * de la carpeta del curso (la saca scripts/alcance/salidas.mjs). Desde la web (sin carpeta) queda la que tenía.
     */
    private function stepResult(array $step): array
    {
        if ($this->assetsDir === null) {
            return [];
        }
        foreach (['webp', 'png', 'jpg'] as $ext) {
            $path = realpath($this->assetsDir.'/salidas/'.$step['code'].'.'.$ext);
            if ($path === false || ! str_starts_with($path, $this->assetsDir.DIRECTORY_SEPARATOR)) {
                continue;
            }
            if ($problem = PracticeReferences::check($path)) {
                $this->report->warning("{$step['where']}: la captura «salidas/{$step['code']}.{$ext}» {$problem}; queda la que tenía.");

                return [];
            }

            return ['result_image' => $this->dryRun ? 'practice-refs/(revisión)' : PracticeReferences::store($path)];
        }

        return [];
    }

    /** La imagen de la escena, si está en la carpeta del curso. Desde la web (sin carpeta) queda la que tenía. */
    private function stepImage(array $step, NodeStep $model): array
    {
        if ($this->assetsDir === null) {
            return [];
        }
        $wanted = (string) ($step['meta']['imagen'] ?? '');
        $root = $this->assetsDir;
        if (preg_match('~^([a-z0-9-]+)/([A-Za-z0-9-]+)$~', $wanted, $m)) {
            // La escena de otro curso (D106): «imagen: html/R00-N01-P1» es cursos/html/escenas/R00-N01-P1.webp.
            $root = dirname($this->assetsDir);
            $candidates = collect(['webp', 'jpg', 'jpeg', 'png'])->map(fn ($ext) => "{$m[1]}/escenas/{$m[2]}.{$ext}")->all();
        } elseif (str_contains($wanted, '.')) {
            $candidates = [$wanted];
        } else {
            $candidates = collect([$step['code'], Str::lower($step['code'])])
                ->crossJoin(['webp', 'jpg', 'jpeg', 'png'])->map(fn ($pair) => 'escenas/'.$pair[0].'.'.$pair[1])->all();
        }
        foreach ($candidates as $relative) {
            $path = realpath($root.'/'.ltrim($relative, '/'));
            if ($path === false || ! str_starts_with($path, $root.DIRECTORY_SEPARATOR)) {
                continue;
            }
            if ($problem = PracticeReferences::check($path)) {
                $this->report->warning("{$step['where']}: la imagen «{$relative}» {$problem}; queda la que tenía.");

                return [];
            }

            return ['image_path' => $this->dryRun ? 'practice-refs/(revisión)' : PracticeReferences::store($path)];
        }

        return [];
    }

    /**
     * «Cómo debe quedar» (D77) y «Así se ve» del ejemplo de un nodo: copia las capturas de la carpeta del curso al disco público. Sin carpeta
     * (desde la web, que sube solo los .md) o con una imagen que no sirve, quedan las que ya tenía.
     *
     * @param  array{mobile: string, desktop: string}  $columns  dónde va cada pantalla
     * @return array<string, ?string>
     */
    private function references(array $practice, Practice|Node $model, array $columns = ['mobile' => 'reference_mobile', 'desktop' => 'reference_desktop']): array
    {
        $wanted = $practice['references'] ?? [];
        if ($wanted === []) {
            return array_fill_keys($columns, null);
        }
        if ($this->assetsDir === null) {
            $this->report->warning("{$practice['where']}: {$practice['code']} tiene capturas («Cómo debe quedar»): desde la web no se suben; cargalas con `php artisan app:import-course` o desde el editor de la práctica.");

            return [];
        }

        $map = $columns;
        $columns = [];
        foreach ($map as $device => $column) {
            if (! isset($wanted[$device])) {
                $columns[$column] = null;

                continue;
            }
            $path = realpath($this->assetsDir.'/'.ltrim($wanted[$device], '/'));
            $problem = $path === false ? 'no se encuentra'
                : (! str_starts_with($path, $this->assetsDir.DIRECTORY_SEPARATOR) ? 'está fuera de la carpeta del curso' : PracticeReferences::check($path));
            if ($problem) {
                $this->report->warning("{$practice['where']}: {$practice['code']}: la captura «{$wanted[$device]}» {$problem}; queda la que tenía.");

                continue;
            }
            $columns[$column] = $this->dryRun ? 'practice-refs/(revisión)' : PracticeReferences::store($path);
            $this->report->count('capturas', $model->{$column} === $columns[$column] ? 'unchanged' : ($model->{$column} ? 'updated' : 'created'));
        }

        return $columns;
    }

    /**
     * Pruebas extra (D73): no tienen actividad de alumnos colgando, así que se reemplazan enteras
     * cuando cambian. Las que no tienen salida no se guardan (ya hubo aviso).
     */
    private function applyTests(Practice $practice, array $tests): void
    {
        $wanted = collect($tests)->filter(fn ($test) => $test['expected'] !== null)->values()
            ->map(fn ($test, $index) => ['position' => $index + 1, 'name' => Str::limit($test['name'] ?: 'Prueba '.($index + 1), 255, ''), 'input' => $test['input'], 'expected_output' => $test['expected']]);
        $current = $practice->tests()->get(['position', 'name', 'input', 'expected_output'])
            ->map(fn ($test) => ['position' => $test->position, 'name' => $test->name, 'input' => $test->input, 'expected_output' => $test->expected_output]);

        if ($wanted->all() === $current->all()) {
            $wanted->isNotEmpty() && $this->report->count('pruebas', 'unchanged');

            return;
        }
        $practice->tests()->delete();
        $practice->tests()->createMany($wanted->all());
        $this->report->count('pruebas', $current->isEmpty() ? 'created' : 'updated');
    }

    /** Segunda pasada: con todos los nodos creados, se enlaza cada uno con su padre. */
    private function applyParents(array $nodes, array $models): void
    {
        foreach ($nodes as $node) {
            $model = $models[$node['code']] ?? null;
            if (! $model || $model->isRoot()) {
                continue;
            }
            $parentCode = Str::upper(trim($node['meta']['padre'] ?? ''));
            if ($parentCode === '') {
                $this->report->error("{$node['where']}: el nodo {$node['code']} no tiene «padre».");

                continue;
            }
            $parent = $models[$parentCode] ?? Node::where('course_id', $this->course->id)->where('code', $parentCode)->first();
            if (! $parent) {
                $this->report->error("{$node['where']}: el padre {$parentCode} de {$node['code']} no existe.");

                continue;
            }
            if ($parent->id === $model->id) {
                $this->report->error("{$node['where']}: el nodo {$node['code']} no puede ser su propio padre.");

                continue;
            }
            $model->parent_id = $parent->id;
            if ($model->isDirty('parent_id')) {
                $model->save();
            }
        }
    }

    /**
     * Temas del universo ("temas: html.formularios, css.selectores", D70). Una clave que no está en
     * cursos/temas.md se guarda igual (el mapa la muestra como tema suelto) y se avisa.
     *
     * @return list<string>|null
     */
    private function topics(string $value, string $where, string $key): ?array
    {
        $topics = collect(preg_split('/[\s,;]+/', Str::lower($value), -1, PREG_SPLIT_NO_EMPTY))->unique()->values();
        foreach ($topics->reject(fn ($topic) => TopicCatalog::has($topic)) as $unknown) {
            $this->report->warning("{$where}: el tema «{$unknown}» de «{$key}» no está en cursos/temas.md.");
        }

        return $topics->isEmpty() ? null : $topics->all();
    }

    /** Requisitos extra ("requiere: R03-N02, R05-N01"), además del padre. */
    /**
     * D126: `requiere: c:R02-N07, ensamblador:R05-N10` en el meta del curso (el slug del otro curso y el código del nodo).
     * Sin la clave no se toca lo que esté cargado desde el admin; con la clave, queda exactamente esa lista.
     */
    private function applyPrerequisites(array $meta): void
    {
        if (! array_key_exists('requiere', $meta)) {
            return;
        }

        $ids = [];
        foreach (preg_split('/[\s,;]+/', (string) $meta['requiere'], -1, PREG_SPLIT_NO_EMPTY) as $item) {
            if (! preg_match('/^([a-z0-9]+(?:-[a-z0-9]+)*):([A-Za-z0-9-]+)$/', $item, $m)) {
                $this->report->error("# CURSO: el requisito «{$item}» no se entiende: va el curso y el nodo, por ejemplo «c:R02-N07».");

                continue;
            }
            if ($m[1] === $this->course->slug) {
                $this->report->error("# CURSO: el requisito «{$item}» es del mismo curso: para eso está «requiere» en el nodo.");

                continue;
            }
            $required = Node::whereHas('course', fn ($q) => $q->where('slug', $m[1]))->where('code', Str::upper($m[2]))->first();
            if (! $required) {
                $this->report->warning("# CURSO: el requisito «{$item}» no existe todavía (¿falta importar ese curso?). Se ignora; volvé a importar cuando esté.");

                continue;
            }
            $ids[] = $required->id;
        }

        $before = $this->course->prerequisites()->pluck('nodes.id')->sort()->values()->all();
        $after = collect($ids)->unique()->sort()->values()->all();
        if ($before !== $after) {
            $this->course->prerequisites()->sync($after);
            $this->report->count('requisitos de otros cursos', 'updated');
        }
    }

    private function applyRequirements(array $nodes, array $models): void
    {
        foreach ($nodes as $node) {
            $model = $models[$node['code']] ?? null;
            if (! $model) {
                continue;
            }
            $codes = collect(preg_split('/[\s,;]+/', (string) ($node['meta']['requiere'] ?? ''), -1, PREG_SPLIT_NO_EMPTY))
                ->map(fn ($code) => Str::upper($code))->unique();
            if ($model->isRoot() && $codes->isNotEmpty()) {
                $this->report->warning("{$node['where']}: el raíz no tiene requisitos; se ignora «requiere».");

                continue;
            }

            $ids = [];
            foreach ($codes as $code) {
                $required = $models[$code] ?? Node::where('course_id', $this->course->id)->where('code', $code)->first();
                if (! $required) {
                    $this->report->error("{$node['where']}: el requisito {$code} de {$node['code']} no existe.");

                    continue;
                }
                $ids[] = $required->id;
            }

            $before = $model->requirements()->pluck('nodes.id')->sort()->values()->all();
            $after = collect($ids)->reject(fn ($id) => $id === $model->parent_id)->sort()->values()->all();
            if ($before === $after) {
                continue;
            }
            // Sin validar ciclos acá: se revisa todo junto al final (padres + requisitos).
            $model->requirements()->sync($after);
            $this->report->count('requisitos', 'updated');
        }
    }

    /** Un nodo no puede depender de sí mismo, ni por padre ni por requisitos extra. */
    private function checkCycles(): void
    {
        $nodeIds = Node::where('course_id', $this->course->id)->pluck('id');
        $codes = Node::where('course_id', $this->course->id)->pluck('code', 'id');
        $edges = Node::where('course_id', $this->course->id)->whereNotNull('parent_id')->pluck('parent_id', 'id')
            ->map(fn ($parent) => [$parent])->all();
        foreach (DB::table('node_requirements')->whereIn('node_id', $nodeIds)->get() as $row) {
            $edges[$row->node_id][] = $row->required_node_id;
        }

        $state = []; // 1 = visitando, 2 = listo
        $visit = function (int $id) use (&$visit, &$state, $edges): ?int {
            $state[$id] = 1;
            foreach ($edges[$id] ?? [] as $next) {
                if (($state[$next] ?? 0) === 1) {
                    return $id;
                }
                if (($state[$next] ?? 0) === 0 && ($found = $visit($next)) !== null) {
                    return $found;
                }
            }
            $state[$id] = 2;

            return null;
        };

        foreach ($nodeIds as $id) {
            if (($state[$id] ?? 0) === 0 && ($found = $visit($id)) !== null) {
                $this->report->error('Los requisitos forman un ciclo en el nodo '.($codes[$found] ?? "#{$found}").'.');

                return;
            }
        }
    }

    /** Aviso si las obligatorias de un nodo no alcanzan para pagar a sus hijos. */
    private function checkEconomy(array $nodes, array $models): void
    {
        $earned = [];
        foreach ($nodes as $node) {
            $earned[$node['code']] = collect($node['practices'])
                ->filter(fn ($p) => isset($p['meta']['obligatoria']) ? self::yes($p['meta']['obligatoria']) : $p['required_default'])
                ->sum(fn ($p) => max(0, (int) ($p['meta']['monedas'] ?? $p['meta']['recompensa'] ?? 0)))
                // D111: las micro-misiones que pagan monedas del curso.
                + collect($node['steps'] ?? [])->sum(fn ($s) => preg_match('/monedas\s*(\d+)/i', (string) ($s['meta']['recompensa'] ?? ''), $m) ? (int) $m[1] : 0);
        }

        foreach ($nodes as $node) {
            $model = $models[$node['code']] ?? null;
            $parentCode = Str::upper(trim($node['meta']['padre'] ?? ''));
            if (! $model || $model->isRoot() || $model->price_currency_id || ! isset($earned[$parentCode])) {
                continue;
            }
            if ($earned[$parentCode] < $model->price) {
                $this->report->warning("Economía: las obligatorias de {$parentCode} pagan {$earned[$parentCode]} y {$node['code']} cuesta {$model->price}.");
            }
        }
    }

    private function reportLeftovers(array $data, array $models): void
    {
        $inFile = array_keys($models);
        $left = Node::where('course_id', $this->course->id)
            ->where(fn ($q) => $q->whereNull('code')->orWhereNotIn('code', $inFile))
            ->pluck('title');
        if ($left->isNotEmpty()) {
            $this->report->note('Nodos del curso que no están en el archivo (quedaron sin tocar): '.$left->implode(', ').'.');
        }
    }

    /** Guarda y cuenta si se creó, cambió o quedó igual. */
    private function save(string $entity, Model $model): void
    {
        $result = ! $model->exists ? 'created' : ($model->isDirty() ? 'updated' : 'unchanged');
        $model->save();
        $this->report->count($entity, $result);
    }

    private static function yes(mixed $value): bool
    {
        return in_array(CourseFileParser::normalize((string) $value), ['si', 'yes', 'true', '1', 'verdadero'], true);
    }
}
