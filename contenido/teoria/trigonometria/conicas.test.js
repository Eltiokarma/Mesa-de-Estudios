// Pruebas propias de «Cónicas» (además del validador común de contenido/teoria/teoria.test.js), etapa 20:
//   - cada tipo de «Ahora tú» y «Así se resuelve» tiene una sola opción correcta, recalculada aparte desde sus datos (_v);
//   - toda cónica generada existe: en la elipse a > c y b es real, en la hipérbola c > a, p no vale 0, y el foco y la
//     directriz quedan a cada lado del vértice (400 semillas);
//   - cada curva dibujada sale de su ecuación (cada punto la cumple) y se dibuja con la misma escala en x y en y;
//   - las mesas del laboratorio (que no se tocan) no dicen la respuesta de ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./conicas.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const TC = require('../../../nucleo/kit/piezas/trig-conica.js');
const idea = id => def.ideas.find(i => i.id === id);
const plano = t => Teoria.plano(t);
const num = t => Number(String(t).replace(/\s/g, '').replace('−', '-').replace(',', '.'));

// Ecuación escrita («(x − 3)² + (y + 2)² = 25», «x²/9 − y²/16 = 1», «12x′² + 2y′² = 9») → F(x, y) = izquierda − derecha.
function ecuacion(t) {
  let s = plano(t).replace(/−/g, '-').replace(/′/g, '').replace(/²/g, '^2').replace(/\s/g, '');
  const [l, r] = s.split('=');
  const js = e => e.replace(/(\d)([xy(])/g, '$1*$2').replace(/([xy)])([xy(])/g, '$1*$2').replace(/([xy)])([xy(])/g, '$1*$2').replace(/\^/g, '**').replace(/-/g, '+-1*');
  return new Function('x', 'y', `return (${js(l)}) - (${js(r)});`);
}
const cero = (F, x, y, tol = 1e-6) => Math.abs(F(x, y)) < tol;

// Recalcula la respuesta de cada tipo desde _v, sin usar el código de la unidad.
const fr = (u, v) => { const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)); const d = g(u, v); return v / d === 1 ? String(u / d) : `${u / d}/${v / d}`; };
function comprobar(v, c) {
  const ok = c.opciones.filter(o => o.correcta); assert.equal(ok.length, 1, 'una sola correcta');
  const bien = plano(ok[0].texto);
  switch (v.tipo) {
    case 'ecuacion': { const F = ecuacion(bien); assert.ok(cero(F, ...v.P) && cero(F, 2 * v.h - v.P[0], 2 * v.k - v.P[1]) && F(v.h, v.k) < 0, bien); break; }
    case 'completar': { const h = -v.D / 2, k = -v.E / 2, r2 = h * h + k * k - v.G; assert.ok(r2 > 0); const m = bien.match(/centro \((−?[\d,]+); (−?[\d,]+)\), radio ([\d,]+)/); assert.ok(m, bien); assert.deepEqual([num(m[1]), num(m[2]), num(m[3]) ** 2], [h, k, r2]); break; }
    case 'mediatriz': { const F = ecuacion(bien), Mm = [(v.M[0] + v.N[0]) / 2, (v.M[1] + v.N[1]) / 2], dx = v.N[0] - v.M[0], dy = v.N[1] - v.M[1]; assert.ok(cero(F, ...Mm) && cero(F, Mm[0] - dy, Mm[1] + dx), bien); break; }
    case 'focoEc': { assert.notEqual(v.p, 0); const F = ecuacion(bien), P = v.eje === 'y' ? [2 * v.p, v.p] : [v.p, 2 * v.p]; assert.ok(cero(F, ...P) && cero(F, 0, 0), bien); break; }
    case 'desdeEc': { assert.notEqual(v.p, 0); const m = bien.match(/foco \((−?\d+); (−?\d+)\), directriz ([xy]) = (−?\d+)/); assert.ok(m, bien);
      const F = v.eje === 'y' ? [0, v.p] : [v.p, 0]; assert.deepEqual([num(m[1]), num(m[2])], F); assert.equal(m[3], v.eje); assert.equal(num(m[4]), -v.p); assert.ok(Math.sign(num(m[4])) !== Math.sign(v.p)); break; }
    case 'distFoco': { assert.equal(v.P[0] ** 2, 4 * v.p * v.P[1]); assert.equal(num(bien), Math.hypot(v.P[0], v.P[1] - v.p)); break; }
    case 'ecElipse': { assert.ok(v.a > v.c && v.b > 0 && v.a * v.a - v.c * v.c === v.b * v.b); const F = ecuacion(bien), f2 = v.vert ? [0, v.a] : [v.a, 0], g2 = v.vert ? [v.b, 0] : [0, v.b]; assert.ok(cero(F, ...f2) && cero(F, ...g2), bien); break; }
    case 'focosElipse': { assert.ok(v.a > v.c && v.b > 0 && v.a * v.a - v.b * v.b === v.c * v.c); assert.equal(bien, v.vert ? `(0; ${v.c}) y (0; −${v.c})` : `(${v.c}; 0) y (−${v.c}; 0)`); break; }
    case 'extremos': { const a = (v.m + v.M) / 2, c = (v.M - v.m) / 2; assert.ok(a > c && c > 0); assert.equal(num(bien.replace(' millones de km', '')), Math.sqrt(a * a - c * c)); break; }
    case 'ecHip': { assert.ok(v.c > v.a && v.a * v.a + v.b * v.b === v.c * v.c); const F = ecuacion(bien), V = v.vert ? [0, v.a] : [v.a, 0]; assert.ok(cero(F, ...V), bien);
      const lejos = 1e3, P = v.vert ? [lejos, (v.a / v.b) * Math.sqrt(lejos * lejos + v.b * v.b)] : [Math.sqrt(1 + (lejos / v.b) ** 2) * v.a, lejos]; assert.ok(Math.abs(F(...P)) < 1e-6, bien); break; }
    case 'asintotas': { const m = v.vert ? fr(v.a, v.b) : fr(v.b, v.a), q = m.includes('/') ? `(${m})` : m; assert.equal(bien, `y = ${q}x e y = −${q}x`); break; }
    case 'otroFoco': { assert.ok(v.c > v.a && v.d1 >= v.c - v.a); assert.equal(num(bien), v.d1 + 2 * v.a); break; }
    case 'tangCirc': { const q = 1 + v.m * v.m, D = 4 * v.m * v.m * v.n * v.n - 4 * q * (v.n * v.n - v.r2); assert.equal(D, 0); assert.equal(bien, `n = ${v.n} o n = −${v.n}`); break; }
    case 'tangParab': { const p = v.p, D = (2 * v.m * v.n - 4 * p) ** 2 - 4 * v.m * v.m * v.n * v.n; assert.notEqual(p, 0); assert.equal(D, 0); assert.equal(num(bien), v.n); break; }
    case 'cuantos': { const A = 1 + v.m * v.m, D = 4 * v.m * v.m * v.n * v.n - 4 * A * (v.n * v.n - v.r * v.r); assert.equal(bien, ['ninguno', 'uno', 'dos'][D === 0 ? 1 : D > 0 ? 2 : 0]); break; }
    case 'clase': { const I = v.B * v.B - 4 * v.A * v.C; assert.notEqual(v.B, 0); assert.equal(bien, I < 0 ? 'elipse' : I === 0 ? 'parábola' : 'hipérbola');
      // No degenerada: la elipse es real (A > 0 y −G > 0), la hipérbola no pasa por el centro (G ≠ 0), la parábola tiene término lineal.
      if (I < 0) assert.ok(v.A > 0 && v.G < 0); if (I > 0) assert.notEqual(v.G, 0); if (I === 0) assert.ok(v.D || v.E); break; }
    case 'angulo': { const t2 = v.A === v.C ? 90 : (Math.atan2(v.B, v.A - v.C) * 180) / Math.PI; assert.equal(num(bien.replace('°', '')), (t2 < 0 ? t2 + 180 : t2) / 2); break; }
    case 'giro45': { const F = ecuacion(bien), G = (x, y) => v.A * x * x + v.B * x * y + v.A * y * y - v.K, s = Math.SQRT1_2;
      for (const [u, w] of [[1, 0.3], [0.2, -0.7], [-1.1, 0.5]]) assert.ok(Math.abs(F(u, w) - G(s * (u - w), s * (u + w))) < 1e-9, bien); break; }
    default: assert.fail(`tipo sin comprobar: ${v.tipo}`);
  }
}

