// Pruebas propias de «Trazos de figuras y perímetros» (etapa 18, 22 dic 2026). Rehacen las cuentas por otro camino, sin
// el motor de la unidad: los grados se cuentan en la figura que ve el alumno (sus tramos dibujados), los recorridos con
// Dijkstra y un emparejamiento por máscara de bits, los perímetros con bordes de cuadritos o lados del polígono, y los
// arcos con sus diámetros. Con eso se comprueban los ejemplos, las predicciones, las misiones, «Ahora tú» y «Así se
// resuelve». Además: el motor del generador da lo mismo que el de la unidad, una sola opción correcta, colores por letra,
// letras de nivel 3 repartidas, la mesa 3D intacta y el validador con calidad 2 simulada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./trazos-y-perimetros.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Gen = require('../../../plantillas/rm-trazos-ideas/generador.js');
const idea = id => def.ideas.find(i => i.id === id);
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.negrita ?? '') : String(x ?? ''));
const correcta = ops => ops.find(o => o.correcta).texto;
const M = def._motor;

// ---------- Cuentas aparte ----------
function grados(aristas) { const g = {}; for (const [a, b] of aristas) { g[a] = (g[a] || 0) + 1; g[b] = (g[b] || 0) + 1; } return g; }
function dijkstra(aristas, s) {
  const d = { [s]: 0 }, hecho = new Set();
  for (;;) {
    let v = null;
    for (const k of Object.keys(d)) if (!hecho.has(k) && (v === null || d[k] < d[v])) v = k;
    if (v === null) return d;
    hecho.add(v);
    for (const [a, b, l] of aristas) { const w = a === v ? b : b === v ? a : null; if (w !== null && d[v] + l < (d[w] ?? Infinity)) d[w] = d[v] + l; }
  }
}
function emparejar(S, D) {
  const memo = new Map(), n = S.length;
  const f = m => { if (m === (1 << n) - 1) return 0; if (memo.has(m)) return memo.get(m); let i = 0; while (m >> i & 1) i++; let best = Infinity; for (let j = i + 1; j < n; j++) if (!(m >> j & 1)) best = Math.min(best, D[S[i]][S[j]] + f(m | 1 << i | 1 << j)); memo.set(m, best); return best; };
  return f(0);
}
function recorridoAparte(aristas, modo, ini, fin) {
  const g = grados(aristas), imp = Object.keys(g).filter(v => g[v] % 2), L = aristas.reduce((s, e) => s + e[2], 0);
  const D = Object.fromEntries(Object.keys(g).map(v => [v, dijkstra(aristas, v)]));
  if (modo === 'cerrado') return L + emparejar(imp, D);
  if (modo === 'fijos') { const S = ini === fin ? imp : imp.filter(x => x !== ini && x !== fin).concat([ini, fin].filter(x => !imp.includes(x))); return L + emparejar(S, D); }
  if (imp.length <= 2) return L;
  let best = Infinity;
  for (let i = 0; i < imp.length; i++) for (let j = i + 1; j < imp.length; j++) best = Math.min(best, emparejar(imp.filter((_, k) => k !== i && k !== j), D));
  return L + best;
}
function piezasAparte(rects) {
  const b = new Map();
  for (const [x, y, a, h] of rects) for (let i = 0; i < a; i++) for (let j = 0; j < h; j++)
    for (const e of [`h${x + i},${y + j}`, `h${x + i},${y + j + 1}`, `v${x + i},${y + j}`, `v${x + i + 1},${y + j}`]) b.set(e, (b.get(e) || 0) + 1);
  return [...b.values()].filter(k => k === 1).length;
}
const polAparte = pts => Math.round(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]); }, 0) * 1e6) / 1e6;
const n2 = v => String(Math.round(v * 1000) / 1000).replace('.', ',');
const piAparte = (k, m) => `${k ? `${k === 1 ? '' : n2(k)}π` : ''}${k && m ? ' + ' : ''}${m ? n2(m) : ''} cm`;

