// Pruebas propias de «Relaciones métricas» (geometria.relaciones-metricas), etapa 10 del plan de calidad (1 dic 2026):
// las seis ideas contra su propuesta (docs/etapa10/propuesta-geometria.md). El validador con calidad 2 simulada; las
// misiones (sin cumplir al abrir, una sola salida en su grilla); las lecturas del juego medidas con coordenadas; todas
// las figuras caben y siguen la regla de colores (sin violeta ni verde; lo pedido con «?» en tinta, salvo la altura h, que va en su carmín); lo pedido no se mide
// en el dibujo; las respuestas de «Ahora tú» y «Así se resuelve» rehechas leyendo el texto (coordenadas, búsqueda y
// circunferencias armadas aparte, sin las fórmulas de la unidad), con una sola correcta; las cuentas escritas; los
// ejemplos de nivel 3 con una sola alternativa que vale y la letra repartida; nada que llegue después.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../../../nucleo/kit/kit.js');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./relaciones-metricas.js');

const PO = Kit.piezas['geo-objeto'];
const SEMILLAS = 400;
const plano = x => Teoria.plano(x);
const sinDuros = t => String(t).replace(/[ \u00a0\u202f]/g, ' ');
const casi = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const num = s => { const m = /\d+(?:[ \u00a0\u202f]\d{3})*(?:,\d+)?/.exec(String(s)); return m ? +m[0].replace(/[ \u00a0\u202f]/g, '').replace(',', '.') : NaN; };
const val = (t, k) => { const m = new RegExp(`(?:^|[^A-Za-z])${k} = (\\d+(?:[ \u00a0\u202f]\\d{3})*(?:,\\d+)?)`).exec(t); return m ? num(m[1]) : NaN; };
const idea = id => def.ideas.find(i => i.id === id);
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const C = require('../../../catalogo/cursos/geometria.json');
const TEMAS = Object.fromEntries(C.unidades.map(u => [u.id, u.temas]));

// ---- Geometría propia de la prueba (no usa la unidad) ----
// Triángulo con B(0, 0), C(a, 0) y A arriba, con AB = c y AC = b.
const tri = (a, b, c) => { const x = (c * c - b * b + a * a) / (2 * a); return { B: [0, 0], C: [a, 0], A: [x, Math.sqrt(Math.max(0, c * c - x * x))] }; };
const area = (P, Q, R) => Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2;
const ang = (V, P, Q) => { const u = [P[0] - V[0], P[1] - V[1]], w = [Q[0] - V[0], Q[1] - V[1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)))) * 180 / Math.PI; };
const dRecta = (P, X, Y) => 2 * area(P, X, Y) / dist(X, Y);
const biseccion = (g, lo, hi) => { let a = lo, b = hi, ga = g(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2, gm = g(m); if ((gm > 0) === (ga > 0)) { a = m; ga = gm; } else b = m; } return (a + b) / 2; };
// Circunferencia por tres puntos.
function circ(P, Q, R) {
  const D = 2 * (P[0] * (Q[1] - R[1]) + Q[0] * (R[1] - P[1]) + R[0] * (P[1] - Q[1])), n2 = p => p[0] ** 2 + p[1] ** 2;
  const O = [(n2(P) * (Q[1] - R[1]) + n2(Q) * (R[1] - P[1]) + n2(R) * (P[1] - Q[1])) / D, (n2(P) * (R[0] - Q[0]) + n2(Q) * (P[0] - R[0]) + n2(R) * (Q[0] - P[0])) / D];
  return { O, r: dist(O, P) };
}
// Cortes de la recta P + λu con la circunferencia (O, r): los dos λ.
const cortesRecta = (P, u, O, r) => { const w = [P[0] - O[0], P[1] - O[1]], b = w[0] * u[0] + w[1] * u[1], c = w[0] ** 2 + w[1] ** 2 - r * r, d = Math.sqrt(b * b - c); return [-b - d, -b + d]; };