test('«Ahora tú» y «Así se resuelve»: una sola correcta, recalculada aparte, en 300 semillas', () => {
  for (const i of def.ideas) for (let s = 0; s < 300; s++) {
    const a = i.ahoraTu.generar(s); comprobar(a._v, a);
    const r = i.resuelve.generar(s); assert.ok(r.respuesta && r.respuesta.length, `${i.id} resuelve ${s}`);
    const t = JSON.stringify([a.pregunta, a.opciones, a.solucion, r.enunciado, r.pasos]);
    assert.ok(!/NaN|undefined|\[object Object\]|Infinity/.test(t), `${i.id} ${s}`);
  }
});

test('toda cónica generada existe (400 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) for (const c of [i.ahoraTu.generar(s), i.resuelve.generar(s)]) {
    const v = c._v;
    if (/Elipse|^extremos$/.test(v.tipo)) { if (v.a !== undefined) assert.ok(v.a > v.c && v.b > 0, JSON.stringify(v)); else assert.ok(v.M > v.m && v.m > 0); }
    if (/Hip|otroFoco/.test(v.tipo)) assert.ok(v.c > v.a && v.a > 0, JSON.stringify(v));
    if (/focoEc|desdeEc|distFoco|tangParab/.test(v.tipo)) assert.ok(v.p !== 0);
    if (v.tipo === 'tangCirc') assert.ok(v.r2 > 0);
    if (v.tipo === 'completar') assert.ok(v.D * v.D / 4 + v.E * v.E / 4 - v.G > 0);
  }
});