// Lee los tramos y sus medidas de una figura de la pieza (las copias repetidas no cuentan).
function redDeFigura(fig) {
  const ar = fig.datos.aristas.filter(a => !a.rep || a.largo).map(a => [a.de, a.a, a.largo ? parseFloat(a.largo.replace(',', '.')) : 1]);
  const vistos = new Set();
  return ar.filter(([a, b]) => { const k = [a, b].sort().join(''); if (vistos.has(k)) return false; vistos.add(k); return true; });
}

test('los 90 ejemplos: la respuesta es la de la cuenta aparte', () => {
  assert.equal(M.CUENTAS.length, 90);
  for (const c of M.CUENTAS) {
    let r;
    if (c.idea === 1) {
      const g = grados(c.aristas), imp = Object.keys(g).filter(v => g[v] % 2).sort(), una = M.analizar({ nodos: Object.keys(g).map(id => ({ id })), aristas: c.aristas.map(e => [e[0], e[1], 1]) }).conexo;
      r = c.pide === 'impares' ? String(imp.length) : !una || imp.length > 2 ? 'No sale sin repetir'
        : c.pide === 'sale' ? (imp.length ? 'Sí, de un impar al otro' : 'Sí, y termina donde empezó') : imp.length ? `Desde ${imp[0]} o desde ${imp[1]}` : 'Desde cualquier vértice';
    } else if (c.idea === 2) r = `${n2(recorridoAparte(c.aristas, c.modo))} cm`;
    else if (c.idea === 3) r = `${n2(recorridoAparte(c.aristas, 'fijos', c.ini, c.fin))} cm`;
    else if (c.idea === 4) r = `${piezasAparte(c.rects)} cm`;
    else if (c.idea === 5) r = `${n2(polAparte(c.pts))} ${c.respuesta.split(' ').pop()}`;
    else r = piAparte(c.curvos.reduce((s, d) => s + d / 2, 0), c.rectos);
    assert.equal(c.respuesta, r, `idea ${c.idea}, «${c.titulo}»`);
  }
  for (const i of def.ideas) assert.equal(i.ejemplos.length, 15, i.id);
});

test('las predicciones, resueltas aparte', () => {
  const P = id => correcta(idea(id).predice.opciones);
  // 1: la reja del corral, contada en su propio dibujo.
  const g1 = grados(redDeFigura(idea('un-solo-trazo').predice.revelar)), imp1 = Object.keys(g1).filter(v => g1[v] % 2);
  assert.equal(imp1.length, 2);
  assert.equal(P('un-solo-trazo'), 'Desde una esquina de abajo');
  // 2: la ventana de 6 × 4 con su cruz, cerrada.
  assert.equal(P('recorrido-minimo'), `${recorridoAparte(redDeFigura(idea('recorrido-minimo').predice.dibujo), 'cerrado')} cm`);
  assert.equal(P('recorrido-minimo'), '40 cm');
  // 3: la T de A a B.
  assert.equal(P('extremos-fijos'), `${recorridoAparte([['A', 'O', 4], ['O', 'B', 6], ['O', 'C', 3]], 'fijos', 'A', 'B')} cm`);
  // 4: el bloque de 2 × 2 tarjetas de 6 × 4.
  assert.equal(P('piezas-juntas'), `${piezasAparte([[0, 0, 6, 4], [6, 0, 6, 4], [0, 4, 6, 4], [6, 4, 6, 4]])} cm`);
  // 5: la huerta con entrante: rectángulo de 10 × 6 más dos paredes de 2.
  assert.equal(P('deslizar-lados'), `${2 * (10 + 6) + 2 * 2} m`);
  // 6: arriba 12 cm de diámetro, abajo tres de 4.
  assert.equal(P('arcos-que-suman'), piAparte(12 / 2 + 3 * 4 / 2, 0));
  for (const i of def.ideas) assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1, i.id);
});

