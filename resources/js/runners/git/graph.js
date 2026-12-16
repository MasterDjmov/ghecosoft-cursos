// El dibujo de `git log --graph` (D143): el mismo recorrido que hace graph.c de Git, para que salga igual trazo por trazo.
const PADDING = 0;
const PRE_COMMIT = 1;
const COMMIT = 2;
const POST_MERGE = 3;
const COLLAPSING = 4;

class Graph {
    constructor() {
        Object.assign(this, { state: PADDING, prevState: PADDING, width: 0, commitIndex: 0, prevCommitIndex: 0, mergeLayout: 0, edgesAdded: 0, prevEdgesAdded: 0, expansionRow: 0, columns: [], next: [], mapping: [], old: [] });
    }

    to(state) {
        this.prevState = this.state;
        this.state = state;
    }

    update(commit, parents) {
        this.commit = commit;
        this.parents = parents;
        this.prevCommitIndex = this.commitIndex;
        this.columns = this.next;
        this.next = [];
        this.mapping = Array(2 * (this.columns.length + parents.length)).fill(-1);
        this.width = 0;
        this.prevEdgesAdded = this.edgesAdded;
        this.edgesAdded = 0;
        const list = this.columns.includes(commit) ? this.columns : [...this.columns, commit];
        list.forEach((c, i) => {
            if (c !== commit) { this.insert(c, -1); return; }
            this.commitIndex = i;
            this.mergeLayout = -1;
            for (const p of parents) this.insert(p, i);
            if (!parents.length) this.width += 2;
        });
        while (this.mapping.length > 1 && this.mapping.at(-1) < 0) this.mapping.pop();
        this.expansionRow = 0;
        this.state = this.needsPreCommit() ? PRE_COMMIT : COMMIT;
    }

    insert(commit, idx) {
        let i = this.next.indexOf(commit);
        if (i < 0) i = this.next.push(commit) - 1;
        let at;
        if (this.parents.length > 1 && idx > -1 && this.mergeLayout === -1) {
            const dist = idx - i;
            const shift = dist > 1 ? 2 * dist - 3 : 1;
            this.mergeLayout = dist > 0 ? 0 : 1;
            this.edgesAdded = this.parents.length + this.mergeLayout - 2;
            at = this.width + (this.mergeLayout - 1) * shift;
            this.width += 2 * this.mergeLayout;
        } else if (this.edgesAdded > 0 && i === this.mapping[this.width - 2]) {
            at = this.width - 2;
            this.edgesAdded = -1;
        } else {
            at = this.width;
            this.width += 2;
        }
        this.mapping[at] = i;
    }

    needsPreCommit() {
        return this.parents.length >= 3 && this.commitIndex < this.columns.length - 1 && this.expansionRow < (this.parents.length + this.mergeLayout - 3) * 2;
    }

    settled() {
        return this.mapping.every((t, i) => t < 0 || t === i >> 1);
    }

    /** Las columnas de ahora, con el commit al final si es nuevo. */
    cells() {
        return this.columns.includes(this.commit) ? this.columns : [...this.columns, this.commit];
    }

    line() {
        const text = [this.padding, this.preCommit, this.commitLine, this.postMerge, this.collapsing][this.state].call(this);
        return text.padEnd(this.width);
    }

    padding() {
        return '| '.repeat(this.next.length);
    }

    preCommit() {
        let seen = false;
        const text = this.columns.map((c, i) => {
            if (c === this.commit) { seen = true; return `|${' '.repeat(this.expansionRow)} `; }
            if (seen && this.expansionRow === 0) return this.prevState === POST_MERGE && this.prevCommitIndex < i ? '\\ ' : '| ';
            return seen ? '\\ ' : '| ';
        }).join('');
        this.expansionRow++;
        if (!this.needsPreCommit()) this.to(COMMIT);
        return text;
    }