// Todas las figuras de la unidad: lee, juega (en una rejilla de controles), predice, mira, regla y las soluciones.
function figuras() {
  const out = [];
  const add = (q, d) => { if (d && d.ventana) out.push([q, d]); };
  for (const i of def.ideas) {
    const j = i.juega, vals = j.controles.map(c => { const l = []; for (let x = c.min; x <= c.max + 1e-9; x += c.paso) l.push(Math.round(x * 1e6) / 1e6); return l; });
    const prod = vals.reduce((acc, l, k) => acc.flatMap(o => l.map(x => ({ ...o, [j.controles[k].id]: x }))), [{}]);
    for (const v of prod) add(`${i.id} juega ${JSON.stringify(v)}`, j.dibujo(v).datos);
    add(`${i.id} predice`, i.predice.dibujo.datos); add(`${i.id} revelar`, i.predice.revelar.datos);
    add(`${i.id} mira`, i.mira.datos); add(`${i.id} regla`, i.regla.dibujo.datos);
  }
  return out;
}
function cumple(ec, x, y) {
  switch (ec.tipo) {
    case 'circ': return (x - ec.h) ** 2 + (y - ec.k) ** 2 - ec.r ** 2;
    case 'elip': return ec.vertical ? ((x - ec.h) / ec.b) ** 2 + ((y - ec.k) / ec.a) ** 2 - 1 : ((x - ec.h) / ec.a) ** 2 + ((y - ec.k) / ec.b) ** 2 - 1;
    case 'parab': return ec.eje === 'y' ? x * x - 4 * ec.p * y : y * y - 4 * ec.p * x;
    case 'hip': return ec.vertical ? (y / ec.a) ** 2 - (x / ec.b) ** 2 - 1 : (x / ec.a) ** 2 - (y / ec.b) ** 2 - 1;
    case 'gen': return ec.A * x * x + ec.B * x * y + ec.C * y * y + ec.D * x + ec.E * y + ec.G;
    default: throw new Error(ec.tipo);
  }
}

test('cada curva dibujada cumple su ecuación, y la escala es la misma en x y en y', () => {
  let curvas = 0;
  for (const [q, d] of figuras()) {
    const g = TC.geometria(d);
    // Una unidad mide lo mismo en píxeles a lo ancho y a lo alto: el dibujo no se achata.
    assert.ok(Math.abs((g.X(1) - g.X(0)) - (g.Y(0) - g.Y(1))) < 1e-9, q);
    assert.ok(Math.abs((g.x1 - g.x0) / (g.v.x[1] - g.v.x[0]) - (g.y1 - g.y0) / (g.v.y[1] - g.v.y[0])) < 1e-9, q);
    for (const c of d.curvas || []) {
      assert.ok(c.ec, `${q}: curva sin ecuación`); curvas++;
      const esc = Math.max(1, ...c.puntos.filter(Boolean).map(([x, y]) => Math.abs(x) + Math.abs(y)));
      for (const p of c.puntos) if (p) assert.ok(Math.abs(cumple(c.ec, p[0], p[1])) < 1e-6 * esc * esc, `${q}: (${p}) no cumple ${JSON.stringify(c.ec)}`);
    }
    assert.ok(TC.dibujar(d).startsWith('<svg'), q);
  }
  assert.ok(curvas > 50);
});

