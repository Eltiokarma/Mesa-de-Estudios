// Pruebas propias de «Áreas de regiones triangulares y cuadrangulares» (geometria.areas-poligonales), etapa 12 del plan
// de calidad (3 dic 2026): las cinco ideas contra su propuesta (docs/etapa12/propuesta-geometria.md). El validador con
// calidad 2 simulada; las misiones (sin cumplir al abrir, salidas en su grilla); las lecturas del juego medidas con
// coordenadas; las figuras sin NaN, dentro del lienzo y sin violeta ni verde; las respuestas de «Ahora tú» y «Así se
// resuelve» rehechas leyendo el texto (figuras armadas con coordenadas y áreas por la fórmula del cordón, sin las reglas
// de la unidad), con una sola correcta; las predicciones; los ejemplos de nivel 3 con una sola alternativa que vale y la
// letra repartida; nada de senos ni cosenos; las lecciones de las etapas 10 y 11.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../../../nucleo/kit/kit.js');
const Teoria = require('../../../nucleo/teoria.js');
require('../../../nucleo/kit/piezas/geo-areas-3d.js');
const def = require('./areas-poligonales.js');

const PO = Kit.piezas['geo-objeto'] || require('../../../nucleo/kit/piezas/geo-objeto.js');
const SEMILLAS = 400;
const plano = x => Teoria.plano(x);
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const num = s => { const m = /\d+(?:[   ]\d{3})*(?:,\d+)?/.exec(String(s)); return m ? +m[0].replace(/[   ]/g, '').replace(',', '.') : NaN; };
const nums = s => (sinDuros(s).match(/\d+(?: \d{3})*(?:,\d+)?/g) || []).map(num);
const idea = id => def.ideas.find(i => i.id === id);
const C = require('../../../catalogo/cursos/geometria.json');
const TEMAS = Object.fromEntries(C.unidades.map(u => [u.id, u.temas]));
const tolera = (v, x) => Math.abs(v - x) <= Math.max(0.006, 0.003 * Math.abs(x));
const valor = t => num(sinDuros(plano(t)).replace(/≈/g, ''));

