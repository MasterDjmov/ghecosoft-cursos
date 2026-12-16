// Prueba de aceptación del Git de la Encuadernadora (D143): corre cada guion de guiones.txt en nuestro Git y en el de verdad,
// con las mismas fechas, y compara lo que imprime cada comando, los hashes, la mesa y los archivos.
// Uso: node scripts/git-micro/probar-motor.mjs [filtro] [--ver]      (necesita git instalado)
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { World } from '../../resources/js/runners/git/index.js';

const args = process.argv.slice(2);
const filter = args.find((a) => !a.startsWith('--'));
const show = args.includes('--ver');
const guiones = readFileSync(process.env.GUIONES ?? new URL('./guiones.txt', import.meta.url), 'utf8').split(/^=== /m).slice(1).map((t) => ({ name: t.split('\n')[0].trim(), lines: t.split('\n').slice(1).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')) }));

let good = 0;
let bad = 0;
for (const g of guiones) {
    if (filter && !g.name.includes(filter)) continue;
    const root = mkdtempSync(join(tmpdir(), 'git-micro-'));
    const world = new World();
    world.github.site = `${root}/hub/`;
    const people = new Map();
    const real = (who) => {
        if (people.has(who)) return people.get(who);
        const home = join(root, 'home', who);
        mkdirSync(home, { recursive: true });
        writeFileSync(join(home, '.gitconfig'), `[user]\n\tname = ${who}\n\temail = ${who}@codigo.test\n[init]\n\tdefaultBranch = main\n[log]\n\tdecorate = short\n[gc]\n\tauto = 0\n`);
        people.set(who, { home, cwd: home });
        return people.get(who);
    };
    const bash = (who, command, time) => {
        const p = real(who);
        const date = `${time} -0300`;
        const r = spawnSync('bash', ['-c', `cd '${p.cwd}'\n{ ${command.replace(/^git /, 'stdbuf -oL git ')}\n} 2>&1\ncode=$?\npwd > '${root}/pwd'\nexit $code`], {
            encoding: 'utf8',
            env: { PATH: process.env.PATH, HOME: p.home, LANG: 'C.UTF-8', LANGUAGE: 'en', GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date, GIT_EDITOR: 'true', GIT_CONFIG_NOSYSTEM: '1', TZ: 'America/Argentina/Buenos_Aires' },
        });
        p.cwd = readFileSync(join(root, 'pwd'), 'utf8').trim();
        return { out: r.stdout.replaceAll(root, ''), code: r.status };
    };
    const problems = [];
    for (const written of g.lines) {
        // Los dos usan la misma dirección: queda escrita en el mensaje de algunos commits.
        const line = written.replaceAll('https://github.com', `${root}/hub`);
        const hub = line.match(/^(github:|correo:) ?(.*)$/);
        if (hub) {
            world.script(line);
            const [what, ...rest] = hub[2].split(/\s+/);
            const path = (name) => `${(name.startsWith('/') ? name : `${root}/hub/${name}`).replace(/\.git$/, '')}.git`;
            mkdirSync(join(root, 'hub'), { recursive: true });
            if (hub[1] === 'correo:') spawnSync('bash', ['-c', `cp '${real(what).cwd}'/*.patch '${real('vos').cwd}'/`]);
            else if (what === 'nuevo') spawnSync('git', ['init', '-q', '--bare', '-b', 'main', path(rest[0])]);
            else if (what === 'fork') spawnSync('git', ['clone', '-q', '--bare', path(rest[0]), path(rest[1] ?? `alfa/${rest[0].split('/').at(-1)}`)]);
            else if (what === 'merge') {
                // Lo mismo que hace el botón de GitHub, con el Git de verdad.
                const pull = world.github.pulls.find((p) => world.github.name(p.to) === rest[0] && p.n === Number(rest[1]));
                const owner = rest[0].split('/')[0];
                const date = `${world.time} -0300`;
                const work = mkdtempSync(join(root, 'revision-'));
                const r = spawnSync('bash', ['-ec', `git clone -q '${path(rest[0])}' '${work}/r'; cd '${work}/r'; git remote add propuesta '${pull.from}'; git fetch -q propuesta; git merge -q --no-ff -m "$MENSAJE" 'propuesta/${pull.branch}'; git push -q origin HEAD:main`], {
                    encoding: 'utf8',
                    env: { PATH: process.env.PATH, HOME: work, MENSAJE: `Merge pull request #${pull.n} from ${world.github.owner(pull.from)}/${pull.branch}\n\n${pull.title}`, GIT_AUTHOR_NAME: owner[0].toUpperCase() + owner.slice(1), GIT_AUTHOR_EMAIL: `${owner}@codigo.test`, GIT_COMMITTER_NAME: owner[0].toUpperCase() + owner.slice(1), GIT_COMMITTER_EMAIL: `${owner}@codigo.test`, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date, GIT_CONFIG_NOSYSTEM: '1' },
                });
                if (r.status) problems.push({ line, mine: { out: '', code: 0 }, theirs: { out: r.stderr, code: r.status } });
            }
            continue;
        }
        const [, who, command] = line.match(/^(\w*)\$ (.*)$/);
        const me = who || 'vos';
        const pc = world.computer(me);
        let mine;
        try { mine = pc.run(command); } catch (e) { mine = { out: e.stack, code: -1 }; }
        if (mine.editor) mine = mine.editor.resume(mine.editor.text);
        const theirs = bash(me, command, world.time);
        mine.out = mine.out.replaceAll(root, '');
        if (show) console.log(`\n${who}$ ${command}\n${mine.out}`);
        if (tidy(mine.out, command) !== tidy(theirs.out, command) || mine.code !== theirs.code) problems.push({ line, mine, theirs });
        const state = [];
        if (pc.repo) {
            const refs = [...pc.repo.refs].map(([r, s]) => `${s} ${r}`).filter((r) => !r.endsWith('/HEAD')).sort().join('\n');
            const real = bash(me, 'git for-each-ref --format="%(objectname) %(refname)"', world.time).out.trim().split('\n').filter((r) => !/(\/HEAD|refs\/stash)$/.test(r)).sort().join('\n');
            if (refs !== real) state.push(['ramas', refs, real]);
            const index = [...pc.repo.index].map(([p, s]) => `100644 ${s} 0\t${p}`).sort().join('\n');
            const realIndex = bash(me, 'git -c core.quotePath=false ls-files -s --full-name "$(git rev-parse --show-toplevel)"', world.time).out.trim().split('\n').filter((l) => / 0\t/.test(l)).sort().join('\n');
            if (index !== realIndex) state.push(['mesa', index, realIndex]);
            const head = pc.repo.headSha ?? '';
            const realHead = bash(me, 'git rev-parse -q --verify HEAD', world.time).out.trim();
            if (head !== realHead) state.push(['HEAD', head, realHead]);
        }
        const files = [...pc.files].map(([p, t]) => `${p}\n${t}`).sort().join('\n~\n');
        const realFiles = walk(join(root, 'home', me)).map((p) => `${p.replace(root, '')}\n${readFileSync(p, 'utf8')}`).sort().join('\n~\n');
        if (files !== realFiles) state.push(['archivos', files, realFiles]);
        for (const [what, a, b] of state) problems.push({ line: `${line}   ← ${what}`, mine: { out: a, code: '' }, theirs: { out: b, code: '' } });
        if (state.length) break; // lo que sigue sale mal por arrastre
    }
    rmSync(root, { recursive: true, force: true });
    if (!problems.length) { good++; console.log(`✓ ${g.name} (${g.lines.length})`); continue; }
    bad++;
    console.log(`✗ ${g.name}`);
    for (const p of problems) console.log(`  ${p.line}\n  ── el nuestro (${p.mine.code})\n${indent(p.mine.out)}\n  ── Git (${p.theirs.code})\n${indent(p.theirs.out)}`);
}
console.log(`\n${good} bien, ${bad} mal`);
process.exit(bad ? 1 : 0);

// El «Rebasing (1/2)» se borra solo en la terminal; el relleno a la derecha del dibujo no se ve.
function tidy(text, command) {
    const clean = text.replace(/Rebasing \(\d+\/\d+\)\s*?\r/g, '').replace(/\r *\r/g, '').replace(/^ {60,}/gm, '');
    return command.includes('--graph') ? clean.replace(/[ ]+$/gm, '') : clean;
}

function indent(text) { return text.replace(/\n$/, '').split('\n').map((l) => `  │${l}`).join('\n'); }

function walk(folder) {
    return readdirSync(folder, { withFileTypes: true }).flatMap((e) => {
        const path = join(folder, e.name);
        if (e.name === '.git' || e.name === '.gitconfig') return [];
        return e.isDirectory() ? walk(path) : [path];
    });
}
