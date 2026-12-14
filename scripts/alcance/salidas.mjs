// Las capturas de lo que sale al resolver las micro-misiones de muestra del alcance (D136, fase 2): corre la «Solución»
// de cada una y fotografía el resultado: la ventana del juego (Videojuegos, con el robot de Arcadia) o la página que
// arma el programa (JavaScript, TypeScript y React, en la misma caja que usa el alumno). Las guarda en
// cursos/<curso>/salidas/<ID>.webp; al reimportar el curso, el alcance las muestra en «Así queda».
//   node scripts/alcance/salidas.mjs cursos/videojuegos|cursos/javascript|cursos/typescript|cursos/react [--todas] [ID …]
// Sin ID, las muestras del alcance que todavía no tienen captura (php artisan app:course-scope <curso> --faltan); con
// --todas, también las que ya tienen. En Videojuegos, «R03-N07-P4@300» saca la foto en el cuadro 300 (para un juego
// que tarda en terminar). Los programas de JavaScript y TypeScript que solo escriben en la consola no
// llevan captura: el alcance muestra su consola. Videojuegos necesita la plataforma local en el puerto 8123.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const folderArg = args.find((a) => !a.startsWith('--') && a.includes('/'));
if (!folderArg) {
    console.error('Uso: node scripts/alcance/salidas.mjs cursos/<curso> [--todas] [ID …]');
    process.exit(1);
}
const folder = path.resolve(folderArg);
const slug = path.basename(folder);
const out = path.join(folder, 'salidas');
fs.mkdirSync(out, { recursive: true });
const WIDTH = 800;

let codes = args.filter((a) => /^[A-Z]\d{2}-/.test(a));
if (!codes.length) {
    codes = execFileSync('php', ['artisan', 'app:course-scope', slug, ...(args.includes('--todas') ? [] : ['--faltan'])], { cwd: ROOT, encoding: 'utf8' })
        .split('\n').map((l) => l.trim()).filter(Boolean);
}
if (!codes.length) {
    console.log('No falta ninguna captura.');
    process.exit(0);
}

const header = fs.existsSync(path.join(folder, '00-curso.md')) ? fs.readFileSync(path.join(folder, '00-curso.md'), 'utf8') : '';
const typescript = /^lenguaje:\s*typescript\s*$/m.test(header);
const react = /^lenguaje:\s*react\s*$/m.test(header);

/**
 * PNG → WebP de hasta WIDTH píxeles de ancho (con ImageMagick). Con `trim`, recorta el fondo que sobra alrededor de la
 * página (del color de la esquina) y le deja un margen.
 */
const toWebp = (png, code, trim = false) => {
    const file = path.join(out, `${code}.webp`);
    const corner = trim ? execFileSync('convert', [png, '-format', '%[pixel:p{0,0}]', 'info:'], { encoding: 'utf8' }).trim() : null;
    execFileSync('convert', [png, ...(trim ? ['-fuzz', '4%', '-trim', '+repage', '-bordercolor', corner, '-border', '28'] : []), '-resize', `${WIDTH}x>`, '-quality', '82', file]);
    return file;
};

let made = 0;
let bad = 0;

