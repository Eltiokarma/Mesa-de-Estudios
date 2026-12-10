// Pruebas de «Simetría» (práctica de geometria.simetria, etapa 15): casos.json (calculados aparte, con un script que no
// usa el generador), un recálculo independiente en 400 problemas por tipo (leyendo el enunciado: reflejos con el pie de
// la perpendicular, medias vueltas con seno y coseno, recorridos mínimos por búsqueda numérica y planos de simetría con
// nucleo/solidos3d.js), fugas, tipos por idea, el recuadro «Datos» en 400 semillas y una sola alternativa que vale.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const S3 = require('../../nucleo/solidos3d.js');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const palabras = x => sinDuros(plano(x)).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const casi = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const num = s => +String(s).replace(/ /g, '').replace('−', '-').replace(',', '.');
const puntos = t => [...t.matchAll(/\((−?\d+(?:,\d+)?(?:; −?\d+(?:,\d+)?)+)\)/g)].map(m => m[1].split('; ').map(num));
const dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
// Reflejo de p en la recta que pasa por a y b: dos veces el pie de la perpendicular, menos p.
const refleja = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), pie = [a[0] + t * d[0], a[1] + t * d[1]]; return [2 * pie[0] - p[0], 2 * pie[1] - p[1]]; };
// Media vuelta de p alrededor de o, girando 180° con coseno y seno.
const mediaVuelta = (p, o) => { const c = Math.cos(Math.PI), s = Math.sin(Math.PI), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + c * x - s * y, o[1] + s * x + c * y]; };
const minimo = (g, lo, hi) => { let a = lo, b = hi; for (let i = 0; i < 200; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (g(m1) < g(m2)) b = m2; else a = m1; } return g((a + b) / 2); };
const SOLIDO = [[/prisma recto de base cuadrada/, 'prisma-4'], [/caja con largo/, 'ortoedro'], [/pirámide regular de base cuadrada/, 'piramide-4'], [/triángulo equilátero/, 'prisma-3'], [/hexágono regular/, 'prisma-6']];

// ---- Camino independiente: desde el enunciado ----
function recalcular(p) {
  const t = sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), k = p._datos.tipo, P = puntos(t);
  const rectas = [...t.matchAll(/([xyz]) = (−?\d+)/g)].map(m => [m[1], num(m[2])]);
  const Ns = (t.replace(/\([^)]*\)/g, '').match(/\d+(?:,\d+)?/g) || []).map(num);
  switch (k) {
    case 'absc': { const h = rectas[0][1]; return refleja(P[0], [h, 0], [h, 1])[0]; }
    case 'distPP': { const y = rectas[0][1]; return dist(P[0], refleja(P[0], [0, y], [1, y])); }
    case 'rio': return minimo(x => dist(P[0], [x, 0]) + dist([x, 0], P[1]), -50, 50);
    case 'ordC': return mediaVuelta(P[0], P[1])[1];
    case 'distC': return dist(P[0], mediaVuelta(P[0], P[1]));
    case 'paral': { const [A, B, O] = P, C = mediaVuelta(A, O), D = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]]; assert.ok(casi(dist(O, B), dist(O, D)), 'O en la mitad de BD'); return D[0] + D[1]; }
    case 'tras': { const d = Ns[0], q = [-7, 3], r = refleja(refleja(q, [0, 0], [0, 1]), [d, 0], [d, 1]); return dist(q, r); }
    case 'ang': { for (let th = 1; th < 90; th++) { const q = [3, 0], r = refleja(refleja(q, [0, 0], [1, 0]), [0, 0], [Math.cos(th * Math.PI / 180), Math.sin(th * Math.PI / 180)]); if (casi(Math.atan2(r[1], r[0]) * 180 / Math.PI, Ns[0], 1e-6)) return th; } return NaN; }
    case 'final': { const [h1, h2] = rectas.map(r => r[1]); return refleja(refleja(P[0], [h1, 0], [h1, 1]), [h2, 0], [h2, 1])[0]; }
    case 'cota': { const c = rectas[0][1], pie = [P[0][0], P[0][1], c]; return 2 * pie[2] - P[0][2]; }
    case 'planos': return S3.planosSimetria(S3.poliedro(SOLIDO.find(([re]) => re.test(t))[1])).length;
    case 'cable': { const [A, B] = P; return minimo(x => minimo(y => dist(A, [x, y, 0]) + dist([x, y, 0], B), -30, 30), -30, 30); }
    default: throw new Error(`tipo sin recálculo: ${k}`);
  }
}

