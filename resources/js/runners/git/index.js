// La terminal de la Encuadernadora (D143): un mundo con varias computadoras y un GitHub de mentira, todo en memoria.
// Nada sale del navegador.
import { commandNames, Git, GitError } from './commands.js';
import { GitHub } from './github.js';
import { globSource } from './ignore.js';
import { compareBytes, Repo } from './repo.js';

/** El mundo: el reloj, las computadoras y los repositorios compartidos. */
export class World {
    constructor({ epoch = Date.UTC(2026, 2, 3, 12, 0, 0) } = {}) {
        this.time = epoch / 1000;
        this.computers = new Map();
        this.remotes = new Map(); // dirección → Repo
        this.github = new GitHub(this);
        this.buttons = []; // { label, script }: lo que hace otra persona cuando el alumno toca un botón
    }

    now() {
        return this.time;
    }

    computer(name = 'vos', { user = name, email = `${user}@codigo.test`, home = `/home/${name}`, identity = true } = {}) {
        if (!this.computers.has(name)) this.computers.set(name, new Computer(this, name, { user, email, home, identity }));
        return this.computers.get(name);
    }

    key(url) {
        return url.replace(/\/$/, '').replace(/\.git$/, '').replace(/^git@github\.com:/, 'https://github.com/');
    }

    remote(url) {
        return this.remotes.get(this.key(url)) ?? null;
    }

    /** Crea un repositorio vacío en el GitHub de mentira (lo que se hace con «New repository»). */
    createRemote(url) {
        this.remotes.set(this.key(url), new Repo({ bare: true }));
    }

    /** Una computadora de paso, que no queda en la lista (GitHub junta los pull request en una). */
    visitor(user, email) {
        return new Computer(this, 'github', { user, email, home: '/tmp/github', identity: true });
    }

    /** La computadora de alguien de un guion: «ada» firma como Ada. */
    person(name) {
        return this.computer(name, { user: name.charAt(0).toUpperCase() + name.slice(1), email: `${name}@codigo.test` });
    }

    /** Llegan por correo los parches de la carpeta donde está esa persona. */
    mail(from, to = 'vos') {
        const [sender, me] = [this.person(from), this.computer(to)];
        for (const [path, text] of sender.files) {
            const name = path.slice(sender.cwd.length + 1);
            if (path.startsWith(`${sender.cwd}/`) && /^[^/]+\.patch$/.test(name)) me.write(`${me.cwd}/${name}`, text);
        }
    }

    /**
     * Un guion: renglones con comandos. «$ git init» es la tuya; «ada$ git push», la de Ada; «# …» es un comentario.
     * «sin identidad»: Git todavía no sabe tu nombre ni tu correo (una compu recién instalada).
     * «github: fork ada/libro»: lo que en la página se hace con un botón (github.js). «correo: ada»: te llegan los parches
     * (*.patch) de la carpeta donde está Ada. «botón Ada lo revisa :: ada$ git pull ;; github: merge ada/libro 1»: un botón,
     * con lo que pasa al tocarlo.
     */
    script(text, mine = 'vos') {
        const out = [];
        for (const raw of String(text ?? '').split('\n')) {
            const line = raw.trim();
            if (!line || line.startsWith('#')) continue;
            if (line === 'sin identidad') { this.computer(mine).config.delete('user.name'); this.computer(mine).config.delete('user.email'); continue; }
            const [, kind, rest] = line.match(/^(github:|correo:|botón) ?\s*(.*)$/u) ?? [];
            if (kind === 'botón') { const [label, what] = rest.split(/\s*::\s*/); this.buttons.push({ label, script: what.replace(/\s*;;\s*/g, '\n') }); continue; }
            if (kind === 'correo:') { this.mail(rest, mine); continue; }
            if (kind) { out.push({ who: 'github', command: rest, ...this.github.run(rest) }); continue; }
            const [, who, command] = line.match(/^([\p{L}\w-]*)\$\s*(.*)$/u) ?? [null, '', line];
            const result = this.person(who || mine).run(command);
            out.push({ who: who || mine, command, ...result });
        }
        return out;
    }
}

export class Computer {
    constructor(world, name, { user, email, home, identity }) {
        this.world = world;
        this.name = name;
        this.home = home;
        this.cwd = home;
        this.files = new Map();
        this.folders = new Set([home]);
        this.repos = new Map();
        this.config = new Map([['init.defaultBranch', 'main'], ...(identity ? [['user.name', user], ['user.email', email]] : [])]);
        this.last = 0;
    }

    // ───────────── El disco ─────────────

    resolvePath(written) {
        const text = written === '~' || written.startsWith('~/') ? this.home + written.slice(1) : written;
        const out = [];
        for (const piece of (text.startsWith('/') ? text : `${this.cwd}/${text}`).split('/')) {
            if (piece === '..') out.pop();
            else if (piece && piece !== '.') out.push(piece);
        }
        return `/${out.join('/')}`;
    }

