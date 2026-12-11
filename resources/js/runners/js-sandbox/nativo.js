    // ───────────────────────────── React Native (D133): el celular de mentira ─────────────────────────────
    // Va adentro del mundo virtual (javascript.js lo pone en el lugar de «@nativo»). Solo se enciende si el código usa
    // React Native (CONFIG.react.native). Los módulos que importa el alumno (js-sandbox/nativo/*.js) hablan con esto por
    // window.__celular: el tamaño de la pantalla, girar, la zona segura, la barra de arriba y el botón «atrás».
    // La pantalla mide siempre lo mismo (360 × 740, como un Android común), así lo que se comprueba no depende del
    // tamaño de la ventana: el celular se achica entero con transform si no entra.
    const PHONE_SIZE = { vertical: { width: 360, height: 740 }, horizontal: { width: 740, height: 360 } };
    // La cámara va en la barra de arriba (vertical) o a la izquierda (horizontal); abajo, la rayita de los gestos.
    const PHONE_INSETS = { vertical: { top: 32, right: 0, bottom: 16, left: 0 }, horizontal: { top: 24, right: 0, bottom: 12, left: 32 } };
    // Las inclinaciones del acelerómetro (en g, como Expo).
    const TILTS = {
        plano: { x: 0, y: 0, z: -1 },
        izquierda: { x: -0.7, y: 0, z: -0.7 },
        derecha: { x: 0.7, y: 0, z: -0.7 },
        adelante: { x: 0, y: 0.7, z: -0.7 },
        atrás: { x: 0, y: -0.7, z: -0.7 },
    };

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

        // ── El acelerómetro (expo-sensors) ──
        // En g, como Expo: plano sobre la mesa es z = -1; con el borde derecho más bajo, x sube; con la parte de arriba
        // más baja («adelante»), y sube. Se mueve con «inclinar izquierda» o con los botones que aparecen abajo.
        motion: { ...TILTS.plano },
        tiltName: 'plano',
        motionListeners: new Set(),
        onMotion(fn) {
            document.body.classList.add('celular-sensores');
            this.motionListeners.add(fn);
            return () => this.motionListeners.delete(fn);
        },
        emitMotion() {
            for (const fn of [...this.motionListeners]) fn({ ...this.motion, timestamp: Date.now() / 1000 });
        },
        tilt(direction) {
            if (!TILTS[direction]) return false;
            this.motion = { ...TILTS[direction] };
            this.tiltName = direction;
            notice('celular', direction === 'plano' ? 'quedó plano' : `se inclinó hacia ${direction}`);
            this.emitMotion();
            return true;
        },
        // Sacudir: cuatro tirones fuertes de lado a lado (uno cada 50 ms) y vuelve a como estaba.
        shake() {
            notice('celular', 'lo sacudieron');
            const before = { ...this.motion };
            [2.5, -2.5, 2.5, -2.5].forEach((x, i) => setTimeout(() => {
                this.motion = { ...before, x };
                this.emitMotion();
            }, i * 50));
            setTimeout(() => {
                this.motion = before;
                this.emitMotion();
            }, 200);
        },

        // ── Tirar para recargar (RefreshControl, o onRefresh de FlatList) ──
        pull(el) {
            const scroller = scrollerOf(el) ?? el;
            const control = refreshOf(scroller);
            if (!control) return false;
            notice('celular', control.refreshing ? 'tiró para recargar, pero ya estaba recargando' : 'tiró para recargar');
            paintPull(scroller);
            if (!control.refreshing) control.onRefresh();
            return true;
        },
    } : null;

    /** Qué tan achicado está el celular en la ventana (las medidas del alumno son en puntos del celular). */
    function phoneScale() {
        const frame = document.querySelector('.celular');
        return frame?.offsetWidth ? frame.getBoundingClientRect().width / frame.offsetWidth : 1;
    }

    const canScroll = (el) => {
        const style = getComputedStyle(el);
        return /(auto|scroll)/.test(`${style.overflowX} ${style.overflowY}`);
    };
    /** La lista que se desliza: la que contiene a ese elemento (un ScrollView o un FlatList son un div con scroll). */
    function scrollerOf(el) {
        for (let node = el; node && node.id !== 'root'; node = node.parentElement) {
            if (canScroll(node)) return node;
        }
        return null;
    }
    /** La primera lista que se ve en la pantalla (la que tiene más para deslizar, si hay varias). */
    function firstScroller() {
        const shown = [...document.querySelectorAll('#root *')].filter((el) => canScroll(el) && el.getClientRects().length);
        return shown.find((el) => el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth) ?? shown[0] ?? null;
    }
    /** Deslizar: «abajo» es ver lo de más abajo (como la ruedita del mouse); «final» e «inicio», hasta la punta. */
    function slide(scroller, direction, amount) {
        const horizontal = direction === 'izquierda' || direction === 'derecha';
        const step = amount ?? Math.round((horizontal ? scroller.clientWidth : scroller.clientHeight) * 0.8);
        if (direction === 'abajo') scroller.scrollTop += step;
        else if (direction === 'arriba') scroller.scrollTop -= step;
        else if (direction === 'derecha') scroller.scrollLeft += step;
        else if (direction === 'izquierda') scroller.scrollLeft -= step;
        else if (direction === 'final') {
            scroller.scrollTop = scroller.scrollHeight;
            scroller.scrollLeft = scroller.scrollWidth;
        } else if (direction === 'inicio') {
            scroller.scrollTop = 0;
            scroller.scrollLeft = 0;
        } else return false;
        scroller.dispatchEvent(new Event('scroll'));
        return true;
    }

    /** La pieza de React de un elemento de la página (la usa react-dom en cada nodo que dibuja). */
    function fiberOf(el) {
        const key = el && Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
        return key ? el[key] : null;
    }
    /** La VirtualizedList de un FlatList (o SectionList): sabe qué renglones dibujó. */
    function virtualListOf(el) {
        for (let fiber = fiberOf(el); fiber; fiber = fiber.return) {
            const list = fiber.stateNode;
            if (list && typeof list._maybeCallOnEdgeReached === 'function' && list.state?.cellsAroundViewport) return list;
        }
        return null;
    }
    /** El RefreshControl de una lista (FlatList lo arma solo si tiene onRefresh). */
    function refreshOf(el) {
        for (let fiber = fiberOf(el); fiber; fiber = fiber.return) {
            const control = fiber.memoizedProps?.refreshControl;
            if (control?.props?.onRefresh) return control.props;
        }
        return null;
    }
    function paintPull(scroller) {
        const screen = document.querySelector('.celular-pantalla');
        if (!screen) return;
        const box = scroller.getBoundingClientRect();
        const outer = screen.getBoundingClientRect();
        const scale = phoneScale();
        const spinner = document.createElement('div');
        spinner.className = 'celular-recarga';
        spinner.textContent = '↻';
        spinner.style.top = `${(box.top - outer.top) / scale + 12}px`;
        screen.append(spinner);
        setTimeout(() => spinner.remove(), 800);
    }

    /**
     * Lo que lee un lector de pantalla (TalkBack): botones, enlaces, pestañas, interruptores, campos, títulos e imágenes,
     * en orden, con lo que les falta (un nombre, una descripción) y los botones más chicos que 48 × 48 (lo que pide Android).
     */
    function accessibleLines() {
        const root = document.getElementById('root');
        if (!root) return [];
        const TOUCH = '[role="button"], [role="link"], [role="tab"], [role="switch"], [role="checkbox"], button, a[href], [tabindex="0"]';
        const ALL = `${TOUCH}, [role="heading"], input, textarea, img`;
        const scale = phoneScale();
        const lines = [];
        for (const el of root.querySelectorAll(ALL)) {
            if (lines.length >= 40) break;
            if (!el.getClientRects().length || el.closest('[aria-hidden="true"]')) continue;
            // Lo de adentro de un botón (su texto, su ícono) lo lee el botón.
            if (el.parentElement?.closest(TOUCH) && root.contains(el.parentElement.closest(TOUCH))) continue;
            const label = squish(el.getAttribute('aria-label'));
            const text = squish(el.innerText);
            const role = el.getAttribute('role');
            const tag = el.tagName.toLowerCase();
            let line;
            if (tag === 'img') {
                const described = label || squish(el.alt) || squish(el.parentElement?.getAttribute('aria-label'));
                line = described ? `imagen "${described}"` : 'imagen sin descripción';
            } else if (role === 'heading') {
                line = `título "${label || text}"`;
            } else if (role === 'switch' || role === 'checkbox' || el.type === 'checkbox') {
                const on = el.checked ?? el.getAttribute('aria-checked') === 'true';
                line = `${role === 'checkbox' ? 'casilla' : 'interruptor'} ${label || text ? `"${label || text}"` : 'sin nombre'}: ${on ? 'prendido' : 'apagado'}`;
            } else if (tag === 'input' || tag === 'textarea') {
                const name = label || squish(el.getAttribute('placeholder'));
                line = name ? `campo "${name}"` : 'campo sin nombre';
            } else {
                const kind = role === 'link' || tag === 'a' ? 'enlace' : role === 'tab' ? 'pestaña' : 'botón';
                const name = label || text;
                line = name ? `${kind} "${name}"` : `${kind} sin nombre`;
                if (el.getAttribute('aria-selected') === 'true') line += ' (elegida)';
                const box = el.getBoundingClientRect();
                const width = Math.round(box.width / scale);
                const height = Math.round(box.height / scale);
                if (width < 48 || height < 48) line += ` (chico: ${width} × ${height})`;
            }
            if (el.getAttribute('aria-disabled') === 'true' || el.disabled) line += ' (desactivado)';
            lines.push(line);
        }
        return lines;
    }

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
        document.querySelectorAll('[data-inclinar]').forEach((button) => button.addEventListener('click', () => celular.tilt(button.dataset.inclinar)));
        document.querySelector('[data-celular="sacudir"]')?.addEventListener('click', () => celular.shake());
        // Tirar para recargar con el mouse: apretar arriba de todo de una lista y bajar el dedo más de 70 puntos.
        const root = document.getElementById('root');
        let pullFrom = null;
        root?.addEventListener('pointerdown', (event) => {
            const scroller = scrollerOf(event.target);
            pullFrom = scroller && scroller.scrollTop === 0 && refreshOf(scroller) ? { scroller, y: event.clientY } : null;
        });
        root?.addEventListener('pointermove', (event) => {
            if (pullFrom && (event.clientY - pullFrom.y) / phoneScale() > 70) {
                celular.pull(pullFrom.scroller);
                pullFrom = null;
            }
        });
        window.addEventListener('pointerup', () => {
            pullFrom = null;
        });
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

    // ResizeObserver con el reloj de la caja: react-native-web mide con él cada onLayout (y FlatList, cuánto mide la
    // lista). El de Chrome no anda en una caja que no se ve (la de comprobar), así que acá se mide después de cada vez
    // que React dibuja: igual al comprobar que en vivo.
    const observers = new Set();
    let layoutPending = false;
    function layoutChanged() {
        if (!celular || layoutPending || !observers.size) return;
        layoutPending = true;
        setTimeout(() => {
            layoutPending = false;
            for (const observer of [...observers]) observer.check();
        }, 0);
    }
    class LayoutObserver {
        constructor(callback) {
            this.callback = callback;
            this.sizes = new Map();
        }
        observe(el) {
            observers.add(this);
            if (!this.sizes.has(el)) this.sizes.set(el, null);
            layoutChanged();
        }
        unobserve(el) {
            this.sizes.delete(el);
        }
        disconnect() {
            this.sizes.clear();
            observers.delete(this);
        }
        check() {
            const entries = [];
            for (const [el, last] of this.sizes) {
                if (!el.isConnected) continue;
                const size = `${el.offsetWidth}×${el.offsetHeight}`;
                if (size === last) continue;
                this.sizes.set(el, size);
                entries.push({
                    target: el,
                    contentRect: el.getBoundingClientRect(),
                    borderBoxSize: [{ inlineSize: el.offsetWidth, blockSize: el.offsetHeight }],
                    contentBoxSize: [{ inlineSize: el.clientWidth, blockSize: el.clientHeight }],
                });
            }
            if (entries.length) this.callback(entries, this);
        }
    }
    if (celular) window.ResizeObserver = LayoutObserver;

    if (celular) define(window, '__celular', celular);

    /** Lo que se ve en la pantalla, renglón por renglón (sin la barra de arriba ni la pantalla roja). */
    function screenLines() {
        const root = document.getElementById('root');
        if (!root) return [];
        return String(root.innerText ?? '').split('\n').map(squish).filter(Boolean);
    }