// ---- Geometría propia de la prueba (no usa la unidad): coordenadas, cordón, distancias y cruces ----
const area = V => Math.abs(V.reduce((s, p, k) => { const q = V[(k + 1) % V.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const distRecta = (P, A, B) => Math.abs((B[0] - A[0]) * (A[1] - P[1]) - (A[0] - P[0]) * (B[1] - A[1])) / Math.hypot(B[0] - A[0], B[1] - A[1]);
const cruce = (A, B, C2, D) => { const den = (A[0] - B[0]) * (C2[1] - D[1]) - (A[1] - B[1]) * (C2[0] - D[0]), t = ((A[0] - C2[0]) * (C2[1] - D[1]) - (A[1] - C2[1]) * (C2[0] - D[0])) / den; return [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]; };
const enT = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
const biseccion = (g, lo, hi) => { let a = lo, b = hi, ga = g(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2, gm = g(m); if ((gm > 0) === (ga > 0)) { a = m; ga = gm; } else b = m; } return (a + b) / 2; };
// Un vértice a distancia L de B(0; 0) y a altura h: su abscisa por bisección (sin Pitágoras escrito).
const pieDe = (L, h) => biseccion(x => Math.hypot(x, h) - L, 0, L);
// Un triángulo de área S con base de 0 a 1 en el eje x (el vértice arriba, a la altura que da esa área).
const triDeArea = S => { const A = [0.37, 2 * S], B = [0, 0], Cc = [1, 0]; return { A, B, C: Cc }; };

const D = n => `(\\d+(?: \\d{3})*(?:,\\d+)?)`; void D;
const N = '(\\d+(?: \\d{3})*(?:,\\d+)?)';
const re = s => new RegExp(s.replace(/#/g, N));
// Lo que pide «Ahora tú» o «Así se resuelve», rehecho desde el texto.
function rehacer(t0) {
  const t = sinDuros(plano(t0));
  let m;
  const n = i => num(m[i]);
  // Idea 1.
  if ((m = re('BC mide # m y AB mide # m\\. La altura desde A cae dentro de BC y mide # m').exec(t))) { const h = n(3); return area([[pieDe(n(2), h), h], [0, 0], [n(1), 0]]); }
  if ((m = re('BC mide # m y AB mide # m; la altura desde A cae fuera de BC, a # m de B, y mide # m').exec(t))) { const A = [-n(3), n(4)]; assert.ok(tolera(Math.hypot(...A), n(2)), `AB no cuadra en «${t}»`); return area([A, [0, 0], [n(1), 0]]); }
  if ((m = re('BC mide # (?:m|cm), AB mide # (?:m|cm) y la altura desde A sobre BC mide # (?:m|cm)\\. ¿Cuánto mide la altura desde C sobre la recta AB').exec(t))) { const h = n(3), A = [pieDe(n(2), h), h]; return distRecta([n(1), 0], A, [0, 0]); }
  if ((m = re('catetos de # m y # m, y su hipotenusa mide # m').exec(t))) { assert.ok(tolera(Math.hypot(n(1), n(2)), n(3))); return area([[0, 0], [n(1), 0], [0, n(2)]]); }
  if ((m = re('dos lados iguales de # (?:m|cm) y un ángulo de 30° entre ellos').exec(t))) { const L = n(1); return area([[0, 0], [L, 0], [L * Math.cos(Math.PI / 6), L * Math.sin(Math.PI / 6)]]); }
  if ((m = re('lindero BC de # m junto a un canal recto\\. La esquina A está a # m del canal, más allá de B, y AB mide # m').exec(t))) { const A = [-pieDe(n(3), n(2)), n(2)]; return area([A, [0, 0], [n(1), 0]]); }
  // Idea 2.
  if ((m = re('triángulo ABC de # m², D está en BC, con BD y DC en la razón de # a #\\. ¿Cuánto mide el triángulo ABD').exec(t))) { const T = triDeArea(n(1)), Dp = enT(T.B, T.C, n(2) / (n(2) + n(3))); return area([T.A, T.B, Dp]); }
  if ((m = re('BD y DC en la razón de # a #\\. El triángulo ABD mide # cm²\\. ¿Cuánto mide ABC').exec(t))) { const T = triDeArea(1), Dp = enT(T.B, T.C, n(1) / (n(1) + n(2))); return n(3) / area([T.A, T.B, Dp]); }
  if ((m = re('AM es una mediana y el triángulo ABM mide # m²').exec(t))) { const T = triDeArea(1), M = enT(T.B, T.C, 0.5); return n(1) / area([T.A, T.B, M]); }
  if ((m = re('La altura desde A mide # cm y la altura desde P, # cm\\. ABC mide # cm²').exec(t))) { const B = [0, 0], Cc = [1, 0], X = area([[0.3, n(1)], B, Cc]), Y = area([[0.8, n(2)], B, Cc]); return n(3) * Y / X; }
  if ((m = re('triángulo ABC de # m², D está en BC con BD y DC como # a #, y E está en AD con AE y ED como # a #\\. ¿Cuánto mide el triángulo EDC').exec(t))) { const T = triDeArea(n(1)), Dp = enT(T.B, T.C, n(2) / (n(2) + n(3))), E = enT(T.A, Dp, n(4) / (n(4) + n(5))); return area([E, Dp, T.C]); }
  if ((m = re('Un terreno triangular de # m² se reparte con una cerca desde una esquina\\. La cerca parte el lindero de enfrente en tramos que están como # a #').exec(t))) { const T = triDeArea(n(1)), Dp = enT(T.B, T.C, n(2) / (n(2) + n(3))); return area([T.A, T.B, Dp]); }
  if ((m = re('parte el lindero BC de un terreno en BD y DC, que están como # a #\\. El lote ABD mide # m²').exec(t))) { const T = triDeArea(1), Dp = enT(T.B, T.C, n(1) / (n(1) + n(2))); return n(3) / area([T.A, T.B, Dp]); }
  if ((m = re('Un terreno triangular ABC mide # m²\\. Una cerca va de A al punto medio M de BC, y otra de M al punto medio N de AC').exec(t))) { const T = triDeArea(n(1)), M = enT(T.B, T.C, 0.5), Nn = enT(T.A, T.C, 0.5); return area([M, Nn, T.C]); }
  // Idea 3.
  if ((m = re('base de # cm y lados inclinados de # cm\\. La distancia a escuadra entre la base y el lado de enfrente es # cm').exec(t))) { const b = n(1), h = n(3), x = pieDe(n(2), h); return area([[0, 0], [b, 0], [b + x, h], [x, h]]); }
  if ((m = re('Las diagonales de un rombo miden # m y # m').exec(t))) { const p = n(1) / 2, q = n(2) / 2; return area([[-p, 0], [0, -q], [p, 0], [0, q]]); }
  if ((m = re('lados de # cm y # cm, y su altura sobre el lado de # cm mide # cm\\. ¿Cuánto mide su altura sobre el lado de').exec(t))) { const b = n(1), L = n(2), h = n(4), x = pieDe(L, h), A = [0, 0], Dd = [x, h]; return distRecta([b, 0], A, Dd); }
  if ((m = re('Un paralelogramo tiene lados de # m y # m, con un ángulo de 30° entre ellos').exec(t))) { const a = n(1), b = n(2), Dd = [b * Math.cos(Math.PI / 6), b * Math.sin(Math.PI / 6)]; return area([[0, 0], [a, 0], [a + Dd[0], Dd[1]], Dd]); }
  if ((m = re('rombo tiene lados de # cm y una diagonal de # cm\\. ¿Cuál es su área').exec(t))) { const L = n(1), p = n(2) / 2, q = biseccion(y => Math.hypot(p, y) - L, 0, L); return area([[-p, 0], [0, -q], [p, 0], [0, q]]); }
  if ((m = re('Un estacionamiento tiene forma de paralelogramo, con lados de # m y # m y un ángulo de 30°').exec(t))) { const a = n(1), b = n(2), Dd = [b * Math.cos(Math.PI / 6), b / 2]; return area([[0, 0], [a, 0], [a + Dd[0], Dd[1]], Dd]); }
  if ((m = re('Un vitral con forma de rombo tiene lados de # cm y su diagonal mayor mide # cm').exec(t))) { const L = n(1), p = n(2) / 2, q = biseccion(y => Math.hypot(p, y) - L, 0, L); return area([[-p, 0], [0, -q], [p, 0], [0, q]]); }
  if ((m = re('Un lote con forma de paralelogramo tiene lados de # m y # m\\. La distancia entre los lados de # m es de # m').exec(t))) { const b = n(1), L = n(2), h = n(4), x = pieDe(L, h); return distRecta([b, 0], [0, 0], [x, h]); }
  // Idea 4.
  if ((m = re('Un trapecio tiene bases de # m y # m, y su altura mide # m').exec(t))) { const B = n(1), b = n(2), h = n(3); return area([[0, 0], [B, 0], [1 + b, h], [1, h]]); }
  if ((m = re('Un trapecio mide # cm² y sus bases, # cm y # cm\\. ¿Cuánto mide su altura').exec(t))) { const S = n(1), B = n(2), b = n(3); return biseccion(h => area([[0, 0], [B, 0], [1 + b, h], [1, h]]) - S, 0, 1e4); }
  if ((m = re('Un trapecio isósceles tiene bases de # m y # m, y sus costados miden # m').exec(t))) { const B = n(1), b = n(2), L = n(3), e = (B - b) / 2, h = biseccion(y => Math.hypot(e, y) - L, 0, L); return area([[0, 0], [B, 0], [e + b, h], [e, h]]); }
  if ((m = re('diagonales de # cm y # cm, que se cortan a escuadra').exec(t))) { const p = n(1), q = n(2); return area([[0, 0], [p * 0.3, -q * 0.35], [p, 0], [p * 0.3, q * 0.65]]); }
  if ((m = re('Una diagonal de # m parte un terreno de cuatro lados en dos triángulos\\. Las otras dos esquinas están a # m y a # m').exec(t))) { const L = n(1); return area([[0, 0], [L * 0.2, -n(2)], [L, 0], [L * 0.7, n(3)]]); }
  if ((m = re('sus bases miden # dm y # dm, y su costado inclinado, # dm').exec(t))) { const B = n(1), b = n(2), L = n(3), h = biseccion(y => Math.hypot(B - b, y) - L, 0, L); return area([[0, 0], [B, 0], [b, h], [0, h]]); }
  if ((m = re('Las varillas de una cometa miden # cm y # cm').exec(t))) { const p = n(1), q = n(2); return area([[0, 0], [p * 0.35, -q * 0.4], [p, 0], [p * 0.35, q * 0.6]]); }
  if ((m = re('se mide con una diagonal de # m\\. Las otras dos esquinas están a # m y a # m').exec(t))) { const L = n(1); return area([[0, 0], [L * 0.3, -n(2)], [L, 0], [L * 0.65, n(3)]]); }
  // Idea 5.
  const para = S => [[0, 0], [10, 0], [13, S / 10], [3, S / 10]];
  if ((m = re('P está dentro del paralelogramo ABCD de # m²\\. El triángulo PAB mide # m²').exec(t)) || (m = re('ABCD mide # m²\\. Su pileta P parte la plaza en cuatro jardines, y el jardín PAB mide # m²').exec(t))) {
    const Q = para(n(1)), P = [6, 2 * n(2) / 10]; return area([P, Q[2], Q[3]]); }
  if ((m = re('Los triángulos PAB, PBC y PCD miden # m², # m² y # m²\\. ¿Cuánto mide PDA').exec(t))) { const a = n(1), b = n(2), c = n(3), H = 2 * (a + c), P = [1 - 2 * b / H, 2 * a], A = [0, 0], Dd = [0, H]; assert.ok(P[0] > 0, 'P fuera'); return area([P, Dd, A]); }
  const QV = [[0, 0], [7, 1], [6, 5], [1, 4]], medios = Q => Q.map((p, k) => enT(p, Q[(k + 1) % 4], 0.5));
  if ((m = re('Un cuadrilátero mide # cm²\\. ¿Cuál es el área del paralelogramo').exec(t))) return n(1) * area(medios(QV)) / area(QV);
  if ((m = re('encierran # m²\\. ¿Cuánto mide el terreno').exec(t))) return n(1) * area(QV) / area(medios(QV));
  if ((m = re('Un terreno de cuatro lados mide # m²\\. Con estacas en el medio de cada lindero').exec(t))) return n(1) * area(medios(QV)) / area(QV);
  if ((m = re('ABD mide # (?:cm²|dm²) y AOD(?: mide|,) # (?:cm²|dm²)').exec(t))) {
    const T = n(1), u = n(2), a = 1, c = T / u - 1, H = 2 * T, A = [0, H], Dd = [a, H], B = [-(c - a) / 2, 0], Cc = [a + (c - a) / 2, 0], O = cruce(A, Cc, B, Dd);
    assert.ok(tolera(area([A, B, Dd]), T) && tolera(area([A, O, Dd]), u)); return area([Dd, O, Cc]); }
  return NaN;
}

test('pasa el validador con calidad 2 simulada (200 semillas); 15 ejemplos por idea, 5 por nivel', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: TEMAS[def.unidad], semillas: 200 });
  assert.deepEqual(p, []);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const k of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === k).length, 5, `${i.id} nivel ${k}`);
  }
});

