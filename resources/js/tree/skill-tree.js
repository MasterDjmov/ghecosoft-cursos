// Árbol de habilidades en canvas con force-graph (ARBOL-HABILIDADES.md § 6–8).
// Lo usan el editor del docente y (en la Fase 3) el árbol del alumno: los datos
// traen el estado de cada nodo y hoja; el dibujo es el mismo.

import ForceGraph from 'force-graph';
import { ICONS } from './icons.js';
import { layoutTree, leafPositions } from './layout.js';

const COLORS = {
    root: '#22d3ee',
    topic: '#3b82f6',
    boss: '#ef4444',
    extra: '#a855f7',
    window: '#2dd4bf',
    path: '#f472b6',
    requirement: 'rgba(244,114,182,0.45)',
    locked: '#334155',
    required: '#10b981',
    optional: '#8b5cf6',
    approved: '#10b981',
    submitted: '#f59e0b',
    redo: '#f87171',
    pending: '#475569',
};

const RADIUS = { root: 20, topic: 10, window: 11, boss: 13, extra: 9, practice: 6 };

// Desde qué zoom se ven los nombres de las hojas (como en el mapa escolar).
const LEAF_LABEL_ZOOM = 2.2;

const pathCache = new Map();

// La corriente del avance: un rayo finito que sale del centro por las ramas que el
// alumno ya recorrió (en el admin, por todo lo publicado). Con «reducir movimiento»
// queda quieta.
const REDUCED_MOTION = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const CURRENT_STATES = ['unlocked', 'completed', 'admin'];
const BOLT_STEP = 9; // largo de cada tramo del zigzag (unidades del árbol)
const BOLT_FLICKER_MS = 110; // cada cuánto cambia la forma del rayo
const PULSE_SPEED = 260; // unidades por segundo con que la ola sale del centro
const SPARK_SPEED = 34; // unidades por segundo con que avanzan las chispas
const SPARK_GAP = 26; // una chispa cada tantas unidades de rama
const SPARK_TURN = 18; // largo de una vuelta de la espiral

/** Un punto de luz difuso, dibujado una sola vez y reusado (más barato que shadowBlur). */
const GLOW = (() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 32;
    const g = canvas.getContext('2d');
    const gradient = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(236,254,255,1)');
    gradient.addColorStop(0.25, 'rgba(103,232,249,0.75)');
    gradient.addColorStop(1, 'rgba(34,211,238,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, 32, 32);
    return canvas;
})();

function glowAt(ctx, x, y, size, alpha) {
    if (!GLOW || alpha <= 0) return;
    ctx.globalAlpha = alpha;
    ctx.drawImage(GLOW, x - size / 2, y - size / 2, size, size);
}

/** Número pseudoaleatorio estable entre -1 y 1 (mismo rayo dentro de un mismo cuadro de parpadeo). */
function jitter(seed) {
    const x = Math.sin(seed * 12.9898) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
}

