// Pruebas de nucleo/cuadradoscubos3d.js: valores calculados a mano y piezas que no se pisan.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./cuadradoscubos3d.js');

test('raíz entera, residuo y lo que falta, a mano', () => {
  // caso, N, k, r, falta
  for (const [caso, N, k, r, falta] of [['patio', 50, 7, 1, 14], ['patio', 49, 7, 0, 15], ['gradas', 30, 5, 5, 6], ['gradas', 80, 8, 16, 1],
    ['cajas', 30, 3, 3, 34], ['cajas', 64, 4, 0, 61], ['capas', 63, 3, 36, 1], ['capas', 8, 2, 0, 19], ['cajas', 80, 4, 16, 45]]) {
    const e = M.escena({ caso, N });
    assert.deepEqual([e.k, e.r, e.falta], [k, r, falta], `${caso} ${N}`);
  }
});

test('hay N piezas, r sobran y ninguna se pisa con otra, en todos los N', () => {
  for (const caso of M.CASOS) for (let N = 4; N <= 80; N++) {
    const e = M.escena({ caso, N, t: 1 }), ps = e.datos.piezas;
    assert.equal(ps.length, N);
    assert.equal(ps.filter(p => p.g === 1).length, e.r, `${caso} ${N}`);
    assert.ok(ps.every(p => p.ver && p.p.every(Number.isFinite) && p.p[1] - p.tam[1] / 2 > -1e-9));
    for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
      const libre = [0, 1, 2].some(i => Math.abs(ps[a].p[i] - ps[b].p[i]) >= (ps[a].tam[i] + ps[b].tam[i]) / 2 - 1e-9);
      assert.ok(libre, `${caso} ${N}: ${a} y ${b}`);
    }
  }
});

test('cada marco en L de las gradas tiene 1, 3, 5, 7… bloques', () => {
  const ps = M.escena({ caso: 'gradas', N: 36 }).datos.piezas;
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(j => ps.filter(p => p.marco === j).length), [1, 3, 5, 7, 9, 11]);
});

test('al avanzar t solo se mueven las piezas; en t = 0,75 la obra está terminada', () => {
  for (const caso of M.CASOS) {
    const y = t => M.escena({ caso, N: 30, t }).datos.piezas.map(p => p.p.map(x => Math.round(x * 1e6) / 1e6));
    assert.deepEqual(y(0.75), y(1));
    assert.notDeepEqual(y(0), y(1));
  }
});