// Lo que pide «Ahora tú» o «Así se resuelve», rehecho desde el texto: un número o una palabra.
function rehacer(t) {
  t = sinDuros(t);
  const q = (t.match(/¿[^?]*\?/g) || []).pop() || '';
  const N = (t.match(/\d+(?: \d{3})*(?:,\d+)?/g) || []).map(num);
  // Idea 1: el triángulo rectángulo armado con la semicircunferencia de diámetro AC (Tales), con coordenadas.
  const rect = (m, n) => { const R = (m + n) / 2, y = Math.sqrt(R * R - (m - R) ** 2); return { A: [0, 0], C: [m + n, 0], B: [m, y], H: [m, 0] }; };
  let m;
  if ((m = /altura BH parte la hipotenusa en AH = (\d+) cm y HC = (\d+) cm/.exec(t))) { const T = rect(+m[1], +m[2]); return dist(T.B, T.H); }
  if ((m = /altura BH deja AH = (\d+) cm y HC = (\d+) cm/.exec(t))) { const T = rect(+m[1], +m[2]); return /área/.test(q) ? area(T.A, T.B, T.C) : dist(T.A, T.B); }
  if ((m = /altura BH mide (\d+) cm y AH = (\d+) cm/.exec(t))) { const h = +m[1], a = +m[2]; return biseccion(n => (-a) * n + h * h, 0.001, 1000); }
  if ((m = /semicircunferencia de diámetro AC = (\d+) cm; .*AH = (\d+) cm/.exec(t))) { const T = rect(+m[2], +m[1] - +m[2]); return dist(T.A, T.B); }
  if ((m = /tirante AC de (\d+(?:,\d+)?) m, y el pendolón cae a (\d+(?:,\d+)?) m de A/.exec(t))) { const T = rect(num(m[2]), num(m[1]) - num(m[2])); return dist(T.A, T.B); }
  if ((m = /(?:pares|vigas inclinadas) de un techo se cruzan en ángulo recto y miden AB = (\d+) m y BC = (\d+) m/.exec(t))) { const A = [0, +m[1]], B = [0, 0], Cc = [+m[2], 0]; return dRecta(B, A, Cc); }
  if ((m = /tirante de (\d+) m y la viga AB mide (\d+) m/.exec(t))) { const b = +m[1], c = +m[2]; return biseccion(x => { const T = rect(x, b - x); return dist(T.A, T.B) - c; }, 1e-6, b - 1e-6); }
  // Idea 2.
  if ((m = /a = BC = (\d+) (cm|dm), c = AB = (\d+) \2(?:,| y) el ángulo B es (agudo|obtuso)(?: y|\.) [Ll]a proyección de AB sobre (?:la recta )?BC mide (\d+)/.exec(t))) {
    const a = +m[1], c = +m[3], p = +m[5], s = m[4] === 'agudo' ? 1 : -1, A = [s * p, Math.sqrt(c * c - p * p)]; return dist(A, [a, 0]);
  }
  if ((m = /BC = (\d+) dm y BA = (\d+) dm\. El codo B está agudo, y la proyección de BA sobre BC mide (\d+) dm/.exec(t))) { const A = [+m[3], Math.sqrt((+m[2]) ** 2 - (+m[3]) ** 2)]; return dist(A, [+m[1], 0]); }
  if ((m = /a = BC = (\d+) cm, c = AB = (\d+) cm y b = AC = (\d+) cm/.exec(t))) {
    const T = tri(+m[1], +m[3], +m[2]);
    if (/proyección de AB/.test(q)) return Math.abs(T.A[0]);
    if (/altura que baja de A/.test(q)) return T.A[1];
  }
  if ((m = /(?:lados de|listones de) (\d+) cm, (\d+) cm y (\d+) cm/.exec(t)) && /clase/.test(q)) {
    const [p, r, z] = [+m[1], +m[2], +m[3]], T = tri(z, p, r), M = Math.max(ang(T.A, T.B, T.C), ang(T.B, T.A, T.C), ang(T.C, T.A, T.B));
    return Math.abs(M - 90) < 1e-7 ? 'rectángulo' : M > 90 ? 'obtusángulo' : 'acutángulo';
  }
  // Idea 3: el triángulo armado con sus lados; D en AC.
  const tri3 = (ba, bc, ac) => { const x = (ba * ba - bc * bc + ac * ac) / (2 * ac); return { A: [0, 0], C: [ac, 0], B: [x, Math.sqrt(ba * ba - x * x)] }; };
  if ((m = /BA = (\d+) (?:cm|m), BC = (\d+) (?:cm|m) y AC = (\d+) (?:cm|m)/.exec(t))) {
    const T = tri3(+m[1], +m[2], +m[3]);
    if (/mediana|punto medio/.test(t) && /canal|mediana/.test(q + t)) { if (/mediana BM|canal/.test(t + q) && !/AD = /.test(t)) return dist(T.B, [+m[3] / 2, 0]); }
    if (/bisectriz BD/.test(q)) { const u = (P) => { const d = dist(P, T.B); return [(P[0] - T.B[0]) / d, (P[1] - T.B[1]) / d]; }, ua = u(T.A), uc = u(T.C), w = [ua[0] + uc[0], ua[1] + uc[1]], D = [T.B[0] - T.B[1] * w[0] / w[1], 0]; return dist(T.B, D); }
    const ad = val(t, 'AD'); if (Number.isFinite(ad)) { const BD = dist(T.B, [ad, 0]); return /BD²/.test(q) ? BD * BD : BD; }
  }
  if ((m = /BA = (\d+) cm, AC = (\d+) cm y la mediana BM, que va al punto medio de AC, mide (\d+) cm/.exec(t))) {
    const ba = +m[1], ac = +m[2], bm = +m[3];
    return biseccion(bc => dist(tri3(ba, bc, ac).B, [ac / 2, 0]) - bm, Math.abs(ac - ba) + 1e-6, ac + ba - 1e-6);
  }
  if ((m = /paralelogramo tiene lados de (\d+) cm y (\d+) cm, y una diagonal de (\d+) cm/.exec(t))) { const T = tri3(+m[1], +m[2], +m[3]), D = [T.A[0] + T.C[0] - T.B[0], T.A[1] + T.C[1] - T.B[1]]; return dist(T.B, D); }
  // Idea 4.
  if ((m = /de lados (\d+) cm, (\d+) cm y (\d+) cm tiene [\d,]+ cm² de área\. ¿Cuál es el área de otro con lados de (\d+) cm, (\d+) cm y (\d+) cm/.exec(t))) { const T = tri(+m[4], +m[5], +m[6]); return area(T.A, T.B, T.C); }
  if ((m = /lados de (\d+) (cm|m), (\d+) \2 y (\d+) \2/.exec(t))) {
    const [a, b, c] = [+m[1], +m[3], +m[4]], T = tri(a, b, c);
    if (/área/.test(q)) return area(T.A, T.B, T.C);
    if ((m = /lado de (\d+) cm\?/.exec(q))) { const L = +m[1], S = area(T.A, T.B, T.C); return [[a, T.A, T.B, T.C], [b, T.B, T.A, T.C], [c, T.C, T.A, T.B]].find(x => x[0] === L) ? dRecta(...[[a, T.A, T.B, T.C], [b, T.B, T.A, T.C], [c, T.C, T.A, T.B]].find(x => x[0] === L).slice(1)) : NaN; }
    if (/inscrita/.test(q)) { const bis = (V, P, Q) => { const u = [(P[0] - V[0]) / dist(V, P) + (Q[0] - V[0]) / dist(V, Q), (P[1] - V[1]) / dist(V, P) + (Q[1] - V[1]) / dist(V, Q)]; return u; };
      const ub = bis(T.B, T.A, T.C), uc = bis(T.C, T.A, T.B), s = (T.C[0] - T.B[0]) / (ub[0] - uc[0] * ub[1] / uc[1]), I = [T.B[0] + s * ub[0], s * ub[1]]; return I[1]; }
  }
  // Idea 5: circunferencias armadas aparte.
  if ((m = /se cruzan en P\. Uno queda partido en PA = (\d+) m y PB = (\d+) m; el otro tiene PC = (\d+) m/.exec(t)) || (m = /Dos cuerdas se cortan en P\. Una queda en PA = (\d+) cm y PB = (\d+) cm; la otra tiene PC = (\d+) cm/.exec(t))) {
    const a = +m[1], b = +m[2], c = +m[3], P = [0, 0], A = [-a, 0], B = [b, 0], { O, r } = circ(A, B, [(b - a) / 2, 1.7 + (a + b) / 3]);
    for (const g of [0.7, 1.3, 2.1]) { const u = [Math.cos(g), Math.sin(g)], [l1, l2] = cortesRecta(P, u, O, r); return Math.abs(l1 * l2) / c; }
  }
  if ((m = /PA = (\d+) (?:cm|m) y AB = (\d+) (?:cm|m)\. ¿Cuánto mide (?:la tangente PT|el sendero PT)/.exec(t))) { const pa = +m[1], r = +m[2] / 2, OP = pa + r; return Math.sqrt(OP * OP - r * r); }
  if ((m = /PA = (\d+) cm y AB = (\d+) cm; la otra (?:corta en C y D con PC|con PC) = (\d+) cm/.exec(t))) {
    // Una circunferencia grande con la misma potencia K = PA · PB; la segunda secante se busca por su ángulo.
    const pa = +m[1], pb = pa + +m[2], K = pa * pb, pc = +m[3], r = 10 * (pb + K / pc), OP = Math.sqrt(K + r * r), P = [-OP, 0], O = [0, 0];
    assert.ok(pc < Math.sqrt(K), `«${t}»: con PC = ${pc} la segunda recta no puede ser secante`);
    const g = biseccion(x => { const [l1] = cortesRecta(P, [Math.cos(x), Math.sin(x)], O, r); return l1 - pc; }, 0, Math.asin(r / OP) - 1e-9);
    const [, l2] = cortesRecta(P, [Math.cos(g), Math.sin(g)], O, r);
    return /cuerda CD/.test(q) ? l2 - pc : l2;
  }
  if ((m = /a (\d+) cm del centro de una circunferencia de (\d+) cm de radio\. ¿Cuánto mide la tangente PT/.exec(t))) { const op = +m[1], r = +m[2], g = Math.acos(r / op), T = [r * Math.cos(g), r * Math.sin(g)]; return dist([op, 0], T); }
  if ((m = /tangente PT = (\d+) cm y una secante que corta en A y B, con PA = (\d+) cm/.exec(t))) { const tt = +m[1], pa = +m[2]; const r = biseccion(x => (pa + x) ** 2 - x * x - tt * tt, 1e-9, 1e6); return 2 * r; }
  // Idea 6.
  if ((m = /AB = (\d+) (cm|dm), BC = (\d+) \2, CD = (\d+) \2, DA = (\d+) \2 y (?:la diagonal )?AC = (\d+) \2/.exec(t))) {
    const [ab, bc, cd, da, ac] = [+m[1], +m[3], +m[4], +m[5], +m[6]], A = [0, 0], Cc = [ac, 0], xb = (ab * ab - bc * bc + ac * ac) / (2 * ac), B = [xb, Math.sqrt(ab * ab - xb * xb)];
    const xd = (da * da - cd * cd + ac * ac) / (2 * ac), D = [xd, -Math.sqrt(da * da - xd * xd)], { O, r } = circ(A, B, Cc);
    assert.ok(Math.abs(dist(O, D) - r) < 1e-6, `«${t}»: D no está en la circunferencia de A, B y C`);
    return dist(B, D);
  }
  if ((m = /AB = (\d+) cm, BC = (\d+) cm, CD = (\d+) cm y DA = (\d+) cm\. ¿Cuánto vale AC ÷ BD/.exec(t))) {
    const [ab, bc, cd, da] = [+m[1], +m[2], +m[3], +m[4]];
    const arma = ac => { const xb = (ab * ab - bc * bc + ac * ac) / (2 * ac), B = [xb, Math.sqrt(ab * ab - xb * xb)], xd = (da * da - cd * cd + ac * ac) / (2 * ac), D = [xd, -Math.sqrt(da * da - xd * xd)], { O, r } = circ([0, 0], B, [ac, 0]); return { B, D, g: dist(O, D) - r }; };
    const lo = Math.max(Math.abs(ab - bc), Math.abs(cd - da)) + 1e-6, hi = Math.min(ab + bc, cd + da) - 1e-6, ac = biseccion(x => arma(x).g, lo, hi), X = arma(ac);
    return ac / dist(X.B, X.D);
  }
  if ((m = /trapecio isósceles inscrito tiene bases de (\d+) cm y (\d+) cm, y (?:sus )?lados no paralelos (?:de|miden) (\d+) cm/.exec(t))) { const [B, b, l] = [+m[1], +m[2], +m[3]], h = Math.sqrt(l * l - ((B - b) / 2) ** 2); return dist([0, 0], [(B + b) / 2, h]); }
  if (/triángulo equilátero inscrito/.test(t)) {
    const pa = val(t, 'PA'), pb = val(t, 'PB'), pc = val(t, 'PC'), Av = [0, 1], Bv = [Math.sin(-2 * Math.PI / 3), Math.cos(2 * Math.PI / 3)], Cv = [-Bv[0], Bv[1]];
    const P = g => [Math.sin(g), Math.cos(g)], d = (g, X) => dist(P(g), X);
    if (Number.isFinite(pa) && Number.isFinite(pb)) { const g = biseccion(x => d(x, Av) / d(x, Bv) - pa / pb, 2 * Math.PI / 3 + 1e-6, 4 * Math.PI / 3 - 1e-6); return pa / d(g, Av) * d(g, Cv); }
    const g = biseccion(x => d(x, Bv) / d(x, Cv) - pb / pc, 2 * Math.PI / 3 + 1e-6, 4 * Math.PI / 3 - 1e-6); return pb / d(g, Bv) * d(g, Av);
  }
  return NaN;
}
// ¿El texto de una opción o de una respuesta vale x?
const esLa = (x, txt) => {
  const s = sinDuros(plano(txt));
  if (typeof x === 'string') return s.toLowerCase().includes(x);
  const ns = (s.match(/\d+(?: \d{3})*(?:,\d+)?/g) || []).map(num);
  if (/√/.test(s)) { const r = /(\d*)√(\d+)/.exec(s); const v = (r[1] ? +r[1] : 1) * Math.sqrt(+r[2]); if (Math.abs(v - x) < 0.006) return true; }
  return ns.length > 0 && Math.abs(ns[ns.length - 1] - x) < 0.006 * Math.max(1, Math.abs(x) / 100);
};