test('las Predice: la respuesta no está en el dibujo de antes, y su dato se recalcula', () => {
  const p1 = idea('lugar-geometrico').predice, F1 = ecuacion(p1.opciones.find(o => o.correcta).texto);
  assert.ok(cero(F1, 8, -2) && cero(F1, 3, 3));                        // cuerda de 5 desde (3; −2)
  const F2 = ecuacion(idea('lugar-parabola').predice.opciones.find(o => o.correcta).texto);
  for (const x of [-4, 2, 6]) { const y = -x * x / 8; assert.ok(Math.abs(Math.hypot(x, y + 2) - (2 - y)) < 1e-9 && cero(F2, x, y)); }
  const F3 = ecuacion(idea('elipse').predice.opciones.find(o => o.correcta).texto);
  for (const t of [0.3, 1.2, 2.5]) { const x = 3 * Math.cos(t), y = 5 * Math.sin(t); assert.ok(cero(F3, x, y) && Math.abs(Math.hypot(x, y - 4) + Math.hypot(x, y + 4) - 10) < 1e-9); }
  // Antes de responder no se dibuja la curva (parábola, elipse) ni las asíntotas (hipérbola) ni la recta (tangente).
  for (const id of ['lugar-geometrico', 'lugar-parabola', 'elipse']) assert.equal((idea(id).predice.dibujo.datos.curvas || []).length, 0, id);
  assert.equal((idea('hiperbola').predice.dibujo.datos.segmentos || []).length, 0);
  assert.equal((idea('recta-tangente').predice.dibujo.datos.segmentos || []).length, 0);
  assert.equal((idea('rotacion-ecuacion-general').predice.dibujo.datos.curvas || []).length, 0);
  // x² + 4xy + y² = 1 girada 45° es 3x′² − y′² = 1 (hipérbola: I = 12 > 0).
  const s = Math.SQRT1_2; for (const [u, w] of [[1, 2], [0.4, -1]]) { const x = s * (u - w), y = s * (u + w); assert.ok(Math.abs(x * x + 4 * x * y + y * y - (3 * u * u - w * w)) < 1e-12); }
});

test('la tangente del juego es exacta: Δ = 0 justo en n = 6,25 y n = −6,25', () => {
  const j = idea('recta-tangente').juega;
  for (let n = -8; n <= 8; n += 0.25) {
    const t = plano(j.lectura({ n })), D = (625 - 16 * n * n) / 4;
    assert.equal(/Δ = 0(?![,\d])/.test(t), Math.abs(n) === 6.25, `n = ${n}: ${t}`);
    assert.equal(j.mision.logrado({ n }), Math.abs(n) === 6.25);
    assert.match(t, D > 0 ? /dos puntos/ : D < 0 ? /ningún punto/ : /un punto/);
  }
});

test('ninguna mesa del laboratorio dice la respuesta de una Predice', () => {
  const PROHIBIDO = [/\(x − 3\)² \+ \(y \+ 2\)²/, /x² = −8y/, /x²\/9 \+ y²\/25/, /asíntota/i, /\(4\/3\)x/, /x² \+ 4xy \+ y²/, /3x′² − y′²/, /paralela al eje/i, /no es tangente/i, /un solo punto no/i];
  const revisa = (q, t) => { if (!t) return; const s = plano(t); for (const r of PROHIBIDO) assert.ok(!r.test(s), `${q}: «${s}» dice ${r}`); };
  for (const m of def.laboratorio) {
    revisa(`${m.id} consigna`, m.consigna);
    for (const [k, r] of (m.invitaciones || []).entries()) for (const c of ['texto', 'bien', 'pista']) revisa(`${m.id} reto ${k + 1} ${c}`, r[c]);
    if (typeof m.lectura === 'function' && m.controles) {
      const base = Object.fromEntries(m.controles.map(c => [c.id, c.inicio]));
      for (const c of m.controles) {
        const vals = c.opciones ? c.opciones.map(o => o.valor) : [c.min, (c.min + c.max) / 2, c.max];
        for (const x of vals) { let t; try { t = m.lectura({ ...base, [c.id]: x }); } catch (e) { continue; } revisa(`${m.id} lectura ${c.id}=${x}`, t); }
      }
    }
  }
});

