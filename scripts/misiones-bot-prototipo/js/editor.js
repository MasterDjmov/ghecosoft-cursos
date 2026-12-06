'use strict';
// Dibujo y edición del prototipo (D131). Las reglas y los generadores están en mundo.js; el C chico, en c-mini.js.

// ── Medidas de la casilla de piso (img/piso.webp: 256 × 264). La cara de arriba es un rombo:
// arriba (128, 1), izquierda (0, 82), derecha (256, 82), abajo (128, 163); debajo, 100 px de espesor.
const DX = 128, DY = 81, ALTO = 48; // ALTO: lo que sube cada escalón

const HERRAMIENTAS = [
  ['mover', 'Mover', null], ['piso', 'Piso', 'piso'], ['lava', 'Lava', 'lava'], ['hueco', 'Hueco', null],
  ['subir', 'Subir ▲', null], ['bajar', 'Bajar ▼', null],
  ['puente', 'Puente', 'puente'], ['mineral', 'Mineral', 'mineral'], ['cristal', 'Cristal', 'cristal'], ['cofre', 'Cofre', 'cofre'],
  ['rocas', 'Rocas', 'rocas'], ['yunque', 'Yunque', 'yunque'], ['arbol-seco', 'Árbol seco', 'arbol-seco'], ['arbol', 'Árbol', 'arbol'],
  ['pino', 'Pino', 'pino'], ['barril', 'Barril', 'barril'], ['cajon', 'Cajón', 'cajon'], ['columna', 'Columna', 'columna'],
  ['inicio', 'Inicio (bot)', 'pixelshell-frente'], ['meta', 'Meta', null], ['borrar', 'Sacar objeto', null],
];
const PINTA = ['piso', 'lava', 'hueco', 'subir', 'bajar', 'borrar']; // se pueden pintar arrastrando

// ── Imágenes
const IMG = {};
const NOMBRES = ['piso', 'lava', 'pixelshell-frente', 'pixelshell-espalda', ...new Set(Object.values(OBJETOS).map(o => o.img))];
let PATRON = null;
function cargarImagenes() {
  return Promise.all(NOMBRES.map(n => new Promise((ok, mal) => {
    const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = () => mal(new Error('Falta img/' + n + '.webp: correr recortar.py')); i.src = 'img/' + n + '.webp';
  })));
}

// ── Estado
let nivel = null;
const historia = [];
let herramienta = 'mover';
let cam = { z: 1, ox: 0, oy: 0 };
let cursor = null, marcada = null, arrastre = null, pintando = false;
let prueba = null; // a mano: { x, y, dir, juntados, pasos, fin }
let animacion = null; // la solución corriendo: { traza, i, timer, resultado }
const $ = (id) => document.getElementById(id);
const dentro = (x, y) => dentroDe(nivel, x, y);
const alt = (x, y) => alturaDe(nivel, x, y);

// ── Cámara: el mundo tiene la punta de la casilla (0, 0) en (0, 0)
function ajustarLienzo() {
  const dpr = window.devicePixelRatio || 1;
  lienzo.width = lienzo.clientWidth * dpr; lienzo.height = lienzo.clientHeight * dpr;
  const n = nivel ? nivel.n : 7;
  const anchoMundo = 2 * n * DX + 100, altoMundo = 2 * n * DY + 110 + ALTURA_MAX * ALTO + 230;
  const z = Math.min(lienzo.width / anchoMundo, lienzo.height / altoMundo);
  cam = { z, ox: lienzo.width / 2, oy: (lienzo.height - altoMundo * z) / 2 + (ALTURA_MAX * ALTO + 200) * z };
  dibujar();
}
const punta = (x, y) => [(x - y) * DX, (x + y) * DY - alt(x, y) * ALTO];
// la casilla bajo el mouse: la de más adelante cuya cara de arriba (a su altura) contiene el punto
function aCasilla(mx, my) {
  const dpr = window.devicePixelRatio || 1;
  const wx = (mx * dpr - cam.ox) / cam.z, wy = (my * dpr - cam.oy) / cam.z;
  const n = nivel.n;
  for (let s = 2 * (n - 1); s >= 0; s--) for (let y = 0; y < n; y++) {
    const x = s - y; if (x < 0 || x >= n || nivel.terreno[y][x] === 'hueco') continue;
    const wy2 = wy + alt(x, y) * ALTO;
    if (Math.floor((wx / DX + wy2 / DY) / 2) === x && Math.floor((wy2 / DY - wx / DX) / 2) === y) return [x, y];
  }
  return [Math.floor((wx / DX + wy / DY) / 2), Math.floor((wy / DY - wx / DX) / 2)];
}

