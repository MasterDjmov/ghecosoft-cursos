// Prueba de «Llevalo a tu compu» (D132, fase 4): arma el .zip de React de micro-misiones del curso con el mismo
// react-zip.js de la página (cargado con Vite), lo descomprime y hace lo que haría el alumno: `npm install`,
// `npm run revisar` (tsc), `npm run build`, `npx vitest run` si tiene pruebas, y abre `abrir.sh` para pedirle cosas al
// Puerto de verdad (la sesión del Invernadero con su cookie). Necesita Node 22 o más nuevo, unzip e internet.
//
//   node scripts/react-micro/probar-zip.mjs [cursos/react] [--only=S03-N01-P5,R05-N07-P4] [--todas] [--keep]
//
// Sin --todas, unos casos elegidos (Puerto con sesión, pruebas, React Native, .env, Tailwind), cada uno con su
// npm install. Con --todas, todas las micro-misiones del curso con una sola instalación compartida (tsc + build).
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const folder = path.resolve(args.find((a) => !a.startsWith('--')) ?? 'cursos/react');
const only = (args.find((a) => a.startsWith('--only=')) ?? '').slice(7).split(',').filter(Boolean);
const all = args.includes('--todas');
const keep = args.includes('--keep');
const CASES = ['S03-N01-P5', 'R05-N07-P4', 'R07-N05-P4', 'R05-N08-P6', 'R02-N09-P6', 'R06-N08-P4'];

if (Number(process.versions.node.split('.')[0]) < 22) {
    console.error(`Hace falta Node 22 o más nuevo (este es ${process.version}). Con nvm: nvm exec 22 node ${path.relative(process.cwd(), fileURLToPath(import.meta.url))}`);
    process.exit(1);
}

// ── Las micro-misiones (como js-micro/probar.mjs) ──
const FIELD = { 'solución': 'solution', archivos: 'files', ruta: 'route', tsconfig: 'tsconfig' };
const block = (text) => {
    const fenced = text.match(/^\s*(`{3,}|~{3,})[\w+-]*[ \t]*\n([\s\S]*?)\n[ \t]*\1\s*$/);
    return fenced ? fenced[2] : text.trim();
};
function missions(text) {
    const heads = [...text.matchAll(/^### Micro-misión ([A-Z0-9-]+) · (.*)$/gm)];
    return heads.map((h, i) => {
        const body = text.slice(h.index, i + 1 < heads.length ? heads[i + 1].index : text.length).split(/^## /m)[0];
        const fields = {};
        for (const part of body.split(/^#### /m).slice(1)) {
            const newline = part.indexOf('\n');
            const title = part.slice(0, newline).trim().toLowerCase();
            if (FIELD[title]) fields[FIELD[title]] = block(part.slice(newline + 1).replace(/\n+$/, ''));
        }
        return { code: h[1], title: h[2].trim(), fields };
    });
}
function filesOf(text) {
    const files = {};
    for (const m of String(text ?? '').matchAll(/^\s*([\w.-]+\.(?:[jt]sx?|css)|\.env(?:\.[a-z]+)?)\s*\n(`{3,}|~{3,})[\w-]*\n([\s\S]*?)\n\s*\2\s*$/gm)) files[m[1]] = m[3];
    return files;
}
const list = fs.readdirSync(folder).filter((f) => f.endsWith('.md')).sort()
    .flatMap((f) => missions(fs.readFileSync(path.join(folder, f), 'utf8')))
    .filter((m) => m.fields.solution);
const wanted = only.length ? list.filter((m) => only.includes(m.code)) : all ? list : list.filter((m) => CASES.includes(m.code));

// ── react-zip.js, con Vite (lee los ?raw y el package.json como la página) ──
const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
const { buildReactZip } = await vite.ssrLoadModule('/resources/js/runners/react-zip.js');
await vite.close();

