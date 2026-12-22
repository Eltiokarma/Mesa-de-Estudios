// Pruebas de nucleo/numeracion3d.js: las cifras se calcularon a mano (157 = 144 + 12 + 1 = 125 + 25 + 5 + 2 =
// 128 + 16 + 8 + 4 + 1 = 2 × 60 + 37) y agrupar solo mueve: siempre hay N unidades y ninguna ocupa el sitio de otra.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./numeracion3d.js');
const fin = (caso, N) => M.escena({ caso, N, s: 1 });

test('las cifras de cada lugar, calculadas a mano', () => {
  const T = [['almacen', 157, [1, 5, 7]], ['huevos', 157, [1, 1, 1]], ['bombones', 157, [1, 1, 1, 2]], ['focos', 157, [1, 0, 0, 1, 1, 1, 0, 1]], ['reloj', 157, [2, 37]],
    ['huevos', 144, [1, 0, 0]], ['huevos', 137, [11, 5]], ['bombones', 156, [1, 1, 1, 1]], ['focos', 240, [1, 1, 1, 1, 0, 0, 0, 0]], ['reloj', 180, [3, 0]], ['reloj', 59, [59]], ['almacen', 100, [1, 0, 0]]];
  for (const [c, N, x] of T) assert.deepEqual(Array.from(fin(c, N).cifras), x, `${c} ${N}`);
  assert.equal(fin('huevos', 137).texto, '(11)5');
  assert.equal(fin('huevos', 157).suma, '1 × 144 + 1 × 12 + 1');
});

test('el total no cambia: N unidades en todo momento, y sus cifras las vuelven a sumar', () => {
  for (const caso of M.CASOS) for (const N of [1, 4, 12, 59, 60, 125, 144, 157, 199, 240]) for (let s = 0; s <= 1.0001; s += 0.05) {
    const r = M.escena({ caso, N, s });
    assert.equal(r.datos.pos.length, N, `${caso} ${N} ${s}`);
    assert.ok(r.datos.pos.flat().every(Number.isFinite));
    assert.equal(r.cifras.reduce((a, c, i) => a + c * r.valores[i], 0), N);
    assert.ok(r.cifras.every(c => c < r.base));
  }
});

test('quietas, dos unidades nunca se encajan y todas se apoyan sobre el piso', () => {
  for (const caso of M.CASOS) for (const N of [37, 143, 157, 240]) for (let L = 0; L <= M.LUGAR[caso].etapas; L++) {
    const p = M.nivel(caso, N, L).pos;
    for (let i = 0; i < N; i++) {
      assert.ok(p[i][1] >= 0.49, `${caso} ${N} ${L}: ${p[i]}`);
      for (let j = 0; j < i; j++) {
        const d = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1], p[i][2] - p[j][2]);
        assert.ok(d > (caso === 'reloj' && L ? 0.6 : 0.95), `${caso} ${N} nivel ${L}: ${i} y ${j} a ${d}`);
      }
    }
  }
});

test('los grupos: cada pieza junta base^orden unidades y al final ninguna clase llega a la base', () => {
  for (const caso of ['almacen', 'huevos', 'bombones', 'focos', 'reloj']) for (const N of [5, 60, 124, 157, 239]) {
    const b = M.LUGAR[caso].base, r = fin(caso, N);
    for (const g of r.datos.grupos) assert.equal(g.cuantas, b ** g.k);
    for (const c of r.clases) assert.ok(c.n < b);
    assert.equal(r.clases.reduce((a, c) => a + c.n * b ** c.k, 0), N);
  }
  // 157 huevos con un solo canje: 13 docenas y 1 huevo.
  assert.deepEqual(M.nivel('huevos', 157, 1).clases.map(c => c.n), [13, 1]);
});

test('cada bloque de los focos es dos del anterior', () => {
  M.BLOQUE2.forEach(([w, h, d], k) => assert.equal(w * h * d, 2 ** k));
});