test('las mesas del laboratorio se conservan con sus ids y en su orden', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['esferas-dandelin', 'cono-corte', 'foco-y-directriz', 'cuerda-libre', 'recta-y-parabola']);
  assert.deepEqual(def.ideas.map(i => i.id), ['lugar-geometrico', 'lugar-parabola', 'elipse', 'hiperbola', 'recta-tangente', 'rotacion-ecuacion-general']);
});

test('en el Juega ningún rótulo pisa a otro en toda la grilla de controles (P sobre un foco o el centro)', () => {
  const pisa = (a, b) => a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
  let figuras = 0;
  for (const i of def.ideas) {
    const j = i.juega, vals = j.controles.map(c => { const l = []; for (let x = c.min; x <= c.max + 1e-9; x += c.paso) l.push(Math.round(x * 1e6) / 1e6); return l; });
    const casos = vals.reduce((acc, l, k) => acc.flatMap(o => l.map(x => ({ ...o, [j.controles[k].id]: x }))), [{}]);
    for (const v of casos) {
      const svg = TC.dibujar(j.dibujo(v).datos), ts = svg.match(/<text[^>]*>[^<]*<\/text>/g) || [];
      const cajas = ts.map(TC.cajaTexto); figuras++;
      for (let a = 0; a < ts.length; a++) for (let b = a + 1; b < ts.length; b++) assert.ok(!pisa(cajas[a], cajas[b]), `${i.id} ${JSON.stringify(v)}: ${ts[a].replace(/<[^>]*>/g, '')} × ${ts[b].replace(/<[^>]*>/g, '')}`);
    }
  }
  assert.ok(figuras > 200);
});

// Lector en frío (24 dic): en La regla de las seis ideas los rótulos se montaban sobre curvas, rectas y números.
test('en Predice, Mira, La regla y Así se resuelve ningún rótulo pisa a otro ni lo cruza un trazo (números de los ejes incluidos)', () => {
  const TP = require('../../../nucleo/kit/piezas/trig-plano.js');
  const corta = (c, x1, y1, x2, y2) => { let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1; for (const [p, q] of [[-dx, x1 - c[0]], [dx, c[2] - x1], [-dy, y1 - c[1]], [dy, c[3] - y1]]) { if (p === 0) { if (q < 0) return false; continue; } const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } } return true; };
  const pisa = (a, b) => a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
  const estados = [];
  for (const i of def.ideas) {
    estados.push([`${i.id} predice`, i.predice.dibujo.datos, {}], [`${i.id} revelar`, i.predice.revelar.datos, {}], [`${i.id} regla`, i.regla.dibujo.datos, i.regla.dibujo.estado || {}]);
    (i.mira.pasos || []).forEach((p, k) => estados.push([`${i.id} mira ${k + 1}`, i.mira.datos, p.estado || {}]));
    for (let s = 0; s < 30; s++) for (const p of i.resuelve.generar(s).pasos) if (p.dibujo) estados.push([`${i.id} resuelve ${s}`, p.dibujo.datos, p.dibujo.estado || {}]);
  }
  let n = 0;
  for (const [q, d, est] of estados) {
    if (!d || !d.ventana) continue;
    const g = TP.geometria(d), corte = est.corte || 0, ve = e => (e.desde || 0) <= corte && !(e.hasta < corte), tr = [];
    const linea = l => { for (let i = 1; i < l.length; i++) if (l[i - 1] && l[i]) tr.push([l[i - 1][0], l[i - 1][1], l[i][0], l[i][1]]); };
    for (const cv of d.curvas || []) if (ve(cv)) linea((cv.puntos || []).map(p => (p && isFinite(p[0]) && isFinite(p[1]) ? [g.X(p[0]), g.Y(p[1])] : null)));
    for (const e of d.segmentos || []) if (ve(e)) linea([[g.X(e.de[0]), g.Y(e.de[1])], [g.X(e.a[0]), g.Y(e.a[1])]]);
    for (const r of d.rectas || []) if (ve(r)) linea(r.y !== undefined ? [[g.x0, g.Y(r.y)], [g.x1, g.Y(r.y)]] : [[g.X(r.x), g.y0], [g.X(r.x), g.y1]]);
    const ts = TC.dibujar(d, est).match(/<text[^>]*>[^<]*<\/text>/g) || [], cj = ts.map(TC.cajaTexto), txt = t => t.replace(/<[^>]*>/g, '');
    n++;
    for (let a = 0; a < ts.length; a++) {
      for (let b = a + 1; b < ts.length; b++) assert.ok(!pisa(cj[a], cj[b]), `${q}: «${txt(ts[a])}» × «${txt(ts[b])}»`);
      const c = [cj[a][0] + 1, cj[a][1] + 1, cj[a][2] - 1, cj[a][3] - 1];
      assert.ok(!tr.some(t => corta(c, ...t)), `${q}: un trazo cruza «${txt(ts[a])}»`);
    }
  }
  assert.ok(n >= 40);
});

