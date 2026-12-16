// Las diferencias entre dos textos y la mezcla de tres puntas, con las reglas de Git (D143).

/** Los renglones, cada uno con su salto (el último puede no tenerlo). */
export function splitLines(text) {
    return text === '' ? [] : text.match(/[^\n]*\n|[^\n]+$/g);
}

/** Los cambios de `a` a `b`: [{ a0, a1, b0, b1 }], con los bloques corridos lo más abajo posible, como Git. */
export function changes(a, b) {
    let start = 0;
    while (start < a.length && start < b.length && a[start] === b[start]) start++;
    let endA = a.length;
    let endB = b.length;
    while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA--; endB--; }
    const n = endA - start;
    const m = endB - start;
    const removed = new Array(a.length).fill(false);
    const added = new Array(b.length).fill(false);
    // Subsecuencia común más larga (archivos chicos: alcanza con la tabla).
    const table = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
        for (let j = m - 1; j >= 0; j--) {
            table[i][j] = a[start + i] === b[start + j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
        }
    }
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
        if (i < n && j < m && a[start + i] === b[start + j]) { i++; j++; }
        else if (j >= m || (i < n && table[i + 1][j] >= table[i][j + 1])) removed[start + i++] = true;
        else added[start + j++] = true;
    }
    slideDown(a, removed);
    slideDown(b, added);
    const out = [];
    for (let x = 0, y = 0; x < a.length || y < b.length;) {
        if (!removed[x] && !added[y]) { x++; y++; continue; }
        const change = { a0: x, b0: y };
        while (removed[x]) x++;
        while (added[y]) y++;
        out.push({ ...change, a1: x, b1: y });
    }
    return out;
}

function slideDown(lines, marks) {
    for (let start = 0; start < lines.length; start++) {
        if (!marks[start]) continue;
        let end = start;
        while (end < lines.length && marks[end]) end++;
        while (end < lines.length && lines[start] === lines[end]) {
            marks[start++] = false;
            marks[end++] = true;
            while (end < lines.length && marks[end]) end++;
        }
        start = end;
    }
}

/** Los @@ de un archivo, con 3 renglones de contexto. */
export function hunks(before, after, context = 3) {
    const a = splitLines(before);
    const b = splitLines(after);
    const groups = [];
    for (const change of changes(a, b)) {
        const last = groups.at(-1);
        if (last && change.a0 - last.at(-1).a1 <= context * 2) last.push(change);
        else groups.push([change]);
    }
    const lines = [];
    const show = (sign, line) => {
        lines.push(sign + line.replace(/\n$/, ''));
        if (!line.endsWith('\n')) lines.push('\\ No newline at end of file');
    };
    const range = (from, count) => (count === 1 ? `${from + 1}` : `${count ? from + 1 : from},${count}`);
    for (const group of groups) {
        const a0 = Math.max(0, group[0].a0 - context);
        const b0 = group[0].b0 - (group[0].a0 - a0);
        const a1 = Math.min(a.length, group.at(-1).a1 + context);
        const b1 = group.at(-1).b1 + (a1 - group.at(-1).a1);
        let title = '';
        for (let k = a0 - 1; k >= 0 && !title; k--) if (/^[A-Za-z_$]/.test(a[k])) title = ` ${a[k].trimEnd().slice(0, 80)}`;
        lines.push(`@@ -${range(a0, a1 - a0)} +${range(b0, b1 - b0)} @@${title}`);
        let at = a0;
        for (const c of group) {
            while (at < c.a0) show(' ', a[at++]);
            for (let k = c.a0; k < c.a1; k++) show('-', a[k]);
            for (let k = c.b0; k < c.b1; k++) show('+', b[k]);
            at = c.a1;
        }
        while (at < a1) show(' ', a[at++]);
    }
    return lines;
}

export function countChanges(before, after) {
    return changes(splitLines(before), splitLines(after)).reduce((t, c) => ({ added: t.added + c.b1 - c.b0, removed: t.removed + c.a1 - c.a0 }), { added: 0, removed: 0 });
}

/** Mezcla de tres puntas. Devuelve { text, conflict }. */
export function merge3(base, ours, theirs, labels) {
    const [o, a, b] = [base, ours, theirs].map(splitLines);
    const ca = changes(o, a).map((c) => ({ ...c }));
    const cb = changes(o, b).map((c) => ({ ...c }));
    const same = (x, y) => x.length === y.length && x.every((l, i) => l === y[i]);
    const parts = []; // { lines } limpio, o { ours, theirs } en conflicto
    let at = 0;
    let offA = 0;
    let offB = 0;
    const clean = (lines) => {
        if (!lines.length) return;
        if (parts.at(-1)?.lines) parts.at(-1).lines.push(...lines);
        else parts.push({ lines: [...lines] });
    };
    while (ca.length || cb.length) {
        const from = Math.min(ca[0]?.a0 ?? Infinity, cb[0]?.a0 ?? Infinity);
        clean(o.slice(at, from));
        let to = from;
        let usedA = 0;
        let usedB = 0;
        let shiftA = 0;
        let shiftB = 0;
        for (let grew = true; grew;) {
            grew = false;
            while (ca[0] && ca[0].a0 <= to && (ca[0].a0 < to || !usedA)) {
                const c = ca.shift();
                to = Math.max(to, c.a1);
                shiftA += (c.b1 - c.b0) - (c.a1 - c.a0);
                usedA++;
                grew = true;
            }
            while (cb[0] && cb[0].a0 <= to && (cb[0].a0 < to || !usedB)) {
                const c = cb.shift();
                to = Math.max(to, c.a1);
                shiftB += (c.b1 - c.b0) - (c.a1 - c.a0);
                usedB++;
                grew = true;
            }
        }
        const mine = a.slice(from + offA, to + offA + shiftA);
        const yours = b.slice(from + offB, to + offB + shiftB);
        offA += shiftA;
        offB += shiftB;
        at = to;
        if (!usedB) clean(mine);
        else if (!usedA || same(mine, yours)) clean(yours);
        else refine(mine, yours);
    }
    clean(o.slice(at));

    // Lo que quedó igual de los dos lados sale del conflicto.
    function refine(mine, yours) {
        let x = 0;
        for (const c of changes(mine, yours)) {
            clean(mine.slice(x, c.a0));
            parts.push({ ours: mine.slice(c.a0, c.a1), theirs: yours.slice(c.b0, c.b1) });
            x = c.a1;
        }
        clean(mine.slice(x));
    }

    // Dos conflictos separados por 3 renglones o menos son uno solo.
    for (let i = 0; i + 2 < parts.length;) {
        const [p, gap, q] = parts.slice(i, i + 3);
        if (p.ours && gap.lines && q.ours && gap.lines.length <= 3) {
            parts.splice(i, 3, { ours: [...p.ours, ...gap.lines, ...q.ours], theirs: [...p.theirs, ...gap.lines, ...q.theirs] });
        } else i++;
    }
    const block = (lines) => lines.map((l) => (l.endsWith('\n') ? l : `${l}\n`)).join('');
    const text = parts.map((p) => (p.lines ? p.lines.join('')
        : `<<<<<<< ${labels.ours}\n${block(p.ours)}=======\n${block(p.theirs)}>>>>>>> ${labels.theirs}\n`)).join('');
    return { text, conflict: parts.some((p) => p.ours) };
}
