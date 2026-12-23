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

// ---------- Auditoría del 23 dic 2026 ----------
const inicioMesa = m => Object.fromEntries(m.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones ? c.opciones[0].valor : c.min]));
const estadosMesa = m => m.controles.reduce((acc, c) => acc.flatMap(v => (c.opciones ? c.opciones.map(o => o.valor)
  : c.id === 't' ? [0] : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso)).map(x => Object.assign({}, v, { [c.id]: x }))), [{}]);

test('el laboratorio no adelanta ninguna Predice (regla 3)', () => {
  const mesa = id => def.laboratorio.find(m => m.id === id);
  // Idea 5: la huerta de 10 × 6 m con entrante de 2 m pide 36. Ningún estado de la mesa lee 36 ni dibuja una figura de 10 × 6.
  assert.equal(correcta(idea('deslizar-lados').predice.opciones), '36 m');
  for (const v of estadosMesa(mesa('escalera-con-entrante'))) assert.ok(!/= 36 cm/.test(plano(mesa('escalera-con-entrante').lectura(v))), JSON.stringify(v));
  assert.ok(!/10 × 6/.test(mesa('escalera-con-entrante').consigna));
  // Idea 6: el listón de 12 cm con un arco arriba y tres abajo pide 12π. Ningún estado de la mesa lee 12π.
  assert.equal(correcta(idea('arcos-que-suman').predice.opciones), '12π cm');
  for (const v of estadosMesa(mesa('arcos-arriba-y-abajo'))) {
    assert.ok(!/12π/.test(plano(mesa('arcos-arriba-y-abajo').lectura(v))), JSON.stringify(v));
    assert.ok(!/12π/.test(mesa('arcos-arriba-y-abajo').dibujo(v).datos.pie));
  }
  assert.ok(!/12 cm/.test(mesa('arcos-arriba-y-abajo').consigna));
  // Idea 1: la reja del corral (cuadrado, dos diagonales y techo) no es la casa de la mesa: sin líneas sueltas, la casa
  // no tiene sus impares en las dos esquinas de abajo.
  const casa = mesa('lineas-sueltas').dibujo({ a1: 'a', b1: 'a', a2: 'a', b2: 'a' }).datos;
  assert.notDeepEqual(casa.nodos.filter(n => n.color === 'o').map(n => n.id).sort(), ['c', 'd']);
  // Y no se puede rearmar con las líneas sueltas: en ningún estado de los controles la figura tiene los ocho tramos de la
  // reja (los cuatro lados, las dos diagonales y el techo). Los arrastres tampoco llevan una punta a C.
  const REJA = ['ab', 'bc', 'cd', 'ad', 'ac', 'bd', 'ae', 'be'];
  for (const v of estadosMesa(mesa('lineas-sueltas'))) {
    const tramos = new Set(mesa('lineas-sueltas').dibujo(v).datos.aristas.map(e => [e.de, e.a].sort().join('')));
    assert.ok(!REJA.every(t => tramos.has(t)), JSON.stringify(v));
  }
  const ini = inicioMesa(mesa('lineas-sueltas'));
  for (const arr of mesa('lineas-sueltas').arrastres) for (let x = 0; x <= 400; x += 20) for (let y = 0; y <= 300; y += 20) {
    assert.ok(!Object.values(arr.mover([x, y], ini)).includes('c'), `${arr.id} llega a C`);
  }
});

