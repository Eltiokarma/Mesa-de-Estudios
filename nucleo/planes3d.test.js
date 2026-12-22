// Pruebas de nucleo/planes3d.js. Los vértices y los valores de Z se hallaron a mano, cruzando los bordes de dos en dos.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./planes3d.js');

// caso → vértices con su Z (a mano) y el mejor valor.
const A_MANO = {
  pan: { vs: { '0,0': 0, '10,0': 400, '6,4': 440, '0,8': 400 }, mejor: 440, en: ['6,4'] },
  carpinteria: { vs: { '0,0': 0, '7,0': 420, '4,6': 360, '0,8': 160 }, mejor: 420, en: ['7,0'] },
  chacra: { vs: { '0,0': 0, '8,0': 160, '7,3': 260, '2,8': 360, '0,8': 320 }, mejor: 360, en: ['2,8'] },
  gallinas: { vs: { '2,4': 160, '10,0': 200, '10,10': 500, '0,10': 300 }, mejor: 160, en: ['2,4'] },
  feria: { vs: { '0,0': 0, '7,0': 210, '7,3': 300, '4,6': 300, '0,6': 180 }, mejor: 300, en: ['4,6', '7,3'] },
};
test('cada caso tiene los vértices, los valores y el óptimo hallados a mano', () => {
  assert.deepEqual(Object.keys(P.CASOS), Object.keys(A_MANO));
  for (const [caso, m] of Object.entries(A_MANO)) {
    const r = P.resuelto(caso);
    assert.deepEqual(Object.fromEntries(r.vs.map(v => [v.p.join(','), v.z])), m.vs, caso);
    assert.equal(r.valor, m.mejor, caso);
    assert.deepEqual(r.optimos.map(p => p.join(',')).sort(), m.en, caso);
  }
});
test('ningún plan entero posible supera al óptimo, y hay alguno que lo iguala', () => {
  for (const caso of Object.keys(P.CASOS)) {
    const zs = [];
    for (let x = 0; x <= 10; x++) for (let y = 0; y <= 10; y++) { const e = P.escena({ caso, x, y, k: 0 }); if (e.factible) zs.push(e.z); }
    assert.equal(caso === 'gallinas' ? Math.min(...zs) : Math.max(...zs), A_MANO[caso].mejor, caso);
  }
});
test('un plan que no se puede dice qué falta', () => {
  const f = (caso, x, y) => P.escena({ caso, x, y, k: 0 });
  assert.equal(f('pan', 3, 7).falta, 'falta harina');          // 2·3 + 3·7 = 27 > 24
  assert.equal(f('pan', 9, 2).falta, 'no entran en el horno'); // 9 + 2 = 11 > 10
  assert.equal(f('chacra', 8, 1).falta, 'falta agua');         // 24 + 1 = 25 > 24
  assert.equal(f('gallinas', 1, 5).falta, 'falta energía');    // 3 + 5 = 8 < 10
  assert.equal(f('pan', 6, 4).factible, true);
  assert.equal(f('pan', 6, 4).esMejor, true);
  assert.equal(f('pan', 3, 7).esMejor, false);
});
test('la recta de nivel: un segmento en medio, un punto en la esquina, un lado en el empate y nada fuera', () => {
  const n = (caso, k) => P.escena({ caso, x: 0, y: 0, k }).datos.nivel.map(p => p.map(c => Math.round(c * 1e6) / 1e6)).sort((a, b) => a[0] - b[0]);
  assert.deepEqual(n('pan', 200), [[0, 4], [5, 0]]);            // 40x + 50y = 200
  assert.deepEqual(n('pan', 440), [[6, 4]]);
  assert.deepEqual(n('pan', 450), []);
  assert.deepEqual(n('gallinas', 160), [[2, 4]]);
  assert.deepEqual(n('gallinas', 150), []);
  assert.deepEqual(n('feria', 300), [[4, 6], [7, 3]]);
});
test('el plano avisa cuando llega al óptimo', () => {
  assert.equal(P.escena({ caso: 'chacra', x: 1, y: 1, k: 350 }).datos.llego, false);
  assert.equal(P.escena({ caso: 'chacra', x: 1, y: 1, k: 360 }).datos.llego, true);
});
