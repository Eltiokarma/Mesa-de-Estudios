// Prueba propia de «Simetría en el plano y en el espacio» (geometria.simetria, etapa 15). Rehace las cuentas por otro
// camino que el de la unidad (el pie de la perpendicular, la media vuelta con seno y coseno, búsqueda numérica del
// recorrido mínimo, nucleo/solidos3d.js para los planos) leyendo lo que ve el alumno, y comprueba lo que el validador no
// mira: colores (sin verde en las ideas), rótulos que no se pisan, una sola opción correcta y el valor de cada error.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../../../nucleo/kit/kit.js');
const G = require('../../../nucleo/kit/piezas/geo-figura.js');
const T = require('../../../nucleo/kit/trazo.js');
const S3 = require('../../../nucleo/solidos3d.js');
require('../../../nucleo/kit/piezas/geo-simetria-3d.js');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./simetria.js');

const liso = x => Kit.plano(x).replace(/[   ]/g, ' ');
const num = s => +String(s).replace('−', '-').replace(',', '.');
const puntos = t => [...t.matchAll(/\((−?\d+(?:,\d+)?(?:; −?\d+(?:,\d+)?)+)\)/g)].map(m => m[1].split('; ').map(num));
const casi = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const igual = (p, q) => p.length === q.length && p.every((v, i) => casi(v, q[i]));
const dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
const refleja = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), pie = [a[0] + t * d[0], a[1] + t * d[1]]; return [2 * pie[0] - p[0], 2 * pie[1] - p[1]]; };
const mediaVuelta = (p, o) => { const c = Math.cos(Math.PI), s = Math.sin(Math.PI), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + c * x - s * y, o[1] + s * x + c * y]; };
const minimo = (g, lo, hi) => { let a = lo, b = hi; for (let i = 0; i < 200; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (g(m1) < g(m2)) b = m2; else a = m1; } return g((a + b) / 2); };
// La recta que nombra un texto: dos puntos por los que pasa.
const recta = t => (/eje x/.test(t) ? [[0, 0], [1, 0]] : /eje y/.test(t) ? [[0, 0], [0, 1]] : /recta y = x/.test(t) ? [[0, 0], [1, 1]]
  : /recta x = (−?\d+)/.test(t) ? (h => [[h, 0], [h, 1]])(num(/recta x = (−?\d+)/.exec(t)[1])) : /recta y = (−?\d+)/.test(t) ? (k => [[0, k], [1, k]])(num(/recta y = (−?\d+)/.exec(t)[1])) : null);
const idea = id => def.ideas.find(i => i.id === id);
const SOLIDO = [[/prisma recto de base cuadrada/, 'prisma-4'], [/caja de zapatos|ladrillo/, 'ortoedro'], [/pirámide regular de base cuadrada/, 'piramide-4'], [/base es un triángulo equilátero/, 'prisma-3'], [/prisma recto cuya base es un hexágono regular/, 'prisma-6']];

test('el validador, simulando calidad 2 con 200 semillas, no encuentra nada', () => {
  for (const q of def.requiere) require('../../..' + q);
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
});

test('ideas: cuatro, con 15 ejemplos cada una (5 por nivel), «En el mundo», Lee y «Así se resuelve»', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['simetria-axial', 'simetria-central', 'dos-reflejos', 'simetria-plano']);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
    assert.ok(i.lee && i.mundo && i.resuelve && i.juega.mision, i.id);
  }
});

