// Pruebas de «Geometría analítica» (práctica): casos.json, un recálculo por otro camino en 600 problemas y en 400
// semillas por idea (se tantea con números en vez de despejar; la distancia a una recta se busca recorriéndola, y el foco, comparando
// distancias en puntos de la curva), fugas, los tipos por idea, los colores, el
// recuadro «Datos», el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio ----
const lee = p => plano(p.enunciado).replace(/(\d) (?=\d{3})/g, '$1');   // «1 156» se lee 1156
const num = t => +String(t).replace(/ (km|m)$/g, '').replace(/−/g, '-').replace(',', '.');
const busca = (cond, lo = -400, hi = 400, div = 1) => { const l = []; for (let i = lo * div; i <= hi * div; i++) if (cond(i / div)) l.push(i / div); if (l.length !== 1) throw new Error(`${l.length} soluciones`); return l[0]; };
const n2 = z => String(Math.round(z * 100) / 100).replace('-', '−').replace('.', ',');
const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), cero = z => Math.abs(z) < 1e-7;
// La menor distancia de un punto a una recta, sin la fórmula: búsqueda ternaria sobre la recta.
function aLaRecta(A, B, C, P) {
  const o = B ? [0, -C / B] : [-C / A, 0], d = u => L(P, [o[0] + B * u, o[1] - A * u]);
  let a = -1000, b = 1000; for (let i = 0; i < 300; i++) { const m = a + (b - a) / 3, n = b - (b - a) / 3; if (d(m) < d(n)) b = n; else a = m; }
  return Math.round(d((a + b) / 2) * 1e4) / 1e4;
}
const opcion = (p, cond) => { const l = p.alternativas.filter(a => cond(a.texto)); if (l.length !== 1) throw new Error(`${p._datos.tipo}: ${l.length} cumplen`); return l[0].texto; };
const pares = t => [...t.matchAll(/\((−?[\d,]+); (−?[\d,]+)\)/g)].map(m => [num(m[1]), num(m[2])]);
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'tramo': return busca(z => z > 0 && z * z === (d.A[0] - d.B[0]) ** 2 + (d.A[1] - d.B[1]) ** 2);
    case 'fraccion': return opcion(p, t => { const [q] = pares(t); return cero(L(d.A, q) + L(q, d.B) - L(d.A, d.B)) && cero(L(d.A, q) * d.n - L(d.A, d.B) * d.k); });
    case 'coordenada': return busca(x => (d.der ? x > d.a : x < d.a) && (x - d.a) ** 2 + (d.y - d.b) ** 2 === d.d ** 2);
    case 'pendiente': return busca(m => d.A[1] + m * (d.B[0] - d.A[0]) === d.B[1]);
    case 'alineados': return busca(k => (d.B[0] - d.A[0]) * (k - d.A[1]) === (d.X - d.A[0]) * (d.B[1] - d.A[1]));
    case 'triangulo-ejes': { const x = busca(z => d.A * z + d.C === 0), y = busca(z => d.B * z + d.C === 0); return Math.abs(x * y) / 2; }
    case 'a-recta': return aLaRecta(d.A, d.B, d.C, [d.x, d.y]);
    case 'paralelas': return aLaRecta(d.A, d.B, d.C2, [0, -d.C1 / d.B]);
    case 'area': return Math.round(d.L * aLaRecta(d.A, d.B, d.C, [d.x, d.y]) * 50) / 100;
    // Se lee la ecuación del enunciado y se prueban cuatro puntos de cada circunferencia propuesta.
    case 'leer': { const m = lee(p).match(/\(x ([+−]) (\d+)\)² \+ \(y ([+−]) (\d+)\)² = (\d+)/), s = q => (q === '+' ? 1 : -1), F = (x, y) => (x + s(m[1]) * +m[2]) ** 2 + (y + s(m[3]) * +m[4]) ** 2 - +m[5];
      return opcion(p, t => { const [c] = pares(t), r = num(t.split(' y ')[1]); return [[1, 0], [0, 1], [-1, 0], [0, -1]].every(([a, b]) => cero(F(c[0] + a * r, c[1] + b * r))); }); }
    case 'radio-general': { const c = [busca(x => 2 * x + d.D === 0), busca(y => 2 * y + d.E === 0)]; return busca(r => r > 0 && (c[0] + r) ** 2 + c[1] ** 2 + d.D * (c[0] + r) + d.E * c[1] + d.q === 0); }
    case 'tangente': return busca(t => t > 0 && t * t + d.r * d.r === (d.X[0] - d.h) ** 2 + (d.X[1] - d.k) ** 2);
    // El foco se busca probando que dos puntos de la curva queden tan lejos de él como de la directriz.
    case 'foco-directriz': { const n = num(lee(p).match(/x² = ([\d,]+)y/)[1]); return 2 * busca(q => q > 0 && [1, 3].every(x => cero(L([x, x * x / n], [0, q]) - (x * x / n + q))), 0, 60, 4); }
    case 'directriz': { const F = [d.h, d.k + d.p]; return opcion(p, t => /^y/.test(t) && [1, 3, -4].every(u => { const q = [d.h + u, d.k + u * u / (4 * d.p)]; return cero(L(q, F) - Math.abs(q[1] - num(t.slice(4)))); })); }
    case 'hondo': return busca(z => z > 0 && cero(L([d.w, z], [0, d.p]) - (z + d.p)), 0, 60, 100);
    case 'suma': case 'focal': { const m = lee(p).match(/x²\/(\d+) \+ y²\/(\d+)/), u = Math.sqrt(+m[1]), w = Math.sqrt(+m[2]), M = Math.max(u, w);
      const punto = t => (u > w ? [u * Math.cos(t), w * Math.sin(t)] : [w * Math.cos(t), u * Math.sin(t)]), S = (c, t) => L(punto(t), [c, 0]) + L(punto(t), [-c, 0]);
      let lo = 0, hi = M; for (let i = 0; i < 80; i++) { const c = (lo + hi) / 2; if (S(c, Math.PI / 2) < S(c, 0)) lo = c; else hi = c; } return Math.round((d.tipo === 'focal' ? 2 * lo : S(lo, 1)) * 1e6) / 1e6; }
    case 'ecuacion': return opcion(p, t => { const m = t.replace(/(\d) (?=\d{3})/g, '$1').match(/x²\/(\d+) \+ y²\/(\d+)/), A = +m[1], B = +m[2]; return A > B && 4 * A === num(lee(p).match(/horizontal de (\d+)/)[1]) ** 2 && cero((A - B) / A - (d.e[0] / d.e[1]) ** 2); });
    default: throw new Error(d.tipo);
  }
}
const igual = (e, valorG) => (typeof e === 'number' ? Math.abs(e - (typeof valorG === 'number' ? valorG : num(valorG))) < 1e-9 : e === String(valorG));
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), V = esperado(p);
    const ok = p.alternativas.filter(a => igual(V, a.texto));
    assert.equal(ok.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)} → ${p.alternativas.map(a => a.texto).join(' / ')}`);
    assert.ok(ok[0].correcta, `${p._datos.tipo} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.ok(n >= 2400);
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las seis ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con nivel 1 y nivel 3', () => {
  const teoria = require('../../contenido/teoria/geometria/geometria-analitica.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 1) && tipos.some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien, muestra lo que da su error y no nombra una letra', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.match(e, /^Bien/, `semilla ${s}: ${e}`);
      assert.ok(e.includes(a.texto), `semilla ${s}: no muestra su valor «${a.texto}»: ${e}`);
      assert.ok(!/\b(alternativa|opción|letra) [A-E]\b|\bla [A-E]\b/.test(e), `semilla ${s}: ${e}`);
      assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: explicación larga: ${e}`);
    }
  }
});

test('un color por magnitud: lo ancho naranja, lo alto turquesa, lo pedido violeta; ni carmín ni verde', () => {
  const COLOR = { x: 'o', y: 'i', p: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('notación: signo menos tipográfico, sin «1x», «+ −», «− −», «+ 0»', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|\b1x|\+ −|− −|\+ 0\b|− 0\b|\d-\d|(^|[\s(=:,{;])-\d|\^\d|null|NaN|undefined|\(\)|\.\d|\(−?\d+, /.test(todo), `semilla ${s}: ${todo}`);
  }
});

test('datos: una lista de líneas cortas, sin la respuesta ni consejos, en 400 semillas', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}: sin datos`);
    for (const l of p.datos) {
      assert.ok(typeof l === 'string' && l.split(/\s+/).length <= 22, `semilla ${s}: «${l}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|No olvides)/.test(l), `semilla ${s}: consejo: ${l}`);
    }
    const c = p.alternativas.find(a => a.correcta).texto;
    if (/\d{2,}|[⟨[{]/.test(c)) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const t = plano(gen.generar(s).enunciado);
    assert.ok(!/\/25 [+] y²\/9 |x² = 8y|− 4x [+] 6y|1\/3 del camino|3x [+] 4y − 12 = 0\. Las/.test(t), `semilla ${s}: ${t}`);
  }
});

test('nunca se queda sin cuatro alternativas (semillas 0 a 2000, y por idea)', () => {
  for (let s = 0; s < 2000; s++) assert.ok(gen.generar(s).alternativas.length >= 4);
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) assert.ok(gen.generar(s, { idea }).alternativas.length >= 4);
});

test('papel: 8 problemas de las seis ideas, cada uno con sus datos', () => {
  assert.equal(papel.problemas.length, 8);
  for (const q of papel.problemas) assert.match(q.enunciado, / Datos: /, q.id);
  const ideas = new Set(papel.problemas.map((q, k) => gen.generar(`papel-${k + 1}`)._datos.idea));
  assert.equal(ideas.size, 6);
});
