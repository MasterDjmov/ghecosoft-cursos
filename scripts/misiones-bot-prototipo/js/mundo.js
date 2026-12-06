'use strict';
// Reglas del mundo del bot (D131) y los dos generadores: el libre (con semilla) y el que arma el nivel a partir del código de una
// micro-misión. Las mismas reglas valen para la revisión, para probar con las flechas y para correr el código.

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // 0: +x (abajo-der.), 1: +y (abajo-izq.), 2: −x (arriba-izq.), 3: −y (arriba-der.)
const ALTURA_MAX = 3;
const OBJETOS = {
  puente: { nombre: 'el puente', img: 'puente' },
  mineral: { nombre: 'el mineral', img: 'mineral', junta: true },
  cristal: { nombre: 'el cristal', img: 'cristal', junta: true },
  cofre: { nombre: 'el cofre', img: 'cofre' },
  rocas: { nombre: 'unas rocas', img: 'rocas', bloquea: true, adorno: true },
  yunque: { nombre: 'un yunque', img: 'yunque', bloquea: true, adorno: true },
  'arbol-seco': { nombre: 'un árbol seco', img: 'arbol-seco', bloquea: true, adorno: true },
  arbol: { nombre: 'un árbol', img: 'arbol', bloquea: true, adorno: true },
  pino: { nombre: 'un pino', img: 'pino', bloquea: true, adorno: true },
  barril: { nombre: 'un barril', img: 'barril', bloquea: true, adorno: true },
  cajon: { nombre: 'un cajón', img: 'cajon', bloquea: true, adorno: true },
  columna: { nombre: 'una columna', img: 'columna', bloquea: true, adorno: true },
};
const ADORNOS_FORJAS = ['rocas', 'rocas', 'yunque', 'arbol-seco', 'arbol-seco', 'barril', 'cajon', 'columna'];

const clave = (x, y) => x + ',' + y;
const desclave = (k) => k.split(',').map(Number);
function mulberry32(a) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ── El nivel: { n, semilla, terreno[y][x] ('piso' | 'lava' | 'hueco'), altura[y][x] (0..3), objetos { 'x,y': { tipo, eje?, espejo? } },
//    inicio { x, y, dir }, meta { x, y }, mision? (id de la micro-misión), codigo? (su versión de juego en C) }
function nivelVacio(n, semilla) {
  return { n, semilla, terreno: Array.from({ length: n }, () => Array(n).fill('piso')), altura: Array.from({ length: n }, () => Array(n).fill(0)), objetos: {}, inicio: null, meta: null };
}
const dentroDe = (L, x, y) => x >= 0 && y >= 0 && x < L.n && y < L.n;
const terrenoDe = (L, x, y) => (dentroDe(L, x, y) ? L.terreno[y][x] : 'afuera');
const alturaDe = (L, x, y) => (dentroDe(L, x, y) && L.altura ? L.altura[y][x] : 0);
const objetoDe = (L, x, y) => L.objetos[clave(x, y)] || null;

// Un paso de (x, y) a la casilla vecina: { ok, tipo: 'avanzar' | 'saltar' } o { ok: false, motivo }.
// La lava no se pisa salvo por un puente, y el puente se cruza solo a lo largo de su eje; se sube o baja de a un escalón.
function paso(L, x, y, nx, ny) {
  const t = terrenoDe(L, nx, ny);
  if (t === 'afuera' || t === 'hueco') return { ok: false, motivo: 'Adelante no hay piso.' };
  const eje = nx !== x ? 'x' : 'y';
  const o = objetoDe(L, nx, ny), aqui = objetoDe(L, x, y);
  if (aqui && aqui.tipo === 'puente' && aqui.eje !== eje) return { ok: false, motivo: 'Del puente se baja por las puntas, no por el costado.' };
  if (t === 'lava' && !(o && o.tipo === 'puente')) return { ok: false, motivo: 'Adelante hay lava.' };
  if (t === 'lava' && o.eje !== eje) return { ok: false, motivo: 'El puente se cruza de punta a punta, no de costado.' };
  if (o && OBJETOS[o.tipo].bloquea) return { ok: false, motivo: `Adelante hay ${OBJETOS[o.tipo].nombre}.` };
  const dh = alturaDe(L, nx, ny) - alturaDe(L, x, y);
  if (dh === 0) return { ok: true, tipo: 'avanzar' };
  if (Math.abs(dh) === 1) return { ok: true, tipo: 'saltar' };
  return { ok: false, motivo: 'Es muy alto para saltar: se sube de a un escalón.' };
}

function alcanzables(L) {
  const vistos = new Set();
  if (!L.inicio) return vistos;
  const cola = [[L.inicio.x, L.inicio.y]];
  vistos.add(clave(L.inicio.x, L.inicio.y));
  while (cola.length) {
    const [x, y] = cola.shift();
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (!vistos.has(clave(nx, ny)) && paso(L, x, y, nx, ny).ok) { vistos.add(clave(nx, ny)); cola.push([nx, ny]); }
    }
  }
  return vistos;
}