// Auditoría (24 dic): en los tipos numéricos la correcta quedaba siempre entre los otros (nunca la mayor ni la menor), un
// distractor decía «radio √-15», y las explicaciones decían «así sale» tras el paso correcto.
test('la correcta no se adivina por tamaño: en cada idea ningún puesto (de menor a mayor) pasa del 45 %', () => {
  const val = t => { const s = plano(t).replace(/ millones de km$|°/g, '').replace(/[\s ]/g, '').replace(/−/g, '-').replace(/,/g, '.'); let m;
    if ((m = s.match(/^(-?\d*)√(\d+)$/))) return (m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1]) * Math.sqrt(+m[2]);
    return /^-?\d+(\.\d+)?$/.test(s) ? +s : NaN; };
  for (const i of def.ideas) {
    const cuenta = [0, 0, 0, 0]; let n = 0;
    for (let s = 0; s < 300; s++) {
      const c = i.ahoraTu.generar(s), v = c.opciones.map(o => val(o.texto));
      if (v.some(Number.isNaN)) continue;
      const k = c.opciones.findIndex(o => o.correcta); cuenta[v.filter(x => x < v[k] - 1e-12).length]++; n++;
    }
    if (n >= 20) for (const x of cuenta) assert.ok(x / n <= 0.45, `${i.id}: ${cuenta.join(', ')} de ${n}`);
  }
});

test('cada distractor generado termina en su propio valor, sin «así sale», y ninguno es imposible', () => {
  for (const i of def.ideas) for (let s = 0; s < 300; s++) for (const caso of [i.ahoraTu.generar(s)]) for (const o of caso.opciones) {
    if (o.correcta) continue;
    assert.ok(o.siFuera.endsWith(`Con ese tropiezo sale ${plano(o.texto)}.`), `${i.id} ${s}: ${o.siFuera}`);
    assert.ok(!/así sale/.test(o.siFuera) && !/√-|√−|√0/.test(plano(o.texto)), `${i.id} ${s}: ${plano(o.texto)}`);
  }
  for (let s = 0; s < 300; s++) { const c = idea('elipse').ahoraTu.generar(s); if (c._v.tipo === 'extremos') assert.match(plano(c.pregunta), /Sol/); }
});

