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
  // 6: arriba 16 cm de diámetro, abajo cuatro de 4 (los diámetros salen del dibujo).
  const arcos6 = idea('arcos-que-suman').predice.dibujo.datos.arcos, esc6 = 16 / (2 * Math.max(...arcos6.map(a => a.r)));
  assert.deepEqual(arcos6.map(a => Math.round(2 * a.r * esc6)), [16, 4, 4, 4, 4]);
  assert.equal(P('arcos-que-suman'), piAparte(16 / 2 + 4 * 4 / 2, 0));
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
  // Idea 6: el listón de 16 cm con un arco arriba y cuatro abajo pide 16π. Ningún estado de la mesa lee 16π ni 8π.
  assert.equal(correcta(idea('arcos-que-suman').predice.opciones), '16π cm');
  for (const v of estadosMesa(mesa('arcos-arriba-y-abajo'))) {
    assert.ok(!/16π|\b8π/.test(plano(mesa('arcos-arriba-y-abajo').lectura(v))), JSON.stringify(v));
    assert.ok(!/16π|\b8π/.test(mesa('arcos-arriba-y-abajo').dibujo(v).datos.pie));
  }
  assert.ok(!/16 cm/.test(mesa('arcos-arriba-y-abajo').consigna));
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
  // Cinco ramas de 2 a 6 cm: L = 20; 23 = 20 + 3, la rama de 3 cm.
  assert.match(resuelto('extremos-fijos', 'Cinco ramas'), /23 cm repite solo la rama de 3 cm/);
  // Arco de 16 cm arriba y dos de 8 cm abajo: 16π + 32 suma los tres diámetros (16 + 8 + 8); 16π + 16, el segmento.
  assert.match(resuelto('arcos-que-suman', 'Grande y dos medianos'), /16π \+ 16 cm suma un segmento que no es borde; 16π \+ 32 cm suma también los diámetros/);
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
    // Dos medidas de la pieza y, si la segunda va corrida, lo corrido.
    assert.ok(f.datos.cotas.length === 2 || f.datos.cotas.length === 3, String(f.datos.cotas.length));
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

// ---------- Tercera ronda (23 dic): lo que encontró el lector en frío independiente ----------
const Teo = require('../../../nucleo/teoria.js');
const Pz = require('../../../nucleo/kit/piezas/rm-trazos.js');
const Rp = require('../../../nucleo/kit/piezas/rm-pruebas.js');
// Todas las figuras de la unidad que usan la pieza rm-trazos, con su lugar.
function figuras(semillas = 40) {
  const out = [], add = (donde, f) => { if (f && f.datos && (f.pieza || 'rm-trazos') === 'rm-trazos') out.push({ donde, datos: f.datos, estado: f.estado || {} }); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => add(`${i.id} lee ${k + 1}`, t.dibujo));
    for (const v of Teo.grilla(i.juega.controles || [])) add(`${i.id} juega ${JSON.stringify(v)}`, i.juega.dibujo(Object.assign({}, Teo.inicio(i.juega), v)));
    add(`${i.id} predice`, i.predice.dibujo); add(`${i.id} revelar`, i.predice.revelar);
    add(`${i.id} mira`, { datos: i.mira.datos, estado: { corte: 9 } });
    add(`${i.id} regla`, i.regla.dibujo);
    i.ejemplos.forEach((e, k) => add(`${i.id} ejemplo ${k + 1}`, e.figura));
    for (let s = 0; s < semillas; s++) {
      const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s);
      add(`${i.id} ahora tú ${s}`, a.dibujo); add(`${i.id} ahora tú ${s} solución`, a.solucion && a.solucion.dibujo); add(`${i.id} resuelve ${s}`, r.dibujo);
      (r.pasos || []).forEach((x, k) => add(`${i.id} resuelve ${s} paso ${k + 1}`, x.dibujo));
    }
  }
  return out;
}
const FIGS = figuras();