test('las misiones: no están cumplidas al abrir y las cumple solo lo que dice la cuenta aparte', () => {
  const inicio = i => Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
  for (const i of def.ideas) assert.equal(i.juega.mision.logrado(inicio(i)), false, `${i.id}: cumplida al abrir`);
  const todos = i => i.juega.controles.reduce((acc, c) => acc.flatMap(v => c.opciones.map(o => Object.assign({}, v, { [c.id]: o.valor }))), [{}]);
  const logra = id => todos(idea(id)).filter(v => idea(id).juega.mision.logrado(v));
  // 1: solo los diseños de 2 impares, desde un impar.
  assert.deepEqual(logra('un-solo-trazo').map(v => v.dis + v.ini).sort(), ['barraE', 'barraF', 'diagonalA', 'diagonalC']);
  // 2: repetir el palo vertical (4 cm) es lo mínimo que deja 2 impares.
  assert.deepEqual(logra('recorrido-minimo').map(v => v.rep), ['vertical']);
  // 3: de B a E o de E a B (los dos impares de la estructura de dos paños).
  assert.deepEqual(logra('extremos-fijos').map(v => v.ini + v.fin).sort(), ['BE', 'EB']);
  // 4: cuatro tarjetas por el lado de 6: 80 − 2 · 18 = 44.
  assert.deepEqual(logra('piezas-juntas').map(v => v.n + v.lado), ['4largo']);
  assert.equal(piezasAparte([0, 1, 2, 3].map(k => [0, 4 * k, 6, 4])), 44);
  // 5 y 6.
  assert.deepEqual(logra('deslizar-lados').map(v => v.n + v.ver), ['5si']);
  assert.deepEqual(logra('arcos-que-suman').map(v => v.n), [6]);
});

test('«Ahora tú» (300 semillas) y «Así se resuelve» (150): una sola correcta y la cuenta aparte la confirma en los trazos', () => {
  for (const i of def.ideas) for (let s = 0; s < 300; s++) {
    const q = i.ahoraTu.generar(s);
    assert.equal(q.opciones.filter(o => o.correcta).length, 1, `${i.id} ${s}`);
    assert.equal(new Set(q.opciones.map(o => o.texto)).size, q.opciones.length, `${i.id} ${s}: opciones repetidas`);
    for (const o of q.opciones) if (!o.correcta) assert.ok(o.siFuera && o.error, `${i.id} ${s}: incorrecta sin explicar`);
    if (i.id === 'recorrido-minimo' || i.id === 'extremos-fijos') {
      const ar = redDeFigura(q.dibujo), m = plano(q.pregunta).match(/Empieza en (\w) y termina en (\w)/);
      const t = m ? recorridoAparte(ar, 'fijos', m[1], m[2]) : recorridoAparte(ar, /vuelve a su punto de partida/.test(q.pregunta) ? 'cerrado' : 'libre');
      assert.equal(correcta(q.opciones), `${n2(t)} cm`, `${i.id} ${s}`);
    }
  }
  for (const i of def.ideas) for (let s = 0; s < 150; s++) {
    const r = i.resuelve.generar(s);
    assert.ok(r.pasos.length >= 3 && r.pasos.length <= 6, `${i.id} ${s}`);
    assert.ok(plano(r.respuesta).trim(), `${i.id} ${s}`);
  }
});

test('el motor del generador da lo mismo que el de la unidad (redes al azar)', () => {
  for (let s = 0; s < 300; s++) {
    const r = (k => () => { k = (k * 1103515245 + 12345) % 2147483648; return k / 2147483648; })(s + 1);
    const ids = 'ABCDEF'.split(''), ar = [];
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (r() < 0.45) ar.push([ids[a], ids[b], 1 + Math.floor(r() * 6)]);
    if (ar.length < 2) continue;
    const R = { nodos: ids.map(id => ({ id, x: 0, y: 0 })), aristas: ar };
    if (!M.analizar(R).conexo) continue;
    for (const modo of [{ tipo: 'libre' }, { tipo: 'cerrado' }, { tipo: 'fijos', ini: ar[0][0], fin: ar[ar.length - 1][1] }]) {
      const a = M.minimo(R, modo).T, b = Gen.calc.recorrido(R, modo).T;
      assert.equal(a, b, `semilla ${s}, ${modo.tipo}`);
      assert.equal(a, recorridoAparte(ar, modo.tipo, modo.ini, modo.fin), `semilla ${s}, ${modo.tipo}: aparte`);
    }
  }
});

