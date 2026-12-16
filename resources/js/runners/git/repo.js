// Un repositorio en memoria (D143): los objetos con su SHA-1 de verdad, las ramas, la mesa de preparación y la historia.
import { concat, hexToBytes, sha1, utf8 } from './sha1.js';

const hashOf = (type, body) => sha1(concat([utf8(`${type} ${body.length}\0`), body]));

export class Repo {
    constructor({ bare = false, branch = 'main' } = {}) {
        this.bare = bare;
        this.objects = new Map();
        this.refs = new Map(); // 'refs/heads/main' → sha
        this.head = { ref: `refs/heads/${branch}` }; // o { sha }: HEAD suelta
        this.index = new Map(); // camino → sha del blob
        this.conflicts = new Map(); // camino → { base, ours, theirs }
        this.remotes = new Map(); // nombre → dirección
        this.upstream = new Map(); // rama → { remote, branch }
        this.config = new Map();
        this.stash = [];
        this.reflog = [];
        this.merging = null; // { sha, message, kind: merge | cherry-pick | revert }
        this.rebasing = null;
    }

    blob(text) {
        const body = utf8(text);
        const sha = hashOf('blob', body);
        this.objects.set(sha, { type: 'blob', text });
        return sha;
    }

    text(sha) {
        return sha ? this.objects.get(sha).text : '';
    }

    /** Arma los árboles de un mapa camino → blob y devuelve el de arriba. */
    tree(files) {
        const entries = new Map();
        const folders = new Map();
        for (const [path, sha] of files) {
            const slash = path.indexOf('/');
            if (slash < 0) entries.set(path, { mode: '100644', sha });
            else {
                const name = path.slice(0, slash);
                if (!folders.has(name)) folders.set(name, new Map());
                folders.get(name).set(path.slice(slash + 1), sha);
            }
        }
        for (const [name, inside] of folders) entries.set(name, { mode: '40000', sha: this.tree(inside) });
        const key = ([name, e]) => (e.mode === '40000' ? `${name}/` : name);
        const sorted = [...entries].sort((a, b) => compareBytes(key(a), key(b)));
        const body = concat(sorted.flatMap(([name, e]) => [utf8(`${e.mode} ${name}\0`), hexToBytes(e.sha)]));
        const sha = hashOf('tree', body);
        this.objects.set(sha, { type: 'tree', entries: sorted });
        return sha;
    }

    filesOfTree(sha, prefix = '', out = new Map()) {
        for (const [name, e] of this.objects.get(sha).entries) {
            if (e.mode === '40000') this.filesOfTree(e.sha, `${prefix}${name}/`, out);
            else out.set(prefix + name, e.sha);
        }
        return out;
    }

    /** Los archivos de un commit: camino → blob (vacío si no hay commit). */
    filesOf(commit) {
        return commit ? this.filesOfTree(this.objects.get(commit).tree) : new Map();
    }

    commitObject({ tree, parents, author, committer, message }) {
        const who = (p) => `${p.name} <${p.email}> ${p.time} -0300`;
        const body = utf8([`tree ${tree}`, ...parents.map((p) => `parent ${p}`), `author ${who(author)}`, `committer ${who(committer)}`, '', message].join('\n'));
        const sha = hashOf('commit', body);
        this.objects.set(sha, { type: 'commit', tree, parents, author, committer, message });
        return sha;
    }

    tagObject({ object, name, tagger, message }) {
        const body = utf8(`object ${object}\ntype commit\ntag ${name}\ntagger ${tagger.name} <${tagger.email}> ${tagger.time} -0300\n\n${message}`);
        const sha = hashOf('tag', body);
        this.objects.set(sha, { type: 'tag', object, name, tagger, message });
        return sha;
    }

    commit(sha) {
        return this.objects.get(sha);
    }

    /** El commit al que apunta algo (si es una etiqueta con mensaje, el de adentro). */
    peel(sha) {
        const o = this.objects.get(sha);
        return o?.type === 'tag' ? this.peel(o.object) : sha;
    }

    get branch() {
        return this.head.ref ? this.head.ref.replace('refs/heads/', '') : null;
    }

    get headSha() {
        return this.head.ref ? this.refs.get(this.head.ref) ?? null : this.head.sha;
    }

    branches() {
        return this.list('refs/heads/');
    }

    list(prefix) {
        return [...this.refs.keys()].filter((r) => r.startsWith(prefix)).map((r) => r.slice(prefix.length)).sort(compareBytes);
    }

    log(sha, action) {
        this.reflog.unshift({ sha, action });
    }

    /** Mueve la rama actual (o HEAD, si está suelta). */
    move(sha, action) {
        if (this.head.ref) this.refs.set(this.head.ref, sha);
        else this.head = { sha };
        this.log(sha, action);
    }