probarGenerador(gen, { recalcular, igual: (a, b) => casi(a, b, 1e-4) });
probarFugas(gen);

test('tipos por idea: las cuatro ideas de la teoría, todos los tipos generan y caen en su idea; niveles 1 a 3', () => {
  const teoria = require('../../contenido/teoria/geometria/simetria.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id), 'las mismas ideas que la teoría');
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set(), niveles = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); niveles.add(p._datos.nivel); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.deepEqual([...niveles].sort(), [1, 2, 3], idea);
  }
});

test('casos.json: cada caso da el enunciado, el valor y el texto esperados (calculados aparte)', () => {
  assert.ok(casos.casos.length >= 15);
  assert.deepEqual([...new Set(casos.casos.map(c => c.opciones.tipo))].sort(), [...gen.TIPOS].sort(), 'todos los tipos');
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.equal(sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), c.enunciado);
    assert.ok(casi(p.respuesta.valor, c.esperado.valor, casos.tolerancia), `${c.opciones.tipo}: ${p.respuesta.valor}`);
    assert.equal(sinDuros(p.alternativas.find(a => a.correcta).texto), c.esperado.texto);
  }
});

test('una sola correcta, ninguna a menos del 2 %, y la respuesta rehecha desde el texto: 400 semillas por tipo', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 400; s++) {
    const p = gen.generar(`t${s}`, { tipo }), r = recalcular(p);
    assert.ok(casi(r, p.respuesta.valor, 1e-4), `${tipo} ${s}: ${r} contra ${p.respuesta.valor}`);
    assert.equal(p.alternativas.filter(a => casi(a.valor, r, 1e-4)).length, 1, `${tipo} ${s}: más de una alternativa vale ${r}`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(Math.abs(a.valor - r) >= 0.019 * r, `${tipo} ${s}: ${a.texto} a menos del 2 %`);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${tipo} ${s}: alternativas repetidas`);
  }
});

test('el recuadro «Datos»: lista de líneas cortas, sin la respuesta, sin consejos ni texto crudo (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length, `semilla ${s}: sin datos`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero halla)/.test(d), `semilla ${s}: consejo «${d}»`);
      assert.ok(!/[_^]/.test(d), `semilla ${s}: «_» o «^» en «${d}»`);
      const c = p.alternativas.find(a => a.correcta).texto;
      assert.ok(!sinDuros(d).includes(`= ${c}`), `semilla ${s}: el dato trae la respuesta «${c}»`);
    }
    const todo = sinDuros([p.enunciado, p.pregunta, ...p.solucion, ...p.alternativas.map(a => a.explicacion || '')].map(plano).join(' '));
    assert.ok(!/undefined|NaN|\[object|− −|\+ −/.test(todo), `semilla ${s}: texto crudo`);
  }
});

test('igualdades escritas: toda cuenta «2 · a − b = c» de la solución es cierta (400 semillas)', () => {
  const re = /2 · (\d+) − (\(−\d+\)|\d+) = (−?\d+)/g;
  for (let s = 0; s < 400; s++) {
    const t = sinDuros(gen.generar(s).solucion.map(plano).join(' '));
    for (const m of t.matchAll(re)) assert.equal(2 * num(m[1]) - num(m[2].replace(/[()]/g, '')), num(m[3]), `semilla ${s}: «${m[0]}»`);
  }
});
