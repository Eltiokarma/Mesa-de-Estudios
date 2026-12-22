// Valores calculados a mano con la fórmula de cada sólido (cilindro, cono) o sumando tramos.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./recipientes3d.js');
const cerca = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6, `${m}: ${a} y no ${b}`);

test('capacidad y altura contra valores hechos a mano', () => {
  for (const [c, cap] of [['cilindro', 3], ['cono', 4], ['florero', 4], ['botella', 3.3], ['piscina', 4]]) cerca(M.capacidad(c), cap, c);
  for (const [c, V, h] of [['cilindro', 1, 5], ['cilindro', 3, 15], ['cono', 0.5, 12], ['cono', 4, 24], ['florero', 2, 10], ['botella', 1.2, 6],
    ['botella', 2.4, 12], ['botella', 2.9, 16], ['botella', 3.1, 20], ['piscina', 2, 10], ['piscina', 0.875, 5], ['piscina', 3, 14]]) cerca(M.altura(c, V), h, `${c} ${V}`);
});
test('el volumen es la suma de las áreas de los cortes', () => {
  for (const c of M.CASOS) { const H = M.R[c].alto, n = 20000; let s = 0; for (let i = 0; i < n; i++) s += M.R[c].area((i + 0.5) * H / n) * H / n; assert.ok(Math.abs(s / 1000 - M.capacidad(c)) < 1e-4, c); }
});
test('a cada V del dominio le toca una sola altura, siempre creciente; fuera del dominio, ninguna', () => {
  for (const c of M.CASOS) {
    let antes = -1;
    for (let i = 0; i <= 45; i++) { const V = i / 10, h = M.altura(c, V);
      if (V > M.capacidad(c) + 1e-6) assert.equal(h, null); else { assert.ok(h > antes && h <= M.R[c].alto + 1e-6, `${c} ${V}`); antes = h; } }
  }
});
