// Prueba de «Llevala a tu celular» (D133, fase 4): arma el .zip de Expo de las micro-misiones de React Native con el
// mismo expo-zip.js de la página (cargado con Vite), lo descomprime y hace lo que haría el alumno, menos escanear el QR:
// `npm install` (una vez, con lo que piden todas juntas), `npm run revisar` (tsc), `npx expo export --platform android`
// (Metro arma la app como la recibiría Expo Go) y `npx jest` si tiene pruebas. Además prueba el Puerto adentro de la
// app con una prueba de Jest (fetch a '/puerto/mensajes', con y sin señal). Necesita Node 22 o más nuevo, unzip e internet.
//
//   nvm exec 22 node scripts/react-micro/probar-expo-zip.mjs [cursos/react-native] [--only=R03-N01-P1,…] [--todas] [--keep]
//
// Sin --todas, unos casos elegidos (Expo Router, React Navigation, el Puerto con NetInfo, avisos, pruebas). Con --todas,
// tsc en todas las micro-misiones y Metro + Jest en los casos elegidos.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const folder = path.resolve(args.find((a) => !a.startsWith('--')) ?? 'cursos/react-native');
const only = (args.find((a) => a.startsWith('--only=')) ?? '').slice(7).split(',').filter(Boolean);
const all = args.includes('--todas');
const keep = args.includes('--keep');
const CASES = ['R03-N01-P2', 'R03-N03-P2', 'R03-N03-P5', 'R03-N06-P5', 'R04-N06-P5', 'R04-N07-P6', 'R04-N08-P5', 'S01-N04-P5', 'S02-N04-P2'];

if (Number(process.versions.node.split('.')[0]) < 22) {
    console.error(`Hace falta Node 22 o más nuevo (este es ${process.version}). Con nvm: nvm exec 22 node ${path.relative(process.cwd(), fileURLToPath(import.meta.url))}`);
    process.exit(1);
}

