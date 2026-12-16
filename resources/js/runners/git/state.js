// El «Estado esperado» de una micro-misión de Git (D143): cómo tiene que quedar el repositorio, sin importar por qué
// camino se llegó ni qué hashes salieron. Las mismas reglas, del lado del servidor, en App\Support\GitState.
//
//   repositorio = sí                    la carpeta ya es un repositorio
//   rama = main                         dónde estás
//   ramas = final, main                 todas las ramas locales
//   commits = 3 · commits de main = 2   cuántos hay
//   título = Empiezo el cuento          el del último commit (también «título de main»)
//   historia contiene «Revert» = sí     algún commit se llama así
//   mesa = cuento.txt · mesa = vacía    lo que entraría en el próximo commit
//   carpeta = limpia · carpeta = a.txt  lo cambiado o nuevo que falta preparar
//   archivo a.txt = existe              el archivo, como está ahora (o «no existe»)
//   archivo a.txt contiene «hola» = sí
//   guardado a.txt = sí                 está en el último commit
//   guardado a.txt contiene «hola» = no
//   ignora .env = sí                    lo tapa el .gitignore
//   junta final = sí                    los commits de esa rama ya están en la tuya
//   conflicto = no                      quedó un merge a medias
//   identidad = sí                      user.name y user.email
//   apartados = 0 · etiqueta v1 = sí
//   usó git status = sí                 corrió un comando que empieza así, y salió bien
//   probó git commit = sí               lo corrió, haya salido bien o mal
import { Git } from './commands.js';
import { isIgnored } from './ignore.js';

export const STATE_HEADER = '── Estado ──';

const yes = (value) => (value ? 'sí' : 'no');
const list = (names, empty) => (names.length ? [...names].sort().join(', ') : empty);
const isYes = (want) => want === 'sí';

// [la clave, cuánto vale ahora, cómo se le dice al alumno]
const RULES = [
    [/^repositorio$/, (c) => yes(c.repo), () => 'Git ya cuida la carpeta'],
    [/^rama$/, (c) => c.repo?.branch ?? 'ninguna', (m, want) => `Estás en la rama ${want}`],
    [/^ramas$/, (c) => list(c.repo?.branches() ?? [], 'ninguna'), (m, want) => (want.includes(',') ? `Las ramas son: ${want}` : `La única rama es ${want}`)],
    [/^commits(?: de (\S+))?$/, (c, m) => String(c.history(m[1]).length), (m, want) => `${m[1] ? `La rama ${m[1]}` : 'La historia'} tiene ${want} ${want === '1' ? 'commit' : 'commits'}`],
    [/^título(?: de (\S+))?$/, (c, m) => { const [tip] = c.history(m[1]); return tip ? c.repo.subject(tip) : 'ninguno'; }, (m, want) => `El último commit${m[1] ? ` de ${m[1]}` : ''} se llama «${want}»`],
    [/^historia contiene «(.+)»$/, (c, m) => yes(c.history().some((sha) => c.repo.subject(sha).includes(m[1]))), (m, want) => (isYes(want) ? `En la historia hay un commit «${m[1]}»` : `En la historia ya no está «${m[1]}»`)],
    [/^mesa$/, (c) => list(c.status?.staged.map((x) => x.path) ?? [], 'vacía'), (m, want) => (want === 'vacía' ? 'La mesa está vacía' : `En la mesa está: ${want}`)],
    [/^carpeta$/, (c) => list(c.pending(), 'limpia'), (m, want) => (want === 'limpia' ? 'En la carpeta no queda nada sin preparar' : `En la carpeta queda sin preparar: ${want}`)],
    [/^archivo (\S+)$/, (c, m) => (c.text(m[1]) === null ? 'no existe' : 'existe'), (m, want) => (want === 'existe' ? `Existe el archivo ${m[1]}` : `${m[1]} ya no está en la carpeta`)],
    [/^archivo (\S+) contiene «(.+)»$/, (c, m) => yes(c.text(m[1])?.includes(m[2])), (m, want) => (isYes(want) ? `${m[1]} dice «${m[2]}»` : `${m[1]} no dice «${m[2]}»`)],
    [/^guardado (\S+)$/, (c, m) => yes(c.saved(m[1]) !== null), (m, want) => (isYes(want) ? `${m[1]} está en el último commit` : `${m[1]} no está en el último commit`)],
    [/^guardado (\S+) contiene «(.+)»$/, (c, m) => yes(c.saved(m[1])?.includes(m[2])), (m, want) => (isYes(want) ? `En el último commit, ${m[1]} dice «${m[2]}»` : `En el último commit, ${m[1]} no dice «${m[2]}»`)],
    [/^ignora (\S+)$/, (c, m) => yes(c.ignores(m[1])), (m, want) => (isYes(want) ? `Git ignora ${m[1]}` : `Git no ignora ${m[1]}`)],
    [/^junta (\S+)$/, (c, m) => yes(c.joined(m[1])), (m, want) => (isYes(want) ? `Lo de ${m[1]} ya está en tu rama` : `Lo de ${m[1]} sigue aparte`)],
    [/^conflicto$/, (c) => yes(c.status?.conflicts.length || c.repo?.merging || c.repo?.rebasing), (m, want) => (isYes(want) ? 'Hay un conflicto para resolver' : 'No quedó ningún merge a medias')],
    [/^identidad$/, (c) => yes(c.pc.config.get('user.name') && c.pc.config.get('user.email')), () => 'Git sabe tu nombre y tu correo'],
    [/^apartados$/, (c) => String(c.repo?.stash.length ?? 0), (m, want) => `Cambios apartados con stash: ${want}`],
    [/^etiqueta (\S+)$/, (c, m) => yes(c.repo?.refs.has(`refs/tags/${m[1]}`)), (m) => `Existe la etiqueta ${m[1]}`],
    [/^usó (.+)$/, (c, m) => yes(c.did(m[1], true)), (m) => `Usaste ${m[1]}`],
    [/^probó (.+)$/, (c, m) => yes(c.did(m[1], false)), (m) => `Probaste ${m[1]}`],
];