// ── Dibujo, de atrás hacia adelante: cada casilla con su columna de piso, su río, sus marcas, su objeto y el bot
const lienzo = $('lienzo');
const ctx = lienzo.getContext('2d');

function dibujar() {
  if (!nivel) return;
  const n = nivel.n;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(lienzo.width / 2, lienzo.height * 0.45, 50, lienzo.width / 2, lienzo.height / 2, lienzo.width * 0.7);
  g.addColorStop(0, '#2e1c40'); g.addColorStop(1, '#0e0716');
  ctx.fillStyle = g; ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.setTransform(cam.z, 0, 0, cam.z, cam.ox, cam.oy);

  const problemas = revisarNivel(nivel);
  const conProblema = new Set(problemas.filter(p => p.x !== undefined).map(p => clave(p.x, p.y)));
  const rio = caminoDelRio();
  const bot = botAhora();
  const ocultos = bot.juntados || new Set();
  for (let s = 0; s <= 2 * (n - 1); s++) for (let y = 0; y < n; y++) {
    const x = s - y; if (x < 0 || x >= n || nivel.terreno[y][x] === 'hueco') continue;
    const [px, py] = punta(x, y);
    for (let k = alt(x, y); k >= 0; k--) ctx.drawImage(IMG.piso, px - 128, py - 1 + k * ALTO); // de abajo hacia arriba
    if (nivel.terreno[y][x] === 'lava') dibujarRio(rio, x, y);
    const k = clave(x, y);
    if (nivel.meta && nivel.meta.x === x && nivel.meta.y === y) marcarMeta(x, y);
    if (conProblema.has(k)) celdaMarcada(x, y, 'rgba(248,113,113,.35)', '#f87171');
    if (marcada && marcada[0] === x && marcada[1] === y) celdaMarcada(x, y, 'rgba(248,113,113,.55)', '#fff');
    if (cursor && cursor[0] === x && cursor[1] === y && !prueba && !animacion) celdaMarcada(x, y, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.7)');
    const o = nivel.objetos[k];
    if (o && !(arrastre && arrastre.desde === k) && !ocultos.has(k)) dibujarObjeto(x, y, o);
    if (bot.x === x && bot.y === y && !(arrastre && arrastre.bot)) dibujarBot(x, y, bot.dir);
    if (arrastre && arrastre.sobre && arrastre.sobre[0] === x && arrastre.sobre[1] === y) {
      ctx.globalAlpha = 0.6;
      if (arrastre.bot) dibujarBot(x, y, nivel.inicio.dir); else if (arrastre.o) dibujarObjeto(x, y, arrastre.o); else marcarMeta(x, y);
      ctx.globalAlpha = 1;
    }
  }
  mostrarProblemas(problemas);
}
function botAhora() {
  if (animacion) { const t = animacion.traza[animacion.i]; return { x: t.x, y: t.y, dir: t.dir, juntados: t.juntados }; }
  if (prueba) return prueba;
  return nivel.inicio ? { ...nivel.inicio, juntados: null } : { x: -1, y: -1 };
}

