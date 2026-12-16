// Lo que se dibuja al lado de la terminal (D143): los tres lugares y el árbol de commits, en datos. Sin DOM.
import { Git } from './commands.js';

/** Los tres lugares de una computadora: la carpeta, la mesa y la historia. */
export function places(pc) {
    const files = [...pc.files.keys()].filter((p) => p.startsWith(`${pc.cwd}/`)).map((p) => p.slice(pc.cwd.length + 1)).sort();
    const base = { where: pc.prompt.replace(/ \(.*/, ''), prompt: pc.prompt, files, repo: false, branch: null, folder: [], table: [], doing: null, stash: 0 };
    if (!pc.repo) return base;
    const git = new Git(pc);
    git.open();
    const { staged, unstaged, untracked, conflicts } = git.status();
    const { repo } = git;
    const words = { 'new file': 'nuevo', modified: 'cambiado', deleted: 'borrado', renamed: 'cambió de nombre' };
    return {
        ...base,
        repo: true,
        branch: repo.branch,
        head: repo.headSha ? repo.short(repo.headSha) : null,
        folder: [
            ...conflicts.map((path) => ({ path, state: 'en conflicto', tone: 'conflict' })),
            ...unstaged.map((x) => ({ path: x.path, state: words[x.kind], tone: 'changed' })),
            ...git.collapse(untracked).map((path) => ({ path, state: 'Git no lo sigue', tone: 'untracked' })),
        ],
        table: staged.map((x) => ({ path: x.from ? `${x.from} → ${x.path}` : x.path, state: words[x.kind] })),
        doing: repo.rebasing ? 'Estás en medio de un rebase' : { merge: 'Estás en medio de un merge', revert: 'Estás en medio de un revert', 'cherry-pick': 'Estás en medio de un cherry-pick' }[repo.merging?.kind] ?? null,
        stash: repo.stash.length,
    };
}

/**
 * El árbol de commits, del más nuevo al más viejo: cada uno con su renglón y su carril, los hilos a sus padres y los
 * carteles (ramas, etiquetas, HEAD) que lo señalan.
 */
export function commitTree(repo, limit = 60) {
    if (!repo) return { commits: [], links: [], lanes: 1, more: 0 };
    const tips = [...new Set([...(repo.headSha ? [repo.headSha] : []), ...(repo.merging?.kind === 'merge' ? [repo.merging.sha] : []), ...[...repo.refs.values()].map((s) => repo.peel(s))])];
    const list = repo.walk(tips, [], { topo: true });
    const lanes = [];
    const place = new Map();
    let width = 1;
    for (const [row, sha] of list.entries()) {
        let lane = lanes.indexOf(sha);
        if (lane < 0) {
            lane = lanes.indexOf(null);
            if (lane < 0) lane = lanes.length;
        }
        lanes.forEach((s, i) => { if (s === sha) lanes[i] = null; });
        place.set(sha, { row, lane });
        repo.commit(sha).parents.forEach((p, i) => {
            // El primer padre sigue en el mismo carril: así la rama donde estás queda derecha, a la izquierda.
            if (i > 0 && lanes.includes(p)) return;
            let at = i === 0 ? lane : lanes.indexOf(null);
            if (at < 0) at = lanes.length;
            lanes[at] = p;
        });
        for (let i = 0; i < lanes.length; i++) lanes[i] ??= null;
        width = Math.max(width, lanes.length, lane + 1);
    }
    const shown = list.slice(0, limit);
    const commits = shown.map((sha) => ({ sha, short: repo.short(sha), subject: repo.subject(sha), author: repo.commit(sha).author.name, merge: repo.commit(sha).parents.length > 1, ...place.get(sha), head: sha === repo.headSha, labels: labels(repo, sha) }));
    const links = shown.flatMap((sha) => repo.commit(sha).parents.filter((p) => place.has(p)).map((p) => ({ key: sha + p, from: place.get(sha), to: place.get(p) })));
    return { commits, links, lanes: width, more: list.length - shown.length };
}

function labels(repo, sha) {
    const out = [];
    if (!repo.bare && repo.headSha === sha && !repo.branch) out.push({ text: 'HEAD', kind: 'head' });
    for (const [ref, target] of repo.refs) {
        if (repo.peel(target) !== sha || ref.endsWith('/HEAD')) continue;
        if (ref.startsWith('refs/heads/')) {
            const name = ref.slice(11);
            const current = !repo.bare && repo.branch === name;
            out.push({ text: name, kind: current ? 'head' : 'branch' });
        } else if (ref.startsWith('refs/remotes/')) out.push({ text: ref.slice(13), kind: 'remote' });
        else out.push({ text: ref.slice(10), kind: 'tag' });
    }
    const order = { head: 0, branch: 1, remote: 2, tag: 3 };
    return out.sort((a, b) => order[a.kind] - order[b.kind]);
}

/** Los renglones de una salida con su color, como los pinta Git en una terminal. */
export function paint(text, command = '') {
    let section = null;
    const diff = /^git (diff|show|log|stash show)/.test(command);
    return text.replace(/\n$/, '').split('\n').map((line) => {
        if (/^Changes to be committed/.test(line)) section = 'good';
        else if (/^(Changes not staged|Untracked files|Unmerged paths)/.test(line)) section = 'bad';
        let tone = '';
        if (/^(error|fatal|bash|CONFLICT|rm|mv|cp|ls|cat|mkdir)\b.*/.test(line) && /^(error:|fatal:|bash:|CONFLICT|\w+: cannot|cat: )/.test(line)) tone = 'bad';
        else if (/^hint:/.test(line)) tone = 'hint';
        else if (/^\t/.test(line) && section) tone = section;
        else if (/^[|*\\/ ]*commit [0-9a-f]{40}/.test(line) || /^[|*\\/_ ]*[0-9a-f]{7} /.test(line)) tone = 'commit';
        else if (diff && /^@@/.test(line)) tone = 'hunk';
        else if (diff && /^(diff|index|---|\+\+\+) /.test(line)) tone = 'strong';
        else if (diff && /^ ?\+/.test(line)) tone = 'good';
        else if (diff && /^ ?-/.test(line)) tone = 'bad';
        else if (/^ ! /.test(line)) tone = 'bad';
        return { text: line, tone };
    });
}

/** Los repositorios de GitHub: su árbol, sus pull request y los botones que le tocan a la persona de este lado (alfa). */
export function hubs(world) {
    const { github } = world;
    return [...world.remotes].map(([url, repo]) => {
        const name = github.name(url);
        const writes = github.allows(url, 'vos');
        const parent = github.parents.get(url);
        return {
            url,
            name,
            parent: parent ? github.name(parent) : null,
            closed: !writes,
            tree: commitTree(repo),
            fork: !writes && ![...github.parents.values()].includes(url),
            proposals: writes ? github.proposals(url) : [],
            pulls: github.pulls.filter((p) => p.to === url).map((p) => ({ n: p.n, title: p.title, state: p.state, from: `${github.owner(p.from)}:${p.branch}`, mine: github.owner(p.from) === 'alfa', can: writes && p.state === 'abierto' })),
        };
    });
}