test('las Predice: la correcta sale de la construcción, y cada distractor, de su error', () => {
  // Idea 1: doblez por (0; 0) y (4; 4), P(5; 1).
  const P = [5, 1], a = [0, 0], b = [4, 4], op = Object.fromEntries(idea('simetria-axial').predice.opciones.map(o => [o.id, puntos(liso(o.texto))[0]]));
  assert.ok(igual(op.c, refleja(P, a, b)));
  assert.ok(igual(op.horizontal, refleja(P, [1, 0], [1, 1])), 'cruza en horizontal: el doblez pasa por (1; 1) a la altura de P');
  assert.ok(igual(op.vertical, refleja(P, [0, 5], [1, 5])), 'cruza en vertical: el doblez pasa por (5; 5) en la vertical de P');
  assert.ok(igual(op.pie, [(P[0] + op.c[0]) / 2, (P[1] + op.c[1]) / 2]), 'el pie es el punto medio de PP′');
  // Idea 2: el romboide A(0; 0), B(5; 0), C(7; 3), D(2; 3) cae sobre sí mismo con media vuelta, y no al voltearlo sobre AC.
  const R = [[0, 0], [5, 0], [7, 3], [2, 3]], O = [3.5, 1.5], esta = q => R.some(v => igual(v, q));
  assert.ok(R.every(v => esta(mediaVuelta(v, O))), 'media vuelta');
  assert.ok(!R.every(v => esta(refleja(v, R[0], R[2]))), 'volteo sobre AC');
  assert.ok(!R.every(v => esta(refleja(v, R[1], R[3]))), 'volteo sobre BD');
  // Idea 3: eje y y después eje x es media vuelta alrededor del origen.
  for (const q of [[3, 2.5], [1, 0.5], [-2, 4]]) assert.ok(igual(refleja(refleja(q, [0, 0], [0, 1]), [0, 0], [1, 0]), mediaVuelta(q, [0, 0])));
  // Idea 4: el cubo tiene 9 planos de simetría.
  assert.equal(S3.planosSimetria(S3.poliedro('cubo')).length, 9);
  assert.equal(liso(idea('simetria-plano').predice.opciones.find(o => o.correcta).texto), '9');
});

// La respuesta de un caso, rehecha desde su pregunta. null: el caso no es de un tipo que esta prueba rehace.
function rehacer(t) {
  const P = puntos(t), r = recta(t);
  let m;
  if (/camino más corto/.test(t)) return { n: minimo(x => dist(P[0], [x, 0]) + dist([x, 0], P[1]), -60, 60) };
  if (/Un cable va de/.test(t)) return { n: minimo(x => minimo(y => dist(P[0], [x, y, 0]) + dist([x, y, 0], P[1]), -30, 30), -30, 30) };
  if (/¿Cuál es el simétrico de P\([^)]*\) respecto (de la recta|del eje)/.test(t)) return { p: refleja(P[0], ...r) };
  if (/respecto del punto O.*¿Cuánto mide/.test(t)) return { n: dist(P[0], mediaVuelta(P[0], P[1])) };
  if (/¿Cuál es el simétrico de P\([^)]*\) respecto del punto O/.test(t)) return { p: mediaVuelta(P[0], P[1]) };
  if (/son simétricos respecto de un punto O/.test(t)) return { p: [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2] };
  if (/¿Cuál es el vértice D\?/.test(t)) { const C = mediaVuelta(P[0], P[2]); return { p: [P[0][0] + C[0] - P[1][0], P[0][1] + C[1] - P[1][1]] }; }
  if ((m = /se refleja en la recta x = (−?\d+), y su imagen, en la recta x = (−?\d+)/.exec(t))) return { p: refleja(refleja(P[0], [num(m[1]), 0], [num(m[1]), 1]), [num(m[2]), 0], [num(m[2]), 1]) };
  if ((m = /se refleja en (el eje x|la recta y = x), y su imagen, en (el eje x|la recta y = x)/.exec(t))) return { p: refleja(refleja(P[0], ...recta(m[1])), ...recta(m[2])) };
  if ((m = /separados (\d+) cm/.exec(t))) return { n: dist([-3, 1], refleja(refleja([-3, 1], [0, 0], [0, 1]), [num(m[1]), 0], [num(m[1]), 1])) };
  if ((m = /ángulo de (\d+)°/.exec(t))) { const th = num(m[1]) * Math.PI / 180, q = refleja(refleja([2, 0], [0, 0], [1, 0]), [0, 0], [Math.cos(th), Math.sin(th)]); return { n: Math.atan2(q[1], q[0]) * 180 / Math.PI }; }
  if ((m = /Quedó trasladada (\d+) cm/.exec(t))) return { n: minimo(d => Math.abs(dist([0, 0], refleja(refleja([0, 0], [1, 0], [1, 1]), [1 + d, 0], [1 + d, 1])) - num(m[1])), 0, 100) < 1e-6 ? num(m[1]) / 2 : NaN };
  if ((m = /respecto del plano (xy|xz|yz)\?/.exec(t))) { const k = { xy: 2, xz: 1, yz: 0 }[m[1]], pie = P[0].map((v, i) => (i === k ? 0 : v)); return { p: pie.map((v, i) => 2 * v - P[0][i]) }; }
  if ((m = /respecto del plano horizontal z = (\d+)/.exec(t))) { const pie = [P[0][0], P[0][1], num(m[1])]; return { p: pie.map((v, i) => 2 * v - P[0][i]) }; }
  if ((m = /cuelga a (\d+(?:,\d+)?) m sobre un espejo/.exec(t))) return { n: dist([0, 0, num(m[1])], [0, 0, -num(m[1])]) };
  if (/planos de simetría tiene/.test(t)) { const s = SOLIDO.find(([re]) => re.test(t)); return s ? { n: S3.planosSimetria(S3.poliedro(s[1])).length } : null; }
  if ((m = /Una reflexión lleva P\([^)]*\) a P′/.exec(t))) return { eje: (P[0][0] + P[1][0]) / 2 };
  return null;
}
const vale = (texto, r) => (r.p ? igual(puntos(texto)[0] || [], r.p) : r.eje !== undefined ? casi(num(/x = (−?\d+(?:,\d+)?)/.exec(texto)?.[1] ?? 'x'), r.eje) && /x =/.test(texto)
  : casi(num((/−?\d+(?:,\d+)?/.exec(texto) || ['x'])[0]), r.n, 0.006));

