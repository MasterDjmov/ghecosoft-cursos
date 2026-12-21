<?php

/*
 * D112: datos de las páginas legales (Términos, Privacidad, arrepentimiento y baja).
 * Al cambiar un texto que el alumno acepta, subir la versión: queda guardada en cada cuenta.
 */
return [
    'version' => '2026-10-29',
    'owner' => env('LEGAL_OWNER', 'GhecoSoft-Code'),
    'owner_id' => env('LEGAL_OWNER_ID'), // CUIT del titular, si se quiere mostrar
    'email' => env('LEGAL_EMAIL', 'contacto@lariojaclick.ar'),
    // El teléfono que va en el mensaje que se le propone al docente para las cuentas nuevas (StudentAccounts::contactBody).
    'contact_phone' => env('CONTACT_PHONE', '3804533543 (Leo Loyola)'),
    'city' => 'La Rioja, Argentina',
    'withdrawal_days' => 10,
];
