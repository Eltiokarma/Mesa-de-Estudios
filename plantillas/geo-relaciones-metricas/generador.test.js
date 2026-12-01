// Pruebas de «Relaciones métricas» (práctica de geometria.relaciones-metricas, etapa 10): casos.json (calculados aparte,
// con un script que no usa el generador), un recálculo independiente en 400 problemas por tipo (con coordenadas,
// circunferencias armadas aparte y búsqueda numérica, leyendo el enunciado), fugas, tipos por idea, el recuadro «Datos»
// en 400 semillas, igualdades escritas y explicaciones que dan su valor.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const sinDuros = t => String(t).replace(/[ \u00a0\u202f]/g, ' ');
const palabras = x => sinDuros(plano(x)).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const casi = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const num = s => +String(s).replace(/ /g, '').replace(',', '.');
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const area = (P, Q, R) => Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2;
const biseccion = (g, lo, hi) => { let a = lo, b = hi, ga = g(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2, gm = g(m); if ((gm > 0) === (ga > 0)) { a = m; ga = gm; } else b = m; } return (a + b) / 2; };
// Triángulo con B(0, 0), C(a, 0) y A arriba, con AB = c y AC = b.
const tri = (a, b, c) => { const x = (c * c - b * b + a * a) / (2 * a); return { B: [0, 0], C: [a, 0], A: [x, Math.sqrt(Math.max(0, c * c - x * x))] }; };
function circ(P, Q, R) {
  const D = 2 * (P[0] * (Q[1] - R[1]) + Q[0] * (R[1] - P[1]) + R[0] * (P[1] - Q[1])), n2 = p => p[0] ** 2 + p[1] ** 2;
  const O = [(n2(P) * (Q[1] - R[1]) + n2(Q) * (R[1] - P[1]) + n2(R) * (P[1] - Q[1])) / D, (n2(P) * (R[0] - Q[0]) + n2(Q) * (P[0] - R[0]) + n2(R) * (Q[0] - P[0])) / D];
  return { O, r: dist(O, P) };
}
const cortesRecta = (P, u, O, r) => { const w = [P[0] - O[0], P[1] - O[1]], b = w[0] * u[0] + w[1] * u[1], c = w[0] ** 2 + w[1] ** 2 - r * r, d = Math.sqrt(b * b - c); return [-b - d, -b + d]; };
const rect = (m, n) => { const R = (m + n) / 2; return { A: [0, 0], C: [m + n, 0], B: [m, Math.sqrt(R * R - (m - R) ** 2)] }; };

