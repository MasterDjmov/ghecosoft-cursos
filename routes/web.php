<?php

use App\Http\Controllers\Admin\CourseScopeController;
use App\Http\Controllers\CvController;
use App\Http\Controllers\Files\GuardianAuthorizationController;
use App\Http\Controllers\Files\NodeResourceController;
use App\Http\Controllers\Files\ReceiptController;
use App\Http\Controllers\Files\SubmissionFileController;
use App\Http\Controllers\JavaRunnerDownloadController;
use App\Http\Controllers\LandingController;
use App\Http\Controllers\MuteAnnouncementsController;
use App\Http\Controllers\SecurityReportController;
use App\Livewire\Admin\Authorizations;
use App\Livewire\Admin\Badges;
use App\Livewire\Admin\Characters;
use App\Livewire\Admin\CohortBoard;
use App\Livewire\Admin\ConsumerRequests;
use App\Livewire\Admin\Courses;
use App\Livewire\Admin\Dashboard as AdminDashboard;
use App\Livewire\Admin\Glossary;
use App\Livewire\Admin\Items as AdminItems;
use App\Livewire\Admin\Levels;
use App\Livewire\Admin\Messages;
use App\Livewire\Admin\Nodes;
use App\Livewire\Admin\Requests;
use App\Livewire\Admin\Scenes;
use App\Livewire\Admin\Security as AdminSecurity;
use App\Livewire\Admin\Settings;
use App\Livewire\Admin\Statistics;
use App\Livewire\Admin\Story as StoryRoom;
use App\Livewire\Admin\Students;
use App\Livewire\Admin\Submissions;
use App\Livewire\Admin\Syllabus;
use App\Livewire\Admin\Universe;
use App\Livewire\Legal\ConsumerRequestForm;
use App\Livewire\Student\AsciiTool;
use App\Livewire\Student\AsmTool;
use App\Livewire\Student\CalculatorTool;
use App\Livewire\Student\Chronicles as StudentChronicles;
use App\Livewire\Student\CourseDetail;
use App\Livewire\Student\CourseTree;
use App\Livewire\Student\Encyclopedia as StudentEncyclopedia;
use App\Livewire\Student\Expeditions;
use App\Livewire\Student\GameTool;
use App\Livewire\Student\GitTool;
use App\Livewire\Student\Grimoire;
use App\Livewire\Student\Hero;
use App\Livewire\Student\Heroes;
use App\Livewire\Student\HttpTool;
use App\Livewire\Student\Inventory as StudentInventory;
use App\Livewire\Student\JavaRunner as StudentJavaRunner;
use App\Livewire\Student\JsTool;
use App\Livewire\Student\Mission;
use App\Livewire\Student\NodeTool;
use App\Livewire\Student\NodeView;
use App\Livewire\Student\PracticeTool;
use App\Livewire\Student\RankingBoard;
use App\Livewire\Student\ReactTool;
use App\Livewire\Student\References;
use App\Livewire\Student\SavedPractices;
use App\Livewire\Student\Shop;
use App\Livewire\Student\Stables;
use App\Livewire\Student\Universe as StudentUniverse;
use App\Livewire\Student\Workshop as StudentWorkshop;
use App\Livewire\Student\Worlds;
use App\Livewire\Student\X86Tool;
use Illuminate\Support\Facades\Route;

// Portada pública (a quien ya entró lo manda a su inicio).
Route::get('/', LandingController::class)->middleware('throttle:120,1')->name('landing');

// CV público (opt-in del alumno). Sin login.
Route::get('cv/{slug}', [CvController::class, 'show'])->middleware('throttle:60,1')->name('cv.show');
Route::post('cv/{slug}', [CvController::class, 'unlock'])->middleware('throttle:20,1')->name('cv.unlock');
Route::get('cv/{slug}/arbol/{course:slug}', [CvController::class, 'tree'])->middleware('throttle:60,1')->name('cv.tree');

