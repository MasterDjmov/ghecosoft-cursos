<?php

use App\Livewire\Admin\Settings;
use App\Livewire\Student\Worlds;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\PlatformNotification;
use Illuminate\Support\Facades\Notification;
use Livewire\Livewire;

$data = fn (array $overrides = []) => [
    'name' => 'Joel', 'last_name' => 'Cardozo', 'username' => 'joel_c', 'email' => 'joel@example.com',
    'password' => 'Secreta123', 'password_confirmation' => 'Secreta123', 'terms' => '1', 'birth_date' => '2000-05-10',
    ...$overrides,
];

test('D130: al registrarse le llega la bienvenida del profe a la campanita y al mail, con su WhatsApp', function () use ($data) {
    Notification::fake();
    Setting::put('whatsapp_number', '+54 9 380 412-3456');
    Setting::put('newcomer_welcome', "¡Hola, {nombre}!\n\nProbá los cursos gratis.");

    $this->post(route('register.store'), $data())->assertSessionHasNoErrors();

    $user = User::where('username', 'joel_c')->firstOrFail();
    expect($user->show_welcome)->toBeTrue();
    Notification::assertSentTo($user, PlatformNotification::class, function ($n) use ($user) {
        $mail = $n->toMail($user);

        return $n->kind === 'user.welcome'
            && str_starts_with($n->body, "¡Hola, Joel!\n\nProbá los cursos gratis.")
            && str_contains($n->body, 'https://wa.me/5493804123456')
            && $n->url === route('student.worlds')
            && $mail->actionText === 'Elegí un curso para probar'
            && in_array('Probá los cursos gratis.', $mail->introLines, true);
    });
});

test('D130: sin texto en Configuración, va el de ejemplo; sin mail, queda en la campanita', function () use ($data) {
    Notification::fake();

    $this->post(route('register.store'), $data(['email' => null]))->assertSessionHasNoErrors();

    $user = User::where('username', 'joel_c')->firstOrFail();
    Notification::assertSentTo($user, PlatformNotification::class,
        fn ($n) => $n->kind === 'user.welcome' && str_contains($n->body, '¡Hola, Joel!') && $n->via($user) === ['database']);
});

test('D130: la tarjeta de bienvenida se ve una vez y se cierra; las cuentas que no se registraron solas no la ven', function () {
    $newcomer = User::factory()->create(['name' => 'Joel']);
    $newcomer->forceFill(['show_welcome' => true])->save();

    Livewire::actingAs($newcomer)->test(Worlds::class)
        ->assertSeeHtml('data-test="welcome-card"')
        ->assertSee('¡Hola, Joel!')
        ->call('dismissWelcome')
        ->assertDontSeeHtml('data-test="welcome-card"');
    expect($newcomer->fresh()->show_welcome)->toBeFalse();

    Livewire::actingAs(User::factory()->create())->test(Worlds::class)->assertDontSeeHtml('data-test="welcome-card"');
});

test('D130: el administrador escribe la bienvenida en Configuración', function () {
    Livewire::actingAs(User::factory()->admin()->create())->test(Settings::class)
        ->assertSeeHtml('data-test="newcomer-welcome"')
        ->set('newcomer_welcome', 'Hola, {nombre}: bienvenida.')
        ->call('save')
        ->assertHasNoErrors();

    expect(Setting::get('newcomer_welcome'))->toBe('Hola, {nombre}: bienvenida.');
});

test('el alumno ve cómo escribirle al profe en todas las páginas, y el docente no (D146)', function () {
    Setting::put('whatsapp_number', '+54 9 380 412-3456');
    $student = User::factory()->create(['name' => 'Kira', 'last_name' => 'Pérez']);

    $this->actingAs($student)->get(route('student.worlds'))->assertOk()
        ->assertSee('data-test="contact-icon-whatsapp"', false)
        ->assertSee('https://wa.me/5493804123456?text=Hola%20profe%2C%20soy%20Kira', false)
        ->assertSee('mailto:'.config('legal.email'), false);

    Setting::put('whatsapp_number', '');
    $this->get(route('student.worlds'))
        ->assertDontSee('data-test="contact-icon-whatsapp"', false)
        ->assertSee('data-test="contact-icon-email"', false);

    $this->actingAs(User::factory()->admin()->create())->get(route('admin.dashboard'))
        ->assertDontSee('data-test="contact-icons"', false);
});
