// El Node de la caja (D142): los módulos que el alumno puede importar. Lo arma scripts/build-node-toolchain.mjs en
// public/toolchains/node/ (lo corre deploy.sh). Al cambiar un módulo o su versión, subir NODE_VERSION.
export const NODE_VERSION = '1';
export const NODE_BASE = '/toolchains/node';

/** Los módulos de Node: se importan con «node:» o sin él. El valor, su archivo en resources/node-caja/node/. */
export const NODE_BUILTINS = {
    http: 'http', fs: 'fs', 'fs/promises': 'fs-promises', path: 'path', url: 'url', util: 'util', os: 'os', crypto: 'crypto', events: 'events', stream: 'stream',
    buffer: 'buffer', process: 'process', assert: 'assert', 'assert/strict': 'assert', test: 'test', 'timers/promises': 'timers-promises',
    'readline/promises': 'readline', readline: 'readline',
};

/** Los paquetes de npm del curso (bcrypt es bcryptjs: el mismo hash, sin compilar nada). */
export const NODE_PACKAGES = {
    express: 'express', cors: 'cors', 'express-validator': 'express-validator', jsonwebtoken: 'jsonwebtoken', passport: 'passport', 'passport-jwt': 'passport-jwt',
    bcrypt: 'bcryptjs', bcryptjs: 'bcryptjs', helmet: 'helmet', 'express-rate-limit': 'express-rate-limit',
};

/** La base de datos va aparte (unos 500 KB): se baja solo si el código la importa. */
export const NODE_SQL = ['mysql2/promise', 'mysql2'];