// ── Las micro-misiones (como js-micro/probar.mjs) ──
const FIELD = { 'solución': 'solution', archivos: 'files', pantalla: 'main' };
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
    for (const m of String(text ?? '').matchAll(/^\s*((?:[\w.()\[\]+-]+\/)*[\w.()\[\]+-]+\.(?:[jt]sx?|css)|\.env(?:\.[a-z]+)?)\s*\n(`{3,}|~{3,})[\w-]*\n([\s\S]*?)\n\s*\2\s*$/gm)) files[m[1]] = m[3];
    return files;
}
const list = fs.readdirSync(folder).filter((f) => f.endsWith('.md')).sort()
    .flatMap((f) => missions(fs.readFileSync(path.join(folder, f), 'utf8')))
    .filter((m) => m.fields.solution && /from\s+['"](?:react-native|expo-|@react-native|@react-navigation|@testing-library\/react-native)/.test(m.fields.solution + (m.fields.files ?? '')));
const deep = (m) => (only.length ? only.includes(m.code) : CASES.includes(m.code));
const wanted = only.length ? list.filter((m) => only.includes(m.code)) : all ? list : list.filter(deep);

// ── expo-zip.js, con Vite (lee los ?raw y el package.json como la página) ──
const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
const { buildExpoZip, expoProject } = await vite.ssrLoadModule('/resources/js/runners/expo-zip.js');
await vite.close();

const work = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'expo-zip-'));
const run = (cmd, argv, cwd, extra = {}) => execFileSync(cmd, argv, { cwd, stdio: 'pipe', encoding: 'utf8', env: { ...process.env, CI: '1', EXPO_NO_TELEMETRY: '1', ...extra } });
const optionsOf = (m) => ({ code: m.fields.solution, files: filesOf(m.fields.files), title: `${m.code} ${m.title}`, mainFile: m.fields.main?.trim() || null });

async function unpack(mission) {
    const { blob, fileName } = await buildExpoZip(optionsOf(mission));
    const zip = path.join(work, `${mission.code}.zip`);
    fs.writeFileSync(zip, Buffer.from(await blob.arrayBuffer()));
    const dir = path.join(work, mission.code);
    fs.mkdirSync(dir);
    run('unzip', ['-q', zip, '-d', dir], work);
    const [project] = fs.readdirSync(dir);
    if (!fileName.startsWith(project)) throw new Error(`la carpeta del .zip (${project}) no es la del nombre (${fileName})`);
    return path.join(dir, project);
}

// ── Una sola instalación con todo lo que piden (las mismas versiones que en cada .zip) ──
const base = path.join(work, 'base');
fs.mkdirSync(base);
const union = { dependencies: {}, devDependencies: {} };
for (const m of wanted) {
    const pkg = JSON.parse(expoProject(optionsOf(m))['package.json']);
    Object.assign(union.dependencies, pkg.dependencies);
    Object.assign(union.devDependencies, pkg.devDependencies);
}
// Para la prueba del Puerto: Jest y NetInfo, siempre.
const probe = JSON.parse(expoProject({ code: `import { it } from '@jest/globals';\nimport NetInfo from '@react-native-community/netinfo';\nit('x', () => { void NetInfo; void fetch('/puerto/mensajes'); });\n`, title: 'puerto' })['package.json']);
Object.assign(union.dependencies, probe.dependencies);
Object.assign(union.devDependencies, probe.devDependencies);
fs.writeFileSync(path.join(base, 'package.json'), JSON.stringify({ name: 'base', private: true, ...union }, null, 2));
console.log(`Instalando (una vez) en ${base}…`);
const started = Date.now();
try {
    // Juntas, Expo Router (que pide la Testing Library 14) y las pruebas (13) chocan; en un .zip nunca van juntas.
    run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error', '--legacy-peer-deps'], base);
} catch (e) {
    console.error(e.stdout, e.stderr);
    process.exit(1);
}
console.log(`  listo en ${Math.round((Date.now() - started) / 1000)} s\n`);

let good = 0;
let bad = 0;
const fail = (code, what, e) => {
    bad++;
    console.log(`✗ ${code}: ${what}\n${String(e.stdout ?? '').trim().split('\n').slice(-25).join('\n')}\n${String(e.stderr ?? e.message ?? '').trim().split('\n').slice(-15).join('\n')}\n`);
};

// ── El Puerto adentro de la app: una prueba de Jest con fetch, con señal y sin señal (NetInfo de mentira) ──
{
    const dir = path.join(work, 'puerto');
    const project = expoProject({ code: `import { describe, it, expect, jest } from '@jest/globals';
import NetInfo from '@react-native-community/netinfo';
import './puerto/conectar';

jest.mock('@react-native-community/netinfo', () => ({ __esModule: true, default: { fetch: jest.fn(async () => ({ isConnected: true })) } }));

describe('El Puerto en el celular', () => {
    it('contesta los mensajes', async () => {
        const respuesta = await fetch('/puerto/mensajes');
        expect(respuesta.status).toBe(200);
        const mensajes = await respuesta.json();
        expect(mensajes.length).toBe(2);
    });
    it('guarda uno nuevo', async () => {
        const respuesta = await fetch('/puerto/mensajes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de: 'Bruma', texto: 'Hola' }) });
        expect(respuesta.status).toBe(201);
    });
    it('sin señal, falla como en la página', async () => {
        (NetInfo.fetch as jest.Mock).mockImplementationOnce(async () => ({ isConnected: false }));
        await expect(fetch('/puerto/mensajes')).rejects.toThrow('Network request failed');
    });
});
`, title: 'puerto' });
    // Acá la prueba conecta el Puerto ella misma, después del NetInfo de mentira (jest.mock va primero).
    const pkg = JSON.parse(project['package.json']);
    delete pkg.jest.setupFiles;
    project['package.json'] = JSON.stringify(pkg, null, 2);
    for (const [name, text] of Object.entries(project)) {
        fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
        fs.writeFileSync(path.join(dir, name), text);
    }
    fs.symlinkSync(path.join(base, 'node_modules'), path.join(dir, 'node_modules'));
    try {
        const out = run('npx', ['jest', '--ci'], dir);
        good++;
        console.log(`✓ el Puerto adentro de la app (Jest)${out.trim() ? '' : ''}`);
    } catch (e) {
        fail('puerto', 'el Puerto adentro de la app', e);
    }
}

for (const m of wanted) {
    let dir;
    try {
        dir = await unpack(m);
    } catch (e) {
        fail(m.code, 'no se pudo armar', e);
        continue;
    }
    fs.symlinkSync(path.join(base, 'node_modules'), path.join(dir, 'node_modules'));
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    const steps = [];
    try {
        run('npx', ['tsc', '--noEmit'], dir);
        steps.push('tsc');
        if (deep(m)) {
            if (pkg.scripts.test) {
                run('npx', ['jest', '--ci'], dir);
                steps.push('jest');
            }
            run('npx', ['expo', 'export', '--platform', 'android', '--output-dir', 'dist'], dir);
            const bundle = fs.readdirSync(path.join(dir, 'dist/_expo/static/js/android')).find((f) => f.endsWith('.hbc') || f.endsWith('.js'));
            if (!bundle) throw new Error('Metro no armó la app para Android');
            steps.push('metro');
        }
        good++;
        console.log(`✓ ${m.code} ${m.title} (${steps.join(', ')})`);
    } catch (e) {
        fail(m.code, `${m.title} (pasó: ${steps.join(', ') || 'nada'})`, e);
    }
}

console.log(`\n${good} bien, ${bad} mal.${keep ? ` Quedó todo en ${work}` : ''}`);
if (!keep) fs.rmSync(work, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
