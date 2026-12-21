import './live-alerts.js';
import './tool-window.js';
import './step-help.js';
import { compareLines, describeDifference } from './runners/compare.js';
import { USES_NATIVE } from './runners/react-config.js';
import { englishStep, speak } from './runners/english.js';
import { worldsCarousel } from './worlds-carousel.js';
import { asciiTool } from './tools/ascii.js';
import { httpTool } from './tools/http.js';
import { calculatorTool } from './tools/calculator.js';
import { gitBoard } from './tools/git-board.js';
import { nodeBoard } from './tools/node-board.js';

// Los lenguajes que bajan algo la primera vez (compilador, intérprete) y ya corrieron en esta página. Hasta entonces, al
// tocar Ejecutar el estado arranca en «Cargando…» al instante, así Gheco avisa desde el primer momento (en una compu lenta,
// bajar el módulo del ejecutor ya tarda) y no queda la pantalla quieta.
const DOWNLOADS = ['c', 'cpp', 'csharp', 'php', 'sql', 'python', 'typescript', 'react', 'node'];
const warmedRunners = new Set();

// Componente Alpine del árbol de habilidades. force-graph se descarga solo
// en las páginas que muestran el árbol (import dinámico).
document.addEventListener('alpine:init', () => {
    // Categorías de nombres que se pueden ocultar desde el panel de referencias (se recuerdan por navegador).
    const LABEL_GROUPS = ['trunk', 'boss', 'window', 'path', 'extra'];
    const readHidden = () => {
        try {
            return JSON.parse(localStorage.getItem('tree-hidden-labels') ?? '[]').filter((g) => LABEL_GROUPS.includes(g));
        } catch (e) {
            return [];
        }
    };

    // Crónicas en Inglés (D106): una micro-misión de inglés, y la voz para leer el episodio entero.
    window.Alpine.data('englishStep', englishStep);
    window.speakEnglish = speak;

    // Mundos: el carrusel 3D de «Seguí donde dejaste».
    window.Alpine.data('worldsCarousel', worldsCarousel);

    // Herramientas (D120): la calculadora y la tabla de caracteres.
    window.Alpine.data('calculatorTool', calculatorTool);
    window.Alpine.data('asciiTool', asciiTool);
    window.Alpine.data('httpTool', httpTool);

    // La Central (D142): un proyecto de Node y Express.
    window.Alpine.data('nodeBoard', nodeBoard);
    // D143: la terminal de Git (el motor se baja recién al abrirla).
    window.Alpine.data('gitBoard', gitBoard);

    window.Alpine.data('skillTree', (data, options = {}) => ({
        tree: null,
        hiddenLabels: readHidden(),

        async init() {
            const { mountSkillTree } = await import('./tree/skill-tree.js');

            this.tree = mountSkillTree(this.$refs.canvas, data, {
                editable: Boolean(options.editable),
                hiddenLabels: this.hiddenLabels,
                // Nodo abierto: se entra. Cerrado: el componente muestra precio y motivos.
                onNodeClick: (node) => {
                    if (node.url) window.Livewire.navigate(node.url);
                    else if (!options.readOnly) this.$wire.selectNode?.(node.key);
                },
                onPracticeClick: (practice) => practice.url && window.Livewire.navigate(practice.url),
                onNodeMoved: (id, x, y) => this.$wire.moveNode(id, x, y),
            });
        },

        fit() {
            this.tree?.fit();
        },

        labelVisible(group) {
            return !this.hiddenLabels.includes(group);
        },

        toggleLabel(group) {
            this.hiddenLabels = this.labelVisible(group) ? [...this.hiddenLabels, group] : this.hiddenLabels.filter((g) => g !== group);
            this.tree?.setHiddenLabels(this.hiddenLabels);
            try {
                localStorage.setItem('tree-hidden-labels', JSON.stringify(this.hiddenLabels));
            } catch (e) {
                // Sin almacenamiento: vale solo para esta visita.
            }
        },

        destroy() {
            this.tree?.destroy();
        },
    }));
});

// Universo de cursos (D70, Admin → Universo): el mapa 3D se descarga solo en esa página.
document.addEventListener('alpine:init', () => {
    window.Alpine.data('universeMap', (data, options = {}) => ({
        map: null,
        // D81: el alumno mira y vota «Quiero aprender esto» (un voto por tema o curso que viene).
        votes: { ...(data.votes ?? {}) },
        myVotes: [...(data.myVotes ?? [])],
        voting: false,
        selected: null,
        query: '',
        notFound: false,
        dimensions: 3,
        courses: data.courses.filter((c) => c.nodes > 0 || c.upcoming).map((c) => c.id),
        // De entrada, solo las familias compartidas (las de cada lenguaje llenan el centro de temas comunes).
        families: data.families.filter((f) => f.scope === 'compartido').map((f) => f.key),
        missing: true,
        uses: true,
        colors: {},
        statusLabels: {},

        async init() {
            const { mountUniverse, familyColors, STATUS_LABELS } = await import('./universe/universe-map.js');
            this.colors = familyColors(data.families);
            this.statusLabels = STATUS_LABELS;
            this.map = mountUniverse(this.$refs.canvas, data, { onSelect: (detail) => (this.selected = detail), student: Boolean(options.student) });
            this.apply();
            setTimeout(() => this.map?.fit(), 2500);
            this.$watch('courses', () => this.apply());
            this.$watch('families', () => this.apply());
            this.$watch('missing', () => this.apply());
            this.$watch('uses', () => this.apply());
        },

        apply() {
            this.map?.setFilters({ courses: this.courses, families: this.families, missing: this.missing, uses: this.uses });
        },

        toggleScope(scope, on) {
            const keys = data.families.filter((f) => f.scope === scope).map((f) => f.key);
            this.families = on ? [...new Set([...this.families, ...keys])] : this.families.filter((k) => !keys.includes(k));
        },

        search() {
            this.notFound = this.query.trim() !== '' && !this.map?.search(this.query);
        },

        async vote(target) {
            if (this.voting) return;
            this.voting = true;
            try {
                const { voted, count } = await this.$wire.toggleVote(target);
                this.votes = { ...this.votes, [target]: count };
                this.myVotes = voted ? [...this.myVotes, target] : this.myVotes.filter((t) => t !== target);
                this.map?.setVotes(this.votes);
            } finally {
                this.voting = false;
            }
        },

        go(id) {
            this.map?.select(id);
        },

        toggleDimensions() {
            this.dimensions = this.dimensions === 3 ? 2 : 3;
            this.map?.dimensions(this.dimensions);
        },

        fit() {
            this.map?.fit();
        },

        destroy() {
            this.map?.destroy();
        },
    }));
});