    makeFolder(path) {
        const pieces = path.split('/').filter(Boolean);
        for (let i = 1; i <= pieces.length; i++) this.folders.add(`/${pieces.slice(0, i).join('/')}`);
    }

    write(path, text) {
        this.makeFolder(path.slice(0, path.lastIndexOf('/')));
        this.files.set(path, text);
    }

    /** Borra un archivo y, como Git, las carpetas que quedan vacías (menos la raíz de un repositorio). */
    remove(path) {
        this.files.delete(path);
        let folder = path.slice(0, path.lastIndexOf('/'));
        while (folder && !this.repos.has(folder) && folder !== this.cwd && !this.inside(folder).length) {
            this.folders.delete(folder);
            folder = folder.slice(0, folder.lastIndexOf('/'));
        }
    }

    inside(folder) {
        const start = `${folder === '/' ? '' : folder}/`;
        const names = new Set();
        for (const p of [...this.files.keys(), ...this.folders]) if (p.startsWith(start)) names.add(p.slice(start.length).split('/')[0]);
        if (this.repos.has(folder)) names.add('.git');
        return [...names].filter(Boolean).sort(compareBytes);
    }

    repoRoot(from = this.cwd) {
        for (let folder = from; folder; folder = folder.slice(0, folder.lastIndexOf('/'))) if (this.repos.has(folder)) return folder;
        return null;
    }

    get repo() {
        const root = this.repoRoot();
        return root === null ? null : this.repos.get(root);
    }

    get prompt() {
        const branch = this.repo ? ` (${this.repo.rebasing ? 'rebase' : this.repo.branch ?? this.repo.short(this.repo.headSha)})` : '';
        return `${this.cwd === this.home ? '~' : this.cwd.replace(`${this.home}/`, '~/')}${branch}`;
    }

    // ───────────── La terminal ─────────────

    /** Corre un renglón. Devuelve { out, code, editor? }. `editor`: hace falta que escriban un texto (resume(texto)). */
    run(line) {
        let out = '';
        let code = 0;
        let commands;
        try {
            commands = parseLine(line);
        } catch (e) {
            return { out: `bash: ${e.message}\n`, code: 2 };
        }
        for (const { words, redirect, when } of commands) {
            if ((when === '&&' && code !== 0) || (when === '||' && code === 0)) continue;
            const result = this.runOne(words, redirect);
            out += result.out;
            code = result.code;
            if (result.editor) return { ...result, out };
        }
        this.last = code;
        return { out, code };
    }

    runOne(words, redirect) {
        this.world.time += 60;
        let args = words.flatMap((w) => (w.glob ? this.expand(w.text) : [w.text]));
        const [name, ...rest] = args;
        try {
            let result;
            if (name === 'git') result = new Git(this).run(rest);
            else if (Object.hasOwn(SHELL, name)) result = SHELL[name](this, rest);
            else throw new GitError(`${name}: command not found`, 127);
            if (result?.editor) return this.waitEditor(result);
            let text = result ?? '';
            if (redirect) {
                const path = this.resolvePath(redirect.path);
                if (this.folders.has(path)) throw new GitError(`bash: ${redirect.path}: Is a directory`);
                if (!this.folders.has(path.slice(0, path.lastIndexOf('/')) || '/')) throw new GitError(`bash: ${redirect.path}: No such file or directory`);
                this.write(path, (redirect.append ? this.files.get(path) ?? '' : '') + text);
                text = '';
            }
            return { out: text, code: 0 };
        } catch (e) {
            if (!(e instanceof GitError)) throw e;
            return { out: e.message ? `${e.message}\n` : '', code: e.code };
        }
    }

    /** El editor: `resume(texto)` sigue con el comando. */
    waitEditor(result) {
        return {
            out: '',
            code: 0,
            editor: {
                kind: result.editor,
                title: result.title,
                text: result.text,
                path: result.path,
                resume: (text) => {
                    try {
                        return { out: result.resume(text) ?? '', code: 0 };
                    } catch (e) {
                        if (!(e instanceof GitError)) throw e;
                        return { out: `${e.message}\n`, code: e.code };
                    }
                },
            },
        };
    }

    expand(pattern) {
        const folder = pattern.includes('/') ? pattern.slice(0, pattern.lastIndexOf('/') + 1) : '';
        const regex = new RegExp(`^${globSource(pattern.slice(folder.length))}$`);
        const found = this.inside(this.resolvePath(folder || '.')).filter((n) => regex.test(n) && (pattern.slice(folder.length).startsWith('.') || !n.startsWith('.')));
        return found.length ? found.map((n) => folder + n) : [pattern];
    }