test('el laboratorio: ningún reto está cumplido al abrir, todos se pueden cumplir y las medidas salen del dibujo', () => {
  for (const m of def.laboratorio) {
    const ini = inicioMesa(m), todos = estadosMesa(m);
    m.invitaciones.forEach((inv, k) => {
      assert.ok(!inv.logrado(ini, []), `${m.id} reto ${k + 1}: cumplido al abrir`);
      assert.ok(!inv.logrado(ini, [ini]), `${m.id} reto ${k + 1}: cumplido con solo guardar el inicio`);
      assert.ok(todos.some(x => inv.logrado(x, [])) || todos.some(x => todos.some(y => inv.logrado(y, [x, y]))), `${m.id} reto ${k + 1}: no se puede cumplir`);
    });
  }
  // La escalera: el perímetro leído es el del contorno dibujado (12 × 8 cm: 40 + 2 · entrante), con cualquier número de escalones.
  const esc = def.laboratorio.find(m => m.id === 'escalera-con-entrante');
  for (const v of estadosMesa(esc)) {
    const d = esc.dibujo(v).datos, caja = d.poligonos[0].puntos, k = (caja[1][0] - caja[0][0]) / 12, pts = d.poligonos[1].puntos;
    const largo = pts.reduce((s, q, i) => { const w = pts[(i + 1) % pts.length]; return s + Math.hypot(w[0] - q[0], w[1] - q[1]); }, 0) / k;
    assert.ok(Math.abs(largo - (40 + 2 * v.e)) < 1e-9, JSON.stringify(v));
    assert.ok(plano(esc.lectura(v)).endsWith(`= ${40 + 2 * v.e} cm`), plano(esc.lectura(v)));
  }
});

test('las fórmulas de «Datos» dicen qué es cada letra, y el texto del alumno no trae notas de trabajo', () => {
  for (const i of def.ideas) for (let s = 1; s <= 40; s++) for (const p of [i.ahoraTu.generar(s), i.resuelve.generar(s)].concat(s === 1 ? i.ejemplos : [], s === 1 ? [i.predice] : [])) {
    for (const d of p.datos || []) {
      const t = plano(d);
      if (/\bL\b/.test(t)) assert.ok(/líneas/.test(t), `${i.id}: «${t}» no dice qué es L`);
      if (/2 · c\b/.test(t)) assert.ok(/lados comunes/.test(t), `${i.id}: «${t}» no dice qué es c`);
      if (/2 · h\b/.test(t)) assert.ok(/entrantes/.test(t), `${i.id}: «${t}» no dice qué es h`);
    }
  }
  const todo = JSON.stringify(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos]));
  assert.ok(!/[Pp]or cotejar/.test(todo));
  for (let s = 1; s <= 200; s++) for (const g of [idea('recorrido-minimo').ahoraTu.generar(s).pregunta, idea('recorrido-minimo').resuelve.generar(s).enunciado]) {
    assert.ok(!/una barra que lo parten|barras que lo parte /.test(plano(g)), plano(g));
  }
});

test('los motivos de las incorrectas dicen la cuenta que de verdad da ese número', () => {
  const resuelto = (id, titulo) => idea(id).ejemplos.find(e => e.titulo === titulo).solucion.map(p => plano(p.texto)).join(' ');
  // Ventana de 6 × 4 con cruz, de O a E: L = 30; repetir solo el palo horizontal (6 cm) da 36.
  assert.match(resuelto('extremos-fijos', 'Desde el centro de la ventana'), /36 cm repite solo el palo horizontal/);
  // Cinco ramas de 1 a 5 cm: L = 15; 17 = 15 + 2, la rama de 2 cm.
  assert.match(resuelto('extremos-fijos', 'Cinco ramas'), /17 cm repite solo la rama de 2 cm/);
  // Medio círculo de radio 5: 5π + 20 cuenta dos veces el diámetro de 10 cm.
  const medio = idea('arcos-que-suman').ejemplos.find(e => /medio círculo de 5 cm de radio/.test(plano(e.enunciado)));
  assert.match(medio.solucion.map(p => plano(p.texto)).join(' '), /5π \+ 20 cm cuenta el diámetro dos veces/);
});