// D112: legales y botones de Defensa del Consumidor, sin login.
Route::view('terminos', 'legal.terms')->name('legal.terms');
Route::view('privacidad', 'legal.privacy')->name('legal.privacy');
Route::view('autorizacion', 'legal.guardian-authorization')->name('legal.guardian');
Route::livewire('arrepentimiento', ConsumerRequestForm::class)->middleware('throttle:60,1')->name('legal.withdrawal');
Route::livewire('baja', ConsumerRequestForm::class)->middleware('throttle:60,1')->name('legal.cancellation');
// D113: baja de los mails «Avisame», con el link firmado del mail.
Route::get('avisos/baja/{user}', [MuteAnnouncementsController::class, 'show'])->middleware(['signed', 'throttle:60,1'])->name('announcements.mute');
Route::post('avisos/baja/{user}', [MuteAnnouncementsController::class, 'store'])->middleware(['signed', 'throttle:60,1']);
// Seguridad (2026-12-18): lo que la caja de un ejecutor bloqueó (security-report.js → SecurityWatch).
Route::post('seguridad/intento', SecurityReportController::class)->middleware(['auth', 'throttle:30,1'])->name('security.report');

Route::middleware(['auth', 'password.changed'])->group(function () {
    // Destino después de entrar: cada rol a su inicio.
    Route::get('inicio', fn () => match (true) {
        auth()->user()->isAdmin() => redirect()->route('admin.dashboard'),
        auth()->user()->isTeacher() => redirect()->route('admin.submissions.index'),
        default => redirect()->route('student.worlds'),
    })->name('home');

    Route::livewire('mundos', Worlds::class)->name('student.worlds');
    // Un curso en mantenimiento (D86) no deja entrar a sus alumnos.
    Route::middleware('course.open')->group(function () {
        Route::livewire('cursos/{course}', CourseDetail::class)->name('student.course');
        Route::livewire('cursos/{course}/arbol', CourseTree::class)->name('student.tree');
        Route::livewire('cursos/{course}/nodos/{node}', NodeView::class)->name('student.node');
        Route::livewire('cursos/{course}/nodos/{node}/mision/{practice}', Mission::class)->name('student.mission');
        Route::livewire('cursos/{course}/heroe', Hero::class)->name('student.hero');
        Route::livewire('cursos/{course}/tienda', Shop::class)->name('student.shop');
        Route::livewire('cursos/{course}/expediciones', Expeditions::class)->name('student.expeditions');
    });
    Route::livewire('ranking', RankingBoard::class)->name('student.ranking');
    Route::livewire('universo', StudentUniverse::class)->name('student.universe');
    Route::livewire('cronicas', StudentChronicles::class)->name('student.chronicles');
    // El juego (D89): los protagonistas y el grimorio.
    Route::livewire('heroes', Heroes::class)->name('student.heroes');
    Route::livewire('grimorio', Grimoire::class)->name('student.grimoire');
    // D127: los links y textos para saber más de cada nodo terminado.
    Route::livewire('referencias', References::class)->name('student.references');
    // La Gran Enciclopedia del Código (D104): para todos los alumnos, también los que solo prueban.
    Route::livewire('enciclopedia', StudentEncyclopedia::class)->name('student.encyclopedia');
    Route::livewire('mochila', StudentInventory::class)->name('student.inventory');
    Route::livewire('taller', StudentWorkshop::class)->name('student.workshop');
    Route::livewire('establos', Stables::class)->name('student.stables');
    // El menú lleva al mapa del mundo del último héroe (si tiene mapa) o al primer mundo con mapa: cualquier héroe
    // puede explorar cualquier mapa (cursos en paralelo). Sin héroes, a Mis héroes.
    Route::get('expediciones', function (App\Services\Expeditions $expeditions) {
        $heroes = App\Models\Hero::with('course')->where('user_id', auth()->id())->latest('updated_at')->get();
        $world = $heroes->map(fn ($hero) => $hero->course)->first(fn ($course) => $expeditions->world($course) !== null)
            ?? ($heroes->isNotEmpty() ? $expeditions->worlds()->first() : null);

        return $world ? redirect()->route('student.expeditions', $world) : redirect()->route('student.heroes');
    })->name('student.expeditions.home');
    Route::livewire('herramientas/calculadora', CalculatorTool::class)->name('student.calculator');
    Route::livewire('herramientas/tabla-ascii', AsciiTool::class)->name('student.ascii');
    Route::livewire('herramientas/codigos-http', HttpTool::class)->name('student.http');
    Route::livewire('herramientas/ejecutor-java', StudentJavaRunner::class)->name('student.java-runner');
    Route::livewire('herramientas/golem-8086', AsmTool::class)->name('student.asm-tool');
    Route::livewire('herramientas/la-forja', X86Tool::class)->name('student.x86-tool');
    Route::livewire('herramientas/caja-de-la-feria', JsTool::class)->name('student.js-tool');
    Route::livewire('herramientas/taller-de-vex', ReactTool::class)->name('student.react-tool');
    Route::livewire('herramientas/la-central', NodeTool::class)->name('student.node-tool');
    Route::livewire('herramientas/encuadernadora', GitTool::class)->name('student.git-tool');
    Route::livewire('herramientas/arcadia', GameTool::class)->name('student.game-tool');
    Route::livewire('herramientas/practicar/{language}', PracticeTool::class)->name('student.practice-tool');
    Route::livewire('herramientas/mis-practicas', SavedPractices::class)->name('student.saved-practices');
    Route::get('herramientas/ejecutor-java/descargar', JavaRunnerDownloadController::class)->middleware('throttle:20,1')->name('student.java-runner.download');
    Route::livewire('ranking/{course}', RankingBoard::class)->name('student.ranking.course');

    // Descargas del disco privado: cada controlador llama a authorize().
    Route::get('archivos/recursos/{resource}', NodeResourceController::class)->name('files.resource');
    Route::get('archivos/comprobantes/{request}', ReceiptController::class)->name('files.receipt');
    Route::get('archivos/entregas/{submission}', SubmissionFileController::class)->name('files.submission');
    Route::get('archivos/autorizaciones/{authorization}', GuardianAuthorizationController::class)->name('files.authorization');
});