function drawCurrent(link, ctx, scale, index) {
    const from = link.source;
    const to = link.target;
    if (typeof from !== 'object' || typeof to !== 'object') return;

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    if (length < 1) return;

    const strong = link.state !== 'unlocked'; // terminado (o admin): un poco más de brillo
    const now = Date.now();
    const nx = -dy / length;
    const ny = dx / length;
    const steps = Math.max(2, Math.round(length / BOLT_STEP));
    const amplitude = Math.min(3.2, length * 0.05);
    const tick = REDUCED_MOTION ? 0 : Math.floor(now / BOLT_FLICKER_MS);

    const points = [];
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        // Los extremos quedan pegados a los nodos; el medio se sacude.
        const offset = i === 0 || i === steps ? 0 : jitter(index * 97 + i * 13 + tick * 7) * amplitude * Math.sin(Math.PI * t);
        points.push([from.x + dx * t + nx * offset, from.y + dy * t + ny * offset]);
    }

    const stroke = (width, color) => {
        ctx.beginPath();
        points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.stroke();
    };

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    stroke(3.2, `rgba(34,211,238,${strong ? 0.1 : 0.06})`); // halo
    stroke(0.7, `rgba(165,243,252,${strong ? 0.45 : 0.28})`); // hilo del rayo

    // La ola: un tramo más brillante que viaja del centro hacia afuera, en fase
    // con la distancia al centro, así parece una sola corriente que se reparte.
    if (!REDUCED_MOTION) {
        const startDistance = Math.hypot(from.x, from.y);
        const travelled = ((now / 1000) * PULSE_SPEED - startDistance) % (PULSE_SPEED * 2.4);
        const head = travelled < 0 ? travelled + PULSE_SPEED * 2.4 : travelled;
        if (head <= length + 24) {
            const tail = Math.max(0, head - 24);
            const a = Math.min(steps, Math.floor((tail / length) * steps));
            const b = Math.min(steps, Math.ceil((head / length) * steps));
            if (b > a) {
                ctx.beginPath();
                for (let i = a; i <= b; i++) (i === a ? ctx.moveTo : ctx.lineTo).call(ctx, points[i][0], points[i][1]);
                ctx.lineWidth = 1.8;
                ctx.strokeStyle = `rgba(207,250,254,${strong ? 0.8 : 0.55})`;
                ctx.stroke();
            }
            // Fulgor en la punta de la ola.
            if (head <= length) {
                ctx.globalCompositeOperation = 'lighter';
                glowAt(ctx, from.x + (dx * head) / length, from.y + (dy * head) / length, 16, strong ? 0.7 : 0.45);
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
            }
        }

        // Chispas que avanzan girando en espiral alrededor de la rama (dos hebras):
        // cuando pasan «por delante» se ven más grandes y brillantes.
        const count = Math.max(2, Math.min(10, Math.round(length / SPARK_GAP)));
        const seconds = now / 1000;
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < count; k++) {
            const t = (((seconds * SPARK_SPEED) / length + k / count + index * 0.137) % 1 + 1) % 1;
            const along = t * length;
            const angle = (along / SPARK_TURN) * Math.PI * 2 + (k % 2) * Math.PI;
            const fade = Math.sin(Math.PI * t); // nacen y se apagan en los nodos
            const radius = 3.6 * fade;
            const depth = (Math.sin(angle) + 1) / 2; // 0 atrás, 1 adelante
            const x = from.x + dx * t + nx * Math.cos(angle) * radius;
            const y = from.y + dy * t + ny * Math.cos(angle) * radius;
            glowAt(ctx, x, y, 4 + depth * 6, (0.35 + depth * 0.65) * fade * (strong ? 1 : 0.7));
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
    }
    ctx.restore();
}

function drawIcon(ctx, name, x, y, size, color = '#ffffff') {
    const icon = ICONS[name];
    if (!icon) return;
    if (!pathCache.has(name)) pathCache.set(name, icon.map((part) => new Path2D(part.d)));

    ctx.save();
    ctx.translate(x - size / 2, y - size / 2);
    ctx.scale(size / 24, size / 24);
    ctx.fillStyle = color;
    pathCache.get(name).forEach((path, i) => ctx.fill(path, icon[i].rule));
    ctx.restore();
}

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Lo que entra en el mapa: el nombre hasta los dos puntos, en dos renglones como mucho (el título entero va en el globito). */
const LABEL_LINE = 24;
function shortTitle(title) {
    const head = String(title).split(': ')[0];
    const text = head.length >= 3 ? head : String(title);
    if (text.length <= LABEL_LINE) return [text];
    const words = text.split(' ');
    const lines = [''];
    for (const word of words) {
        const line = lines.at(-1);
        if (line && (line + ' ' + word).length > LABEL_LINE) {
            if (lines.length === 2) {
                lines[1] = `${line}…`;
                return lines;
            }
            lines.push(word);
        } else {
            lines[lines.length - 1] = line ? `${line} ${word}` : word;
        }
    }
    return lines;
}