/** «clave = valor»: se parte en el último igual (un texto entre «» puede tener alguno). Null si no se entiende. */
export function parseCheck(line) {
    const at = line.lastIndexOf('=');
    if (at < 0) return null;
    const key = line.slice(0, at).trim().replace(/\s+/g, ' ');
    const want = line.slice(at + 1).trim().replace(/\s+/g, ' ');
    const rule = RULES.find(([regex]) => regex.test(key));
    return rule && want ? { key, want, rule, match: key.match(rule[0]) } : null;
}

export const normalizeStateLine = (line) => { const check = parseCheck(line); return check ? `${check.key} = ${check.want}` : null; };

/** Lo que se puede preguntar de una computadora. `ran`: [{ command, ok }], lo que se fue escribiendo. */
class Context {
    constructor(pc, ran, start) {
        this.pc = pc;
        this.ran = ran.flatMap(({ command, ok }) => command.split(/&&|;/).map((c) => ({ command: c.trim().replace(/\s+/g, ' ').replace('--cached', '--staged'), ok })));
        // Aunque se haya ido a otra carpeta, se mira el repositorio (o la carpeta donde empezó).
        this.base = pc.repoRoot() ?? [...pc.repos.keys()][0] ?? start ?? pc.cwd;
        this.repo = pc.repos.get(this.base) ?? null;
        if (!this.repo) return;
        const here = pc.cwd;
        pc.cwd = this.base;
        try {
            const git = new Git(pc);
            git.open();
            this.status = git.status();
            this.rules = git.ignores();
        } finally { pc.cwd = here; }
    }

    text(path) { return this.pc.files.get(`${this.base}/${path}`) ?? null; }

    saved(path) {
        if (!this.repo?.headSha) return null;
        const sha = this.repo.filesOf(this.repo.headSha).get(path);
        return sha ? this.repo.text(sha) : null;
    }

    tip(name) { return name ? this.repo?.refs.get(`refs/heads/${name}`) ?? null : this.repo?.headSha ?? null; }

    history(name) { const tip = this.tip(name); return tip ? this.repo.walk([tip]) : []; }

    pending() { return this.status ? [...this.status.conflicts, ...this.status.unstaged.map((x) => x.path), ...this.status.untracked] : []; }

    ignores(path) { return this.rules ? isIgnored(this.rules, path) : false; }

    joined(name) { const tip = this.tip(name); return Boolean(tip && this.repo.headSha && this.repo.isAncestor(tip, this.repo.headSha)); }

    did(start, ok) {
        const wanted = start.replace('--cached', '--staged');
        return this.ran.some((r) => (r.ok || !ok) && (r.command === wanted || r.command.startsWith(`${wanted} `)));
    }
}

/** Cómo va: cada objetivo con su texto y si ya está, y el informe que se compara con la salida esperada. */
export function evaluate(text, pc, { ran = [], start = null } = {}) {
    const checks = String(text ?? '').split('\n').map(parseCheck).filter(Boolean);
    const context = new Context(pc, ran, start);
    const goals = checks.map(({ key, want, rule, match }) => {
        const have = rule[1](context, match);
        return { key, label: rule[2](match, want), have, ok: have === want };
    });
    return { goals, passed: goals.length > 0 && goals.every((g) => g.ok), report: [STATE_HEADER, ...goals.map((g) => `${g.key} = ${g.have}`)].join('\n') };
}