test('lleva el formato de calidad 2 sin excepciones (validador con 200 semillas); 15 ejemplos por idea; nivel 3 bien armado', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: TEMAS[def.unidad], semillas: 200 });
  assert.deepEqual(p, []);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
  }
  assert.equal(def.calidad, 2, 'la marca la pone la sesión al integrar, con el cierre hecho');
});

test('nivel 3: una sola alternativa vale la respuesta, y la letra correcta se reparte (ninguna pasa del 40 %, ninguna falta)', () => {
  const letras = [];
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.alternativas)) {
    const r = sinDuros(plano(e.respuesta)).replace(/^[A-Za-z]+ = /, '');
    const k = e.alternativas.map((a, j) => (sinDuros(a) === r.trim() ? j : -1)).filter(j => j >= 0);
    assert.equal(k.length, 1, `${i.id} «${e.titulo}»: ${k.length} alternativas valen ${r}`);
    letras.push('ABCDE'[k[0]]);
  }
  assert.ok(letras.length >= 10);
  for (const L of 'ABCDE') { const n = letras.filter(x => x === L).length; assert.ok(n > 0 && n / letras.length <= 0.4, `${L}: ${n} de ${letras.length}`); }
});

test('las misiones: sin cumplir al abrir; en su grilla se cumplen solo donde dice la propuesta', () => {
  const grilla = j => { const out = []; const rec = (k, v) => { if (k === j.controles.length) { if (j.mision.logrado(v)) out.push(v); return; } const c = j.controles[k]; for (let x = c.min; x <= c.max + 1e-9; x += c.paso) rec(k + 1, Object.assign({}, v, { [c.id]: +x.toFixed(4) })); }; rec(0, {}); return out; };
  for (const i of def.ideas) assert.ok(!i.juega.mision.logrado(Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio]))), `${i.id}: cumplida al abrir`);
  assert.deepEqual(grilla(idea('triangulo-rectangulo').juega).map(v => v.m), [2]);
  assert.deepEqual(grilla(idea('euclides').juega).map(v => v.B), [90]);
  assert.deepEqual(grilla(idea('stewart').juega).map(v => v.d), [40]);
  assert.deepEqual(grilla(idea('heron').juega).map(v => `${v.c}-${v.b}`).sort(), ['13-5', '5-13']);
  assert.deepEqual(grilla(idea('potencia').juega).map(v => v.t), [90]);
  assert.deepEqual(grilla(idea('ptolomeo').juega).map(v => v.g), [290]);
});

