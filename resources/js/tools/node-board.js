// La Central (D142): un proyecto de Node y Express que corre en este navegador (runners/node.js). Se prende el servidor,
// se le mandan pedidos (los del archivo .http o uno armado a mano, como en Postman) y se ve qué contesta, la consola, las
// tablas y las consultas. `code`, `stdin`, `running` y `status` se llaman como en codeRunner: los usan Guardar y el aviso
// de Gheco mientras baja.
import { joinProject, nameProblem, splitProject } from './node-project.js';

const LANGUAGE = { js: 'javascript', json: 'javascript', sql: 'sql' };
const extension = (name) => name.split('.').pop();
let warmed = false;

export function nodeBoard(config) {
    let editors = [];
    let runner = null;
    let makeEditor = null;
    let round = 0;

    return {
        code: config.code ?? '',
        original: config.code ?? '',
        stdin: '',
        files: [],
        fileTab: 0,
        running: false,
        live: false,
        status: 'Apagado',
        error: false,
        output: null,
        notes: [],
        tab: 'output',
        ports: [],
        board: null,
        // El pedido a mano.
        method: 'GET',
        url: '/',
        body: '',
        token: '',
        sending: false,
        answers: [],
        showHeaders: null,
        adding: false,
        newName: '',
        addError: '',

        async init() {
            if (config.keep) {
                try {
                    this.code = localStorage.getItem(config.keep) ?? this.code;
                } catch (e) {
                    // Sin almacenamiento, arranca del ejemplo.
                }
            }
            ({ createEditor: makeEditor } = await import('../editor/code-editor.js'));
            this.open(this.code);
        },

        destroy() {
            editors.forEach((editor) => editor.destroy());
            runner?.stopCaja(this.$refs.box);
        },

        open(text) {
            editors.forEach((editor) => editor.destroy());
            editors = [];
            this.$refs.editors.replaceChildren();
            const files = splitProject(text);
            this.files = files.map((f) => f.name);
            files.forEach((file) => this.mount(file));
            this.selectFile(0);
        },

        mount({ name, text }) {
            const holder = document.createElement('div');
            this.$refs.editors.append(holder);
            const editor = makeEditor(holder, {
                doc: text,
                language: LANGUAGE[extension(name)] ?? 'texto',
                autocomplete: extension(name) === 'js',
                onChange: () => this.changed(),
                onRun: () => this.start(),
            });
            editors.push(Object.assign(editor, { holder }));
        },

        selectFile(index) {
            this.fileTab = index;
            editors.forEach((editor, i) => (editor.holder.hidden = i !== index));
            editors[index]?.view.requestMeasure();
        },

        project() {
            return this.files.map((name, i) => ({ name, text: editors[i].view.state.doc.toString() }));
        },

        changed() {
            this.code = joinProject(this.project());
            if (!config.keep) return;
            try {
                if (this.code === this.original) localStorage.removeItem(config.keep);
                else localStorage.setItem(config.keep, this.code);
            } catch (e) {
                // No se recuerda, pero se puede seguir escribiendo.
            }
        },

        addFile() {
            const name = this.newName.trim();
            this.addError = nameProblem(name, this.project()) ?? '';
            if (this.addError) return;
            this.files.push(name);
            this.mount({ name, text: '' });
            this.selectFile(this.files.length - 1);
            this.newName = '';
            this.adding = false;
            this.changed();
        },

        removeFile() {
            const at = this.fileTab;
            if (at === 0 || !window.confirm(`¿Borrar ${this.files[at]}?`)) return;
            editors[at].holder.remove();
            editors[at].destroy();
            editors.splice(at, 1);
            this.files.splice(at, 1);
            this.selectFile(at - 1);
            this.changed();
        },

        restore() {
            if (!window.confirm('¿Volver al ejemplo? Se pierde lo que cambiaste.')) return;
            this.stop();
            this.open(this.original);
            this.changed();
            this.output = null;
            this.answers = [];
        },

        // ---------------- El servidor

        async start() {
            if (this.running) return;
            const mine = ++round;
            this.running = true;
            this.live = false;
            this.error = false;
            this.notes = [];
            this.ports = [];
            this.output = '';
            this.tab = 'output';
            this.status = warmed ? 'Encendiendo…' : 'Cargando Node (la primera vez)…';
            editors.forEach((editor) => editor.markLine(null));
            runner ??= await import('../runners/node.js');
            const project = this.project();
            const files = Object.fromEntries(project.slice(1).map(({ name, text }) => [name, text]));
            const result = await runner.runNode(project[0].text, {
                files,
                mainFile: project[0].name,
                container: this.$refs.box,
                onStatus: (status) => (this.status = warmed ? status : `Cargando: ${status}`),
                onLive: (text, board, stopped) => {
                    if (mine !== round) return;
                    if (board) this.showBoard(board);
                    if (text) this.print(text);
                    if (stopped) {
                        this.live = false;
                        this.error = true;
                        this.status = 'El servidor se cayó';
                        this.ports = [];
                        this.print(stopped);
                    }
                },
                onLiveError: (text) => mine === round && (this.error = true, this.print(text)),
                onAnswer: (data) => this.received(data),
            });
            if (mine !== round) return;
            warmed = true;
            this.running = false;
            this.output = [result.output, result.error].filter(Boolean).join('\n');
            this.error = Boolean(result.error);
            this.notes = result.notes ?? [];
            if (result.board) this.showBoard(result.board);
            this.ports = result.servers ?? [];
            this.live = !result.error && this.ports.length > 0;
            this.status = result.error ? 'Error' : this.live ? `Escuchando en el puerto ${this.ports.join(', ')}` : `Terminó en ${result.ms} ms`;
            if (!this.output) this.output = this.live ? '' : '(sin salida)';
            this.markError(result);
        },

        markError(result) {
            const place = result.errorFile ?? (result.line ? this.files[0] : null);
            const line = result.errorFile ? result.errorLine : result.line;
            const at = this.files.indexOf(place);
            if (at < 0 || !line) return;
            this.selectFile(at);
            editors[at].markLine(line);
        },

        stop() {
            round++;
            runner?.stopCaja(this.$refs.box);
            this.running = false;
            this.live = false;
            this.ports = [];
            this.sending = false;
            this.status = 'Apagado';
        },

        print(text) {
            this.output = ((this.output ? `${this.output}\n` : '') + text.replace(/\n+$/, '')).slice(-50000);
        },

        showBoard(board) {
            this.board = board;
            if (board.node) this.ports = board.node.servers;
        },

        // ---------------- Los pedidos

        /** Los pedidos de los archivos .http del proyecto, para la lista (se leen del editor, así siempre están al día). */
        get requests() {
            this.code; // cambia con cada tecla: es lo que vigila Alpine
            const all = [];
            this.files.forEach((name, i) => {
                if (extension(name) !== 'http' || !editors[i]) return;
                const text = editors[i].view.state.doc.toString();
                const blocks = text.replace(/\r/g, '').split(/^(?=###)/m);
                let before = '';
                for (const block of blocks) {
                    // Una variable vale de ahí para abajo: se manda con las de arriba.
                    const variables = block.split('\n').filter((line) => /^\s*@[\w-]+\s*=/.test(line)).join('\n');
                    const m = block.match(/^\s*(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+(\S+)/m);
                    if (m) {
                        const title = block.match(/^###[ \t]*(.+)$/m)?.[1]?.trim();
                        all.push({ method: m[1], url: m[2].replace(/^\{\{\w+\}\}|^https?:\/\/localhost:\d+/, '') || '/', title: title ?? '', text: `${before}${block.replace(/^###.*$/m, '')}` });
                    }
                    if (variables) before += `${variables}\n`;
                }
            });
            return all;
        },

        async send(text) {
            if (this.sending) return;
            if (!this.live) await this.start();
            if (!this.live) return;
            this.sending = true;
            runner.sendToCaja(this.$refs.box, 'request', { id: round, text });
            // Si el servidor se cae con el pedido a medias, la respuesta no llega nunca.
            clearTimeout(this.waiting);
            this.waiting = setTimeout(() => (this.sending = false), 9000);
        },

        sendTyped() {
            const path = this.url.trim() || '/';
            const lines = [`${this.method} ${/^https?:/.test(path) ? path : path.startsWith('/') ? path : `/${path}`}`];
            const hasBody = !['GET', 'HEAD'].includes(this.method) && this.body.trim() !== '';
            if (hasBody) lines.push('Content-Type: application/json');
            if (this.token.trim()) lines.push(`Authorization: Bearer ${this.token.trim().replace(/^Bearer\s+/i, '')}`);
            this.send(`${lines.join('\n')}\n${hasBody ? `\n${this.body}` : ''}`);
        },

        received(data) {
            clearTimeout(this.waiting);
            this.sending = false;
            if (data.board) this.showBoard(data.board);
            for (const answer of data.answers.filter((a) => !a.skip)) {
                this.answers.unshift({ id: `${Date.now()}-${this.answers.length}`, ...answer });
                // El pase que da el login queda listo para los pedidos a mano.
                const token = answer.json && answer.body.match(/"token": "([\w-]+\.[\w-]+\.[\w-]+)"/)?.[1];
                if (token) this.token = token;
            }
            this.answers = this.answers.slice(0, 20);
        },

        kind(status) {
            return status === undefined ? 'bad' : status < 300 ? 'ok' : status < 400 ? 'info' : status < 500 ? 'warn' : 'bad';
        },
    };
}