// Corrección asistida (D73): las pruebas de una entrega, al abrirla, y «Probar pendientes» en la bandeja.
// config: { language, code, cases, pyodideUrl, javaRunnerUrl, timeout }
document.addEventListener('alpine:init', () => {
    window.Alpine.data('submissionCases', (config) => ({
        running: false,
        status: '',
        results: [],
        passed: 0,
        total: config.cases.length,
        unavailable: null,
        // Java corre en la compu del docente: sin la caja del ejecutor (versión 4), se prueba solo con el botón.
        waiting: false,

        async init() {
            if (config.language === 'java') {
                const { javaSandboxed } = await import('./runners/java.js');
                if (!(await javaSandboxed(config.javaRunnerUrl))) {
                    this.waiting = true;
                    return;
                }
            }
            this.run();
        },

        async run() {
            if (this.running) return;
            this.running = true;
            this.waiting = false;
            this.unavailable = null;
            const { runCases, diffLines } = await import('./runners/cases.js');
            const outcome = await runCases({ ...config, onStatus: (status) => (this.status = status) });
            this.results = outcome.results.map((r) => ({ ...r, lines: r.passed ? [] : diffLines(r.expected, r.output) }));
            this.passed = outcome.passed;
            this.unavailable = outcome.unavailable;
            this.status = '';
            this.running = false;
            // Si el ejecutor no estaba, no se guarda nada: no es que el alumno falló.
            if (!outcome.unavailable) this.$wire.saveCheck(outcome.passed, outcome.total);
        },
    }));

    // config: { ids, pyodideUrl, javaRunnerUrl, timeout }
    window.Alpine.data('inboxChecks', (config) => ({
        running: false,
        progress: '',
        problem: null,

        async run() {
            if (this.running) return;
            this.running = true;
            this.problem = null;
            const { runCases } = await import('./runners/cases.js');
            for (const [i, id] of config.ids.entries()) {
                this.progress = `Probando ${i + 1} de ${config.ids.length}…`;
                const data = await this.$wire.casesFor(id);
                if (!data.cases.length) continue;
                const outcome = await runCases({ ...config, language: data.language, code: data.code, cases: data.cases });
                if (outcome.unavailable) {
                    this.problem = outcome.unavailable;
                    continue;
                }
                await this.$wire.saveCheck(id, outcome.passed, outcome.total);
            }
            this.progress = '';
            this.running = false;
            this.$wire.$refresh();
        },
    }));
});