test('las lecturas del juego dicen una relación verdadera en toda la grilla (medida con coordenadas)', () => {
  const todas = j => { const out = []; const rec = (k, v) => { if (k === j.controles.length) { out.push(v); return; } const c = j.controles[k]; for (let x = c.min; x <= c.max + 1e-9; x += c.paso) rec(k + 1, Object.assign({}, v, { [c.id]: +x.toFixed(4) })); }; rec(0, {}); return out; };
  const L = (i, v) => sinDuros(plano(idea(i).juega.lectura(v)));
  for (const v of todas(idea('triangulo-rectangulo').juega)) {
    const R = 5, B = [v.m, Math.sqrt(R * R - (v.m - R) ** 2)], t = L('triangulo-rectangulo', v), bh = B[1];
    assert.ok(casi(v.m / bh, bh / (10 - v.m)), 'las dos razones son iguales');
    assert.ok(casi(num(/BH [=≈] (\d+(?:,\d+)?)/.exec(t)[1]), bh, 0.006), t);
    assert.ok(casi(num(/ HC [=≈] (\d+(?:,\d+)?)/.exec(t)[1]), v.m / bh, 0.006), t);
  }
  for (const v of todas(idea('euclides').juega)) {
    const B = [30 * Math.cos(100 * Math.PI / 180), 30 * Math.sin(100 * Math.PI / 180)], g = (280 + v.B) * Math.PI / 180, A = [B[0] + 40 * Math.cos(g), B[1] + 40 * Math.sin(g)];
    const ac2 = dist(A, [0, 0]) ** 2, t = L('euclides', v);
    assert.ok(casi(ang(B, [0, 0], A), v.B, 1e-6), 'el codo mide lo que dice el control');
    assert.ok(casi(num(/AC² [=≈] (\d+(?: \d{3})*(?:,\d+)?)/.exec(t)[1]), ac2, 0.006), t);
    assert.match(t, ac2 < 2500 - 1e-6 ? /< BC² \+ BA² = 2500: codo agudo/ : ac2 > 2500 + 1e-6 ? /> BC² \+ BA² = 2500: codo obtuso/ : /= BC² \+ BA² = 2500: codo recto/);
  }
  for (const v of todas(idea('stewart').juega)) {
    const x = (2500 - 4900 + 6400) / 160, B = [x, Math.sqrt(2500 - x * x)], t = L('stewart', v), bd = dist(B, [v.d, 0]);
    assert.ok(casi(num(/canal BD (?:≈ )?(\d+(?:,\d+)?) m/.exec(t)[1]), bd, 0.006), t);
    assert.ok(casi(area([0, 0], B, [v.d, 0]) / area([v.d, 0], B, [80, 0]), v.d / (80 - v.d)), 'las áreas se reparten como AD : DC');
  }
  for (const v of todas(idea('heron').juega)) {
    const t = L('heron', v);
    if (!(v.b + v.c > 12 && v.b + 12 > v.c && v.c + 12 > v.b)) { assert.match(t, /no cierran|no lo alcanzan/); continue; }
    const T = tri(12, v.b, v.c), h = T.A[1];
    assert.ok(casi(num(/altura [=≈] (\d+(?:,\d+)?) m/.exec(t)[1]), h, 0.006), t);
    assert.ok(casi(num(/(\d+(?:,\d+)?) m²/.exec(t)[1]), area(T.A, T.B, T.C), 0.006), t);
  }
  for (const v of todas(idea('potencia').juega)) {
    const t = L('potencia', v), [a, b] = (t.match(/(\d+,\d+|\d+) · (\d+,\d+|\d+) = 75 m²/) || []).slice(1).map(num);
    assert.ok(Number.isFinite(a) && casi(a * b, 75, 0.2), t);
    const P = [-5, 0], u = [Math.cos(v.t * Math.PI / 180), Math.sin(v.t * Math.PI / 180)], [l1, l2] = cortesRecta(P, u, [0, 0], 10);
    assert.ok(casi(Math.abs(l1), a, 0.006) && casi(Math.abs(l2), b, 0.006), t);
  }
  for (const v of todas(idea('ptolomeo').juega)) {
    const t = L('ptolomeo', v), P = g => [60 * Math.cos(g * Math.PI / 180), 60 * Math.sin(g * Math.PI / 180)], [A, B, Cc, D] = [P(180), P(110), P(0), P(v.g)];
    const izq = dist(A, Cc) * dist(B, D), der = dist(A, B) * dist(Cc, D) + dist(A, D) * dist(B, Cc), ns = (t.match(/\d+(?: \d{3})*(?:,\d+)?/g) || []).map(num);
    assert.ok(casi(izq, der, 1e-6), 'Ptolomeo en el borde');
    assert.ok(ns.some(x => casi(x, Math.round(izq), 0.6)), t);
  }
});