test('«Ahora tú»: 400 semillas por idea; una sola opción vale la respuesta rehecha, cuatro opciones, y ninguna repite', () => {
  let rehechos = 0;
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const c = i.ahoraTu.generar(s), t = liso(c.pregunta), textos = c.opciones.map(o => liso(o.texto));
    assert.equal(c.opciones.length, 4, `${i.id} ${s}`);
    assert.equal(new Set(textos).size, 4, `${i.id} ${s}: opciones repetidas`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1);
    assert.ok(c.datos && c.datos.length, `${i.id} ${s}: sin datos`);
    for (const o of c.opciones) if (!o.correcta) assert.ok(o.siFuera && o.error, `${i.id} ${s}: distractor sin explicar`);
    const r = rehacer(t);
    if (!r) { assert.ok(/ejes de simetría|planos de simetría/.test(t), `${i.id} ${s}: caso sin recálculo: ${t}`); continue; }
    rehechos++;
    const buenas = c.opciones.filter(o => vale(liso(o.texto), r));
    assert.equal(buenas.length, 1, `${i.id} ${s}: ${t} → ${textos.join(' | ')}`);
    assert.ok(buenas[0].correcta, `${i.id} ${s}: la marcada no es la rehecha: ${t}`);
  }
  assert.ok(rehechos > 1100, `rehechos: ${rehechos}`);
});

test('«Así se resuelve»: la respuesta de los casos con simétrico se rehace desde el enunciado (60 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 60; s++) {
    const c = i.resuelve.generar(s), t = liso(c.enunciado), P = puntos(t), resp = liso(c.respuesta), r = recta(t);
    assert.ok(c.datos && c.datos.length && c.pasos.length >= 3);
    if (/¿Cuál es su simétrico P′\?/.test(t)) assert.ok(igual(puntos(resp)[0], refleja(P[0], ...r)), t);
    if (/¿Qué distancia hay entre P y su simétrico/.test(t)) assert.ok(casi(num(/= (\d+)/.exec(resp)[1]), dist(P[0], refleja(P[0], ...r))), t);
    if (/gira media vuelta alrededor del punto O/.test(t)) assert.ok(igual(puntos(resp)[0], mediaVuelta(P[1], P[2])), t);
    if (/vértices opuestos de un paralelogramo/.test(t)) assert.ok(igual(puntos(resp)[0], [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2]), t);
    if (/se refleja en el eje y, y su imagen, en el eje x/.test(t)) assert.ok(igual(puntos(resp)[0], mediaVuelta(P[0], [0, 0])), t);
  }
});

