// Pruebas de «Polígonos regulares» (práctica de geometria.poligonos-regulares, etapa 11): casos.json (calculados aparte,
// con un script que no usa el generador), un recálculo independiente en 400 problemas por tipo (polígonos armados con
// coordenadas, girando vértices; bisección y cruce de rectas, leyendo el enunciado), fugas, tipos por idea, el recuadro
// «Datos» en 400 semillas, igualdades escritas y una sola alternativa que vale.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const palabras = x => sinDuros(plano(x)).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const casi = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const num = s => +String(s).replace(/ /g, '').replace(',', '.');
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const ang = (V, P, Q) => { const u = [P[0] - V[0], P[1] - V[1]], w = [Q[0] - V[0], Q[1] - V[1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)))) * 180 / Math.PI; };
const biseccion = (g, lo, hi) => { let a = lo, b = hi, ga = g(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2, gm = g(m); if ((gm > 0) === (ga > 0)) { a = m; ga = gm; } else b = m; } return (a + b) / 2; };
// Polígono regular inscrito en el radio R, girando cada vértice una vuelta entre n.
function poli(n, R) { const c = Math.cos(2 * Math.PI / n), s = Math.sin(2 * Math.PI / n), V = [[R, 0]]; for (let k = 1; k < n; k++) { const [x, y] = V[k - 1]; V.push([x * c - y * s, x * s + y * c]); } return V; }
const ladoP = (n, R) => { const V = poli(n, R); return dist(V[0], V[1]); };
const apoP = (n, R) => { const V = poli(n, R); return Math.hypot((V[0][0] + V[1][0]) / 2, (V[0][1] + V[1][1]) / 2); };
const radioDeLado = (n, l) => biseccion(R => ladoP(n, R) - l, 1e-6, 1e4);
const areaP = V => Math.abs(V.reduce((s, p, k) => { const q = V[(k + 1) % V.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const cruce = (A, B, C, D) => { const den = (A[0] - B[0]) * (C[1] - D[1]) - (A[1] - B[1]) * (C[0] - D[0]), t = ((A[0] - C[0]) * (C[1] - D[1]) - (A[1] - C[1]) * (C[0] - D[0])) / den; return [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]; };
const N = { triángulo: 3, cuadrado: 4, pentágono: 5, hexágono: 6, heptágono: 7, octógono: 8, eneágono: 9, decágono: 10, dodecágono: 12 };
const valRad = t => { const m = /(\d+(?:,\d+)?)?√(\d+)/.exec(t); return m ? (m[1] ? num(m[1]) : 1) * Math.sqrt(+m[2]) : num(t); };

// ---- Camino independiente: desde el enunciado ----
function recalcular(p) {
  const t = sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), k = p._datos.tipo, Ns = (t.match(/\d+(?:,\d+)?/g) || []).map(num);
  const nn = (t.match(/triángulo|cuadrado|pentágono|hexágono|heptágono|octógono|eneágono|decágono|dodecágono/g) || []).map(x => N[x]);
  switch (k) {
    case 'central': { const V = poli(Ns[0], 1); return ang([0, 0], V[0], V[1]); }
    case 'lados': { for (let n = 3; n < 400; n++) { const V = poli(n, 1); if (casi(ang(V[1], V[0], V[2]), Ns[0])) return n; } return NaN; }
    case 'base': { const V = poli(Ns[0], 1); return ang(V[0], [0, 0], V[1]); }
    case 'mas': { const [kk, d] = Ns; for (let n = 3; n < 400; n++) if (casi(ang([0, 0], ...poli(n, 1).slice(0, 2)) - ang([0, 0], ...poli(n + kk, 1).slice(0, 2)), d)) return n; return NaN; }
    case 'apotema': { const [R, l] = Ns; return biseccion(y => Math.hypot(l / 2, y) - R, 0, R); }
    case 'area': { const [l, a] = Ns; return nn[0] * areaP([[0, 0], [-l / 2, -a], [l / 2, -a]]); }
    case 'radio': { const [l, a] = Ns; return dist([0, 0], [l / 2, a]); }
    case 'areaR': { const [R, l] = Ns, a = Math.round(biseccion(y => Math.hypot(l / 2, y) - R, 0, R) * 100) / 100; return nn[0] * areaP([[0, 0], [-l / 2, -a], [l / 2, -a]]); }
    case 'lado3': return ladoP(nn[0], Ns[0]);
    case 'apo3': return apoP(nn[0], Ns[0]);
    case 'radio3': return radioDeLado(nn[0], valRad(/lado ([\d,]*√?\d+)/.exec(t)[1]));
    case 'dos3': { const R = radioDeLado(nn[0], valRad(/lado ([\d,]*√?\d+)/.exec(t)[1])); return ladoP(nn[1], R); }
    case 'oct': return ladoP(8, Ns[0]);
    case 'doce': return ladoP(12, Ns[0]);
    case 'gen2n': { const [R, a] = Ns, x = biseccion(z => Math.hypot(z, a) - R, 0, R); return dist([x, a], [0, R]); }
    case 'per12': return 12 * ladoP(12, Ns[0]);
    case 'mayor': { const L = Ns[0]; return biseccion(z => L / z - z / (L - z), L / 2, L - 1e-9); }
    case 'diag': { const V = poli(5, radioDeLado(5, Ns[0])); return dist(V[0], V[2]); }
    case 'dec': return ladoP(10, Ns[0]);
    case 'estrella': { const [A, B, C, , E] = poli(5, radioDeLado(5, Ns[0])); return dist(A, cruce(A, C, B, E)); }
    default: throw new Error(`tipo sin recálculo: ${k}`);
  }
}

probarGenerador(gen, { recalcular, igual: (a, b) => casi(a, b, 0.006) });
probarFugas(gen);

test('tipos por idea: las cinco ideas de la teoría, todos los tipos generan y caen en su idea; niveles 1 a 3', () => {
  const teoria = require('../../contenido/teoria/geometria/poligonos-regulares.js');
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
      assert.ok(!/[_^]/.test(d), `semilla ${s}: «_» o «^» en «${d}»`);
      const c = p.alternativas.find(a => a.correcta).texto;
      assert.ok(!sinDuros(d).includes(`= ${c}`), `semilla ${s}: el dato trae la respuesta «${c}»`);
    }
  }
});

test('igualdades escritas: toda cuenta «a op b = c» de la solución es cierta (400 semillas)', () => {
  const re = /(\d+(?: \d{3})*(?:,\d+)?)\s*([+−·÷])\s*(\d+(?: \d{3})*(?:,\d+)?)\s*=\s*(\d+(?: \d{3})*(?:,\d+)?)/g;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), t = sinDuros(p.solucion.map(plano).join(' ')).replace(/°/g, '');
    for (const m of t.matchAll(re)) {
      const antes = t.slice(Math.max(0, m.index - 3), m.index), despues = t.slice(m.index + m[0].length, m.index + m[0].length + 2);
      if (/[a-zA-Z(+−÷·²√]\s*$/.test(antes) || /^\s*[·+−÷(a-zA-Z²√]/.test(despues)) continue;
      const a = num(m[1]), b = num(m[3]), c = num(m[4]), r = { '+': a + b, '−': a - b, '·': a * b, '÷': a / b }[m[2]];
      assert.ok(Math.abs(r - c) < 0.006, `semilla ${s}: «${m[0]}» es falsa`);
    }
  }
});