// dibuja en el espacio de la grilla sobre la cara de arriba de la casilla (x, y)
function enGrilla(x, y, f) {
  ctx.save(); ctx.translate(0, -alt(x, y) * ALTO); ctx.transform(DX, DY, -DX, DY, 0, 0); f(); ctx.restore();
}
function celdaMarcada(x, y, relleno, borde) {
  enGrilla(x, y, () => {
    ctx.beginPath(); ctx.rect(x + 0.04, y + 0.04, 0.92, 0.92);
    ctx.fillStyle = relleno; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = borde; ctx.stroke();
  });
}
function marcarMeta(x, y) {
  enGrilla(x, y, () => {
    ctx.beginPath(); ctx.rect(x + 0.14, y + 0.14, 0.72, 0.72);
    ctx.shadowColor = '#ffd54a'; ctx.shadowBlur = 0.25;
    ctx.lineWidth = 0.07; ctx.strokeStyle = 'rgba(255,213,74,.95)'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,213,74,.14)'; ctx.fill();
  });
}

// El río: una línea por el centro de las casillas de lava vecinas (en el borde sale del tablero), con capas de orilla y lava.
// Se arma una vez y se pinta recortado a cada casilla de lava cuando le toca, para que lo de adelante lo tape bien.
function caminoDelRio() {
  const camino = new Path2D(), n = nivel.n;
  const esLava = (x, y) => terrenoDe(nivel, x, y) === 'lava';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!esLava(x, y)) continue;
    const cx = x + 0.5, cy = y + 0.5;
    let grado = DIRS.filter(([dx, dy]) => esLava(x + dx, y + dy)).length;
    if (esLava(x + 1, y)) { camino.moveTo(cx, cy); camino.lineTo(cx + 1, cy); }
    if (esLava(x, y + 1)) { camino.moveTo(cx, cy); camino.lineTo(cx, cy + 1); }
    for (const [dx, dy] of DIRS) {
      if (grado >= 2) break;
      if (!dentro(x + dx, y + dy)) { camino.moveTo(cx, cy); camino.lineTo(cx + dx, cy + dy); grado++; }
    }
    if (grado === 0) { camino.moveTo(cx, cy); camino.lineTo(cx + 0.001, cy); } // charco suelto
  }
  return camino;
}
function dibujarRio(camino, x, y) {
  enGrilla(x, y, () => {
    ctx.beginPath(); ctx.rect(x, y, 1, 1); ctx.clip();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const capa = (ancho, estilo) => { ctx.lineWidth = ancho; ctx.strokeStyle = estilo; ctx.stroke(camino); };
    capa(0.98, 'rgba(20,10,8,.55)'); // sombra de la orilla
    capa(0.92, '#5e4c3f'); capa(0.86, '#8b7562'); capa(0.78, '#6d5a4a'); // piedra de la orilla
    capa(0.7, '#2a0e04'); // borde quemado
    PATRON.setTransform(new DOMMatrix().rotate(27).scale(1 / 230)); // girada, para que no se repita igual en cada casilla
    capa(0.64, PATRON);
    capa(0.3, 'rgba(255,225,140,.18)');
  });
}

// apoya una imagen con la base en el centro de la cara de arriba de la casilla
function apoyar(img, x, y, espejo, bajar = 0.3) {
  const [px, py] = punta(x, y);
  ctx.save(); ctx.translate(px, py + DY * (1 + bajar));
  if (espejo) ctx.scale(-1, 1);
  ctx.drawImage(img, -img.width / 2, -img.height);
  ctx.restore();
}
function dibujarObjeto(x, y, o) {
  if (o.tipo === 'puente') apoyar(IMG.puente, x, y, o.eje === 'x', 0.55); // la imagen va a lo largo de y; espejada, de x
  else apoyar(IMG[OBJETOS[o.tipo].img], x, y, !!o.espejo, o.tipo === 'cofre' ? 0.3 : 0.25);
}
function dibujarBot(x, y, dir) {
  // 1 (+y, abajo-izq.): frente; 0 (+x, abajo-der.): frente espejado; 3 (−y, arriba-der.): espalda; 2 (−x): espalda espejada
  const img = dir === 0 || dir === 1 ? IMG['pixelshell-frente'] : IMG['pixelshell-espalda'];
  const o = nivel.objetos[clave(x, y)];
  apoyar(img, x, y, dir === 0 || dir === 2, o && o.tipo === 'puente' ? 0.05 : 0.3);
}