test('todas las figuras caben y sus rótulos no se pisan; sin violeta ni verde en ninguna figura; «?» en tinta salvo la altura (carmín)', () => {
  const figs = [];
  const toma = (f, donde) => { if (f && f.datos && f.datos.objeto) figs.push([f.datos, donde, f.estado]); else if (f && f.objeto) figs.push([f, donde]); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => toma(t.dibujo, `${i.id} lee ${k}`));
    const j = i.juega;
    const rec = (k, v) => { if (k === j.controles.length) { toma(j.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`); return; } const c = j.controles[k]; for (let x = c.min; x <= c.max + 1e-9; x += c.paso) rec(k + 1, Object.assign({}, v, { [c.id]: +x.toFixed(4) })); };
    rec(0, {});
    toma(i.predice.dibujo, `${i.id} predice`); toma(i.predice.revelar, `${i.id} revelar`);
    i.mira.pasos.forEach((p, k) => figs.push([i.mira.datos, `${i.id} mira ${k}`, p.estado]));
    toma(i.regla.dibujo, `${i.id} regla`); toma(i.mundo.figura, `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => toma(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 12; s++) { const r = i.resuelve.generar(s); toma(r.dibujo, `${i.id} resuelve ${s}`); }
  }
  assert.ok(figs.length > 150);
  const mal = [];
  for (const [F, donde, estado] of figs) {
    const corte = estado && estado.corte !== undefined ? estado.corte : Infinity;
    if (!PO.escenaCabe(F, corte)) mal.push(`${donde}: un rótulo no cabe o pisa algo`);
    const txt = JSON.stringify(F);
    if (/"color":"(f|d|c-f|c-d)"/.test(txt)) mal.push(`${donde}: violeta o verde en la figura`);
    for (const m of txt.matchAll(/"texto":"\?","color":"([^h"][^"]*)"/g)) mal.push(`${donde}: «?» en color ${m[1]}`);
    const s = PO.dibujar(F, estado || {});
    if (/NaN|undefined|Infinity/.test(s)) mal.push(`${donde}: NaN en el dibujo`);
  }
  assert.deepEqual(mal, []);
});

test('lo pedido no se mide en el dibujo: las figuras con «?» guardan otras proporciones, y el texto lo avisa', () => {
  const casos = [];
  for (const i of def.ideas) {
    i.ejemplos.forEach(e => { if (e.figura) casos.push([e.figura.datos, e.enunciado, e.respuesta, `${i.id} «${e.titulo}»`]); });
    casos.push([i.predice.dibujo.datos, i.predice.pregunta, i.predice.opciones.find(o => o.correcta).texto, `${i.id} predice`]);
    for (let s = 0; s < 12; s++) { const r = i.resuelve.generar(s); if (r.dibujo) casos.push([r.dibujo.datos, r.enunciado, r.respuesta, `${i.id} resuelve ${s}`]); }
  }
  for (const [D, enun, resp, donde] of casos) {
    const F = PO.escena(D).fig, P = Object.fromEntries(F.puntos.map(q => [q.id, [q.x, q.y]]));
    const rot = (D.ladosRot || []).concat(D.llaves || [], D.cotas || []), preg = rot.find(r => sinDuros(plano(r.texto)) === '?');
    if (!preg) continue;
    assert.match(sinDuros(plano(enun)), /no está a escala/i, `${donde}: falta el aviso`);
    const k = rot.map(r => { const mm = /^(\d+(?:,\d+)?) ?(cm|m|dm)$/.exec(sinDuros(plano(r.texto))); return mm && P[r.de] && P[r.a] ? num(mm[1]) / dist(P[r.de], P[r.a]) : null; }).filter(Boolean);
    if (k.length === 0 || (k.length > 1 && Math.max(...k) / Math.min(...k) > 1.15)) continue;
    const esc = k.reduce((a, b) => a + b) / k.length, v = (sinDuros(plano(resp)).match(/\d+(?:,\d+)?/g) || []).map(num).pop();
    assert.ok(Math.abs(dist(P[preg.de], P[preg.a]) * esc - v) / v > 0.15, `${donde}: ${preg.de}${preg.a} se mide en el dibujo`);
  }
});

test('«Ahora tú»: la correcta rehecha desde el texto (400 semillas por idea); una sola correcta; opciones distintas; con Datos', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = i.ahoraTu.generar(s), t = plano(c.pregunta), r = rehacer(t);
    assert.ok(typeof r === 'string' || Number.isFinite(r), `${i.id} ${s}: no se pudo rehacer «${t}»`);
    const ok = c.opciones.filter(o => esLa(r, o.texto));
    assert.equal(ok.length, 1, `${i.id} ${s}: ${ok.length} opciones valen ${r} en «${t}» (${c.opciones.map(o => o.texto).join(' | ')})`);
    assert.ok(ok[0].correcta, `${i.id} ${s}: la correcta no es ${r} en «${t}»`);
    assert.equal(new Set(c.opciones.map(o => o.texto)).size, c.opciones.length);
    assert.ok(c.opciones.length >= 4 && c.datos && c.datos.length);
  }
});