test('dibujo contra enunciado: toda figura con medidas en sus tramos va a una sola escala', () => {
  let vistas = 0;
  for (const { donde, datos } of FIGS) {
    const con = (datos.aristas || []).filter(a => a.largo && !a.rep), pos = Object.fromEntries((datos.nodos || []).map(n => [n.id, n]));
    if (con.length < 2) continue;
    vistas++;
    const razon = con.map(a => Math.hypot(pos[a.de].x - pos[a.a].x, pos[a.de].y - pos[a.a].y) / parseFloat(a.largo.replace(',', '.')));
    assert.ok(Math.max(...razon) / Math.min(...razon) < 1.02, `${donde}: tramos a escalas distintas (${razon.map(x => x.toFixed(2)).join(', ')})`);
  }
  assert.ok(vistas > 300, String(vistas));
  // La estrella de 1, 2, 4 y 5 cm: la rama de 1 cm se ve más corta que la de 2 cm.
  const e = idea('recorrido-minimo').ejemplos.find(x => x.titulo === 'La estrella de cuatro ramas').figura.datos, pos = Object.fromEntries(e.nodos.map(n => [n.id, n]));
  const largoDib = t => { const a = e.aristas.find(x => x.largo === t); return Math.hypot(pos[a.de].x - pos[a.a].x, pos[a.de].y - pos[a.a].y); };
  assert.ok(largoDib('1 cm') < largoDib('2 cm') && largoDib('2 cm') < largoDib('4 cm') && largoDib('4 cm') < largoDib('5 cm'));
});

test('dibujo contra enunciado: la hormiga va pegada a su vértice y nunca encima de una varilla', () => {
  const distSeg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p[0] - a.x) * dx + (p[1] - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a.x - t * dx, p[1] - a.y - t * dy); };
  let vistas = 0;
  for (const { donde, datos } of FIGS) {
    if (!datos.hormiga) continue;
    vistas++;
    const pos = Object.fromEntries(datos.nodos.map(n => [n.id, n]));
    const cerca = Math.min(...datos.nodos.map(n => Math.hypot(n.x - datos.hormiga[0], n.y - datos.hormiga[1])));
    assert.ok(cerca < 0.8, `${donde}: la hormiga está a ${cerca.toFixed(2)} de su vértice`);
    for (const a of datos.aristas) assert.ok(distSeg(datos.hormiga, pos[a.de], pos[a.a]) > 0.45, `${donde}: la hormiga pisa la varilla ${a.de}${a.a}`);
  }
  assert.ok(vistas > 100, String(vistas));
});

test('dibujo contra enunciado: «en fila» solo si las piezas van una al lado de otra', () => {
  const i4 = idea('piezas-juntas');
  let filas = 0, columnas = 0;
  for (let s = 0; s < 300; s++) for (const g of [i4.ahoraTu.generar(s), i4.resuelve.generar(s)]) {
    const t = plano(g.pregunta || g.enunciado), cajas = g.dibujo.datos.regiones.map(r => r.puntos);
    if (!/se pegan en (fila|columna)/.test(t)) continue;
    const mismaFila = cajas.every(c => c[0][1] === cajas[0][0][1]), mismaCol = cajas.every(c => c[0][0] === cajas[0][0][0]);
    if (/en fila/.test(t)) { filas++; assert.ok(mismaFila && !mismaCol, `${s}: dice «en fila» y dibuja una columna`); }
    else { columnas++; assert.ok(mismaCol && !mismaFila, `${s}: dice «en columna» y dibuja una fila`); }
  }
  assert.ok(filas > 20 && columnas > 20, `${filas} filas, ${columnas} columnas`);
});

