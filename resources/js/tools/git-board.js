// La terminal de la Encuadernadora (D143): el Git de mentira (runners/git) con lo que pasa dibujado al lado. Todo en el
// navegador. Lo que se hizo se recuerda como la lista de comandos: al volver, se corren de nuevo y queda todo igual.
const ROW = 34;
const LANE = 18;
const COLORS = ['#22d3ee', '#f472b6', '#a3e635', '#fbbf24', '#a78bfa', '#fb923c'];

export function gitBoard(config) {
    // Fuera de Alpine: no hace falta que los vigile (y no se pueden vigilar las clases con Map sin romperlas).
    let engine = null;
    let view = null;
    let world = null;

    return {
        ready: false,
        who: 'vos',
        people: [{ key: 'vos', name: 'Vos' }],
        entries: [],
        events: [],
        line: '',
        past: [],
        cursor: -1,
        editor: null,
        now: { prompt: '~', where: '~', files: [], folder: [], table: [], repo: false, branch: null, doing: null, stash: 0 },
        tree: { commits: [], links: [], lanes: 1, more: 0 },
        hubs: [],
        tab: 'places',
        count: 0,

        async init() {
            [engine, view] = await Promise.all([import('../runners/git/index.js'), import('../runners/git/view.js')]);
            this.start();
            this.ready = true;
        },

        get storageKey() {
            return config.keep ? `git-board:${config.keep}` : null;
        },

        /** Arma el mundo del ejemplo y repite lo que ya se había hecho. */
        start(fresh = false) {
            world = new engine.World();
            world.computer('vos', { user: 'Alfa', email: 'alfa@codigo.test' });
            for (const p of config.people ?? []) world.computer(p.key, { user: p.name, email: `${p.key}@codigo.test` });
            this.people = [{ key: 'vos', name: 'Vos' }, ...(config.people ?? [])];
            this.who = 'vos';
            this.entries = [];
            this.events = [];
            this.editor = null;
            world.script(config.script);
            let saved = [];
            if (this.storageKey) {
                try {
                    if (fresh) localStorage.removeItem(this.storageKey);
                    else saved = JSON.parse(localStorage.getItem(this.storageKey) ?? '[]');
                } catch { saved = []; }
            }
            for (const [who, command, text] of Array.isArray(saved) ? saved : []) {
                if (!world.computers.has(who)) continue;
                this.who = who;
                this.execute(command, text === undefined ? undefined : text);
            }
            this.who = 'vos';
            this.refresh();
            this.bottom();
        },

        refresh() {
            const pc = world.computer(this.who);
            this.now = view.places(pc);
            this.tree = view.commitTree(pc.repo);
            this.hubs = [...world.remotes].map(([url, repo]) => ({ url, tree: view.commitTree(repo) }));
        },

        remember(event) {
            this.events.push(event);
            if (!this.storageKey) return;
            try { localStorage.setItem(this.storageKey, JSON.stringify(this.events.slice(0, 400))); } catch { /* sin lugar: no se recuerda */ }
        },

        /** Corre un renglón. `answer`: lo que se escribió en el editor (null: se cerró sin guardar), al repetir lo hecho. */
        execute(command, answer) {
            const pc = world.computer(this.who);
            const entry = { id: ++this.count, who: this.who, prompt: pc.prompt, command, lines: [] };
            const result = pc.run(command);
            if (result.out.includes('\f')) {
                this.entries = [];
                this.remember([this.who, command]);
                return;
            }
            this.show(entry, result.out);
            this.entries.push(entry);
            if (!result.editor) { this.remember([this.who, command]); return; }
            this.editor = { ...result.editor, command, who: this.who, entry: entry.id };
            if (answer !== undefined) this.closeEditor(answer);
        },

        show(entry, out) {
            if (out) entry.lines = [...entry.lines, ...view.paint(out, entry.command)];
        },

        /** Guarda (o no, con null) lo que se escribió en el editor y sigue con el comando. */
        closeEditor(text) {
            const { command, who, entry, kind, resume } = this.editor;
            this.editor = null;
            // Cerrar el mensaje de un commit sin guardar es dejarlo vacío: Git cancela el commit.
            if (text !== null || kind !== 'file') {
                const result = resume(text ?? '');
                const shown = this.entries.find((e) => e.id === entry);
                if (shown) this.show(shown, result.out);
            }
            this.remember([who, command, text]);
            this.refresh();
            this.bottom();
            this.$nextTick(() => this.$refs.line?.focus());
        },

        send() {
            const command = this.line.trim();
            if (this.editor || !this.ready) return;
            this.line = '';
            this.cursor = -1;
            if (!command) return;
            this.past.unshift(command);
            this.run(command);
        },

        run(command) {
            this.execute(command);
            this.refresh();
            this.bottom();
            if (this.editor) this.$nextTick(() => this.$refs.editor?.focus());
        },

        /** El guion de otra persona (Ada guarda algo y lo sube), a la vista. */
        act(script) {
            const mine = this.who;
            for (const raw of script.split('\n')) {
                const found = raw.trim().match(/^(\w*)\$ (.*)$/);
                if (!found) continue;
                this.who = found[1] || 'vos';
                this.execute(found[2]);
            }
            this.who = mine;
            this.refresh();
            this.bottom();
        },

        sit(who) {
            this.who = who;
            this.refresh();
            this.$nextTick(() => this.$refs.line?.focus());
        },

        edit(path) {
            this.run(`nano '${path}'`);
        },

        browse(step) {
            const next = this.cursor + step;
            if (next < -1 || next >= this.past.length) return;
            this.cursor = next;
            this.line = next < 0 ? '' : this.past[next];
        },

        complete() {
            if (!this.ready) return;
            const { line, found } = world.computer(this.who).complete(this.line);
            if (line === this.line && found.length > 1) {
                this.entries.push({ id: ++this.count, who: this.who, prompt: this.now.prompt, command: this.line, lines: [{ text: found.join('  '), tone: '' }] });
                this.bottom();
            }
            this.line = line;
        },

        bottom() {
            this.$nextTick(() => { if (this.$refs.screen) this.$refs.screen.scrollTop = this.$refs.screen.scrollHeight; });
        },

        person(key) {
            return this.people.find((p) => p.key === key)?.name ?? key;
        },

        // ── El dibujo ──
        x: (lane) => 12 + lane * LANE,
        y: (row) => ROW / 2 + row * ROW,
        color: (lane) => COLORS[lane % COLORS.length],
        size: (tree) => ({ width: 24 + (tree.lanes - 1) * LANE, height: Math.max(1, tree.commits.length) * ROW }),
        link(l) {
            const [x1, y1, x2, y2] = [this.x(l.from.lane), this.y(l.from.row), this.x(l.to.lane), this.y(l.to.row)];
            if (x1 === x2) return `M${x1} ${y1}V${y2}`;
            // Al abrirse una rama, dobla cerca del padre; al juntarse, cerca del commit que las junta.
            return l.to.lane > l.from.lane
                ? `M${x1} ${y1}C${x1} ${y1 + ROW * 0.6} ${x2} ${y1 + ROW * 0.4} ${x2} ${y1 + ROW}V${y2}`
                : `M${x1} ${y1}V${y2 - ROW}C${x1} ${y2 - ROW * 0.4} ${x2} ${y2 - ROW * 0.6} ${x2} ${y2}`;
        },
        linkColor(l) {
            return this.color(Math.max(l.from.lane, l.to.lane));
        },
    };
}