// ---- Camino independiente: desde el enunciado ----
function recalcular(p) {
  const t = sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), k = p._datos.tipo, N = (t.match(/\d+(?:,\d+)?/g) || []).map(num);
  switch (k) {
    case 'altura': { const T = rect(N[0], N[1]); return T.B[1]; }
    case 'cateto': { const T = rect(N[0], N[1]); return dist(T.A, T.B); }
    case 'proyeccion': { const h = N[0], m = N[1]; return biseccion(n => { const T = rect(m, n); return T.B[1] - h; }, 1e-6, 1e4); }
    case 'semicirculo': { const T = rect(N[1], N[0] - N[1]); return dist(T.A, T.B); }
    case 'marlen': { const [pa, pb, pc] = N, lo = Math.max(0, pb * pb - pa * pa), hi = Math.min(pb * pb, pc * pc); assert.ok(lo < hi, 'existe un punto interior');
      const x2 = Math.sqrt((lo + hi) / 2), x1 = Math.sqrt(x2 * x2 + pa * pa - pb * pb), y2 = Math.sqrt(pb * pb - x2 * x2), y1 = Math.sqrt(pc * pc - x2 * x2);
      const P = [0, 0], A = [-x1, y2], B = [x2, y2], C = [x2, -y1], D = [-x1, -y1];
      assert.ok(casi(dist(P, A), pa) && casi(dist(P, B), pb) && casi(dist(P, C), pc), 'el rectángulo armado');
      return dist(P, D); }
    case 'agudo': case 'obtuso': { const [a, c, m] = [N[0], N[1], N[2]], s = k === 'agudo' ? 1 : -1, A = [s * m, Math.sqrt(c * c - m * m)]; return dist(A, [a, 0]); }
    case 'proyEu': { const T = tri(N[0], N[2], N[1]); return Math.abs(T.A[0]); }
    case 'alturaEu': { const T = tri(N[0], N[2], N[1]); return T.A[1]; }
    case 'mediana': { const T = tri(N[2], N[1], N[0]); return dist(T.A, [N[2] / 2, 0]); }
    case 'ladoMediana': { const [ba, ac, bm] = N; return biseccion(bc => dist(tri(ac, bc, ba).A, [ac / 2, 0]) - bm, Math.abs(ac - ba) + 1e-6, ac + ba - 1e-6); }
    case 'bisectriz': { const [ba, bc, ac] = N, T = tri(ac, bc, ba), u = P => [(P[0] - T.A[0]) / dist(P, T.A), (P[1] - T.A[1]) / dist(P, T.A)], w = [u(T.B)[0] + u(T.C)[0], u(T.B)[1] + u(T.C)[1]], s = -T.A[1] / w[1]; return dist(T.A, [T.A[0] + s * w[0], 0]); }
    case 'paralelogramo': { const [p, q, d] = N, T = tri(d, q, p), D = [T.B[0] + T.C[0] - T.A[0], T.B[1] + T.C[1] - T.A[1]]; return dist(T.A, D); }
    case 'area': { const T = tri(N[0], N[1], N[2]); return area(T.A, T.B, T.C); }
    case 'alturaH': { const [a, b, c, L] = N, T = tri(a, b, c), S = area(T.A, T.B, T.C); return 2 * S / L; }
    case 'escala': { const T = tri(N[N.length - 3], N[N.length - 2], N[N.length - 1]); return area(T.A, T.B, T.C); }
    case 'inradio': { const [a, b, c] = N, T = tri(a, b, c), bis = (V, P, Q) => [(P[0] - V[0]) / dist(V, P) + (Q[0] - V[0]) / dist(V, Q), (P[1] - V[1]) / dist(V, P) + (Q[1] - V[1]) / dist(V, Q)];
      const ub = bis(T.B, T.A, T.C), uc = bis(T.C, T.A, T.B), s = T.C[0] / (ub[0] - uc[0] * ub[1] / uc[1]); return s * ub[1]; }
    case 'cuerdas': { const [a, b, c] = N, A = [-a, 0], B = [b, 0], { O, r } = circ(A, B, [(b - a) / 2, 2 + (a + b) / 3]), [l1, l2] = cortesRecta([0, 0], [Math.cos(1.1), Math.sin(1.1)], O, r); return Math.abs(l1 * l2) / c; }
    case 'tangente': { const [pa, ab] = N, r = ab / 2, OP = pa + r; return Math.sqrt(OP * OP - r * r); }
    case 'secantes': { const [pa, ab, pc] = N, K = pa * (pa + ab), r = 10 * (pa + ab + K / pc), OP = Math.sqrt(K + r * r), P = [-OP, 0];
      assert.ok(pc < Math.sqrt(K));
      const g = biseccion(x => cortesRecta(P, [Math.cos(x), Math.sin(x)], [0, 0], r)[0] - pc, 0, Math.asin(r / OP) - 1e-9); return cortesRecta(P, [Math.cos(g), Math.sin(g)], [0, 0], r)[1]; }
    case 'cuerdaX': { const kk = N[0], pc = N[1], pd = N[2], x = biseccion(z => z * (z + kk) - pc * pd, 0, 1000); return 2 * x + kk; }
    case 'arco': { const [pa, pb] = N, A = [0, 1], B = [-Math.sin(2 * Math.PI / 3), Math.cos(2 * Math.PI / 3)], C = [Math.sin(2 * Math.PI / 3), Math.cos(2 * Math.PI / 3)], P = g => [Math.sin(g), Math.cos(g)];
      const g = biseccion(x => dist(P(x), A) / dist(P(x), B) - pa / pb, 2 * Math.PI / 3 + 1e-7, 4 * Math.PI / 3 - 1e-7); return pa / dist(P(g), A) * dist(P(g), C); }
    case 'trapecio': { const [B, b, l] = N, h = Math.sqrt(l * l - ((B - b) / 2) ** 2); return dist([0, 0], [(B + b) / 2, h]); }
    case 'diagonal': { const [ab, bc, cd, da, ac] = N, xb = (ab * ab - bc * bc + ac * ac) / (2 * ac), Bp = [xb, Math.sqrt(ab * ab - xb * xb)], xd = (da * da - cd * cd + ac * ac) / (2 * ac), Dp = [xd, -Math.sqrt(da * da - xd * xd)];
      const { O, r } = circ([0, 0], Bp, [ac, 0]); assert.ok(casi(dist(O, Dp), r), 'D en la circunferencia'); return dist(Bp, Dp); }
    case 'viette': { const [ab, bc, cd, da] = N;
      const arma = ac => { const xb = (ab * ab - bc * bc + ac * ac) / (2 * ac), Bp = [xb, Math.sqrt(ab * ab - xb * xb)], xd = (da * da - cd * cd + ac * ac) / (2 * ac), Dp = [xd, -Math.sqrt(da * da - xd * xd)], { O, r } = circ([0, 0], Bp, [ac, 0]); return { Bp, Dp, g: dist(O, Dp) - r }; };
      const ac = biseccion(x => arma(x).g, Math.max(Math.abs(ab - bc), Math.abs(cd - da)) + 1e-6, Math.min(ab + bc, cd + da) - 1e-6), X = arma(ac); return ac / dist(X.Bp, X.Dp); }
    default: return NaN;
  }
}

