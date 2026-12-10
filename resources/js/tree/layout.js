// Posiciones del árbol "estilo Path of Exile": el raíz en el centro y cada rama
// sale en su propio sector (o, si las ramas van una detrás de otra, en espiral), con sus nodos en orden hacia afuera. Las Sendas no
// tienen sector: brotan del nodo del que dependen, abiertas hacia un costado.
// Las hojas (prácticas) se abren a los costados de su nodo. Es determinista: el
// árbol se ve siempre igual. Si el docente movió un nodo, se respeta su pos_x/pos_y.

const FIRST_RING = 120;
const STEP = 100;
const PATH_STEP = 90;
// Separación (en píxeles de arco) entre nodos hermanos a la misma distancia: deja lugar a las etiquetas.
const SIBLING_GAP = 190;
const LEAF_DISTANCE = 34;
// Espiral: distancia entre nodos seguidos y entre una vuelta y la siguiente.
const SPIRAL_STEP = 130;
const ARM_GAP = 240;
const SIBLING_OFFSET = 70;

export function layoutTree(data) {
    const positions = new Map();
    const root = data.nodes.find((node) => node.type === 'root');
    if (root) {
        positions.set(root.id, { x: 0, y: 0, angle: -Math.PI / 2 });
    }

    // Grupos: ramas en orden (los extras al final) y los nodos sin rama.
    const groups = data.branches
        .slice()
        .sort((a, b) => Number(a.is_extra) - Number(b.is_extra) || a.position - b.position)
        .map((branch) => ({ key: branch.id, path: branch.kind === 'path', nodes: [] }));
    const loose = { key: 'none', nodes: [] };

    for (const node of data.nodes) {
        if (node.type === 'root') continue;
        (groups.find((group) => group.key === node.branch_id) ?? loose).nodes.push(node);
    }
    if (loose.nodes.length) groups.push(loose);

    // Profundidad = pasos desde el raíz siguiendo los requisitos. Una rama que
    // continúa a otra (Control después del jefe de Fundamentos) queda más afuera.
    const byId = new Map(data.nodes.map((node) => [node.id, node]));
    const depthOf = (node, seen = new Set()) => {
        if (!node || node.type === 'root' || seen.has(node.id)) return 0;
        seen.add(node.id);
        return 1 + depthOf(byId.get(node.parent_id), seen);
    };

    const sproutOf = (group) => {
        const ids = new Set(group.nodes.map((node) => node.id));
        const entry = group.nodes.find((node) => !ids.has(node.parent_id));
        return entry ? byId.get(entry.parent_id) : null;
    };
    // Una Senda sin nodo de origen visible se dibuja como una rama más.
    const paths = groups.filter((group) => group.path && group.nodes.length && sproutOf(group));
    const active = groups.filter((group) => group.nodes.length && !paths.includes(group));

    // Ramas que siguen a otra (Objetos después del jefe de Fundamentos). Si las hay, el
    // tronco se dibuja en espiral: cada rama sale pegada a la anterior y los nodos quedan
    // a la misma distancia entre sí. Si todas salen del raíz, abanico por sectores.
    const owner = new Map(active.flatMap((group) => group.nodes.map((node) => [node.id, group])));
    const chained = active.filter((group) => owner.has(sproutOf(group)?.id));

    // Brotes: nodos del tronco que no siguen el camino principal (extras de costado).
    const sideShoots = [];
    if (chained.length) {
        placeSpiral(active, chained, depthOf, sproutOf, positions, paths, sideShoots, byId);
    } else {
        placeSectors(active, depthOf, positions);
    }

    // Sendas y brotes: desde su nodo de origen, hacia el lado con más lugar libre. Si una
    // brota de otra, espera a que esa tenga lugar.
    const shoots = [
        ...sideShoots,
        ...paths.map((group) => ({ sprout: sproutOf(group), nodes: group.nodes, path: true })),
    ];
    const perSprout = new Map();
    let pending = shoots;
    while (pending.length) {
        const ready = pending.filter((shoot) => positions.has(shoot.sprout.id));
        if (!ready.length) break;
        for (const shoot of ready) {
            const k = perSprout.get(shoot.sprout.id) ?? 0;
            perSprout.set(shoot.sprout.id, k + 1);
            placeShoot(shoot, k, depthOf, positions, byId);
        }
        pending = pending.filter((shoot) => !ready.includes(shoot));
    }

    // Posiciones retocadas a mano desde el admin.
    for (const node of data.nodes) {
        if (node.pos_x !== null && node.pos_y !== null) {
            const x = Number(node.pos_x);
            const y = Number(node.pos_y);
            positions.set(node.id, { x, y, angle: Math.atan2(y, x) });
        }
    }

    return positions;
}

const byDepthOf = (nodes, depthOf) => {
    const byDepth = new Map();
    nodes
        .slice()
        .sort((a, b) => depthOf(a) - depthOf(b) || a.position - b.position || a.id - b.id)
        .forEach((node) => {
            const depth = Math.max(depthOf(node), 1);
            byDepth.set(depth, [...(byDepth.get(depth) ?? []), node]);
        });
    return byDepth;
};