const work = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'react-zip-'));
const run = (cmd, argv, cwd, extra = {}) => execFileSync(cmd, argv, { cwd, stdio: 'pipe', encoding: 'utf8', env: { ...process.env, BROWSER: 'none', CI: '1', ...extra } });

async function unpack(mission) {
    const options = {
        code: mission.fields.solution, files: filesOf(mission.fields.files), title: `${mission.code} ${mission.title}`,
        route: mission.fields.route ?? null, tsconfig: mission.fields.tsconfig ? JSON.parse(mission.fields.tsconfig) : null,
    };
    const { blob, fileName } = await buildReactZip(options);
    const zip = path.join(work, fileName);
    fs.writeFileSync(zip, Buffer.from(await blob.arrayBuffer()));
    const dir = path.join(work, mission.code);
    fs.mkdirSync(dir);
    run('unzip', ['-q', zip, '-d', dir], work);
    const [project] = fs.readdirSync(dir);
    return path.join(dir, project);
}

/** Abre abrir.sh (como el alumno en Linux) y espera a que Vite conteste; devuelve la dirección y cómo cerrarlo. */
async function open(project) {
    const child = spawn('sh', ['./abrir.sh'], { cwd: project, env: { ...process.env, BROWSER: 'none', PRISMALIA_EN_TERMINAL: '1' }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    let log = '';
    child.stdout.on('data', (d) => (log += d));
    child.stderr.on('data', (d) => (log += d));
    const url = await new Promise((resolve, reject) => {
        const timer = setInterval(() => {
            const m = log.replace(/\x1b\[[0-9;]*m/g, '').match(/Local:\s+(http:\/\/\S+?)\/?\s/);
            if (m) { clearInterval(timer); resolve(m[1]); }
        }, 200);
        setTimeout(() => { clearInterval(timer); reject(new Error(`abrir.sh no abrió Vite:\n${log}`)); }, 60000);
    });
    return { url, log: () => log, close: () => { try { process.kill(-child.pid); } catch {} } };
}

/** La sesión del Invernadero contra el Puerto de verdad: sin cookie 401, entrar da la cookie, con ella 200. */
async function checkPort(url) {
    const out = [];
    const sin = await fetch(`${url}/puerto/invernadero/yo`);
    out.push(`yo sin sesión → ${sin.status}`);
    if (sin.status !== 401) throw new Error(`sin sesión tenía que dar 401 y dio ${sin.status}`);
    const entrar = await fetch(`${url}/puerto/invernadero/entrar`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ usuario: 'brizna', clave: 'semilla' }) });
    const cookie = entrar.headers.get('set-cookie') ?? '';
    out.push(`entrar → ${entrar.status} (${cookie.split(';')[0]})`);
    if (entrar.status !== 200 || !/invernadero=brizna-3c9e/.test(cookie) || !/Path=\//i.test(cookie)) throw new Error(`entrar: ${entrar.status} ${cookie}`);
    const yo = await fetch(`${url}/puerto/invernadero/yo`, { headers: { cookie: cookie.split(';')[0] } });
    const datos = await yo.json();
    out.push(`yo con sesión → ${yo.status} ${datos.nombre}`);
    if (yo.status !== 200 || datos.nombre !== 'Brizna') throw new Error(`yo con sesión: ${yo.status}`);
    const nada = await fetch(`${url}/puerto/no-existe`);
    if (nada.status !== 404) throw new Error(`una dirección que no existe tenía que dar 404 y dio ${nada.status}`);
    const pagina = await fetch(`${url}/invernadero`);
    if (!/<div id="root">/.test(await pagina.text())) throw new Error('la ruta /invernadero no devolvió el index.html');
    return out.join(' · ');
}

/** Chrome sin ventana abre la página (con 4 s para cargar y pedir al Puerto) y devuelve el texto de #root. */
function renders(url) {
    const dom = run(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${fs.mkdtempSync(path.join(work, 'chrome-'))}`, '--virtual-time-budget=4000', '--dump-dom', url], work);
    const root = dom.match(/<div id="root"[^>]*>([\s\S]*)<\/div>\s*(?:<\/div>\s*)*<script/)?.[1] ?? '';
    return root.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

let ok = 0;
let bad = 0;
const report = (mission, error, detail = '') => {
    if (error) {
        bad++;
        console.log(`✗ ${mission.code} ${mission.title}\n  ${String(error.stdout ?? '') + String(error.stderr ?? '') || error.message}`.replace(/\n/g, '\n  '));
    } else {
        ok++;
        console.log(`✓ ${mission.code} ${mission.title}${detail ? `  (${detail})` : ''}`);
    }
};

if (all) {
    // Una instalación con todo (pruebas, React Native, Tailwind) que comparten los proyectos.
    const shared = path.join(work, 'compartido');
    const sample = { ...list.find((m) => /vitest/.test(m.fields.solution)), fields: { solution: "import { createRoot } from 'react-dom/client';\nimport { View } from 'react-native';\nimport { test } from 'vitest';\n", files: 'estilos.css\n```css\n@import "tailwindcss";\n```' } };
    const base = await unpack({ ...sample, code: 'compartido', title: 'compartido' });
    fs.renameSync(base, shared);
    console.log('Instalando una vez lo que comparten todos…');
    run('npm', ['install', '--no-audit', '--no-fund'], shared);
    for (const mission of wanted) {
        try {
            const project = await unpack(mission);
            fs.symlinkSync(path.join(shared, 'node_modules'), path.join(project, 'node_modules'), 'dir');
            run('npm', ['run', 'revisar'], project);
            run('npm', ['run', 'build'], project);
            report(mission);
        } catch (error) {
            report(mission, error);
        }
    }
} else {
    for (const mission of wanted) {
        const project = await unpack(mission);
        try {
            const pkg = JSON.parse(fs.readFileSync(path.join(project, 'package.json'), 'utf8'));
            run('npm', ['install', '--no-audit', '--no-fund'], project);
            run('npm', ['run', 'revisar'], project);
            run('npm', ['run', 'build'], project);
            const detail = [];
            if (pkg.scripts.test) {
                const tests = run('npx', ['vitest', 'run'], project);
                detail.push(tests.match(/Tests\s+(.*)/)?.[1]?.trim() ?? 'pruebas ✓');
            }
            const envFile = path.join(project, '.env.production');
            if (fs.existsSync(envFile)) {
                const value = fs.readFileSync(envFile, 'utf8').match(/^VITE_\w+\s*=\s*(.+)$/m)?.[1]?.trim();
                const js = fs.readdirSync(path.join(project, 'dist/assets')).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(project, 'dist/assets', f), 'utf8')).join('');
                if (value && !js.includes(value)) throw new Error(`el build no tiene el valor de .env.production (${value})`);
                detail.push(`.env.production en el build`);
            }
            // Las que no son de pruebas: abrir.sh abre Vite y Chrome tiene que ver la app dibujada en #root.
            if (!/from\s+['"]vitest['"]/.test(mission.fields.solution)) {
                const server = await open(project);
                try {
                    if (mission.fields.solution.includes('invernadero')) detail.push(await checkPort(server.url));
                    const route = mission.fields.route ?? '/';
                    const html = renders(server.url + route);
                    if (!html) throw new Error(`Chrome abrió ${route} y #root quedó vacío`);
                    detail.push(`abrir.sh: ${route} dibuja «${html.slice(0, 40)}»`);
                } finally {
                    server.close();
                }
            }
            report(mission, null, detail.join(' · '));
        } catch (error) {
            report(mission, error);
        }
    }
}

console.log(`\n${ok} bien, ${bad} mal.${keep ? ` Los proyectos quedaron en ${work}` : ''}`);
if (!keep) fs.rmSync(work, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