function mostrarProblemas(problemas) {
  const ul = $('problemas');
  ul.innerHTML = '';
  if (!problemas.length) {
    ul.innerHTML = nivel.codigo ? `<li class="ok">✓ La solución de ${nivel.mision || 'la misión'} resuelve el nivel.</li>` : '<li class="ok">✓ El nivel se puede resolver.</li>';
    return;
  }
  for (const pr of problemas) {
    const li = document.createElement('li'); li.className = 'mal'; li.textContent = pr.texto;
    if (pr.x !== undefined) li.onclick = () => { marcada = [pr.x, pr.y]; dibujar(); setTimeout(() => { marcada = null; dibujar(); }, 900); };
    ul.appendChild(li);
  }
}

// ── Edición
function guardarHistoria() { historia.push(JSON.stringify(nivel)); if (historia.length > 100) historia.shift(); }
function cambio() { localStorage.setItem('misiones-bot-nivel', JSON.stringify(nivel)); dibujar(); }

function aplicar(x, y) {
  if (!dentro(x, y)) return;
  const k = clave(x, y), h = herramienta;
  const antes = JSON.stringify(nivel);
  if (h === 'piso' || h === 'lava' || h === 'hueco') {
    nivel.terreno[y][x] = h;
    if (h === 'hueco') delete nivel.objetos[k];
    if (h === 'lava') nivel.altura[y][x] = 0;
  } else if (h === 'subir' || h === 'bajar') {
    if (nivel.terreno[y][x] !== 'piso') return;
    nivel.altura[y][x] = Math.max(0, Math.min(ALTURA_MAX, nivel.altura[y][x] + (h === 'subir' ? 1 : -1)));
  } else if (h === 'borrar') delete nivel.objetos[k];
  else if (h === 'inicio') nivel.inicio = { x, y, dir: nivel.inicio ? nivel.inicio.dir : 1 };
  else if (h === 'meta') nivel.meta = { x, y };
  else if (OBJETOS[h]) {
    const o = { tipo: h };
    if (h === 'puente') o.eje = terrenoDe(nivel, x - 1, y) === 'lava' || terrenoDe(nivel, x + 1, y) === 'lava' ? 'y' : 'x'; // de través al río
    if (h === 'cofre') { for (const [kk, oo] of Object.entries(nivel.objetos)) if (oo.tipo === 'cofre') delete nivel.objetos[kk]; nivel.meta = { x, y }; }
    nivel.objetos[k] = o;
  }
  const ahora = JSON.stringify(nivel);
  if (ahora !== antes) { historia.push(antes); cambio(); }
}
function girar(x, y) {
  if (!dentro(x, y)) return;
  guardarHistoria();
  if (nivel.inicio && nivel.inicio.x === x && nivel.inicio.y === y) nivel.inicio.dir = (nivel.inicio.dir + 1) % 4;
  else {
    const o = nivel.objetos[clave(x, y)]; if (!o) { historia.pop(); return; }
    if (o.tipo === 'puente') o.eje = o.eje === 'x' ? 'y' : 'x'; else o.espejo = !o.espejo;
  }
  cambio();
}