// ---------- Cierre de la auditoría (23 dic): datos del mundo solo con fuente leída, figuras y niveles ----------
test('«En el mundo» y la historia: solo quedan hechos con fuente leída', () => {
  assert.deepEqual(def.ideas.filter(i => i.mundo).map(i => i.id), ['recorrido-minimo', 'deslizar-lados']);
  const todo = JSON.stringify([def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo]), def.historia]);
  // Lo que no se pudo cotejar salió del texto: Kaliningrado, los sona, el trazo de Lima de 1535, Menger 1952 y «1962».
  assert.ok(!/Kaliningrado|chokwe|\bsona\b|Gerdes|1535|Lima|Menger|1952|1962|cantab/i.test(todo));
  const cartero = idea('recorrido-minimo').mundo;
  assert.match(cartero.parrafos[0], /^En 1960, el matemático chino Kwan Mei-Ko/);
  assert.match(cartero.fuente, /arXiv:2311\.17772/);
  assert.ok(cartero.fuente.length <= 140);
  // La pregunta del cartero se responde con la regla: sin impares no se repite nada.
  assert.equal(correcta(cartero.pregunta.opciones), 'Ninguna');
  const taxi = idea('deslizar-lados').mundo;
  assert.match(taxi.fuente, /arXiv:1101\.2920/);
  // 3 cuadras al este y 4 al norte: 3 + 4 = 7; en línea recta, √(9 + 16) = 5.
  assert.match(correcta(taxi.pregunta.opciones), /^7 cuadras/);
  assert.ok(taxi.pregunta.opciones.some(o => /^5 cuadras/.test(o.texto) && !o.correcta));
  assert.match(def.historia.texto, /^En 1736, Euler publicó/);
  assert.match(def.historia.fuente.url, /^https:\/\/mathshistory\.st-andrews\.ac\.uk\/HistTopics\/Topology_in_mathematics\/$/);
});

test('las figuras de cercos no traen puntos alineados que parezcan un vértice de más', () => {
  const i5 = idea('deslizar-lados');
  const figuras = [i5.lee.tarjetas[0].dibujo, i5.predice.dibujo, i5.regla.dibujo].concat([1, 2, 3, 4, 5, 6].map(n => i5.juega.dibujo({ n, ver: 'no' })))
    .concat(i5.ejemplos.map(e => e.figura)).concat(Array.from({ length: 60 }, (_, s) => i5.ahoraTu.generar(s + 1).dibujo)).concat(Array.from({ length: 60 }, (_, s) => i5.resuelve.generar(s + 1).dibujo));
  for (const f of figuras) {
    const p = f.datos.regiones[0].puntos;
    p.forEach((b, k) => {
      const a = p[(k + p.length - 1) % p.length], c = p[(k + 1) % p.length];
      const alineado = Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) < 1e-9;
      assert.ok(!alineado, `punto alineado ${JSON.stringify(b)} en ${JSON.stringify(p).slice(0, 120)}`);
    });
  }
});

test('idea 4: las figuras traen las medidas de una pieza, y los ejemplos de nivel 3 no repiten un problema de nivel 2', () => {
  const i4 = idea('piezas-juntas');
  for (const f of i4.ejemplos.map(e => e.figura).concat(Array.from({ length: 40 }, (_, s) => i4.ahoraTu.generar(s + 1).dibujo), Array.from({ length: 40 }, (_, s) => i4.resuelve.generar(s + 1).dibujo))) {
    assert.equal(f.datos.cotas.length, 2);
    assert.ok(f.datos.cotas.every(c => /^\d+(,\d+)? cm$/.test(c.t)));
  }
  // El mismo enunciado con otros números no cuenta como un problema nuevo.
  const molde = e => plano(e.enunciado).replace(/\d+(,\d+)?/g, 'N').replace(/Tres|Cuatro|Cinco|Seis|Ocho/g, 'N');
  const n2 = new Set(i4.ejemplos.filter(e => e.nivel === 2).map(molde));
  for (const e of i4.ejemplos.filter(e => e.nivel === 3)) assert.ok(!n2.has(molde(e)), e.titulo);
  // Los dos ejemplos nuevos, contados por cuadritos.
  assert.equal(piezasAparte([0, 1, 2, 3].flatMap(j => [[0, j, 3, 1], [3, j, 3, 1]])), 20);
  assert.equal(piezasAparte([[0, 0, 3, 3], [2, 3, 3, 3], [0, 6, 3, 3], [2, 9, 3, 3]]), 42);
});
