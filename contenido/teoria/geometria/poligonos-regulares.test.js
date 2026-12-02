// Pruebas propias de «Polígonos regulares» (geometria.poligonos-regulares), etapa 11 del plan de calidad (1 dic 2026):
// las cinco ideas contra su propuesta (docs/etapa11/propuesta-geometria.md). El validador con calidad 2 simulada; las
// misiones (sin cumplir al abrir, una sola salida en su grilla); las lecturas del juego medidas con coordenadas; todas
// las figuras caben, sin violeta ni verde; las respuestas de «Ahora tú» y «Así se resuelve» rehechas leyendo el texto
// (polígonos armados con coordenadas, búsqueda por bisección y cruces de rectas, sin las fórmulas de la unidad), con una
// sola correcta; las cuentas escritas; los ejemplos de nivel 3 con una sola alternativa que vale y la letra repartida;
// nada de senos ni cosenos; las lecciones de la etapa 10 (ecuaciones juntas, miles, cuentas fuera de la prosa).
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../../../nucleo/kit/kit.js');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./poligonos-regulares.js');

const PO = Kit.piezas['geo-objeto'] || require('../../../nucleo/kit/piezas/geo-objeto.js');
const SEMILLAS = 400;
const plano = x => Teoria.plano(x);
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const casi = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const num = s => { const m = /\d+(?:[   ]\d{3})*(?:,\d+)?/.exec(String(s)); return m ? +m[0].replace(/[   ]/g, '').replace(',', '.') : NaN; };
// Valor de un texto de opción: «≈ 6,18 cm», «4√3 cm», «√3/2», «12 lados», «72°».
function valor(t) {
  t = sinDuros(plano(t)).replace(/≈/g, '').trim();
  let m;
  if ((m = /^(\d+(?:,\d+)?)?√(\d+)\/(\d+)/.exec(t))) return (m[1] ? num(m[1]) : 1) * Math.sqrt(+m[2]) / +m[3];
  if ((m = /^(\d+(?: \d{3})*(?:,\d+)?)?√(\d+)/.exec(t))) return (m[1] ? num(m[1]) : 1) * Math.sqrt(+m[2]);
  return num(t);
}
const idea = id => def.ideas.find(i => i.id === id);
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const ang = (V, P, Q) => { const u = [P[0] - V[0], P[1] - V[1]], w = [Q[0] - V[0], Q[1] - V[1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)))) * 180 / Math.PI; };
const biseccion = (g, lo, hi) => { let a = lo, b = hi, ga = g(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2, gm = g(m); if ((gm > 0) === (ga > 0)) { a = m; ga = gm; } else b = m; } return (a + b) / 2; };
const C = require('../../../catalogo/cursos/geometria.json');
const TEMAS = Object.fromEntries(C.unidades.map(u => [u.id, u.temas]));