test('nivel 3: una sola alternativa vale la respuesta, y la letra correcta se reparte (ninguna pasa del 40 %, ninguna falta)', () => {
  const letras = [];
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.alternativas)) {
    const r = valor(e.respuesta.map ? e.respuesta.filter(x => typeof x !== 'string' || /\d/.test(x)) : e.respuesta);
    const k = e.alternativas.map((a, j) => (tolera(valor(a), r) ? j : -1)).filter(j => j >= 0);
    assert.equal(k.length, 1, `${i.id} «${e.titulo}»: ${k.length} alternativas valen ${r}`);
    letras.push('ABCDE'[k[0]]);
  }
  assert.equal(letras.length, 25);
  for (const L of 'ABCDE') { const c = letras.filter(x => x === L).length; assert.ok(c > 0 && c / letras.length <= 0.4, `${L}: ${c} de ${letras.length}`); }
});

const grilla = (j, pred = () => true) => { const out = []; const rec = (k, v) => { if (k === j.controles.length) { if (pred(v)) out.push(v); return; } const c = j.controles[k]; for (let x = c.min; x <= c.max + 1e-9; x += c.paso) rec(k + 1, Object.assign({}, v, { [c.id]: +x.toFixed(4) })); }; rec(0, {}); return out; };

test('las misiones: sin cumplir al abrir; en su grilla se cumplen solo donde dice la propuesta', () => {
  for (const i of def.ideas) assert.ok(!i.juega.mision.logrado(Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio]))), `${i.id}: cumplida al abrir`);
  const sale = id => grilla(idea(id).juega, v => idea(id).juega.mision.logrado(v));
  // Idea 1: AC a escuadra sobre el canal: A sobre C (producto escalar de CA y CB nulo).
  assert.deepEqual(grilla(idea('area-del-triangulo').juega, v => Math.abs((v.ax - 40) * (0 - 40)) < 1e-9).map(v => v.ax), sale('area-del-triangulo').map(v => v.ax));
  assert.deepEqual(sale('area-del-triangulo').map(v => v.ax), [40]);
  // Idea 2: ABD el doble que ADC, medido con coordenadas.
  assert.deepEqual(sale('razon-de-areas').map(v => v.t), grilla(idea('razon-de-areas').juega, v => Math.abs(area([[18, 30], [0, 0], [v.t, 0]]) - 2 * area([[18, 30], [v.t, 0], [60, 0]])) < 1e-9).map(v => v.t));
  assert.deepEqual(sale('razon-de-areas').map(v => v.t), [40]);
  assert.deepEqual(sale('paralelogramos-y-rombos').map(v => v.s), [0]);
  // Idea 4: el trapecio de frente B, fondo 12 y altura 20, igual a un cuadrado de 20 m.
  assert.deepEqual(sale('trapecios-y-trapezoides').map(v => v.B), grilla(idea('trapecios-y-trapezoides').juega, v => Math.abs(area([[0, 0], [v.B, 0], [(v.B + 12) / 2, 20], [(v.B - 12) / 2, 20]]) - 400) < 1e-9).map(v => v.B));
  assert.deepEqual(sale('trapecios-y-trapezoides').map(v => v.B), [28]);
  // Idea 5: PAB el triple de PCD; varias salidas a lo ancho, a propósito, todas a la misma altura.
  const s5 = sale('relaciones-cuadrilateros');
  assert.ok(s5.length > 1 && s5.every(v => v.py === 15));
  for (const v of s5) assert.ok(Math.abs(area([[v.px, v.py], [0, 0], [30, 0]]) - 3 * area([[v.px, v.py], [36, 20], [6, 20]])) < 1e-9);
});