/** Cada rama en su sector, con los nodos hacia afuera según la distancia al raíz. */
function placeSectors(active, depthOf, positions) {
    const sector = (2 * Math.PI) / Math.max(active.length, 1);

    active.forEach((group, index) => {
        const angle = -Math.PI / 2 + index * sector;

        for (const [depth, siblings] of byDepthOf(group.nodes, depthOf)) {
            const radius = FIRST_RING + (depth - 1) * STEP;
            // Hermanos a la misma distancia: se abren en abanico dentro del sector.
            const spread = Math.min(sector * 0.8, (siblings.length - 1) * (SIBLING_GAP / radius));
            siblings.forEach((node, k) => {
                const offset = siblings.length === 1 ? 0 : -spread / 2 + (spread * k) / (siblings.length - 1);
                // Un vaivén chico para que no quede rígido, en píxeles (en ángulo crecería con el radio
                // y en cursos largos las etiquetas se pisarían).
                const sway = (Math.sin(depth * 1.7) * Math.min(18, radius * Math.min(0.1, sector / 8))) / radius;
                const nodeAngle = angle + offset + sway;
                positions.set(node.id, { x: Math.cos(nodeAngle) * radius, y: Math.sin(nodeAngle) * radius, angle: nodeAngle });
            });
        }
    });
}

/**
 * Tronco en espiral: cada rama que sale del raíz empieza un brazo, y las que siguen
 * al último nodo de un brazo lo continúan. Una rama que sale de un nodo del medio
 * brota de costado, como una Senda (se agrega a `paths`).
 */
function placeSpiral(active, chained, depthOf, sproutOf, positions, paths, sideShoots, byId) {
    const arms = active.filter((group) => !chained.includes(group)).map((group) => [group]);
    const tail = (group) => group.nodes.reduce((last, node) => (depthOf(node) >= depthOf(last) ? node : last));

    let pending = chained.slice();
    let grew = true;
    while (pending.length && grew) {
        grew = false;
        for (const group of pending.slice()) {
            const arm = arms.find((candidate) => tail(candidate.at(-1)).id === sproutOf(group).id);
            if (arm) {
                arm.push(group);
                pending = pending.filter((other) => other !== group);
                grew = true;
            }
        }
    }
    for (const group of pending) {
        group.path = true;
        paths.push(group);
    }

    // Espiral de Arquímedes: entre vuelta y vuelta queda siempre ARM_GAP (repartido entre los brazos).
    const b = (ARM_GAP * Math.max(arms.length, 1)) / (2 * Math.PI);

    arms.forEach((arm, index) => {
        const start = -Math.PI / 2 + (index * 2 * Math.PI) / arms.length;
        let phi = 0;
        let radius = FIRST_RING;

        // El camino principal del brazo (del último nodo hacia atrás) va en la espiral; lo que
        // cuelga de costado (extras, ramitas) brota después hacia donde haya lugar.
        const armNodes = arm.flatMap((group) => group.nodes);
        const inArm = new Set(armNodes.map((node) => node.id));
        const spine = new Set();
        for (let node = tail(arm.at(-1)); node && inArm.has(node.id); node = byId.get(node.parent_id)) spine.add(node.id);
        const loose = armNodes.filter((node) => !spine.has(node.id));
        const looseIds = new Set(loose.map((node) => node.id));
        const top = (node) => (looseIds.has(node.parent_id) ? top(byId.get(node.parent_id)) : node);
        const bySprout = new Map();
        for (const node of loose) {
            const head = top(node);
            if (!bySprout.has(head.id)) bySprout.set(head.id, { sprout: byId.get(head.parent_id), nodes: [] });
            bySprout.get(head.id).nodes.push(node);
        }
        sideShoots.push(...[...bySprout.values()].filter((shoot) => shoot.sprout));

        [...byDepthOf(armNodes.filter((node) => spine.has(node.id)), depthOf).values()].forEach((siblings, slot) => {
            if (slot > 0) {
                phi += SPIRAL_STEP / Math.hypot(radius, b);
                radius = FIRST_RING + b * phi;
            }
            const theta = start + phi;
            // Dirección del camino en ese punto: las hojas se abren a sus costados.
            const heading = Math.atan2(b * Math.sin(theta) + radius * Math.cos(theta), b * Math.cos(theta) - radius * Math.sin(theta));
            siblings.forEach((node, k) => {
                const r = radius + (k - (siblings.length - 1) / 2) * SIBLING_OFFSET;
                positions.set(node.id, { x: Math.cos(theta) * r, y: Math.sin(theta) * r, angle: heading, out: theta });
            });
        });
    });
}