// ── El bot corriendo un programa sobre un nivel ya armado. Guarda la traza para animarlo.
function mundoReal(L) {
  const s = { x: L.inicio.x, y: L.inicio.y, dir: L.inicio.dir, juntados: new Set(), traza: [] };
  const anotar = (accion, linea) => s.traza.push({ x: s.x, y: s.y, dir: s.dir, accion, linea, juntados: new Set(s.juntados) });
  const delante = () => [s.x + DIRS[s.dir][0], s.y + DIRS[s.dir][1]];
  const quedaJunta = (x, y) => { const o = objetoDe(L, x, y); return !!(o && OBJETOS[o.tipo].junta && !s.juntados.has(clave(x, y))); };
  anotar('inicio', 0);
  const mover = (cual, linea) => {
    const [nx, ny] = delante();
    const r = paso(L, s.x, s.y, nx, ny);
    if (!r.ok) throw new ErrorC(r.motivo, linea);
    if (r.tipo !== cual) throw new ErrorC(cual === 'avanzar' ? 'Adelante hay un escalón: para subir o bajar se usa saltar().' : 'Adelante está a la misma altura: alcanza con avanzar().', linea);
    s.x = nx; s.y = ny; anotar(cual, linea);
  };
  s.mundo = {
    avanzar: (l) => mover('avanzar', l),
    saltar: (l) => mover('saltar', l),
    girar_derecha: (l) => { s.dir = (s.dir + 1) % 4; anotar('girar', l); },
    girar_izquierda: (l) => { s.dir = (s.dir + 3) % 4; anotar('girar', l); },
    juntar: (l) => { if (!quedaJunta(s.x, s.y)) throw new ErrorC('Acá no hay nada para juntar.', l); s.juntados.add(clave(s.x, s.y)); anotar('juntar', l); },
    hay_camino: () => { const [nx, ny] = delante(); const r = paso(L, s.x, s.y, nx, ny); return r.ok && r.tipo === 'avanzar'; },
    hay_escalon: () => { const [nx, ny] = delante(); const r = paso(L, s.x, s.y, nx, ny); return r.ok && r.tipo === 'saltar' && alturaDe(L, nx, ny) > alturaDe(L, s.x, s.y); },
    hay_lava: () => { const [nx, ny] = delante(); return terrenoDe(L, nx, ny) === 'lava' && !objetoDe(L, nx, ny); },
    hay_mineral: () => quedaJunta(s.x, s.y),
  };
  return s;
}

// Corre el código de la misión sobre el nivel: { ok, error?, linea?, estado }.
function probarCodigo(L, codigo) {
  const s = mundoReal(L);
  try {
    correrC(codigo, s.mundo);
  } catch (e) {
    if (!(e instanceof ErrorC)) throw e;
    return { ok: false, error: e.message, linea: e.linea, estado: s };
  }
  const faltan = Object.entries(L.objetos).filter(([k, o]) => OBJETOS[o.tipo].junta && !s.juntados.has(k)).length;
  if (L.meta && (s.x !== L.meta.x || s.y !== L.meta.y)) return { ok: false, error: 'El programa termina y el bot no está en la meta.', estado: s };
  if (faltan) return { ok: false, error: `El programa termina y quedan ${faltan} para juntar.`, estado: s };
  return { ok: true, estado: s };
}