test('las lecturas del juego dicen una relación verdadera en toda la grilla (medida con coordenadas)', () => {
  const L = (id, v) => sinDuros(plano(idea(id).juega.lectura(v)));
  for (const v of grilla(idea('area-del-triangulo').juega)) { const ns = nums(L('area-del-triangulo', v)); assert.ok(tolera(ns[3], area([[v.ax, 30], [0, 0], [40, 0]])) && tolera(ns[4], Math.hypot(v.ax, 30)), L('area-del-triangulo', v)); }
  for (const v of grilla(idea('razon-de-areas').juega)) { const ns = nums(L('razon-de-areas', v)); assert.ok(tolera(ns[0], area([[18, 30], [0, 0], [v.t, 0]])) && tolera(ns[1], area([[18, 30], [v.t, 0], [60, 0]])) && ns[2] === v.t); }
  for (const v of grilla(idea('paralelogramos-y-rombos').juega)) { const ns = nums(L('paralelogramos-y-rombos', v)); assert.ok(tolera(ns[2], area([[0, 0], [25, 0], [25 + v.s, 16], [v.s, 16]])) && tolera(ns[3], Math.hypot(v.s, 16))); }
  for (const v of grilla(idea('trapecios-y-trapezoides').juega)) { const ns = nums(L('trapecios-y-trapezoides', v)); assert.ok(tolera(ns[2], area([[0, 0], [v.B, 0], [(v.B + 12) / 2, 20], [(v.B - 12) / 2, 20]]))); }
  for (const v of grilla(idea('relaciones-cuadrilateros').juega)) { const ns = nums(L('relaciones-cuadrilateros', v)), P = [v.px, v.py]; assert.ok(tolera(ns[0], area([P, [0, 0], [30, 0]])) && tolera(ns[1], area([P, [36, 20], [6, 20]])) && ns[2] === 300); }
});