test('«Así se resuelve»: la respuesta rehecha desde el enunciado (400 semillas por idea); no repite «Ahora tú»', () => {
  for (const i of def.ideas) {
    const ahora = new Set(); for (let s = 0; s < 12; s++) ahora.add(plano(i.ahoraTu.generar(s).pregunta));
    for (let s = 0; s < SEMILLAS; s++) {
      const r = i.resuelve.generar(s), t = plano(r.enunciado), x = rehacer(t), resp = plano(r.respuesta);
      assert.ok(typeof x === 'string' || Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
      assert.ok(esLa(x, resp), `${i.id} ${s}: «${resp}» contra ${x} en «${t}»`);
      if (s < 4) assert.ok(!ahora.has(t), `${i.id} ${s}: repite «Ahora tú»`);
    }
  }
});

test('toda cuenta escrita «a op b = c» de soluciones, pasos, ejemplos, Mira y En el mundo es cierta (400 semillas)', () => {
  const re = /(\d+(?: \d{3})*(?:,\d+)?)\s*([+−·÷])\s*(\d+(?: \d{3})*(?:,\d+)?)\s*=\s*(\d+(?: \d{3})*(?:,\d+)?)/g;
  const revisa = (t, donde) => {
    t = sinDuros(t).replace(/°/g, '').replace(/ (cm²|cm|m²|m|dm|km)\b/g, '');
    for (const m of t.matchAll(re)) {
      const antes = t.slice(Math.max(0, m.index - 3), m.index), despues = t.slice(m.index + m[0].length, m.index + m[0].length + 2);
      if (/[a-zA-Z(+−÷·²√]\s*$/.test(antes) || /^\s*[²(·a-zA-Z+−÷]/.test(despues) || /^\s*[·+−÷]/.test(t.slice(m.index + m[1].length + m[2].length + m[3].length + 4, m.index + m[1].length + m[2].length + m[3].length + 7))) continue;
      const a = num(m[1]), b = num(m[3]), c = num(m[4]), r = { '+': a + b, '−': a - b, '·': a * b, '÷': a / b }[m[2]];
      assert.ok(Math.abs(r - c) < 0.006 * Math.max(1, c / 100), `${donde}: «${m[0]}» es falsa`);
    }
  };
  for (const i of def.ideas) {
    for (let s = 0; s < SEMILLAS; s++) {
      const c = i.ahoraTu.generar(s); revisa(plano(c.solucion.texto) + ' ' + plano(c.solucion.ecuacion || ''), `${i.id} ahora ${s}`);
      const r = i.resuelve.generar(s); for (const p of r.pasos) revisa(plano(p.texto) + ' ' + plano(p.ecuacion || ''), `${i.id} resuelve ${s}`);
    }
    i.ejemplos.forEach((e, k) => e.solucion.forEach(p => revisa(plano(p.texto) + ' ' + plano(p.ecuacion || ''), `${i.id} ejemplo ${k + 1}`)));
    i.mira.pasos.forEach((p, k) => revisa(plano(p.texto) + ' ' + plano(p.ecuacion || ''), `${i.id} mira ${k + 1}`));
    revisa(plano(i.mundo.pregunta.porque), `${i.id} mundo`);
  }
});

test('las respuestas de los ejemplos, rehechas con coordenadas en una muestra de cada idea', () => {
  const r = (i, k) => sinDuros(plano(idea(i).ejemplos[k - 1].respuesta));
  const ultimo = t => (t.match(/\d+(?:,\d+)?/g) || []).map(num).pop();
  // Idea 1: AH = 2 y HC = 8 → BH; tangentes paralelas 3 y 12 → AB = 12 (radio 6).
  const R = 5; assert.ok(casi(Math.sqrt(R * R - (2 - R) ** 2), ultimo(r('triangulo-rectangulo', 1))));
  // Idea 2: a = 5, c = 3, B = 120° → AC = 7.
  const A2 = [3 * Math.cos(2 * Math.PI / 3), 3 * Math.sin(2 * Math.PI / 3)]; assert.ok(casi(dist(A2, [5, 0]), ultimo(r('euclides', 11))));
  // Idea 3: la mediana al lado de 4 en el triángulo 4, 6, 8 → √46.
  const T3 = tri(4, 6, 8); assert.ok(casi(dist(T3.A, [2, 0]) ** 2, 46));
  // Idea 4: 11, 13, 20 → 66.
  const T4 = tri(20, 13, 11); assert.ok(casi(area(T4.A, T4.B, T4.C), ultimo(r('heron', 11))));
  // Idea 6: AB = 15, BC = 20, DA = 7 con AC diámetro → BD = 20.
  const A6 = [0, 0], C6 = [25, 0], xb = (225 - 400 + 625) / 50, B6 = [xb, Math.sqrt(225 - xb * xb)], xd = (49 - 576 + 625) / 50, D6 = [xd, -Math.sqrt(49 - xd * xd)];
  assert.ok(casi(dist(B6, D6), ultimo(r('ptolomeo', 15))));
  void A6; void C6;
});

test('Predice: la correcta rehecha aparte; sus Datos no traen la fórmula ni la respuesta', () => {
  const ok = i => sinDuros(idea(i).predice.opciones.find(o => o.correcta).texto);
  const R = 6.5; assert.ok(casi(Math.sqrt(R * R - (4 - R) ** 2), num(ok('triangulo-rectangulo'))));
  const T2 = tri(20, 12, 18), M = Math.max(ang(T2.A, T2.B, T2.C), ang(T2.B, T2.A, T2.C), ang(T2.C, T2.A, T2.B)); assert.ok(M < 90); assert.match(ok('euclides'), /acutángulo/);
  const T3 = tri(140, 110, 70); assert.ok(casi(dist(T3.A, [70, 0]), num(ok('stewart'))));
  const T4 = tri(14, 15, 13); assert.ok(casi(area(T4.A, T4.B, T4.C), num(ok('heron'))));
  assert.ok(casi(Math.sqrt(10 * 10 - 6 * 6), num(ok('potencia'))));
  for (const i of def.ideas) for (const d of i.predice.datos) assert.ok(!sinDuros(plano(d)).includes(ok(i.id)), `${i.id}: los Datos traen la respuesta`);
});

test('nada que llegue después: ni coordenadas, ni senos ni cosenos, ni áreas de cuadriláteros por fórmula', () => {
  const t = JSON.stringify(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.ejemplos.map(e => [e.enunciado, e.datos, e.solucion])]));
  for (const w of [/coordenadas/, /\bsen\b/, /\bcos\b/, /ley de cosenos/i, /Brahmagupta/]) assert.ok(!w.test(t), String(w));
});

test('la ficha del catálogo pide Puntos notables y lista la práctica nueva', () => {
  const ficha = C.unidades.find(u => u.id === def.unidad);
  assert.deepEqual(ficha.requiere, ['geometria.puntos-notables']);
  assert.equal(ficha.plantillas[0], 'geo-relaciones-metricas');
});

// ---- Auditoría y lector en frío (1 dic 2026; rutinas/auditoria/geometria.relaciones-metricas.md) ----
// Todo lo que lee el alumno, con 60 semillas de «Así se resuelve» y «Ahora tú» por idea.
function textosDelAlumno() {
  const out = [];
  const hojas = x => (Array.isArray(x) && !(x.length && x.every(y => typeof y !== 'object' || (y && (y.v || y.sup || y.frac || y.raiz || y.sub || y.negrita))) && x.some(y => typeof y === 'string')) ? x.flatMap(hojas) : [x]);
  const va = (donde, x) => { if (x !== undefined && x !== null) out.push([donde, hojas(x).filter(y => y !== undefined && y !== null).map(y => plano(y)).join(' | ')]); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => { if (t.texto) va(`${i.id} lee ${k}`, t.texto); });
    va(`${i.id} consigna`, i.juega.consigna); va(`${i.id} voz`, i.ahoraTu.voz);
    va(`${i.id} predice`, [i.predice.pregunta, ...i.predice.datos, ...i.predice.opciones.map(o => [o.texto, o.siFuera || ''])]);
    i.mira.pasos.forEach((p, k) => va(`${i.id} mira ${k}`, [p.texto || '', p.ecuacion || '']));
    va(`${i.id} regla`, [i.regla.texto, i.regla.ecuacion, i.regla.condicion]);
    va(`${i.id} mundo`, [...i.mundo.parrafos.flat().map(x => (typeof x === 'string' ? x : x.linea)), i.mundo.pregunta.texto, ...i.mundo.pregunta.opciones.map(o => [o.texto, o.siFuera || '']), i.mundo.pregunta.porque]);
    i.ejemplos.forEach((e, k) => va(`${i.id} ejemplo ${k + 1}`, [e.enunciado, e.datos || [], (e.alternativas || []).map(plano).join(' / '), (e.solucion || []).map(s => [s.texto, s.ecuacion || '']), e.respuesta]));
    for (let s = 0; s < 60; s++) {
      const r = i.resuelve.generar(s), a = i.ahoraTu.generar(s);
      va(`${i.id} resuelve ${s}`, [r.enunciado, r.datos, r.pasos.map(p => [p.texto, p.ecuacion || '']), r.respuesta]);
      va(`${i.id} ahora tú ${s}`, [a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera || '']), a.solucion.texto, a.solucion.ecuacion || '']);
    }
  }
  return out;
}

