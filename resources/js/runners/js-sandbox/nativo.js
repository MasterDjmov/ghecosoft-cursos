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
    } : null;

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
    }

    // Los botones de abajo del celular (solo en la caja: en el .zip de «Para la compu» no se ven).
    function phoneButtons() {
        if (!celular) return;
        document.body.classList.add('celular-activo');
        phoneLayout();
        window.addEventListener('resize', phoneLayout);
        document.querySelector('[data-celular="atras"]')?.addEventListener('click', () => celular.back());
        document.querySelector('[data-celular="girar"]')?.addEventListener('click', () => celular.rotate());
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