// Lo que se sale del lienzo (el svg no recorta): cada línea, círculo y ruta absoluta contra su viewBox, con 2 de holgura.
function fueraDelLienzo(svg) {
  const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg), W = +vb[1], H = +vb[2], h = 2, mal = [];
  const ve = (x, y, que) => { if (x < -h || x > W + h || y < -h || y > H + h) mal.push(`${que} (${x.toFixed(1)}, ${y.toFixed(1)})`); };
  const at = (tag, k) => { const m = new RegExp(`\\s${k}="(-?[\\d.]+)"`).exec(tag); return m ? +m[1] : null; };
  for (const t of svg.match(/<line [^>]*>/g) || []) { ve(at(t, 'x1'), at(t, 'y1'), 'línea'); ve(at(t, 'x2'), at(t, 'y2'), 'línea'); }
  for (const t of svg.match(/<circle [^>]*>/g) || []) { const x = at(t, 'cx'), y = at(t, 'cy'), r = at(t, 'r') || 0; ve(x - r, y - r, 'círculo'); ve(x + r, y + r, 'círculo'); }
  return mal;
}
function todasLasFiguras() {
  const figs = [];
  const toma = (fg, donde, est) => { if (fg && fg.datos && fg.datos.objeto) figs.push([fg.datos, donde, fg.estado]); else if (fg && fg.objeto) figs.push([fg, donde, est]); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => toma(t.dibujo, `${i.id} lee ${k}`));
    for (const v of grilla(i.juega)) toma(i.juega.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`);
    toma(i.predice.dibujo, `${i.id} predice`); toma(i.predice.revelar, `${i.id} revelar`);
    i.mira.pasos.forEach((p, k) => figs.push([i.mira.datos, `${i.id} mira ${k}`, p.estado]));
    toma(i.regla.dibujo, `${i.id} regla`); toma(i.mundo.figura, `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => toma(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 12; s++) toma(i.resuelve.generar(s).dibujo, `${i.id} resuelve ${s}`);
  }
  return figs;
}

test('las figuras: sin NaN, dentro del lienzo, sin violeta ni verde; dibujos de prueba marcados', () => {
  const figs = todasLasFiguras(), mal = [];
  assert.ok(figs.length > 250);
  for (const [F, donde, estado] of figs) {
    if (/"color":"(f|d|c-f|c-d)"/.test(JSON.stringify(F))) mal.push(`${donde}: violeta o verde en la figura`);
    const svg = PO.dibujar(F, estado || {});
    if (/NaN|undefined|Infinity/.test(svg)) mal.push(`${donde}: NaN en el dibujo`);
    if (/data-objeto="(chacra|terreno|camino|marco|cometa|pileta)"/.test(svg) && !/data-prueba="si"/.test(svg)) mal.push(`${donde}: objeto sin data-prueba`);
    const sale = fueraDelLienzo(svg);
    if (sale.length) mal.push(`${donde}: se sale del lienzo: ${sale.slice(0, 2).join('; ')}`);
  }
  assert.deepEqual(mal, []);
});

test('«Ahora tú»: la correcta rehecha desde el texto (400 semillas por idea); una sola correcta; ninguna a menos del 2 %; con Datos', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const a = i.ahoraTu.generar(s), t = plano(a.pregunta), c = a.opciones.find(o => o.correcta);
    assert.ok(a.datos && a.datos.length, `${i.id} ${s}: sin Datos`);
    assert.ok(a.opciones.length >= 4, `${i.id} ${s}: menos de 4 opciones`);
    assert.equal(a.opciones.filter(o => o.correcta).length, 1);
    assert.equal(new Set(a.opciones.map(o => plano(o.texto))).size, a.opciones.length, `${i.id} ${s}: opciones repetidas`);
    const x = rehacer(t), vc = valor(c.texto);
    assert.ok(Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
    assert.ok(tolera(vc, x), `${i.id} ${s}: «${t}» da ${x}, la correcta dice ${plano(c.texto)}`);
    for (const o of a.opciones.filter(z => !z.correcta)) {
      const v = valor(o.texto);
      if (Number.isFinite(v)) assert.ok(Math.abs(v - x) >= 0.02 * x - 1e-9, `${i.id} ${s}: «${plano(o.texto)}» a menos del 2 % de ${x}`);
      assert.ok(o.siFuera && o.error, `${i.id} ${s}: distractor sin siFuera o sin código`);
    }
  }
});