// ---- Geometría propia de la prueba (no usa la unidad) ----
// Polígono regular de n lados inscrito en la circunferencia de radio R, con un vértice en (R, 0), girando con números
// complejos (cada vértice es el anterior multiplicado por el giro de una vuelta entre n).
function poli(n, R) {
  const c = Math.cos(2 * Math.PI / n), s = Math.sin(2 * Math.PI / n), V = [[R, 0]];
  for (let k = 1; k < n; k++) { const [x, y] = V[k - 1]; V.push([x * c - y * s, x * s + y * c]); }
  return V;
}
const ladoP = (n, R) => { const V = poli(n, R); return dist(V[0], V[1]); };
const apoP = (n, R) => { const V = poli(n, R); return dist([0, 0], [(V[0][0] + V[1][0]) / 2, (V[0][1] + V[1][1]) / 2]); };
// Polígono de lado ℓ: el radio se busca por bisección.
const radioDeLado = (n, l) => biseccion(R => ladoP(n, R) - l, 1e-6, 1e4);
const areaP = V => Math.abs(V.reduce((s, p, k) => { const q = V[(k + 1) % V.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const cruce = (A, B, C2, D) => { const den = (A[0] - B[0]) * (C2[1] - D[1]) - (A[1] - B[1]) * (C2[0] - D[0]), t = ((A[0] - C2[0]) * (C2[1] - D[1]) - (A[1] - C2[1]) * (C2[0] - D[0])) / den; return [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]; };
const N = { triángulo: 3, cuadrado: 4, pentágono: 5, hexágono: 6, heptágono: 7, octógono: 8, eneágono: 9, decágono: 10, dodecágono: 12 };
const nDe = t => { const m = /(triángulo|cuadrado|pentágono|hexágono|heptágono|octógono|eneágono|decágono|dodecágono)|polígono (?:regular )?de (\d+) lados/.exec(t); return m ? (m[1] ? N[m[1]] : +m[2]) : NaN; };

// Lo que pide «Ahora tú» o «Así se resuelve», rehecho desde el texto.
function rehacer(t) {
  t = sinDuros(t);
  const q = (t.match(/¿[^?]*\?/g) || []).pop() || '';
  let m;
  // Idea 1: ángulos medidos en el polígono armado.
  if ((m = /ángulo central de un polígono regular de (\d+) lados/.exec(t))) { const V = poli(+m[1], 1); return ang([0, 0], V[0], V[1]); }
  if ((m = /ángulo interior de un polígono regular mide (\d+(?:,\d+)?)°/.exec(t))) { const a = num(m[1]); for (let n = 3; n < 400; n++) { const V = poli(n, 1); if (casi(ang(V[1], V[0], V[2]), a, 1e-6)) return n; } }
  if ((m = /polígono regular de (\d+) lados, de centro O, ¿cuánto mide el ángulo que forman, en un vértice, un radio y un lado/.exec(t))) { const V = poli(+m[1], 1); return ang(V[0], [0, 0], V[1]); }
  if ((m = /ángulo interior de un polígono regular de (\d+) lados/.exec(t))) { const V = poli(+m[1], 1); return ang(V[1], V[0], V[2]); }
  if ((m = /el ángulo entre un radio y un lado, en un vértice, mide (\d+(?:,\d+)?)°/.exec(t))) { const b = num(m[1]); for (let n = 3; n < 400; n++) { const V = poli(n, 1); if (casi(ang(V[0], [0, 0], V[1]), b, 1e-6)) return n; } }
  if ((m = /polígono regular de (\d+) lados, de centro O, los vértices \w y \w están separados por (\d+) lados/.exec(t))) { const V = poli(+m[1], 1); const r = ang([0, 0], V[0], V[+m[2]]); return +m[2] * 2 > +m[1] ? 360 - r : r; }
  if ((m = /tuviera (\d+) lados? más, su ángulo central mediría (\d+)° menos/.exec(t))) { const k = +m[1], d = +m[2]; for (let n = 3; n < 400; n++) if (casi(ang([0, 0], ...poli(n, 1).slice(0, 2)) - ang([0, 0], ...poli(n + k, 1).slice(0, 2)), d, 1e-6)) return n; }
  // Idea 2: la cuerda de largo ℓ a distancia a del centro, con coordenadas.
  const n2 = nDe(t);
  if ((m = /radio (\d+) cm y lado de (\d+(?:,\d+)?) cm/.exec(t))) {
    const R = +m[1], l = num(m[2]), a = biseccion(y => Math.hypot(l / 2, y) - R, 0, R);
    if (/apotema/.test(q)) return a;
    if (/área/.test(q)) { const ar = Math.round(a * 100) / 100; return n2 * areaP([[0, 0], [-l / 2, -ar], [l / 2, -ar]]); }
  }
  if ((m = /lado de (\d+(?:,\d+)?) cm y apotema de (\d+(?:,\d+)?) cm/.exec(t))) {
    const l = num(m[1]), a = num(m[2]);
    if (/radio/.test(q)) return dist([0, 0], [l / 2, a]);
    if (/área/.test(q)) return n2 * areaP([[0, 0], [-l / 2, -a], [l / 2, -a]]);
  }
  if ((m = /tiene radio (\d+) cm y apotema de (\d+(?:,\d+)?) cm\. ¿Cuánto mide su lado/.exec(t))) { const R = +m[1], a = num(m[2]); return 2 * biseccion(x => Math.hypot(x, a) - R, 0, R); }
  // Idea 3: el polígono inscrito, con coordenadas.
  if ((m = /(triángulo|cuadrado|hexágono)[^.]*inscrito en una circunferencia de (\d+) cm de radio\. ¿Cuánto mide su (lado|apotema)/.exec(t))) { const n = N[m[1]], R = +m[2]; return m[3] === 'lado' ? ladoP(n, R) : apoP(n, R); }
  if ((m = /(triángulo|cuadrado|hexágono)[^.]*inscrit[oa][^.]*tiene lado (\d*(?:,\d+)?√?\d*) cm\. ¿Cuánto mide (el radio|su apotema)/.exec(t))) { const n = N[m[1]], R = radioDeLado(n, valor(m[2])); return /radio/.test(m[3]) ? R : apoP(n, R); }
  if ((m = /se inscriben un (triángulo|cuadrado|hexágono)[^.]* de lado (\d*(?:,\d+)?√?\d*) cm y un (triángulo|cuadrado|hexágono)/.exec(t))) { const R = radioDeLado(N[m[1]], valor(m[2])); return ladoP(N[m[3]], R); }
  // Idea 4.
  if ((m = /(cuadrado|hexágono)[^.]* inscrito en una circunferencia de (\d+) cm de radio\. ¿Cuánto mide el lado del (octógono|dodecágono)/.exec(t))) return ladoP(N[m[3]], +m[2]);
  if ((m = /triángulo equilátero está inscrito en una circunferencia de (\d+) cm de radio\. Con la regla de 2n lados/.exec(t))) return ladoP(6, +m[1]);
  if ((m = /inscrito en una circunferencia de (\d+) cm de radio tiene apotema de (\d+(?:,\d+)?) cm\. ¿Cuánto mide el lado del/.exec(t))) {
    const R = +m[1], a = num(m[2]), x = biseccion(z => Math.hypot(z, a) - R, 0, R); return dist([x, a], [0, R]);
  }
  if ((m = /(triángulo|cuadrado|hexágono)[^.]* inscrito en una circunferencia de (\d+) cm de radio\. ¿Cuánto hay del punto medio/.exec(t))) return +m[2] - apoP(N[m[1]], +m[2]);
  if ((m = /dodecágono regular está inscrito en una circunferencia de (\d+) cm de radio\. ¿Cuál es su perímetro/.exec(t))) return 12 * ladoP(12, +m[1]);
  // Idea 5: el corte por bisección; el pentágono armado con su lado.
  if ((m = /segmento AB de (\d+) cm se parte en sección áurea/.exec(t))) { const L = +m[1], x = biseccion(z => L / z - z / (L - z), L / 2, L - 1e-9); return /menor/.test(q) ? L - x : x; }
  if ((m = /pentágono regular tiene lado (\d+) cm\. ¿Cuánto mide una de sus diagonales/.exec(t))) { const V = poli(5, radioDeLado(5, +m[1])); return dist(V[0], V[2]); }
  if ((m = /La diagonal de un pentágono regular mide (\d+) cm/.exec(t))) { const R = biseccion(r => { const V = poli(5, r); return dist(V[0], V[2]) - +m[1]; }, 1e-6, 1e4); return ladoP(5, R); }
  if ((m = /decágono regular está inscrito en una circunferencia de (\d+) cm de radio\. ¿Cuánto mide su lado/.exec(t))) return ladoP(10, +m[1]);
  if ((m = /decágono regular inscrito tiene lado (\d+) cm\. ¿Cuánto mide el radio/.exec(t))) return radioDeLado(10, +m[1]);
  if ((m = /pentágono regular ABCDE de lado (\d+) cm, las diagonales AC y BE se cortan en P/.exec(t))) { const [A, B, C2, , E] = poli(5, radioDeLado(5, +m[1])), P = cruce(A, C2, B, E); return dist(A, P); }
  return NaN;
}
const tolera = (v, x) => Math.abs(v - x) <= Math.max(0.006, 0.003 * Math.abs(x));

test('pasa el validador con calidad 2 simulada (200 semillas); 15 ejemplos por idea, 5 por nivel', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: TEMAS[def.unidad], semillas: 200 });
  assert.deepEqual(p, []);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
  }
});

