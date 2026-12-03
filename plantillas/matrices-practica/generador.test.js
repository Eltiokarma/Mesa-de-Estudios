// Pruebas de «Matrices y determinantes» (práctica): casos.json, un recálculo propio en 600 problemas y otro por idea en
// 400 semillas (fracciones exactas, determinante por permutaciones, rango por eliminación con fracciones, sistemas 2 × 2
// por sustitución; cada alternativa se lee de su texto), fugas, los tipos por idea, los colores de la unidad, los
// códigos de error, el recuadro «Datos», el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio (el mismo del script de casos.json) ----
const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = mcd(n, d) || 1; return [n / g, d / g]; };
const sum = (a, b) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const mul = (a, b) => fr(a[0] * b[0], a[1] * b[1]);
const dvd = (a, b) => fr(a[0] * b[1], a[1] * b[0]);
const igualQ = (a, b) => a[0] === b[0] && a[1] === b[1];
function perms(n) { if (n === 1) return [[0]]; return perms(n - 1).flatMap(p => Array.from({ length: n }, (_, k) => [...p.slice(0, k), n - 1, ...p.slice(k)])); }
const signo = p => { let s = 1; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) s = -s; return s; };
const det = M => perms(M.length).reduce((t, p) => t + signo(p) * p.reduce((q, j, i) => q * M[i][j], 1), 0);
function rango(M) {
  const A = M.map(f => f.map(x => fr(x))); let r = 0;
  for (let j = 0; j < A[0].length && r < A.length; j++) {
    const p = A.findIndex((f, i) => i >= r && f[j][0] !== 0); if (p < 0) continue;
    [A[r], A[p]] = [A[p], A[r]];
    for (let i = 0; i < A.length; i++) if (i !== r && A[i][j][0] !== 0) { const c = dvd(A[i][j], A[r][j]); A[i] = A[i].map((x, k) => sum(x, mul(fr(-c[0], c[1]), A[r][k]))); }
    r++;
  }
  return r;
}
const prod = (X, Y) => X.map(f => Y[0].map((_, j) => f.reduce((t, x, k) => t + x * Y[k][j], 0)));
const T = M => M[0].map((_, j) => M.map(f => f[j]));
const numQ = t => { const s = String(t).replace(/[\s ]/g, '').replace(/−/g, '-'); const m = s.match(/^(-?\d+)(?:\/(\d+))?$/); return m ? fr(+m[1], m[2] ? +m[2] : 1) : null; };
const num = t => { const q = numQ(t); return q ? q[0] / q[1] : NaN; };
const matQ = t => { const m = String(t).trim().match(/^\[(.*)\]$/); return m ? m[1].split(';').map(f => f.split(',').map(x => numQ(x.trim()))) : null; };
const mismaM = (X, Y) => !!X && X.length === Y.length && X.every((f, i) => f.length === Y[i].length && f.every((x, j) => x && igualQ(x, Array.isArray(Y[i][j]) ? Y[i][j] : fr(Y[i][j]))));
// x + p y = a, q x − y = b, por sustitución: y = q x − b.
const igualdad = d => { const x = (d.a + d.p * d.b) / (1 + d.p * d.q); return [x, d.q * x - d.b]; };

function verdad(p) {
  const d = p._datos;
  const n = x => o => { const q = numQ(o); return !!q && igualQ(q, Array.isArray(x) ? x : fr(x)); };
  const m = X => o => mismaM(matQ(o), X);
  switch (d.tipo) {
    case 'elemento': return n(d.M[d.i - 1][d.j - 1]);
    case 'por-regla': return m([[1, 2, 3].map(j => d.p + d.q * j), [1, 2, 3].map(j => 2 * d.p + d.q * j)]);
    case 'suma-escalar': return m(d.A.map((f, i) => f.map((x, j) => d.k * x + d.s * d.B[i][j])));
    case 'igualdad': { const [x, y] = igualdad(d); return o => Math.abs(num(o) - (x + y)) < 1e-9; }
    case 'traza': return n(d.M[0][0] + d.M[1][1] + d.M[2][2]);
    case 'transpuesta': return m(T(d.M));
    case 'simetrica': return n(((d.s + d.r) / 2) * ((d.s - d.r) / 2));
    case 'orden': return o => o === (d.n === d.p ? `AB es de ${d.m} × ${d.q}` : 'AB no existe');
    case 'elemento-producto': return n(prod(d.A, d.B)[d.i - 1][d.j - 1]);
    case 'cuadrado': return m(prod(d.M, d.M));
    case 'traza-potencia': { const P = prod(d.M, d.M); return n(P[0][0] + P[1][1]); }
    case 'det-2': case 'sarrus': return n(det(d.M));
    case 'det-k': return n(det(Array.from({ length: d.n }, (_, i) => Array.from({ length: d.n }, (_, j) => (i === j ? d.k * (i === 0 ? d.d0 : 1) : 0)))));
    // [k + p, q; w, s]: el k con determinante 0, buscado en una grilla.
    case 'parametro': { const ks = []; for (let k = -60; k <= 60; k++) if (det([[k + d.p, d.q], [d.w, d.s]]) === 0) ks.push(k); return o => ks.length === 1 && num(o) === ks[0]; }
    case 'existe': { const ks = []; for (let k = -60; k <= 60; k++) if (det([[k, d.p], [d.q, d.s]]) === 0) ks.push(k); return o => ks.length === 1 && num(o) === ks[0]; }
    case 'elemento-inversa': {
      // La inversa por Gauss-Jordan con fracciones, no por la adjunta.
      const A = d.M.map((f, i) => [...f, i === 0 ? 1 : 0, i === 1 ? 1 : 0].map(x => fr(x)));
      for (let c = 0; c < 2; c++) {
        const p = A.findIndex((f, i) => i >= c && f[c][0] !== 0); [A[c], A[p]] = [A[p], A[c]];
        const piv = A[c][c]; A[c] = A[c].map(x => dvd(x, piv));
        for (let i = 0; i < 2; i++) if (i !== c) { const k = A[i][c]; A[i] = A[i].map((x, j) => sum(x, mul(fr(-k[0], k[1]), A[c][j]))); }
      }
      return n(A[d.i - 1][2 + d.j - 1]);
    }
    case 'ecuacion': { // sustitución sobre A·X = B
      const [[a, b], [c, e]] = d.M, [b1, b2] = d.B;
      const y = a !== 0 ? (b2 - c * b1 / a) / (e - c * b / a) : b1 / b, x = a !== 0 ? (b1 - b * y) / a : (b2 - e * y) / c;
      return o => Math.abs(num(o) - (x + y)) < 1e-9;
    }
    case 'rango': return n(rango(d.M));
    case 'parametro-rango': { const ks = []; for (let k = -60; k <= 60; k++) if (rango([d.F[0], d.F[1], [...d.F[2], k]]) < 3) ks.push(k); return o => ks.length === 1 && num(o) === ks[0]; }
    default: throw new Error(d.tipo);
  }
}