test('auditoría: números de cuatro cifras o más con espacio de miles; «Viète» con tilde', () => {
  const mal = [];
  for (const [donde, t] of textosDelAlumno()) {
    const s = sinDuros(t);
    for (const m of s.matchAll(/(?<![\d,.\w])\d{4,}(?!\d)/g)) mal.push(`${donde}: ${m[0]}`);
    if (/Viette/.test(s)) mal.push(`${donde}: Viette`);
  }
  assert.deepEqual(mal, []);
});

test('auditoría: ninguna cuenta metida en un párrafo; las relaciones van en su renglón de ecuación', () => {
  // Una igualdad con una operación a un lado (+, −, ·, ÷, √) dentro del texto de un paso, de Mira o de «Lee».
  const cuenta = /(?:[+−·÷√][^,:;.]*=|=[^,:;.]*[+−·÷√])/;
  const mal = [];
  for (const i of def.ideas) {
    const prosa = [];
    (i.lee.tarjetas || []).forEach((t, k) => t.texto && prosa.push([`lee ${k}`, t.texto]));
    i.mira.pasos.forEach((p, k) => prosa.push([`mira ${k}`, p.texto]));
    prosa.push(['regla', i.regla.texto]);
    i.mundo.parrafos.flat().forEach((x, k) => typeof x === 'string' && prosa.push([`mundo ${k}`, x]));
    i.ejemplos.forEach((e, k) => (e.solucion || []).forEach((s, j) => /^\d|olvida|usa |divide|es el|son las/.test(s.texto) || prosa.push([`ejemplo ${k + 1}.${j}`, s.texto])));
    for (let s = 0; s < 60; s++) {
      i.resuelve.generar(s).pasos.forEach((p, j) => prosa.push([`resuelve ${s}.${j}`, p.texto]));
      prosa.push([`ahora tú ${s}`, i.ahoraTu.generar(s).solucion.texto]);
    }
    for (const [donde, t] of prosa) if (t && cuenta.test(sinDuros(plano(t)))) mal.push(`${i.id} ${donde}: ${sinDuros(plano(t))}`);
  }
  assert.deepEqual([...new Set(mal)], []);
});

