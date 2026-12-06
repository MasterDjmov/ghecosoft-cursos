'use strict';
// Un C chico para el código del bot (D131): lo justo para las soluciones de las micro-misiones pasadas a juego.
// Acepta main() o instrucciones sueltas; int, for, while, if/else, + − * / %, comparaciones, && || !, ++ −−, += −= *=,
// printf (no hace nada) y las funciones del bot que pase el mundo. Tope de pasos para el Bucle Eterno.
// La plataforma de verdad corre C con Clang en el navegador; esto es solo para el prototipo.

class ErrorC extends Error {
  constructor(mensaje, linea) { super(mensaje); this.linea = linea; }
}

function tokenizarC(src) {
  const t = [];
  let i = 0, linea = 1;
  const re = /^(?:<=|>=|==|!=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|[{}()\[\];,=<>+\-*/%!&])/;
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') { linea++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (src.startsWith('/*', i)) { const f = src.indexOf('*/', i + 2); const tramo = src.slice(i, f < 0 ? src.length : f + 2); linea += (tramo.match(/\n/g) || []).length; i += tramo.length; continue; }
    if (c === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '"') { let j = i + 1; while (j < src.length && src[j] !== '"') { if (src[j] === '\\') j++; j++; } t.push({ k: 'str', v: src.slice(i + 1, j), linea }); i = j + 1; continue; }
    const num = /^\d+/.exec(src.slice(i)); if (num) { t.push({ k: 'num', v: +num[0], linea }); i += num[0].length; continue; }
    const id = /^[A-Za-z_]\w*/.exec(src.slice(i)); if (id) { t.push({ k: 'id', v: id[0], linea }); i += id[0].length; continue; }
    const op = re.exec(src.slice(i)); if (op) { t.push({ k: 'op', v: op[0], linea }); i += op[0].length; continue; }
    throw new ErrorC(`No entiendo «${c}».`, linea);
  }
  t.push({ k: 'fin', v: '', linea });
  return t;
}

function parsearC(src) {
  const t = tokenizarC(src);
  let p = 0;
  const ver = () => t[p];
  const es = (v) => t[p].v === v && t[p].k !== 'str';
  const tomar = (v) => { if (!es(v)) throw new ErrorC(`Falta «${v}»${t[p].k === 'fin' ? ' al final' : ` antes de «${t[p].v}»`}.`, t[p].linea); return t[p++]; };
  const TIPOS = ['int', 'void', 'char', 'double', 'float', 'long', 'unsigned', 'const'];

  function bloque() { tomar('{'); const cuerpo = []; while (!es('}')) { if (ver().k === 'fin') throw new ErrorC('Falta «}».', ver().linea); cuerpo.push(instruccion()); } tomar('}'); return { k: 'bloque', cuerpo }; }
  function declaracion() {
    const linea = ver().linea; while (TIPOS.includes(ver().v)) p++;
    const vars = [];
    do { const nombre = t[p++].v; vars.push({ nombre, valor: es('=') ? (p++, expr()) : null }); } while (es(',') && ++p);
    return { k: 'decl', vars, linea };
  }
  function instruccion() {
    const tk = ver(), linea = tk.linea;
    if (es('{')) return bloque();
    if (es(';')) { p++; return { k: 'nada' }; }
    if (es('for')) {
      p++; tomar('(');
      const ini = es(';') ? null : (TIPOS.includes(ver().v) ? declaracion() : { k: 'expr', e: expr(), linea }); tomar(';');
      const cond = es(';') ? null : expr(); tomar(';');
      const paso = es(')') ? null : expr(); tomar(')');
      return { k: 'for', ini, cond, paso, cuerpo: instruccion(), linea };
    }
    if (es('while')) { p++; tomar('('); const cond = expr(); tomar(')'); return { k: 'while', cond, cuerpo: instruccion(), linea }; }
    if (es('if')) { p++; tomar('('); const cond = expr(); tomar(')'); const si = instruccion(); let no = null; if (es('else')) { p++; no = instruccion(); } return { k: 'if', cond, si, no, linea }; }
    if (es('return')) { p++; const e = es(';') ? null : expr(); tomar(';'); return { k: 'return', e, linea }; }
    if (es('break')) { p++; tomar(';'); return { k: 'break', linea }; }
    if (TIPOS.includes(tk.v)) { const d = declaracion(); tomar(';'); return d; }
    const e = expr(); tomar(';'); return { k: 'expr', e, linea };
  }
  // expresiones, de menor a mayor precedencia
  function expr() { return asignacion(); }
  function asignacion() {
    if (ver().k === 'id' && ['=', '+=', '-=', '*=', '/='].includes(t[p + 1].v)) { const nombre = t[p].v, linea = t[p].linea; p++; const op = t[p++].v; return { k: 'asig', nombre, op, e: asignacion(), linea }; }
    return binaria(0);
  }
  const NIVELES = [['||'], ['&&'], ['==', '!='], ['<', '<=', '>', '>='], ['+', '-'], ['*', '/', '%']];
  function binaria(n) {
    if (n === NIVELES.length) return unaria();
    let izq = binaria(n + 1);
    while (ver().k === 'op' && NIVELES[n].includes(ver().v)) { const op = t[p++].v; izq = { k: 'bin', op, a: izq, b: binaria(n + 1) }; }
    return izq;
  }
  function unaria() {
    if (es('!') || es('-')) { const op = t[p++].v; return { k: 'un', op, e: unaria() }; }
    if (es('++') || es('--')) { const op = t[p++].v; const nombre = t[p++].v; return { k: 'inc', nombre, d: op === '++' ? 1 : -1, pre: true }; }
    if (es('&')) { p++; return unaria(); }
    if (es('(') && TIPOS.includes(t[p + 1].v)) { p++; while (!es(')')) p++; p++; return unaria(); } // (double) x
    return sufijo();
  }
  function sufijo() {
    const e = primaria();
    if (e.k === 'var' && (es('++') || es('--'))) { const d = t[p++].v === '++' ? 1 : -1; return { k: 'inc', nombre: e.nombre, d, pre: false }; }
    return e;
  }
  function primaria() {
    const tk = t[p];
    if (tk.k === 'num') { p++; return { k: 'num', v: tk.v }; }
    if (tk.k === 'str') { p++; return { k: 'str', v: tk.v }; }
    if (es('(')) { p++; const e = expr(); tomar(')'); return e; }
    if (tk.k === 'id') {
      p++;
      if (es('(')) { p++; const args = []; while (!es(')')) { args.push(expr()); if (es(',')) p++; else break; } tomar(')'); return { k: 'llamada', nombre: tk.v, args, linea: tk.linea }; }
      return { k: 'var', nombre: tk.v, linea: tk.linea };
    }
    throw new ErrorC(tk.k === 'fin' ? 'El código termina antes de tiempo.' : `No esperaba «${tk.v}».`, tk.linea);
  }

  // int main(void) { ... } o instrucciones sueltas
  const cuerpo = [];
  while (ver().k !== 'fin') {
    if (TIPOS.includes(ver().v) && t[p + 1] && t[p + 1].v === 'main') { while (!es('{')) p++; cuerpo.push(bloque()); continue; }
    cuerpo.push(instruccion());
  }
  return { k: 'bloque', cuerpo };
}

