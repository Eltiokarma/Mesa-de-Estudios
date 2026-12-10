// Pruebas propias de «Diagramas de flujo y operadores» (etapa 17, 10 dic 2026). Rehacen las cuentas por otro camino, sin
// el motor de la unidad (correr, evaluar, tab): un intérprete aparte ejecuta el DIBUJO que ve el alumno (los textos de las
// cajas y los rombos y sus flechas), otro evalúa los operadores leyendo la definición del enunciado, y otro lee las
// tablas de la figura. Con eso se comprueban «Ahora tú» (400 semillas), «Así se resuelve» (200), los ejemplos, las
// predicciones, las misiones y «En el mundo». Además: una sola opción correcta, colores por letra, texto sin «_», «^»,
// NaN ni undefined, y el validador con calidad 2 simulada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./diagramas-de-flujo.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const idea = id => def.ideas.find(i => i.id === id);
// Los espacios que no cortan (entre un operador y sus datos) se leen como espacios.
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? (x.linea ? ` ${plano(x.linea)} ` : String(x.t ?? x.negrita ?? '')) : String(x ?? '')).replace(/\u00a0/g, ' ');
const correcta = ops => ops.find(o => o.correcta).texto;
const num = v => String(v).replace('-', '−').replace('.', ',');

// ---------- Intérprete aparte de un diagrama dibujado ----------
// Lee los nodos de la figura: «Inicio: x = 4, y = 1», «x ← 2x», «S ← S + x, C ← C + 1», «mostrar x», «¿x < 20?»,
// «¿x es par?». Sigue las flechas: el nodo de abajo, o el salto de su nodo. Cuenta una vuelta cada vez que un salto regresa.
function ejecutar(d, tope = 600) {
  const env = {}, out = [], camino = [];
  let vueltas = 0, k = 0;
  const term = s => { let m; if ((m = s.match(/^(\d+)$/))) return +m[1]; if ((m = s.match(/^(\d*)([a-zA-Z])$/))) return (m[1] ? +m[1] : 1) * env[m[2]]; throw new Error(`no leo «${s}»`); };
  const expr = e => { const p = e.split(' '); let v = term(p[0]); for (let i = 1; i < p.length; i += 2) { const b = term(p[i + 1]); v = p[i] === '+' ? v + b : p[i] === '−' ? v - b : p[i] === '÷' ? v / b : NaN; } return v; };
  const cond = t => {
    let m = t.match(/^¿(\w) es par\?$/); if (m) return env[m[1]] % 2 === 0;
    m = t.match(/^¿(\w) ([<>≤≥]) (\w+)\?$/); assert.ok(m, `no leo el rombo «${t}»`);
    const a = env[m[1]], b = /^\d+$/.test(m[3]) ? +m[3] : env[m[3]];
    return m[2] === '<' ? a < b : m[2] === '>' ? a > b : m[2] === '≤' ? a <= b : a >= b;
  };
  for (let n = 0; n < tope; n++) {
    const nd = d.nodos[k]; camino.push(nd.t);
    if (nd.k === 'fin') return { env, out, vueltas, camino };
    let sig = k + 1;
    if (nd.k === 'ini') { const m = nd.t.match(/^Inicio: (.+)$/); if (m) for (const par of m[1].split(', ')) { const [v, x] = par.split(' = '); env[v] = +x; } }
    else if (nd.k === 'pro') for (const parte of nd.t.split(', ')) { const [v, e] = parte.split(' ← '); env[v] = expr(e); }
    else if (nd.k === 'sal') { const m = nd.t.match(/^mostrar (\w)$/); if (m) out.push(env[m[1]]); }
    else if (nd.k === 'dec') { if (!cond(nd.t)) sig = d.saltos.find(s => s.de === k && s.rot === 'no').a; }
    if (nd.k !== 'dec' && nd.sigue === false) { const s = d.saltos.find(q => q.de === k && !q.rot); sig = s.a; if (s.a < k) vueltas++; }
    k = sig;
  }
  return null;   // no termina
}
const vueltasTxt = n => (n === 0 ? 'Ninguna vuelta' : n === 1 ? '1 vuelta' : `${n} vueltas`);
// La respuesta de un diagrama según lo que pregunta el enunciado.
function respDiagrama(t, d) {
  const r = ejecutar(d); assert.ok(r, `no termina: ${t}`);
  const suma = r.out.reduce((s, v) => s + v, 0);
  if (/promedio/.test(t)) return num(suma / r.out.length);
  if (/[Cc]uántas vueltas/.test(t)) return vueltasTxt(r.vueltas);
  if (/[Cc]uánto suman/.test(t)) return num(suma);
  if (/[Cc]uántos valores se muestran/.test(t)) return num(r.out.length);
  if (/último valor que se muestra/.test(t)) return num(r.out[r.out.length - 1]);
  if (/[Qq]ué valor (se muestra|escribe la caja)/.test(t)) return num(r.out[0]);
  if (/vale C al final/.test(t)) return num(r.env.C);
  if (/vale S al final/.test(t)) return num(r.env.S);
  if (/termina y\?/.test(t)) return num(r.env.y);
  return num(r.env.x);
}