test('auditoría: junto() deja espacios duros (antes cambiaba un espacio por otro igual y las cadenas se partían tras «=»)', () => {
  const tan = JSON.stringify(idea('potencia').ejemplos.find(e => e.titulo === 'La tangente común').datos[0]);
  assert.match(tan, /PT² = PA · PB/);
  // Los separadores entre igualdades sí se pueden partir.
  const st = JSON.stringify(idea('stewart').regla.ecuacion);
  assert.match(st, /" {3}· {3}"/);
});

test('auditoría: la mediana va como fracción en sus ecuaciones (no «AC² ÷ 2», que se leía de dos maneras)', () => {
  const ecs = JSON.stringify([idea('stewart').regla.ecuacion, idea('stewart').ejemplos.map(e => (e.solucion || []).map(s => s.ecuacion)), idea('stewart').ejemplos.map(e => e.datos)]);
  assert.ok(!/AC² ÷ 2|AC² ÷ 2/.test(ecs), 'queda «AC² ÷ 2» en una ecuación');
  assert.match(ecs, /"frac":\["AC²","2"\]/);
});

test('auditoría: Herón «Así se resuelve» no usa triángulos rectángulos donde «la altura no se puede medir»', () => {
  for (let s = 0; s < 400; s++) {
    const r = idea('heron').resuelve.generar(s), t = sinDuros(plano(r.enunciado));
    const n = (t.match(/\d+/g) || []).map(Number).slice(0, 3).sort((a, b) => a - b);
    assert.ok(n[0] * n[0] + n[1] * n[1] !== n[2] * n[2], `semilla ${s}: ${t}`);
  }
});

test('auditoría: en «Ahora tú» ningún distractor queda a menos del 2 % de la correcta (13,41 junto a 13,42)', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), c = a.opciones.find(o => o.correcta), vc = num(sinDuros(plano(c.texto)));
    if (!Number.isFinite(vc)) continue;
    for (const o of a.opciones) if (o !== c) { const v = num(sinDuros(plano(o.texto))); assert.ok(!(Math.abs(v - vc) < 0.019 * vc), `${i.id} ${s}: ${c.texto} y ${o.texto}`); }
  }
});

test('auditoría: «En el mundo» con sus fuentes corregidas y las unidades dichas', () => {
  assert.match(sinDuros(plano(idea('potencia').mundo.pregunta.texto)), /5 cm, que es 0,05 m/);
  assert.doesNotMatch(plano(idea('heron').mundo.parrafos.flat().filter(x => typeof x === 'string').join(' ')), /recomiendan|para medir chacras/);
  assert.match(idea('ptolomeo').mundo.fuente, /Courant y Robbins/);
  assert.match(idea('euclides').mundo.fuente, /§4\.4/);
  assert.doesNotMatch(plano(idea('potencia').ahoraTu.voz), /cercano por tramo lejano/);
  // La viga: ABCD es un rectángulo de pie y su diagonal AC es el diámetro (ancho √12, alto √24 con d = 6).
  const F = PO.escena(idea('triangulo-rectangulo').mundo.figura.datos).fig, P = Object.fromEntries(F.puntos.map(q => [q.id, [q.x, q.y]]));
  assert.ok(casi(dist(P.A, P.C), 6) && casi(dist(P.A, P.B), Math.sqrt(12)) && casi(dist(P.B, P.C), Math.sqrt(24)) && casi(P.A[1], P.B[1]) && casi(P.B[0], P.C[0]));
});