test('«Así se resuelve»: la respuesta rehecha desde el enunciado (400 semillas por idea); no repite «Ahora tú»', () => {
  for (const i of def.ideas) {
    const ahora = new Set(Array.from({ length: 12 }, (_, s) => plano(i.ahoraTu.generar(s).pregunta)));
    for (let s = 0; s < SEMILLAS; s++) {
      const r = i.resuelve.generar(s), t = plano(r.enunciado), x = rehacer(t);
      assert.ok(Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
      assert.ok(tolera(valor(r.respuesta), x), `${i.id} ${s}: «${t}» da ${x}, la respuesta dice ${plano(r.respuesta)}`);
      if (s < 4) assert.ok(!ahora.has(t), `${i.id} ${s}: repite «Ahora tú»`);
    }
  }
});

test('toda cuenta escrita «a op b = c» de soluciones, pasos, ejemplos y Mira es cierta (60 semillas)', () => {
  const textos = [];
  const junta = x => { if (x) textos.push(sinDuros(plano(x))); };
  for (const i of def.ideas) {
    i.mira.pasos.forEach(p => junta(p.ecuacion));
    for (const e of i.ejemplos) e.solucion.forEach(p => junta(p.ecuacion));
    for (let s = 0; s < 60; s++) { i.resuelve.generar(s).pasos.forEach(p => junta(p.ecuacion)); junta(i.ahoraTu.generar(s).solucion.ecuacion); }
  }
  let vistas = 0;
  for (const t of textos) for (const tramo of t.split(/→|   y   /)) {
    const m = /^\s*(\d+(?: \d{3})*(?:,\d+)?)\s*([·÷+−])\s*(\d+(?: \d{3})*(?:,\d+)?)\s*(?:([·÷+−])\s*(\d+(?: \d{3})*(?:,\d+)?)\s*)?=\s*(\d+(?: \d{3})*(?:,\d+)?)\s*(?:m²|cm²|dm²|m|cm|dm)?\s*$/.exec(tramo);
    if (!m) continue;
    const op = (a, o, b) => (o === '·' ? a * b : o === '÷' ? a / b : o === '+' ? a + b : a - b);
    const js = x => String(num(x));
    const sim = o => ({ '·': '*', '÷': '/', '+': '+', '−': '-' })[o];
    const v = new Function(`return ${js(m[1])} ${sim(m[2])} ${js(m[3])}${m[4] ? ` ${sim(m[4])} ${js(m[5])}` : ''};`)();
    void op;
    assert.ok(tolera(v, num(m[6])), `cuenta falsa: «${tramo}»`);
    vistas++;
  }
  assert.ok(vistas > 200, `solo ${vistas} cuentas leídas`);
});

test('Predice: la correcta rehecha con coordenadas; sus Datos no traen la fórmula ni la respuesta', () => {
  const corr = id => valor(idea(id).predice.opciones.find(o => o.correcta).texto);
  // Idea 1: BC = 24, AB = 20, A a 16 del canal y más allá de B.
  assert.ok(tolera(corr('area-del-triangulo'), area([[-pieDe(20, 16), 16], [0, 0], [24, 0]])));
  // Idea 2: 1 200 m², M punto medio de BC, N punto medio de AB.
  { const T = triDeArea(1200), M = enT(T.B, T.C, 0.5), Nn = enT(T.A, T.B, 0.5); assert.ok(tolera(corr('razon-de-areas'), area([T.B, M, Nn]))); }
  // Idea 3: marco de lados 8 y 5 con altura 4.
  assert.ok(tolera(corr('paralelogramos-y-rombos'), area([[0, 0], [8, 0], [8 + pieDe(5, 4), 4], [pieDe(5, 4), 4]])));
  // Idea 4: varillas de 90 y 60 a escuadra, cruzadas fuera de sus puntos medios.
  assert.ok(tolera(corr('trapecios-y-trapezoides'), area([[0, 0], [-20, 60], [0, 90], [40, 60]])));
  // Idea 5: Varignon en un cuadrilátero cualquiera escalado a 800.
  { const Q = [[0, 0], [36, 4], [30, 26], [6, 20]], k = Math.sqrt(800 / area(Q)), Qs = Q.map(p => [p[0] * k, p[1] * k]); assert.ok(tolera(corr('relaciones-cuadrilateros'), area(Qs.map((p, j) => enT(p, Qs[(j + 1) % 4], 0.5))))); }
  for (const i of def.ideas) for (const d of i.predice.datos) assert.ok(!/=|÷|·/.test(sinDuros(plano(d))), `${i.id}: Predice con una fórmula en Datos`);
});

test('nada de senos, cosenos ni tangentes en lo que ve el alumno', () => {
  const t = sinDuros(JSON.stringify(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, Array.from({ length: 20 }, (_, s) => [i.ahoraTu.generar(s), i.resuelve.generar(s)])])));
  assert.ok(!/\bsen\b|\bcos\b|\btan\b|seno|coseno/.test(t));
});

test('lecciones de las etapas 10 y 11: sin «_» ni «^» crudos, sin NaN ni undefined; miles con espacio', () => {
  const partes = [];
  for (const i of def.ideas) {
    partes.push(plano([i.lee.tarjetas.map(x => x.texto), i.regla.texto, i.regla.condicion].flat()));
    for (const e of i.ejemplos) partes.push(plano([e.enunciado, ...e.datos.flat ? e.datos.flat() : e.datos, ...e.solucion.map(p => [p.texto, p.ecuacion || ''])].flat(3)));
    for (let s = 0; s < 40; s++) { const a = i.ahoraTu.generar(s); partes.push(plano([a.pregunta, ...a.opciones.map(o => [o.texto, o.siFuera || ''])].flat(2))); }
  }
  for (const p of partes) {
    assert.ok(!/[_^]|NaN|undefined/.test(p), `texto roto: «${p.slice(0, 120)}»`);
    assert.ok(!/(?<![\d,])\d{4,}(?![\d])/.test(sinDuros(p).replace(/\b(1[0-9]{3}|20[0-9]{2})\b/g, '')), `número de miles sin espacio: «${p.slice(0, 160)}»`);
  }
});

test('la ficha del catálogo lista la práctica por idea y las escenas viejas van a «Más mesas del tema»', () => {
  const u = C.unidades.find(x => x.id === def.unidad);
  assert.ok(u.plantillas.includes('geo-areas-triangulares'));
  const G = require('../../../plantillas/geo-areas-triangulares/generador.js');
  assert.deepEqual(Object.keys(G.TIPOS_POR_IDEA).sort(), def.ideas.map(i => i.id).sort());
  for (const id of ['ampliadora', 'triangulo-estira']) {
    const p = require(`../../../plantillas/${id}/plantilla.json`);
    assert.ok(p.rehacer === true || (Array.isArray(p.rehacer) && p.rehacer.includes(def.unidad)), `${id} sin «rehacer» para esta unidad`);
  }
});