const pos = e => { const r = lienzo.getBoundingClientRect(); return aCasilla(e.clientX - r.left, e.clientY - r.top); };
lienzo.addEventListener('contextmenu', e => { e.preventDefault(); if (!prueba && !animacion) { const [x, y] = pos(e); girar(x, y); } });
lienzo.addEventListener('mousedown', e => {
  if (e.button !== 0 || prueba || animacion) return;
  const [x, y] = pos(e);
  if (herramienta === 'mover') {
    if (nivel.inicio && nivel.inicio.x === x && nivel.inicio.y === y) arrastre = { bot: true };
    else if (nivel.objetos[clave(x, y)]) arrastre = { desde: clave(x, y), o: nivel.objetos[clave(x, y)] };
    else if (nivel.meta && nivel.meta.x === x && nivel.meta.y === y) arrastre = { meta: true };
    return;
  }
  pintando = true; aplicar(x, y);
});
lienzo.addEventListener('mousemove', e => {
  if (!nivel) return;
  const c = pos(e); cursor = c;
  if (arrastre) arrastre.sobre = c;
  if (pintando && PINTA.includes(herramienta) && !['subir', 'bajar'].includes(herramienta)) aplicar(c[0], c[1]);
  const o = dentro(c[0], c[1]) ? nivel.objetos[clave(c[0], c[1])] : null;
  $('estado').textContent = (dentro(c[0], c[1])
    ? `(${c[0]}, ${c[1]}) · ${terrenoDe(nivel, c[0], c[1])} · altura ${alt(c[0], c[1])}${o ? ' · ' + OBJETOS[o.tipo].nombre + (o.eje ? ' (eje ' + o.eje + ')' : '') : ''} · `
    : '') + `semilla ${nivel.semilla}${nivel.mision ? ' · ' + nivel.mision : ''}`;
  dibujar();
});
window.addEventListener('mouseup', e => {
  pintando = false;
  if (!arrastre) return;
  const [x, y] = pos(e);
  if (dentro(x, y)) {
    guardarHistoria();
    if (arrastre.bot) nivel.inicio = { ...nivel.inicio, x, y };
    else if (arrastre.meta) nivel.meta = { x, y };
    else if (clave(x, y) !== arrastre.desde) {
      const otro = nivel.objetos[clave(x, y)];
      delete nivel.objetos[arrastre.desde];
      if (otro) nivel.objetos[arrastre.desde] = otro; // se intercambian
      nivel.objetos[clave(x, y)] = arrastre.o;
      if (arrastre.o.tipo === 'cofre') nivel.meta = { x, y };
    }
  }
  arrastre = null; cambio();
});
lienzo.addEventListener('mouseleave', () => { cursor = null; dibujar(); });

// ── Probar a mano: las flechas mueven al bot con las mismas reglas (sube o baja de a un escalón)
const TECLAS = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3, d: 0, s: 1, a: 2, w: 3 };
function empezarPrueba() {
  pararAnimacion();
  if (prueba) { prueba = null; actualizarPrueba(); dibujar(); return; }
  if (!nivel.inicio) return;
  prueba = { ...nivel.inicio, juntados: new Set(), pasos: 0, fin: false, motivo: '' };
  actualizarPrueba(); dibujar();
}
function actualizarPrueba() {
  const caja = $('prueba'), boton = $('probar');
  boton.classList.toggle('on', !!prueba); boton.textContent = prueba ? 'Volver a editar' : 'Probar con las flechas';
  if (!prueba) { caja.style.display = 'none'; return; }
  const total = Object.values(nivel.objetos).filter(o => OBJETOS[o.tipo].junta).length;
  caja.style.display = 'block';
  caja.innerHTML = (prueba.fin ? '<b>¡Llegó a la meta!</b> ' : '') + `Pasos: ${prueba.pasos} · juntó ${prueba.juntados.size} de ${total}` + (prueba.motivo ? `<br><span style="color:var(--mal)">${prueba.motivo}</span>` : '');
}
function moverBot(dir) {
  if (prueba.fin) return;
  const nx = prueba.x + DIRS[dir][0], ny = prueba.y + DIRS[dir][1];
  prueba.dir = dir;
  const r = paso(nivel, prueba.x, prueba.y, nx, ny);
  prueba.motivo = r.ok ? '' : r.motivo;
  if (r.ok) {
    prueba.x = nx; prueba.y = ny; prueba.pasos++;
    const o = nivel.objetos[clave(nx, ny)];
    if (o && OBJETOS[o.tipo].junta) prueba.juntados.add(clave(nx, ny));
    const total = Object.values(nivel.objetos).filter(o2 => OBJETOS[o2.tipo].junta).length;
    if (nivel.meta && nx === nivel.meta.x && ny === nivel.meta.y && prueba.juntados.size === total) prueba.fin = true;
  }
  actualizarPrueba(); dibujar();
}