// ── Revisión: los problemas del nivel, cada uno con su casilla si la tiene.
function revisarNivel(L) {
  const p = [];
  if (!L.inicio) p.push({ texto: 'Falta el inicio del bot.' });
  else if (terrenoDe(L, L.inicio.x, L.inicio.y) !== 'piso') p.push({ texto: 'El bot arranca sobre algo que no es piso.', x: L.inicio.x, y: L.inicio.y });
  if (!L.meta) p.push({ texto: 'Falta la meta (el cofre o el final del código).' });
  const esLava = (x, y) => terrenoDe(L, x, y) === 'lava';
  for (let y = 0; y < L.n; y++) for (let x = 0; x < L.n; x++) if (esLava(x, y) && alturaDe(L, x, y) > 0) p.push({ texto: `La lava de (${x}, ${y}) está en alto: la lava va siempre abajo.`, x, y });
  for (const [k, o] of Object.entries(L.objetos)) {
    const [x, y] = desclave(k);
    const t = terrenoDe(L, x, y);
    if (o.tipo === 'puente') {
      if (t !== 'lava') { p.push({ texto: `El puente de (${x}, ${y}) no está sobre lava.`, x, y }); continue; }
      const [ax, ay] = o.eje === 'x' ? [1, 0] : [0, 1];
      const costados = !esLava(x - ax, y - ay) && !esLava(x + ax, y + ay);
      const rio = esLava(x - ay, y - ax) || esLava(x + ay, y + ax);
      if (!costados || !rio) p.push({ texto: `El puente de (${x}, ${y}) no cruza el río (va a lo largo o está en una curva). Giralo con R o movelo.`, x, y });
    } else if (t !== 'piso') p.push({ texto: `${cap(OBJETOS[o.tipo].nombre)} de (${x}, ${y}) no está sobre piso.`, x, y });
  }
  if (L.codigo) {
    // con código: manda la solución de la micro-misión
    if (L.inicio && L.meta) {
      let r;
      try { r = probarCodigo(L, L.codigo); } catch (e) { r = { ok: false, error: e.message, estado: null }; }
      if (!r.ok) {
        const s = r.estado;
        p.push({ texto: `La solución de ${L.mision || 'la misión'} ya no resuelve el nivel: ${r.error}${r.linea ? ` (línea ${r.linea})` : ''}`, x: s ? s.x : undefined, y: s ? s.y : undefined });
      }
    }
  } else if (L.inicio) {
    const llega = alcanzables(L);
    if (L.meta && !llega.has(clave(L.meta.x, L.meta.y))) p.push({ texto: 'El bot no llega a la meta.', x: L.meta.x, y: L.meta.y });
    for (const [k, o] of Object.entries(L.objetos)) if (OBJETOS[o.tipo].junta && !llega.has(k)) { const [x, y] = desclave(k); p.push({ texto: `El bot no llega a ${OBJETOS[o.tipo].nombre} de (${x}, ${y}).`, x, y }); }
  }
  return p;
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ── Generador libre: un río de lava que cruza el tablero, puentes cruzados al río, una meseta con escalones,
// el bot de un lado y el cofre del otro, adornos y cosas para juntar. Si algo queda sin llegar, prueba la semilla siguiente.
function generarLibre(semilla, n) {
  for (let intento = 0; intento < 80; intento++, semilla++) {
    const r = mulberry32(semilla);
    const ent = (a, b) => a + Math.floor(r() * (b - a + 1));
    const flujoY = r() < 0.5;
    const aXY = (a, b) => (flujoY ? [b, a] : [a, b]);
    const L = nivelVacio(n, semilla);
    let b = ent(2, n - 3), dobloAntes = false;
    const cauce = [];
    for (let a = 0; a < n; a++) {
      cauce.push([a, b]);
      if (dobloAntes) { dobloAntes = false; continue; } // sin doblar dos filas seguidas: si no, el río hace un anillo
      if (a > 0 && a < n - 1 && r() < 0.4) {
        const nb = Math.max(1, Math.min(n - 2, b + (r() < 0.5 ? -1 : 1)));
        if (nb !== b) { b = nb; cauce.push([a, b]); dobloAntes = true; }
      }
    }
    for (const [a, bb] of cauce) { const [x, y] = aXY(a, bb); L.terreno[y][x] = 'lava'; }
    const esLava = (x, y) => terrenoDe(L, x, y) === 'lava';
    const rectos = cauce.map(([a, bb]) => aXY(a, bb)).filter(([x, y]) =>
      flujoY ? (!esLava(x - 1, y) && !esLava(x + 1, y) && esLava(x, y - 1) && esLava(x, y + 1)) : (!esLava(x, y - 1) && !esLava(x, y + 1) && esLava(x - 1, y) && esLava(x + 1, y)));
    if (!rectos.length) continue;
    for (let k = 0, cuantos = n >= 8 && r() < 0.6 ? 2 : 1; k < cuantos && rectos.length; k++) {
      const [x, y] = rectos.splice(Math.floor(r() * rectos.length), 1)[0];
      L.objetos[clave(x, y)] = { tipo: 'puente', eje: flujoY ? 'x' : 'y' };
      for (let i = rectos.length - 1; i >= 0; i--) if (Math.abs(rectos[i][0] - x) + Math.abs(rectos[i][1] - y) < 3) rectos.splice(i, 1);
    }
    // una meseta de un lado del río (altura 1, con el centro a 2 si es grande), lejos del agua
    const lado = r() < 0.5 ? 0 : 1;
    const enLado = (bb) => (lado === 0 ? bb <= Math.min(...cauce.map(c => c[1])) - 2 : bb >= Math.max(...cauce.map(c => c[1])) + 2);
    const a0 = ent(0, n - 4), largo = ent(3, Math.min(5, n - a0));
    for (let a = a0; a < a0 + largo; a++) for (let bb = 0; bb < n; bb++) if (enLado(bb)) {
      const [x, y] = aXY(a, bb);
      const borde = a === a0 || a === a0 + largo - 1 || bb === 0 || bb === n - 1;
      L.altura[y][x] = !borde && largo >= 4 && r() < 0.7 ? 2 : 1;
    }
    // el bot en la orilla b = 0 y el cofre en la b = n − 1
    const [ix, iy] = aXY(ent(0, n - 1), 0);
    L.inicio = { x: ix, y: iy, dir: flujoY ? 0 : 1 };
    const [mx, my] = aXY(ent(0, n - 1), n - 1);
    L.objetos[clave(mx, my)] = { tipo: 'cofre' };
    L.meta = { x: mx, y: my };
    const libres = () => {
      const c = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (L.terreno[y][x] === 'piso' && !L.objetos[clave(x, y)] && !(x === ix && y === iy)) c.push([x, y]);
      return c;
    };
    const poner = (tipo, cant) => { for (let k = 0; k < cant; k++) { const c = libres(); if (!c.length) return; const [x, y] = c[Math.floor(r() * c.length)]; L.objetos[clave(x, y)] = { tipo, espejo: r() < 0.5 }; } };
    for (let k = 0, cant = Math.round(n * n * 0.12); k < cant; k++) poner(ADORNOS_FORJAS[Math.floor(r() * ADORNOS_FORJAS.length)], 1);
    poner('mineral', ent(1, 2));
    poner('cristal', 1);
    if (revisarNivel(L).length === 0) return L;
  }
  return null;
}

// ── Generador desde el código: corre la solución de la micro-misión en un mundo que todavía no existe.
// Cada vez que el bot pisa una casilla o pregunta algo (hay_camino, hay_lava…), la respuesta queda anotada como una regla
// de esa casilla; si el bot pregunta algo no decidido, el generador lo decide al azar dentro de los límites de la misión
// (por ejemplo, cuántas veces da la vuelta un while). Al final, el nivel se arma respetando esas reglas, se adorna lo que
// el código nunca miró y se comprueba corriendo la solución de nuevo sobre el nivel terminado.
class Contradiccion extends Error {}

function construirDesdeCodigo(codigo, opc, semilla) {
  const r = mulberry32(semilla);
  const reglas = new Map(); // 'x,y' → { tipo: 'camino' | 'bloqueo' | 'lava', alt, eje? }
  const minerales = new Map(); // 'x,y' → true (hay) / false (seguro que no hay)
  const juntados = new Set();
  const cuenta = { camino: 0, escalon: 0 };
  const s = { x: 0, y: 0, dir: 0, alt: 0 };
  reglas.set(clave(0, 0), { tipo: 'camino', alt: 0 });
  const delante = () => [s.x + DIRS[s.dir][0], s.y + DIRS[s.dir][1]];
  const fijar = (k, regla) => {
    const ya = reglas.get(k);
    if (!ya) { reglas.set(k, regla); return regla; }
    if (ya.tipo !== regla.tipo || (regla.tipo === 'camino' && ya.alt !== regla.alt)) throw new Contradiccion();
    return ya;
  };
  const decidir = (cual, min, max, prob) => { cuenta[cual]++; return cuenta[cual] <= min ? true : cuenta[cual] > max ? false : r() < prob; };
  const mundo = {
    avanzar: () => { const [nx, ny] = delante(); fijar(clave(nx, ny), { tipo: 'camino', alt: s.alt }); s.x = nx; s.y = ny; },
    saltar: () => {
      const [nx, ny] = delante(), ya = reglas.get(clave(nx, ny));
      let alt;
      if (ya) { if (ya.tipo !== 'camino' || Math.abs(ya.alt - s.alt) !== 1) throw new Contradiccion(); alt = ya.alt; }
      else { alt = s.alt < ALTURA_MAX && (s.alt === 0 || r() < 0.75) ? s.alt + 1 : s.alt - 1; reglas.set(clave(nx, ny), { tipo: 'camino', alt }); }
      s.x = nx; s.y = ny; s.alt = alt;
    },
    girar_derecha: () => { s.dir = (s.dir + 1) % 4; },
    girar_izquierda: () => { s.dir = (s.dir + 3) % 4; },
    juntar: () => {
      const k = clave(s.x, s.y);
      if (minerales.get(k) === false || juntados.has(k)) throw new Contradiccion();
      minerales.set(k, true); juntados.add(k);
    },
    hay_camino: () => {
      const [nx, ny] = delante(), k = clave(nx, ny), ya = reglas.get(k);
      if (ya) return ya.tipo === 'camino' && ya.alt === s.alt;
      const v = decidir('camino', opc.minCamino ?? 0, opc.maxCamino ?? 6, opc.pCamino ?? 0.75);
      fijar(k, v ? { tipo: 'camino', alt: s.alt } : { tipo: 'bloqueo', alt: s.alt });
      return v;
    },
    hay_escalon: () => {
      const [nx, ny] = delante(), k = clave(nx, ny), ya = reglas.get(k);
      if (ya) return ya.tipo === 'camino' && ya.alt === s.alt + 1;
      const v = s.alt < ALTURA_MAX && decidir('escalon', opc.minEscalon ?? 0, opc.maxEscalon ?? ALTURA_MAX, opc.pEscalon ?? 0.7);
      fijar(k, v ? { tipo: 'camino', alt: s.alt + 1 } : { tipo: 'bloqueo', alt: s.alt });
      return v;
    },
    hay_lava: () => {
      const [nx, ny] = delante(), k = clave(nx, ny), ya = reglas.get(k);
      if (ya) return ya.tipo === 'lava';
      const v = s.alt === 0 && r() < (opc.pLava ?? 0.5);
      fijar(k, v ? { tipo: 'lava', alt: 0, eje: s.dir % 2 === 0 ? 'y' : 'x' } : { tipo: 'camino', alt: s.alt });
      return v;
    },
    hay_mineral: () => {
      const k = clave(s.x, s.y);
      if (minerales.has(k)) return minerales.get(k) && !juntados.has(k);
      const v = r() < (opc.pMineral ?? 0.6);
      minerales.set(k, v);
      return v;
    },
  };
  correrC(codigo, mundo);
  return { reglas, minerales, fin: { x: s.x, y: s.y } };
}

function generarDesdeCodigo(mision, semilla, maxIntentos = 80) {
  let ultimoError = null;
  for (let intento = 0; intento < maxIntentos; intento++, semilla++) {
    const r = mulberry32(semilla * 7919 + 13);
    let c;
    try { c = construirDesdeCodigo(mision.codigo, mision.opciones || {}, semilla); }
    catch (e) {
      if (e instanceof Contradiccion) continue; // esa combinación de respuestas no se puede dibujar: otra semilla
      throw e; // error del código (sintaxis, Bucle Eterno…): se muestra
    }
    // tamaño: lo que usó el código, con un margen
    const xs = [...c.reglas.keys()].map(k => desclave(k)[0]), ys = [...c.reglas.keys()].map(k => desclave(k)[1]);
    const ancho = Math.max(...xs) - Math.min(...xs) + 1, alto = Math.max(...ys) - Math.min(...ys) + 1;
    const n = Math.max(6, ancho + 2, alto + 2);
    if (n > 12) { ultimoError = 'El recorrido no entra en un tablero de 12 × 12.'; continue; }
    const dx = Math.floor((n - ancho) / 2) - Math.min(...xs), dy = Math.floor((n - alto) / 2) - Math.min(...ys);
    const L = nivelVacio(n, semilla);
    L.mision = mision.id; L.codigo = mision.codigo;
    const fijas = new Set();
    for (const [k, regla] of c.reglas) {
      const [x0, y0] = desclave(k), x = x0 + dx, y = y0 + dy;
      fijas.add(clave(x, y));
      L.altura[y][x] = regla.alt;
      if (regla.tipo === 'lava') L.terreno[y][x] = 'lava';
      if (regla.tipo === 'bloqueo') L.objetos[clave(x, y)] = { tipo: ADORNOS_FORJAS[Math.floor(r() * ADORNOS_FORJAS.length)], espejo: r() < 0.5 };
    }
    for (const [k, hay] of c.minerales) if (hay) { const [x0, y0] = desclave(k); L.objetos[clave(x0 + dx, y0 + dy)] = { tipo: 'mineral', espejo: r() < 0.5 }; }
    // la lava que el código vio se estira de través hasta el borde, como un río, por las casillas que el código no miró
    for (const [k, regla] of c.reglas) if (regla.tipo === 'lava') {
      const [x0, y0] = desclave(k);
      const [ax, ay] = regla.eje === 'x' ? [1, 0] : [0, 1];
      for (const sg of [1, -1]) for (let i = 1; ; i++) {
        const x = x0 + dx + ax * i * sg, y = y0 + dy + ay * i * sg;
        if (!dentroDe(L, x, y) || fijas.has(clave(x, y))) break;
        L.terreno[y][x] = 'lava'; L.altura[y][x] = 0; fijas.add(clave(x, y));
      }
    }
    // lo que el código nunca miró: altura de la casilla vecina, adornos y algún hueco en el borde
    const cola = [...fijas].map(desclave);
    const vistas = new Set(fijas);
    while (cola.length) {
      const [x, y] = cola.shift();
      for (const [ddx, ddy] of DIRS) {
        const nx = x + ddx, ny = y + ddy, k = clave(nx, ny);
        if (!dentroDe(L, nx, ny) || vistas.has(k)) continue;
        vistas.add(k);
        L.altura[ny][nx] = L.terreno[y][x] === 'lava' ? 0 : Math.max(0, L.altura[y][x] - (r() < 0.6 ? 1 : 0)); // baja rápido: el recorrido se destaca
        cola.push([nx, ny]);
      }
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (fijas.has(clave(x, y))) continue;
      const borde = x === 0 || y === 0 || x === n - 1 || y === n - 1;
      if (borde && r() < 0.22) { L.terreno[y][x] = 'hueco'; continue; }
      if (r() < (mision.adornos ?? 0.18)) L.objetos[clave(x, y)] = { tipo: ADORNOS_FORJAS[Math.floor(r() * ADORNOS_FORJAS.length)], espejo: r() < 0.5 };
    }
    // si el código no usó lava, a veces un río de adorno por una fila o columna que el código nunca pisa
    if (!L.terreno.flat().includes('lava') && r() < (mision.rioAdorno ?? 0.6)) {
      const lineas = [];
      for (let i = 0; i < n; i++) {
        const fila = [...Array(n).keys()].map(j => [j, i]), col = [...Array(n).keys()].map(j => [i, j]);
        for (const l of [fila, col]) if (l.every(([x, y]) => !fijas.has(clave(x, y)))) lineas.push(l);
      }
      if (lineas.length) for (const [x, y] of lineas[Math.floor(r() * lineas.length)]) { L.terreno[y][x] = 'lava'; L.altura[y][x] = 0; delete L.objetos[clave(x, y)]; }
    }
    L.inicio = { x: dx, y: dy, dir: 0 };
    L.meta = { x: c.fin.x + dx, y: c.fin.y + dy };
    const p = revisarNivel(L);
    if (p.length === 0) return L;
    ultimoError = p[0].texto;
  }
  throw new Error('No salió un nivel que respete el código. ' + (ultimoError || ''));
}