test('regla 3: el juego de cada idea no escribe la respuesta de su Predice ni, en los arcos, ninguna de sus dos mitades', () => {
  for (const i of def.ideas) {
    const resp = correcta(i.predice.opciones), base = Teo.inicio(i.juega);
    for (const v of Teo.grilla(i.juega.controles || [])) {
      const val = Object.assign({}, base, v), t = plano(i.juega.lectura(val));
      // El resultado del juego va al final de su lectura («… = 32 cm»): nunca es el de la predicción.
      if (/\d/.test(resp)) assert.ok(!t.trim().endsWith(`= ${resp}`) && !t.trim().endsWith(` ${resp}`), `${i.id} ${JSON.stringify(v)}: el juego escribe ${resp}`);
    }
  }
  const i6 = idea('arcos-que-suman');
  for (const v of Teo.grilla(i6.juega.controles)) {
    const t = plano(i6.juega.lectura(Object.assign({}, Teo.inicio(i6.juega), v)));
    assert.ok(!/(^|[^\d])(8|16)π/.test(t), `el juego de los arcos escribe una mitad de la predicción: ${t}`);
  }
  // El listón del juego (12 cm) no es el de la predicción (16 cm), y la pista no pregunta por una mitad.
  assert.match(i6.juega.consigna, /12 cm/);
  assert.match(plano(i6.predice.pregunta), /16 cm/);
  assert.ok(!/abajo|arriba/.test(i6.predice.voz), i6.predice.voz);
  // La pista de la T no señala la varilla que se repite.
  assert.ok(!/varilla que no va|OC|\bC\b/.test(idea('extremos-fijos').predice.voz), idea('extremos-fijos').predice.voz);
});

test('las reglas nombran sus letras, y su dibujo muestra lo que dicen', () => {
  const regla = id => plano(idea(id).regla.texto);
  // T, L y R, dichas en el texto.
  assert.match(regla('recorrido-minimo'), /recorrido T .*, L, .*, R\./);
  // Extremos fijos: sin el trabalenguas, y el dibujo trae extremos pares e impares que no son extremos.
  assert.ok(!/impares que no son extremos y los extremos que son pares/.test(regla('extremos-fijos')));
  const d3 = idea('extremos-fijos').regla.dibujo.datos, num3 = Object.fromEntries(d3.nodos.filter(n => n.num !== undefined).map(n => [n.id, +n.num]));
  assert.match(d3.pie, /De A a C/);
  assert.ok(num3.A % 2 === 0 && num3.C % 2 === 0, 'los extremos del dibujo de la regla son pares');
  assert.ok(Object.entries(num3).some(([id, g]) => !'AC'.includes(id) && g % 2 === 1), 'hay un impar que no es extremo');
  // c, dicha en la regla de las piezas.
  assert.match(regla('piezas-juntas'), /dos veces c, lo que suman los lados comunes/);
  // a, b y h: en el texto y en el dibujo; P no se usa para dos cosas.
  assert.match(regla('deslizar-lados'), /de ancho a y alto b/);
  assert.match(regla('deslizar-lados'), /su fondo, h\./);
  assert.ok(!/P =/.test(regla('deslizar-lados')));
  assert.deepEqual(idea('deslizar-lados').regla.dibujo.datos.cotas.map(c => c.t), ['a = 10 m', 'b = 6 m', 'h = 2 m']);
  // D y d: en el texto y en el dibujo; la región semicircular va avisada como caso aparte.
  assert.match(regla('arcos-que-suman'), /de diámetros d₁, d₂…, se reparten un segmento de largo D/);
  assert.match(regla('arcos-que-suman'), /Aparte: si piden el perímetro de una región/);
  assert.ok(idea('arcos-que-suman').regla.dibujo.datos.cotas.some(c => c.t === 'D = 16 cm'));
  for (const i of def.ideas) assert.ok(plano(i.regla.texto).split(/\s+/).length <= 60, i.id);
});

test('regla 4 en las piezas pegadas: el color es solo del lado común y del borde; las medidas van en tinta', () => {
  for (const { donde, datos } of FIGS.filter(f => f.donde.startsWith('piezas-juntas '))) {
    for (const c of datos.cotas || []) assert.ok(!c.color, `${donde}: la medida «${c.t}» va en color`);
    for (const t of datos.tramos || []) assert.ok(['h', 'f'].includes(t.color), `${donde}: tramo en ${t.color}`);
  }
});