// Decisión de Karma (Mesa de revisión, 24 dic): las mesas usan los colores de la teoría. Antes PF₂ y PD iban en verde
// (c-d), y p, a, c, b, e y 2a en naranja (c-o). La tabla se comprueba primero contra las fichas de las seis ideas.
test('cada letra rotulada en las mesas del laboratorio tiene el color de la teoría', () => {
  const TEORIA = { PF: 'c-i', 'PF₁': 'c-i', 'PF₂': 'c-o', PD: 'c-o', 'd₁': 'c-i', 'd₂': 'c-o', p: 'c-f', a: 'c-f', '2a': 'c-f', r: 'c-f', 'Δ': 'c-f', c: 'c-h', 'θ': 'c-h' };
  const TINTA = ['b', 'e'];
  const SUB = { 1: '₁', 2: '₂' };
  // Fichas {v, t} de una lectura o de un texto armado (las sub van como PF + ₁).
  const fichas = (x, out = []) => {
    if (!x || typeof x !== 'object') return out;
    if (Array.isArray(x)) { x.forEach(y => fichas(y, out)); return out; }
    if (x.sub && x.sub[0] && x.sub[0].v) { out.push({ v: x.sub[0].v, t: x.sub[0].t + (SUB[x.sub[1]] || x.sub[1]) }); return out; }
    if (typeof x.v === 'string' && typeof x.t === 'string') { out.push({ v: x.v, t: x.t }); return out; }
    for (const k of Object.keys(x)) if (typeof x[k] !== 'function') fichas(x[k], out);
    return out;
  };
  // 1. La tabla es la de la teoría: toda ficha de esas letras en las ideas (sin funciones) y en sus Juega lleva ese color.
  let enTeoria = 0;
  for (const i of def.ideas) {
    const base = Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio]));
    for (const f of fichas([i, i.juega.lectura(base)])) if (TEORIA[f.t]) { assert.equal(f.v, TEORIA[f.t], `teoría ${i.id}: ${f.t}`); enTeoria++; }
  }
  assert.ok(enTeoria > 30, `solo ${enTeoria} fichas en la teoría`);
  // 2. Las mesas: lecturas (en una grilla de controles y en cada caso), controles con una letra, arrastres «cambia x».
  const revisa = (q, f) => {
    assert.ok(!TINTA.includes(f.t), `${q}: ${f.t} va en tinta, no en ${f.v}`);
    if (TEORIA[f.t]) assert.equal(f.v, TEORIA[f.t], `${q}: ${f.t}`);
  };
  let vistas = 0;
  for (const m of def.laboratorio) {
    for (const c of m.controles) if (TEORIA[c.etiqueta] || TINTA.includes(c.etiqueta)) { revisa(`${m.id} control ${c.id}`, { v: c.color, t: c.etiqueta }); vistas++; }
    for (const a of m.arrastres || []) { const l = (a.etiqueta.match(/cambia (\S+)$/) || [])[1]; if (l && TEORIA[l]) { revisa(`${m.id} arrastre ${a.id}`, { v: a.color, t: l }); vistas++; } }
    const base = Object.fromEntries(m.controles.map(c => [c.id, c.inicio]));
    for (const c of m.controles) {
      const vals = c.opciones ? c.opciones.map(o => o.valor) : [c.min, (c.min + c.max) / 2, c.max];
      for (const x of vals) for (const f of fichas(m.lectura({ ...base, [c.id]: x }))) { revisa(`${m.id} lectura ${c.id}=${x}`, f); vistas++; }
    }
  }
  assert.ok(vistas > 60, `solo ${vistas} letras vistas en las mesas`);
  // 3. Los dibujos planos: el tramo al foco F (o F₁) en turquesa y el tramo a la directriz (o a F₂) en naranja; la
  // directriz, en tinta como en la idea 2.
  const mesa = id => def.laboratorio.find(m => m.id === id);
  const fd = mesa('foco-y-directriz').dibujo({ x: 2, y: 1, p: 1 }).datos;
  assert.deepEqual(fd.segmentos.map(s => s.color), ['i', 'o']);
  assert.equal(fd.rectas[0].color, 'tinta');
  assert.deepEqual(mesa('cuerda-libre').dibujo({ a: 5, c: 3, t: 60 }).datos.segmentos.map(s => s.color), ['i', 'o']);
  // 4. La mesa 3D: el tramo PF₂ (o PD), el foco F₂ y cada columna con el color de su letra; la directriz, en tinta.
  const PD3 = require('../../../nucleo/kit/piezas/trig-dandelin-3d.js');
  const DD = require('../../../nucleo/dandelin3d.js');
  const esf = mesa('esferas-dandelin');
  for (const caso of DD.CASOS.map(c => c.id)) {
    const datos = esf.dibujo({ caso, d: 1, t: 25 }).datos, svg = PD3.dibujar(datos), e = DD.escena(datos);
    const barras = [...svg.matchAll(/class="kit-barra"[^>]*fill="var\(--(c-\w)/g)].map(x => x[1]);
    const nombres = [...e.barras.izq, ...e.barras.der].map(x => x.nombre);
    assert.equal(barras.length, nombres.length, caso);
    nombres.forEach((n, k) => assert.equal(barras[k], TEORIA[n], `${caso}: columna ${n}`));
    const lineas = [...svg.matchAll(/<line [^>]*stroke="var\(--(c-\w)[^>]*stroke-width="2.5"/g)].map(x => x[1]);
    assert.deepEqual(lineas, ['c-i', 'c-o'], `${caso}: PF₁ y PF₂ (o PD)`);
    const focos = [...svg.matchAll(/class="kit-foco"[^>]*fill="var\(--(c-\w)/g)].map(x => x[1]);
    assert.deepEqual(focos, ['c-i', 'c-o'].slice(0, focos.length), `${caso}: focos`);
    assert.ok(!/stroke-dasharray="6 4"/.test(svg) || /stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 4"/.test(svg), `${caso}: directriz en tinta`);
    assert.ok(!/var\(--c-d/.test(svg), `${caso}: queda verde en la mesa 3D`);
  }
});

// Segunda auditoría (24 dic 2026): en las mesas 2D la curva iba en carmín, el color de c (en «Cuerda y focos libres»
// salían juntas), y la recta de «Recta contra parábola» en naranja con su corte llamado k. Ahora siguen la tabla de la
// teoría: curvas en tinta; la recta que se mueve, m y n en carmín, como la regla de la idea 5; el contacto, en violeta.
test('mesas 2D: curvas en tinta, la recta que se mueve en carmín y su corte se llama n', () => {
  const mesa = id => def.laboratorio.find(m => m.id === id);
  assert.equal(mesa('foco-y-directriz').dibujo({ x: 2, y: 1, p: 1 }).datos.curvas[0].color, 'tinta');
  assert.equal(mesa('foco-y-directriz').dibujo({ x: 2, y: 1, p: 1 }).datos.puntos[1].color, 'f', 'P sobre la curva: cumple');
  assert.equal(mesa('cuerda-libre').dibujo({ a: 5, c: 3, t: 60 }).datos.curvas[0].color, 'tinta');
  const rp = mesa('recta-y-parabola'), d2 = rp.dibujo({ m: 0.5, k: 0.5 }).datos, d1 = rp.dibujo({ m: 1, k: -1 }).datos;
  assert.equal(d2.curvas[0].color, 'tinta'); assert.equal(d2.segmentos[0].color, 'h');
  assert.deepEqual(d2.puntos.map(q => q.color), ['h', 'h']); assert.deepEqual(d1.puntos.map(q => q.color), ['f']);
  // El control conserva su id (casos guardados) y muestra la letra de la teoría.
  assert.deepEqual(rp.controles.map(c => [c.id, c.etiqueta, c.color]), [['m', 'm', 'c-h'], ['k', 'n', 'c-h']]);
  assert.match(plano(rp.lectura({ m: 1, k: -1 })), /tangente: n = −m² = −1/);
  for (const r of rp.invitaciones) assert.doesNotMatch(r.texto + ' ' + r.bien, /\bk\b/);
  for (const id of ['foco-y-directriz', 'cuerda-libre']) for (const a of mesa(id).arrastres) if (/ P\b/.test(a.etiqueta)) assert.equal(a.color, undefined, `${id}: la manija de P no va en carmín`);
  assert.match(plano(mesa('foco-y-directriz').lectura({ x: 2, y: 1, p: 1 })), /PF = 2 /);
  assert.match(plano(mesa('foco-y-directriz').lectura({ x: 1, y: 2, p: 1 })), /PF ≈ 1,41/);
});

test('los enunciados de la hipérbola no dicen «a ellos» de antenas ni boyas; el alt de la regla no escribe «+ −»', () => {
  for (let s = 0; s < 200; s++) for (const c of [idea('hiperbola').ahoraTu.generar(s), idea('hiperbola').resuelve.generar(s)]) assert.doesNotMatch(plano(c.pregunta), /a ellos/);
  assert.match(idea('recta-tangente').juega.dibujo({ n: -6.25 }).datos.alt, /\(3\/4\)x − 6,25:/);
});

test('calidad 2 tras la segunda auditoría (24 dic)', () => {
  assert.equal(def.calidad, 2);
});
