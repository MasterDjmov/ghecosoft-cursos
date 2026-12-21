<?php

namespace App\Support;

use App\Models\Setting;
use App\Models\User;

/**
 * D130: la bienvenida de una cuenta que se registró sola. El texto lo escribe el docente en Configuración (con
 * {nombre}); le llega a la campanita y al mail al registrarse, y lo ve una vez en una tarjeta al entrar.
 */
class Welcome
{
    public const DEFAULT_TEXT = "¡Hola, {nombre}! Qué bueno que llegaste. Cualquier duda con la plataforma, consultame.\n\n"
        .'Podés visitar todos los cursos y probar sus primeros niveles gratis. Después se abona según lo que necesites: '
        .'la plataforma sola o la plataforma con asesoramiento conmigo.';

    /** El texto con el nombre de la persona (sin markdown: se muestra como texto). */
    public static function text(User $user): string
    {
        $text = trim((string) Setting::get('newcomer_welcome', '')) ?: self::DEFAULT_TEXT;

        return str_replace('{nombre}', $user->name, $text);
    }

    /** El WhatsApp del profe (Configuración), con un mensaje para empezar; null si no hay número. */
    public static function whatsappUrl(User $user, ?string $message = null): ?string
    {
        $number = preg_replace('/\D+/', '', (string) Setting::get('whatsapp_number'));
        if ($number === '') {
            return null;
        }

        return 'https://wa.me/'.$number.'?text='.rawurlencode($message ?? 'Hola profe, soy '.$user->fullName().' (@'.$user->username.'). Me registré en '.config('app.name').'.');
    }
}