    /** Para completar con Tab: los nombres que empiezan así. */
    complete(line) {
        const words = line.split(/\s+/);
        const last = words.at(-1);
        const options = [];
        if (words.length === 1) options.push('git', ...Object.keys(SHELL));
        else if (words[0] === 'git' && words.length === 2) options.push(...commandNames);
        else {
            if (words[0] === 'git' && this.repo) options.push(...this.repo.branches(), ...this.repo.list('refs/tags/'), ...this.repo.remotes.keys());
            const folder = last.includes('/') ? last.slice(0, last.lastIndexOf('/') + 1) : '';
            for (const n of this.inside(this.resolvePath(folder || '.'))) if (n !== '.git') options.push(folder + n + (this.folders.has(this.resolvePath(folder + n)) ? '/' : ''));
        }
        const found = [...new Set(options)].filter((o) => o.startsWith(last));
        if (!found.length) return { line, found };
        let common = found[0];
        while (!found.every((f) => f.startsWith(common))) common = common.slice(0, -1);
        return { line: line.slice(0, line.length - last.length) + common + (found.length === 1 && !common.endsWith('/') ? ' ' : ''), found };
    }
}

/** Separa un renglón en palabras, con comillas, `&&`, `||`, `;`, `>` y `>>`. */
export function parseLine(line) {
    const commands = [];
    let words = [];
    let redirect = null;
    let when = ';';
    let word = null;
    let waiting = null;
    const push = () => {
        if (!word) return;
        if (waiting) { redirect = { path: word.text, append: waiting === '>>' }; waiting = null; } else words.push(word);
        word = null;
    };
    const close = (next) => {
        push();
        if (waiting) throw new Error('syntax error near unexpected token `newline\'');
        if (words.length) commands.push({ words, redirect, when });
        else if (next !== ';') throw new Error(`syntax error near unexpected token \`${next}'`);
        words = [];
        redirect = null;
        when = next;
    };
    for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === "'" || c === '"') {
            const end = line.indexOf(c, i + 1);
            if (end < 0) throw new Error(`unexpected EOF while looking for matching \`${c}'`);
            word ??= { text: '', glob: false };
            word.text += c === '"' ? line.slice(i + 1, end).replace(/\\(["\\$`])/g, '$1') : line.slice(i + 1, end);
            i = end;
        } else if (c === '\\' && i + 1 < line.length) { word ??= { text: '', glob: false }; word.text += line[++i]; } else if (/\s/.test(c)) push();
        else if (c === '#' && !word) break;
        else if (c === '>') { push(); waiting = line[i + 1] === '>' ? '>>' : '>'; if (waiting === '>>') i++; } else if (c === ';') close(';');
        else if ((c === '&' || c === '|') && line[i + 1] === c) { close(c + c); i++; } else if (c === '|' || c === '&') throw new Error('esta terminal no tiene `|` ni `&`: escribí los comandos de a uno');
        else { word ??= { text: '', glob: false }; word.text += c; if (/[*?[]/.test(c)) word.glob = true; }
    }
    close(';');
    return commands;
}

const bad = (message, code = 1) => { throw new GitError(message, code); };
const split = (args) => [args.filter((a) => /^-./.test(a)).join(''), args.filter((a) => !/^-./.test(a))];

/** Los comandos de la terminal que hacen falta para practicar. */
const SHELL = {
    pwd: (pc) => `${pc.cwd}\n`,
    echo: (pc, args) => `${(args[0] === '-n' ? args.slice(1) : args).join(' ')}${args[0] === '-n' ? '' : '\n'}`,
    // printf '%s' no hace falta: alcanza con los saltos de renglón.
    printf: (pc, args) => (args[0] ?? '').replace(/\\n/g, '\n').replace(/\\t/g, '\t'),
    ls(pc, args) {
        const [flags, names] = split(args);
        const all = flags.includes('a') || flags.includes('A');
        const show = (path) => pc.inside(path).filter((n) => all || !n.startsWith('.')).map((n) => n + (pc.folders.has(`${path}/${n}`) || n === '.git' ? '/' : ''));
        return (names.length ? names : ['.']).map((n) => {
            const path = pc.resolvePath(n);
            if (pc.files.has(path)) return `${n}\n`;
            if (!pc.folders.has(path)) bad(`ls: cannot access '${n}': No such file or directory`, 2);
            const list = show(path);
            return list.length ? `${names.length > 1 ? `${n}:\n` : ''}${list.join(flags.includes('l') || flags.includes('1') ? '\n' : '  ')}\n` : '';
        }).join('');
    },
    cat(pc, args) {
        return args.map((n) => {
            const path = pc.resolvePath(n);
            if (pc.folders.has(path)) bad(`cat: ${n}: Is a directory`);
            return pc.files.get(path) ?? bad(`cat: ${n}: No such file or directory`);
        }).join('');
    },
    cd(pc, args) {
        if (args[0] === '-') { [pc.cwd, pc.oldCwd] = [pc.oldCwd ?? pc.cwd, pc.cwd]; return `${pc.cwd}\n`; }
        const path = args.length ? pc.resolvePath(args[0]) : pc.home;
        if (pc.files.has(path)) bad(`bash: cd: ${args[0]}: Not a directory`);
        if (path !== '/' && !pc.folders.has(path)) bad(`bash: cd: ${args[0]}: No such file or directory`);
        pc.oldCwd = pc.cwd;
        pc.cwd = path;
        return '';
    },
    mkdir(pc, args) {
        const [flags, names] = split(args);
        for (const n of names) {
            const path = pc.resolvePath(n);
            if ((pc.folders.has(path) || pc.files.has(path)) && !flags.includes('p')) bad(`mkdir: cannot create directory '${n}': File exists`);
            if (!pc.folders.has(path.slice(0, path.lastIndexOf('/'))) && !flags.includes('p')) bad(`mkdir: cannot create directory '${n}': No such file or directory`);
            pc.makeFolder(path);
        }
        return '';
    },
    touch(pc, args) {
        for (const n of args) { const path = pc.resolvePath(n); if (!pc.files.has(path) && !pc.folders.has(path)) pc.write(path, ''); }
        return '';
    },
    rm(pc, args) {
        const [flags, names] = split(args);
        for (const n of names) {
            const path = pc.resolvePath(n);
            if (pc.files.delete(path)) continue;
            if (path.endsWith('/.git') && pc.repos.has(path.slice(0, -5)) && /r/i.test(flags)) { pc.repos.delete(path.slice(0, -5)); continue; }
            if (!pc.folders.has(path)) { if (flags.includes('f')) continue; bad(`rm: cannot remove '${n}': No such file or directory`); }
            if (!/r/i.test(flags)) bad(`rm: cannot remove '${n}': Is a directory`);
            for (const map of [pc.files, pc.folders, pc.repos]) for (const p of [...map.keys()]) if (p === path || p.startsWith(`${path}/`)) map.delete(p);
        }
        return '';
    },
    mv(pc, args) {
        const [, names] = split(args);
        const to = names.at(-1);
        if (names.length < 2) bad('mv: missing file operand');
        for (const n of names.slice(0, -1)) {
            const from = pc.resolvePath(n);
            let target = pc.resolvePath(to);
            if (pc.folders.has(target)) target += `/${from.split('/').pop()}`;
            if (pc.files.has(from)) { pc.write(target, pc.files.get(from)); pc.files.delete(from); continue; }
            if (!pc.folders.has(from)) bad(`mv: cannot stat '${n}': No such file or directory`);
            pc.makeFolder(target);
            for (const [p, text] of [...pc.files]) if (p.startsWith(`${from}/`)) { pc.write(target + p.slice(from.length), text); pc.files.delete(p); }
            for (const p of [...pc.folders]) if (p === from || p.startsWith(`${from}/`)) { pc.folders.delete(p); pc.makeFolder(target + p.slice(from.length)); }
            for (const [p, repo] of [...pc.repos]) if (p === from || p.startsWith(`${from}/`)) { pc.repos.delete(p); pc.repos.set(target + p.slice(from.length), repo); }
        }
        return '';
    },
    cp(pc, args) {
        const [flags, names] = split(args);
        const [n, to] = names;
        if (!to) bad('cp: missing file operand');
        const from = pc.resolvePath(n);
        let target = pc.resolvePath(to);
        if (pc.folders.has(target)) target += `/${from.split('/').pop()}`;
        if (pc.files.has(from)) pc.write(target, pc.files.get(from));
        else if (!pc.folders.has(from)) bad(`cp: cannot stat '${n}': No such file or directory`);
        else if (!/r/i.test(flags)) bad(`cp: -r not specified; omitting directory '${n}'`);
        else { pc.makeFolder(target); for (const [p, text] of [...pc.files]) if (p.startsWith(`${from}/`)) pc.write(target + p.slice(from.length), text); }
        return '';
    },
    nano(pc, args) {
        const path = pc.resolvePath(args[0] ?? bad('Falta el nombre del archivo: nano poema.txt'));
        if (pc.folders.has(path)) bad(`"${args[0]}" is a directory`);
        return { editor: 'file', title: args[0], path, text: pc.files.get(path) ?? '', resume: (text) => { pc.write(path, text === '' || text.endsWith('\n') ? text : `${text}\n`); return ''; } };
    },
    clear: () => '\f',
    help: () => 'Comandos de esta terminal: pwd  ls  cd  cat  mkdir  touch  echo  nano  cp  mv  rm  clear\nY los de Git: escribí «git help».\n',
};
SHELL.code = SHELL.nano;
SHELL.vim = SHELL.nano;
export const shellNames = Object.keys(SHELL);
