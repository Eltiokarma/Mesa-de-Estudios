// Pruebas de «Áreas de triángulos y cuadriláteros» (práctica de geometria.areas-poligonales, etapa 12): casos.json
// (calculados aparte, con un script que no usa el generador), un recálculo independiente en 400 problemas por tipo
// (figuras armadas con coordenadas y áreas por la fórmula del cordón, leyendo el enunciado), fugas, tipos por idea, el
// recuadro «Datos» en 400 semillas, igualdades escritas y una sola alternativa que vale.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const palabras = x => sinDuros(plano(x)).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const casi = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const num = s => +String(s).replace(/ /g, '').replace(',', '.');
const area = V => Math.abs(V.reduce((s, p, k) => { const q = V[(k + 1) % V.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const distRecta = (P, A, B) => Math.abs((B[0] - A[0]) * (A[1] - P[1]) - (A[0] - P[0]) * (B[1] - A[1])) / Math.hypot(B[0] - A[0], B[1] - A[1]);
const enT = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
const cruce = (A, B, C, D) => { const den = (A[0] - B[0]) * (C[1] - D[1]) - (A[1] - B[1]) * (C[0] - D[0]), t = ((A[0] - C[0]) * (C[1] - D[1]) - (A[1] - C[1]) * (C[0] - D[0])) / den; return [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]; };
const biseccion = (g, lo, hi) => { let a = lo, b = hi, ga = g(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2, gm = g(m); if ((gm > 0) === (ga > 0)) { a = m; ga = gm; } else b = m; } return (a + b) / 2; };
const pie = (L, h) => biseccion(x => Math.hypot(x, h) - L, 0, L);
const tri = S => ({ A: [0.37, 2 * S], B: [0, 0], C: [1, 0] });

// ---- Camino independiente: desde el enunciado ----
function recalcular(p) {
  const t = sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), k = p._datos.tipo, N = (t.match(/\d+(?: \d{3})*(?:,\d+)?/g) || []).map(num);
  switch (k) {
    case 'base': { const [b, L, h] = N; return area([[pie(L, h), h], [0, 0], [b, 0]]); }
    case 'fuera': { const [b, L, p2, h] = N; assert.ok(casi(Math.hypot(p2, h), L)); return area([[-p2, h], [0, 0], [b, 0]]); }
    case 'otra': { const [b, L, h] = N; return distRecta([b, 0], [0, 0], [pie(L, h), h]); }
    case 'treinta': { const L = N[0]; return area([[0, 0], [L, 0], [L * Math.cos(Math.PI / 6), L * Math.sin(Math.PI / 6)]]); }
    case 'cev': { const [S, p2, q] = N, T = tri(S); return area([T.A, T.B, enT(T.B, T.C, p2 / (p2 + q))]); }
    case 'total': { const [p2, q, X] = N, T = tri(1); return X / area([T.A, T.B, enT(T.B, T.C, p2 / (p2 + q))]); }
    case 'cadena': { const T = tri(N[0]), M = enT(T.B, T.C, 0.5), Nn = enT(T.A, T.B, 0.5); return area([T.B, M, Nn]); }
    case 'punto': { const [S, p2, q, a, b] = N, T = tri(S), D = enT(T.B, T.C, p2 / (p2 + q)), E = enT(T.A, D, a / (a + b)); return area([E, D, T.C]); }
    case 'par': { const [b, L, h] = N, x = pie(L, h); return area([[0, 0], [b, 0], [b + x, h], [x, h]]); }
    case 'rombo': { const [p2, q] = N; return area([[-p2 / 2, 0], [0, -q / 2], [p2 / 2, 0], [0, q / 2]]); }
    case 'romboL': { const [L, d] = N, q = biseccion(y => Math.hypot(d / 2, y) - L, 0, L); return area([[-d / 2, 0], [0, -q], [d / 2, 0], [0, q]]); }
    case 'par30': { const [a, b] = N, D = [b * Math.cos(Math.PI / 6), b * Math.sin(Math.PI / 6)]; return area([[0, 0], [a, 0], [a + D[0], D[1]], D]); }
    case 'trap': { const [B, b, h] = N; return area([[0, 0], [B, 0], [1 + b, h], [1, h]]); }
    case 'trapH': { const [S, B, b] = N; return biseccion(h => area([[0, 0], [B, 0], [1 + b, h], [1, h]]) - S, 0, 1e4); }
    case 'diag': { const [p2, q] = N; return area([[0, 0], [p2 * 0.3, -q * 0.35], [p2, 0], [p2 * 0.3, q * 0.65]]); }
    case 'trapIso': { const [B, b, L] = N, e = (B - b) / 2, h = biseccion(y => Math.hypot(e, y) - L, 0, L); return area([[0, 0], [B, 0], [e + b, h], [e, h]]); }
    case 'pdentro': { const [S, a] = N, Q = [[0, 0], [10, 0], [13, S / 10], [3, S / 10]], P = [6, 2 * a / 10]; return area([P, Q[2], Q[3]]); }
    case 'varignon': { const Q = [[0, 0], [7, 1], [6, 5], [1, 4]], M = Q.map((p2, j) => enT(p2, Q[(j + 1) % 4], 0.5)); return N[0] * area(M) / area(Q); }
    case 'cuatro': { const [a, b, c] = N, H = 2 * (a + c), P = [1 - 2 * b / H, 2 * a]; return area([P, [0, H], [0, 0]]); }
    case 'trapLat': { const [T, u] = N, c = T / u - 1, H = 2 * T, A = [0, H], D = [1, H], B = [-(c - 1) / 2, 0], C = [1 + (c - 1) / 2, 0], O = cruce(A, C, B, D); return area([D, O, C]); }
    default: throw new Error(`tipo sin recálculo: ${k}`);
  }
}

probarGenerador(gen, { recalcular, igual: (a, b) => casi(a, b, 0.006) });
probarFugas(gen);

test('tipos por idea: las cinco ideas de la teoría, todos los tipos generan y caen en su idea; niveles 1 a 3', () => {
  const teoria = require('../../contenido/teoria/geometria/areas-poligonales.js');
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
    assert.equal(sinDuros(p.alternativas.find(a => a.correcta).texto), c.esperado.texto);
  }
});

test('una sola correcta, ninguna a menos del 2 %, y la respuesta rehecha desde el texto: 400 semillas por tipo', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 400; s++) {
    const p = gen.generar(`t${s}`, { tipo }), r = recalcular(p), tol = Math.max(0.006, 0.003 * r);
    assert.ok(casi(r, p.respuesta.valor, tol), `${tipo} ${s}: ${r} contra ${p.respuesta.valor}`);
    assert.equal(p.alternativas.filter(a => casi(a.valor, r, tol)).length, 1, `${tipo} ${s}: más de una alternativa vale ${r}`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(Math.abs(a.valor - r) >= 0.019 * r, `${tipo} ${s}: ${a.texto} a menos del 2 %`);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${tipo} ${s}: alternativas repetidas`);
  }
});

test('el recuadro «Datos»: lista de líneas cortas, sin la respuesta, sin consejos (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length, `semilla ${s}: sin datos`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      assert.ok(!/[\^]/.test(d), `semilla ${s}: «^» en «${d}»`);
      const c = p.alternativas.find(a => a.correcta).texto;
      assert.ok(!sinDuros(d).includes(`= ${c}`), `semilla ${s}: el dato trae la respuesta «${c}»`);
    }
  }
});

test('igualdades escritas: toda cuenta «a op b = c» de la solución es cierta (400 semillas)', () => {
  const re = /(\d+(?: \d{3})*(?:,\d+)?)\s*([+−·÷])\s*(\d+(?: \d{3})*(?:,\d+)?)\s*=\s*(\d+(?: \d{3})*(?:,\d+)?)/g;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), t = sinDuros(p.solucion.map(plano).join(' '));
    for (const m of t.matchAll(re)) {
      const antes = t.slice(Math.max(0, m.index - 3), m.index), despues = t.slice(m.index + m[0].length, m.index + m[0].length + 2);
      if (/[a-zA-Z(+−÷·²√]\s*$/.test(antes) || /^\s*[·+−÷(a-zA-Z²√]/.test(despues)) continue;
      const a = num(m[1]), b = num(m[3]), c = num(m[4]), r = { '+': a + b, '−': a - b, '·': a * b, '÷': a / b }[m[2]];
      assert.ok(Math.abs(r - c) < 0.006, `semilla ${s}: «${m[0]}» es falsa`);
    }
  }
});