if (slug === 'videojuegos') {
    // El robot de Arcadia juega la solución con sus «Eventos» y se saca la foto del lienzo al final.
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'salidas-'));
    const run = spawnSync('node', [path.join(ROOT, 'scripts/videojuegos/capturas.mjs'), folder, tmp, ...codes], { cwd: ROOT, stdio: 'inherit' });
    for (const spec of codes) {
        const code = spec.split('@')[0];
        const png = path.join(tmp, `${spec}.png`);
        if (fs.existsSync(png)) {
            console.log(`  ✓ ${spec} → ${toWebp(png, code)}`);
            made++;
        } else {
            bad++;
        }
    }
    fs.rmSync(tmp, { recursive: true, force: true });
    if (run.status && !made) process.exit(1);
} else {
    const { compileFiles } = typescript ? await import('../ts-micro/compilador.mjs') : {};
    const { splitFiles, cajaFiles } = typescript ? await import('../../resources/js/runners/ts-files.js') : {};
    const FIELD = { 'solución': 'solution', 'página': 'page', eventos: 'events', estado: 'checks', almacenamiento: 'storage', entrada: 'stdin', archivos: 'files', compilador: 'compiler', tsconfig: 'tsconfig', ruta: 'route', pantalla: 'main' };
    const block = (text) => {
        const fenced = text.match(/^\s*(`{3,}|~{3,})[\w+-]*[ \t]*\n([\s\S]*?)\n[ \t]*\1\s*$/);
        return fenced ? fenced[2] : text.trim();
    };
    const mission = (code) => {
        for (const file of fs.readdirSync(folder).filter((f) => f.endsWith('.md')).sort()) {
            const text = fs.readFileSync(path.join(folder, file), 'utf8');
            const start = text.indexOf(`### Micro-misión ${code} ·`);
            if (start === -1) continue;
            const lineEnd = text.indexOf('\n', start);
            const next = text.slice(lineEnd).search(/^#{2,3} /m);
            const body = text.slice(start, next === -1 ? text.length : lineEnd + next);
            const fields = {};
            for (const part of body.split(/^#### /m).slice(1)) {
                const newline = part.indexOf('\n');
                const title = part.slice(0, newline).trim().toLowerCase();
                if (FIELD[title]) fields[FIELD[title]] = block(part.slice(newline + 1).replace(/\n+$/, ''));
            }
            return fields;
        }
        return null;
    };
    const filesOf = (text) => {
        const files = {};
        for (const m of String(text ?? '').matchAll(/^\s*((?:[\w.()\[\]+-]+\/)*[\w.()\[\]+-]+\.(?:[jt]sx?|css)|\.env(?:\.[a-z]+)?)\s*\n(`{3,}|~{3,})[\w-]*\n([\s\S]*?)\n\s*\2\s*$/gm)) files[m[1]] = m[3];
        return files;
    };
    const storageOf = (text) => {
        const storage = {};
        const cookies = [];
        for (const line of String(text ?? '').split('\n')) {
            const m = line.match(/^\s*(local|session|cookie)\s+([^=\s]+)\s*=\s*(.*?)\s*$/);
            if (!m) continue;
            if (m[1] === 'cookie') cookies.push(`${m[2]}=${m[3]}`);
            else (storage[m[1]] ??= {})[m[2]] = m[3];
        }
        return { storage, cookies: cookies.join('; ') };
    };

    const chrome = react ? await (await import('../react-micro/banco.mjs')).openBench() : await (await import('../js-micro/chrome.mjs')).openChrome();
    await chrome.page('Emulation.setDeviceMetricsOverride', { width: 1000, height: 900, deviceScaleFactor: 1, mobile: false });
    // Al terminar, la caja saca su iframe: acá se queda (el último) para sacarle la foto.
    await chrome.evaluate(`(() => {
        const original = Element.prototype.remove;
        HTMLIFrameElement.prototype.remove = function () {
            if (this.dataset.caja === undefined || this === window.keptFrame) return original.call(this);
            if (window.keptFrame) original.call(window.keptFrame);
            window.keptFrame = this;
        };
    })()`);

    const run = async (code, options) => {
        if (react) {
            const { tsconfig, ...rest } = options;
            return chrome.run(code, { ...rest, tsconfig: tsconfig ? JSON.parse(tsconfig) : undefined });
        }
        if (!typescript) return chrome.run(code, options);
        const { sources, raw } = splitFiles(code, options.files);
        const compiled = compileFiles(sources, options.tsconfig ? JSON.parse(options.tsconfig) : null);
        if (compiled.diagnostics.length) return { error: 'no compila' };
        return chrome.run(compiled.js['main.js'], { ...options, files: { ...raw, ...cajaFiles(sources, compiled.js) } });
    };

    for (const code of codes) {
        const f = mission(code);
        if (!f?.solution) {
            console.log(`  ✗ ${code}: no está o no tiene «Solución»`);
            bad++;
            continue;
        }
        // Lo que solo escribe en la consola no tiene página para mostrar (ni lo que solo revisa los tipos).
        // Las de pruebas (Vitest, Jest) tampoco: su resultado es la lista de ✓ de la consola.
        const drawsPage = (react && !/from '(?:vitest|@jest\/globals)'/.test(f.solution)) || (!react && (Boolean(f.page) || /\bdocument\b|<canvas|<body/.test(f.solution)) && !f.compiler);
        if (!drawsPage) {
            console.log(`  · ${code}: escribe en la consola, sin captura`);
            continue;
        }
        const { storage, cookies } = storageOf(f.storage);
        const result = await run(f.solution, { page: f.page, events: f.events, checks: f.checks, stdin: f.stdin, storage, cookies, files: filesOf(f.files), tsconfig: f.tsconfig, ...(f.route ? { route: f.route } : {}), ...(f.main ? { mainFile: f.main.trim() } : {}) });
        if (result?.error) {
            console.log(`  ✗ ${code}: la solución falla: ${String(result.error).slice(0, 200)}`);
            bad++;
            continue;
        }
        const shown = await chrome.evaluate(`(() => {
            const frame = window.keptFrame;
            if (!frame) return false;
            if (!frame.isConnected) document.body.append(frame);
            frame.style.cssText = 'position:fixed;left:0;top:0;width:${WIDTH}px;height:600px;border:0;background:#fff;z-index:2147483647;';
            return true;
        })()`);
        if (!shown) {
            console.log(`  ✗ ${code}: no quedó la página`);
            bad++;
            continue;
        }
        await new Promise((r) => setTimeout(r, 400));
        const shot = await chrome.page('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: WIDTH, height: 600, scale: 1 } });
        const png = path.join(os.tmpdir(), `salida-${code}.png`);
        fs.writeFileSync(png, Buffer.from(shot.result.data, 'base64'));
        console.log(`  ✓ ${code} → ${toWebp(png, code, true)}`);
        fs.rmSync(png, { force: true });
        made++;
    }
    await chrome.close();
}

console.log(`\n${made} capturas${bad ? `, ${bad} con problemas` : ''}. Después: php artisan app:import-course ${path.relative(ROOT, folder)} --apply`);
process.exit(bad && !made ? 1 : 0);