// ── Correr la solución: el bot hace lo que dice el código, paso a paso
function pararAnimacion() { if (animacion) { clearInterval(animacion.timer); animacion = null; } }
function correrSolucion() {
  if (animacion) { pararAnimacion(); dibujar(); return; }
  prueba = null; actualizarPrueba();
  const codigo = $('codigo').value;
  let r;
  try { r = probarCodigo(nivel, codigo); }
  catch (e) { salida(e.message, 'mal'); return; }
  const traza = r.estado.traza;
  animacion = { traza, i: 0, r };
  salida('Corriendo…', '');
  animacion.timer = setInterval(() => {
    const t = traza[animacion.i];
    salida(`línea ${t.linea}: ${t.accion}`, '');
    dibujar();
    if (++animacion.i >= traza.length) {
      clearInterval(animacion.timer);
      animacion.i = traza.length - 1;
      salida(r.ok ? '✓ Resolvió el nivel.' : `✗ ${r.error}${r.linea ? ` (línea ${r.linea})` : ''}`, r.ok ? 'ok' : 'mal');
      setTimeout(() => { if (animacion && animacion.i === traza.length - 1) { animacion = null; dibujar(); } }, 1500);
    }
  }, 320);
}
function salida(texto, clase) { const s = $('salida'); s.textContent = texto; s.className = clase; }

// Genera 20 niveles seguidos desde el código y cuenta cuántos recorridos distintos salen
function probarVariantes() {
  const m = misionElegida(); if (!m) return;
  const codigo = $('codigo').value;
  const recorridos = new Set();
  let ok = 0;
  try {
    for (let s = 1; s <= 20; s++) {
      const L = generarDesdeCodigo({ ...m, codigo }, s);
      const r = probarCodigo(L, codigo);
      if (r.ok) ok++;
      const t0 = r.estado.traza[0];
      recorridos.add(r.estado.traza.map(t => `${t.x - t0.x},${t.y - t0.y},${alturaDe(L, t.x, t.y)}`).join(' '));
    }
    salida(`${ok} de 20 niveles se resuelven con este código; ${recorridos.size} recorrido${recorridos.size === 1 ? '' : 's'} distinto${recorridos.size === 1 ? '' : 's'}.`, ok === 20 ? 'ok' : 'mal');
  } catch (e) { salida(e.message, 'mal'); }
}

window.addEventListener('keydown', e => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
  if (prueba && e.key in TECLAS) { e.preventDefault(); moverBot(TECLAS[e.key]); return; }
  if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); if (historia.length) { nivel = JSON.parse(historia.pop()); cambio(); } return; }
  if (!cursor || prueba || animacion) return;
  if (e.key === 'r' || e.key === 'R') girar(cursor[0], cursor[1]);
  if (e.key === 'Delete' || e.key === 'Backspace') { const k = clave(cursor[0], cursor[1]); if (nivel.objetos[k]) { guardarHistoria(); delete nivel.objetos[k]; cambio(); } }
});

