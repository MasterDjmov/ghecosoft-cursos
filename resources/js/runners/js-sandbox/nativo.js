    // ───────────────────────────── React Native (D133): el celular de mentira ─────────────────────────────
    // Va adentro del mundo virtual (javascript.js lo pone en el lugar de «@nativo»). Solo se enciende si el código usa
    // React Native (CONFIG.react.native). Los módulos que importa el alumno (js-sandbox/nativo/*.js) hablan con esto por
    // window.__celular: el tamaño de la pantalla, girar, la zona segura, la barra de arriba y el botón «atrás».
    // La pantalla mide siempre lo mismo (360 × 740, como un Android común), así lo que se comprueba no depende del
    // tamaño de la ventana: el celular se achica entero con transform si no entra.
    const PHONE_SIZE = { vertical: { width: 360, height: 740 }, horizontal: { width: 740, height: 360 } };
    // La cámara va en la barra de arriba (vertical) o a la izquierda (horizontal); abajo, la rayita de los gestos.
    const PHONE_INSETS = { vertical: { top: 32, right: 0, bottom: 16, left: 0 }, horizontal: { top: 24, right: 0, bottom: 12, left: 32 } };
    const celular = CONFIG.react?.native ? {
        orientation: 'vertical',
        sizeListeners: new Set(),
        backHandlers: [],
        bar: { style: 'dark', background: null, hidden: false },
        // Lo que guarda la pantalla actual (useWindowDimensions necesita el mismo objeto mientras no cambie).
        snapshot: null,
        window() {
            return this.snapshot ??= { ...PHONE_SIZE[this.orientation], scale: 3, fontScale: 1 };
        },
        insets() {
            return { ...PHONE_INSETS[this.orientation] };
        },
        onSize(fn) {
            this.sizeListeners.add(fn);
            return () => this.sizeListeners.delete(fn);
        },
        rotate() {
            this.orientation = this.orientation === 'vertical' ? 'horizontal' : 'vertical';
            this.snapshot = null;
            phoneLayout();
            for (const fn of [...this.sizeListeners]) fn(this.window());
            notice('celular', `giró: ahora está ${this.orientation}`);
        },
        setBar(change) {
            Object.assign(this.bar, change);
            paintBar();
        },
        addBack(fn) {
            this.backHandlers.push(fn);
            return () => {
                const i = this.backHandlers.lastIndexOf(fn);
                if (i !== -1) this.backHandlers.splice(i, 1);
            };
        },
        // El botón «atrás» de Android: primero lo que escucha la app (BackHandler, del último al primero), después la
        // navegación (Expo Router o React Router) y, si no hay adónde volver, la app se cerraría.
        back() {
            for (const fn of [...this.backHandlers].reverse()) {
                if (fn() === true) {
                    notice('celular', 'atrás: lo atendió la app (BackHandler)');
                    return;
                }
            }
            if (this.navigator?.canGoBack()) {
                this.navigator.goBack();
                return;
            }
            if (window.__cajaNavegar) {
                window.__cajaNavegar(-1);
                return;
            }
            notice('celular', 'atrás en la primera pantalla: la app se cerraría');
        },
        exit() {
            notice('celular', 'la app se cerró (BackHandler.exitApp)');
        },
        // La navegación la anota acá Expo Router (o la app) para que «atrás» sepa adónde volver.
        navigator: null,

        // ── Lo nativo, simulado (tanda 2) ──
        // Para que los módulos anoten en el tablero (enlaces, compartir…).
        note(kind, text) {
            notice(kind, String(text ?? ''));
        },
        // La señal: «sin-señal» y «con-señal» (o el botón del celular). Sin señal, fetch falla como en el celular.
        online: true,
        netListeners: new Set(),
        setOnline(value) {
            if (this.online === value) return;
            this.online = value;
            paintBar();
            notice('celular', value ? 'volvió la señal' : 'se cortó la señal');
            for (const fn of [...this.netListeners]) fn(this.netState());
        },
        netState() {
            return { isConnected: this.online, isInternetReachable: this.online, type: this.online ? 'wifi' : 'none', details: null };
        },
        // Los diálogos del sistema (Alert.alert y los permisos): se tocan con «tocar "Permitir"».
        dialogs: [],
        dialog(title, message, buttons) {
            const entry = { title: String(title ?? ''), message: message ? String(message) : '', buttons: buttons?.length ? buttons : [{ text: 'OK' }] };
            this.dialogs.push(entry);
            notice('alerta', entry.message ? `${entry.title}: ${entry.message}` : entry.title);
            paintDialogs();
        },
        closeDialog(entry, button) {
            const i = this.dialogs.indexOf(entry);
            if (i !== -1) this.dialogs.splice(i, 1);
            paintDialogs();
            button?.onPress?.();
        },
        // Los permisos: 'undetermined' hasta que se toca «Permitir» o «No permitir» en el diálogo.
        permissions: {},
        permission(name) {
            const status = this.permissions[name] ?? 'undetermined';
            return { status, granted: status === 'granted', canAskAgain: status !== 'denied', expires: 'never' };
        },
        askPermission(name, what) {
            if ((this.permissions[name] ?? 'undetermined') !== 'undetermined') return Promise.resolve(this.permission(name));
            return new Promise((resolve) => {
                const answer = (status) => () => {
                    this.permissions[name] = status;
                    notice('permiso', `${what}: ${status === 'granted' ? 'permitido' : 'no permitido'}`);
                    resolve(this.permission(name));
                };
                this.dialog(`¿Permitir que la app use ${what}?`, '', [{ text: 'No permitir', onPress: answer('denied') }, { text: 'Permitir', onPress: answer('granted') }]);
            });
        },
        // Lo que dijo la app en voz alta (expo-speech) y las vibraciones (Vibration, expo-haptics).
        voice: [],
        speak(text, options = {}) {
            const said = String(text ?? '');
            this.voice.push(said);
            notice('voz', said);
            if (phase === 'live') {
                try {
                    const utterance = new SpeechSynthesisUtterance(said);
                    utterance.lang = options.language ?? 'es-AR';
                    window.speechSynthesis?.speak(utterance);
                } catch {
                    // Si el navegador no tiene voz, queda anotado igual.
                }
            }
            options.onStart?.();
            // Como una voz de verdad: tarda según lo largo (60 ms por letra, con el reloj de la caja).
            setTimeout(() => options.onDone?.(), Math.max(300, said.length * 60));
        },
        vibrations: [],
        vibrate(what) {
            this.vibrations.push(what);
            notice('vibró', what);
        },
        clipboard: '',
        // Las notificaciones (expo-notifications): aparecen arriba del celular cuando llega su hora.
        scheduled: new Map(),
        delivered: [],
        notificationListeners: new Set(),
        schedule(content, seconds) {
            const id = `aviso-${this.scheduled.size + this.delivered.length + 1}`;
            const timer = setTimeout(() => {
                this.scheduled.delete(id);
                const item = { id, title: String(content?.title ?? ''), body: String(content?.body ?? ''), data: content?.data ?? {} };
                this.delivered.push(item);
                notice('notificación', item.body ? `${item.title}: ${item.body}` : item.title);
                paintBanner(item);
                for (const fn of [...this.notificationListeners]) fn({ request: { identifier: id, content: item }, date: Date.now() });
            }, Math.max(0, seconds * 1000));
            this.scheduled.set(id, { content, timer });
            return id;
        },
        cancel(id) {
            const item = this.scheduled.get(id);
            if (item) clearTimeout(item.timer);
            this.scheduled.delete(id);
        },
        // La cámara y la galería (expo-image-picker): una foto fija para cada una; «Sacar foto», «Elegir» o «Cancelar».
        pick(source) {
            return new Promise((resolve) => {
                const photo = PHOTOS[source];
                const take = () => {
                    notice(source === 'camera' ? 'cámara' : 'galería', `eligió ${photo.fileName}`);
                    resolve({ canceled: false, assets: [{ ...photo }] });
                };
                const cancel = () => {
                    notice(source === 'camera' ? 'cámara' : 'galería', 'canceló');
                    resolve({ canceled: true, assets: null });
                };
                this.dialog(source === 'camera' ? 'Cámara' : 'Galería', photo.fileName, [{ text: 'Cancelar', onPress: cancel }, { text: source === 'camera' ? 'Sacar foto' : 'Elegir', onPress: take }]);
                const last = document.querySelector('.celular-dialogo:last-child .celular-dialogo-caja');
                if (last) {
                    const img = document.createElement('img');
                    img.src = photo.uri;
                    img.alt = photo.fileName;
                    last.insertBefore(img, last.querySelector('.celular-dialogo-botones'));
                }
            });
        },
    } : null;

    // Las dos fotos fijas: el faro (la cámara) y el muelle (la galería). Dibujos SVG, sin salir a internet.
    const svgPhoto = (body) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">${body}</svg>`)}`;
    const PHOTOS = {
        camera: { uri: svgPhoto('<rect width="300" height="400" fill="#0c4a6e"/><rect y="280" width="300" height="120" fill="#075985"/><rect x="130" y="120" width="40" height="170" fill="#f8fafc"/><rect x="130" y="160" width="40" height="20" fill="#ef4444"/><rect x="130" y="220" width="40" height="20" fill="#ef4444"/><polygon points="120,120 180,120 150,90" fill="#f59e0b"/><circle cx="150" cy="105" r="8" fill="#fde047"/>'), width: 1080, height: 1440, fileName: 'faro.jpg', mimeType: 'image/jpeg', type: 'image' },
        library: { uri: svgPhoto('<rect width="300" height="400" fill="#7dd3fc"/><rect y="250" width="300" height="150" fill="#0369a1"/><rect x="40" y="230" width="220" height="16" fill="#92400e"/><rect x="60" y="246" width="10" height="60" fill="#78350f"/><rect x="230" y="246" width="10" height="60" fill="#78350f"/><circle cx="230" cy="80" r="30" fill="#fde047"/>'), width: 1440, height: 1080, fileName: 'muelle.jpg', mimeType: 'image/jpeg', type: 'image' },
    };

    function paintDialogs() {
        const screen = document.querySelector('.celular-pantalla');
        if (!screen || !celular) return;
        screen.querySelectorAll('.celular-dialogo').forEach((el) => el.remove());
        for (const entry of celular.dialogs) {
            const layer = document.createElement('div');
            layer.className = 'celular-dialogo';
            const box = document.createElement('div');
            box.className = 'celular-dialogo-caja';
            box.setAttribute('role', 'alertdialog');
            box.setAttribute('aria-label', entry.title);
            const title = document.createElement('strong');
            title.textContent = entry.title;
            box.append(title);
            if (entry.message) {
                const message = document.createElement('p');
                message.textContent = entry.message;
                box.append(message);
            }
            const row = document.createElement('div');
            row.className = 'celular-dialogo-botones';
            for (const button of entry.buttons) {
                const el = document.createElement('button');
                el.type = 'button';
                el.textContent = button.text ?? 'OK';
                if (button.style === 'destructive') el.dataset.estilo = 'peligro';
                el.addEventListener('click', () => celular.closeDialog(entry, button));
                row.append(el);
            }
            box.append(row);
            layer.append(box);
            screen.append(layer);
        }
    }

    function paintBanner(item) {
        const screen = document.querySelector('.celular-pantalla');
        if (!screen) return;
        const banner = document.createElement('div');
        banner.className = 'celular-aviso';
        banner.setAttribute('role', 'status');
        const title = document.createElement('strong');
        title.textContent = item.title;
        const body = document.createElement('span');
        body.textContent = item.body;
        banner.append(title, body);
        screen.append(banner);
        setTimeout(() => banner.remove(), 4000);
    }

    function phoneLayout() {
        const frame = document.querySelector('.celular');
        if (!frame || !celular) return;
        const { width, height } = PHONE_SIZE[celular.orientation];
        frame.dataset.orientacion = celular.orientation;
        frame.style.width = `${width + 20}px`;
        frame.style.height = `${height + 20}px`;
        // El celular entra en la ventana: se achica entero (la pantalla sigue midiendo lo mismo para el código).
        const room = Math.min((window.innerWidth - 16) / (width + 20), (window.innerHeight - 64) / (height + 20), 1);
        frame.style.transform = `scale(${Math.max(room, 0.3)})`;
        frame.parentElement?.style.setProperty('--alto', `${(height + 20) * Math.max(room, 0.3)}px`);
        paintBar();
    }

    function paintBar() {
        const bar = document.querySelector('.celular-barra');
        if (!bar || !celular) return;
        bar.hidden = celular.bar.hidden;
        bar.style.color = celular.bar.style === 'light' ? '#f8fafc' : '#0f172a';
        bar.style.background = celular.bar.background ?? 'transparent';
        bar.style.height = `${PHONE_INSETS[celular.orientation].top}px`;
        const signal = bar.querySelector('.celular-senal');
        if (signal) signal.textContent = celular.online ? '▂▄▆ 100%' : '✕ sin señal  100%';
    }

    // Los botones de abajo del celular (solo en la caja: en el .zip de «Para la compu» no se ven).
    function phoneButtons() {
        if (!celular) return;
        document.body.classList.add('celular-activo');
        phoneLayout();
        window.addEventListener('resize', phoneLayout);
        document.querySelector('[data-celular="atras"]')?.addEventListener('click', () => celular.back());
        document.querySelector('[data-celular="girar"]')?.addEventListener('click', () => celular.rotate());
        document.querySelector('[data-celular="senal"]')?.addEventListener('click', () => celular.setOnline(!celular.online));
    }

    // La pantalla roja de Expo cuando la app se rompe: el mensaje y dónde mirar (la explicación sale abajo, en la salida).
    function redBox(info) {
        const screen = document.querySelector('.celular-pantalla');
        if (!celular || !screen || screen.querySelector('.celular-error')) return;
        const box = document.createElement('div');
        box.className = 'celular-error';
        box.setAttribute('role', 'alert');
        const title = document.createElement('strong');
        title.textContent = 'La app se rompió';
        const message = document.createElement('p');
        message.textContent = String(info?.message ?? info ?? '');
        const hint = document.createElement('small');
        hint.textContent = 'Abajo, en la salida, está qué quiere decir y en qué línea.';
        box.append(title, message, hint);
        screen.append(box);
    }

    if (celular) define(window, '__celular', celular);

    /** Lo que se ve en la pantalla, renglón por renglón (sin la barra de arriba ni la pantalla roja). */
    function screenLines() {
        const root = document.getElementById('root');
        if (!root) return [];
        return String(root.innerText ?? '').split('\n').map(squish).filter(Boolean);
    }