test('nivel 3: una sola alternativa vale la respuesta, y la letra correcta se reparte (ninguna pasa del 40 %, ninguna falta)', () => {
  const letras = [];
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.alternativas)) {
    const r = sinDuros(plano(e.respuesta));
    const k = e.alternativas.map((a, j) => (r.includes(sinDuros(a).replace(/^≈ /, '')) ? j : -1)).filter(j => j >= 0);
    const exacta = k.filter(j => { const a = sinDuros(e.alternativas[j]).replace(/^≈ /, ''); return !e.alternativas.some((b, h) => h !== j && sinDuros(b).replace(/^≈ /, '').length > a.length && r.includes(sinDuros(b).replace(/^≈ /, ''))); });
    assert.equal(exacta.length, 1, `${i.id} «${e.titulo}»: ${exacta.length} alternativas calzan con «${r}»`);
    letras.push('ABCDE'[exacta[0]]);
  }
  assert.ok(letras.length >= 20);
  for (const L of 'ABCDE') { const n = letras.filter(x => x === L).length; assert.ok(n > 0 && n / letras.length <= 0.4, `${L}: ${n} de ${letras.length}`); }
});

const grilla = (j, pred = () => true) => { const out = []; const rec = (k, v) => { if (k === j.controles.length) { if (pred(v)) out.push(v); return; } const c = j.controles[k]; if (c.opciones) { for (const o of c.opciones) rec(k + 1, Object.assign({}, v, { [c.id]: o.valor })); return; } for (let x = c.min; x <= c.max + 1e-9; x += c.paso) rec(k + 1, Object.assign({}, v, { [c.id]: +x.toFixed(4) })); }; rec(0, {}); return out; };

test('las misiones: sin cumplir al abrir; en su grilla se cumplen solo donde dice la propuesta', () => {
  for (const i of def.ideas) assert.ok(!i.juega.mision.logrado(Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio]))), `${i.id}: cumplida al abrir`);
  const sale = id => grilla(idea(id).juega, v => idea(id).juega.mision.logrado(v));
  assert.deepEqual(sale('central-y-apotema').map(v => v.n), [8]);
  assert.deepEqual(sale('apotema-y-area').map(v => v.n), [4]);
  assert.deepEqual(sale('inscritos-notables').map(v => v.n), [6]);
  assert.deepEqual(sale('dos-n-lados').map(v => v.g), [30]);
  assert.deepEqual(sale('seccion-aurea').map(v => v.x), [62]);
});