test('ejemplos: los simétricos, las distancias y los mínimos, rehechos aparte', () => {
  const de = (id, titulo) => { const e = idea(id).ejemplos.find(x => x.titulo === titulo); assert.ok(e, titulo); return { t: liso(e.enunciado), r: liso(e.respuesta) }; };
  let n = 0;
  for (const i of def.ideas) for (const e of i.ejemplos) {
    const t = liso(e.enunciado), r = liso(e.respuesta), P = puntos(t), m = /^Halla el simétrico de P\([^)]*\) respecto (del eje [xy]|de la recta [xy] = [^.,]*|del origen|del punto O\([^)]*\))/.exec(t);
    assert.ok(e.datos && e.datos.length, `${e.titulo}: sin datos`);
    if (!m || P[0].length !== 2) continue;
    const esperado = /origen/.test(m[1]) ? mediaVuelta(P[0], [0, 0]) : /punto O/.test(m[1]) ? mediaVuelta(P[0], P[1]) : refleja(P[0], ...recta(m[1]));
    assert.ok(igual(puntos(r)[0], esperado), `${e.titulo}: ${r}`); n++;
  }
  assert.ok(n >= 8, `simétricos rehechos: ${n}`);
  assert.match(de('simetria-axial', 'El camino más corto al río').r, /10 km/);
  assert.ok(casi(minimo(x => dist([1, 2], [x, 0]) + dist([x, 0], [9, 4]), -20, 20), 10));
  assert.ok(casi(dist(refleja([1, 7], [0, 0], [1, 1]), [4, -3]), 5));
  assert.ok(igual(refleja([3, 4], [2, 0], [2, 1]), [1, 4]), 'un eje que no se ve');
  const tri = [[1, 1], [7, 1], [3, 5]].map(q => refleja(q, [0, -1], [1, -1])), area = Math.abs(tri.reduce((s, p, k) => { const q = tri[(k + 1) % 3]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  assert.ok(casi(area, 12) && igual(tri[2], [3, -7]));
  assert.ok(igual(mediaVuelta([4, 1], [3, 5]), [2, 9]), 'un centro que no se ve');
  assert.ok(casi(dist([1, 2], mediaVuelta([1, 2], [4, 6])), 10));
  assert.ok(igual(refleja(refleja([4, 1], [0, 0], [1, 0]), [0, 0], [1, 1]), [-1, 4]));
  assert.ok(igual(refleja(refleja([2, 3], [1, 0], [1, 1]), [4, 0], [4, 1]), [8, 3]) && igual(refleja(refleja([2, 3], [4, 0], [4, 1]), [1, 0], [1, 1]), [-4, 3]));
  assert.ok(igual(refleja(refleja([1, 5], [2, 0], [2, 1]), [7, 0], [7, 1]), [11, 5]));
  assert.ok(casi(minimo(x => minimo(y => dist([0, 0, 2], [x, y, 0]) + dist([x, y, 0], [3, 4, 10]), -20, 20), -20, 20), 13, 1e-4));
  assert.ok(casi(dist([1, 2, -3], [4, 6, 9]), 13) && casi(Math.round(dist([2, -3, 5], [-2, 3, -5]) * 100) / 100, 12.33));
  assert.equal(S3.planosSimetria(S3.poliedro('ortoedro')).length, 3);
  assert.equal(S3.planosSimetria(S3.poliedro('piramide-4')).length, 4);
});

// Todas las figuras de las ideas (no las del laboratorio): juego en su grilla, Predice, Mira, regla y ejemplos.
function figuras() {
  const out = [];
  for (const i of def.ideas) {
    const cs = i.juega.controles, pasos = c => { const v = []; for (let x = c.min; x <= c.max + 1e-9; x += c.paso) v.push(Math.round(x * 100) / 100); return v; };
    const rec = (k, val) => { if (k === cs.length) { out.push([`${i.id} juega ${JSON.stringify(val)}`, i.juega.dibujo(val).datos]); return; } for (const x of pasos(cs[k])) rec(k + 1, Object.assign({}, val, { [cs[k].id]: x })); };
    rec(0, {});
    out.push([`${i.id} predice`, i.predice.dibujo.datos], [`${i.id} revelar`, i.predice.revelar.datos], [`${i.id} mira`, i.mira.datos], [`${i.id} regla`, i.regla.dibujo.datos]);
    i.ejemplos.forEach((e, k) => { if (e.figura) out.push([`${i.id} ejemplo ${k + 1}`, e.figura.datos]); });
    for (let s = 0; s < 40; s++) { const c = i.ahoraTu.generar(s); if (c.dibujo) out.push([`${i.id} ahoraTu ${s}`, c.dibujo.datos]); const q = i.resuelve.generar(s); if (q.dibujo) out.push([`${i.id} resuelve ${s}`, q.dibujo.datos]); }
  }
  return out;
}

test('colores: en las ideas no hay verde; el original va en naranja, la referencia en turquesa y la imagen en violeta', () => {
  for (const [donde, d] of figuras()) {
    const svg = G.dibujar(d, { corte: 9 });
    assert.ok(!svg.includes('var(--c-d)'), `${donde}: verde`);
    assert.ok(!/NaN|undefined|Infinity/.test(svg), `${donde}: texto roto`);
  }
  for (const i of def.ideas) assert.ok(!JSON.stringify([i.juega.leyenda, i.regla.ecuacion, i.ejemplos.map(e => [e.solucion, e.respuesta])]).includes('c-d'), `${i.id}: verde en el texto`);
  const j = idea('simetria-axial').juega.dibujo({ k: 0 }).datos;
  assert.equal(j.puntos.find(p => p.id === 'P').color, 'o'); assert.equal(j.puntos.find(p => p.id === 'Q').color, 'f'); assert.equal(j.segmentos[0].color, 'i');
});

test('rótulos: en cada figura caben en el lienzo y ninguno pisa a otro ni a otro punto', () => {
  for (const [donde, d] of figuras()) {
    const g = G.geometria(d), cajas = [], pts = [];
    for (const q of d.puntos || []) {
      const [x, y] = g.S(q.id); if (!q.sinPunto) pts.push([x, y, q.id]);
      if (!q.rotulo) continue;
      const a = (q.lado === undefined ? 90 : q.lado) * Math.PI / 180, dl = 15 + (+q.lejos || 0), w = T.ancho(q.rotulo, T.TEXTO, 600), cx = x + Math.cos(a) * dl, cy = y - Math.sin(a) * dl;
      cajas.push({ id: q.id, t: q.rotulo, x0: cx - w / 2, x1: cx + w / 2, y0: cy - 8, y1: cy + 8 });
    }
    for (const r of d.rotulos || []) {
      const p = g.S([r.x, r.y, r.z || 0]), w = T.ancho(r.texto, T.TEXTO, 700), x0 = r.ancla === 'start' ? p[0] : r.ancla === 'end' ? p[0] - w : p[0] - w / 2;
      cajas.push({ t: r.texto, x0, x1: x0 + w, y0: p[1] - 8, y1: p[1] + 8 });
    }
    for (const c of cajas) assert.ok(c.x0 >= -1 && c.x1 <= 321 && c.y0 >= -1 && c.y1 <= g.alto + 1, `${donde}: «${c.t}» se sale del lienzo`);
    for (let a = 0; a < cajas.length; a++) for (let b = a + 1; b < cajas.length; b++) {
      const p = cajas[a], q = cajas[b];
      assert.ok(p.x1 < q.x0 || q.x1 < p.x0 || p.y1 < q.y0 || q.y1 < p.y0, `${donde}: «${p.t}» pisa «${q.t}»`);
    }
    for (const c of cajas) for (const [x, y, id] of pts) if (id !== c.id) assert.ok(x < c.x0 - 2 || x > c.x1 + 2 || y < c.y0 - 2 || y > c.y1 + 2, `${donde}: «${c.t}» pisa el punto ${id}`);
  }
});

test('texto: sin «_», «^», «undefined» ni dos signos seguidos en lo que arma la unidad (120 semillas)', () => {
  const malo = /[_^]|undefined|NaN|\[object|− −|\+ −|−−/;
  for (const i of def.ideas) {
    for (let s = 0; s < 120; s++) {
      const c = i.ahoraTu.generar(s), q = i.resuelve.generar(s);
      const todo = [c.pregunta, ...c.datos, ...c.opciones.flatMap(o => [o.texto, o.siFuera || '']), c.solucion.texto, c.solucion.ecuacion || '', q.enunciado, ...q.datos, ...q.pasos.flatMap(p => [p.texto, p.ecuacion || '']), q.respuesta].map(liso).join(' ¦ ');
      assert.ok(!malo.test(todo), `${i.id} ${s}: ${(malo.exec(todo) || [])[0]} en «${todo.slice(Math.max(0, todo.search(malo) - 60), todo.search(malo) + 30)}»`);
    }
    for (const e of i.ejemplos) assert.ok(!malo.test([e.enunciado, ...e.datos, ...e.solucion.flatMap(p => [p.texto, p.ecuacion || '']), e.respuesta].map(liso).join(' ')), e.titulo);
  }
});

test('misiones: no están cumplidas al abrir y cada una se cumple en un solo punto de la grilla', () => {
  for (const i of def.ideas) {
    const cs = i.juega.controles, ini = Object.fromEntries(cs.map(c => [c.id, c.inicio]));
    assert.equal(i.juega.mision.logrado(ini), false, i.id);
    let n = 0; const rec = (k, val) => { if (k === cs.length) { if (i.juega.mision.logrado(val)) n++; return; } for (let x = cs[k].min; x <= cs[k].max + 1e-9; x += cs[k].paso) rec(k + 1, Object.assign({}, val, { [cs[k].id]: Math.round(x * 100) / 100 })); };
    rec(0, {});
    assert.ok(n >= 1 && n <= (i.id === 'simetria-plano' ? 7 : 1), `${i.id}: ${n} casos cumplen la misión`);
  }
});

// Cierre (10 dic): en las figuras generadas, «P(−1; 5)» caía sobre el eje y, «y = 1» sobre los ejes de coordenadas y «P′»
// sobre el segmento OP′ del juego. Ningún rótulo pisa un eje de coordenadas ni un segmento (lección 10 de las etapas 10 y 11).
test('rótulos: ninguno pisa un eje de coordenadas ni un segmento de la figura', () => {
  const malos = [];
  for (const [donde, d] of figuras()) {
    const g = G.geometria(d), cajas = [], trazos = [];
    for (const q of d.puntos || []) {
      if (!q.rotulo) continue;
      const [x, y] = g.S(q.id), a = (q.lado === undefined ? 90 : q.lado) * Math.PI / 180, dl = 15 + (+q.lejos || 0), w = T.ancho(q.rotulo, T.TEXTO, 600);
      const cx = x + Math.cos(a) * dl, cy = y - Math.sin(a) * dl;
      cajas.push({ t: q.rotulo, x0: cx - w / 2, x1: cx + w / 2, y0: cy - 7, y1: cy + 7 });
    }
    for (const r of d.rotulos || []) {
      const p = g.S([r.x, r.y, r.z || 0]), w = T.ancho(r.texto, T.TEXTO, 700), x0 = r.ancla === 'start' ? p[0] : r.ancla === 'end' ? p[0] - w : p[0] - w / 2;
      cajas.push({ t: r.texto, x0, x1: x0 + w, y0: p[1] - 7, y1: p[1] + 7 });
    }
    if (d.ejes && d.vista) trazos.push(['el eje y', g.S([0, d.vista.y[0], 0]), g.S([0, d.vista.y[1], 0])], ['el eje x', g.S([d.vista.x[0], 0, 0]), g.S([d.vista.x[1], 0, 0])]);
    for (const s of d.segmentos || []) trazos.push([`${s.de}${s.a}`, g.S(s.de), g.S(s.a)]);
    for (const c of cajas) for (const [n, a, b] of trazos) {
      if (!a || !b) continue;
      for (let t = 0; t <= 1; t += 0.01) {
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        if (x > c.x0 + 1 && x < c.x1 - 1 && y > c.y0 + 1 && y < c.y1 - 1) { malos.push(`${donde}: «${c.t}» sobre ${n}`); break; }
      }
    }
  }
  assert.deepEqual(malos, []);
});
