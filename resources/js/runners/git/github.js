// El GitHub de mentira (D143, fase 2): lo que en la página se hace con botones —crear, «Fork», pull request y «Merge»—.
// Todo en memoria. Cada pedido es un renglón, para poder repetirlo, escribirlo en un guion y mostrarlo como ayuda:
//
//   nuevo alfa/libro                  un repositorio vacío
//   fork ada/libro [alfa/libro]       una copia tuya del de otro
//   cerrado ada/libro                 solo quien lo creó puede subir ahí (los demás, con un pull request)
//   pull request alfa/libro coma      propone la rama «coma» al repositorio de donde salió el fork (o a su propio main)
//   merge ada/libro 1                 acepta el pull request 1
import { Git, GitError } from './commands.js';
import { Repo } from './repo.js';

/** En GitHub, «vos» sos alfa. */
export const account = (person) => (person === 'vos' ? 'alfa' : person);
const title = (name) => name.charAt(0).toUpperCase() + name.slice(1);

export class GitHub {
    constructor(world) {
        this.world = world;
        this.site = 'https://github.com/';
        this.parents = new Map(); // dirección del fork → la del original
        this.closed = new Set();
        this.pulls = [];
    }

    url(name) {
        return this.world.key(/^(https?:|git@|\/)/.test(name) ? name : this.site + name);
    }

    name(url) {
        return url.split('/').slice(-2).join('/');
    }

    owner(url) {
        return url.split('/').at(-2);
    }

    /** ¿Puede subir ahí esta persona? */
    allows(url, person) {
        const key = this.world.key(url);
        return !this.closed.has(key) || this.owner(key) === account(person);
    }

    run(line) {
        const [what, ...rest] = line.trim().split(/\s+/);
        try {
            if (what === 'nuevo') { this.world.createRemote(this.url(rest[0])); return { out: `Creado: ${this.name(this.url(rest[0]))}, vacío.\n`, code: 0 }; }
            if (what === 'cerrado') { this.closed.add(this.url(rest[0])); return { out: '', code: 0 }; }
            if (what === 'fork') return { out: this.fork(rest[0], rest[1]), code: 0 };
            if (what === 'pull' && rest[0] === 'request') return { out: this.propose(rest[1], rest[2]), code: 0 };
            if (what === 'merge') return { out: this.merge(rest[0], Number(rest[1])), code: 0 };
            throw new GitError(`GitHub no tiene «${line}».`);
        } catch (e) {
            if (!(e instanceof GitError)) throw e;
            return { out: `${e.message}\n`, code: 1 };
        }
    }

    repo(name) {
        const repo = this.world.remote(this.url(name));
        if (!repo) throw new GitError(`No existe el repositorio ${name}.`);
        return repo;
    }

    /** «Fork»: una copia propia del repositorio de otro. */
    fork(from, to = `alfa/${from.split('/').at(-1).replace(/\.git$/, '')}`) {
        const source = this.repo(from);
        const copy = new Repo({ bare: true });
        for (const [ref, sha] of source.refs) { copy.take(source, sha); copy.refs.set(ref, sha); }
        const url = this.url(to);
        this.world.remotes.set(url, copy);
        this.parents.set(url, this.url(from));
        return `Fork: ${this.name(url)} es una copia de ${this.name(this.url(from))}.\n`;
    }

    /** Las ramas que traen algo nuevo y todavía no se propusieron (el botón «Compare & pull request»). */
    proposals(url) {
        const repo = this.world.remote(url);
        const target = this.parents.get(url) ?? url;
        const base = this.world.remote(target)?.refs.get('refs/heads/main');
        if (!base) return [];
        return repo.branches().filter((b) => {
            const tip = repo.refs.get(`refs/heads/${b}`);
            if ((target === url && b === 'main') || this.world.remote(target).objects.has(tip) && this.world.remote(target).isAncestor(tip, base)) return false;
            return !this.pulls.some((p) => p.from === url && p.branch === b && p.state === 'abierto');
        });
    }

    propose(name, branch) {
        const from = this.url(name);
        const tip = this.repo(name).refs.get(`refs/heads/${branch}`);
        if (!tip) throw new GitError(`En ${name} no hay una rama ${branch}: ¿la subiste con git push?`);
        if (!this.proposals(from).includes(branch)) throw new GitError(`${branch} no tiene nada nuevo para proponer, o ya tiene un pull request abierto.`);
        const to = this.parents.get(from) ?? from;
        const pull = { n: this.pulls.filter((p) => p.to === to).length + 1, from, branch, to, title: this.repo(name).subject(tip), state: 'abierto' };
        this.pulls.push(pull);
        return `Pull request #${pull.n} en ${this.name(to)}: «${pull.title}» (${name}, rama ${branch} → main).\n`;
    }

    /** «Merge pull request»: lo hace una computadora de paso, con un merge como cualquier otro. */
    merge(name, n) {
        const to = this.url(name);
        const pull = this.pulls.find((p) => p.to === to && p.n === n && p.state === 'abierto');
        if (!pull) throw new GitError(`En ${name} no hay un pull request #${n} abierto.`);
        this.world.time += 60;
        const owner = this.owner(to);
        const pc = this.world.visitor(title(owner), `${owner}@codigo.test`);
        const git = (...args) => new Git(pc).run(args);
        git('clone', to, 'revision');
        pc.cwd = `${pc.home}/revision`;
        git('remote', 'add', 'propuesta', pull.from);
        git('fetch', 'propuesta');
        try {
            git('merge', '--no-ff', '-m', `Merge pull request #${n} from ${this.owner(pull.from)}/${pull.branch}\n\n${pull.title}`, `propuesta/${pull.branch}`);
        } catch (e) {
            if (pc.repo.conflicts.size) throw new GitError('This branch has conflicts that must be resolved: hay que traer main a la rama, resolver y subirla de nuevo.');
            throw e;
        }
        const base = this.world.remote(to);
        base.take(pc.repo, pc.repo.headSha);
        base.refs.set('refs/heads/main', pc.repo.headSha);
        pull.state = 'aceptado';
        return `Aceptado el pull request #${n}: ${pull.branch} ya está en el main de ${name}.\n`;
    }
}