test('cada letra tiene su color en toda la unidad (molde §5b) y lo pedido no va en violeta antes de responder', () => {
  const COLOR = { T: 'c-f', P: 'c-f', R: 'c-i', c: 'c-h', h: 'c-h', a: 'c-o', D: 'c-o' };
  const vistos = [];
  const recorrer = x => { if (Array.isArray(x)) x.forEach(recorrer); else if (x && typeof x === 'object') { if (typeof x.v === 'string' && typeof x.t === 'string') vistos.push(x); else Object.values(x).forEach(recorrer); } };
  for (const i of def.ideas) recorrer([i.juega.leyenda, i.mira.pasos, i.regla, i.ejemplos]);
  for (const x of vistos) if (COLOR[x.t]) assert.equal(x.v, COLOR[x.t], `«${x.t}» en ${x.v}`);
  const verde = JSON.stringify(def.ideas.map(i => [i.lee, i.juega.dibujo(Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]))), i.predice.dibujo, i.mira, i.regla]));
  assert.ok(!/c-d|"color":"d"/.test(verde), 'sin verde');
  for (const i of def.ideas) assert.ok(!/"color":"f"/.test(JSON.stringify(i.predice.dibujo)), `${i.id}: violeta en la figura de Predice`);
});

test('los ejemplos de nivel 3: letras repartidas de A a E en cada idea, y cada incorrecta nombrada en el resuelto', () => {
  for (const i of def.ideas) {
    const n3 = i.ejemplos.filter(e => e.nivel === 3);
    assert.equal(n3.length, 5, i.id);
    assert.deepEqual(n3.map(e => e.respuesta[0].negrita).sort(), ['A', 'B', 'C', 'D', 'E'], i.id);
    for (const e of n3) {
      const sol = plano(e.solucion.map(l => l.texto));
      for (const a of e.alternativas) if (a !== plano(e.respuesta.slice(2))) assert.ok(sol.includes(a), `${i.id} «${e.titulo}»: no nombra «${a}»`);
    }
    for (const n of [1, 2]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
  }
});

test('el laboratorio: la mesa 3D de la Mesa 8 va primera, con su id, su pieza y sus ideas', () => {
  assert.equal(def.laboratorio[0].id, 'hormiga-3d');
  assert.equal(def.laboratorio[0].pieza, 'rm-trazo-3d');
  assert.deepEqual(def.laboratorioIdeas['hormiga-3d'], ['un-solo-trazo', 'recorrido-minimo']);
  assert.deepEqual(def.laboratorio.map(m => m.id), ['hormiga-3d', 'lineas-sueltas', 'escalera-con-entrante', 'arcos-arriba-y-abajo']);
  for (const ids of Object.values(def.laboratorioIdeas)) for (const id of ids) assert.ok(idea(id), id);
});

test('el texto no trae NaN, undefined ni «[object Object]»', () => {
  const txt = JSON.stringify(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, i.ahoraTu.generar(1), i.resuelve.generar(2)]));
  assert.ok(!/NaN|undefined|\[object Object\]/.test(txt));
});

test('validador con calidad 2 simulada, 200 semillas: sin hallazgos', () => {
  const cat = require('../../../catalogo/cursos/razonamiento-matematico.json');
  const u = (cat.unidades || []).find(x => `razonamiento-matematico.${x.id}` === def.unidad || x.id === def.unidad);
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 200 }), []);
});