function measureLabel(ctx, lines, scale, small) {
    const fontSize = (small ? 10 : 12) / scale;
    ctx.font = `${small ? '500' : '600'} ${fontSize}px Inter, sans-serif`;
    const width = Math.max(...lines.map((line) => ctx.measureText(line).width)) + fontSize * 0.9;
    const lineHeight = fontSize * 1.25;
    return { fontSize, width, height: lineHeight * lines.length + fontSize * 0.4, lineHeight };
}

function paintLabel(ctx, lines, x, y, size, dim, scale) {
    const { width, height, lineHeight } = size;
    ctx.fillStyle = 'rgba(5,7,13,0.85)';
    ctx.fillRect(x - width / 2, y - height / 2, width, height);
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1 / scale;
    ctx.strokeRect(x - width / 2, y - height / 2, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = dim ? '#94a3b8' : '#e2e8f0';
    lines.forEach((line, i) => ctx.fillText(line, x, y + (i - (lines.length - 1) / 2) * lineHeight));
}

const boxesTouch = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

function segmentTouchesBox(ax, ay, bx, by, box) {
    const inside = (x, y) => x > box.left && x < box.right && y > box.top && y < box.bottom;
    if (inside(ax, ay) || inside(bx, by)) return true;
    const side = (px, py, qx, qy, rx, ry) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px));
    const corners = [[box.left, box.top], [box.right, box.top], [box.right, box.bottom], [box.left, box.bottom]];
    return corners.some(([cx, cy], i) => {
        const [dx, dy] = corners[(i + 1) % 4];
        return side(ax, ay, bx, by, cx, cy) * side(ax, ay, bx, by, dx, dy) < 0 && side(cx, cy, dx, dy, ax, ay) * side(cx, cy, dx, dy, bx, by) < 0;
    });
}

/**
 * Dibuja una etiqueta. Con `taken` (los rectángulos ya dibujados en este cuadro) se
 * omite si se pisa con otra: al alejar el zoom quedan las más importantes, y al
 * acercarlo aparecen todas. Con `around` (el nodo y lo que hay alrededor) prueba debajo,
 * arriba y a los costados del nodo, y se queda con el primer lugar que no pisa otros
 * nombres, nodos ni líneas. Devuelve si se dibujó.
 */
function drawLabel(ctx, text, x, y, scale, { small = false, dim = false, taken = null, force = false, around = null } = {}) {
    const lines = Array.isArray(text) ? text : [text];
    const size = measureLabel(ctx, lines, scale, small);
    const gap = 2 / scale;
    const boxAt = (cx, cy) => ({ cx, cy, left: cx - size.width / 2 - gap, right: cx + size.width / 2 + gap, top: cy - size.height / 2 - gap, bottom: cy + size.height / 2 + gap });

    let candidates = [boxAt(x, y)];
    if (around) {
        const { node, radius, nodes, links } = around;
        const pad = 4 / scale;
        candidates = [
            boxAt(node.x, node.y + radius + pad + size.height / 2),
            boxAt(node.x, node.y - radius - pad - size.height / 2),
            boxAt(node.x + radius + pad + size.width / 2, node.y),
            boxAt(node.x - radius - pad - size.width / 2, node.y),
        ];
        const hitsNode = (box) =>
            nodes.some((other) => {
                if (other === node || other.parentKey === node.id) return false;
                const r = (other.kind === 'practice' ? RADIUS.practice : (RADIUS[other.type] ?? RADIUS.topic)) + gap;
                const cx = Math.max(box.left, Math.min(other.x, box.right));
                const cy = Math.max(box.top, Math.min(other.y, box.bottom));
                return Math.hypot(other.x - cx, other.y - cy) < r;
            });
        const hitsLine = (box) =>
            links.some((link) => {
                const a = link.source;
                const b = link.target;
                if (typeof a !== 'object' || typeof b !== 'object' || a === node || b === node) return false;
                return segmentTouchesBox(a.x, a.y, b.x, b.y, box);
            });
        const hitsLabel = (box) => (taken ?? []).some((other) => boxesTouch(box, other));
        // Primero un lugar libre de todo; si no hay, uno que solo cruce líneas (el nombre las tapa).
        const free = candidates.find((box) => !hitsLabel(box) && !hitsNode(box) && !hitsLine(box)) ?? candidates.find((box) => !hitsLabel(box) && !hitsNode(box));
        if (free) candidates = [free];
        else if (!force) return false;
    }

    const box = candidates[0];
    if (taken) {
        if (!around && !force && taken.some((other) => boxesTouch(box, other))) return false;
        taken.push(box);
    }
    paintLabel(ctx, lines, box.cx, box.cy, size, dim, scale);
    return true;
}

