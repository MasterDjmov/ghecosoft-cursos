<?php

namespace App\Services;

use App\Enums\Role;
use App\Enums\SecurityIncidentKind;
use App\Models\SecurityIncident;
use App\Models\User;
use App\Notifications\PlatformNotification;
use App\Support\CodeScanner;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * La guardia de seguridad (2026-12-18, docs/SEGURIDAD.md): registra lo que la caja del navegador frenó y el código
 * guardado con órdenes peligrosas, con la cuenta, la hora, la IP, la página y el código, y avisa a los
 * administradores (campanita y mail), a lo sumo una vez cada 10 minutos por cuenta y tipo.
 *
 * Un aviso de la caja es «alta» si quien ejecutaba era del staff: era código de otro (una entrega, una consulta) que
 * intentó usar su sesión. Si era el propio alumno, «media»: solo pudo haber probado en su propia cuenta.
 */
class SecurityWatch
{
    public const NOTIFY_EVERY_SECONDS = 600;

    /** Lo que avisó la caja del navegador al ejecutar (security-report.js → SecurityReportController). */
    public function blocked(User $runner, string $language, string $api, ?string $page, ?string $code): SecurityIncident
    {
        return $this->record($runner, SecurityIncidentKind::Blocked, $runner->isStaff() ? 'alta' : 'media', $language,
            "El programa intentó usar «{$api}» y la caja lo bloqueó".($runner->isStaff() ? ' (lo estaba ejecutando el staff: era código de otra persona)' : ''),
            $page, $code, null);
    }

    /**
     * Revisa el código que se guarda; si encuentra algo, lo registra y devuelve el incidente.
     */
    public function inspect(User $author, ?string $language, ?string $code, ?Model $subject = null, ?string $page = null): ?SecurityIncident
    {
        $findings = CodeScanner::scan($language, $code);
        // El mismo código de la misma cuenta, una vez por hora (un alumno que reintenta no llena la lista).
        if ($findings === [] || ! Cache::add('security-code:'.$author->id.':'.md5((string) $code), true, 3600)) {
            return null;
        }
        $severity = collect($findings)->contains('severity', 'alta') ? 'alta' : 'media';
        $detail = collect($findings)->map(fn (array $f) => "{$f['detail']} (línea {$f['line']}: {$f['excerpt']})")->implode(' · ');

        return $this->record($author, SecurityIncidentKind::SuspiciousCode, $severity, $language, $detail, $page, $code, $subject);
    }

    private function record(User $user, SecurityIncidentKind $kind, string $severity, ?string $language, string $detail, ?string $page, ?string $code, ?Model $subject): SecurityIncident
    {
        $request = app()->bound('request') ? request() : null;
        $incident = SecurityIncident::create([
            'user_id' => $user->id,
            'kind' => $kind,
            'severity' => $severity,
            'language' => $language ? Str::limit($language, 30, '') : null,
            'detail' => Str::limit($detail, 250),
            'page' => $page ? Str::limit($page, 255, '') : null,
            'subject_type' => $subject?->getMorphClass(),
            'subject_id' => $subject?->getKey(),
            'code_excerpt' => $code ? Str::limit($code, 20000, '') : null,
            'ip' => $request?->ip(),
            'user_agent' => $request ? Str::limit((string) $request->userAgent(), 250, '') : null,
        ]);
        Log::warning('Seguridad: '.$kind->label(), ['incident' => $incident->id, 'user' => $user->id, 'username' => $user->username, 'severity' => $severity, 'detail' => $incident->detail, 'page' => $page, 'ip' => $incident->ip]);
        $this->notifyAdmins($incident, $user);

        return $incident;
    }

    private function notifyAdmins(SecurityIncident $incident, User $user): void
    {
        if (! Cache::add("security-notify:{$user->id}:{$incident->kind->value}", true, self::NOTIFY_EVERY_SECONDS)) {
            return;
        }
        $who = $user->name.' ('.$user->username.', '.$user->role->label().')';
        $body = "{$who} · {$incident->created_at->format('d/m/Y H:i')} · IP {$incident->ip}\n{$incident->detail}".($incident->page ? "\nPágina: {$incident->page}" : '');
        foreach (User::where('role', Role::Admin)->get() as $admin) {
            $admin->notify(new PlatformNotification(
                kind: 'security.incident',
                title: ($incident->isHigh() ? 'Seguridad (alta): ' : 'Seguridad: ').$incident->kind->label(),
                body: $body,
                url: route('admin.security'),
                icon: 'shield-exclamation',
                action: 'Ver el incidente',
            ));
        }
    }
}