// Corre el programa. «mundo» tiene una función por cada orden o sensor del bot: { avanzar(linea), hay_camino(linea), … }.
// Devuelve las variables al final. Lanza ErrorC con la línea si el bot no puede hacer algo o si no termina.
function correrC(src, mundo, tope = 3000) {
  const arbol = parsearC(src);
  const vars = new Map();
  let pasos = 0;
  const BREAK = Symbol('break'), RETURN = Symbol('return');
  const contar = (linea) => { if (++pasos > tope) throw new ErrorC('El programa no termina (Bucle Eterno): revisá la condición del bucle.', linea); };
  function ev(e) {
    switch (e.k) {
      case 'num': return e.v;
      case 'str': return 0;
      case 'var': if (!vars.has(e.nombre)) throw new ErrorC(`«${e.nombre}» no está declarada.`, e.linea); return vars.get(e.nombre);
      case 'asig': {
        const v = ev(e.e);
        if (e.op !== '=' && !vars.has(e.nombre)) throw new ErrorC(`«${e.nombre}» no está declarada.`, e.linea);
        const a = vars.get(e.nombre);
        const r = e.op === '=' ? v : e.op === '+=' ? a + v : e.op === '-=' ? a - v : e.op === '*=' ? a * v : Math.trunc(a / v);
        vars.set(e.nombre, r); return r;
      }
      case 'inc': { const a = vars.get(e.nombre); vars.set(e.nombre, a + e.d); return e.pre ? a + e.d : a; }
      case 'un': { const v = ev(e.e); return e.op === '!' ? (v ? 0 : 1) : -v; }
      case 'bin': {
        if (e.op === '&&') return ev(e.a) && ev(e.b) ? 1 : 0;
        if (e.op === '||') return ev(e.a) || ev(e.b) ? 1 : 0;
        const a = ev(e.a), b = ev(e.b);
        switch (e.op) {
          case '+': return a + b; case '-': return a - b; case '*': return a * b;
          case '/': return Math.trunc(a / b); case '%': return a % b;
          case '<': return +(a < b); case '<=': return +(a <= b); case '>': return +(a > b); case '>=': return +(a >= b);
          case '==': return +(a === b); case '!=': return +(a !== b);
        }
        break;
      }
      case 'llamada': {
        if (['printf', 'puts', 'putchar', 'scanf'].includes(e.nombre)) { e.args.forEach(ev); return 0; }
        const f = mundo[e.nombre];
        if (!f) throw new ErrorC(`El bot no conoce «${e.nombre}()».`, e.linea);
        contar(e.linea);
        const r = f(e.linea);
        return r === true ? 1 : r === false ? 0 : (r || 0);
      }
    }
    throw new ErrorC('No sé calcular eso.', e.linea);
  }
  function ej(s) {
    switch (s.k) {
      case 'bloque': for (const x of s.cuerpo) { const r = ej(x); if (r) return r; } return null;
      case 'nada': return null;
      case 'decl': for (const v of s.vars) vars.set(v.nombre, v.valor ? ev(v.valor) : 0); return null;
      case 'expr': ev(s.e); return null;
      case 'return': return RETURN;
      case 'break': return BREAK;
      case 'if': return ev(s.cond) ? ej(s.si) : (s.no ? ej(s.no) : null);
      case 'while': while (ev(s.cond)) { contar(s.linea); const r = ej(s.cuerpo); if (r === BREAK) break; if (r) return r; } return null;
      case 'for':
        if (s.ini) ej(s.ini);
        while (!s.cond || ev(s.cond)) { contar(s.linea); const r = ej(s.cuerpo); if (r === BREAK) break; if (r) return r; if (s.paso) ev(s.paso); }
        return null;
    }
    return null;
  }
  ej(arbol);
  return vars;
}