// Editor + ejecutor: el ejemplo de un nodo, las hojas y la bandeja del docente.
// config: { code, stdin, expected, language, readOnly, runnable, tab, pyodideUrl, javaRunnerUrl, javaHelpUrl, timeout }
document.addEventListener('alpine:init', () => {
    // Las sesiones del tablero del Gólem (D110) viven fuera de Alpine: una máquina de 1 MB no puede ser reactiva.
    const asmSessions = new Map();
    let asmCounter = 0;

    window.Alpine.data('codeRunner', (config) => ({
        code: config.code ?? '',
        original: config.code ?? '',
        stdin: config.stdin ?? '',
        tab: config.tab ?? 'output',
        output: null,
        status: '',
        error: false,
        running: false,
        copied: false,
        matches: null,
        mismatch: null,
        // Si no coincide, la salida renglón por renglón con ✓ y ✗ (compareLines), para ver dónde corregir.
        lines: null,
        // D123, «Comparemos»: lo que escribió el programa la última vez, sin los avisos del compilador ni STDERR.
        programOutput: null,
        editor: null,
        // HTML y CSS (D76): la página dibujada en la caja aislada, el tamaño de pantalla y la pantalla completa.
        preview: '',
        device: 'mobile',
        fullscreen: false,
        renderTimer: null,
        // «Así tiene que quedar» (D77): las capturas de la página resuelta, para comparar en el mismo tamaño.
        references: config.references ?? {},
        showReference: false,
        // Ensamblador 8086 (D110): lo que dibuja el tablero, el error del ensamblador y el modo del paso a paso.
        asmId: ++asmCounter,
        asm: null,
        asmError: null,
        asmMode: 'idle',
        asmWaiting: null,
        asmKey: '',
        asmEnd: null,
        // Las ventanas del programa (D139, fase 6): { id, title, width, height }; la hoja se dibuja en su <canvas>.
        asmWindows: [],
        asmPanel: 'registers',
        // Los controles flotantes: aparecen cuando la barra de botones del tablero quedó más abajo de lo que se ve
        // (con 100 líneas de código, para tracear sin bajar y volver a subir).
        // Lo mismo para la consola de los otros lenguajes: Ejecutar y la salida a mano sin bajar.
        consoleDock: false,
        consoleDockOpen: false,
        // Juegos con SDL3 (D126): el juego que corre, su ventana y los joysticks que ve.
        gameStarted: false,
        // La prueba del robot de Arcadia (micro-misión de juego): { events, checks }.
        gameTest: config.gameTest ?? null,
        gamePlaying: false,
        gameTitle: '',
        gamePads: 0,
        // La segunda ventana del mismo juego (la red de mentira de SDL3_net).
        gameSecond: false,
        gameSecondStatus: '',
        // «Bajar para la compu» (D126, fase 6): armando el .zip.
        gameZipping: false,
        // «Para la compu» del ensamblador (D139, fase 9): armando el .zip con fasm2.
        asmZipping: false,
        asmDock: false,
        // El tablero flotante a mano (botón «Flotante»): se ve mientras este tablero esté en pantalla, aunque los botones se vean.
        asmDockPinned: false,
        asmNear: false,
        asmDockOpen: false,
        asmDockPanel: 'registers',
        // Ensamblador 32/64 (D139, fase 6): los otros archivos del proyecto (una biblioteca, un .c), para leerlos.
        asmFiles: config.language === 'x86' && /^\s*\{/.test(config.checks ?? '') ? (JSON.parse(config.checks).files ?? {}) : {},
        // D110: la palanca y el interruptor que se tocaron (para verlos de cerca) y la vista técnica de la orden.
        asmReg: null,
        asmFlag: null,
        asmTech: false,
        asmContinuous: false,
        // JavaScript (D115): el tablero de la caja (reloj, cookies, almacenamiento, pedidos al Puerto), sus notas y la página en vivo.
        jsBoard: null,
        jsNotes: [],
        jsHasPage: Boolean(config.jsHasPage),
        // React Native (R07, D133): la página es un celular de mentira, más alto.
        jsPhone: config.language === 'react' && USES_NATIVE.test(String(config.code ?? '') + Object.values(config.jsMission?.files ?? {}).join('\n')),
        jsLive: false,
        // Node (D142): además, los pedidos de la consigna, para leer qué le van a pedir al servidor.
        jsNode: config.language === 'node',
        // En Node los otros archivos del proyecto (index.js, los .json, los .sql…) van a solapas arriba del editor, como en
        // HTML (D142); acá solo quedan los pedidos (pedidos.http), que se muestran como panel aparte. En JavaScript, TypeScript
        // y React siguen abajo, como paneles que se despliegan.
        jsFiles: config.language === 'node'
            ? (config.jsMission?.requests ? { 'pedidos.http': config.jsMission.requests } : {})
            : { ...(config.jsMission?.files ?? {}) },
        // React (D132, fase 4): «Para la compu», el proyecto de Vite en un .zip.
        jsReact: config.language === 'react',
        reactZipping: false,
        // React Native (D133, fase 4): «Al celular», el proyecto de Expo en un .zip, para abrirlo con Expo Go.
        expoZipping: false,
        // TypeScript: las «compilerOptions» propias de la micro-misión (`#### tsconfig`), para mostrarlas en el tablero.
        jsTsconfig: config.jsMission?.tsconfig ? JSON.stringify({ compilerOptions: config.jsMission.tsconfig }, null, 2) : null,

        /** Cómo se usa cada archivo de la consigna (en TypeScript, `vec2.ts` se importa como './vec2.js'). */
        jsFileHint(file) {
            if (config.language === 'node') return { http: 'los pedidos que le llegan a tu servidor', sql: 'arma la base', env: 'la configuración', json: 'datos' }[file.split('.').pop()] ?? (file === 'index.js' ? 'el que se enciende' : 'otro archivo del proyecto');
            if (file.endsWith('.d.ts')) return `declara los tipos de './${file.replace(/\.d\.ts$/, '.js')}'`;
            if (config.language === 'typescript' && file.endsWith('.js')) return 'JavaScript sin tipos: sus tipos están en su .d.ts';
            return `otro archivo, se importa con './${file.replace(/\.ts$/, '.js')}'`;
        },
        // HTML y CSS (solapas): los nombres de los archivos, la solapa abierta, sus editores y su texto original.
        files: [],
        fileTab: 0,
        fileEditors: [],
        fileOriginals: [],
        fileReadOnly: [],
        // Ejemplos de varios archivos (D116, App\Support\CodeFiles): lo que explica cada uno y cuál se ejecuta.
        fileNotes: [],
        fileAfter: [],
        runSource: null,

        async init() {
            // Herramientas (D120): lo que se escribió queda en este navegador; «Restaurar» vuelve al ejemplo.
            if (config.keep) {
                try {
                    this.code = localStorage.getItem(config.keep) ?? this.code;
                } catch (e) {
                    // Sin almacenamiento, arranca del ejemplo.
                }
                this.$watch('code', (code) => {
                    try {
                        if (code === this.original) localStorage.removeItem(config.keep);
                        else localStorage.setItem(config.keep, code);
                    } catch (e) {
                        // No se recuerda, pero se puede seguir escribiendo.
                    }
                });
            }
            const isHtml = config.language === 'html' && config.runnable !== false;
            if (isHtml) this.run();
            if (!this.$refs.editor) return;
            const { createEditor } = await import('./editor/code-editor.js');
            this.$refs.editor.replaceChildren();
            // HTML y CSS: una solapa por archivo (index.html, estilos.css y, si hay, app.js); `code` sigue siendo la página entera.
            if (config.fenced) return this.initFiles(this.fencedSplit(config.fenced), createEditor, false);
            if (config.language === 'html') {
                const { splitHtml } = await import('./editor/html-files.js');
                const split = splitHtml(this.code);
                if (split) return this.initFiles(split, createEditor, isHtml);
            }
            // Node (D142): el archivo que escribe el alumno y los otros del proyecto (de solo lectura), en solapas como en HTML.
            if (config.language === 'node') {
                const split = this.nodeSplit();
                if (split.files.length > 1) return this.initFiles(split, createEditor, false);
            }
            this.editor = createEditor(this.$refs.editor, {
                doc: this.code,
                language: config.language ?? 'python',
                readOnly: Boolean(config.readOnly),
                autocomplete: Boolean(config.autocomplete),
                onChange: (code) => {
                    this.code = code;
                    // Ensamblador: si el programa cambia a mitad del paso a paso, lo que estaba en pausa ya no es este código.
                    if (!this.running && (this.asmMode === 'stepping' || this.asmMode === 'waiting')) this.asmStop();
                    // La página se vuelve a dibujar sola mientras se escribe (con una pausa corta).
                    if (isHtml) {
                        clearTimeout(this.renderTimer);
                        this.renderTimer = setTimeout(() => this.run(), 400);
                    }
                },
                onRun: () => this.run(),
            });
        },

        destroy() {
            this.gameControl?.kill();
            this.gameSecondControl?.kill();
            clearTimeout(this.gameWatch);
            clearTimeout(this.renderTimer);
            if (this.fileEditors.length) this.fileEditors.forEach((editor) => editor.destroy());
            else this.editor?.destroy();
        },

        async run() {
            if (config.language === 'html') return this.renderHtml();
            if (config.language === 'asm' || config.language === 'x86') return this.asmRun();
            if (config.game) return this.gameRun();
            if (this.running || config.runnable === false) return;
            this.running = true;
            this.tab = 'output';
            this.error = false;
            this.matches = null;
            this.mismatch = null;
            this.lines = null;
            this.programOutput = null;
            this.output = '';
            if (DOWNLOADS.includes(config.language) && !warmedRunners.has(config.language)) this.status = 'Cargando…';

            let result;
            if (config.language === 'cpp' || config.language === 'c') {
                // C y C++, compilando en el navegador: también para el alumno (D98 C, D100 C++).
                const { runCpp } = await import('./runners/cpp.js');
                result = await runCpp(this.runSource ?? this.code, {
                    stdin: this.stdin,
                    language: config.language,
                    timeout: config.timeout,
                    onStatus: (status) => (this.status = status),
                });
            } else if (config.language === 'java') {
                // Java: en la compu de quien lo usa, con scripts/JavaRunner.java abierto (D69 docente, D85 alumno).
                const { runJava } = await import('./runners/java.js');
                result = await runJava(this.runSource ?? this.code, { stdin: this.stdin, url: config.javaRunnerUrl, helpUrl: config.javaHelpUrl, timeout: config.timeout, onStatus: (status) => (this.status = status) });
            } else if (config.language === 'sql') {
                // SQL: SQLite en WebAssembly, en el navegador (las micro-misiones de SQL de Java).
                const { runSql } = await import('./runners/sql.js');
                result = await runSql(this.runSource ?? this.code, { timeout: config.timeout, onStatus: (status) => (this.status = status) });
            } else if (['javascript', 'typescript', 'react'].includes(config.language)) {
                // TypeScript (D115, fase 5): primero el compilador revisa los tipos; después, la misma caja.
                result = await this.jsRun();
            } else if (config.language === 'node') {
                // Node y Express (D142): el servidor, en la caja de JavaScript, y los pedidos de la consigna.
                result = await this.nodeRun();
            } else if (config.language === 'csharp') {
                // C#: el compilador y .NET en WebAssembly, en el navegador (D119).
                const { runCsharp } = await import('./runners/csharp.js');
                result = await runCsharp(this.runSource ?? this.code, { stdin: this.stdin, timeout: config.timeout, onStatus: (status) => (this.status = status) });
            } else if (config.language === 'php') {
                // PHP: PHP 8.3 en WebAssembly, en el navegador del docente (D68) y del alumno (D105).
                const { runPhp } = await import('./runners/php.js');
                result = await runPhp(this.runSource ?? this.code, { stdin: this.stdin, timeout: config.timeout, onStatus: (status) => (this.status = status) });
            } else {
                const { runPython, isPythonLoaded } = await import('./runners/python.js');
                this.status = isPythonLoaded() ? 'Ejecutando…' : 'Cargando Python (la primera vez tarda unos segundos)…';
                result = await runPython(this.runSource ?? this.code, {
                    stdin: this.stdin,
                    url: config.pyodideUrl,
                    timeout: config.timeout,
                    onReady: () => (this.status = 'Ejecutando…'),
                });
            }

            warmedRunners.add(config.language);
            const separator = result.output && !result.output.endsWith('\n') ? '\n' : '';
            const compiler = result.diagnostics ? `── Compilador ──\n${result.diagnostics.trimEnd()}\n── Programa ──\n` : '';
            // Lo que el programa escribió en STDERR sin fallar (avisos de PHP, std::cerr) va al final.
            const notices = result.stderr?.trim() ? `${result.output && !result.output.endsWith('\n') ? '\n' : ''}── STDERR ──\n${result.stderr.trim()}` : '';
            this.output = (compiler + result.output + (result.error ? separator + result.error : notices)).replace(/\n+$/, '') || '(sin salida)';
            this.error = Boolean(result.error);
            this.programOutput = result.error ? null : (result.output ?? '');
            this.status = result.error ? (result.timedOut ? 'Tiempo agotado' : 'Error') : `Listo en ${result.ms} ms`;
            if (!result.error && config.expected) {
                // Como el servidor (LocalCodeRunner::normalize); si no coincide, se dice dónde (sobre todo lo invisible).
                this.mismatch = describeDifference(config.expected, result.output);
                this.matches = this.mismatch === null;
                // Node: si un pedido quedó sin respuesta, la salida ya lo explica; los códigos de los caracteres solo confunden.
                if (!this.matches && config.language === 'node' && /^✗/m.test(result.output)) this.mismatch = '';
                // Java con un ejecutor viejo: la única diferencia es la coma decimal de la compu en español.
                if (!this.matches && result.staleLocale
                    && describeDifference(config.expected, result.output.replace(/(\d),(\d)/g, '$1.$2')) === null) {
                    this.mismatch = 'Tu programa está bien: la diferencia es solo la coma de los decimales, que pone tu Ejecutor de Java porque es de una versión vieja. '
                        + (result.helpUrl ? `Bajalo de nuevo desde ${new URL(result.helpUrl, window.location.href).href}, descomprimilo encima del anterior y volvé a abrirlo.` : 'Cerralo y volvé a abrirlo con la versión nueva (java scripts/JavaRunner.java).');
                }
                // Solo cuando lo que se ve es la salida del programa (sin avisos del compilador ni STDERR).
                if (!this.matches && !compiler && !notices) this.lines = compareLines(config.expected, result.output);
            }
            this.running = false;
        },

        // ---------------- Juegos con SDL3 (D126): compila y abre la ventana del juego

        // «Bajar para la compu» (D126, fase 6): el juego, SDL3 y el lanzador, en un .zip armado en este navegador.
        async gameDownload(os, name) {
            if (this.gameZipping) return;
            this.gameZipping = true;
            const tabbed = this.fileEditors.length > 0;
            const files = tabbed
                ? Object.fromEntries(this.fileEditors.map((editor, i) => [this.files?.[i]?.split('/').pop() ?? `archivo${i}.c`, editor.getDoc()])
                    .filter(([file]) => /\.[ch]$/.test(file)))
                : { [name]: this.code };
            try {
                const { downloadGameZip } = await import('./runners/sdl-zip.js');
                const fileName = await downloadGameZip({ files, title: name.replace(/\.c$/, ''), os });
                this.status = `Listo: ${fileName}. Descomprimilo y abrí ${os === 'windows' ? 'Jugar.bat' : 'jugar.sh'} (el LEEME explica todo).`;
            } catch (e) {
                this.status = e.message;
            } finally {
                this.gameZipping = false;
            }
        },

        // «Para la compu» del ensamblador (D139, fase 9): el .asm del editor y sus archivos, con fasm2 y el grimorio,
        // en un .zip armado en este navegador (runners/x86-zip.js). `name` es el archivo principal.
        async asmDownload(os, name) {
            if (this.asmZipping) return;
            this.asmZipping = true;
            const main = name || 'main.asm';
            const files = { [main]: this.code, ...this.asmFiles };
            try {
                const { downloadX86Zip } = await import('./runners/x86-zip.js');
                const fileName = await downloadX86Zip({ files, main, title: main, os });
                this.status = `Listo: ${fileName}. Descomprimilo y abrí ${os === 'windows' ? 'Armar.bat' : 'armar.sh'} (el LEEME explica todo).`;
            } catch (e) {
                this.status = e.message;
            } finally {
                this.asmZipping = false;
            }
        },

        async gameRun() {
            if (this.running) return;
            this.gameControl?.kill();
            // Cada partida tiene su número: si se vuelve a tocar Jugar, la anterior ya no toca el estado.
            const round = (this.gameRound = (this.gameRound ?? 0) + 1);
            this.running = true;
            this.error = false;
            this.lines = null;
            this.output = '';
            this.gameTitle = '';
            const { runGame } = await import('./runners/sdl.js');
            const started = await runGame(this.runSource ?? this.code, {
                container: this.$refs.gameScreen,
                onStatus: (status) => (this.status = status),
                onOutput: (text) => (this.output = (this.output + text).slice(-20000)),
                onWindow: ({ title }) => (this.gameTitle = title),
                // Los récords y archivos del juego, guardados en este navegador (por persona).
                storageKey: config.keep ?? 'sdl',
            });
            this.running = false;
            const compiler = started.diagnostics ? `── Compilador ──\n${started.diagnostics.trimEnd()}\n` : '';
            if (!started.ok) {
                this.error = true;
                this.status = started.error;
                this.output = compiler + (started.diagnostics ? '' : started.error);
                return;
            }
            this.output = compiler;
            this.gameStarted = true;
            this.gamePlaying = true;
            this.gameControl = started;
            const pads = () => {
                this.gamePads = [...(navigator.getGamepads?.() ?? [])].filter(Boolean).length;
                this.gameWatch = setTimeout(pads, 1000);
            };
            pads();
            const result = await started.done;
            if (this.gameRound !== round) return;
            clearTimeout(this.gameWatch);
            this.gameSecondStop();
            this.gamePlaying = false;
            this.gameControl = null;
            if (result.error) {
                this.error = true;
                this.status = result.hung ? 'Se colgó (el Bucle Eterno)' : 'Error';
                this.output = (this.output ? this.output.replace(/\n*$/, '\n') : '') + result.error;
            } else {
                this.status = result.stopped ? 'Cerraste el juego.' : `El juego terminó (devolvió ${result.exit}).`;
                this.error = !result.stopped && result.exit !== 0;
            }
        },

        /**
         * Micro-misión de juego (D126, fase 4): el robot de Arcadia juega solo con las teclas de la prueba, con un reloj
         * de mentira (da siempre lo mismo), y su informe (la consola y «── Estado ──») se compara con lo esperado.
         */
        async gameCheck() {
            if (this.running || !this.gameTest) return;
            this.gameControl?.kill();
            this.gameSecondStop();
            const round = (this.gameRound = (this.gameRound ?? 0) + 1);
            this.running = true;
            this.error = false;
            this.matches = null;
            this.mismatch = null;
            this.lines = null;
            this.output = '';
            this.gameTitle = '';
            let printed = '';
            const { runGame } = await import('./runners/sdl.js');
            const started = await runGame(this.runSource ?? this.code, {
                container: this.$refs.gameScreen,
                onStatus: () => (this.status = 'Compilando…'),
                onOutput: (text) => (printed = (printed + text).slice(-20000)),
                onWindow: ({ title }) => (this.gameTitle = title),
                // Una copia común (el Proxy de Alpine no se puede mandar al worker).
                test: JSON.parse(JSON.stringify(this.gameTest)),
            });
            if (!started.ok) {
                this.running = false;
                this.error = true;
                this.status = started.error;
                this.output = started.diagnostics ? `── Compilador ──\n${started.diagnostics.trimEnd()}` : started.error;
                return;
            }
            this.gameStarted = true;
            this.status = '🤖 El robot de Arcadia está probando tu juego…';
            const result = await started.done;
            if (this.gameRound !== round) return;
            this.running = false;
            if (result.error) {
                this.error = true;
                this.status = result.hung ? 'Se colgó (el Bucle Eterno)' : 'Error';
                this.output = (printed ? printed.replace(/\n*$/, '\n') : '') + result.error;
                return;
            }
            const report = result.test ?? [];
            const output = (printed.replace(/\n+$/, '') + (report.length ? `${printed.trim() ? '\n' : ''}── Estado ──\n${report.join('\n')}` : '')).trim();
            this.output = output || '(sin salida)';
            this.mismatch = describeDifference(config.expected ?? '', output);
            this.matches = this.mismatch === null;
            if (!this.matches) this.lines = compareLines(config.expected ?? '', output);
            this.status = this.matches ? '✓ El robot vio lo que se esperaba.' : 'El robot terminó la prueba: mirá los renglones en ámbar.';
        },

        gameStop() {
            this.gameControl?.stop();
            this.gameSecondStop();
        },

        /** Otra copia del juego que está corriendo, al lado: se conectan por la red de mentira (anfitrión e invitado). */
        async gameSecondRun() {
            if (this.gameSecond || !this.gamePlaying) return;
            this.gameSecond = true;
            const round = (this.gameSecondRound = (this.gameSecondRound ?? 0) + 1);
            this.gameSecondStatus = 'Compilando…';
            const { runGame } = await import('./runners/sdl.js');
            const second = await runGame(this.runSource ?? this.code, {
                container: this.$refs.gameScreen2,
                onStatus: (status) => (this.gameSecondStatus = status),
                onOutput: (text) => (this.output = (this.output + text.replace(/^(?=.)/gm, '[ventana 2] ')).slice(-20000)),
                storageKey: `${config.keep ?? 'sdl'}:2`,
            });
            if (!second.ok) {
                this.gameSecondStatus = second.error;
                return;
            }
            this.gameSecondControl = second;
            const result = await second.done;
            if (this.gameSecondRound !== round) return;
            this.gameSecondControl = null;
            this.gameSecondStatus = result.error ? result.error : 'Terminó.';
        },

        gameSecondStop() {
            this.gameSecondRound = (this.gameSecondRound ?? 0) + 1;
            this.gameSecondControl?.kill();
            this.gameSecondControl = null;
            this.gameSecond = false;
            this.$refs.gameScreen2?.replaceChildren();
        },

        gameFullscreen() {
            const canvas = this.gameControl?.canvas;
            canvas?.requestFullscreen?.().then(() => canvas.focus()).catch(() => {});
        },

        // ---------------- JavaScript: la caja y su mundo virtual (D115)

        async jsRun() {
            const run = config.language === 'react'
                ? (await import('./runners/react.js')).runReact
                : config.language === 'typescript'
                    ? (await import('./runners/typescript.js')).runTypeScript
                    : (await import('./runners/javascript.js')).runJavaScript;
            const mission = config.jsMission ?? {};
            // React (D132): siempre dibuja en una página (la caja le pone el <div id="root">).
            this.jsHasPage = config.language === 'react' || Boolean(mission.page) || /^\s*</.test(this.code);
            this.jsPhone = config.language === 'react' && USES_NATIVE.test(String(this.runSource ?? this.code) + Object.values(mission.files ?? {}).join('\n'));
            this.jsNotes = [];
            this.jsLive = false;
            this.status = 'Ejecutando…';
            await this.$nextTick();
            const result = await run(this.runSource ?? this.code, {
                stdin: this.stdin,
                compiler: mission.compiler,
                tsconfig: mission.tsconfig,
                onStatus: (status) => (this.status = status),
                page: mission.page,
                events: mission.events,
                checks: mission.checks,
                storage: mission.storage,
                cookies: mission.cookies,
                port: mission.port,
                files: mission.files,
                seed: mission.seed,
                horizon: mission.horizon,
                // React (D132): la ruta donde empieza React Router y si el alumno escribe JavaScript (.jsx) sin tipos.
                route: mission.route,
                jsx: mission.jsx,
                // React Native con Expo Router (D133): qué pantalla de app/ es el código del editor.
                mainFile: mission.main,
                timeout: config.timeout,
                container: this.jsHasPage ? this.$refs.jsPage : null,
                // Lo que el programa escribe mientras el alumno toca la página (después de comprobar).
                onLive: (text, board, stopped) => {
                    if (board) this.jsBoard = board;
                    if (text) this.output = (this.output && this.output !== '(sin salida)' ? this.output + '\n' : '') + text.replace(/\n+$/, '');
                    if (stopped) {
                        this.jsLive = false;
                        this.error = true;
                        this.status = 'Se detuvo';
                        this.output = (this.output ? this.output + '\n' : '') + stopped;
                    }
                },
                onLiveError: (text) => {
                    this.error = true;
                    this.output = (this.output && this.output !== '(sin salida)' ? this.output + '\n' : '') + text;
                },
            });
            this.jsBoard = result.board;
            this.jsNotes = result.notes ?? [];
            this.jsLive = this.jsHasPage && !result.syntax && !result.timedOut;
            if (result.line) this.editor?.markLine(result.line);
            else this.editor?.markLine(null);

            return result;
        },

        /** Node (D142): las solapas del editor — el archivo que escribe el alumno (la primera, editable) y los otros del
         *  proyecto (de solo lectura), como en HTML. `this.code` sigue siendo siempre el archivo editable. */
        nodeSplit() {
            const mission = config.jsMission ?? {};
            const main = mission.main ?? 'index.js';
            const lang = (name) => {
                const ext = name.split('.').pop();
                if (ext === 'js' || ext === 'mjs' || ext === 'cjs') return 'node';
                if (ext === 'sql') return 'sql';
                return 'text'; // .json, .http, .env, .txt, .xml: sin resaltado, pero se leen igual
            };
            const files = [{ name: main, text: this.code, language: lang(main), readOnly: Boolean(config.readOnly) }];
            for (const [name, text] of Object.entries(mission.files ?? {})) {
                if (name === main) continue;
                files.push({ name, text, language: lang(name), readOnly: true });
            }
            return { files, join: (texts) => texts[0], run: null };
        },

        /** El proyecto de Node (D142): los archivos de la consigna con lo que escribió el alumno, y cuál escribe. */
        nodeFiles() {
            const mission = config.jsMission ?? {};
            const files = { ...(mission.files ?? {}) };
            let edited = mission.main ?? 'index.js';
            if (this.fileEditors.length) {
                // Un ejemplo en solapas: todos sus archivos, con lo que se haya cambiado.
                this.fileEditors.forEach((editor, i) => (files[this.files[i]] = editor.getDoc()));
                edited = this.files[config.fenced?.run ?? 0];
            } else files[edited] = this.code;

            return [files, edited, mission.requests];
        },

        async nodeRun() {
            const [{ runNode }, { nodeProject }] = await Promise.all([import('./runners/node.js'), import('./runners/node-mission.js')]);
            const { code, main, edited, files, requests } = nodeProject(...this.nodeFiles());
            this.jsNotes = [];
            const result = await runNode(code, { files, mainFile: main, requests, stdin: this.stdin, onStatus: (status) => (this.status = /^Prendiendo/.test(status) && ! warmedRunners.has('node') ? 'Cargando Node (la primera vez)…' : status) });
            this.jsBoard = result.board;
            this.jsNotes = result.notes ?? [];
            const where = result.errorFile ?? main;
            const editor = this.fileEditors.length ? this.fileEditors[this.files.indexOf(where)] : where === edited ? this.editor : null;
            (this.fileEditors.length ? this.fileEditors : [this.editor]).forEach((e) => e?.markLine(null));
            if (result.errorLine ?? result.line) editor?.markLine(result.errorLine ?? result.line);

            return result;
        },

        // «Llevalo a tu compu» (D132, fase 4): lo que hay en el editor y los archivos de la consigna, como un proyecto de
        // Vite en un .zip armado en este navegador (runners/react-zip.js).
        async reactDownload(name) {
            if (this.reactZipping) return;
            this.reactZipping = true;
            const mission = config.jsMission ?? {};
            const code = this.runSource ?? this.code;
            const files = { ...(mission.files ?? {}) };
            // Un ejemplo en solapas: además del archivo que se ejecuta, los otros, con su nombre.
            this.fileEditors.forEach((editor, i) => {
                const file = this.files?.[i]?.split('/').pop();
                const text = editor.getDoc();
                if (file && text !== code) files[file] = text;
            });
            try {
                const { downloadReactZip } = await import('./runners/react-zip.js');
                const fileName = await downloadReactZip({ code, files, title: name, route: mission.route, jsx: mission.jsx, tsconfig: mission.tsconfig });
                this.status = `Listo: ${fileName}. Descomprimilo y abrí Abrir.bat (Windows) o abrir.sh (Linux): el LEEME explica todo.`;
            } catch (e) {
                this.status = e.message;
            } finally {
                this.reactZipping = false;
            }
        },

        // «Llevala a tu celular» (D133, fase 4): lo que hay en el editor y los archivos de la consigna, como un proyecto
        // de Expo en un .zip armado en este navegador (runners/expo-zip.js), para abrirlo con Expo Go.
        async expoDownload(name) {
            if (this.expoZipping) return;
            this.expoZipping = true;
            const mission = config.jsMission ?? {};
            const code = this.runSource ?? this.code;
            const files = { ...(mission.files ?? {}) };
            this.fileEditors.forEach((editor, i) => {
                const file = this.files?.[i]?.split('/').pop();
                const text = editor.getDoc();
                if (file && text !== code) files[file] = text;
            });
            try {
                const { downloadExpoZip } = await import('./runners/expo-zip.js');
                const fileName = await downloadExpoZip({ code, files, title: name, mainFile: mission.main, port: mission.port });
                this.status = `Listo: ${fileName}. Descomprimilo, abrí Abrir.bat (Windows) o abrir.sh (Linux) y escaneá el código QR con Expo Go: el LEEME explica todo.`;
            } catch (e) {
                this.status = e.message;
            } finally {
                this.expoZipping = false;
            }
        },

        async jsStop() {
            const { stopCaja } = await import('./runners/javascript.js');
            stopCaja(this.$refs.jsPage);
            this.jsLive = false;
            this.status = 'Detenido';
        },

        jsBoardBusy() {
            const b = this.jsBoard;
            return Boolean(b && (b.node?.tables.length || b.cookies.length || b.local.length || b.session.length || b.requests.length || b.notices.length));
        },

        async renderHtml() {
            if (config.runnable === false) return;
            const { buildPreview } = await import('./runners/html.js');
            const result = await buildPreview(this.code);
            this.preview = result.html;
            this.error = Boolean(result.error);
            this.status = result.error ?? `Dibujada en ${result.ms} ms`;
            // Micro-misión de HTML (D102): el inspector lee el código sin ejecutarlo y su informe es «la salida».
            // Recién se compara cuando el alumno cambió algo, para no recibirlo con un «Todavía no».
            if (config.checks) {
                const { inspect } = await import('./runners/inspector.js');
                this.output = inspect(this.code, config.checks);
                if (config.expected && this.code !== this.original) {
                    this.mismatch = describeDifference(config.expected, this.output);
                    this.matches = this.mismatch === null;
                }
            }
        },

        // ---------------- Ensamblador 8086: el tablero del Gólem (D110)

        // D139: el mismo tablero sirve para Nova (x86 de 32/64 bits): cambia la sesión y quién trabaja.
        get asmWho() {
            return config.language === 'x86' ? 'Nova' : 'El Gólem';
        },

        async asmBegin() {
            let session;
            if (config.language === 'x86') {
                const { X86Session } = await import('./runners/x86/session.js');
                session = new X86Session(this.code, { stdin: this.stdin, checks: config.checks ?? '' });
            } else {
                const { AsmSession } = await import('./runners/asm8086/session.js');
                session = new AsmSession(this.code, { stdin: this.stdin, checks: config.checks ?? '' });
            }
            asmSessions.set(this.asmId, session);
            this.matches = null;
            this.mismatch = null;
            this.error = false;
            this.output = null;
            this.asmEnd = null;
            this.asmWaiting = null;
            this.asmWindows = [];
            const problem = session.start();
            if (problem) {
                this.asmError = problem;
                this.asm = null;
                this.error = true;
                this.output = `${problem.file ? `En ${problem.file}: ` : problem.line ? `Línea ${problem.line}: ` : ''}${problem.message}${problem.raw ? `\n(${problem.raw})` : ''}`;
                this.status = config.language === 'x86' ? (problem.tool ? 'gcc no pudo armar el programa' : problem.code ? 'fasm no entendió una orden' : 'El programa no llegó a arrancar') : 'El Gólem no entendió una orden';
                this.asmMode = 'idle';
                this.editor?.markLine(problem.line);
                return null;
            }
            this.asmError = null;
            this.asmRefresh();
            return session;
        },

        asmRefresh(mark = false) {
            const session = asmSessions.get(this.asmId);
            if (!session?.machine) return;
            this.asmPaint(session);
            this.asm = session.view();
            if (mark) this.editor?.markLine(this.asm.line);
        },

        /** D139, fase 6: las ventanas del programa, cada una en su <canvas> (solo se redibuja lo que cambió). */
        asmPaint(session) {
            if (!session?.openWindows) return;
            const open = session.openWindows();
            const key = (list) => list.map((w) => [w.id, w.title, w.width, w.height].join()).join('|');
            const changed = key(open) !== key(this.asmWindows);
            const fresh = open.find((w) => w.game && ! this.asmWindows.some((o) => o.id === w.id));
            if (changed) this.asmWindows = open.map(({ id, title, width, height, game, pc }) => ({ id, title, width, height, game, pc }));
            // Un juego arranca con el teclado listo: sin esto, las flechas moverían la página.
            if (fresh) this.$nextTick(() => this.$root.querySelector(`canvas[data-window="${fresh.id}"]`)?.focus());
            const paint = () => open.forEach(({ id, surface }) => {
                const canvas = this.$root.querySelector(`canvas[data-window="${id}"]`);
                if (!canvas || canvas.surface === surface && canvas.version === surface.version && !changed) return;
                canvas.surface = surface;
                canvas.version = surface.version;
                const image = new ImageData(surface.width, surface.height);
                const px = new Uint32Array(image.data.buffer);
                surface.px.forEach((c, k) => (px[k] = 0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)));
                canvas.getContext('2d').putImageData(image, 0, 0);
            });
            if (changed) this.$nextTick(paint);
            else paint();
        },

        /** Lo que se hace con el mouse o el teclado en una ventana del programa. */
        asmMouse(type, event, id) {
            const canvas = event.currentTarget;
            const box = canvas.getBoundingClientRect();
            const x = Math.floor(((event.clientX - box.left) * canvas.width) / box.width);
            const y = Math.floor(((event.clientY - box.top) * canvas.height) / box.height);
            asmSessions.get(this.asmId)?.act({ type, window: id, x, y, right: event.button === 2, buttons: event.buttons });
        },

        asmType(event, id) {
            const up = event.type === 'keyup'; // un juego de SDL2 necesita saber cuándo se suelta
            if (! up && (event.ctrlKey || event.altKey || event.metaKey)) return;
            const vk = { Enter: 13, Escape: 27, Backspace: 8, Tab: 9, Delete: 46, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Home: 36, End: 35 }[event.key];
            if (!vk && event.key.length !== 1) return;
            if (vk === 9 && event.shiftKey) return; // Mayús + Tab sale de la ventana, para quien no usa el mouse
            event.preventDefault();
            asmSessions.get(this.asmId)?.act({ ...(up ? { type: 'up' } : { type: vk ? 'key' : 'char', hold: true }), ...(vk ? { vk } : { ch: event.key }), window: id });
        },

        /** Las flechas de la pantalla, para jugar en el celular; sin tecla, se sueltan todas (la ventana perdió el foco). */
        asmHold(id, vk = null, down = false) {
            asmSessions.get(this.asmId)?.act({ type: down ? 'key' : 'up', ...(vk ? { vk } : {}), ...(down ? { hold: true } : {}), window: id });
        },

        asmCloseWindow(id) {
            asmSessions.get(this.asmId)?.act({ type: 'close', window: id });
        },

        /** En el celular, el teclado de la pantalla: cada letra va derecho a la PC. */
        asmLetters(event, id) {
            [...event.target.value].forEach((ch) => asmSessions.get(this.asmId)?.act({ type: 'char', ch, window: id }));
            event.target.value = '';
        },

        async asmRun() {
            if (this.running) return;
            const session = this.asmMode === 'stepping' || this.asmMode === 'waiting' ? asmSessions.get(this.asmId) : await this.asmBegin();
            if (!session) return;
            this.running = true;
            this.asmContinuous = true;
            this.asmMode = 'running';
            this.status = `${this.asmWho} está trabajando…`;
            this.editor?.markLine(null);
            let seen = 0;
            let later = null;
            let written = null;
            const result = await session.runToEnd((sleeping) => {
                if (sleeping && session.bare) this.status = 'La PC está prendida: tocá su pantalla para escribir y apagala con la ✕';
                else if (sleeping && this.asmWindows.length) this.status = 'La ventana está abierta: usala acá abajo y cerrala con la ✕';
                // Con una ventana que se mueve, lo demás del tablero se actualiza unas pocas veces por segundo.
                clearTimeout(later);
                // Un juego muestra 60 cuadros por segundo: redibujar los registros y la memoria lo frenaba a 20. Mientras
                // corre se actualiza solo la consola; el resto, al parar o al terminar.
                if (session.gaming && this.asmWindows.length && this.asm) {
                    if (session.proc.output.length !== written) {
                        written = session.proc.output.length;
                        this.asm.consoleHtml = session.consoleHtml();
                    }
                    return this.asmPaint(session);
                }
                if (sleeping && performance.now() - seen < 250) {
                    later = setTimeout(() => this.running && this.asmRefresh(), 250);
                    return this.asmPaint(session);
                }
                seen = performance.now();
                this.asmRefresh();
            });
            clearTimeout(later);
            this.running = false;
            this.asmAfter(session, result, false);
        },

        async asmStep() {
            let session = asmSessions.get(this.asmId);
            if (!session || this.asmMode === 'idle' || this.asmMode === 'done') {
                session = await this.asmBegin();
                if (!session) return;
                this.asmMode = 'stepping';
                this.status = 'Paso a paso: mirá qué cambia con cada orden';
                this.editor?.markLine(session.currentLine());
                return;
            }
            if (this.asmMode === 'waiting') return;
            this.asmContinuous = false;
            const result = session.step();
            this.asmAfter(session, result, true);
        },

        asmAfter(session, result, stepping) {
            this.asmRefresh(stepping);
            if (result === 'input') {
                this.asmMode = 'waiting';
                this.asmWaiting = session.waiting;
                this.status = session.waiting === 'dialog'
                    ? 'Windows muestra una ventana: el programa espera que toques un botón'
                    : session.waiting === 'line' ? `${this.asmWho} espera que escribas una línea y Enter` : `${this.asmWho} espera una tecla`;
                if (session.waiting === 'dialog') return;
                this.$nextTick(() => this.$refs.asmKey?.focus());
                return;
            }
            if (result === 'sleep') {
                this.asmMode = 'stepping';
                this.status = session.bare
                    ? 'La CPU espera una tecla o el próximo latido del reloj: tocá una en la pantalla, o «Una orden más»'
                    : 'El programa duerme hasta que llegue un mensaje: hacé algo en la ventana y tocá «Una orden más»';
                return;
            }
            if (result === 'ok') {
                this.asmMode = 'stepping';
                return;
            }
            if (result === 'stopped' || result === 'break') {
                this.asmMode = 'stepping';
                this.status = result === 'break'
                    ? 'Punto de parada (INT 3): mirá cómo está todo y seguí de a una orden o ejecutá hasta el final'
                    : 'En pausa: seguí de a una orden o ejecutá hasta el final';
                this.editor?.markLine(session.currentLine());
                return;
            }
            this.asmFinish(session, result === 'loop');
        },

        async asmFinish(session, loop) {
            this.asmMode = 'done';
            this.editor?.markLine(null);
            const output = session.result();
            this.output = output || '(sin salida)';
            const end = loop && session.loopMessage ? session.loopMessage() : loop ? `${this.asmWho} se quedó dando vueltas: el programa no terminó (¿un bucle sin salida?)` : session.endMessage();
            this.asmEnd = end;
            this.error = Boolean(end);
            const code = this.asm?.exitCode;
            this.status = end ? `${this.asmWho} se detuvo con un problema` : `${session.bare ? 'La PC quedó quieta: ' : 'Listo en '}${session.machine.steps} órdenes${code ? ` · terminó con el código ${code}` : ''}`;
            if (!end && config.expected) {
                const { describeDifference } = await import('./runners/compare.js');
                this.mismatch = this.asmDifference(config.expected, output) ?? describeDifference(config.expected, output);
                this.matches = this.mismatch === null;
            }
        },

        /** Si lo que no coincide es el estado, se dice en criollo: «AX quedó en 0012h; tenía que ser 1234h». */
        asmDifference(expected, actual) {
            const header = '── Estado ──';
            if (!expected.includes(header) || !actual.includes(header)) return null;
            const want = expected.split(header)[1].trim().split('\n');
            const got = actual.split(header)[1].trim().split('\n');
            for (let i = 0; i < want.length; i++) {
                if (want[i] !== got[i]) {
                    const [name, value] = want[i].split(' = ');
                    const mine = (got[i] ?? '').split(' = ')[1] ?? '?';
                    return `${name} quedó en ${mine}; tenía que ser ${value}.`;
                }
            }
            return null;
        },

        /** D139: «Saltar la rutina»: ejecuta el call entero (el grimorio, por ejemplo) y frena al volver. */
        async asmStepOver() {
            const session = asmSessions.get(this.asmId);
            if (!session?.stepOver || this.asmMode !== 'stepping' || this.running) return;
            this.running = true;
            this.asmContinuous = false;
            const result = await session.stepOver(() => this.asmRefresh());
            this.running = false;
            this.asmAfter(session, result, true);
        },

        /** D139: la bitácora del sistema ya se miró (deja de resaltar lo nuevo). */
        asmLogSeen() {
            asmSessions.get(this.asmId)?.markLogSeen?.();
        },

        asmSend() {
            const session = asmSessions.get(this.asmId);
            if (!session || this.asmMode !== 'waiting') return;
            const text = this.asmWaiting === 'line' ? `${this.asmKey}\n` : (this.asmKey || '\r').slice(0, 1);
            session.feed(text);
            this.asmKey = '';
            this.asmWaiting = null;
            // Si venía corriendo, sigue; si era paso a paso, la próxima orden ya tiene la tecla.
            if (this.asmContinuous) return this.asmRun();
            this.asmMode = 'stepping';
            this.asmStep();
        },

        /** D139: Ctrl+D (o Ctrl+Z en Windows): se terminó la entrada. El programa recibe «0 bytes leídos». */
        asmEof() {
            const session = asmSessions.get(this.asmId);
            if (!session?.endInput || this.asmMode !== 'waiting' || this.asmWaiting === 'dialog') return;
            session.endInput();
            this.asmKey = '';
            this.asmWaiting = null;
            if (this.asmContinuous) return this.asmRun();
            this.asmMode = 'stepping';
            this.asmStep();
        },

        /** D139: el botón que tocaron en la MessageBox de Windows (IDOK = 1, IDCANCEL = 2, IDYES = 6, IDNO = 7…). */
        asmPress(id) {
            const session = asmSessions.get(this.asmId);
            if (!session || this.asmMode !== 'waiting' || this.asmWaiting !== 'dialog') return;
            session.press(id);
            this.asmWaiting = null;
            if (this.asmContinuous) return this.asmRun();
            this.asmMode = 'stepping';
            this.asmStep();
        },

        asmStop() {
            const session = asmSessions.get(this.asmId);
            if (this.running) return session?.stop();
            asmSessions.delete(this.asmId);
            this.asm = null;
            this.asmWindows = [];
            this.asmMode = 'idle';
            this.asmWaiting = null;
            this.status = '';
            this.editor?.markLine(null);
        },

        asmGoto(address) {
            const session = asmSessions.get(this.asmId);
            if (!session) return;
            const n = parseInt(String(address).replace(/h$/i, ''), 16);
            session.memoryBase = Number.isNaN(n) ? null : n & 0xfff0;
            session.memoryManual = !Number.isNaN(n);
            this.asmRefresh();
        },

        async copy() {
            try {
                // Con solapas se copia el archivo que se está viendo.
                await navigator.clipboard.writeText(this.fileEditors.length ? this.fileEditors[this.fileTab].getDoc() : this.code);
                this.copied = true;
                setTimeout(() => (this.copied = false), 1500);
            } catch (e) {
                // Sin permiso de portapapeles: no pasa nada.
            }
        },

        // Bajar lo que hay en el editor como archivo (Herramientas, Mis prácticas): con solapas, el archivo que se está viendo.
        download(name) {
            const tabbed = this.fileEditors.length > 0;
            const text = tabbed ? this.fileEditors[this.fileTab].getDoc() : this.code;
            const fileName = (tabbed ? this.files?.[this.fileTab]?.split('/').pop() : null) || name;
            const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
            const link = Object.assign(document.createElement('a'), { href: url, download: fileName });
            document.body.append(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        },

        restore() {
            // Los archivos en solapas se arman de nuevo a partir del ejemplo.
            if (config.keep && this.fileEditors.length) {
                try {
                    localStorage.removeItem(config.keep);
                } catch (e) {
                    // Si no se pudo guardar, tampoco hay nada que borrar.
                }
                window.location.reload();
                return;
            }
            if (this.fileEditors.length) {
                this.fileEditors.forEach((editor, i) => editor.setDoc(this.fileOriginals[i]));
                this.code = this.original;
                if (config.fenced?.run >= 0) this.runSource = this.fileOriginals[config.fenced.run];
                return;
            }
            this.code = this.original;
            this.editor?.setDoc(this.original);
        },

        // ---------------- HTML y CSS en solapas

        initFiles(split, createEditor, isHtml) {
            this.files = split.files.map((f) => f.name);
            this.fileOriginals = split.files.map((f) => f.text);
            // Algunos archivos son de solo lectura (en Node, los que el alumno no edita); si no se dice, manda config.readOnly.
            this.fileReadOnly = split.files.map((f) => f.readOnly ?? Boolean(config.readOnly));
            const texts = [...this.fileOriginals];
            this.fileEditors = split.files.map((file, i) => {
                const pane = document.createElement('div');
                pane.style.display = i === 0 ? '' : 'none';
                this.$refs.editor.appendChild(pane);
                return createEditor(pane, {
                    doc: file.text,
                    language: file.language,
                    readOnly: file.readOnly ?? Boolean(config.readOnly),
                    autocomplete: Boolean(config.autocomplete),
                    onChange: (text) => {
                        texts[i] = text;
                        this.code = split.join(texts);
                        if (split.run != null) this.runSource = texts[split.run];
                        if (isHtml) {
                            clearTimeout(this.renderTimer);
                            this.renderTimer = setTimeout(() => this.run(), 400);
                        }
                    },
                    onRun: () => this.run(),
                });
            });
            this.editor = this.fileEditors[0];
        },

        // Los archivos que armó el servidor; join() vuelve a escribir el texto con sus nombres y bloques (si no se tocó
        // nada, el original exacto).
        fencedSplit({ files, run }) {
            this.fileNotes = files.map((f) => f.note);
            this.fileAfter = files.map((f) => f.after);
            if (run != null && run >= 0) this.runSource = files[run].text;
            const join = (texts) => {
                if (texts.every((t, i) => t === files[i].text)) return this.original;
                // Archivos simulados con comentarios en un solo programa: se pegan tal cual y se ejecuta todo.
                if (run === -1) return texts.join('\n');
                return files.map((f, i) => `\`${f.name}\`\n\n\`\`\`\n${texts[i]}\n\`\`\``).join('\n\n');
            };
            return { files: files.map((f) => ({ name: f.name, language: f.language ?? 'text', text: f.text })), join, run: run >= 0 ? run : null };
        },

        selectFile(index) {
            this.fileTab = index;
            [...this.$refs.editor.children].forEach((pane, i) => (pane.style.display = i === index ? '' : 'none'));
        },
    }));
});