function esperado(p) { const ok = verdad(p); const a = p.alternativas.find(x => ok(x.texto)); return a ? a.texto : null; }
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual: (e, valorG) => (typeof valorG === 'number' ? Math.abs(num(e) - valorG) < 1e-9 : e === valorG) });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), ok = verdad(p);
    const buenas = p.alternativas.filter(a => ok(a.texto));
    assert.equal(buenas.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)} → ${p.alternativas.map(a => a.texto).join(' / ')}`);
    assert.ok(buenas[0].correcta, `${p._datos.tipo} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.equal(n, 2400);
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las seis ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con un tipo de examen', () => {
  const teoria = require('../../contenido/teoria/algebra/matrices-y-determinantes.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien y muestra lo que da su error', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.match(e, /^Bien/, `semilla ${s}: ${e}`);
      assert.ok(e.includes(a.texto), `semilla ${s}: no muestra su valor «${a.texto}»: ${e}`);
      assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: explicación larga: ${e}`);
    }
  }
});

test('el valor de cada distractor, recalculado desde su error', () => {
  const R = {
    'elemento|MT10': d => d.M[d.j - 1][d.i - 1], 'elemento|TAL-DESDE-ABAJO': d => d.M[3 - d.i][d.j - 1],
    'traza|TAL-OTRA-DIAGONAL': d => d.M[0][2] + d.M[1][1] + d.M[2][0], 'traza|TAL-PRODUCTO': d => d.M[0][0] * d.M[1][1] * d.M[2][2],
    'elemento-producto|MT1': d => d.A[d.i - 1][d.j - 1] * d.B[d.i - 1][d.j - 1], 'elemento-producto|MT2': d => prod(d.B, d.A)[d.i - 1][d.j - 1],
    'traza-potencia|TAL-TRAZA-CUADRADO': d => (d.M[0][0] + d.M[1][1]) ** 2,
    'det-2|MT5': d => d.M[0][0] * d.M[1][1] + d.M[0][1] * d.M[1][0], 'det-2|MT18': d => -det(d.M), 'det-2|MT19': d => d.M[0][0] * d.M[0][1] - d.M[1][0] * d.M[1][1],
    'sarrus|MT28': d => -det(d.M),
    'det-k|MT4': d => d.k * d.d0, 'det-k|MT24': d => d.k ** (d.n * d.n) * d.d0,
    'existe|MT21': () => 0,
    'elemento-inversa|MT7': d => [[d.M[1][1], -d.M[0][1]], [-d.M[1][0], d.M[0][0]]][d.i - 1][d.j - 1],
    'rango|TAL-RANGO-ORDEN': () => 3,
  };
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea });
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const fn = R[`${p._datos.tipo}|${a.error.id}`];
      if (fn) { assert.ok(Math.abs(num(a.texto) - fn(p._datos)) < 1e-9, `${p._datos.tipo} ${s} ${a.error.id}: ${a.texto}`); n++; }
    }
  }
  assert.ok(n > 600, `recalculados: ${n}`);
});

test('colores: A naranja, B turquesa, lo pedido violeta; ni carmín ni verde', () => {
  const COLOR = { A: 'o', B: 'i', X: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('notación: signo menos tipográfico, sin «1·x», «+ −», «− −», decimales con punto, null ni NaN', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|(^|[^\d,])1[ijkxy]\b|1·[a-z]|\+ −|− −|\d-\d|(^|[\s(=:,{;[])-\d|\^\d|null|NaN|undefined|\(\)|\d\.\d/.test(todo), `semilla ${s}: ${todo}`);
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
    if (/\d{2,}|[[;]/.test(c)) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const t = plano(gen.generar(s).enunciado);
    assert.ok(!/2i \+ j|\[0, 1; 1, 0\]|\[4, 2; 1, 3\]|\[4, 2; 3, 2\]|\[1, 3; 3, 4\]|\(4; 1\) y \(2; 3\)/.test(t), `semilla ${s}: ${t}`);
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
