<?php

namespace App\Enums;

enum SecurityIncidentKind: string
{
    /** La caja del navegador frenó algo que intentó el programa (la red, otro worker, el almacenamiento). */
    case Blocked = 'blocked';
    /** Se guardó código con órdenes que buscan salir de la caja (CodeScanner). */
    case SuspiciousCode = 'suspicious_code';

    public function label(): string
    {
        return match ($this) {
            self::Blocked => 'Intento bloqueado al ejecutar',
            self::SuspiciousCode => 'Código sospechoso guardado',
        };
    }
}