// Distancia de un punto a un segmento.
function segmentDistance(p, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

function segmentsCross(a, b, c, d) {
    const side = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
    return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

// Lugar libre que se busca alrededor de un brote (más que esto ya alcanza para los nombres).
const ENOUGH_ROOM = 150;
const DIRECTIONS = 72;

/**
 * Ubica una Senda o un brote: prueba direcciones alrededor de su nodo de origen y se queda
 * con la que deja más lugar libre (sin pisar nodos ni cruzar líneas), y entre las que tienen
 * lugar de sobra, con la más cercana a la de siempre (en diagonal hacia afuera, alternando lados).
 */
function placeShoot(shoot, k, depthOf, positions, byId) {
    const sprout = shoot.sprout;
    const base = positions.get(sprout.id);
    const step = base.out === undefined ? PATH_STEP : SPIRAL_STEP;
    const side = k % 2 === 0 ? 1 : -1;
    const preferred = (base.out ?? base.angle) + side * (1.0 + 0.4 * Math.floor(k / 2));
    const outward = Math.atan2(base.y, base.x);

    const byDepth = new Map();
    shoot.nodes
        .slice()
        .sort((a, b) => depthOf(a) - depthOf(b) || a.position - b.position || a.id - b.id)
        .forEach((node) => {
            const depth = Math.max(depthOf(node) - depthOf(sprout), 1);
            byDepth.set(depth, [...(byDepth.get(depth) ?? []), node]);
        });

    // Lo ya dibujado: nodos y líneas (cada nodo con su padre).
    const points = [...positions.entries()].map(([id, p]) => ({ id, x: p.x, y: p.y }));
    const segments = [];
    for (const [id, p] of positions) {
        const parent = byId.get(byId.get(id)?.parent_id);
        if (parent && positions.has(parent.id)) segments.push({ a: positions.get(parent.id), b: p, ends: [parent.id, id] });
    }

    // `reach`: si cerca no hay lugar, el brote puede arrancar más lejos de su nodo.
    const geometry = (direction, reach) => {
        const placed = new Map();
        for (const [depth, siblings] of byDepth) {
            siblings.forEach((node, j) => {
                const offset = (j - (siblings.length - 1) / 2) * 55;
                const along = step * (depth + reach);
                placed.set(node.id, {
                    x: base.x + Math.cos(direction) * along + Math.cos(direction + Math.PI / 2) * offset,
                    y: base.y + Math.sin(direction) * along + Math.sin(direction + Math.PI / 2) * offset,
                    angle: direction,
                });
            });
        }
        return placed;
    };

    const room = (placed) => {
        let free = Infinity;
        const own = [];
        for (const node of shoot.nodes) {
            const p = placed.get(node.id);
            const parent = placed.get(node.parent_id) ?? (node.parent_id === sprout.id ? base : null);
            if (parent) own.push({ a: parent, b: p, fromSprout: parent === base });
            for (const q of points) free = Math.min(free, Math.hypot(p.x - q.x, p.y - q.y));
            for (const s of segments) free = Math.min(free, segmentDistance(p, s.a, s.b));
        }
        // Cada cruce con una línea ya dibujada pesa mucho: si no queda otra (una Senda que sale
        // de una vuelta de adentro de la espiral), se elige la que cruza menos.
        let crossings = 0;
        for (const line of own) {
            for (const q of points) if (q.id !== sprout.id) free = Math.min(free, segmentDistance(q, line.a, line.b));
            for (const s of segments) {
                if (line.fromSprout && s.ends.includes(sprout.id)) continue;
                if (segmentsCross(line.a, line.b, s.a, s.b)) crossings++;
            }
        }
        return Math.min(free, ENOUGH_ROOM) - 150 * crossings;
    };

    let best = null;
    for (const reach of [0, 0.6, 1.2]) {
        for (let i = 0; i < DIRECTIONS; i++) {
            const direction = preferred + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * ((2 * Math.PI) / DIRECTIONS);
            const placed = geometry(direction, reach);
            const turn = Math.abs(Math.atan2(Math.sin(direction - preferred), Math.cos(direction - preferred)));
            // Hacia el centro se mete entre las vueltas del tronco: se evita salvo que no haya otra.
            const inward = Math.max(0, -Math.cos(direction - outward));
            const score = room(placed) - 25 * turn - 40 * reach - 60 * inward;
            if (!best || score > best.score) best = { score, placed };
        }
    }
    for (const [id, p] of best.placed) positions.set(id, p);
}

/** Hojas a los costados del nodo (perpendiculares a su rama), alternando lados. */
export function leafPositions(nodePosition, count) {
    const { x, y, angle } = nodePosition;
    const result = [];

    for (let j = 0; j < count; j++) {
        const side = j % 2 === 0 ? 1 : -1;
        const row = Math.floor(j / 2);
        const spread = (Math.PI / 2) * side + (row - 0.5) * 0.55 * side;
        const leafAngle = angle + spread;
        const distance = LEAF_DISTANCE + row * 6;
        result.push({ x: x + Math.cos(leafAngle) * distance, y: y + Math.sin(leafAngle) * distance });
    }

    return result;
}