// ---- Cierre (3 dic): rótulos que caben, bases enteras, colores de las diagonales y lo que señaló el lector en frío ----
test('escenaCabe: todo rótulo cabe sin pisar nada en cada figura (Mira paso por paso; 60 semillas de «Así se resuelve» y «Ahora tú»)', () => {
  const mal = [], prueba = (d, donde, corte = Infinity) => { if (d && d.objeto && PO.escenaCabe(d, corte) !== true) mal.push(`${donde}${corte === Infinity ? '' : ` (paso ${corte + 1})`}`); };
  const toma = (fg, donde) => { if (fg && fg.datos) prueba(fg.datos, donde, fg.estado && fg.estado.corte !== undefined ? fg.estado.corte : Infinity); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => toma(t.dibujo, `${i.id} lee ${k}`));
    for (const v of grilla(i.juega)) toma(i.juega.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`);
    toma(i.predice.dibujo, `${i.id} predice`); toma(i.predice.revelar, `${i.id} revelar`);
    i.mira.pasos.forEach((p, k) => prueba(i.mira.datos, `${i.id} mira`, p.estado && p.estado.corte !== undefined ? p.estado.corte : k));
    toma(i.regla.dibujo, `${i.id} regla`); toma(i.mundo.figura, `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => toma(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 60; s++) { toma(i.resuelve.generar(s).dibujo, `${i.id} resuelve ${s}`); toma(i.ahoraTu.generar(s).dibujo, `${i.id} ahoraTu ${s}`); }
  }
  assert.deepEqual(mal, []);
});

test('una medida no queda escrita bajo un tramo: el lado con otro punto encima lleva cota entera', () => {
  const mal = [];
  for (const [F, donde] of todasLasFiguras()) {
    const P = Object.fromEntries(F.figura.puntos.map(q => [q.id, q]));
    for (const l of F.ladosRot || []) {
      const p = P[l.de], q = P[l.a]; if (!p || !q) continue;
      const L = Math.hypot(q.x - p.x, q.y - p.y);
      for (const x of F.figura.puntos) {
        if (x.id === l.de || x.id === l.a || x.sinPunto) continue;
        const t = ((x.x - p.x) * (q.x - p.x) + (x.y - p.y) * (q.y - p.y)) / (L * L), d = Math.abs((q.x - p.x) * (x.y - p.y) - (q.y - p.y) * (x.x - p.x)) / L;
        if (t > 0.02 && t < 0.98 && d < 1e-6 * Math.max(1, L)) mal.push(`${donde}: «${l.texto}» en ${l.de}${l.a}, con ${x.id} encima`);
      }
    }
  }
  assert.deepEqual([...new Set(mal)], []);
});

test('el lector del cierre: ejemplo del lindero paralelo a escala, «desde A», la regla con su «a», el campo egipcio con su altura aparte', () => {
  const ej = idea('razon-de-areas').ejemplos.find(e => /lindero DE, paralelo a BC/.test(plano(e.enunciado)));
  const P = Object.fromEntries(ej.figura.datos.figura.puntos.map(q => [q.id, [q.x, q.y]]));
  assert.ok(tolera(Math.hypot(P.D[0] - P.A[0], P.D[1] - P.A[1]) * 3, Math.hypot(P.B[0] - P.A[0], P.B[1] - P.A[1])), 'AD no es un tercio de AB');
  assert.ok(distRecta(P.E, P.A, P.C) < 1e-6, 'E no está sobre AC');
  const todo = JSON.stringify(def);
  assert.ok(!/Desde C, el triángulo AKC/.test(todo));
  const rg = idea('area-del-triangulo').regla, txt = plano(rg.ecuacion), letras = (rg.dibujo.datos.ladosRot || []).map(l => l.texto);
  for (const x of ['a', 'b', 'h', 'hₐ']) assert.ok(letras.includes(x), `la regla nombra ${x} y el dibujo no`);
  assert.ok(!/h_?b|hb/.test(txt.replace(/\s/g, '')), 'la regla usa h_b, que el dibujo no tiene');
  const fm = idea('area-del-triangulo').mundo.figura.datos, del10 = (fm.ladosRot || []).find(l => l.texto === '10');
  assert.ok(del10 && del10.de[0] === '~' && del10.a[0] === '~', 'el 10 va en su cota aparte, no junto a un trazo del campo');
});

test('colores: las diagonales en tinta (no comparten el naranja de b ni el turquesa de B); Lee del trapecio con los números del juego', () => {
  for (const id of ['paralelogramos-y-rombos', 'trapecios-y-trapezoides']) {
    const ec = idea(id).regla.ecuacion, j = JSON.stringify(ec);
    assert.ok(!/"v":"c-[oi]","t":"d"/.test(j), `${id}: d₁ o d₂ con color`);
  }
  const lee = idea('trapecios-y-trapezoides').lee.tarjetas[0].dibujo.datos, textos = (lee.ladosRot || []).concat(lee.cotas || []).map(l => `${l.texto}:${l.color || ''}`);
  const j = idea('trapecios-y-trapezoides').juega, ini = j.controles[0].inicio;
  assert.ok(textos.includes(`${ini} m:i`) && textos.includes('12 m:o') && textos.includes('20 m:h'), `Lee: ${textos.join(', ')}`);
  assert.ok(JSON.stringify(idea('trapecios-y-trapezoides').juega.dibujo({ B: 20 }).datos.ladosRot).includes('16 m'), 'la mediana del juego sin rótulo');
});