    /** Lee un nombre de commit: rama, etiqueta, HEAD, HEAD~2, hash corto… Devuelve el SHA o null. */
    resolve(name) {
        const m = String(name).match(/^(.*?)((?:[~^]\d*|@\{\d+\})*)$/);
        let sha = this.resolveBase(m[1] || (m[2] ? 'HEAD' : ''));
        for (const step of m[2].matchAll(/([~^])(\d*)|@\{(\d+)\}/g)) {
            if (step[3] !== undefined) {
                sha = this.reflog[Number(step[3])]?.sha ?? null;
                continue;
            }
            sha = sha && this.peel(sha);
            const n = step[2] === '' ? 1 : Number(step[2]);
            if (step[1] === '~') for (let i = 0; i < n && sha; i++) sha = this.commit(sha).parents[0] ?? null;
            else if (n > 0) sha = sha ? this.commit(sha).parents[n - 1] ?? null : null;
        }
        return sha ?? null;
    }

    resolveBase(name) {
        if (name === 'HEAD' || name === '@') return this.headSha;
        if (name === 'ORIG_HEAD') return this.origHead ?? null;
        if (name === 'MERGE_HEAD') return this.merging?.sha ?? null;
        const stash = name === 'stash' || name === 'refs/stash' ? this.stash[0] : null;
        if (stash) return stash.sha;
        for (const prefix of ['', 'refs/', 'refs/tags/', 'refs/heads/', 'refs/remotes/']) {
            if (this.refs.has(prefix + name)) return this.refs.get(prefix + name);
        }
        if (this.upstream.has(this.branch) && (name === '@{u}' || name === '@{upstream}')) {
            const u = this.upstream.get(this.branch);
            return this.refs.get(`refs/remotes/${u.remote}/${u.branch}`) ?? null;
        }
        if (/^[0-9a-f]{4,40}$/.test(name)) {
            const found = [...this.objects.keys()].filter((s) => s.startsWith(name));
            if (found.length === 1) return found[0];
        }
        return null;
    }

    short(sha) {
        let n = 7;
        while (n < 40 && [...this.objects.keys()].filter((s) => s.startsWith(sha.slice(0, n))).length > 1) n++;
        return sha.slice(0, n);
    }

    subject(sha) {
        return this.commit(sha).message.split(/\n\s*\n/)[0].trim().replace(/\n/g, ' ');
    }

    ancestors(sha) {
        const seen = new Set();
        const queue = sha ? [sha] : [];
        while (queue.length) {
            const s = queue.pop();
            if (seen.has(s)) continue;
            seen.add(s);
            queue.push(...this.commit(s).parents);
        }
        return seen;
    }

    isAncestor(old, young) {
        return this.ancestors(young).has(old);
    }

    /** El ancestro común más cercano. */
    mergeBase(a, b) {
        const mine = this.ancestors(a);
        const common = [...this.ancestors(b)].filter((s) => mine.has(s));
        const best = common.filter((s) => !common.some((t) => t !== s && this.isAncestor(s, t)));
        return best.sort((x, y) => this.commit(y).committer.time - this.commit(x).committer.time)[0] ?? null;
    }

    /** Los commits que se alcanzan desde `tips` y no desde `hidden`, del más nuevo al más viejo. */
    walk(tips, hidden = [], { topo = false } = {}) {
        const hide = new Set(hidden.flatMap((h) => [...this.ancestors(h)]));
        const seen = new Set();
        const queue = [];
        const add = (sha) => {
            if (!sha || seen.has(sha) || hide.has(sha)) return;
            seen.add(sha);
            const time = this.commit(sha).committer.time;
            let at = queue.length;
            while (at > 0 && this.commit(queue[at - 1]).committer.time < time) at--;
            queue.splice(at, 0, sha);
        };
        tips.forEach(add);
        const out = [];
        while (queue.length) {
            const sha = queue.shift();
            out.push(sha);
            this.commit(sha).parents.forEach(add);
        }
        return topo ? this.topological(out) : out;
    }

    /** Ningún commit antes que sus hijos, y cada rama junta (el orden de --graph). */
    topological(list) {
        const inside = new Set(list);
        const children = new Map(list.map((s) => [s, 0]));
        for (const s of list) for (const p of this.commit(s).parents) if (inside.has(p)) children.set(p, children.get(p) + 1);
        const stack = list.filter((s) => children.get(s) === 0).reverse();
        const out = [];
        while (stack.length) {
            const s = stack.pop();
            out.push(s);
            for (const p of this.commit(s).parents) {
                if (!inside.has(p)) continue;
                children.set(p, children.get(p) - 1);
                if (children.get(p) === 0) stack.push(p);
            }
        }
        return out;
    }

    /** Copia lo que le falte de otro repositorio. */
    take(other, sha) {
        const queue = [sha];
        while (queue.length) {
            const s = queue.pop();
            if (!s || this.objects.has(s)) continue;
            const o = other.objects.get(s);
            this.objects.set(s, o);
            if (o.type === 'commit') queue.push(o.tree, ...o.parents);
            if (o.type === 'tree') queue.push(...o.entries.map(([, e]) => e.sha));
            if (o.type === 'tag') queue.push(o.object);
        }
    }
}

export function compareBytes(a, b) {
    const [x, y] = [utf8(a), utf8(b)];
    for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
    return x.length - y.length;
}