// ---------- Operadores: la definición se lee del enunciado ----------
function leerDefs(t) {
  const defs = {};
  for (const m of t.matchAll(/a ([∗#]) b = ([^.¿,]+?)(?= y a | ?\.|,|$)/g)) {
    const rhs = m[2].trim();
    defs[m[1]] = (a, b) => {
      if (/^\(a \+ b\) ÷ 2$/.test(rhs)) return (a + b) / 2;
      const p = rhs.split(' ');
      const term = s => { const q = s.match(/^(\d*)(a?)(b?)(²?)$/); assert.ok(q && s, `no leo «${s}» en «${rhs}»`); return (q[1] ? +q[1] : 1) * (q[2] ? (q[4] ? a * a : a) : 1) * (q[3] ? b : 1); };
      let v = term(p[0]);
      for (let i = 1; i < p.length; i += 2) v = p[i] === '+' ? v + term(p[i + 1]) : v - term(p[i + 1]);
      return v;
    };
  }
  return defs;
}
// expr := átomo (op átomo)? · átomo := número | ( expr ). op: ∗, #, +, −. binaria(op, a, b) hace la cuenta.
function evalExpr(s, binaria) {
  const toks = s.match(/\d+|[()∗#+−]/g); let i = 0;
  const atomo = () => { if (toks[i] === '(') { i++; const v = ex(); assert.equal(toks[i++], ')'); return v; } return +toks[i++]; };
  const ex = () => { let v = atomo(); while (i < toks.length && toks[i] !== ')') { const op = toks[i++]; v = binaria(op, v, atomo()); } return v; };
  const v = ex(); assert.equal(i, toks.length, s); return v;
}
function respOperador(t) {
  const defs = leerDefs(t), e = t.match(/¿Cuánto vale (.+)\?/)[1];
  return num(evalExpr(e, (op, a, b) => (op === '+' ? a + b : op === '−' ? a - b : defs[op](a, b))));
}
// ---------- Tablas: se leen de la figura ----------
function Tabla(d) {
  const el = d.elems.map(Number), c = d.celdas.map(f => f.map(Number));
  const op = (a, b) => c[el.indexOf(a)][el.indexOf(b)];
  const neutros = el.filter(e => el.every(a => op(e, a) === a && op(a, e) === a));
  const inv = a => { const r = el.filter(b => op(a, b) === neutros[0] && op(b, a) === neutros[0]); assert.equal(r.length, 1, `inverso de ${a}`); return r[0]; };
  return { el, op, neutros, inv };
}
function respTabla(t, d) {
  const T = Tabla(d);
  let m = t.match(/¿Cuál es el inverso de (\d+)\?/); if (m) return num(T.inv(+m[1]));
  if (/¿Cuál es su elemento neutro\?/.test(t)) { assert.equal(T.neutros.length, 1); return num(T.neutros[0]); }
  m = t.match(/¿Cuánto vale (.+)\?/);
  const e = m[1].replace(/\(inverso de (\d+)\)/g, (_, a) => String(T.inv(+a)));
  return num(evalExpr(e, (op, a, b) => T.op(a, b)));
}
const RESP = { 'paso-a-paso': (t, d) => respDiagrama(t, d), condicion: (t, d) => respDiagrama(t, d), 'seguir-un-bucle': (t, d) => respDiagrama(t, d), 'contador-y-acumulador': (t, d) => respDiagrama(t, d), operadores: t => respOperador(t), 'tabla-de-operacion': (t, d) => respTabla(t, d) };

test('«Ahora tú» (400 semillas): la opción correcta es la del intérprete aparte, y ninguna otra lo es', () => {
  for (const i of def.ideas) {
    const tipos = new Set();
    for (let s = 0; s < 400; s++) {
      const c = i.ahoraTu.generar(s), t = plano(c.pregunta), r = RESP[i.id](t, c.dibujo && c.dibujo.datos);
      assert.equal(correcta(c.opciones), r, `${i.id} ${s}: ${t}`);
      assert.equal(c.opciones.filter(o => o.texto === r).length, 1, `${i.id} ${s}`);
      assert.equal(new Set(c.opciones.map(o => o.texto)).size, c.opciones.length, `${i.id} ${s}: opciones repetidas`);
      assert.ok(c.opciones.length >= 4, `${i.id} ${s}: ${c.opciones.length} opciones`);
      for (const o of c.opciones) if (!o.correcta) assert.ok(o.siFuera && /^DF-\d\d$/.test(o.error), `${i.id} ${s}`);
      assert.ok(Array.isArray(c.datos) && c.datos.length, `${i.id} ${s}: sin Datos`);
      tipos.add(s % 3);
    }
    assert.equal(tipos.size, 3);
  }
});

test('«Así se resuelve» (200 semillas): la respuesta es la del intérprete aparte', () => {
  for (const i of def.ideas) for (let s = 0; s < 200; s++) {
    const c = i.resuelve.generar(s), t = plano(c.enunciado);
    assert.equal(plano(c.respuesta), RESP[i.id](t, c.dibujo && c.dibujo.datos), `${i.id} ${s}: ${t}`);
  }
});

test('los ejemplos: la respuesta es la del intérprete aparte (los de «hallar el inicio» y el dato que falta, probando valor por valor)', () => {
  let n = 0;
  for (const i of def.ideas) for (const [k, e] of i.ejemplos.entries()) {
    const t = plano(e.enunciado), d = e.figura && e.figura.datos, resp = plano(e.respuesta).replace(/^[A-E], /, ''), donde = `${i.id} ejemplo ${k + 1}`;
    let r;
    if (d && d.nodos && /x = \?/.test(d.nodos[0].t)) {
      // Hallar el inicio: se prueba cada inicio de 1 a 60.
      const fin = +t.match(/termina con x = (\d+)/)[1], sirven = [];
      for (let x0 = 1; x0 <= 60; x0++) { const dd = Object.assign({}, d, { nodos: d.nodos.map((nd, j) => (j ? nd : Object.assign({}, nd, { t: `Inicio: x = ${x0}` }))) }); if (ejecutar(dd).env.x === fin) sirven.push(x0); }
      r = sirven.length === 1 ? num(sirven[0]) : `Con ${sirven.sort((a, b) => b - a).join(' o con ')}`;
    } else if (d && d.nodos) { const run = ejecutar(d); r = run ? respDiagrama(t, d) : 'No termina nunca'; }
    else if (/Si n ∗ (\d+) = (\d+)/.test(t)) {
      const [, b, v] = t.match(/Si n ∗ (\d+) = (\d+)/).map(Number), sirven = [];
      if (i.id === 'operadores') { const f = leerDefs(t)['∗']; for (let x = 1; x <= 60; x++) if (f(x, b) === v) sirven.push(x); } else { const T = Tabla(d); for (const x of T.el) if (T.op(x, b) === v) sirven.push(x); }
      assert.equal(sirven.length, 1, donde); r = num(sirven[0]);
    } else if (i.id === 'operadores') r = respOperador(t);
    else if (/¿Tiene elemento neutro\?/.test(t)) r = Tabla(d).neutros.length ? num(Tabla(d).neutros[0]) : 'No tiene';
    else r = respTabla(t, d);
    assert.equal(resp.replace(/ (valores|vueltas|vuelta)$/, '').replace(/^(\d+)$/, '$1'), r.replace(/ (vueltas|vuelta)$/, ''), `${donde}: ${t}`);
    if (e.alternativas) assert.equal(e.alternativas.filter(a => plano(a) === resp).length, 1, donde);
    n++;
  }
  assert.equal(n, 90);
});

test('las predicciones, resueltas aparte', () => {
  const p = id => idea(id).predice;
  assert.equal(correcta(p('paso-a-paso').opciones), num(ejecutar(p('paso-a-paso').dibujo.datos).env.x));
  const ag = ejecutar(p('condicion').dibujo.datos);
  assert.equal(ag.env.x, 4); assert.ok(ag.camino.includes('cobrar S/ 8') && !ag.camino.includes('cobrar S/ 12'));
  assert.equal(correcta(p('condicion').opciones), 'Cobra S/ 8');
  assert.equal(ejecutar(p('seguir-un-bucle').dibujo.datos).vueltas, 0); assert.equal(correcta(p('seguir-un-bucle').opciones), 'Ninguna');
  const m = ejecutar(p('contador-y-acumulador').dibujo.datos);
  assert.deepEqual(m.out, [1, 2, 4, 8, 16]); assert.equal(correcta(p('contador-y-acumulador').opciones), '31'); assert.equal(m.env.x, 32);
  assert.equal(correcta(p('operadores').opciones), respOperador(`Se define ${plano(p('operadores').pregunta).match(/a ∗ b = 2a \+ b/)[0]}. ¿Cuánto vale 3 ∗ (1 ∗ 2)?`));
  const T = Tabla(p('tabla-de-operacion').dibujo.datos);
  assert.deepEqual(T.neutros, [3]); assert.equal(correcta(p('tabla-de-operacion').opciones), '3');
  // Los valores de los distractores escritos a mano, con la cuenta de su error.
  assert.deepEqual(p('paso-a-paso').opciones.map(o => o.texto).sort(), [String((4 + 3) * 2), String(2 * 4 + 3), String(4 + 3), String(2 * 4)].sort());
  assert.deepEqual(p('contador-y-acumulador').opciones.map(o => o.texto).sort(), ['32', '5', '31', String(1 + 2 + 4 + 8)].sort());
  const f = (a, b) => 2 * a + b;
  assert.deepEqual(p('operadores').opciones.map(o => o.texto).sort(), [String(f(f(3, 1), 2)), String(f(3, f(1, 2))), String(f(f(1, 2), 3)), String(3 * 1 * 2)].sort());
  assert.equal(T.op(1, 2), 4); assert.equal(T.op(2, 3), 2); assert.equal(T.op(4, 3), 4); assert.equal(T.op(4, 1), 2); assert.equal(T.op(4, 2), 3);
  for (const i of def.ideas) assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1);
});

test('las misiones: no están cumplidas al abrir y las cumple solo lo que dice la cuenta aparte', () => {
  const casos = id => { const j = idea(id).juega, base = Teoria.inicio(j); assert.ok(!j.mision.logrado(base), `${id}: cumplida al abrir`); return Teoria.grilla(j.controles).map(v => Object.assign({}, base, v)).map(v => ({ v, ok: j.mision.logrado(v), d: j.dibujo(v).datos })); };
  for (const c of casos('paso-a-paso')) assert.equal(c.ok, ejecutar(c.d).env.x === 7, JSON.stringify(c.v));
  assert.equal(casos('paso-a-paso').filter(c => c.ok).length, 2);
  const ag = casos('condicion'), porNo = ag.filter(c => ejecutar(c.d).camino.includes('cobrar S/ 8')).map(c => c.v.m);
  for (const c of ag) assert.equal(c.ok, c.v.m === Math.max(...porNo), JSON.stringify(c.v));
  assert.ok(!ag.some(c => c.v.m === 3), 'el paquete de 3 kg es de la predicción: no está en el mostrador');
  for (const c of casos('seguir-un-bucle')) { const r = ejecutar(c.d); assert.equal(c.ok, r.env.x === 22 && r.vueltas === 3, JSON.stringify(c.v)); assert.ok(r.vueltas >= 1, 'el juego no muestra un bucle sin vueltas (es la predicción)'); }
  assert.equal(casos('seguir-un-bucle').filter(c => c.ok).length, 1);
  for (const c of casos('contador-y-acumulador')) assert.equal(c.ok, ejecutar(c.d).env.S === 25, JSON.stringify(c.v));
  assert.ok(casos('contador-y-acumulador').some(c => c.ok));
  for (const c of casos('operadores')) assert.equal(c.ok, 2 * c.v.a + c.v.b === 9 && 2 * c.v.b + c.v.a === 12, JSON.stringify(c.v));
  assert.equal(casos('operadores').filter(c => c.ok).length, 1);
  for (const c of casos('tabla-de-operacion')) assert.equal(c.ok, c.v.a === 3 && c.v.b >= 1 && (c.v.a + c.v.b) % 4 === 0, JSON.stringify(c.v));
  assert.equal(casos('tabla-de-operacion').filter(c => c.ok).length, 1);
});

test('la tabla de la perilla es «partir de a y girar b clics», y el juego enciende la casilla que toca', () => {
  const j = idea('tabla-de-operacion').juega;
  for (const v of Teoria.grilla(j.controles)) {
    const d = j.dibujo(v).datos, T = Tabla(d);
    assert.equal(T.op(v.a, v.b), (v.a + v.b) % 4); assert.equal(d.perilla.pos, (v.a + v.b) % 4); assert.equal(d.perilla.desde, v.a);
    assert.ok(plano(j.lectura(v)).startsWith(`${v.a} ∗ ${v.b} = ${(v.a + v.b) % 4}:`));
    assert.ok(!/\b1 clics\b/.test(plano(j.lectura(v))));
  }
});

test('«En el mundo», resuelto aparte', () => {
  const ok = id => correcta(idea(id).mundo.pregunta.opciones), ops = id => idea(id).mundo.pregunta.opciones.map(o => o.texto);
  assert.deepEqual(ops('paso-a-paso').sort(), [String(6 * 2 - 5), String((6 - 5) * 2), String(6 - 5), String(6 * 2)].sort()); assert.equal(ok('paso-a-paso'), '7');
  assert.ok(3 >= 3 && !(3 > 3)); assert.match(ok('condicion'), /^Por «sí»/);
  let x = 21, pasos = 0, div = 0; const vals = [21];
  while (x !== 1) { if (x % 2 === 0) { x /= 2; div++; } else x = 3 * x + 1; pasos++; vals.push(x); }
  assert.equal(ok('seguir-un-bucle'), `${pasos} vueltas`); assert.deepEqual(vals, [21, 64, 32, 16, 8, 4, 2, 1]);
  assert.deepEqual(ops('seguir-un-bucle').sort(), [`${pasos} vueltas`, `${vals.length} vueltas`, `${div} vueltas`].sort());
  assert.ok(String(2 ** 68).length >= 21 || 2 ** 68 > 1e20, 'todos los números de hasta 20 cifras son menores que 2⁶⁸');
  // Luhn con 2 5 8 3: de derecha a izquierda, se duplica uno de cada dos (el 8 y el 2); si pasa de 9, se resta 9.
  const dig = [2, 5, 8, 3].reverse(); let S = 0, sinDup = 0, sinRestar = 0;
  dig.forEach((q, k) => { let v = k % 2 ? 2 * q : q; sinRestar += v; if (v > 9) v -= 9; S += v; sinDup += q; });
  assert.equal(ok('contador-y-acumulador'), String(S)); assert.deepEqual(ops('contador-y-acumulador').sort(), [String(S), String(sinDup), String(sinRestar), String(dig.length)].sort());
  const pm = (a, b) => (a + b) / 2;
  assert.equal(pm(pm(12, 16), 20), 17); assert.equal(pm(12, pm(16, 20)), 15); assert.equal((12 + 16 + 20) / 3, 16);
  assert.equal(ok('operadores'), String(pm(pm(4, 8), 12))); assert.deepEqual(ops('operadores').sort(), [String(pm(pm(4, 8), 12)), String((4 + 8 + 12) / 3), String(pm(4, pm(8, 12)))].sort());
  // Piedra, papel o tijera: a ∗ b es el que gana (o el mismo). Ningún gesto deja igual a los otros dos.
  const G = ['piedra', 'papel', 'tijera'], gana = (a, b) => (a === b ? a : (G.indexOf(a) + 1) % 3 === G.indexOf(b) ? b : a);
  assert.deepEqual(G.map(b => gana('piedra', b)), ['piedra', 'papel', 'piedra']);
  assert.equal(G.filter(e => G.every(a => gana(e, a) === a && gana(a, e) === a)).length, 0); assert.equal(ok('tabla-de-operacion'), 'Ninguno de los tres');
  for (const i of def.ideas) assert.ok(i.mundo.fuente.length >= 8);
});

// Todo el texto que ve el alumno, con 60 semillas de los ejercicios.
function textos() {
  const out = [];
  const anda = x => { if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) { out.push(plano(x)); x.forEach(y => { if (y && typeof y === 'object' && !('t' in y) && !('negrita' in y)) anda(y); }); } else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (typeof v !== 'function' && !['pieza', 'dibujo', 'figura', 'revelar', 'datosFig', 'estado', 'id', 'error', '_caso', 'v', 'controles'].includes(k) && !(k === 'datos' && v && v.escena)) anda(v); } };
  for (const i of def.ideas) {
    anda([i.titulo, i.pregunta, i.aprendizaje, i.actividad]); anda(i.lee); anda(i.predice); anda(i.mira.pasos); anda(i.regla); anda(i.mundo); anda(i.ejemplos);
    anda([i.juega.consigna, i.juega.voz, i.juega.mision.texto, i.juega.mision.bien, i.juega.leyenda]);
    for (const v of Teoria.grilla(i.juega.controles)) out.push(plano(i.juega.lectura(Object.assign({}, Teoria.inicio(i.juega), v))));
    for (let s = 0; s < 60; s++) { anda(i.ahoraTu.generar(s)); anda(i.resuelve.generar(s)); }
  }
  anda(def.glosario.map(g => [g.termino, g.def, g.simple, g.ejemplos])); anda(def.historia.texto);
  return out;
}
const TEXTOS = textos();

test('el texto no trae «_», «^», «**», NaN, undefined ni «[object Object]»; concuerda en número', () => {
  assert.ok(TEXTOS.length > 5000, `${TEXTOS.length}`);
  for (const t of TEXTOS) {
    assert.ok(!/[_^]|\*\*|NaN|undefined|\[object|Infinity|\bnull\b/.test(t), t);
    assert.ok(!/\b1 (vueltas|valores|clics|veces|cajas)\b|\b0 vueltas\b(?!:| |$)|(^|[^\d,])1[a-zA-Z]\b(?! ←)/.test(t.replace(/\b1 [∗#]/g, '')), t);
    assert.ok(!/\d\.\d/.test(t), `decimal con punto: ${t}`);
    assert.ok(!/← 1[xy]\b|[+−] −|− -|\+ -/.test(t), t);
  }
});

// Auditoría (10 dic): frases del resuelto que decían algo falso o torcido en algunos casos.
test('los resueltos dicen lo que de verdad pasa: valor al llegar a «Fin», caja que lee otra variable, cero vueltas, el otro paréntesis', () => {
  const casos = [];
  for (const i of def.ideas) {
    for (const e of i.ejemplos) casos.push({ sol: e.solucion, d: e.figura && e.figura.datos, t: plano(e.enunciado) });
    for (let s = 0; s < 200; s++) { const c = i.resuelve.generar(s); casos.push({ sol: c.pasos || c.solucion, d: c.dibujo && c.dibujo.datos, t: plano(c.enunciado) }); }
  }
  for (const { sol, d, t } of casos) {
    const txt = (sol || []).map(p => plano(p.texto ?? p)).join(' ');
    let m;
    if (d && d.nodos && (m = txt.match(/Al llegar a «Fin», (\w) vale (−?\d+)/))) assert.equal(num(ejecutar(d).env[m[1]]), m[2], `${t}: ${txt}`);
    assert.ok(!/toma el valor que (\w) tiene[^.]*le suma el valor de \1\b/.test(txt), txt);
    assert.ok(!(/0 vueltas|ninguna vez/.test(txt) && /la última vuelta/.test(txt)), txt);
    assert.ok(!/\bSon 1 /.test(txt), `concordancia: ${txt}`);
    if (/\) [+−] \(/.test(t)) assert.ok(!/Ese resultado ocupa/.test(txt), `${t}: ${txt}`);
  }
  // «recibe» es el término del glosario para «←»: no se usa con otro sentido (tarjetas que entran, un frasco que se llena).
  for (const i of def.ideas) {
    const t = plano([i.lee.tarjetas.map(x => x.texto), i.juega.consigna, i.juega.voz, i.ejemplos.map(e => e.enunciado)].flat(3));
    assert.ok(!/\brecibe (la segunda|las mismas|los datos|dos tarjetas|S\/)/.test(t), `${i.id}: «recibe» con otro sentido`);
  }
  const m6 = idea('tabla-de-operacion').mundo;
  assert.ok(!/no tiene neutro|no existe|ninguno/i.test(m6.hecho + plano(m6.parrafos)), '«En el mundo» de la idea 6 regala su pregunta');
});

// Auditoría (10 dic): en «Ahora tú» de los bucles y los registros la correcta era siempre la misma al ordenar las opciones
// (la segunda o la tercera menor, o la mayor): se adivinaba sin leer. Por tipo, ni casi siempre ni casi nunca un extremo.
test('fuga de forma en «Ahora tú»: la correcta es la mayor o la menor entre 1 y 3 de cada 4 veces, por tipo', () => {
  const v = t => { const m = /^(Ninguna|−?\d+)/.exec(String(t)); return m ? (m[1] === 'Ninguna' ? 0 : +m[1].replace('−', '-')) : NaN; };
  const malos = [];
  for (const i of def.ideas) for (let tipo = 0; tipo < 3; tipo++) {
    let n = 0, ext = 0;
    for (let s = tipo; s < 1200; s += 3) {
      const c = i.ahoraTu.generar(s), vs = c.opciones.map(o => v(o.texto));
      if (vs.some(Number.isNaN)) continue;
      const cv = vs[c.opciones.findIndex(o => o.correcta)]; n++;
      if (cv === Math.max(...vs) || cv === Math.min(...vs)) ext++;
    }
    if (n >= 100 && (ext / n < 0.1 || ext / n > 0.75)) malos.push(`${i.id} tipo ${tipo}: ${Math.round(100 * ext / n)} %`);
  }
  assert.deepEqual(malos, []);
});

// Lector en frío, ronda 1 (10 dic).
test('lector en frío: lo que trabó al lector queda resuelto', () => {
  const crudo = x => (Array.isArray(x) ? x.map(crudo).join('') : x && typeof x === 'object' ? String(x.t ?? x.negrita ?? '') : String(x ?? ''));
  // La regla de contador y acumulador dibuja un diagrama con C y S, y su nota habla de ellos.
  const r4 = idea('contador-y-acumulador').regla.dibujo.datos, cajas4 = r4.nodos.map(nd => nd.t).join(' | ');
  assert.ok(/C ← C \+ 1/.test(cajas4) && /S ← S \+ x/.test(cajas4), cajas4);
  const r = ejecutar(r4); assert.equal(r.env.C, 5); assert.equal(r.env.S, 31);
  // La Predice que estrena «mostrar x» lo explica en sus Datos.
  assert.ok(idea('contador-y-acumulador').predice.datos.some(l => /^mostrar x:/.test(l)));
  // Las dos máquinas encadenadas llevan una flecha de la primera a la segunda, en el lugar del paréntesis.
  const i5 = idea('operadores');
  for (const f of [i5.predice.dibujo.datos, i5.predice.revelar.datos, i5.mira.datos, i5.regla.dibujo.datos]) assert.equal(f.enlace, 'b');
  for (const e of i5.ejemplos) {
    const t = plano(e.enunciado), m = e.figura && e.figura.datos.maquinas;
    if (/\(\d+ [∗#] \d+\) [∗#]/.test(t)) assert.equal(e.figura.datos.enlace, 'a', t);
    else if (/[∗#] \(\d+ [∗#] \d+\)/.test(t)) assert.equal(e.figura.datos.enlace, 'b', t);
    else if (m && m.length > 1) assert.ok(!e.figura.datos.enlace, t);
    assert.ok(!/\d [∗#] \d/.test(crudo(e.enunciado)), `operador partible: ${t}`);
  }
  assert.ok(!/paréntesis/.test(i5.ahoraTu.voz.split(';')[0]), 'la voz de «Ahora tú» no supone un paréntesis');
  assert.ok(!/entra primero|entra segundo/.test(i5.juega.leyenda.map(l => l.t).join(' ')), 'la leyenda no ata el color a la máquina');
  // «·» no separa igualdades (se lee como producto).
  for (const i of def.ideas) for (const ec of [i.regla.ecuacion].concat((i.mira.pasos || []).map(p => p.ecuacion))) assert.ok(!/ {2}· {2}/.test(crudo(ec || [])), `${i.id}: «·» como separador`);
  // Luhn recuerda la regla del doble en la pregunta; piedra, papel o tijera dice el orden de filas y columnas.
  assert.ok(/se le resta 9/.test(idea('contador-y-acumulador').mundo.pregunta.texto));
  assert.ok(/orden piedra, papel y tijera/.test(plano(idea('tabla-de-operacion').mundo.parrafos)));
});

test('cada letra tiene su color en toda la unidad (molde §5b)', () => {
  const COLOR = { x: 'c-o', a: 'c-o', y: 'c-i', S: 'c-i', b: 'c-i' }, vistos = {};
  const anda = x => { if (Array.isArray(x)) x.forEach(anda); else if (x && typeof x === 'object') { if (typeof x.t === 'string' && x.v && /^[a-zA-Z]$/.test(x.t)) { assert.equal(x.v, COLOR[x.t], `«${x.t}» en ${x.v}`); vistos[x.t] = 1; } for (const v of Object.values(x)) if (v && typeof v === 'object') anda(v); } };
  for (const i of def.ideas) { anda([i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, i.juega.leyenda]); for (let s = 0; s < 30; s++) { anda(i.ahoraTu.generar(s)); anda(i.resuelve.generar(s)); } }
  assert.deepEqual(Object.keys(vistos).sort(), ['S', 'a', 'b', 'x', 'y']);
  // C, e y n van en tinta: nunca como parte con color.
  assert.deepEqual(Object.keys(def.letras).sort(), ['C', 'S', 'a', 'b', 'e', 'n', 'x', 'y']);
});

test('«Ahora tú» y «Así se resuelve» no repiten el caso de la predicción, de un ejemplo ni entre sí (los primeros)', () => {
  for (const i of def.ideas) {
    const fijos = new Set(i.ejemplos.map(e => plano(e.enunciado) + JSON.stringify((e.figura || {}).datos || '')));
    fijos.add(plano(i.predice.pregunta) + JSON.stringify(i.predice.dibujo.datos));
    const res = new Set();
    for (let s = 0; s < 12; s++) { const c = i.resuelve.generar(s); res.add(plano(c.enunciado) + JSON.stringify(c.dibujo.datos)); }
    assert.ok(res.size >= 6, `${i.id}: ${res.size} casos distintos en «Así se resuelve»`);
    for (let s = 0; s < 60; s++) { const c = i.ahoraTu.generar(s), k = plano(c.pregunta) + JSON.stringify(c.dibujo.datos); assert.ok(!fijos.has(k), `${i.id} ${s}: repite un caso fijo`); if (s < 12) assert.ok(!res.has(k), `${i.id} ${s}: repite «Así se resuelve»`); }
    // El diagrama de un ejercicio no es el de la predicción con otro inicio.
  }
});

test('los ejemplos de nivel 3: letras repartidas de A a E en cada idea, y cada incorrecta nombrada en el resuelto', () => {
  for (const i of def.ideas) {
    const n3 = i.ejemplos.filter(e => e.nivel === 3);
    assert.deepEqual(n3.map(e => plano(e.respuesta)[0]).sort(), ['A', 'B', 'C', 'D', 'E'], i.id);
    for (const e of n3) { const sol = e.solucion.map(x => plano(x.texto)).join(' '), resp = plano(e.respuesta).replace(/^[A-E], /, ''); for (const a of e.alternativas) if (plano(a) !== resp) assert.ok(sol.toLowerCase().includes(plano(a).toLowerCase()), `${i.id} «${e.titulo}»: falta ${plano(a)}`); }
  }
});

test('validador con calidad 2 simulada, 200 semillas: sin hallazgos', () => {
  const c = require('../../../catalogo/cursos/razonamiento-matematico.json').unidades.find(u => u.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: c.temas, semillas: 200 });
  assert.deepEqual(p, [], p.join('\n'));
});