test('«En el mundo»: hechos que la regla explica (sin historia de Cavalieri ni Varignon, sin el tangram) y con fuente', () => {
  const hechos = def.ideas.map(i => plano(i.mundo.hecho) + ' ' + plano(i.mundo.fuente));
  assert.ok(!hechos.some(h => /Cavalieri|Varignon|tangram|MacTutor/i.test(h)), hechos.join(' | '));
  assert.ok(/Código Civil/.test(hechos[1]) && /FEFCO/.test(hechos[2]) && /Training Manual 7/.test(hechos[3]) && /origami|Blintz/i.test(hechos[4]));
  assert.ok(/Peet/.test(hechos[0]));
});

test('mesa 3D «Superficies que se cortan»: va primera y cada reto se logra con lo pedido, no con el caso inicial', () => {
  const m = def.laboratorio[0], ini = { caso: 'carpa', mira: 'lugar', b: 4, h: 4, d1: 6, d2: 4, corte: 0 }, v = x => Object.assign({}, ini, x);
  assert.equal(m.id, 'superficies-3d');
  const ok = (i, x, gs = []) => !!m.invitaciones[i].logrado(x, gs);
  m.invitaciones.forEach((_, i) => assert.equal(ok(i, ini), false, `reto ${i + 1} ya logrado al abrir`));
  assert.ok(ok(0, v({ mira: 'frente', h: 5 }))); assert.ok(!ok(0, v({ h: 5 })));
  assert.ok(ok(1, v({ caso: 'techo', corte: 1 }))); assert.ok(!ok(1, v({ caso: 'techo', corte: 0.5 })));
  const vela = v({ caso: 'vela' }), mural = v({ caso: 'mural' });
  assert.ok(ok(2, mural, [vela, mural])); assert.ok(ok(2, vela, [mural, vela])); assert.ok(!ok(2, mural, [vela])); assert.ok(!ok(2, v({ caso: 'mural', h: 5 }), [vela, v({ caso: 'mural', h: 5 })]));
  assert.ok(ok(3, v({ caso: 'cometa', corte: 0.5 }))); assert.ok(!ok(3, v({ caso: 'cometa', corte: 1 }))); assert.ok(!ok(3, v({ caso: 'vela', corte: 0.5 })));
  const t1 = v({ caso: 'techo' }), t2 = v({ caso: 'techo', b: 6, h: 3 });   // (8 + 4)·4÷2 = 24 y (10 + 6)·3÷2 = 24
  assert.ok(ok(4, t2, [t1, t2])); assert.ok(!ok(4, t2, [t2]));
});

test('mesa 3D: la cometa es un rombo con d₁ y d₂, y no muestra la cometa de la Predice de la idea 4', () => {
  const T = require('../../../nucleo/teoria.js'), m = def.laboratorio[0], ini = T.inicio(m), co = Object.assign({}, ini, { caso: 'cometa' });
  assert.deepEqual([ini.d1, ini.d2], [6, 4]);
  // 6 · 4 ÷ 2 = 12 dm²; con d₁ = 5 y d₂ = 3, 5 · 3 ÷ 2 = 7,5 dm².
  assert.equal(plano(m.lectura(co)), 'S = 6 · 4 ÷ 2 = 12 dm²');
  assert.equal(plano(m.lectura(Object.assign({}, co, { d1: 5, d2: 3 }))), 'S = 5 · 3 ÷ 2 = 7,5 dm²');
  assert.deepEqual(m.lectura(co).filter(x => x.v).map(x => x.v), ['c-o', 'c-i']);
  // En la cometa actúan d₁ y d₂ y se apagan b y h; en las otras caras, al revés.
  const a = T.actuan(m, co), b = T.actuan(m, ini);
  assert.deepEqual([a.b, a.h, a.d1, a.d2], [false, false, true, true]);
  assert.deepEqual([b.b, b.h, b.d1, b.d2], [true, true, false, false]);
  // Es rombo en todo el recorrido (el cruce parte las dos varillas por la mitad), y la Predice sigue preguntando por
  // una cometa que no se cruza por el medio, con sus 90 cm y 60 cm fuera del alcance de la mesa (6 dm).
  for (let d1 = 3; d1 <= 6; d1++) for (let d2 = 3; d2 <= 6; d2++) {
    const d = m.dibujo(Object.assign({}, co, { d1, d2 })).datos;
    assert.equal(d.cruce, d1 / 2); assert.deepEqual(d.contorno, [[0, 0], [d2 / 2, d1 / 2], [0, d1], [-d2 / 2, d1 / 2]]);
    assert.ok(d.medidas.every(x => /^d[₁₂] = /.test(x.rotulo)));
  }
  const pr = def.ideas.find(i => i.id === 'trapecios-y-trapezoides').predice;
  assert.match(plano(pr.pregunta), /Ninguna cruza por el medio de la otra/);
  assert.ok(pr.opciones.some(o => /no es un rombo/.test(plano(o.texto))));
});
