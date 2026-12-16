// Los comandos de Git (D143), con los mensajes de git 2.43. `scripts/git-micro/probar.mjs` corre los mismos comandos acá
// y en el Git de verdad, y compara lo que imprimen y los hashes.
import { countChanges, hunks, merge3, splitLines } from './diff.js';
import { globSource, isIgnored, parseIgnore } from './ignore.js';
import { compareBytes, Repo } from './repo.js';
import { graphLines } from './graph.js';
import { account } from './github.js';

export class GitError extends Error {
    constructor(message, code = 1, out = '') {
        super(message);
        this.code = code;
        this.out = out;
    }
}
const fatal = (message) => { throw new GitError(`fatal: ${message}`, 128); };
const fail = (message, code = 1) => { throw new GitError(message, code); };
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** `git log` muestra los tabuladores del mensaje como espacios, de a ocho. */
const expandTabs = (line) => [...line].reduce((out, ch) => out + (ch === '\t' ? ' '.repeat(8 - ([...out].length % 8)) : ch), '');
const two = (n) => String(n).padStart(2, '0');
const local = (time) => new Date((time - 10800) * 1000);
export function dateText(time) {
    const d = local(time);
    return `${DAYS[d.getUTCDay()]} ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())} ${d.getUTCFullYear()} -0300`;
}
function mailDate(time) {
    const d = local(time);
    return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())} -0300`;
}

/** Separa opciones y nombres. `valued`: las que llevan un valor. */
function options(args, valued = [], known = []) {
    const opts = {};
    const names = [];
    let paths = null;
    for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (paths) { paths.push(a); continue; }
        if (a === '--') { paths = []; continue; }
        if (/^--./.test(a)) {
            const [key, value] = a.slice(2).split(/=(.*)/s);
            if (!known.includes(key) && !valued.includes(key)) fail(`error: unknown option \`${key}'`, 129);
            opts[key] = value ?? (valued.includes(key) ? args[++i] : true);
            if (valued.includes(key) && opts[key] === undefined) fail(`error: option \`${key}' requires a value`, 129);
        } else if (/^-./.test(a) && !/^-\d+$/.test(a)) {
            for (let k = 1; k < a.length; k++) {
                const key = a[k];
                if (!known.includes(key) && !valued.includes(key)) fail(`error: unknown switch \`${key}'`, 129);
                if (valued.includes(key)) {
                    const value = a.slice(k + 1) || args[++i];
                    if (value === undefined) fail(`error: switch \`${key}' requires a value`, 129);
                    opts[key] = key === 'm' && opts.m !== undefined ? `${opts.m}\n\n${value}` : value;
                    break;
                }
                opts[key] = true;
            }
        } else names.push(a);
    }
    return { opts, names, paths };
}

export class Git {
    /** `pc` es la computadora: sus archivos, su carpeta actual y quién la usa. */
    constructor(pc) {
        this.pc = pc;
    }

    run(args) {
        const global = [];
        while (args[0] === '-c' || args[0] === '-C') global.push(args.shift(), args.shift());
        const [command, ...rest] = args;
        if (!command || command === '--help' || command === 'help') return HELP;
        if (command === '--version' || command === 'version') return 'git version 2.43.0\n';
        const name = `cmd_${command.replace(/-/g, '_')}`;
        if (typeof this[name] !== 'function') {
            const near = COMMANDS.map((c) => [distance(command, c), c]).sort((a, b) => a[0] - b[0])[0];
            fail(`git: '${command}' is not a git command. See 'git --help'.${near[0] <= 2 ? `\n\nThe most similar command is\n\t${near[1]}` : ''}`);
        }
        if (!['init', 'clone', 'config'].includes(command)) {
            this.open();
            if (this.repo.bare) fatal('this operation must be run in a work tree');
        }
        return this[name](rest) ?? '';
    }

    open() {
        const root = this.pc.repoRoot();
        if (root === null) fatal('not a git repository (or any of the parent directories): .git');
        this.root = root;
        this.repo = this.pc.repos.get(root);
        this.prefix = this.pc.cwd === root ? '' : `${this.pc.cwd.slice(root.length + 1)}/`;
    }

    // ───────────── Archivos, caminos y estado ─────────────

    /** Los archivos de la carpeta de trabajo: camino desde la raíz → texto. */
    work() {
        const out = new Map();
        const start = `${this.root}/`;
        const inner = [...this.pc.repos.keys()].filter((r) => r !== this.root && r.startsWith(start));
        for (const [path, text] of this.pc.files) {
            if (path.startsWith(start) && !inner.some((r) => path.startsWith(`${r}/`))) out.set(path.slice(start.length), text);
        }
        return new Map([...out].sort((a, b) => compareBytes(a[0], b[0])));
    }

    ignores(work = this.work()) {
        const rules = [];
        for (const [path, text] of work) {
            if (path === '.gitignore' || path.endsWith('/.gitignore')) rules.push(...parseIgnore(text, path.slice(0, -'.gitignore'.length)));
        }
        return rules;
    }

    write(path, text) {
        this.pc.write(`${this.root}/${path}`, text);
    }

    remove(path) {
        this.pc.remove(`${this.root}/${path}`);
    }

    /** De la raíz a como se ve desde la carpeta actual. */
    rel(path) {
        if (!this.prefix) return path;
        const from = this.prefix.split('/').filter(Boolean);
        const to = path.split('/');
        let same = 0;
        while (same < from.length && same < to.length - 1 && from[same] === to[same]) same++;
        return [...from.slice(same).map(() => '..'), ...to.slice(same)].join('/') || './';
    }

    /** Un camino escrito por el alumno, desde la raíz del repositorio. */
    toRoot(written) {
        const full = this.pc.resolvePath(written);
        if (full !== this.root && !full.startsWith(`${this.root}/`)) fatal(`${written}: '${written}' is outside repository at '${this.root}'`);
        return full === this.root ? '' : full.slice(this.root.length + 1);
    }