probarGenerador(gen, { recalcular, igual: (a, b) => casi(a, b, 0.006) });
probarFugas(gen);

test('tipos por idea: las seis ideas de la teoría, todos los tipos generan y caen en su idea; niveles 1 a 3', () => {
  const teoria = require('../../contenido/teoria/geometria/relaciones-metricas.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id), 'las mismas ideas que la teoría');
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
  }
  const niveles = new Set(); for (let s = 0; s < 400; s++) niveles.add(gen.generar(s)._datos.nivel);
  assert.deepEqual([...niveles].sort(), [1, 2, 3]);
});

test('casos.json: cada caso da el enunciado, el valor y el texto esperados (calculados aparte)', () => {
  assert.equal(casos.casos.length, gen.TIPOS.length);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.equal(sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), c.enunciado);
    assert.ok(casi(p.respuesta.valor, c.esperado.valor, casos.tolerancia), `${c.opciones.tipo}: ${p.respuesta.valor}`);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  }
});

test('una sola correcta y la respuesta rehecha desde el texto: 400 semillas por tipo', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 400; s++) {
    const p = gen.generar(`t${s}`, { tipo }), r = recalcular(p);
    assert.ok(casi(r, p.respuesta.valor, 0.006), `${tipo} ${s}: ${r} contra ${p.respuesta.valor}`);
    const iguales = p.alternativas.filter(a => casi(a.valor, r, 0.006));
    assert.equal(iguales.length, 1, `${tipo} ${s}: ${iguales.length} alternativas valen ${r}`);
  }
});

test('el recuadro «Datos»: lista de líneas cortas, sin la respuesta, sin consejos (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length, `semilla ${s}: sin datos`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      const c = p.alternativas.find(a => a.correcta).texto;
      assert.ok(!sinDuros(d).includes(`= ${c}`), `semilla ${s}: el dato trae la respuesta «${c}»`);
    }
  }
});

test('igualdades escritas: toda cuenta «a op b = c» de la solución es cierta (400 semillas)', () => {
  const re = /(\d+(?:,\d+)?)\s*([+−·÷])\s*(\d+(?:,\d+)?)\s*=\s*(\d+(?:,\d+)?)/g;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), t = sinDuros(p.solucion.map(plano).join(' ')).replace(/°/g, '');
    for (const m of t.matchAll(re)) {
      const antes = t.slice(Math.max(0, m.index - 3), m.index), despues = t.slice(m.index + m[0].length, m.index + m[0].length + 2);
      if (/[a-zA-Z(+−÷·²]\s*$/.test(antes) || /^\s*[·+−÷(a-zA-Z²]/.test(despues)) continue;
      const a = num(m[1]), b = num(m[3]), c = num(m[4]), r = { '+': a + b, '−': a - b, '·': a * b, '÷': a / b }[m[2]];
      assert.ok(Math.abs(r - c) < 0.006, `semilla ${s}: «${m[0]}» es falsa`);
    }
  }
});

test('las explicaciones que empiezan con un número dan el valor de su alternativa (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const m = /^(\d+(?:,\d+)?)\s*(?:cm²?)(?!\s*[+−·])/.exec(a.error.explicacion);
      if (m) assert.ok(casi(num(m[1]), a.valor, 0.006), `semilla ${s}: «${a.error.explicacion}» con la alternativa ${a.texto}`);
    }
  }
});
