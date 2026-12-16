// La terminal de la Encuadernadora (D143): el Git de mentira (runners/git) con lo que pasa dibujado al lado. Todo en el
// navegador. Lo que se hizo se recuerda como la lista de comandos: al volver, se corren de nuevo y queda todo igual.
const ROW = 34;
const LANE = 18;
const COLORS = ['#22d3ee', '#f472b6', '#a3e635', '#fbbf24', '#a78bfa', '#fb923c'];

// Con `config.mission` (el «Estado esperado») es una micro-misión: los objetivos se tildan solos a medida que se cumplen
// (runners/git/state.js) y `code`, `output`, `matches` y `running` se llaman como en codeRunner, para la ayuda y el aviso.
export function gitBoard(config) {
    // Fuera de Alpine: no hace falta que los vigile (y no se pueden vigilar las clases con Map sin romperlas).
    let engine = null;
    let view = null;
    let world = null;
    let rules = null;
    let begin = null;
    let ran = [];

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
        buttons: [],
        tab: 'places',
        count: 0,
        goals: [],
        code: '',
        output: null,
        programOutput: null,
        matches: null,
        running: false,
        error: null,
        mismatch: null,

        async init() {
            [engine, view] = await Promise.all([import('../runners/git/index.js'), import('../runners/git/view.js')]);
            if (config.mission) rules = await import('../runners/git/state.js');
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
            ran = [];
            this.matches = null;
            this.mismatch = null;
            world.script(config.script);
            this.buttons = world.buttons.map((x) => ({ ...x, used: false }));
            begin = world.computer('vos').cwd;
            let saved = [];
            if (this.storageKey) {
                try {
                    if (fresh) localStorage.removeItem(this.storageKey);
                    else saved = JSON.parse(localStorage.getItem(this.storageKey) ?? '[]');
                } catch { saved = []; }
            }
            for (const [who, command, text] of Array.isArray(saved) ? saved : []) {
                if (who === 'github') { this.onGitHub(command); continue; }
                if (who === 'botón') { this.press(command); continue; }
                if (!world.computers.has(who)) continue;
                this.who = who;
                this.execute(command, text === undefined ? undefined : text);
            }
            this.who = 'vos';
            // El ejemplo de un nodo: los comandos se ven correr, y se puede seguir desde ahí.
            if (config.play) this.act(config.play);
            this.refresh();
            this.bottom();
        },

        refresh() {
            const pc = world.computer(this.who);
            this.now = view.places(pc);
            this.tree = view.commitTree(pc.repo);
            this.hubs = view.hubs(world);
            this.judge();
        },

        /** Mira cómo van los objetivos; cuando están todos, la micro-misión se supera sola. */
        judge() {
            if (!rules) return;
            const { goals, passed, report } = rules.evaluate(config.mission, world.computer('vos'), { ran, start: begin });
            this.goals = goals;
            this.output = report;
            this.code = this.events.filter(([who]) => ['vos', 'github', 'botón'].includes(who)).map(([who, command]) => (who === 'vos' ? command : `${who}: ${command}`)).join('\n');
            if (passed && !this.editor) { this.matches = true; this.mismatch = null; } else if (this.matches === false) this.matches = null;
        },

        /** «Comprobar»: si falta algo, dice qué (y cuenta como intento, para que aparezca la ayuda). */
        check() {
            if (!this.ready || this.running || this.matches === true) return;
            this.running = true;
            this.matches = null;
            setTimeout(() => {
                this.judge();
                if (this.matches !== true) {
                    this.matches = false;
                    this.mismatch = `Falta: ${this.goals.filter((g) => !g.ok).map((g) => g.label).join(' · ')}.`;
                }
                this.running = false;
            }, 150);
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
            if (this.who === 'vos' && !result.editor) ran.push({ command, ok: result.code === 0 });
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
                if (who === 'vos') ran.push({ command, ok: result.code === 0 });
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

        /** Un botón de GitHub: un fork, un pull request, aceptarlo. Queda a la vista en la terminal, y se recuerda. */
        onGitHub(command, remember = true) {
            const entry = { id: ++this.count, who: 'github', prompt: 'GitHub', command, lines: [] };
            this.show(entry, world.github.run(command).out);
            this.entries.push(entry);
            if (remember) this.remember(['github', command]);
        },

        hub(command) {
            if (!this.ready || this.editor) return;
            this.onGitHub(command);
            this.refresh();
            this.bottom();
        },

        /** Lo que hace otra persona en la micro-misión («Ada revisa tu pull request»): una sola vez. */
        press(label) {
            const button = this.buttons.find((x) => x.label === label && !x.used);
            if (!button) return;
            button.used = true;
            this.remember(['botón', label]);
            const keep = this.remember;
            this.remember = () => {};
            for (const raw of button.script.split('\n')) {
                if (raw.startsWith('github:')) { this.onGitHub(raw.slice(7).trim(), false); continue; }
                const found = raw.match(/^(\w+)\$ (.*)$/);
                if (!found) continue;
                world.person(found[1]);
                this.who = found[1];
                this.execute(found[2]);
            }
            this.remember = keep;
            this.who = 'vos';
            this.refresh();
            this.bottom();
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
            return this.people.find((p) => p.key === key)?.name ?? (key === 'vos' ? 'Vos' : key.charAt(0).toUpperCase() + key.slice(1));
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