/** Orden de dibujo (y de prioridad de las etiquetas): el raíz, lo que se puede abrir o se está cursando, jefes y ventanas, el resto. */
function drawPriority(node) {
    if (node.kind === 'practice') return 5;
    if (node.type === 'root') return 0;
    if (['available', 'unlocked'].includes(node.state)) return 1;
    if (['boss', 'window'].includes(node.type)) return 2;
    return node.state === 'locked' ? 4 : 3;
}

/** Color y estilo de un nodo del árbol según su tipo y su estado. */
function nodeStyle(node) {
    // Los temas de una Senda toman su color; jefes y ventanas conservan el propio.
    const base = node.inPath && node.type === 'topic' ? COLORS.path : (COLORS[node.type] ?? COLORS.topic);

    switch (node.state) {
        case 'locked':
            return { fill: COLORS.locked, alpha: 0.75, dashed: false, icon: 'lock' };
        case 'available':
            return { fill: '#0b1326', stroke: base, alpha: 1, dashed: true, icon: null };
        case 'draft':
            return { fill: base, alpha: 0.4, dashed: true, icon: null };
        default: // unlocked, completed, admin
            return { fill: base, alpha: 1, dashed: false, icon: null };
    }
}

function buildGraph(data) {
    const positions = layoutTree(data);
    const pathBranches = new Set(data.branches.filter((branch) => branch.kind === 'path').map((branch) => branch.id));
    const extraBranches = new Set(data.branches.filter((branch) => branch.kind === 'extra').map((branch) => branch.id));
    // Categoría del nombre, para filtrarlo desde el panel de referencias.
    const labelGroup = (node) => {
        if (node.type === 'root') return 'root';
        if (node.type === 'extra' || extraBranches.has(node.branch_id)) return 'extra';
        if (pathBranches.has(node.branch_id)) return 'path';
        if (node.type === 'boss') return 'boss';
        if (node.type === 'window') return 'window';
        return 'trunk';
    };
    const visible = new Set(data.nodes.map((node) => node.id));
    const nodes = [];
    const links = [];

    for (const node of data.nodes) {
        const position = positions.get(node.id) ?? { x: 0, y: 0, angle: 0 };
        nodes.push({ ...node, kind: 'node', id: `n${node.id}`, key: node.id, fx: position.x, fy: position.y, angle: position.angle, inPath: pathBranches.has(node.branch_id), labelGroup: labelGroup(node) });

        if (node.parent_id && visible.has(node.parent_id)) {
            links.push({ source: `n${node.parent_id}`, target: `n${node.id}`, kind: 'trunk', state: node.state });
        }

        // Requisitos extra: línea punteada fina desde cada nodo que también hay que completar.
        for (const required of node.requires ?? []) {
            if (visible.has(required)) links.push({ source: `n${required}`, target: `n${node.id}`, kind: 'requirement', state: node.state });
        }

        const practices = data.practices.filter((practice) => practice.node_id === node.id);
        leafPositions(position, practices.length).forEach((leaf, j) => {
            const practice = practices[j];
            nodes.push({ ...practice, kind: 'practice', id: `p${practice.id}`, key: practice.id, fx: leaf.x, fy: leaf.y, parentKey: `n${node.id}` });
            links.push({ source: `n${node.id}`, target: `p${practice.id}`, kind: 'leaf', status: practice.status, required: practice.required });
        });
    }

    // Lo importante se dibuja primero: así, si las etiquetas se pisan, se ve la suya.
    nodes.sort((a, b) => drawPriority(a) - drawPriority(b));

    return { nodes, links };
}