    matcher(written) {
        const path = this.toRoot(written);
        const glob = /[*?[]/.test(path) ? new RegExp(`^${globSource(path).replaceAll('[^/]*', '.*')}$`) : null;
        return (file) => path === '' || file === path || file.startsWith(`${path}/`) || Boolean(glob?.test(file));
    }

    status() {
        const work = this.work();
        const head = this.repo.filesOf(this.repo.headSha);
        const { index, conflicts } = this.repo;
        const rules = this.ignores(work);
        const staged = [];
        const unstaged = [];
        const untracked = [];
        for (const path of sorted(new Set([...head.keys(), ...index.keys()]))) {
            if (conflicts.has(path)) continue;
            if (!head.has(path)) staged.push({ path, kind: 'new file' });
            else if (!index.has(path)) staged.push({ path, kind: 'deleted' });
            else if (head.get(path) !== index.get(path)) staged.push({ path, kind: 'modified' });
        }
        renames(staged, head, index);
        for (const [path, sha] of index) {
            if (conflicts.has(path)) continue;
            if (!work.has(path)) unstaged.push({ path, kind: 'deleted' });
            else if (work.get(path) !== this.repo.text(sha)) unstaged.push({ path, kind: 'modified' });
        }
        unstaged.sort((a, b) => compareBytes(a.path, b.path));
        for (const path of work.keys()) if (!index.has(path) && !conflicts.has(path) && !isIgnored(rules, path)) untracked.push(path);
        return { staged, unstaged, untracked, conflicts: sorted(conflicts.keys()) };
    }

    /** Los archivos sin seguimiento, con las carpetas enteras como una sola. */
    collapse(untracked) {
        const tracked = [...this.repo.index.keys(), ...this.repo.conflicts.keys()];
        return [...new Set(untracked.map((path) => {
            const pieces = path.split('/');
            for (let i = 1; i < pieces.length; i++) {
                const folder = `${pieces.slice(0, i).join('/')}/`;
                if (!tracked.some((t) => t.startsWith(folder)) && !this.prefix.startsWith(folder)) return folder;
            }
            return path;
        }))];
    }

    person(time = this.pc.world.now()) {
        const name = this.repo?.config.get('user.name') ?? this.pc.config.get('user.name');
        const email = this.repo?.config.get('user.email') ?? this.pc.config.get('user.email');
        if (!name || !email) fatal(`Author identity unknown\n\n*** Please tell me who you are.\n\nRun\n\n  git config --global user.email "you@example.com"\n  git config --global user.name "Your Name"\n\nto set your account's default identity.\nOmit --global to set the identity only in this repository.\n`);
        return { name, email, time };
    }

    commitish(name, text) {
        const sha = this.repo.resolve(name);
        if (!sha) fatal(text ?? `ambiguous argument '${name}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`);
        return this.repo.peel(sha);
    }

    // ───────────── Empezar ─────────────

    cmd_init(args) {
        const { opts, names } = options(args, ['b', 'initial-branch'], ['bare', 'q']);
        const root = names[0] ? this.pc.resolvePath(names[0]) : this.pc.cwd;
        this.pc.makeFolder(root);
        if (this.pc.repos.has(root)) return `Reinitialized existing Git repository in ${root}/.git/\n`;
        this.pc.repos.set(root, new Repo({ branch: opts.b ?? opts['initial-branch'] ?? this.pc.config.get('init.defaultBranch') ?? 'main' }));
        return opts.q ? '' : `Initialized empty Git repository in ${root}/.git/\n`;
    }

    cmd_config(args) {
        const { opts, names } = options(args, [], ['global', 'local', 'list', 'l', 'get', 'unset']);
        const root = this.pc.repoRoot();
        const own = root !== null ? this.pc.repos.get(root).config : null;
        if (opts.list || opts.l) return [...this.pc.config, ...(opts.global ? [] : own ?? [])].map(([k, v]) => `${k}=${v}\n`).join('');
        if (!opts.global && names.length > 1 && !own) fatal('not in a git directory');
        const target = opts.global ? this.pc.config : own;
        if (opts.unset) return target.delete(names[0]) ? '' : fail('', 5);
        if (!/^[\w-]+\..+/.test(names[0] ?? '')) fail(`error: key does not contain a section: ${names[0] ?? ''}`);
        if (names.length === 1) {
            const value = (!opts.global && own?.get(names[0])) || this.pc.config.get(names[0]);
            return value === undefined ? fail('') : `${value}\n`;
        }
        target.set(names[0], names[1]);
    }

    cmd_clone(args) {
        const { names } = options(args, ['b', 'branch', 'depth'], ['q']);
        const url = names[0] ?? fatal('You must specify a repository to clone.');
        const folder = names[1] ?? url.replace(/\/$/, '').split('/').pop().replace(/\.git$/, '');
        const path = this.pc.resolvePath(folder);
        if (this.pc.inside(path).length) fatal(`destination path '${folder}' already exists and is not an empty directory.`);
        let out = `Cloning into '${folder}'...\n`;
        const origin = this.pc.world.remote(url);
        if (!origin) fail(`${/^https?:/.test(url) ? out : ''}${missingRemote(url)}`, 128);
        this.pc.makeFolder(path);
        const repo = new Repo({ branch: origin.branch });
        repo.remotes.set('origin', url);
        this.pc.repos.set(path, repo);
        const cwd = this.pc.cwd;
        this.pc.cwd = path;
        this.open();
        this.copyRefs(origin, 'origin');
        const tip = origin.headSha;
        repo.upstream.set(origin.branch, { remote: 'origin', branch: origin.branch });
        if (tip) {
            repo.refs.set(`refs/heads/${origin.branch}`, tip);
            repo.refs.set('refs/remotes/origin/HEAD', tip);
            repo.log(tip, `clone: from ${url}`);
            this.checkoutTree(tip);
        } else out += 'warning: You appear to have cloned an empty repository.\n';
        this.pc.cwd = cwd;
        return `${out}done.\n`;
    }

    // ───────────── Guardar ─────────────

    cmd_add(args) {
        const { opts, names, paths } = options(args, [], ['A', 'all', 'u', 'update', 'f', 'force', 'p', 'v']);
        const wanted = [...names, ...(paths ?? [])];
        if (opts.p) fail('En esta terminal no está `git add -p`: agregá los archivos enteros.');
        const everything = opts.A || opts.all || opts.u || opts.update;
        if (!wanted.length && !everything) return 'Nothing specified, nothing added.\nhint: Maybe you wanted to say \'git add .\'?\nhint: Turn this message off by running\nhint: "git config advice.addEmptyPathspec false"\n';
        const work = this.work();
        const rules = this.ignores(work);
        const { index, conflicts } = this.repo;
        const forced = opts.f || opts.force;
        const ignored = [];
        for (const written of wanted.length ? wanted : [this.root]) {
            const matches = this.matcher(written);
            let found = false;
            for (const [path, text] of work) {
                if (!matches(path)) continue;
                const known = index.has(path) || conflicts.has(path);
                if (!known && !forced && isIgnored(rules, path)) {
                    if (this.toRoot(written) === path || isIgnored(rules, this.toRoot(written))) ignored.push(written);
                    continue;
                }
                found = true;
                if (!known && (opts.u || opts.update)) continue;
                index.set(path, this.repo.blob(text));
                conflicts.delete(path);
            }
            for (const path of [...index.keys(), ...conflicts.keys()]) {
                if (matches(path) && !work.has(path)) {
                    index.delete(path);
                    conflicts.delete(path);
                    found = true;
                }
            }
            const folder = this.pc.folders.has(this.pc.resolvePath(written)) || this.pc.resolvePath(written) === this.root;
            if (!found && !folder && !ignored.includes(written)) fatal(`pathspec '${written}' did not match any files`);
        }
        if (ignored.length) fail(`The following paths are ignored by one of your .gitignore files:\n${[...new Set(ignored)].join('\n')}\nhint: Use -f if you really want to add them.\nhint: Turn this message off by running\nhint: "git config advice.addIgnoredFile false"`);
    }

    cmd_status(args) {
        const { opts } = options(args, [], ['s', 'short', 'b', 'branch', 'porcelain', 'u']);
        const s = this.status();
        const { repo } = this;
        const loose = this.collapse(s.untracked);
        if (opts.s || opts.short || opts.porcelain) {
            const rows = new Map();
            const rel = (p) => (opts.porcelain ? p : this.rel(p));
            const letter = { 'new file': 'A', modified: 'M', deleted: 'D', renamed: 'R' };
            for (const x of s.staged) rows.set(x.path, [letter[x.kind], ' ', x.from ? `${rel(x.from)} -> ${rel(x.path)}` : rel(x.path)]);
            for (const x of s.unstaged) rows.set(x.path, [rows.get(x.path)?.[0] ?? ' ', letter[x.kind], rows.get(x.path)?.[2] ?? rel(x.path)]);
            for (const p of s.conflicts) {
                const c = repo.conflicts.get(p);
                const [x, y] = !c.base ? ['A', 'A'] : !c.ours ? ['D', 'U'] : !c.theirs ? ['U', 'D'] : ['U', 'U'];
                rows.set(p, [x, y, rel(p)]);
            }
            const lines = sorted(rows.keys()).map((p) => `${rows.get(p)[0]}${rows.get(p)[1]} ${rows.get(p)[2]}`);
            if (opts.b || opts.branch) {
                const t = this.tracking(repo.branch);
                const delta = t ? [t.ahead && `ahead ${t.ahead}`, t.behind && `behind ${t.behind}`].filter(Boolean).join(', ') : '';
                lines.unshift(repo.headSha ? `## ${repo.branch ?? 'HEAD (no branch)'}${t ? `...${t.name}${delta && ` [${delta}]`}` : ''}` : `## No commits yet on ${repo.branch}`);
            }
            return [...lines, ...loose.map((p) => `?? ${rel(p)}`)].map((l) => `${l}\n`).join('');
        }

        let out = '';
        if (repo.rebasing) out += this.rebaseBanner();
        else out += repo.branch ? `On branch ${repo.branch}\n` : `HEAD detached ${this.detachedAt()}\n`;
        const t = this.tracking(repo.branch);
        if (t && !repo.rebasing) out += `${trackingText(t)}\n`;
        if (repo.merging && !repo.rebasing) {
            const { kind } = repo.merging;
            if (kind === 'merge') {
                out += s.conflicts.length
                    ? 'You have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)\n\n'
                    : 'All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)\n\n';
            } else {
                out += `You are currently ${kind === 'revert' ? 'reverting' : 'cherry-picking'} commit ${repo.short(repo.merging.sha)}.\n  (${s.conflicts.length ? `fix conflicts and run "git ${kind} --continue"` : `all conflicts fixed: run "git ${kind} --continue"`})\n  (use "git ${kind} --skip" to skip this patch)\n  (use "git ${kind} --abort" to cancel the ${kind} operation)\n\n`;
            }
        }
        if (!repo.headSha) out += `${t ? '' : '\n'}No commits yet\n\n`;
        const line = (kind, x) => `\t${`${kind}:`.padEnd(12)}${x.from ? `${this.rel(x.from)} -> ` : ''}${this.rel(x.path)}\n`;
        if (s.staged.length) out += `Changes to be committed:\n${['merge', 'cherry-pick'].includes(repo.merging?.kind) || repo.rebasing ? (repo.rebasing ? '  (use "git restore --staged <file>..." to unstage)\n' : '') : repo.headSha ? '  (use "git restore --staged <file>..." to unstage)\n' : '  (use "git rm --cached <file>..." to unstage)\n'}${s.staged.map((x) => line(x.kind, x)).join('')}\n`;
        if (s.conflicts.length) {
            const kinds = s.conflicts.map((p) => [p, conflictKind(repo.conflicts.get(p))]);
            const both = kinds.every(([, k]) => k.startsWith('both'));
            out += `Unmerged paths:\n${['merge', 'cherry-pick'].includes(repo.merging?.kind) ? '' : '  (use "git restore --staged <file>..." to unstage)\n'}  (use "git add${both ? '' : '/rm'} <file>..."${both ? '' : ' as appropriate'} to mark resolution)\n${kinds.map(([p, k]) => `\t${`${k}:`.padEnd(17)}${this.rel(p)}\n`).join('')}\n`;
        }
        if (s.unstaged.length) out += `Changes not staged for commit:\n  (use "git add${s.unstaged.some((x) => x.kind === 'deleted') ? '/rm' : ''} <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n${s.unstaged.map((x) => line(x.kind, x)).join('')}\n`;
        if (loose.length) out += `Untracked files:\n  (use "git add <file>..." to include in what will be committed)\n${loose.map((p) => `\t${this.rel(p)}\n`).join('')}\n`;
        if (!s.staged.length) {
            if (s.unstaged.length || s.conflicts.length) out += 'no changes added to commit (use "git add" and/or "git commit -a")\n';
            else if (loose.length) out += 'nothing added to commit but untracked files present (use "git add" to track)\n';
            else if (!repo.merging && !repo.rebasing) out += repo.headSha ? 'nothing to commit, working tree clean\n' : 'nothing to commit (create/copy files and use "git add" to track)\n';
            else if (repo.rebasing || repo.merging.kind !== 'merge') out += 'nothing to commit, working tree clean\n';
        }
        return out;
    }

    detachedAt() {
        const where = this.repo.detached;
        return where && this.repo.headSha === where.sha ? `at ${where.name}` : `from ${where?.name ?? this.repo.short(this.repo.headSha)}`;
    }

    tracking(branch) {
        const up = this.repo.upstream.get(branch);
        if (!up || !this.repo.headSha) return null;
        const name = `${up.remote}/${up.branch}`;
        const theirs = this.repo.refs.get(`refs/remotes/${name}`);
        if (!theirs) return { name, gone: true };
        const mine = this.repo.refs.get(`refs/heads/${branch}`);
        return { name, ahead: this.repo.walk([mine], [theirs]).length, behind: this.repo.walk([theirs], [mine]).length };
    }

    cmd_commit(args) {
        const { opts, names, paths } = options(args, ['m', 'message', 'author'], ['a', 'all', 'amend', 'no-edit', 'allow-empty', 'q', 'v']);
        const { repo } = this;
        if (opts.message) opts.m = opts.message;
        if (opts.a || opts.all) this.cmd_add(['-u']);
        const only = [...names, ...(paths ?? [])];
        if (only.length) {
            for (const p of only) if (![...repo.index.keys()].some(this.matcher(p))) fail(`error: pathspec '${p}' did not match any file(s) known to git`);
            this.cmd_add(only);
        }
        if (repo.conflicts.size) fail(`${sorted(repo.conflicts.keys()).map((p) => `U\t${p}\n`).join('')}error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.`, 128);
        const old = repo.headSha;
        if (opts.amend && !old) fatal('You have nothing to amend.');
        const previous = opts.amend ? repo.commit(old) : null;
        const tree = repo.tree(repo.index);
        const baseTree = opts.amend ? previous.parents[0] && repo.commit(previous.parents[0]).tree : old && repo.commit(old).tree;
        if (!opts['allow-empty'] && !repo.merging && (opts.amend ? false : baseTree ? baseTree === tree : repo.index.size === 0)) {
            const said = this.cmd_status([]);
            fail(said.replace(/\n$/, ''));
        }
        let message = opts.m ?? (opts['no-edit'] || repo.merging ? previous?.message ?? repo.merging?.message : null);
        if (message === null || message === undefined) {
            return { editor: 'commit', title: 'El mensaje del commit', text: previous?.message ?? '', resume: (text) => this.cmd_commit([...args.filter((a) => a !== '-v'), '-m', text]) };
        }
        message = cleanMessage(message);
        if (!message) fail('Aborting commit due to empty commit message.');
        // Sin pasar por el editor, Git deja en el mensaje los renglones «# Conflicts» que escribió el merge.
        if (opts['no-edit'] && opts.m === undefined && !previous && repo.merging?.conflicted) message = `${message.trimEnd()}\n\n# Conflicts:\n${repo.merging.conflicted.map((p) => `#\t${p}\n`).join('')}`;
        const committer = this.person();
        const picked = repo.merging?.kind === 'cherry-pick' ? repo.commit(repo.merging.sha).author : null;
        const author = previous?.author ?? picked ?? committer;
        const parents = previous ? previous.parents : [...(old ? [old] : []), ...(repo.merging?.kind === 'merge' ? [repo.merging.sha] : [])];
        const sha = repo.commitObject({ tree, parents, author, committer, message });
        const wasMerge = parents.length > 1;
        repo.move(sha, `commit${previous ? ' (amend)' : !old ? ' (initial)' : wasMerge ? ' (merge)' : repo.merging?.kind === 'cherry-pick' ? ' (cherry-pick)' : ''}: ${repo.subject(sha)}`);
        repo.merging = null;
        return opts.q ? '' : this.commitSummary(sha);
    }

    commitSummary(sha, dated = null) {
        const { repo } = this;
        const c = repo.commit(sha);
        const where = `${repo.rebasing ? 'detached HEAD' : repo.branch ?? 'detached HEAD'}${c.parents.length ? '' : ' (root-commit)'}`;
        const date = !(dated ?? c.author.time !== c.committer.time) ? '' : ` Date: ${dateText(c.author.time)}\n`;
        const stat = c.parents.length > 1 ? '' : this.summary(repo.filesOf(c.parents[0]), repo.filesOf(sha), false);
        return `[${where} ${repo.short(sha)}] ${repo.subject(sha)}\n${date}${stat}`;
    }

    /** « 1 file changed, 2 insertions(+)», con los renglones por archivo si `files`. */
    summary(before, after, files = true) {
        const list = this.compare(before, after);
        if (!list.length) return '';
        let added = 0;
        let removed = 0;
        const rows = list.map((x) => {
            const n = countChanges(this.repo.text(x.old), this.repo.text(x.new));
            added += n.added;
            removed += n.removed;
            return { name: x.from ? renameText(x.from, x.path) : x.path, ...n };
        });
        let out = '';
        if (files) {
            const width = Math.max(...rows.map((r) => r.name.length));
            const most = Math.max(...rows.map((r) => r.added + r.removed));
            const digits = String(most).length;
            const room = Math.max(6, 80 - 6 - digits - width);
            for (const r of rows) {
                const total = r.added + r.removed;
                let [plus, minus] = [r.added, r.removed];
                if (most > room) {
                    const scale = (n) => (n ? 1 + Math.floor(n * (room - 1) / most) : 0);
                    const all = scale(total);
                    if (plus && minus) {
                        if (plus < minus) { plus = scale(plus); minus = Math.max(1, all - plus); } else { minus = scale(minus); plus = Math.max(1, all - minus); }
                    } else { plus = scale(plus); minus = scale(minus); }
                }
                out += ` ${r.name.padEnd(width)} | ${String(total).padStart(digits)}${total ? ' ' : ''}${'+'.repeat(plus)}${'-'.repeat(minus)}\n`;
            }
        }
        out += ` ${plural(rows.length, 'file')} changed${added || (!added && !removed) ? `, ${plural(added, 'insertion')}(+)` : ''}${removed || (!added && !removed) ? `, ${plural(removed, 'deletion')}(-)` : ''}\n`;
        for (const x of list) {
            if (x.from) out += ` rename ${renameText(x.from, x.path)} (100%)\n`;
            else if (!x.old) out += ` create mode 100644 ${x.path}\n`;
            else if (!x.new) out += ` delete mode 100644 ${x.path}\n`;
        }
        return out;
    }

    compare(before, after, matches = () => true) {
        const list = [];
        for (const path of sorted(new Set([...before.keys(), ...after.keys()]))) {
            const [old, now] = [before.get(path), after.get(path)];
            if (old !== now && matches(path)) list.push({ path, old, new: now, kind: !old ? 'new file' : !now ? 'deleted' : 'modified' });
        }
        renames(list, before, after);
        return list;
    }

    // ───────────── Mirar ─────────────

    patch(before, after, matches) {
        let out = '';
        for (const x of this.compare(before, after, matches)) {
            out += `diff --git a/${x.from ?? x.path} b/${x.path}\n`;
            if (x.from) { out += `similarity index 100%\nrename from ${x.from}\nrename to ${x.path}\n`; continue; }
            if (!x.old) out += 'new file mode 100644\n';
            if (!x.new) out += 'deleted file mode 100644\n';
            const name = (sha) => (sha ? this.repo.short(sha) : '0000000');
            out += `index ${name(x.old)}..${name(x.new)}${x.old && x.new ? ' 100644' : ''}\n`;
            const lines = hunks(this.repo.text(x.old), this.repo.text(x.new));
            if (lines.length) out += `--- ${x.old ? `a/${x.path}` : '/dev/null'}\n+++ ${x.new ? `b/${x.path}` : '/dev/null'}\n${lines.join('\n')}\n`;
        }
        return out;
    }

    /** El diff de a dos (`diff --cc`): cómo quedó un archivo contra las dos ramas que se juntaron. */
    combined(path, ours, theirs, text, sha) {
        const { repo } = this;
        const now = splitLines(text);
        const olds = [ours, theirs].map((s) => splitLines(repo.text(s)));
        const kept = olds.map((old) => keptLines(old, now));
        const rows = [];
        const at = [0, 0];
        for (let i = 0; i <= now.length; i++) {
            const lost = olds.map((old, k) => {
                let next = i;
                while (next < now.length && !kept[k].has(next)) next++;
                const until = next === now.length ? old.length : kept[k].get(next);
                const gone = old.slice(at[k], until);
                at[k] = until;
                return gone;
            });
            const shared = lost[0].filter((l) => lost[1].includes(l));
            lost[0].forEach((l) => rows.push({ flags: shared.includes(l) ? '--' : '- ', text: l, uses: [1, shared.includes(l) ? 1 : 0, 0] }));
            lost[1].filter((l) => !shared.includes(l)).forEach((l) => rows.push({ flags: ' -', text: l, uses: [0, 1, 0] }));
            if (i === now.length) break;
            const has = kept.map((k) => k.has(i));
            has.forEach((h, k) => { if (h) at[k]++; });
            rows.push({ flags: has.map((h) => (h ? ' ' : '+')).join(''), text: now[i], uses: [has[0] ? 1 : 0, has[1] ? 1 : 0, 1] });
        }
        // Solo interesa donde quedó distinto de las dos.
        const shown = new Set();
        for (let i = 0; i < rows.length;) {
            if (rows[i].flags === '  ') { i++; continue; }
            let end = i;
            while (end < rows.length && rows.slice(end, end + 3).some((r) => r.flags !== '  ')) end++;
            if ([0, 1].every((k) => rows.slice(i, end).some((r) => r.flags[k] !== ' '))) for (let k = Math.max(0, i - 3); k < Math.min(rows.length, end + 3); k++) shown.add(k);
            i = end;
        }
        let out = '';
        const line = [1, 1, 1];
        for (let i = 0; i < rows.length; i++) {
            if (shown.has(i) && !shown.has(i - 1)) {
                let end = i;
                while (shown.has(end)) end++;
                const size = [0, 1, 2].map((k) => rows.slice(i, end).reduce((n, r) => n + r.uses[k], 0));
                out += `@@@ -${line[0]},${size[0]} -${line[1]},${size[1]} +${line[2]},${size[2]} @@@\n`;
            }
            if (shown.has(i)) out += `${rows[i].flags}${rows[i].text.replace(/\n$/, '')}\n`;
            rows[i].uses.forEach((n, k) => { line[k] += n; });
        }
        return `diff --cc ${path}\nindex ${[ours, theirs].map((s) => (s ? repo.short(s) : '0000000')).join(',')}..${sha ? repo.short(sha) : '0000000'}\n--- a/${path}\n+++ b/${path}\n${out}`;
    }

    workBlobs() {
        const out = new Map();
        const work = this.work();
        for (const path of this.repo.index.keys()) if (work.has(path)) out.set(path, this.repo.blob(work.get(path)));
        return out;
    }

    cmd_diff(args) {
        const { opts, names, paths } = options(args, [], ['staged', 'cached', 'stat', 'name-only', 'name-status']);
        const revs = [];
        const files = [...(paths ?? [])];
        for (const n of names) {
            if (!paths && n.includes('..')) {
                const three = n.includes('...');
                const [a, b] = n.split(three ? '...' : '..').map((r) => this.commitish(r || 'HEAD'));
                revs.push(three ? this.repo.mergeBase(a, b) : a, b);
            } else if (!files.length && this.repo.resolve(n)) revs.push(this.commitish(n));
            else if ([...this.repo.index.keys(), ...this.work().keys()].some(this.matcher(n))) files.push(n);
            else this.commitish(n);
        }
        const tests = files.map((f) => this.matcher(f));
        const matches = (p) => !tests.length || tests.some((t) => t(p));
        const { repo } = this;
        let [before, after] = [repo.index, null];
        if (opts.staged || opts.cached) [before, after] = [filter(repo.filesOf(revs[0] ?? repo.headSha), (p) => !repo.conflicts.has(p)), repo.index];
        else if (revs.length === 2) [before, after] = revs.map((r) => repo.filesOf(r));
        else {
            if (revs.length === 1) before = repo.filesOf(revs[0]);
            after = this.workBlobs();
        }
        if (opts.stat) return this.summary(filter(before, matches), filter(after, matches)).replace(/^ (create|delete|rename) .*\n/gm, '');
        const list = () => this.compare(before, after, matches);
        if (opts['name-only']) return list().map((x) => `${x.path}\n`).join('');
        if (opts['name-status']) return list().map((x) => (x.from ? `R100\t${x.from}\t${x.path}\n` : `${{ 'new file': 'A', deleted: 'D', modified: 'M' }[x.kind]}\t${x.path}\n`)).join('');
        let out = '';
        if (after === repo.index) for (const p of sorted(repo.conflicts.keys())) if (matches(p)) out += `* Unmerged path ${p}\n`;
        if (before === repo.index) {
            const work = this.work();
            for (const [p, c] of [...repo.conflicts].sort((x, y) => compareBytes(x[0], y[0]))) {
                if (matches(p)) out += c.ours && c.theirs && work.has(p) ? this.combined(p, c.ours, c.theirs, work.get(p), null) : `* Unmerged path ${p}\n`;
            }
        }
        return out + this.patch(before, after, matches);
    }

    /** Los nombres que apuntan a un commit: « (HEAD -> main, origin/main)». */
    decoration(sha) {
        const { repo } = this;
        const names = [];
        if (repo.headSha === sha) names.push(repo.branch ? `HEAD -> ${repo.branch}` : 'HEAD');
        for (const t of repo.list('refs/tags/').reverse()) if (repo.peel(repo.refs.get(`refs/tags/${t}`)) === sha) names.push(`tag: ${t}`);
        for (const r of repo.list('refs/remotes/').reverse()) if (repo.refs.get(`refs/remotes/${r}`) === sha) names.push(r);
        for (const b of repo.branches().reverse()) if (repo.refs.get(`refs/heads/${b}`) === sha && b !== repo.branch) names.push(b);
        return names.length ? ` (${names.join(', ')})` : '';
    }

    commitText(sha) {
        const c = this.repo.commit(sha);
        return `commit ${sha}${this.decoration(sha)}\n${c.parents.length > 1 ? `Merge: ${c.parents.map((p) => this.repo.short(p)).join(' ')}\n` : ''}Author: ${c.author.name} <${c.author.email}>\nDate:   ${dateText(c.author.time)}\n\n${c.message.replace(/\n$/, '').split('\n').map((l) => `    ${expandTabs(l)}`).join('\n')}\n`;
    }

    cmd_log(args) {
        const { opts, names, paths } = options(args, ['n', 'max-count', 'author', 'grep'], ['oneline', 'graph', 'all', 'stat', 'p', 'patch', 'decorate', 'reverse', 'no-merges', 'merges']);
        const { repo } = this;
        if (!repo.headSha && !opts.all && !names.length) fatal(`your current branch '${repo.branch}' does not have any commits yet`);
        const tips = [];
        const hidden = [];
        const files = [...(paths ?? [])];
        let limit = Number(opts.n ?? opts['max-count'] ?? Infinity);
        for (const n of names) {
            if (/^-\d+$/.test(n)) limit = Number(n.slice(1));
            else if (n.includes('..')) {
                const [a, b] = n.split('..').map((r) => this.commitish(r || 'HEAD'));
                hidden.push(a);
                tips.push(b);
            } else if (n.startsWith('^')) hidden.push(this.commitish(n.slice(1)));
            else if (repo.resolve(n)) tips.push(this.commitish(n));
            else if ([...repo.index.keys()].some(this.matcher(n))) files.push(n);
            else this.commitish(n);
        }
        if (opts.all) tips.push(...[...repo.refs.keys()].map((r) => repo.peel(repo.refs.get(r))), ...(repo.headSha ? [repo.headSha] : []), ...repo.stash.slice(0, 1).map((s) => s.sha));
        if (!tips.length) tips.push(repo.headSha);
        let list = repo.walk(tips, hidden, { topo: Boolean(opts.graph) });
        if (files.length) {
            const tests = files.map((f) => this.matcher(f));
            list = list.filter((s) => repo.commit(s).parents.length < 2 && this.compare(repo.filesOf(repo.commit(s).parents[0]), repo.filesOf(s), (p) => tests.some((t) => t(p))).length);
        }
        if (opts.author) list = list.filter((s) => `${repo.commit(s).author.name} <${repo.commit(s).author.email}>`.includes(opts.author));
        if (opts.grep) list = list.filter((s) => repo.commit(s).message.includes(opts.grep));
        if (opts['no-merges']) list = list.filter((s) => repo.commit(s).parents.length < 2);
        if (opts.merges) list = list.filter((s) => repo.commit(s).parents.length > 1);
        list = list.slice(0, limit);
        if (opts.reverse) list.reverse();
        const text = (sha) => {
            const c = repo.commit(sha);
            let t = opts.oneline ? `${repo.short(sha)}${this.decoration(sha)} ${repo.subject(sha)}\n` : this.commitText(sha);
            if ((opts.p || opts.patch || opts.stat) && c.parents.length < 2) {
                const pair = [repo.filesOf(c.parents[0]), repo.filesOf(sha)];
                const body = opts.stat ? this.summary(...pair).replace(/^ (create|delete|rename) .*\n/gm, '') : this.patch(...pair);
                if (body) t += (opts.oneline ? '' : '\n') + body;
            }
            return t;
        };
        if (opts.graph) return graphLines(list, (s) => repo.commit(s).parents, (s) => text(s).replace(/\n$/, '').split('\n'), { gap: !opts.oneline });
        return list.map(text).join(opts.oneline ? '' : '\n');
    }

    cmd_show(args) {
        const { opts, names } = options(args, [], ['stat', 'oneline', 'name-only']);
        const { repo } = this;
        const name = names[0] ?? 'HEAD';
        if (name.includes(':')) {
            const [rev, path] = name.split(/:(.*)/s);
            const sha = this.commitish(rev || 'HEAD');
            const blob = repo.filesOf(sha).get(path);
            return blob ? repo.text(blob) : fatal(`path '${path}' does not exist in '${rev}'`);
        }
        let out = '';
        const raw = repo.resolve(name) ?? this.commitish(name);
        const tag = repo.objects.get(raw);
        if (tag.type === 'tag') out = `tag ${tag.name}\nTagger: ${tag.tagger.name} <${tag.tagger.email}>\nDate:   ${dateText(tag.tagger.time)}\n\n${tag.message}\n`;
        const sha = repo.peel(raw);
        const c = repo.commit(sha);
        if (c.type === 'blob') return c.text;
        out += opts.oneline ? `${repo.short(sha)}${this.decoration(sha)} ${repo.subject(sha)}\n` : this.commitText(sha);
        if (c.parents.length > 1) {
            const [a, b, now] = [...c.parents, sha].map((s) => repo.filesOf(s));
            const both = sorted(now.keys()).filter((p) => a.get(p) !== now.get(p) && b.get(p) !== now.get(p));
            const body = both.map((p) => this.combined(p, a.get(p), b.get(p), repo.text(now.get(p)), now.get(p))).join('');
            return `${out}${opts.oneline ? '' : '\n'}${body}`;
        }
        const pair = [repo.filesOf(c.parents[0]), repo.filesOf(sha)];
        const body = opts.stat ? this.summary(...pair).replace(/^ (create|delete|rename) .*\n/gm, '') : opts['name-only'] ? this.compare(...pair).map((x) => `${x.path}\n`).join('') : this.patch(...pair);
        return out + (body ? (opts.oneline ? '' : '\n') + body : '');
    }

    cmd_reflog() {
        return this.repo.reflog.map((r, i) => `${this.repo.short(r.sha)}${this.decoration(r.sha)} HEAD@{${i}}: ${r.action}\n`).join('');
    }

    cmd_blame(args) {
        const path = this.toRoot(args[0] ?? fail('usage: git blame [<options>] [<rev-opts>] [<rev>] [--] <file>', 129));
        const { repo } = this;
        const blob = repo.filesOf(repo.headSha).get(path) ?? fatal(`no such path '${path}' in HEAD`);
        let lines = splitLines(repo.text(blob)).map((text, i) => ({ text, at: i, sha: null }));
        const total = lines.length;
        let sha = repo.headSha;
        while (sha && lines.some((l) => !l.sha)) {
            const parent = repo.commit(sha).parents[0];
            const before = parent ? splitLines(repo.text(repo.filesOf(parent).get(path))) : [];
            const now = splitLines(repo.text(repo.filesOf(sha).get(path)));
            const kept = keptLines(before, now);
            for (const l of lines) if (!l.sha) { if (kept.has(l.at)) l.at = kept.get(l.at); else l.sha = sha; }
            sha = parent;
        }
        const width = Math.max(...lines.map((l) => repo.commit(l.sha).author.name.length));
        return lines.map((l, i) => {
            const c = repo.commit(l.sha);
            const d = local(c.author.time);
            const root = !c.parents.length;
            return `${root ? `^${l.sha.slice(0, 7)}` : l.sha.slice(0, 8)} (${c.author.name.padEnd(width)} ${d.getUTCFullYear()}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())} -0300 ${String(i + 1).padStart(String(total).length)}) ${l.text.replace(/\n$/, '')}\n`;
        }).join('');
    }

    // ───────────── Volver atrás ─────────────

    cmd_restore(args) {
        const { opts, names, paths } = options(args, ['s', 'source'], ['staged', 'S', 'worktree', 'W', 'ours', 'theirs']);
        const { repo } = this;
        const list = [...names, ...(paths ?? [])];
        if (!list.length) fatal('you must specify path(s) to restore');
        const staged = opts.staged || opts.S;
        const worktree = opts.worktree || opts.W || !staged;
        const from = opts.s ?? opts.source;
        const source = from ? repo.filesOf(this.commitish(from, `could not resolve ${from}`)) : staged ? repo.filesOf(repo.headSha) : repo.index;
        if (staged && !from && !repo.headSha) fatal('could not resolve HEAD');
        for (const written of list) {
            const matches = this.matcher(written);
            const known = [...new Set([...source.keys(), ...(staged || from ? repo.index.keys() : []), ...repo.conflicts.keys()])].filter(matches);
            if (!known.length) fail(`error: pathspec '${written}' did not match any file(s) known to git`);
            for (const path of known) {
                let sha = source.get(path);
                const c = repo.conflicts.get(path);
                if (c && !staged && !from) {
                    if (!opts.ours && !opts.theirs) fail(`error: path '${path}' is unmerged`);
                    sha = opts.ours ? c.ours : c.theirs;
                }
                if (staged) {
                    repo.conflicts.delete(path);
                    if (sha) repo.index.set(path, sha); else repo.index.delete(path);
                }
                if (worktree) { if (sha) this.write(path, repo.text(sha)); else this.remove(path); }
            }
        }
    }

    cmd_reset(args) {
        const { opts, names, paths } = options(args, [], ['soft', 'mixed', 'hard', 'q']);
        const { repo } = this;
        let rest = names;
        let target = repo.headSha;
        if (names.length && repo.resolve(names[0]) && !(paths === null && this.work().has(names[0]))) {
            target = this.commitish(names[0]);
            rest = names.slice(1);
        } else if (names.length && ![...repo.index.keys(), ...repo.filesOf(repo.headSha).keys()].some(this.matcher(names[0]))) this.commitish(names[0]);
        const files = [...rest, ...(paths ?? [])];
        if (files.length) {
            if (opts.hard || opts.soft) fatal(`Cannot do ${opts.hard ? 'hard' : 'soft'} reset with paths.`);
            const source = repo.filesOf(target);
            for (const written of files) {
                const matches = this.matcher(written);
                for (const path of new Set([...source.keys(), ...repo.index.keys()])) {
                    if (!matches(path)) continue;
                    if (source.has(path)) repo.index.set(path, source.get(path)); else repo.index.delete(path);
                }
            }
            return this.unstagedAfterReset();
        }
        const before = repo.headSha;
        if (target) {
            repo.origHead = before;
            repo.move(target, `reset: moving to ${names[0] ?? 'HEAD'}`);
        }
        if (opts.soft) return '';
        repo.merging = null;
        if (opts.hard) {
            const now = repo.filesOf(target);
            const had = new Set([...repo.index.keys(), ...repo.filesOf(before).keys(), ...repo.conflicts.keys()]);
            repo.conflicts.clear();
            for (const p of had) if (!now.has(p)) this.remove(p);
            for (const [p, sha] of now) this.write(p, repo.text(sha));
            repo.index = new Map(now);
            return `HEAD is now at ${repo.short(target)} ${repo.subject(target)}\n`;
        }
        repo.conflicts.clear();
        repo.index = new Map(repo.filesOf(target));
        return opts.q ? '' : this.unstagedAfterReset();
    }

    unstagedAfterReset() {
        const { unstaged } = this.status();
        return unstaged.length ? `Unstaged changes after reset:\n${unstaged.map((x) => `${x.kind === 'deleted' ? 'D' : 'M'}\t${this.rel(x.path)}\n`).join('')}` : '';
    }

    cmd_rm(args) {
        const { opts, names, paths } = options(args, [], ['cached', 'r', 'f', 'force', 'q']);
        const { repo } = this;
        let out = '';
        const work = this.work();
        const head = repo.filesOf(repo.headSha);
        for (const written of [...names, ...(paths ?? [])]) {
            const matches = this.matcher(written);
            const list = [...repo.index.keys(), ...repo.conflicts.keys()].filter(matches).sort(compareBytes);
            if (!list.length) fatal(`pathspec '${written}' did not match any files`);
            if (this.pc.folders.has(this.pc.resolvePath(written)) && !opts.r) fatal(`not removing '${written}' recursively without -r`);
            for (const p of list) {
                if (!opts.cached && !opts.f && !opts.force && !repo.conflicts.has(p)) {
                    if (work.has(p) && work.get(p) !== repo.text(repo.index.get(p))) fail(`error: the following file has local modifications:\n    ${p}\n(use --cached to keep the file, or -f to force removal)`);
                    if (repo.index.get(p) !== head.get(p)) fail(`error: the following file has changes staged in the index:\n    ${p}\n(use --cached to keep the file, or -f to force removal)`);
                }
                repo.index.delete(p);
                repo.conflicts.delete(p);
                if (!opts.cached) this.remove(p);
                out += `rm '${p}'\n`;
            }
        }
        return opts.q ? '' : out;
    }

    cmd_mv(args) {
        const { names } = options(args, [], ['f', 'k', 'v']);
        const [from, to] = names;
        if (!to) fail('usage: git mv [<options>] <source>... <destination>', 129);
        const a = this.toRoot(from);
        let b = this.toRoot(to);
        if (this.pc.folders.has(this.pc.resolvePath(to))) b += `/${a.split('/').pop()}`;
        const moving = [...this.repo.index.keys()].filter((p) => p === a || p.startsWith(`${a}/`));
        if (!moving.length) fatal(`${this.work().has(a) ? 'not under version control' : 'bad source'}, source=${a}, destination=${b}`);
        if (this.work().has(b)) fatal(`destination exists, source=${a}, destination=${b}`);
        for (const p of moving) {
            const next = b + p.slice(a.length);
            const sha = this.repo.index.get(p);
            this.repo.index.delete(p);
            this.repo.index.set(next, sha);
            this.write(next, this.work().get(p) ?? this.repo.text(sha));
            this.remove(p);
        }
    }

    cmd_revert(args) {
        const { opts, names } = options(args, ['m'], ['no-edit', 'continue', 'abort', 'skip']);
        const { repo } = this;
        if (opts.continue || opts.abort || opts.skip) return this.sequencer('revert', opts);
        let out = '';
        for (const name of names) {
            const sha = this.commitish(name, `bad revision '${name}'`);
            const c = repo.commit(sha);
            if (c.parents.length > 1 && !opts.m) fail(`error: commit ${sha} is a merge but no -m option was given.\nfatal: revert failed`, 128);
            const parent = c.parents[Number(opts.m ?? 1) - 1];
            this.needClean('reverted', 'revert');
            const subject = repo.subject(sha);
            const again = subject.match(/^Revert "(.*)"$/);
            const message = `${again ? `Reapply "${again[1]}"` : `Revert "${subject}"`}\n\nThis reverts commit ${sha}${c.parents.length > 1 ? `, reversing\nchanges made to ${parent}` : ''}.\n`;
            const said = this.applyTree(sha, parent, { ours: 'HEAD', theirs: `parent of ${repo.short(sha)} (${subject})` });
            if (repo.conflicts.size) {
                repo.merging = { kind: 'revert', sha, message };
                fail(`${said}error: could not revert ${repo.short(sha)}... ${subject}\nhint: After resolving the conflicts, mark them with\nhint: "git add/rm <pathspec>", then run\nhint: "git revert --continue".\nhint: You can instead skip this commit with "git revert --skip".\nhint: To abort and get back to the state before "git revert",\nhint: run "git revert --abort".`);
            }
            const me = this.person();
            const made = repo.commitObject({ tree: repo.tree(repo.index), parents: [repo.headSha], author: me, committer: me, message });
            repo.move(made, `revert: ${repo.subject(made)}`);
            out += said + this.commitSummary(made, true);
        }
        return out;
    }

    cmd_cherry_pick(args) {
        const { opts, names } = options(args, [], ['continue', 'abort', 'skip', 'x']);
        const { repo } = this;
        if (opts.continue || opts.abort || opts.skip) return this.sequencer('cherry-pick', opts);
        let out = '';
        const list = names.flatMap((n) => {
            if (!n.includes('..')) return [this.commitish(n, `bad revision '${n}'`)];
            const [a, b] = n.split('..').map((r) => this.commitish(r || 'HEAD', `bad revision '${n}'`));
            return repo.walk([b], [a]).reverse();
        });
        for (const sha of list) {
            const c = repo.commit(sha);
            this.needClean('cherry-picked', 'cherry-pick');
            const said = this.applyTree(c.parents[0], sha, { ours: 'HEAD', theirs: `${repo.short(sha)} (${repo.subject(sha)})` });
            if (repo.conflicts.size) {
                repo.merging = { kind: 'cherry-pick', sha, message: c.message };
                fail(`${said}error: could not apply ${repo.short(sha)}... ${repo.subject(sha)}\nhint: After resolving the conflicts, mark them with\nhint: "git add/rm <pathspec>", then run\nhint: "git cherry-pick --continue".\nhint: You can instead skip this commit with "git cherry-pick --skip".\nhint: To abort and get back to the state before "git cherry-pick",\nhint: run "git cherry-pick --abort".`);
            }
            const made = repo.commitObject({ tree: repo.tree(repo.index), parents: [repo.headSha], author: c.author, committer: this.person(), message: c.message });
            repo.move(made, `cherry-pick: ${repo.subject(made)}`);
            out += said + this.commitSummary(made, true);
        }
        return out;
    }

    sequencer(kind, opts) {
        const { repo } = this;
        if (repo.merging?.kind !== kind) fail(`error: no cherry-pick or revert in progress\nfatal: ${kind} failed`, 128);
        if (opts.continue) return this.cmd_commit(['--no-edit']);
        this.checkoutTree(repo.headSha);
        repo.log(repo.headSha, `reset: moving to ${repo.headSha}`);
        repo.merging = null;
        return '';
    }

    needClean(done, command) {
        const s = this.status();
        if (s.staged.length) fail(`error: your local changes would be overwritten by ${command}.\nhint: commit your changes or stash them to proceed.\nfatal: ${command} failed`, 128);
        return s;
    }

    cmd_stash(args) {
        const { repo } = this;
        const [sub = 'push', ...rest] = args[0]?.startsWith('-') ? ['push', ...args] : args;
        const at = (name) => {
            const n = Number(String(name ?? '0').match(/\d+/)?.[0] ?? 0);
            if (!repo.stash.length) fail('No stash entries found.');
            if (!repo.stash[n]) fail(`error: stash@{${n}} is not a valid reference`);
            return n;
        };
        if (sub === 'list') return repo.stash.map((s, i) => `stash@{${i}}: ${s.title}\n`).join('');
        if (sub === 'push' || sub === 'save') {
            const { opts, names } = options(rest, ['m', 'message'], ['u', 'include-untracked']);
            if (!repo.headSha) fail('You do not have the initial commit yet');
            const s = this.status();
            const extra = opts.u || opts['include-untracked'] ? s.untracked : [];
            if (repo.conflicts.size) fail(`${sorted(repo.conflicts.keys()).map((p) => `${p}: needs merge\n`).join('')}`.trimEnd());
            if (!s.staged.length && !s.unstaged.length && !extra.length) return 'No local changes to save\n';
            const about = `${repo.branch ?? '(no branch)'}: ${repo.short(repo.headSha)} ${repo.subject(repo.headSha)}`;
            const message = opts.m ?? opts.message ?? (sub === 'save' ? names[0] : undefined);
            const title = message ? `On ${repo.branch ?? '(no branch)'}: ${message}` : `WIP on ${about}`;
            const me = this.person();
            const index = repo.commitObject({ tree: repo.tree(repo.index), parents: [repo.headSha], author: me, committer: me, message: `index on ${about}\n` });
            const loose = new Map(extra.map((p) => [p, repo.blob(this.work().get(p))]));
            const parents = [repo.headSha, index];
            if (extra.length) parents.push(repo.commitObject({ tree: repo.tree(loose), parents: [], author: me, committer: me, message: `untracked files on ${about}\n` }));
            const sha = repo.commitObject({ tree: repo.tree(this.workBlobs()), parents, author: me, committer: me, message: title });
            repo.stash.unshift({ sha, title, loose });
            extra.forEach((p) => this.remove(p));
            this.checkoutTree(repo.headSha);
            return `Saved working directory and index state ${title}\n`;
        }
        if (sub === 'drop') {
            const n = at(rest[0]);
            const [gone] = repo.stash.splice(n, 1);
            return `Dropped ${rest[0] ? `stash@{${n}}` : 'refs/stash@{0}'} (${gone.sha})\n`;
        }
        if (sub === 'clear') { repo.stash = []; return ''; }
        if (sub === 'show') {
            const s = repo.stash[at(rest[0])];
            return this.summary(repo.filesOf(repo.commit(s.sha).parents[0]), repo.filesOf(s.sha)).replace(/^ (create|delete|rename) .*\n/gm, '');
        }
        if (sub === 'pop' || sub === 'apply') {
            const n = at(rest[0]);
            const s = repo.stash[n];
            const parent = repo.commit(s.sha).parents[0];
            const touched = this.compare(repo.filesOf(parent), repo.filesOf(s.sha)).map((x) => x.path);
            const dirty = this.status().unstaged.map((x) => x.path).filter((p) => touched.includes(p));
            if (dirty.length) fail(`error: Your local changes to the following files would be overwritten by merge:\n${dirty.map((p) => `\t${p}\n`).join('')}Please commit your changes or stash them before you merge.\nAborting${sub === 'pop' ? '\nThe stash entry is kept in case you need it again.' : ''}`);
            const before = new Map(repo.index);
            const said = this.applyTree(parent, s.sha, { ours: 'Updated upstream', theirs: 'Stashed changes' });
            if (repo.conflicts.size) fail(`${said}${this.cmd_status([])}${sub === 'pop' ? 'The stash entry is kept in case you need it again.' : ''}`.trimEnd());
            // Lo guardado vuelve a la carpeta; lo nuevo queda preparado, como en Git.
            for (const p of [...repo.index.keys()]) if (before.has(p)) repo.index.set(p, before.get(p));
            for (const [p, sha] of before) if (!repo.index.has(p)) repo.index.set(p, sha);
            for (const [p, sha] of s.loose) this.write(p, repo.text(sha));
            const out = said + this.cmd_status([]);
            if (sub === 'apply') return out;
            repo.stash.splice(n, 1);
            return `${out}Dropped ${rest[0] ? `stash@{${n}}` : 'refs/stash@{0}'} (${s.sha})\n`;
        }
        return fail(`error: unknown subcommand: \`${sub}'`, 129);
    }

    // ───────────── Ramas ─────────────

    cmd_branch(args) {
        const { opts, names } = options(args, ['u', 'set-upstream-to'], ['a', 'all', 'r', 'v', 'vv', 'd', 'D', 'm', 'M', 'delete', 'show-current', 'merged', 'no-merged']);
        const { repo } = this;
        if (opts['show-current']) return repo.branch ? `${repo.branch}\n` : '';
        const up = opts.u ?? opts['set-upstream-to'];
        if (up) {
            const [remote, ...rest] = up.split('/');
            if (!repo.refs.has(`refs/remotes/${up}`)) fatal(`the requested upstream branch '${up}' does not exist`);
            repo.upstream.set(names[0] ?? repo.branch, { remote, branch: rest.join('/') });
            return `branch '${names[0] ?? repo.branch}' set up to track '${up}'.\n`;
        }
        if (opts.d || opts.D || opts.delete) {
            let out = '';
            for (const name of names) {
                const sha = repo.refs.get(`refs/heads/${name}`);
                if (!sha) fail(`error: branch '${name}' not found`);
                if (name === repo.branch) fail(`error: cannot delete branch '${name}' used by worktree at '${this.root}'`);
                const u = repo.upstream.get(name);
                const base = (u && repo.refs.get(`refs/remotes/${u.remote}/${u.branch}`)) ?? repo.headSha;
                if (!opts.D && !repo.isAncestor(sha, base)) fail(`error: the branch '${name}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${name}'`);
                repo.refs.delete(`refs/heads/${name}`);
                repo.upstream.delete(name);
                out += `Deleted branch ${name} (was ${repo.short(sha)}).\n`;
            }
            return out;
        }
        if (opts.m || opts.M) {
            const [from, to] = names.length > 1 ? names : [repo.branch, names[0]];
            if (!opts.M && repo.refs.has(`refs/heads/${to}`) && from !== to) fatal(`a branch named '${to}' already exists`);
            const sha = repo.refs.get(`refs/heads/${from}`);
            if (sha) { repo.refs.delete(`refs/heads/${from}`); repo.refs.set(`refs/heads/${to}`, sha); } else if (from !== repo.branch) fatal(`no branch named '${from}'`);
            if (repo.upstream.has(from)) { repo.upstream.set(to, repo.upstream.get(from)); repo.upstream.delete(from); }
            if (repo.branch === from) repo.head = { ref: `refs/heads/${to}` };
            return '';
        }
        if (names.length && !opts.merged && !opts['no-merged']) {
            this.createBranch(names[0], names[1]);
            return this.trackIfRemote(names[0], names[1]);
        }
        const rows = [];
        const base = opts.merged || opts['no-merged'] ? this.commitish(names[0] ?? 'HEAD') : null;
        const shown = (sha) => !base || repo.isAncestor(sha, base) === Boolean(opts.merged);
        if (!opts.r) {
            if (!repo.branch) rows.push(['*', `(HEAD detached ${this.detachedAt()})`, repo.headSha]);
            for (const b of repo.branches()) if (shown(repo.refs.get(`refs/heads/${b}`))) rows.push([b === repo.branch ? '*' : ' ', b, repo.refs.get(`refs/heads/${b}`)]);
        }
        if (opts.a || opts.all || opts.r) {
            for (const r of repo.list('refs/remotes/')) {
                const name = `${opts.r ? '' : 'remotes/'}${r}`;
                rows.push([' ', r.endsWith('/HEAD') ? `${name} -> ${r.replace('HEAD', repo.upstreamHead ?? 'main')}` : name, repo.refs.get(`refs/remotes/${r}`)]);
            }
        }
        const width = Math.max(0, ...rows.map((r) => r[1].replace(/ -> .*/, '').length));
        return rows.map(([mark, name, sha]) => {
            if (!opts.v || / -> /.test(name)) return `${mark} ${name.replace(/(.*)( -> .*)/, (m, a, b) => (opts.v ? a.padEnd(width) : a) + b)}\n`;
            const t = this.tracking(name);
            const delta = t && !t.gone ? [t.ahead && `ahead ${t.ahead}`, t.behind && `behind ${t.behind}`].filter(Boolean).join(', ') : t ? 'gone' : '';
            const note = args.includes('-vv') && t ? `[${t.name}${delta && `: ${delta}`}] ` : delta ? `[${delta}] ` : '';
            return `${mark} ${name.padEnd(width)} ${repo.short(sha)} ${note}${repo.subject(sha)}\n`;
        }).join('');
    }

    createBranch(name, from) {
        const { repo } = this;
        if (!/^(?!-)(?!.*(\.\.|[\s~^:?*[\\]|@\{|\/$|\.lock$|\.$))[^\s]+$/.test(name)) fatal(`'${name}' is not a valid branch name`);
        if (repo.refs.has(`refs/heads/${name}`)) fatal(`a branch named '${name}' already exists`);
        const sha = from ? this.commitish(from, `not a valid object name: '${from}'`) : repo.headSha;
        if (!sha) fatal(`not a valid object name: '${repo.branch}'`);
        repo.refs.set(`refs/heads/${name}`, sha);
        return sha;
    }

    trackIfRemote(name, from) {
        if (!from || !this.repo.refs.has(`refs/remotes/${from}`)) return '';
        const [remote, ...rest] = from.split('/');
        this.repo.upstream.set(name, { remote, branch: rest.join('/') });
        return `branch '${name}' set up to track '${from}'.\n`;
    }

    cmd_switch(args) {
        const { opts, names } = options(args, ['c', 'create', 'C'], ['detach', 'd']);
        return this.change({ create: opts.c ?? opts.create, force: opts.C, name: names[0], detach: opts.detach || opts.d, command: 'switch' });
    }

    cmd_checkout(args) {
        const { opts, names, paths } = options(args, ['b', 'B'], ['ours', 'theirs', 'detach', 'q']);
        const { repo } = this;
        if (paths || (names.length > 1 && !opts.b) || (names.length === 1 && !opts.b && names[0] !== '-' && !repo.resolve(names[0]) && !repo.refs.has(`refs/remotes/origin/${names[0]}`))) {
            const files = [...names, ...(paths ?? [])];
            let source = null;
            if ((paths ? names.length : repo.resolve(files[0]))) source = this.commitish(files.shift());
            for (const f of files) if (![...(source ? repo.filesOf(source) : repo.index).keys(), ...repo.conflicts.keys()].some(this.matcher(f))) fail(`error: pathspec '${f}' did not match any file(s) known to git`);
            if (opts.ours || opts.theirs) {
                this.cmd_restore([opts.ours ? '--ours' : '--theirs', ...files]);
                return `Updated ${plural(files.length, 'path')} from the index\n`;
            }
            const before = this.status().unstaged.length;
            this.cmd_restore([...(source ? ['--source', source, '--staged', '--worktree'] : []), ...files]);
            if (paths) return '';
            return source ? `Updated ${plural(files.length, 'path')} from ${repo.short(repo.commit(source).tree)}\n` : `Updated ${plural(before - this.status().unstaged.length, 'path')} from the index\n`;
        }
        return this.change({ create: opts.b, force: opts.B, name: names[0], detach: opts.detach, command: 'checkout' });
    }

    change({ create, force, name, detach, command }) {
        const { repo } = this;
        if (command === 'switch' && (repo.merging || repo.rebasing)) {
            const [doing, how] = repo.rebasing ? ['rebasing', 'rebase'] : { merge: ['merging', 'merge'], revert: ['reverting', 'revert'], 'cherry-pick': ['cherry-picking', 'cherry-pick'] }[repo.merging.kind];
            fatal(`cannot switch branch while ${doing}\nConsider "git ${how} --quit" or "git worktree add".`);
        }
        if (repo.conflicts.size) fail(`${sorted(repo.conflicts.keys()).map((p) => `${p}: needs merge\n`).join('')}error: you need to resolve your current index first`);
        const was = repo.branch ?? repo.headSha;
        const leaving = (to) => (repo.branch || !repo.headSha || to === repo.headSha ? '' : this.leavingDetached());
        const fromName = repo.branch ?? repo.headSha;
        const note = (to) => `checkout: moving from ${fromName} to ${to}`;
        if (create || force) {
            const branch = create ?? force;
            if (!repo.headSha && !name) { repo.head = { ref: `refs/heads/${branch}` }; return `Switched to a new branch '${branch}'\n`; }
            const from = name;
            if (from && !repo.resolve(from)) fatal(command === 'switch' ? `invalid reference: ${from}` : `'${from}' is not a commit and a branch '${branch}' cannot be created from it`);
            if (force) repo.refs.delete(`refs/heads/${branch}`);
            if (repo.refs.has(`refs/heads/${branch}`)) fatal(`a branch named '${branch}' already exists`);
            const sha = from ? this.commitish(from) : repo.headSha;
            const left = leaving(sha);
            const carried = this.moveTo(sha, 'checkout');
            this.createBranch(branch, sha);
            const track = this.trackIfRemote(branch, from);
            repo.head = { ref: `refs/heads/${branch}` };
            repo.log(sha, note(branch));
            this.repo.previous = was;
            return `${carried}${left}${track}Switched to a new branch '${branch}'\n`;
        }
        if (name === undefined) { if (command === 'switch') fatal('missing branch or commit argument'); return ''; }
        if (name === '-') name = repo.previous && repo.resolve(repo.previous) ? repo.previous : fatal('invalid reference: @{-1}');
        if (!detach && repo.branch === name) return `Already on '${name}'\n${this.trackingNote(name)}`;
        if (!detach && repo.refs.has(`refs/heads/${name}`)) {
            const sha = repo.refs.get(`refs/heads/${name}`);
            const left = leaving(sha);
            const carried = this.moveTo(sha, 'checkout');
            repo.head = { ref: `refs/heads/${name}` };
            repo.log(sha, note(name));
            this.repo.previous = was;
            return `${carried}${left}Switched to branch '${name}'\n${this.trackingNote(name)}`;
        }
        const remote = [...repo.remotes.keys()].find((r) => repo.refs.has(`refs/remotes/${r}/${name}`));
        if (!detach && remote && !repo.resolve(name)) return this.change({ create: name, name: `${remote}/${name}`, command });
        const sha = repo.resolve(name);
        if (!sha) { if (command === 'switch') fatal(`invalid reference: ${name}`); fail(`error: pathspec '${name}' did not match any file(s) known to git`); }
        if (command === 'switch' && !detach) fatal(`a branch is expected, got ${repo.refs.has(`refs/tags/${name}`) ? `tag '${name}'` : repo.refs.has(`refs/remotes/${name}`) ? `remote branch '${name}'` : `commit '${name}'`}\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`);
        const commit = repo.peel(sha);
        const left = leaving(commit);
        const carried = this.moveTo(commit, 'checkout');
        const loose = !repo.branch;
        repo.head = { sha: commit };
        repo.detached = { sha: commit, name: repo.refs.has(`refs/tags/${name}`) || repo.refs.has(`refs/remotes/${name}`) ? name : repo.short(commit) };
        repo.log(commit, note(name));
        this.repo.previous = was;
        const advice = loose || detach ? '' : `Note: switching to '${name}'.\n\nYou are in 'detached HEAD' state. You can look around, make experimental\nchanges and commit them, and you can discard any commits you make in this\nstate without impacting any branches by switching back to a branch.\n\nIf you want to create a new branch to retain commits you create, you may\ndo so (now or later) by using -c with the switch command. Example:\n\n  git switch -c <new-branch-name>\n\nOr undo this operation with:\n\n  git switch -\n\nTurn off this advice by setting config variable advice.detachedHead to false\n\n`;
        return `${carried}${left}${advice}HEAD is now at ${repo.short(commit)} ${repo.subject(commit)}\n`;
    }

    leavingDetached() {
        const { repo } = this;
        const alone = repo.walk([repo.headSha], [...repo.refs.values()].map((s) => repo.peel(s)));
        if (!alone.length) return `Previous HEAD position was ${repo.short(repo.headSha)} ${repo.subject(repo.headSha)}\n`;
        return `Warning: you are leaving ${plural(alone.length, 'commit')} behind, not connected to\nany of your branches:\n\n${alone.slice(0, 4).map((s) => `  ${repo.short(s)} ${repo.subject(s)}\n`).join('')}\nIf you want to keep ${alone.length === 1 ? 'it' : 'them'} by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> ${repo.short(repo.headSha)}\n\n`;
    }

    trackingNote(branch) {
        const t = this.tracking(branch);
        return t ? trackingText(t) : '';
    }

    /** Pone en la carpeta los archivos de otro commit, sin pisar lo que está sin guardar. Devuelve lo que se llevó. */
    moveTo(sha, action) {
        const { repo } = this;
        const now = repo.filesOf(repo.headSha);
        const next = repo.filesOf(sha);
        const work = this.work();
        const lost = [];
        const loose = [];
        for (const path of new Set([...now.keys(), ...next.keys()])) {
            if (now.get(path) === next.get(path)) continue;
            const indexed = repo.index.get(path);
            const text = work.get(path);
            if (indexed === next.get(path) && (text === undefined || indexed === undefined ? text === undefined || !next.has(path) : true)) continue;
            if (indexed === undefined && !now.has(path) && text !== undefined) { loose.push(path); continue; }
            if (indexed !== now.get(path) || (indexed !== undefined && text !== undefined && text !== repo.text(indexed))) lost.push(path);
        }
        const tail = action === 'merge' ? 'Please commit your changes or stash them before you merge.\nAborting' : 'Please commit your changes or stash them before you switch branches.\nAborting';
        if (lost.length) fail(`error: Your local changes to the following files would be overwritten by ${action}:\n${sorted(lost).map((p) => `\t${p}\n`).join('')}${tail}`);
        if (loose.length) fail(`error: The following untracked working tree files would be overwritten by ${action}:\n${sorted(loose).map((p) => `\t${p}\n`).join('')}Please move or remove them before you ${action === 'merge' ? 'merge' : 'switch branches'}.\nAborting`);
        const carried = [];
        for (const path of sorted(new Set([...now.keys(), ...next.keys(), ...repo.index.keys()]))) {
            if (now.get(path) === next.get(path)) {
                const indexed = repo.index.get(path);
                const text = work.get(path);
                if (indexed !== next.get(path) || text !== (indexed ? repo.text(indexed) : undefined)) carried.push(`${!now.has(path) ? 'A' : !indexed || text === undefined ? 'D' : 'M'}\t${path}\n`);
                continue;
            }
            if (next.has(path)) { repo.index.set(path, next.get(path)); this.write(path, repo.text(next.get(path))); } else { repo.index.delete(path); this.remove(path); }
        }
        return carried.join('');
    }

    /** Deja la carpeta y la mesa como el commit (lo que no está en Git no se toca). */
    checkoutTree(sha) {
        const { repo } = this;
        const files = repo.filesOf(sha);
        for (const p of new Set([...repo.index.keys(), ...repo.conflicts.keys()])) if (!files.has(p)) this.remove(p);
        for (const [p, blob] of files) this.write(p, repo.text(blob));
        repo.index = new Map(files);
        repo.conflicts.clear();
    }

    cmd_tag(args) {
        const { opts, names } = options(args, ['m'], ['a', 'd', 'l', 'list', 'f', 'n']);
        const { repo } = this;
        if (opts.d) {
            return names.map((n) => {
                const sha = repo.refs.get(`refs/tags/${n}`) ?? fail(`error: tag '${n}' not found.`);
                repo.refs.delete(`refs/tags/${n}`);
                return `Deleted tag '${n}' (was ${repo.short(sha)})\n`;
            }).join('');
        }
        if (!names.length || opts.l || opts.list) return repo.list('refs/tags/').filter((t) => !names[0] || new RegExp(`^${globSource(names[0])}$`).test(t)).map((t) => `${t}\n`).join('');
        const [name, at] = names;
        if (repo.refs.has(`refs/tags/${name}`) && !opts.f) fatal(`tag '${name}' already exists`);
        const object = at ? this.commitish(at, `Failed to resolve '${at}' as a valid ref.`) : repo.headSha ?? fatal('Failed to resolve \'HEAD\' as a valid ref.');
        if (opts.a && opts.m === undefined) return { editor: 'tag', title: `El mensaje de la etiqueta ${name}`, text: '', resume: (text) => this.cmd_tag([...args, '-m', text]) };
        repo.refs.set(`refs/tags/${name}`, opts.m !== undefined ? repo.tagObject({ object, name, tagger: this.person(), message: cleanMessage(opts.m) }) : object);
    }

    // ───────────── Juntar ─────────────

    /** Aplica a la carpeta el cambio que va de `base` a `theirs`, sobre HEAD. Devuelve lo que Git cuenta. */
    applyTree(base, theirs, labels) {
        const { repo } = this;
        const o = repo.filesOf(base);
        const a = repo.filesOf(repo.headSha);
        const b = repo.filesOf(theirs);
        const work = this.work();
        const touched = sorted(new Set([...o.keys(), ...b.keys()])).filter((p) => o.get(p) !== b.get(p) && a.get(p) !== b.get(p));
        const dirty = touched.filter((p) => repo.index.get(p) !== a.get(p) || (repo.index.has(p) && work.has(p) && work.get(p) !== repo.text(repo.index.get(p))));
        if (dirty.length) fail(`error: Your local changes to the following files would be overwritten by merge:\n${dirty.map((p) => `\t${p}\n`).join('')}Please commit your changes or stash them before you merge.\nAborting`);
        const loose = touched.filter((p) => !a.has(p) && work.has(p) && !repo.index.has(p));
        if (loose.length) fail(`error: The following untracked working tree files would be overwritten by merge:\n${loose.map((p) => `\t${p}\n`).join('')}Please move or remove them before you merge.\nAborting`);
        let out = '';
        for (const path of touched) {
            const [was, mine, yours] = [o.get(path), a.get(path), b.get(path)];
            if (mine === was) {
                if (yours) { repo.index.set(path, yours); this.write(path, repo.text(yours)); } else { repo.index.delete(path); this.remove(path); }
                continue;
            }
            if (!mine || !yours) {
                const [gone, kept] = mine ? [labels.theirs, labels.ours] : [labels.ours, labels.theirs];
                out += `CONFLICT (modify/delete): ${path} deleted in ${gone} and modified in ${kept}.  Version ${kept} of ${path} left in tree.\n`;
                if (yours) this.write(path, repo.text(yours));
                repo.index.delete(path);
                repo.conflicts.set(path, { base: was, ours: mine, theirs: yours });
                continue;
            }
            const merged = merge3(repo.text(was), repo.text(mine), repo.text(yours), labels);
            out += `Auto-merging ${path}\n`;
            this.write(path, merged.text);
            if (merged.conflict) {
                out += `CONFLICT (${was ? 'content' : 'add/add'}): Merge conflict in ${path}\n`;
                repo.index.delete(path);
                repo.conflicts.set(path, { base: was, ours: mine, theirs: yours });
            } else repo.index.set(path, repo.blob(merged.text));
        }
        return out;
    }

    cmd_merge(args) {
        const { opts, names } = options(args, ['m'], ['no-ff', 'ff-only', 'ff', 'abort', 'continue', 'no-edit', 'squash']);
        const { repo } = this;
        if (opts.abort) {
            if (repo.merging?.kind !== 'merge') fatal('There is no merge to abort (MERGE_HEAD missing).');
            repo.merging = null;
            this.checkoutTree(repo.headSha);
            repo.log(repo.headSha, 'reset: moving to HEAD');
            return '';
        }
        if (opts.continue) {
            if (repo.merging?.kind !== 'merge') fatal('There is no merge in progress (MERGE_HEAD missing).');
            return this.cmd_commit([]);
        }
        if (repo.merging?.kind === 'merge') {
            if (repo.conflicts.size) fail('error: Merging is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use \'git add/rm <file>\'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.', 128);
            fatal('You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.');
        }
        const u = repo.upstream.get(repo.branch);
        const name = names[0] ?? (u ? `${u.remote}/${u.branch}` : fatal('No remote for the current branch.'));
        if (!repo.resolve(name)) fail(`merge: ${name} - not something we can merge`);
        const what = repo.refs.has(`refs/heads/${name}`) ? `branch '${name}'` : repo.refs.has(`refs/remotes/${name}`) ? `remote-tracking branch '${name}'` : repo.refs.has(`refs/tags/${name}`) ? `tag '${name}'` : `commit '${name}'`;
        return this.mergeWith(repo.peel(repo.resolve(name)), name, { ...opts, what, action: `merge ${name}` });
    }

    mergeWith(theirs, label, opts) {
        const { repo } = this;
        const ours = repo.headSha;
        if (!ours) {
            repo.move(theirs, 'initial pull');
            this.checkoutTree(theirs);
            return '';
        }
        if (repo.isAncestor(theirs, ours)) return 'Already up to date.\n';
        const base = repo.mergeBase(ours, theirs);
        if (base === ours && !opts['no-ff']) {
            this.moveTo(theirs, 'merge');
            repo.origHead = ours;
            repo.move(theirs, `${opts.action}: Fast-forward`);
            return `Updating ${repo.short(ours)}..${repo.short(theirs)}\nFast-forward\n${this.summary(repo.filesOf(ours), repo.filesOf(theirs))}`;
        }
        if (opts['ff-only']) fatal('Not possible to fast-forward, aborting.');
        if (!base) fatal('refusing to merge unrelated histories');
        const staged = this.status().staged.map((x) => x.path);
        if (staged.length) fail(`error: Your local changes to the following files would be overwritten by merge:\n  ${staged.join(' ')}\nMerge with strategy ort failed.`, 2);
        const message = cleanMessage(opts.m ?? `Merge ${opts.what}${repo.branch === 'main' ? '' : ` into ${repo.branch ?? 'HEAD'}`}`);
        repo.origHead = ours;
        const said = this.applyTree(base, theirs, { ours: 'HEAD', theirs: label });
        if (repo.conflicts.size) {
            repo.merging = { kind: 'merge', sha: theirs, message, conflicted: sorted(repo.conflicts.keys()) };
            fail(`${said}Automatic merge failed; fix conflicts and then commit the result.`);
        }
        const me = this.person();
        const sha = repo.commitObject({ tree: repo.tree(repo.index), parents: [ours, theirs], author: me, committer: me, message });
        repo.move(sha, `${opts.action}: Merge made by the 'ort' strategy.`);
        return `${said}Merge made by the 'ort' strategy.\n${this.summary(repo.filesOf(ours), repo.filesOf(sha))}`;
    }

    cmd_rebase(args) {
        const { opts, names } = options(args, ['onto'], ['continue', 'abort', 'skip', 'i', 'interactive']);
        const { repo } = this;
        if (opts.i || opts.interactive) fail('En esta terminal no está el rebase interactivo (`-i`).');
        if (opts.continue || opts.abort || opts.skip) {
            const r = repo.rebasing ?? fatal('No rebase in progress?');
            if (opts.abort) {
                repo.rebasing = null;
                repo.merging = null;
                this.checkoutTree(r.from);
                repo.head = { ref: r.ref };
                repo.log(r.from, `rebase (abort): returning to ${r.ref}`);
                return '';
            }
            let out = '';
            if (opts.skip) this.checkoutTree(repo.headSha);
            else {
                if (repo.conflicts.size) fail(`${sorted(repo.conflicts.keys()).map((p) => `${p}: needs merge\n`).join('')}You must edit all merge conflicts and then\nmark them as resolved using git add`);
                const c = repo.commit(r.current);
                const tree = repo.tree(repo.index);
                if (tree !== repo.commit(repo.headSha).tree) {
                    const sha = repo.commitObject({ tree, parents: [repo.headSha], author: c.author, committer: this.person(), message: c.message });
                    repo.move(sha, `rebase (continue): ${repo.subject(sha)}`);
                    out = this.commitSummary(sha, false);
                }
            }
            return out + this.rebaseRest();
        }
        if (repo.rebasing) fatal('It seems that there is already a rebase-merge directory, and\nI wonder if you are in the middle of another rebase.');
        const u = repo.upstream.get(repo.branch);
        const name = names[0] ?? (u ? `${u.remote}/${u.branch}` : fatal('There is no tracking information for the current branch.'));
        const upstream = this.commitish(name, `invalid upstream '${name}'`);
        const s = this.status();
        if (s.unstaged.length) fail('error: cannot rebase: You have unstaged changes.\nerror: Please commit or stash them.');
        if (s.staged.length) fail('error: cannot rebase: Your index contains uncommitted changes.\nerror: Please commit or stash them.');
        const onto = opts.onto ? this.commitish(opts.onto) : upstream;
        return this.rebaseOnto(upstream, onto, opts.onto ?? name);
    }

    rebaseOnto(upstream, onto, name) {
        const { repo } = this;
        const from = repo.headSha;
        const ref = repo.head.ref ?? 'detached HEAD';
        if (repo.mergeBase(upstream, from) === onto && repo.walk([from], [onto]).every((s) => repo.commit(s).parents.length < 2)) return `Current branch ${repo.branch ?? 'HEAD'} is up to date.\n`;
        const todo = repo.walk([from], [upstream], { topo: true }).reverse().filter((s) => repo.commit(s).parents.length < 2);
        repo.origHead = from;
        this.moveTo(onto, 'checkout');
        repo.head = { sha: onto };
        repo.log(onto, `rebase (start): checkout ${name}`);
        repo.rebasing = { ref, from, onto, todo, done: [], total: todo.length };
        return this.rebaseRest();
    }

    rebaseRest() {
        const { repo } = this;
        const r = repo.rebasing;
        repo.merging = null;
        while (r.todo.length) {
            const sha = r.todo.shift();
            r.done.push(sha);
            r.current = sha;
            const c = repo.commit(sha);
            if (c.parents[0] === repo.headSha) { this.moveTo(sha, 'checkout'); repo.head = { sha }; continue; }
            const said = this.applyTree(c.parents[0], sha, { ours: 'HEAD', theirs: `${repo.short(sha)} (${repo.subject(sha)})` });
            if (repo.conflicts.size) fail(`${said}error: could not apply ${repo.short(sha)}... ${repo.subject(sha)}\nhint: Resolve all conflicts manually, mark them as resolved with\nhint: "git add/rm <conflicted_files>", then run "git rebase --continue".\nhint: You can instead skip this commit: run "git rebase --skip".\nhint: To abort and get back to the state before "git rebase", run "git rebase --abort".\nCould not apply ${repo.short(sha)}... ${repo.subject(sha)}`);
            const tree = repo.tree(repo.index);
            if (tree === repo.commit(repo.headSha).tree) {
                r.dropped = `${r.dropped ?? ''}dropping ${sha} ${repo.subject(sha)} -- patch contents already upstream\n`;
                continue;
            }
            const made = repo.commitObject({ tree, parents: [repo.headSha], author: c.author, committer: this.person(), message: c.message });
            repo.move(made, `rebase (pick): ${repo.subject(made)}`);
        }
        repo.rebasing = null;
        if (r.ref.startsWith('refs/')) {
            repo.refs.set(r.ref, repo.headSha);
            repo.log(repo.headSha, `rebase (finish): returning to ${r.ref}`);
            repo.head = { ref: r.ref };
        }
        return `${r.dropped ?? ''}Successfully rebased and updated ${r.ref}.\n`;
    }

    rebaseBanner() {
        const { repo } = this;
        const r = repo.rebasing;
        const row = (s) => `   pick ${repo.short(s)} ${repo.subject(s)}\n`;
        const branch = r.ref.replace('refs/heads/', '');
        const done = r.done.slice(-2);
        const next = r.todo.slice(0, 2);
        return `interactive rebase in progress; onto ${repo.short(r.onto)}\n`
            + `Last command${r.done.length === 1 ? '' : 's'} done (${r.done.length} command${r.done.length === 1 ? '' : 's'} done):\n${done.map(row).join('')}`
            + (r.done.length > 2 ? '  (see more in file .git/rebase-merge/done)\n' : '')
            + (next.length ? `Next command${r.todo.length === 1 ? '' : 's'} to do (${r.todo.length} remaining command${r.todo.length === 1 ? '' : 's'}):\n${next.map(row).join('')}  (use "git rebase --edit-todo" to view and edit)\n` : 'No commands remaining.\n')
            + `You are currently rebasing branch '${branch}' on '${repo.short(r.onto)}'.\n`
            + (repo.conflicts.size ? '  (fix conflicts and then run "git rebase --continue")\n  (use "git rebase --skip" to skip this patch)\n  (use "git rebase --abort" to check out the original branch)\n\n' : '  (all conflicts fixed: run "git rebase --continue")\n\n');
    }

    // ───────────── Entre varios ─────────────

    cmd_remote(args) {
        const { repo } = this;
        const [sub, ...rest] = args;
        if (!sub) return [...repo.remotes.keys()].sort().map((r) => `${r}\n`).join('');
        if (sub === '-v') return [...repo.remotes].sort().map(([r, url]) => `${r}\t${url} (fetch)\n${r}\t${url} (push)\n`).join('');
        const missing = (name) => fail(`error: No such remote '${name}'`, 2);
        if (sub === 'add') {
            const [name, url] = rest;
            if (!url) fail('usage: git remote add [<options>] <name> <url>', 129);
            if (repo.remotes.has(name)) fail(`error: remote ${name} already exists.`, 3);
            repo.remotes.set(name, url);
            return '';
        }
        if (sub === 'remove' || sub === 'rm') {
            if (!repo.remotes.delete(rest[0])) missing(rest[0]);
            for (const r of [...repo.refs.keys()]) if (r.startsWith(`refs/remotes/${rest[0]}/`)) repo.refs.delete(r);
            for (const [b, u] of [...repo.upstream]) if (u.remote === rest[0]) repo.upstream.delete(b);
            return '';
        }
        if (sub === 'get-url') return `${repo.remotes.get(rest[0]) ?? missing(rest[0])}\n`;
        if (sub === 'set-url') { if (!repo.remotes.has(rest[0])) missing(rest[0]); repo.remotes.set(rest[0], rest[1]); return ''; }
        if (sub === 'rename') {
            if (!repo.remotes.has(rest[0])) missing(rest[0]);
            repo.remotes = new Map([...repo.remotes].map(([n, u]) => [n === rest[0] ? rest[1] : n, u]));
            for (const [r, sha] of [...repo.refs]) if (r.startsWith(`refs/remotes/${rest[0]}/`)) { repo.refs.delete(r); repo.refs.set(r.replace(`/${rest[0]}/`, `/${rest[1]}/`), sha); }
            for (const u of repo.upstream.values()) if (u.remote === rest[0]) u.remote = rest[1];
            return '';
        }
        return fail(`error: unknown subcommand: \`${sub}'`, 129);
    }

    remoteOf(name) {
        const url = this.repo.remotes.get(name) ?? (/[/:]/.test(name) ? name : fail(`fatal: '${name}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.`, 128));
        return { url, origin: this.pc.world.remote(url) ?? fail(missingRemote(url), 128) };
    }

    /** Trae las ramas de un remoto. Devuelve los renglones de lo que cambió. */
    /** «origin/HEAD» es un atajo a la rama principal del remoto: se mueve con ella. */
    followHead(remote) {
        const { refs } = this.repo;
        const main = refs.get(`refs/remotes/${remote}/main`);
        if (main && refs.has(`refs/remotes/${remote}/HEAD`)) refs.set(`refs/remotes/${remote}/HEAD`, main);
    }

    copyRefs(origin, remote) {
        const { repo } = this;
        const rows = [];
        for (const b of origin.branches()) {
            const sha = origin.refs.get(`refs/heads/${b}`);
            const key = `refs/remotes/${remote}/${b}`;
            const old = repo.refs.get(key);
            repo.take(origin, sha);
            if (old === sha) continue;
            repo.refs.set(key, sha);
            if (!old) rows.push([' * [new branch]      ', b, `${remote}/${b}`]);
            else if (repo.isAncestor(old, sha)) rows.push([`   ${repo.short(old)}..${repo.short(sha)} `, b, `${remote}/${b}`]);
            else rows.push([` + ${repo.short(old)}...${repo.short(sha)}`, b, `${remote}/${b}`, ' (forced update)']);
        }
        this.followHead(remote);
        for (const t of origin.list('refs/tags/')) {
            const sha = origin.refs.get(`refs/tags/${t}`);
            if (repo.refs.has(`refs/tags/${t}`) || !repo.objects.has(origin.peel(sha))) continue;
            repo.take(origin, sha);
            repo.refs.set(`refs/tags/${t}`, sha);
            rows.push([' * [new tag]         ', t, t]);
        }
        return rows;
    }

    cmd_fetch(args) {
        const { opts, names } = options(args, [], ['all', 'prune', 'p', 'tags']);
        const list = opts.all ? [...this.repo.remotes.keys()] : [names[0] ?? this.repo.upstream.get(this.repo.branch)?.remote ?? 'origin'];
        let out = '';
        for (const remote of list) {
            const { url, origin } = this.remoteOf(remote);
            if (opts.all) out += `Fetching ${remote}\n`;
            const rows = [];
            if (opts.prune || opts.p) {
                for (const r of this.repo.list(`refs/remotes/${remote}/`)) {
                    if (r === 'HEAD' || origin.refs.has(`refs/heads/${r}`)) continue;
                    this.repo.refs.delete(`refs/remotes/${remote}/${r}`);
                    rows.push([' - [deleted]         ', '(none)', `${remote}/${r}`]);
                }
            }
            rows.push(...this.copyRefs(origin, remote));
            out += fetchText(url, rows);
        }
        return out;
    }

    cmd_pull(args) {
        const { opts, names } = options(args, [], ['rebase', 'no-rebase', 'ff-only', 'no-edit', 'r']);
        const { repo } = this;
        if (repo.conflicts.size) fail('error: Pulling is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use \'git add/rm <file>\'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.', 128);
        const u = repo.upstream.get(repo.branch);
        const remote = names[0] ?? u?.remote ?? 'origin';
        const branch = names[1] ?? (u && (!names[0] || u.remote === remote) ? u.branch : null);
        const { url, origin } = this.remoteOf(remote);
        let out = fetchText(url, [
            ...(names[1] ? [[' * branch            ', names[1], 'FETCH_HEAD']] : []),
            ...(origin.refs.has(`refs/heads/${branch}`) || !names[1] ? this.copyRefs(origin, remote) : fail(`fatal: couldn't find remote ref ${names[1]}`)),
        ]);
        if (!branch) fail(`${out}There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=${remote}/<branch> ${repo.branch}\n`);
        const theirs = repo.refs.get(`refs/remotes/${remote}/${branch}`);
        if (!theirs) fail(`${out}Your configuration specifies to merge with the ref 'refs/heads/${branch}'\nfrom the remote, but no such ref was fetched.`);
        const ours = repo.headSha;
        const rebase = opts.rebase || opts.r || (!opts['no-rebase'] && !opts['ff-only'] && this.configValue('pull.rebase') === 'true');
        const diverged = ours && !repo.isAncestor(theirs, ours) && !repo.isAncestor(ours, theirs);
        if (diverged && !rebase && !opts['no-rebase'] && !opts['ff-only'] && this.configValue('pull.rebase') === undefined && this.configValue('pull.ff') === undefined) {
            fail(`${out}hint: You have divergent branches and need to specify how to reconcile them.\nhint: You can do so by running one of the following commands sometime before\nhint: your next pull:\nhint: \nhint:   git config pull.rebase false  # merge\nhint:   git config pull.rebase true   # rebase\nhint:   git config pull.ff only       # fast-forward only\nhint: \nhint: You can replace "git config" with "git config --global" to set a default\nhint: preference for all repositories. You can also pass --rebase, --no-rebase,\nhint: or --ff-only on the command line to override the configured default per\nhint: invocation.\nfatal: Need to specify how to reconcile divergent branches.`, 128);
        }
        try {
            if (rebase && ours) {
                const s = this.status();
                if (s.unstaged.length || s.staged.length) fail(`error: cannot pull with rebase: ${s.unstaged.length ? 'You have unstaged changes' : 'Your index contains uncommitted changes'}.\nerror: Please commit or stash them.`, 128);
                if (repo.isAncestor(theirs, ours)) return `${out}Already up to date.\n`.replace('Already up to date.', theirs === ours || !diverged ? 'Already up to date.' : `Current branch ${repo.branch} is up to date.`);
                return out + (diverged ? this.rebaseOnto(theirs, theirs, theirs) : this.mergeWith(theirs, theirs, { action: 'pull', what: '' }));
            }
            return out + this.mergeWith(theirs, theirs, { 'ff-only': opts['ff-only'] || this.configValue('pull.ff') === 'only', what: `branch '${branch}' of ${url.replace(/\.git$/, '')}`, action: `pull${args.length ? ` ${args.join(' ')}` : ''}` });
        } catch (e) {
            if (e instanceof GitError) e.message = out + e.message;
            throw e;
        }
    }

    configValue(key) {
        return this.repo.config.get(key) ?? this.pc.config.get(key);
    }

    cmd_push(args) {
        const { opts, names } = options(args, [], ['u', 'set-upstream', 'f', 'force', 'force-with-lease', 'tags', 'd', 'delete', 'all']);
        const { repo } = this;
        const u = repo.upstream.get(repo.branch);
        const remote = names[0] ?? u?.remote ?? 'origin';
        if (!names.length && !repo.remotes.size) fatal('No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n');
        const { url, origin } = this.remoteOf(remote);
        if (!this.pc.world.github.allows(url, this.pc.name)) fail(`remote: Permission to ${url.replace(/^https:\/\/github\.com\//, '').replace(/\.git$/, '')}.git denied to ${account(this.pc.name)}.\nfatal: unable to access '${url}/': The requested URL returned error: 403`, 128);
        const rows = [];
        const rejected = [];
        const wanted = [];
        if (opts.d || opts.delete) {
            for (const b of names.slice(1)) {
                const key = origin.refs.has(`refs/heads/${b}`) ? `refs/heads/${b}` : `refs/tags/${b}`;
                if (!origin.refs.delete(key)) fail(`error: unable to delete '${b}': remote ref does not exist\nerror: failed to push some refs to '${url}'`);
                repo.refs.delete(`refs/remotes/${remote}/${b}`);
                rows.push(` - [deleted]         ${b}`);
            }
            return `To ${url}\n${rows.join('\n')}\n`;
        }
        if (names.length > 1) {
            for (const spec of names.slice(1)) {
                const [from, to] = spec.replace(/^\+/, '').split(':');
                const name = from === 'HEAD' ? repo.branch : from;
                wanted.push({ name, to: to ?? name, force: spec.startsWith('+') });
            }
        } else if (opts.all) wanted.push(...repo.branches().map((b) => ({ name: b, to: b })));
        else if (!opts.tags) {
            if (!repo.branch) fatal('You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push origin HEAD:<name-of-remote-branch>\n');
            if (!u) fatal(`The current branch ${repo.branch} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream ${remote} ${repo.branch}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n`);
            wanted.push({ name: repo.branch, to: u.branch });
        }
        if (opts.tags) wanted.push(...repo.list('refs/tags/').map((t) => ({ name: t, to: t, tag: true })));
        let track = '';
        for (const w of wanted) {
            const tag = w.tag || (!repo.refs.has(`refs/heads/${w.name}`) && repo.refs.has(`refs/tags/${w.name}`));
            const sha = repo.refs.get(`refs/${tag ? 'tags' : 'heads'}/${w.name}`);
            if (!sha) fail(`error: src refspec ${w.name} does not match any\nerror: failed to push some refs to '${url}'`);
            const key = `refs/${tag ? 'tags' : 'heads'}/${w.to}`;
            const old = origin.refs.get(key);
            const pair = `${w.name} -> ${w.to}`;
            const force = opts.f || opts.force || w.force || (opts['force-with-lease'] && repo.refs.get(`refs/remotes/${remote}/${w.to}`) === old);
            const ahead = !old || tag || (repo.objects.has(old) && repo.isAncestor(old, sha));
            if (old === sha) { /* ya está */ } else if (old && tag && !force) rejected.push([` ! [rejected]        ${pair} (already exists)`, 'tag']);
            else if (!ahead && !force) {
                const reason = opts['force-with-lease'] ? 'stale info' : repo.objects.has(old) ? 'non-fast-forward' : 'fetch first';
                rejected.push([` ! [rejected]        ${pair} (${reason})`, reason]);
                continue;
            } else {
                origin.take(repo, sha);
                origin.refs.set(key, sha);
                if (!old) rows.push(` * [new ${tag ? 'tag' : 'branch'}]${tag ? '        ' : '     '} ${pair}`);
                else if (ahead) rows.push(`   ${repo.short(old)}..${repo.short(sha)}  ${pair}`);
                else rows.push(` + ${old.slice(0, 7)}...${repo.short(sha)} ${pair} (forced update)`);
            }
            if (!tag) {
                if (repo.remotes.has(remote)) { repo.refs.set(`refs/remotes/${remote}/${w.to}`, sha); this.followHead(remote); }
                if (opts.u || opts['set-upstream']) {
                    repo.upstream.set(w.name, { remote, branch: w.to });
                    track += `branch '${w.name}' set up to track '${remote}/${w.to}'.\n`;
                }
            }
        }
        if (rejected.length) {
            const hints = {
                'fetch first': 'hint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: \'git pull\' before pushing again.\nhint: See the \'Note about fast-forwards\' in \'git push --help\' for details.',
                'non-fast-forward': 'hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use \'git pull\' before pushing again.\nhint: See the \'Note about fast-forwards\' in \'git push --help\' for details.',
                tag: 'hint: Updates were rejected because the tag already exists in the remote.',
            };
            fail(`To ${url}\n${[...rows, ...rejected.map((r) => r[0])].join('\n')}\nerror: failed to push some refs to '${url}'${hints[rejected[0][1]] ? `\n${hints[rejected[0][1]]}` : ''}`);
        }
        return rows.length ? `To ${url}\n${rows.join('\n')}\n${track}` : `${track}Everything up-to-date\n`;
    }

    // ───────────── Parches ─────────────

    cmd_format_patch(args) {
        const { opts, names } = options(args, ['o', 'output-directory'], ['stdout']);
        const { repo } = this;
        const count = names.find((n) => /^-\d+$/.test(n));
        const name = names.find((n) => !/^-\d+$/.test(n));
        const [a, b] = name?.includes('..') ? name.split('..') : [name, 'HEAD'];
        const list = (count ? repo.walk([repo.headSha]).slice(0, Number(count.slice(1))) : repo.walk([this.commitish(b || 'HEAD')], [this.commitish(a ?? fatal('no revision'))])).filter((s) => repo.commit(s).parents.length < 2).reverse();
        const folder = opts.o ?? opts['output-directory'];
        let out = '';
        list.forEach((sha, i) => {
            const c = repo.commit(sha);
            const [subject, ...body] = [repo.subject(sha), c.message.split(/\n\s*\n/).slice(1).join('\n\n')];
            const file = `${folder ? `${folder.replace(/\/$/, '')}/` : ''}${String(i + 1).padStart(4, '0')}-${slug(subject)}.patch`;
            const pair = [repo.filesOf(c.parents[0]), repo.filesOf(sha)];
            const text = `From ${sha} Mon Sep 17 00:00:00 2001\nFrom: ${mimeHeader(c.author.name)} <${c.author.email}>\nDate: ${mailDate(c.author.time)}\nSubject: ${mimeHeader(`[PATCH${list.length > 1 ? ` ${i + 1}/${list.length}` : ''}] ${subject}`, /[^\x20-\x7e]/.test(subject))}\n${/[^\x00-\x7f]/.test(c.message + c.author.name) ? 'MIME-Version: 1.0\nContent-Type: text/plain; charset=UTF-8\nContent-Transfer-Encoding: 8bit\n' : ''}\n${body[0] ? `${body[0].trimEnd()}\n` : ''}---\n${this.summary(...pair)}\n${this.patch(...pair)}-- \n2.43.0\n\n`;
            if (opts.stdout) { out += text; return; }
            this.pc.write(this.pc.resolvePath(file), text);
            out += `${file}\n`;
        });
        return out;
    }

    cmd_am(args) {
        const { names } = options(args, [], ['3', 'abort', 'continue', 'skip', 's']);
        const { repo } = this;
        let out = '';
        for (const name of names) {
            const text = this.pc.files.get(this.pc.resolvePath(name)) ?? fatal(`could not open '${name}' for reading: No such file or directory`);
            for (const mail of text.split(/^(?=From [0-9a-f]{40} )/m).filter(Boolean)) {
                const [head, rest] = mail.split(/\n\n(.*)/s);
                const field = (n) => fromMime((head.match(new RegExp(`^${n}: (.*(?:\\n .*)*)`, 'm'))?.[1] ?? '').replace(/\n /g, ' '));
                const [, who, email] = field('From').match(/^(.*) <(.*)>$/);
                const subject = field('Subject').replace(/^\[PATCH[^\]]*\] /, '');
                const body = rest.split(/^---\n/m)[0].trim();
                out += `Applying: ${subject}\n`;
                const files = applyPatch(rest, (p) => repo.index.has(p) ? repo.text(repo.index.get(p)) : undefined);
                if (!files) fail(`${out}error: patch failed\nerror: patch does not apply\nPatch failed at 0001 ${subject}\nhint: Use 'git am --show-current-patch=diff' to see the failed patch\nWhen you have resolved this problem, run "git am --continue".\nIf you prefer to skip this patch, run "git am --skip" instead.\nTo restore the original branch and stop patching, run "git am --abort".`, 128);
                for (const [p, now] of files) { if (now === null) { repo.index.delete(p); this.remove(p); } else { repo.index.set(p, repo.blob(now)); this.write(p, now); } }
                const time = Date.parse(field('Date')) / 1000;
                const sha = repo.commitObject({ tree: repo.tree(repo.index), parents: repo.headSha ? [repo.headSha] : [], author: { name: who, email, time }, committer: this.person(), message: cleanMessage(`${subject}${body ? `\n\n${body}` : ''}`) });
                repo.move(sha, `am: ${subject}`);
            }
        }
        return out;
    }
}

// ───────────── Ayudantes ─────────────

const COMMANDS = Object.getOwnPropertyNames(Git.prototype).filter((n) => n.startsWith('cmd_')).map((n) => n.slice(4).replace(/_/g, '-'));
export const commandNames = COMMANDS;
const sorted = (list) => [...list].sort(compareBytes);
const filter = (map, keep) => new Map([...map].filter(([p]) => keep(p)));
const cleanMessage = (text) => {
    const clean = String(text).split('\n').map((l) => l.trimEnd()).join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
    return clean ? `${clean}\n` : '';
};

/** Un archivo borrado y otro nuevo con el mismo contenido: cambió de nombre. */
function renames(list, before, after) {
    for (const now of list.filter((x) => x.kind === 'new file')) {
        const was = list.find((x) => x.kind === 'deleted' && before.get(x.path) === after.get(now.path));
        if (!was) continue;
        list.splice(list.indexOf(was), 1);
        now.kind = 'renamed';
        now.from = was.path;
        now.old = now.new;
    }
}

/** «carpeta/{a.txt => b.txt}», como lo acorta Git. */
function renameText(from, to) {
    const [a, b] = [from, to].map((p) => p.split('/'));
    let start = 0;
    while (start < Math.min(a.length, b.length) - 1 && a[start] === b[start]) start++;
    let end = 0;
    while (end < Math.min(a.length, b.length) - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
    if (!start && !end) return `${from} => ${to}`;
    const middle = (p) => p.slice(start, p.length - end).join('/');
    return `${start ? `${a.slice(0, start).join('/')}/` : ''}{${middle(a)} => ${middle(b)}}${end ? `/${a.slice(a.length - end).join('/')}` : ''}`;
}

const conflictKind = (c) => (!c.ours ? 'deleted by us' : !c.theirs ? 'deleted by them' : !c.base ? 'both added' : 'both modified');

function trackingText(t) {
    if (t.gone) return `Your branch is based on '${t.name}', but the upstream is gone.\n  (use "git branch --unset-upstream" to fixup)\n`;
    const commits = (n) => plural(n, 'commit');
    if (t.ahead && t.behind) return `Your branch and '${t.name}' have diverged,\nand have ${t.ahead} and ${t.behind} different commits each, respectively.\n  (use "git pull" if you want to integrate the remote branch with yours)\n`;
    if (t.ahead) return `Your branch is ahead of '${t.name}' by ${commits(t.ahead)}.\n  (use "git push" to publish your local commits)\n`;
    if (t.behind) return `Your branch is behind '${t.name}' by ${commits(t.behind)}, and can be fast-forwarded.\n  (use "git pull" to update your local branch)\n`;
    return `Your branch is up to date with '${t.name}'.\n`;
}

function fetchText(url, rows) {
    if (!rows.length) return '';
    const width = Math.max(10, ...rows.map((r) => r[1].length));
    return `From ${url.replace(/\/$/, '').replace(/\.git$/, '')}\n${rows.map(([what, from, to, note = '']) => `${what}${what.startsWith(' +') || what.startsWith('   ') ? ' ' : ''}${from.padEnd(width)} -> ${to}${note}\n`.replace(/^( \+ \S+) +/, '$1 ').replace(/^( {3}\S+) +/, '$1  ')).join('')}`;
}

const missingRemote = (url) => (/^https?:/.test(url) ? `remote: Repository not found.\nfatal: repository '${url}/' not found`.replace('//\'', '/\'') : `fatal: repository '${url}' does not exist`);

const slug = (subject) => subject.replace(/[^A-Za-z0-9._]+/g, '-').replace(/\.+/g, '.').replace(/^-+|[-.]+$/g, '').slice(0, 52);

function mimeHeader(text, force = /[^\x20-\x7e]/.test(text)) {
    if (!force) return text;
    const [, start, words] = text.match(/^(\[PATCH[^\]]*\] )?(.*)$/s);
    const encoded = Array.from(new TextEncoder().encode(words), (b) => (b === 32 ? '=20' : (b >= 48 && b <= 57) || (b >= 65 && b <= 90) || (b >= 97 && b <= 122) || [33, 42, 43, 45, 47].includes(b) ? String.fromCharCode(b) : `=${b.toString(16).toUpperCase().padStart(2, '0')}`)).join('');
    return `${start ?? ''}=?UTF-8?q?${encoded}?=`;
}

const fromMime = (text) => text.replace(/=\?UTF-8\?q\?(.*?)\?=/gi, (m, q) => new TextDecoder().decode(Uint8Array.from(q.replace(/_/g, ' ').match(/=[0-9A-F]{2}|./gi) ?? [], (c) => (c.length === 3 ? parseInt(c.slice(1), 16) : c.charCodeAt(0)))));

/** Aplica los @@ de un parche. Devuelve camino → texto (null: se borra), o null si no encaja. */
function applyPatch(text, read) {
    const out = new Map();
    for (const part of text.split(/^(?=diff --git )/m).slice(1)) {
        const [, from, path] = part.match(/^diff --git a\/(.*) b\/(.*)$/m);
        if (/^rename to /m.test(part)) { out.set(path, read(from)); out.set(from, null); continue; }
        const before = /^new file/m.test(part) ? '' : read(path);
        if (before === undefined || (/^new file/m.test(part) && read(path) !== undefined)) return null;
        const lines = splitLines(before);
        let shift = 0;
        for (const hunk of part.split(/^(?=@@ )/m).slice(1)) {
            const [, start, count] = hunk.match(/^@@ -(\d+)(?:,(\d+))?/);
            const rows = hunk.replace(/^-- \n[\s\S]*$/m, '').split('\n').slice(1, -1);
            const old = [];
            const now = [];
            rows.forEach((row, i) => {
                if (row.startsWith('\\')) return;
                const line = row.slice(1) + (rows[i + 1]?.startsWith('\\') ? '' : '\n');
                if (row[0] !== '+') old.push(line);
                if (row[0] !== '-') now.push(line);
            });
            const hope = Number(start) - (count === '0' ? 0 : 1) + shift;
            const fits = (at) => at >= 0 && old.every((l, i) => lines[at + i] === l);
            let at = hope;
            for (let d = 0; !fits(at) && d <= lines.length; d++) at = fits(hope - d) ? hope - d : hope + d;
            if (!fits(at)) return null;
            lines.splice(at, old.length, ...now);
            shift += now.length - old.length;
        }
        out.set(path, /^deleted file/m.test(part) ? null : lines.join(''));
    }
    return out;
}

/** Los renglones que ya estaban: posición nueva → posición vieja. */
function keptLines(before, now) {
    const table = Array.from({ length: before.length + 1 }, () => new Uint32Array(now.length + 1));
    for (let i = before.length - 1; i >= 0; i--) for (let j = now.length - 1; j >= 0; j--) table[i][j] = before[i] === now[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    const kept = new Map();
    for (let i = 0, j = 0; i < before.length && j < now.length;) {
        if (before[i] === now[j]) kept.set(j++, i++);
        else if (table[i + 1][j] >= table[i][j + 1]) i++;
        else j++;
    }
    return kept;
}

function distance(a, b) {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        let previous = row[0];
        row[0] = i;
        for (let j = 1; j <= b.length; j++) {
            const keep = row[j];
            row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
            previous = keep;
        }
    }
    return row[b.length];
}

const HELP = `Los comandos de Git que hay en esta terminal:

  empezar          init  clone  config
  guardar          status  add  commit  diff  log  show  blame  reflog
  volver atrás     restore  reset  revert  rm  mv  stash
  ramas            branch  switch  checkout  merge  rebase  cherry-pick  tag
  entre varios     remote  fetch  pull  push  format-patch  am
`;