// Solo el administrador: pagos, contenido, juego y configuración.
Route::middleware(['auth', 'password.changed', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::livewire('/', AdminDashboard::class)->name('dashboard');
    Route::livewire('solicitudes', Requests::class)->name('requests');
    Route::livewire('configuracion', Settings::class)->name('settings');

    Route::livewire('autorizaciones', Authorizations::class)->name('authorizations');
    Route::livewire('arrepentimientos', ConsumerRequests::class)->name('consumer-requests');
    Route::livewire('alumnos/nuevo', Students\Create::class)->name('students.create');

    Route::livewire('cursos', Courses\Index::class)->name('courses.index');
    Route::livewire('universo', Universe::class)->name('universe');
    Route::livewire('cursos/nuevo', Courses\Form::class)->name('courses.create');
    Route::livewire('cursos/importar', Courses\Import::class)->name('courses.import');
    Route::livewire('cursos/{course}/editar', Courses\Form::class)->name('courses.edit');
    Route::livewire('cursos/{course}/arbol', Courses\Tree::class)->name('courses.tree');
    Route::get('cursos/{course}/alcance', CourseScopeController::class)->name('courses.scope');
    Route::livewire('cursos/{course}/nodos/{node}', Nodes\Edit::class)->name('nodes.edit');

    Route::livewire('diccionario', Glossary::class)->name('glossary');
    Route::livewire('historia', StoryRoom::class)->name('story');
    Route::livewire('historia/escenas', Scenes::class)->name('scenes');
    Route::livewire('historia/personajes', Characters::class)->name('characters');
    Route::livewire('juego/items', AdminItems::class)->name('items');
    Route::livewire('niveles', Levels::class)->name('levels');
    Route::livewire('insignias', Badges::class)->name('badges');
    Route::livewire('seguridad', AdminSecurity::class)->name('security');
});

// Administrador y docentes (D72): cada pantalla muestra al docente solo lo de sus comisiones (TeacherScope).
Route::middleware(['auth', 'password.changed', 'role:admin,teacher'])->prefix('admin')->name('admin.')->group(function () {
    Route::livewire('entregas', Submissions\Index::class)->name('submissions.index');
    Route::get('entregas/siguiente', fn () => ($next = Submissions\Show::nextPending())
        ? redirect()->route('admin.submissions.show', $next)
        : redirect()->route('admin.submissions.index'))->name('submissions.next');
    Route::livewire('entregas/{submission}', Submissions\Show::class)->name('submissions.show');

    Route::livewire('mensajes', Messages::class)->name('messages');
    Route::livewire('comisiones', CohortBoard::class)->name('cohorts');
    Route::livewire('cursos/{course}/temario', Syllabus::class)->name('syllabus');
    Route::livewire('alumnos', Students\Index::class)->name('students.index');
    Route::livewire('alumnos/demorados', Students\Delayed::class)->name('students.delayed');
    Route::livewire('estadisticas', Statistics::class)->name('statistics');
    Route::livewire('alumnos/{user:username}', Students\Show::class)->name('students.show');
    Route::livewire('alumnos/{user:username}/arbol/{course}', Students\Tree::class)->name('students.tree');
});

require __DIR__.'/settings.php';