function practiceColor(practice) {
    if (practice.status && practice.status !== 'admin') return COLORS[practice.status] ?? COLORS.pending;
    return practice.required ? COLORS.required : COLORS.optional;
}

/**
 * Monta el árbol en `element`.
 * options: { editable, onNodeClick(node), onPracticeClick(practice), onNodeMoved(id, x, y) }
 */
export function mountSkillTree(element, data, options = {}) {
    const logo = new Image();
    let logoReady = false;
    if (data.course.logo) {
        logo.onload = () => (logoReady = true);
        logo.src = data.course.logo;
    }

    const graphData = buildGraph(data);
    // Categorías cuyos nombres no se dibujan (el raíz siempre se ve).
    let hiddenLabels = new Set(options.hiddenLabels ?? []);
    // Etiquetas ya dibujadas en el cuadro actual (se vacía antes de cada cuadro).
    let takenLabels = [];

    const graph = new ForceGraph(element)
        .width(element.clientWidth)
        .height(element.clientHeight)
        .backgroundColor('rgba(0,0,0,0)')
        .graphData(graphData)
        .d3Force('charge', null)
        .d3Force('link', null)
        .d3Force('center', null)
        .cooldownTicks(0)
        .autoPauseRedraw(false)
        .enableNodeDrag(Boolean(options.editable))
        .nodeLabel((node) => escapeHtml(node.tooltip ?? node.title))
        .linkColor((link) => {
            if (link.kind === 'requirement') return COLORS.requirement;
            if (link.kind === 'trunk') {
                return ['locked', 'available', 'draft'].includes(link.state) ? 'rgba(100,116,139,0.28)' : 'rgba(100,116,139,0.6)';
            }
            const color = link.status && link.status !== 'admin' ? COLORS[link.status] : link.required ? COLORS.required : COLORS.optional;
            return `${color}b3`;
        })
        .linkWidth((link) => (link.kind === 'trunk' ? 1.6 : 1))
        .linkLineDash((link) => {
            if (link.kind === 'requirement') return [1, 3];
            if (link.kind === 'trunk') return link.state === 'available' ? [4, 3] : null;
            return link.status === 'approved' ? null : [2, 2];
        })
        // "Flujo activo": la corriente por el camino que ya recorrió el alumno (en el admin, todo lo publicado).
        .linkCanvasObjectMode((link) => (link.kind === 'trunk' && CURRENT_STATES.includes(link.state) ? 'after' : undefined))
        .linkCanvasObject((link, ctx, scale) => drawCurrent(link, ctx, scale, (link.seed ??= Math.floor(Math.random() * 1000))))
        .onRenderFramePre(() => (takenLabels = []))
        .nodeCanvasObjectMode(() => 'replace')
        .nodeCanvasObject((node, ctx, scale) => {
            if (node.kind === 'practice') {
                const color = practiceColor(node);
                ctx.beginPath();
                ctx.arc(node.x, node.y, RADIUS.practice, 0, 2 * Math.PI);
                ctx.fillStyle = color;
                ctx.fill();
                drawIcon(ctx, node.mode, node.x, node.y, RADIUS.practice * 1.25);
                if (scale >= LEAF_LABEL_ZOOM) drawLabel(ctx, node.title, node.x, node.y + RADIUS.practice + 12 / scale, scale, { small: true, taken: takenLabels });
                return;
            }

            const radius = RADIUS[node.type] ?? RADIUS.topic;
            const style = nodeStyle(node);

            // Pulso del centro, como el nodo de la provincia en el mapa escolar.
            if (node.type === 'root') {
                const t = (Date.now() % 2200) / 2200;
                ctx.beginPath();
                ctx.arc(node.x, node.y, radius + 3 + t * 14, 0, 2 * Math.PI);
                ctx.strokeStyle = `rgba(34,211,238,${(1 - t) * 0.55})`;
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }

            // Anillo verde de "completado".
            if (node.state === 'completed') {
                ctx.beginPath();
                ctx.arc(node.x, node.y, radius + 3, 0, 2 * Math.PI);
                ctx.strokeStyle = COLORS.approved;
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            ctx.save();
            ctx.globalAlpha = style.alpha;
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);
            ctx.fillStyle = style.fill;
            ctx.fill();
            if (style.dashed || style.stroke) {
                ctx.setLineDash(style.dashed ? [3, 2] : []);
                ctx.strokeStyle = style.stroke ?? style.fill;
                ctx.lineWidth = 1.6;
                ctx.stroke();
                ctx.setLineDash([]);
            }

            if (node.type === 'root') {
                if (logoReady) {
                    ctx.save();
                    ctx.beginPath();
                    ctx.arc(node.x, node.y, radius - 1.5, 0, 2 * Math.PI);
                    ctx.clip();
                    ctx.drawImage(logo, node.x - radius, node.y - radius, radius * 2, radius * 2);
                    ctx.restore();
                } else {
                    ctx.fillStyle = '#0b1326';
                    ctx.font = `700 ${radius * 0.8}px "Space Grotesk", sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(data.course.short, node.x, node.y + 1);
                }
            } else if (style.icon) {
                drawIcon(ctx, style.icon, node.x, node.y, radius, '#94a3b8');
            } else if (node.type === 'boss') {
                drawIcon(ctx, 'boss', node.x, node.y, radius * 1.2, node.state === 'available' ? COLORS.boss : '#ffffff');
            } else if (node.type === 'extra') {
                drawIcon(ctx, 'extra', node.x, node.y, radius * 1.2, node.state === 'available' ? COLORS.extra : '#ffffff');
            } else if (node.type === 'window') {
                drawIcon(ctx, 'window', node.x, node.y, radius * 1.15, node.state === 'available' ? COLORS.window : '#0b1326');
            }
            ctx.restore();

            if (hiddenLabels.has(node.labelGroup)) return;
            const lines = node.labelLines ?? (node.labelLines = shortTitle(node.title));
            const label = node.state === 'available' && node.price_label ? [...lines, node.price_label] : lines;
            drawLabel(ctx, label, node.x, node.y + radius + 12 / scale + 4, scale, {
                dim: node.state === 'locked',
                taken: takenLabels,
                force: node.type === 'root',
                around: { node, radius, nodes: graphData.nodes, links: graphData.links },
            });
        })
        .nodePointerAreaPaint((node, color, ctx) => {
            const radius = node.kind === 'practice' ? RADIUS.practice + 2 : (RADIUS[node.type] ?? RADIUS.topic) + 3;
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();
        })
        .onNodeClick((node) => {
            if (node.kind === 'practice') options.onPracticeClick?.(node);
            else options.onNodeClick?.(node);
        })
        .onNodeDrag((node, translate) => {
            if (node.kind === 'practice') return;
            // Las hojas acompañan a su nodo.
            for (const leaf of graphData.nodes) {
                if (leaf.parentKey === node.id) {
                    leaf.fx += translate.x;
                    leaf.fy += translate.y;
                }
            }
        })
        .onNodeDragEnd((node) => {
            node.fx = node.x;
            node.fy = node.y;
            if (node.kind === 'node') options.onNodeMoved?.(node.key, Math.round(node.x), Math.round(node.y));
        });

    const fit = () => graph.zoomToFit(500, 50);
    setTimeout(fit, 150);

    const observer = new ResizeObserver(() => graph.width(element.clientWidth).height(element.clientHeight));
    observer.observe(element);

    return {
        fit,
        setHiddenLabels(groups) {
            hiddenLabels = new Set(groups);
            graph.zoom(graph.zoom()); // redibuja
        },
        focus(nodeKey) {
            const ids = new Set([`n${nodeKey}`]);
            graphData.nodes.forEach((n) => n.parentKey === `n${nodeKey}` && ids.add(n.id));
            graph.zoomToFit(500, 80, (n) => ids.has(n.id));
        },
        destroy() {
            observer.disconnect();
            graph._destructor?.();
            element.replaceChildren();
        },
    };
}