test('las lecturas del juego dicen una relación verdadera en toda la grilla (medida con coordenadas)', () => {
  const L = (id, v) => sinDuros(plano(idea(id).juega.lectura(v)));
  for (const v of grilla(idea('central-y-apotema').juega)) { const t = L('central-y-apotema', v), V = poli(v.n, 1); assert.ok(tolera(num(/[=≈] (\d+(?:,\d+)?)°:/.exec(t)[1]), ang([0, 0], V[0], V[1])), t); }
  for (const v of grilla(idea('apotema-y-area').juega)) {
    const t = L('apotema-y-area', v), ns = (t.match(/\d+(?:,\d+)?/g) || []).map(num);
    assert.ok(tolera(ns[0], apoP(v.n, 5)), t); assert.ok(tolera(ns[2], ladoP(v.n, 5) / 2), t);
    assert.ok(Math.abs(ns[3] ** 2 + ns[4] ** 2 - 25) < 0.1, `${t}: la suma de cuadrados no es 25`);
  }
  for (const v of grilla(idea('inscritos-notables').juega)) { const t = L('inscritos-notables', v), l = ladoP(v.n, 30); assert.ok(tolera(num(t.slice(t.indexOf('ℓ'))), l), t); if (v.n !== 6) assert.ok(tolera(num(t.split(':')[1]), l / 30), t); }
  for (const v of grilla(idea('dos-n-lados').juega)) {
    const t = L('dos-n-lados', v), [a, b, s] = (t.match(/\d+(?:,\d+)?/g) || []).map(num), A = [0, 12], B = [12 * Math.sin(Math.PI / 3), 12 * Math.cos(Math.PI / 3)], P = [12 * Math.sin(v.g * Math.PI / 180), 12 * Math.cos(v.g * Math.PI / 180)];
    assert.ok(tolera(a, dist(A, P)) && tolera(b, dist(P, B)) && s > 12, t); assert.ok(casi(dist(A, B), 12, 1e-9));
  }
  for (const v of grilla(idea('seccion-aurea').juega)) { const t = L('seccion-aurea', v), ns = (t.match(/\d+(?:,\d+)?/g) || []).map(num); assert.ok(tolera(ns[2], 100 / v.x) && tolera(ns[5], v.x / (100 - v.x)), t); }
});

// Lo que se sale del lienzo (el svg no recorta: kit.css le deja overflow visible). Mira cada trazo, círculo, polígono,
// texto y ruta absoluta del dibujo contra su viewBox, con 2 de holgura (lector en frío, 2 dic: el decágono de cerca
// tapaba el título de la tarjeta en Mira y en «En el mundo»).
function fueraDelLienzo(svg) {
  const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg), W = +vb[1], H = +vb[2], h = 2, mal = [];
  const ve = (x, y, que) => { if (x < -h || x > W + h || y < -h || y > H + h) mal.push(`${que} (${x.toFixed(1)}, ${y.toFixed(1)})`); };
  const at = (tag, k) => { const m = new RegExp(`\\s${k}="(-?[\\d.]+)"`).exec(tag); return m ? +m[1] : null; };
  for (const t of svg.match(/<line [^>]*>/g) || []) { ve(at(t, 'x1'), at(t, 'y1'), 'línea'); ve(at(t, 'x2'), at(t, 'y2'), 'línea'); }
  for (const t of svg.match(/<circle [^>]*>/g) || []) { const x = at(t, 'cx'), y = at(t, 'cy'), r = at(t, 'r') || 0; ve(x - r, y - r, 'círculo'); ve(x + r, y + r, 'círculo'); }
  for (const t of svg.match(/<polygon [^>]*>/g) || []) { const p = (/points="([^"]*)"/.exec(t) || [])[1] || ''; const v = p.trim().split(/[\s,]+/).map(Number); for (let k = 0; k + 1 < v.length; k += 2) ve(v[k], v[k + 1], 'polígono'); }
  for (const t of svg.match(/<path [^>]*>/g) || []) { const d = (/\sd="([^"]*)"/.exec(t) || [])[1] || ''; if (/[a-z]/.test(d.replace(/e-?\d/g, ''))) continue; if (/A/.test(d)) continue; const v = (d.match(/-?[\d.]+/g) || []).map(Number); for (let k = 0; k + 1 < v.length; k += 2) ve(v[k], v[k + 1], 'ruta'); }
  return mal;
}

