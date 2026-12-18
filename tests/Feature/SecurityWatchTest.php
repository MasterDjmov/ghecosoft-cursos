<?php

use App\Livewire\Admin\Security;
use App\Models\SecurityIncident;
use App\Models\Submission;
use App\Models\User;
use App\Notifications\PlatformNotification;
use App\Services\PracticeSubmitter;
use App\Services\SecurityWatch;
use App\Support\CodeScanner;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Notification;
use Livewire\Livewire;

/* Seguridad (2026-12-18, docs/SEGURIDAD.md): lo que la caja bloquea y el código peligroso que se guarda quedan
   registrados y le llegan al administrador. */

beforeEach(function () {
    Notification::fake();
    Cache::flush();
    $this->admin = User::factory()->admin()->create();
});

test('el revisor marca las órdenes para salir de la caja y no lo que enseñan los cursos', function () {
    expect(CodeScanner::scan('python', "import js\njs.fetch('/admin')"))->toHaveCount(1)
        ->and(CodeScanner::scan('python', "from pyodide.http import pyfetch\nawait pyfetch('/admin')")[0]['severity'])->toBe('alta')
        ->and(CodeScanner::scan('python', "import os\nprint(os.getcwd())\nnombre = input()"))->toBe([])
        ->and(CodeScanner::scan('java', 'Runtime.getRuntime().exec("rm -rf ~");')[0]['severity'])->toBe('alta')
        ->and(CodeScanner::scan('java', 'String h = System.getProperty("user.home") + "/.ssh/id_rsa";'))->not->toBe([])
        ->and(CodeScanner::scan('java', 'java.net.URI uri = java.net.URI.create("x");'))->toBe([])
        ->and(CodeScanner::scan('php', '<?php echo shell_exec("ls");')[0]['severity'])->toBe('alta')
        ->and(CodeScanner::scan('php', '<?php $db->exec("CREATE TABLE t (id INT)"); $sql = "SELECT `id` FROM t";'))->toBe([])
        ->and(CodeScanner::scan('csharp', 'var w = JSHost.GlobalThis;')[0]['severity'])->toBe('alta')
        ->and(CodeScanner::scan('c', 'system("pause");'))->toBe([])
        ->and(CodeScanner::scan('javascript', "fetch('/puerto/faroles')"))->toBe([])
        ->and(CodeScanner::scan('python', 'import js')[0]['line'])->toBe(1);
});

test('la caja avisa: queda registrado con la cuenta, la página, la IP y el código, y le llega al admin', function () {
    $student = User::factory()->create();

    $this->actingAs($student)->postJson(route('security.report'), [
        'language' => 'python', 'api' => 'fetch', 'page' => '/herramientas/practicar', 'code' => "import js\njs.fetch('/admin')",
    ])->assertOk();

    $incident = SecurityIncident::sole();
    expect($incident->user_id)->toBe($student->id)
        ->and($incident->severity)->toBe('media')
        ->and($incident->detail)->toContain('fetch')
        ->and($incident->page)->toBe('/herramientas/practicar')
        ->and($incident->ip)->not->toBeNull()
        ->and($incident->code_excerpt)->toContain('js.fetch');
    Notification::assertSentTo($this->admin, PlatformNotification::class, fn ($n) => $n->kind === 'security.incident' && str_contains($n->body, $student->username));
});

test('si el que ejecutaba era del staff, es grave: era código de otra persona usando su sesión', function () {
    $this->actingAs($this->admin)->postJson(route('security.report'), ['language' => 'python', 'api' => 'fetch', 'page' => '/admin/entregas/3'])->assertOk();

    expect(SecurityIncident::sole()->severity)->toBe('alta');
    Notification::assertSentTo($this->admin, PlatformNotification::class, fn ($n) => str_contains($n->title, '(alta)'));
});

test('el aviso al admin no se repite más de una vez cada diez minutos por cuenta, pero todo queda registrado', function () {
    $student = User::factory()->create();
    $watch = app(SecurityWatch::class);
    $watch->blocked($student, 'python', 'fetch', null, null);
    $watch->blocked($student, 'python', 'XMLHttpRequest', null, null);

    expect(SecurityIncident::count())->toBe(2);
    Notification::assertSentToTimes($this->admin, PlatformNotification::class, 1);
});

test('una entrega con código peligroso queda registrada con la entrega', function () {
    $made = makeCourse();
    $student = studentWithRootOpen($made);

    $submission = app(PracticeSubmitter::class)->submit($student, $made['root']->practices()->first(), "import js\nprint(js.document)");

    $incident = SecurityIncident::sole();
    expect($incident->kind->value)->toBe('suspicious_code')
        ->and($incident->severity)->toBe('alta')
        ->and($incident->subject_type)->toBe((new Submission)->getMorphClass())
        ->and($incident->subject_id)->toBe($submission->id)
        ->and($incident->detail)->toContain('línea 1');
});

test('una entrega normal no deja nada', function () {
    $made = makeCourse();
    $student = studentWithRootOpen($made);
    app(PracticeSubmitter::class)->submit($student, $made['root']->practices()->first(), 'print("hola")');

    expect(SecurityIncident::count())->toBe(0);
    Notification::assertNotSentTo($this->admin, PlatformNotification::class, fn ($n) => $n->kind === 'security.incident');
});

test('el mismo código de la misma cuenta se registra una sola vez por hora', function () {
    $student = User::factory()->create();
    $watch = app(SecurityWatch::class);
    $watch->inspect($student, 'python', 'import js');
    $watch->inspect($student, 'python', 'import js');
    $watch->inspect($student, 'python', "import js\nprint(1)");

    expect(SecurityIncident::count())->toBe(2);
});

test('la ruta de avisos pide sesión y valida lo que llega', function () {
    $this->postJson(route('security.report'), ['language' => 'python', 'api' => 'fetch'])->assertUnauthorized();
    $this->actingAs(User::factory()->create())->postJson(route('security.report'), ['language' => 'python'])->assertUnprocessable();

    expect(SecurityIncident::count())->toBe(0);
});

test('solo el administrador ve Seguridad; ahí se marca revisado y se pausa la cuenta', function () {
    $student = User::factory()->create();
    $incident = app(SecurityWatch::class)->blocked($student, 'python', 'fetch', '/x', 'import js');

    $this->actingAs($student)->get(route('admin.security'))->assertRedirect(route('home'));
    $this->actingAs(User::factory()->teacher()->create())->get(route('admin.security'))->assertRedirect(route('home'));
    $this->actingAs($this->admin)->get(route('admin.security'))->assertOk()->assertSee($student->username)->assertSee('import js');

    Livewire::actingAs($this->admin)->test(Security::class)
        ->call('pause', $incident->id)
        ->call('review', $incident->id);

    expect($student->fresh()->blocked_at)->not->toBeNull()
        ->and($incident->fresh()->reviewed_at)->not->toBeNull();
});

test('desde Seguridad no se pausa a un administrador', function () {
    $other = User::factory()->admin()->create();
    $incident = app(SecurityWatch::class)->blocked($other, 'python', 'fetch', null, null);

    Livewire::actingAs($this->admin)->test(Security::class)->call('pause', $incident->id);

    expect($other->fresh()->blocked_at)->toBeNull();
});