// ── Panel
function armarHerramientas() {
  const caja = $('herramientas');
  for (const [id, nombre, img] of HERRAMIENTAS) {
    const b = document.createElement('button'); b.dataset.h = id;
    b.innerHTML = (img ? `<img src="img/${img}.webp" alt="">` : '') + nombre;
    b.onclick = () => { herramienta = id; document.querySelectorAll('[data-h]').forEach(x => x.classList.toggle('on', x.dataset.h === id)); };
    caja.appendChild(b);
  }
  caja.firstChild.click();
}
function armarMisiones() {
  const sel = $('mision');
  sel.innerHTML = '<option value="">Libre (al azar)</option>' + MISIONES.map(m => `<option value="${m.id}">${m.id} · ${m.titulo} (${m.tema})</option>`).join('');
  sel.onchange = () => { mostrarMision(true); nuevo(1); };
}
const misionElegida = () => MISIONES.find(m => m.id === $('mision').value) || null;
function mostrarMision(ponerCodigo) {
  const m = misionElegida();
  $('sin-mision').hidden = !!m; $('con-mision').hidden = !m; $('lado-caja').hidden = !!m;
  if (!m) return;
  $('ficha').innerHTML = `<b>${m.id} · ${m.titulo}</b> (${m.tema})<br><span class="muted">En consola:</span> ${m.consola}<br><span class="muted">En el juego:</span> ${m.juego}`;
  if (ponerCodigo) $('codigo').value = m.codigo;
  salida('', '');
}
function nuevo(semilla) {
  pararAnimacion();
  const m = misionElegida();
  let L;
  try {
    L = m ? generarDesdeCodigo({ ...m, codigo: $('codigo').value }, semilla) : generarLibre(semilla, Math.max(5, Math.min(12, +$('lado').value || 7)));
  } catch (e) { salida(e.message, 'mal'); return; }
  if (!L) { alert('No salió un nivel que se pueda resolver con esa semilla. Probá otra.'); return; }
  if (nivel) guardarHistoria();
  nivel = L; prueba = null; actualizarPrueba();
  $('semilla').value = L.semilla; // si tuvo que saltear semillas, muestra la que usó
  ajustarLienzo(); cambio();
}
$('generar').onclick = () => nuevo(+$('semilla').value || 1);
$('otro').onclick = () => nuevo((+$('semilla').value || 0) + 1);
$('probar').onclick = empezarPrueba;
$('correr').onclick = correrSolucion;
$('variantes').onclick = probarVariantes;
$('bajar').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(nivel, null, 1)], { type: 'application/json' }));
  a.download = `nivel-${nivel.mision || 'libre'}-${nivel.semilla}.json`; a.click();
};
$('subir').onclick = () => $('archivo').click();
$('archivo').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => {
    const L = JSON.parse(t);
    if (!L.n || !Array.isArray(L.terreno) || typeof L.objetos !== 'object') throw new Error('formato');
    guardarHistoria(); abrirNivel(L);
  }).catch(() => alert('Ese archivo no es un nivel.'));
  e.target.value = '';
};
function abrirNivel(L) {
  if (!L.altura) L.altura = Array.from({ length: L.n }, () => Array(L.n).fill(0)); // los guardados antes de las alturas
  if (!L.meta) { const c = Object.entries(L.objetos).find(([, o]) => o.tipo === 'cofre'); if (c) { const [x, y] = desclave(c[0]); L.meta = { x, y }; } }
  nivel = L;
  $('mision').value = L.mision || ''; mostrarMision(false);
  if (L.codigo) $('codigo').value = L.codigo;
  $('semilla').value = L.semilla; $('lado').value = L.n;
  ajustarLienzo(); cambio();
}
window.addEventListener('resize', ajustarLienzo);

cargarImagenes().then(() => {
  PATRON = ctx.createPattern(IMG.lava, 'repeat');
  armarHerramientas(); armarMisiones();
  let guardado = null;
  try { guardado = JSON.parse(localStorage.getItem('misiones-bot-nivel')); } catch { guardado = null; }
  if (guardado && guardado.n) abrirNivel(guardado); else { mostrarMision(true); nuevo(4); }
}).catch(e => { document.body.innerHTML = '<p style="padding:20px">' + e.message + '</p>'; });