    commitLine() {
        let seen = false;
        const text = this.cells().map((c, i) => {
            if (c === this.commit) {
                seen = true;
                const dashed = this.parents.length > 2 ? this.parents.length + this.mergeLayout - 3 : 0;
                return `*${'--'.repeat(Math.max(0, dashed - 1))}${dashed > 0 ? '-.' : ''} `;
            }
            if (seen && this.edgesAdded > 1) return '\\ ';
            if (seen && this.edgesAdded === 1) return this.prevState === POST_MERGE && this.prevEdgesAdded > 0 && this.prevCommitIndex < i ? '\\ ' : '| ';
            return this.prevState === COLLAPSING && this.old[2 * i + 1] === i && this.mapping[2 * i] < i ? '/ ' : '| ';
        }).join('');
        this.to(this.parents.length > 1 ? POST_MERGE : this.settled() ? PADDING : COLLAPSING);
        return text;
    }

    postMerge() {
        let seen = false;
        let reached = false;
        const text = this.cells().map((c, i) => {
            let out = '';
            if (c === this.commit) {
                let idx = this.mergeLayout;
                seen = true;
                this.parents.forEach((p, j) => {
                    out += '/|\\'[idx];
                    if (idx === 2) out += this.edgesAdded > 0 || j < this.parents.length - 1 ? ' ' : '';
                    else idx++;
                });
                if (this.edgesAdded === 0) out += ' ';
            } else if (seen) out = this.edgesAdded > 0 ? '\\ ' : '| ';
            else {
                out = '|';
                if (this.mergeLayout !== 0 || i !== this.commitIndex - 1) out += reached ? '_' : ' ';
            }
            if (c === this.parents[0]) reached = true;
            return out;
        }).join('');
        this.to(this.settled() ? PADDING : COLLAPSING);
        return text;
    }

    collapsing() {
        let usedHorizontal = false;
        let edge = -1;
        let edgeTarget = -1;
        const old = this.mapping;
        const map = Array(old.length).fill(-1);
        const across = (target, i, at) => {
            if (edge !== -1) return;
            edge = at;
            edgeTarget = target;
            for (let j = target * 2 + 3; j < i - 2; j += 2) map[j] = target;
        };
        old.forEach((target, i) => {
            if (target < 0) return;
            if (target * 2 === i) map[i] = target;
            else if (map[i - 1] < 0) { map[i - 1] = target; across(target, i, i); } else if (map[i - 1] !== target) { map[i - 2] = target; across(target, i, i - 1); }
        });
        this.old = [...map];
        if (map.at(-1) < 0) map.pop();
        this.mapping = map;
        const text = [...map].map((target, i) => {
            if (target < 0) return ' ';
            if (target * 2 === i) return '|';
            if (target === edgeTarget && i !== edge - 1) {
                if (i !== target * 2 + 3) map[i] = -1;
                usedHorizontal = true;
                return '_';
            }
            if (usedHorizontal && i < edge) map[i] = -1;
            return '/';
        }).join('');
        if (this.settled()) this.to(PADDING);
        return text;
    }

    /** El renglón vacío entre un commit y otro. */
    gap() {
        if (this.state !== COMMIT) return this.line();
        this.prevState = PADDING;
        return this.columns.map((c) => (c === this.commit && this.parents.length > 2 ? `|${' '.repeat((this.parents.length - 2) * 2)}` : '| ')).join('').padEnd(this.width);
    }
}

export function graphLines(list, parentsOf, textOf, { gap = false } = {}) {
    const inside = new Set(list);
    const graph = new Graph();
    const out = [];
    list.forEach((sha, n) => {
        graph.update(sha, parentsOf(sha).filter((p) => inside.has(p)));
        if (gap && n) out.push(graph.gap());
        while (graph.state !== COMMIT) out.push(graph.line());
        for (const text of textOf(sha)) out.push(graph.line() + text);
        while (graph.state !== PADDING) out.push(graph.line());
    });
    return `${out.join('\n')}\n`;
}