test('las figuras se leen: piezas que se ven, medidas de los entrantes fuera del terreno, marcos que no tachan ni parecen tramos', () => {
  // Idea 4: el lado más corto de una pieza mide en pantalla 14 px o más.
  for (const { donde, datos } of FIGS.filter(f => f.donde.startsWith('piezas-juntas ') && (f.datos.regiones || []).length)) {
    const k = Pz.geometria(datos).k;
    for (const r of datos.regiones) { const xs = r.puntos.map(p => p[0]), ys = r.puntos.map(p => p[1]); assert.ok(Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * k >= 14, `${donde}: pieza de ${(Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * k).toFixed(1)} px`); }
  }
  // Idea 5: la medida del fondo de un entrante (en carmín) no cae dentro del terreno.
  const dentro = (pt, pol) => { let c = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [xi, yi] = pol[i], [xj, yj] = pol[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  let fondos = 0;
  for (const { donde, datos, estado } of FIGS.filter(f => f.donde.startsWith('deslizar-lados '))) {
    const cotasH = (datos.cotas || []).filter(c => c.color === 'h' && c.de[0] === c.a[0]);
    if (!cotasH.length) continue;
    const g = Pz.geometria(datos), svg = Pz.dibujar(datos, estado), pol = datos.regiones[0].puntos.map(p => [g.X(p[0]), g.Y(p[1])]);
    for (const c of cotasH) {
      fondos++;
      const b = Rp.cajas(svg).find(x => x.tag === 'text' && x.txt === c.t);
      assert.ok(b, `${donde}: no se ve «${c.t}»`);
      for (const pt of [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1], [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]]) assert.ok(!dentro(pt, pol), `${donde}: «${c.t}» cae dentro del terreno`);
    }
  }
  assert.ok(fondos >= 10, String(fondos));
  // «Ahora tú» y «Así se resuelve» de los cercos: la fórmula con h solo si hay entrante.
  const i5 = idea('deslizar-lados');
  for (let s = 0; s < 60; s++) for (const g of [i5.ahoraTu.generar(s), i5.resuelve.generar(s)]) {
    const hayH = (g.dibujo.datos.regiones[0].puntos.length > 4) && !/escalera/.test(plano(g.pregunta || g.enunciado));
    assert.equal(g.datos.some(d => /2 · h/.test(plano(d))), hayH, `${s}: ${plano(g.pregunta || g.enunciado)}`);
  }
  for (const e of i5.ejemplos) assert.equal(e.datos.some(d => /2 · h/.test(plano(d))), /entrante|paredes/.test(e.solucion.map(p => plano(p.texto)).join(' ')) && !/No hay entrantes/.test(e.solucion.map(p => plano(p.texto)).join(' ')), e.titulo);
  // La hoja: su borde no tacha ningún rótulo. La reja con pared: el vano coincide con varillas en sus cuatro lados.
  for (const { donde, datos, estado } of FIGS) {
    if (datos.objeto === 'hoja') {
      const svg = Pz.dibujar(datos, estado), m = svg.match(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="2" fill="var\(--card\)"/);
      assert.ok(m, donde);
      const [x0, y0, w, h] = m.slice(1).map(Number);
      for (const b of Rp.cajas(svg).filter(x => x.tag === 'text')) assert.ok(b.x0 >= x0 && b.x1 <= x0 + w && b.y0 >= y0 && b.y1 <= y0 + h, `${donde}: el borde de la hoja tacha «${b.txt}»`);
    }
    if (datos.objeto === 'reja' && datos.pared !== false) {
      const xs = datos.nodos.map(n => n.x), ys = datos.nodos.map(n => n.y), pos = Object.fromEntries(datos.nodos.map(n => [n.id, n]));
      for (const [eje, v] of [['y', Math.min(...ys)], ['y', Math.max(...ys)], ['x', Math.min(...xs)], ['x', Math.max(...xs)]]) {
        const otro = eje === 'y' ? 'x' : 'y', tr = datos.aristas.filter(a => pos[a.de][eje] === v && pos[a.a][eje] === v).map(a => [pos[a.de][otro], pos[a.a][otro]].sort((p, q) => p - q)).sort((p, q) => p[0] - q[0]);
        const lim = eje === 'y' ? [Math.min(...xs), Math.max(...xs)] : [Math.min(...ys), Math.max(...ys)];
        let hasta = lim[0];
        for (const [p, q] of tr) if (p <= hasta + 1e-9) hasta = Math.max(hasta, q);
        assert.ok(hasta >= lim[1] - 1e-9, `${donde}: el vano de la pared no coincide con las varillas (lado ${eje} = ${v})`);
      }
    }
  }
});

test('los resueltos dicen de dónde sale cada número, y los niveles suben', () => {
  const sol = (id, titulo) => idea(id).ejemplos.find(e => e.titulo === titulo).solucion.map(p => plano(p.texto) + ' ' + plano(p.ecuacion)).join(' ');
  // Final libre: se dice que dos impares quedan sin unir.
  assert.match(sol('recorrido-minimo', 'La ventana cuadrada'), /Con final libre, . y . quedan como inicio y final; uno los demás por lo más corto/);
  assert.match(sol('recorrido-minimo', 'La estrella de cuatro ramas'), /Para volver no puede quedar ningún impar/);
  // Contactos parciales: cuántos son y cuánto mide cada uno; lo corrido va en el dibujo.
  assert.match(sol('piezas-juntas', 'Una escalera corrida'), /Se tocan en 2 tramos de 1 cm/);
  assert.match(sol('piezas-juntas', 'Zigzag de cuatro'), /Se tocan en 3 tramos de 1 cm/);
  assert.deepEqual(idea('piezas-juntas').ejemplos.find(e => e.titulo === 'Zigzag de cuatro').figura.datos.cotas.map(c => c.t), ['3 cm', '3 cm', '2 cm']);
  // Dos muescas: 2 entrantes · 2 paredes · 2 cm.
  assert.match(sol('deslizar-lados', 'Dos muescas'), /2 · 2 · 2 = 8 cm/);
  // El título y el enunciado nombran lo mismo.
  assert.match(plano(idea('deslizar-lados').ejemplos.find(e => e.titulo === 'Pirámide escalonada').enunciado), /pirámide escalonada/);
  // El radio va en el dibujo.
  assert.ok(idea('arcos-que-suman').ejemplos.find(e => e.titulo === 'Radio, no diámetro').figura.datos.cotas.some(c => c.t === '5 cm'));
  // Los ejemplos de piezas y de cercos traen su fórmula en «Datos».
  for (const e of idea('piezas-juntas').ejemplos) assert.ok(e.datos.some(d => /P = suma de las piezas/.test(plano(d))), e.titulo);
  for (const e of idea('deslizar-lados').ejemplos) assert.ok(e.datos.some(d => /P = 2 · \(a \+ b\)/.test(plano(d))), e.titulo);
  // Niveles: sin entrantes no pasa del nivel 2; dos entrantes van en el 3. El dato dado como radio va en el 2.
  const nivel = (id, titulo) => idea(id).ejemplos.find(e => e.titulo === titulo).nivel;
  assert.equal(nivel('deslizar-lados', 'Pirámide escalonada'), 2);
  assert.equal(nivel('deslizar-lados', 'Dos muescas'), 3);
  assert.equal(nivel('arcos-que-suman', 'Radio, no diámetro'), 2);
  assert.equal(nivel('arcos-que-suman', 'Grande y dos medianos'), 3);
  for (const i of def.ideas) assert.deepEqual(i.ejemplos.map(e => e.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3], i.id);
  // El primer «Ahora tú» de los extremos fijos es una estrella, como la T de la predicción.
  assert.match(plano(idea('extremos-fijos').ahoraTu.generar(0).pregunta), /^Una hormiga debe recorrer todas las varillas de esta estructura de alambre\. Empieza/);
});
