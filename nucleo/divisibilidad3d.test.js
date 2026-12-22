// Pruebas del motor divisibilidad3d: valores hechos a mano y conteo de cubitos.
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./divisibilidad3d.js');
const vol = (ps, tipo) => ps.filter(p => !tipo || p.tipo === tipo).reduce((s, p) => s + p.tam[0] * p.tam[1] * p.tam[2], 0);
const reales = ps => vol(ps) - vol(ps, 'falta');
const E = (caso, a, b, c, d, s) => D.escena({ caso, a, b, c, d, s });

test('las piezas de base 10 guardan sus cubitos y dejan lo que se calcula a mano', () => {
  // d: lo que deja [1000, 100, 10]. 1000 = 8 × 125; 100 = 8 × 12 + 4; 10 = 8 + 2; 100 = 4 × 25; 10 = 4 × 2 + 2;
  // 1000 = 9 × 111 + 1; 1000 = 3 × 333 + 1; 1000 = 11 × 91 − 1; 100 = 11 × 9 + 1; 10 = 11 − 1.
  const M = { 2: [0, 0, 0], 3: [1, 1, 1], 4: [0, 0, 2], 8: [0, 4, 2], 9: [1, 1, 1], 11: [-1, 1, -1] };
  for (const [d, w] of Object.entries(M)) [[D.cubo, 1000], [D.placa, 100], [D.barra, 10]].forEach(([f, n], i) => {
    const ps = f(+d);
    assert.equal(reales(ps), n, `${n} entre ${d}`);
    assert.equal(vol(ps, 'sobra') - vol(ps, 'falta'), w[i], `lo que deja ${n} entre ${d}`);
    assert.equal(D.deja(n, +d), w[i]);
  });
});
test('el cubo se parte en 8 bloques de 125, 4 de 250 y 2 de 500; la placa, en 4 de 25', () => {
  const t = f => f.map(p => p.tam[0] * p.tam[1] * p.tam[2]);
  assert.deepEqual(t(D.cubo(8)), Array(8).fill(125));
  assert.deepEqual(t(D.cubo(4)), Array(4).fill(250));
  assert.deepEqual(t(D.cubo(2)), [500, 500]);
  assert.deepEqual(t(D.placa(4)), Array(4).fill(25));
});
test('las piezas no se enciman cuando están juntas', () => {
  for (const caso of D.CASOS) for (const d of D.DIVISORES) for (const [a, b, c] of [[2, 5, 3], [9, 9, 9], [1, 1, 1], [6, 4, 2]]) {
    const vistos = new Set();
    for (const p of E(caso, a, b, c, d, 0).datos.prismas) {
      const [x, y, z] = p.en.map((v, i) => v - p.tam[i] / 2);
      if (caso === 'cubo' && y === 0 && z === 4 && x >= 2) continue;       // los sueltos van con aire entre ellos
      for (let i = 0; i < p.tam[0]; i++) for (let j = 0; j < p.tam[1]; j++) for (let k = 0; k < p.tam[2]; k++) { const q = [x + i, y + j, z + k].map(v => v.toFixed(2)).join(); assert.ok(!vistos.has(q), `${caso} ${a}${b}${c} entre ${d}: ${q}`); vistos.add(q); }
    }
  }
});
test('cada caso dibuja N cubitos y su resto', () => {
  for (const caso of D.CASOS) for (const d of D.DIVISORES) for (let a = 1; a <= 9; a += 2) for (let b = 1; b <= 9; b++) for (let c = 1; c <= 9; c += 2) {
    const e = E(caso, a, b, c, d), ps = e.datos.prismas;
    assert.equal(reales(ps) + e.datos.caramelos, e.N);
    assert.equal(e.d * e.q + e.r, e.N);
    assert.equal(D.mod(e.total, d), e.r, `${caso} ${a}${b}${c}/${d}`);
    if (caso !== 'juana') assert.equal(vol(ps, 'sobra') - vol(ps, 'falta'), e.total);
    if (caso === 'bloque' && !e.r) { assert.equal(ps.length, d); assert.ok(ps.every(p => p.tam.every(Number.isInteger) && p.tam.join() === ps[0].tam.join())); }
  }
});
test('valores a mano', () => {
  // 1253 = 9 × 139 + 2 (9 × 139 = 1251); sueltos 1 + 2 + 5 + 3 = 11 = 9 + 2.
  let e = E('cubo', 2, 5, 3, 9); assert.deepEqual([e.N, e.q, e.r, e.sueltos], [1253, 139, 2, [1, 2, 5, 3]]);
  // Entre 8: 0 del cubo, 2 × 4 = 8 de las placas, 5 × 2 = 10 de las barras y 3: 21 = 8 × 2 + 5.
  e = E('cubo', 2, 5, 3, 8); assert.deepEqual([e.r, e.sueltos, e.total], [5, [0, 8, 10, 3], 21]);
  // Entre 11: −1 + 2 − 5 + 3 = −1, o sea 10; 1253 = 11 × 113 + 10 (1243 + 10).
  e = E('cubo', 2, 5, 3, 11); assert.deepEqual([e.r, e.total], [10, -1]);
  // 362 en capas entre 9: la columna tiene 3 y de 62 sobran 8 (62 = 54 + 8); 11 = 9 + 2.
  e = E('capas', 3, 6, 2, 9); assert.deepEqual([e.sueltos, e.r], [[3, 8], 2]);
  // 526 caramelos en paquetes de 4: 131 y sobran 2; 5 capas de 25 y 6 encima.
  e = E('juana', 5, 2, 6, 4); assert.deepEqual([e.q, e.r, e.pila], [131, 2, { porCapa: 25, capas: 5, encima: 6 }]);
  // 2 × 6 × 2 = 24 en 8 partes de 3: un corte en cada lado.
  e = E('bloque', 2, 6, 2, 8); assert.deepEqual([e.q, e.r, e.partes], [3, 0, [2, 2, 2]]);
  assert.equal(E('bloque', 9, 9, 9, 11).r, 3);      // 729 = 11 × 66 + 3
});
test('separar no cambia ni la cantidad ni el resto; el paquete lleva d caramelos', () => {
  for (const caso of D.CASOS) { const x = E(caso, 4, 7, 6, 8, 0), y = E(caso, 4, 7, 6, 8, 1); assert.equal(x.r, y.r); assert.deepEqual(x.datos.prismas.map(p => p.tam), y.datos.prismas.map(p => p.tam)); assert.equal(x.datos.escena, y.datos.escena); }
  for (const d of D.DIVISORES) assert.equal(D.PAQUETE[d][0] * D.PAQUETE[d][1] * D.PAQUETE[d][2], d);
});
test('la pila de doña Juana no pasa de 10 de alto y un bloque con menos de d cubitos no se aparta', () => {
  // La más alta, con 999 caramelos. Entre 2: 499 paquetes = 9 capas de 50 y 49 encima, 10 de alto. Entre 3: 333 = 8 × 40 + 13, 9.
  // Entre 8: 124 = 8 × 15 + 4, 9. Entre 9: 111 = 9 × 12 + 3, 10. Entre 11: 90 = 9 × 10, 9. Entre 4: 249 = 9 × 25 + 24, 10.
  const altos = { 2: 10, 3: 9, 4: 10, 8: 9, 9: 10, 11: 9 };
  for (const d of D.DIVISORES) { const e = E('juana', 9, 9, 9, d, 0); assert.equal(Math.max(...e.datos.prismas.map(p => p.en[1] + p.tam[1] / 2)), altos[d], `entre ${d}`); }
  assert.deepEqual(E('juana', 9, 9, 9, 2).pila, { porCapa: 50, capas: 9, encima: 49 });
  // 1 × 1 × 1 entre 2: el único cubito sobra y se queda sobre el banco (y de 0 a 1), también separado.
  let e = E('bloque', 1, 1, 1, 2, 1); assert.deepEqual([e.q, e.r, e.datos.prismas.length, e.datos.prismas[0].en[1]], [0, 1, 1, 0.5]);
  // 9 × 9 × 9 entre 8: sobra 1 y sí se aparta hacia arriba.
  e = E('bloque', 9, 9, 9, 8, 1); assert.ok(e.datos.prismas.find(p => p.tipo === 'sobra').en[1] > 9);
});