test('todas las figuras caben y sus rótulos no se pisan; sin violeta ni verde; sin NaN', () => {
  const figs = [];
  const toma = (f, donde, est) => { if (f && f.datos && f.datos.objeto) figs.push([f.datos, donde, f.estado]); else if (f && f.objeto) figs.push([f, donde, est]); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => toma(t.dibujo, `${i.id} lee ${k}`));
    for (const v of grilla(i.juega)) toma(i.juega.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`);
    toma(i.predice.dibujo, `${i.id} predice`); toma(i.predice.revelar, `${i.id} revelar`);
    i.mira.pasos.forEach((p, k) => figs.push([i.mira.datos, `${i.id} mira ${k}`, p.estado]));
    toma(i.regla.dibujo, `${i.id} regla`); toma(i.mundo.figura, `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => toma(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 15; s++) { toma(i.resuelve.generar(s).dibujo, `${i.id} resuelve ${s}`); toma(i.ahoraTu.generar(s).dibujo, `${i.id} ahora ${s}`); }
  }
  for (const m of def.laboratorio) for (const v of grilla(m)) toma(m.dibujo(v), `lab ${m.id} ${JSON.stringify(v)}`);
  assert.ok(figs.length > 300);
  const mal = [];
  for (const [F, donde, estado] of figs) {
    if (!PO.escenaCabe(F, estado && estado.corte !== undefined ? estado.corte : Infinity)) mal.push(`${donde}: un rótulo no cabe o pisa algo`);
    if (/"color":"(f|d|c-f|c-d)"/.test(JSON.stringify(F))) mal.push(`${donde}: violeta o verde en la figura`);
    const svg = PO.dibujar(F, estado || {});
    if (/NaN|undefined|Infinity/.test(svg)) mal.push(`${donde}: NaN en el dibujo`);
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
    assert.equal(new Set(a.opciones.map(o => plano(o.texto))).size, a.opciones.length, `${i.id} ${s}: opciones repetidas`);
    if (/ABCD es un polígono regular/.test(t)) { assert.match(plano(c.texto), /^No/); continue; }
    const x = rehacer(t), vc = valor(c.texto);
    assert.ok(Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
    assert.ok(tolera(vc, x), `${i.id} ${s}: «${t}» da ${x}, la correcta dice ${plano(c.texto)}`);
    for (const o of a.opciones) if (o !== c) {
      const v = valor(o.texto);
      assert.ok(!tolera(v, x), `${i.id} ${s}: «${plano(o.texto)}» también vale`);
      assert.ok(Math.abs(v - vc) >= 0.019 * vc, `${i.id} ${s}: ${plano(c.texto)} y ${plano(o.texto)} a menos del 2 %`);
      assert.ok(o.error && o.siFuera, `${i.id} ${s}: opción sin código o sin explicación`);
    }
  }
});

test('«Así se resuelve»: la respuesta rehecha desde el enunciado (400 semillas por idea); no repite «Ahora tú»', () => {
  for (const i of def.ideas) {
    for (let s = 0; s < SEMILLAS; s++) {
      const r = i.resuelve.generar(s), t = plano(r.enunciado), x = rehacer(t), resp = sinDuros(plano(r.respuesta));
      assert.ok(Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
      const v = valor(resp.split(/[=≈]/).pop());
      assert.ok(tolera(v, x), `${i.id} ${s}: «${t}» da ${x}, la respuesta dice ${resp}`);
      assert.equal(r.pasos[0].tipo, 'pide');
    }
    const ahora = new Set(Array.from({ length: 12 }, (_, s) => plano(i.ahoraTu.generar(s).pregunta)));
    for (let s = 0; s < 4; s++) assert.ok(!ahora.has(plano(i.resuelve.generar(s).enunciado)), `${i.id} resuelve ${s} repite «Ahora tú»`);
  }
});

test('toda cuenta escrita «a op b = c» de soluciones, pasos, ejemplos, Mira y En el mundo es cierta (400 semillas)', () => {
  const re = /(\d+(?: \d{3})*(?:,\d+)?)\s*([+−·÷])\s*(\d+(?: \d{3})*(?:,\d+)?)\s*=\s*(\d+(?: \d{3})*(?:,\d+)?)/g;
  const revisa = (t, donde) => {
    t = sinDuros(t).replace(/°/g, '').replace(/ (cm²|cm|m²|m|dm|mm)\b/g, '');
    for (const m of t.matchAll(re)) {
      const antes = t.slice(Math.max(0, m.index - 3), m.index), despues = t.slice(m.index + m[0].length, m.index + m[0].length + 2);
      if (/[a-zA-Zℓ(+−÷·²√)]\s*$/.test(antes) || /^\s*[²(·a-zA-Z+−÷√]/.test(despues) || /√\s*$/.test(t.slice(0, m.index + m[1].length + m[2].length + m[3].length + 2))) continue;
      if (/[·÷]/.test(m[2]) && /[+−]\s*$/.test(antes)) continue;
      const a = num(m[1]), b = num(m[3]), c = num(m[4]), r = { '+': a + b, '−': a - b, '·': a * b, '÷': a / b }[m[2]];
      assert.ok(Math.abs(r - c) < 0.006 * Math.max(1, c / 100), `${donde}: «${m[0]}» es falsa`);
    }
  };
  for (const i of def.ideas) {
    for (let s = 0; s < SEMILLAS; s++) {
      const c = i.ahoraTu.generar(s); revisa(plano(c.solucion.texto) + ' ' + plano(c.solucion.ecuacion || ''), `${i.id} ahora ${s}`);
      for (const p of i.resuelve.generar(s).pasos) revisa(plano(p.texto) + ' ' + plano(p.ecuacion || ''), `${i.id} resuelve ${s}`);
    }
    i.ejemplos.forEach((e, k) => e.solucion.forEach(p => revisa(plano(p.texto) + ' ' + plano(p.ecuacion || ''), `${i.id} ejemplo ${k + 1}`)));
    i.mira.pasos.forEach((p, k) => revisa(plano(p.texto) + ' ' + plano(p.ecuacion || ''), `${i.id} mira ${k + 1}`));
    revisa(plano(i.mundo.pregunta.porque) + ' ' + i.mundo.parrafos.flat().map(x => plano(x.linea || x)).join(' '), `${i.id} mundo`);
  }
});

test('las respuestas de los ejemplos, rehechas con coordenadas', () => {
  const r = (id, k) => { const e = idea(id).ejemplos[k - 1]; return valor(sinDuros(plano(e.respuesta)).replace(/^[^=≈]*[=≈]\s*/, '').replace(/^Unos /, '')); };
  const V = (n, R) => poli(n, R);
  // Idea 1.
  assert.ok(tolera(r('central-y-apotema', 1), ang([0, 0], ...V(12, 1).slice(0, 2))));
  assert.ok(tolera(r('central-y-apotema', 6), ang(V(12, 1)[0], [0, 0], V(12, 1)[1])));
  assert.ok(tolera(r('central-y-apotema', 8), ang([0, 0], V(10, 1)[0], V(10, 1)[3])));
  const P5 = V(5, 1); assert.ok(tolera(r('central-y-apotema', 13), ang(P5[0], P5[2], P5[3])));
  // Idea 2.
  assert.ok(tolera(r('apotema-y-area', 3), biseccion(y => Math.hypot(3.09, y) - 10, 0, 10)));
  assert.ok(tolera(r('apotema-y-area', 11), areaP(V(12, 20))));
  assert.ok(tolera(r('apotema-y-area', 12), areaP(V(4, 6 * Math.SQRT2))));
  // Idea 3.
  assert.ok(tolera(r('inscritos-notables', 3), ladoP(3, 10)));
  assert.ok(tolera(r('inscritos-notables', 6), radioDeLado(3, 12)));
  assert.ok(tolera(r('inscritos-notables', 15), areaP(V(3, 6))));
  const H = V(6, 1); assert.ok(tolera(valor('6√3'), dist(H[0], H[2]) * radioDeLado(6, 6)));
  // Idea 4.
  assert.ok(tolera(r('dos-n-lados', 1), ladoP(8, 6)));
  assert.ok(tolera(r('dos-n-lados', 3), ladoP(12, 8)));
  assert.ok(tolera(r('dos-n-lados', 11), 12 * ladoP(12, 6)));
  assert.ok(tolera(r('dos-n-lados', 12), ladoP(16, 10)));
  assert.ok(tolera(r('dos-n-lados', 13), 12 * ladoP(12, 4) - 24));
  // Idea 5.
  assert.ok(tolera(r('seccion-aurea', 2), dist(...[0, 2].map(k => V(5, radioDeLado(5, 6))[k]))));
  assert.ok(tolera(r('seccion-aurea', 3), ladoP(10, 12)));
  assert.ok(tolera(r('seccion-aurea', 13), ladoP(5, 10)));
  assert.ok(tolera(r('seccion-aurea', 14), dist(...[0, 2].map(k => V(5, radioDeLado(5, 10))[k]))));
});

test('Predice: la correcta rehecha aparte; sus Datos no traen la fórmula ni la respuesta', () => {
  const c = id => valor(idea(id).predice.opciones.find(o => o.correcta).texto.replace(/^Unos /, ''));
  const S = V => { const s = V; return s; };
  const P10 = poli(10, 1);
  assert.ok(tolera(c('central-y-apotema'), ang(P10[0], [0, 0], P10[1])));
  assert.ok(Math.abs(c('apotema-y-area') - areaP(poli(8, radioDeLado(8, 4)))) < 0.6);
  assert.ok(tolera(c('inscritos-notables'), apoP(3, 6)));
  assert.ok(tolera(c('dos-n-lados'), ladoP(8, 10)));
  const P = S(poli(5, radioDeLado(5, 4.5))); assert.ok(tolera(c('seccion-aurea'), dist(P[0], P[2])));
  for (const i of def.ideas) for (const d of i.predice.datos) assert.ok(!/=/.test(plano(d)), `${i.id}: fórmula en los Datos de Predice`);
});

test('nada que llegue después ni la rama no da: sin senos, cosenos ni tangentes en lo que ve el alumno', () => {
  const t = JSON.stringify(def.ideas.map(i => [i.lee, i.predice, i.mira.pasos, i.regla, i.mundo, i.ejemplos, Array.from({ length: 30 }, (_, s) => [i.ahoraTu.generar(s), i.resuelve.generar(s)])])) + JSON.stringify(def.glosario);
  assert.ok(!/\b(sen|cos|tan)\s?\d|\b(seno|coseno)\b/.test(t), 'aparece una razón trigonométrica');
});

// Textos que ve el alumno, para las pruebas de estilo.
function textosDelAlumno() {
  const out = [];
  const add = (d, x) => { if (x !== undefined) out.push([d, plano(x)]); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => add(`${i.id} lee ${k}`, t.texto));
    add(`${i.id} consigna`, i.juega.consigna); add(`${i.id} misión`, i.juega.mision.texto);
    add(`${i.id} predice`, i.predice.pregunta); i.predice.opciones.forEach(o => add(`${i.id} predice`, [o.texto, ' ', o.siFuera || '']));
    i.mira.pasos.forEach((p, k) => add(`${i.id} mira ${k}`, [p.texto, ' ', p.ecuacion || '']));
    add(`${i.id} regla`, [i.regla.texto, ' ', i.regla.ecuacion, ' ', i.regla.condicion]);
    add(`${i.id} mundo`, JSON.stringify(i.mundo.parrafos.flat().map(x => plano(x.linea || x))) + plano(i.mundo.pregunta.porque));
    i.ejemplos.forEach((e, k) => add(`${i.id} ejemplo ${k + 1}`, [e.enunciado, ' ', ...(e.datos || []).flatMap(d => [d, ' ']), ...e.solucion.flatMap(s => [s.texto, ' ', s.ecuacion || '', ' ']), e.respuesta]));
    for (let s = 0; s < 40; s++) { const a = i.ahoraTu.generar(s); add(`${i.id} ahora ${s}`, [a.pregunta, ' ', a.solucion.texto, ' ', a.solucion.ecuacion || '', ' ', ...a.opciones.map(o => o.texto + ' ')]); const r = i.resuelve.generar(s); add(`${i.id} resuelve ${s}`, [r.enunciado, ' ', ...r.pasos.flatMap(p => [p.texto, ' ', p.ecuacion || '', ' '])]); }
  }
  return out;
}

test('lecciones de la etapa 10: miles con espacio, sin «_» ni «^» crudos', () => {
  const mal = [];
  for (const [donde, t] of textosDelAlumno()) {
    const s = sinDuros(t);
    for (const m of s.matchAll(/(?<![\d,.\w])\d{4,}(?!\d)/g)) mal.push(`${donde}: ${m[0]}`);
    if (/[_^]/.test(s)) mal.push(`${donde}: «_» o «^»`);
  }
  assert.deepEqual([...new Set(mal)], []);
});

test('lecciones de la etapa 10: ninguna cuenta metida en un párrafo; las relaciones van en su renglón de ecuación', () => {
  const cuenta = /(?:[+−·÷√][^,:;.]*=|=[^,:;.]*[+−·÷√])/;
  const mal = [];
  for (const i of def.ideas) {
    const prosa = [];
    (i.lee.tarjetas || []).forEach((t, k) => prosa.push([`lee ${k}`, t.texto]));
    i.mira.pasos.forEach((p, k) => prosa.push([`mira ${k}`, p.texto]));
    prosa.push(['regla', i.regla.texto]);
    i.mundo.parrafos.flat().forEach((x, k) => typeof x === 'string' && prosa.push([`mundo ${k}`, x]));
    i.ejemplos.forEach((e, k) => (e.solucion || []).forEach((s, j) => prosa.push([`ejemplo ${k + 1}.${j}`, s.texto])));
    for (let s = 0; s < 60; s++) {
      i.resuelve.generar(s).pasos.forEach((p, j) => prosa.push([`resuelve ${s}.${j}`, p.texto]));
      prosa.push([`ahora tú ${s}`, i.ahoraTu.generar(s).solucion.texto]);
    }
    for (const [donde, t] of prosa) if (t && cuenta.test(sinDuros(plano(t)))) mal.push(`${i.id} ${donde}: ${sinDuros(plano(t))}`);
  }
  assert.deepEqual([...new Set(mal)], []);
});

test('la ficha del catálogo lista la práctica nueva y la escena vieja va a «Más mesas del tema»', () => {
  const u = C.unidades.find(x => x.id === def.unidad);
  assert.ok(u.plantillas.includes('geo-poligonos'));
  const pl = require('../../../plantillas/poligonos/plantilla.json');
  assert.ok((pl.rehacer || []).includes(def.unidad));
  const g = require('../../../plantillas/geo-poligonos/generador.js');
  assert.deepEqual(Object.keys(g.TIPOS_POR_IDEA).sort(), def.ideas.map(i => i.id).sort());
});

// ---- Cierre con criterio delegado (2 dic 2026): rutinas/auditoria/geometria.poligonos-regulares.md ----
const ejemplo = (id, k) => idea(id).ejemplos[k - 1];
const textoDe = e => sinDuros([e.enunciado, ...(e.datos || []), ...(e.solucion || []).flatMap(p => [p.texto, p.ecuacion]), e.respuesta].filter(x => x !== undefined).map(x => plano(x)).join(' '));

test('cierre A1: los distractores «doce flechas» y «cuatro lados» de la idea 4 valen lo que dice su explicación', () => {
  for (const [k, R] of [[11, 6], [13, 4]]) {
    const e = ejemplo('dos-n-lados', k), t = textoDe(e), fl = R - apoP(6, R);
    const m = /(\d+(?:,\d+)?) cm suma doce flechas/.exec(t) || /(\d+(?:,\d+)?) cm es ℓ₁₂²/.exec(t);
    assert.ok(m, `ejemplo ${k}: falta la explicación del distractor`);
    const v = num(m[1]), esperado = /flechas/.test(m[0]) ? 12 * fl : ladoP(12, R) ** 2;
    assert.ok(Math.abs(v - esperado) < 0.006, `ejemplo ${k}: ${m[0]} y debería ser ${esperado.toFixed(2)}`);
    assert.ok(e.alternativas.some(a => casi(valor(a), v, 1e-9)), `ejemplo ${k}: la alternativa no coincide con su explicación`);
  }
  const c4 = /(\d+(?:,\d+)?) cm es el perímetro de cuatro lados/.exec(textoDe(ejemplo('dos-n-lados', 11)));
  assert.ok(c4 && Math.abs(num(c4[1]) - 4 * ladoP(12, 6)) < 0.006, 'cuatro lados del dodecágono de radio 6');
});

test('cierre M1: un ejemplo que usa el ángulo interior del pentágono trae en Datos cómo se calcula', () => {
  for (const k of [11, 13]) {
    const e = ejemplo('central-y-apotema', k), d = sinDuros(plano(e.datos));
    assert.match(d, /θ = \(?360°\)? \/ n/, `ejemplo ${k}: falta el ángulo central en Datos`);
    assert.match(sinDuros(plano(e.solucion[0].ecuacion)), /180° − 72° = 108°/, `ejemplo ${k}: el 108° no sale de una cuenta`);
  }
});

test('cierre M2: un área que sale de medidas redondeadas lleva «≈» (ejemplos, «Así se resuelve» y «Ahora tú»)', () => {
  const real = (n, l) => n * l * l / (4 * Math.tan(Math.PI / n));
  for (const e of idea('apotema-y-area').ejemplos) {
    const t = sinDuros(plano(e.enunciado)), r = sinDuros(plano(e.respuesta));
    if (!/^S = /.test(r) || !/\d,\d/.test(t)) continue;
    const n = nDe(t), l = num(/lado (?:de )?(\d+(?:,\d+)?)/.exec(t)[1]);
    if (Math.abs(real(n, l) - valor(r.slice(4))) > 0.005) assert.fail(`«${t}»: «${r}» se lee exacto y el polígono tiene ${real(n, l).toFixed(2)}`);
  }
  const i = idea('apotema-y-area');
  for (let s = 0; s < 200; s++) {
    const c = i.resuelve.generar(s), t = sinDuros(plano(c.enunciado)), r = sinDuros(plano(c.respuesta));
    if (/área/.test(t) && /^S = /.test(r)) { const n = nDe(t), R = num(/radio (\d+)/.exec(t)?.[1]); if (R) assert.ok(Math.abs(n * R * R * Math.sin(2 * Math.PI / n) / 2 - valor(r.slice(4))) < 0.005, `resuelve ${s}: ${r}`); }
    const a = i.ahoraTu.generar(s), q = sinDuros(plano(a.pregunta)), ok = sinDuros(plano(a.opciones.find(o => o.correcta).texto));
    if (/área/.test(q)) assert.match(ok, /^≈/, `ahora ${s}: ${ok} sin «≈»`);
  }
});

test('cierre M3: ninguna ecuación divide entre una fracción o un producto sin paréntesis («(1 + √5) ÷ (1 + √5)/2», «3R√3 ÷ 6R»)', () => {
  const mal = [];
  const mira = (eq, donde) => {
    const partes = Array.isArray(eq) ? eq : [eq];
    partes.forEach((p, k) => {
      const t = typeof p === 'string' ? sinDuros(p) : '';
      if (/÷\s*$/.test(t) && partes[k + 1] && typeof partes[k + 1] === 'object' && partes[k + 1].frac) mal.push(`${donde}: «÷» ante una fracción`);
      if (/÷\s*\d+[A-Za-zℓ]/.test(t)) mal.push(`${donde}: «${t}»`);
    });
  };
  const todas = (x, donde) => { if (!x) return; if (Array.isArray(x)) x.forEach(y => todas(y, donde)); else if (x.ecuacion) mira(x.ecuacion, donde); };
  for (const i of def.ideas) {
    i.ejemplos.forEach((e, k) => todas(e.solucion, `${i.id} ejemplo ${k + 1}`));
    todas(i.mira.pasos, `${i.id} mira`);
  }
  assert.deepEqual(mal, []);
});

test('cierre: «En el mundo» con su fuente verificada (Faber-Castell, no Petroski; Liu Hui por áreas; Grünbaum §1.3)', () => {
  assert.match(idea('apotema-y-area').mundo.fuente, /Faber-Castell/);
  const liu = sinDuros(plano(idea('dos-n-lados').mundo.parrafos));
  assert.doesNotMatch(liu, /perímetro entre el diámetro/, 'Liu Hui acotó π con áreas, no con perímetros');
  assert.match(liu, /área/);
  assert.match(idea('central-y-apotema').mundo.fuente, /§1\.3/);
  assert.doesNotMatch(sinDuros(plano(idea('seccion-aurea').mundo.parrafos)), /desde esas dos armó/, 'Ptolomeo usó también otras cuerdas y teoremas');
});

test('cierre, lector en frío: las Predice de las ideas 3 y 5 dan con qué razonar (baricentro; cota del cuadrado y desigualdad triangular)', () => {
  const d3 = sinDuros(plano(idea('inscritos-notables').predice.datos)), d5 = sinDuros(plano(idea('seccion-aurea').predice.datos));
  assert.match(d3, /baricentro/); assert.match(d3, /doble/);
  assert.match(d5, /cuadrado de 4,5 cm de lado mide unos 6,36 cm/); assert.match(d5, /menos que la suma de los otros dos/);
  // Con esas dos cotas, la única opción entre 6,36 y 9 es la correcta.
  const dentro = idea('seccion-aurea').predice.opciones.filter(o => { const v = valor(o.texto); return v > 4.5 * Math.SQRT2 + 0.01 && v < 9; });
  assert.deepEqual(dentro.map(o => !!o.correcta), [true]);
  assert.doesNotMatch(d3 + d5, /=/, 'sin fórmulas en los Datos de Predice');
});

test('cierre, lector en frío: en Mira de la idea 5 el 108° está en B (el texto habla del triángulo ABC)', () => {
  const a = idea('seccion-aurea').mira.datos.figura.angulos.find(x => x.texto === '108°');
  assert.equal(a.en, 'B');
});
