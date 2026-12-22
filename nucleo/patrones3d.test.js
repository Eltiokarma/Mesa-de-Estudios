// Pruebas de nucleo/patrones3d.js. Los totales de las figuras 1 a 6 están contados a mano (sumando pisos o columnas).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./patrones3d.js');
const serie = (caso, k) => [1, 2, 3, 4, 5, 6].map(n => P.cuenta(caso, n)[k]);

test('totales, a mano', () => {
  assert.deepEqual(serie('naranjas', 'total'), [1, 5, 14, 30, 55, 91]);
  assert.deepEqual(serie('andenes', 'total'), [3, 9, 18, 30, 45, 63]);
  assert.deepEqual(serie('andamio', 'total'), [12, 20, 28, 36, 44, 52]);
  assert.deepEqual(serie('cubo', 'total'), [1, 8, 27, 64, 125, 216]);
  assert.deepEqual(serie('torre', 'total'), [1, 6, 15, 28, 45, 66]);
});
test('lo que agrega cada paso es la diferencia con la figura anterior', () => {
  for (const c of P.CASOS) for (let n = 2; n <= 6; n++) assert.equal(P.cuenta(c, n).antes, P.cuenta(c, n - 1).total, `${c} ${n}`);
  assert.deepEqual(serie('andamio', 'agrega'), [12, 8, 8, 8, 8, 8]);
  assert.deepEqual(serie('torre', 'agrega'), [1, 5, 9, 13, 17, 21]);
});
test('lo que no se ve aunque se gire, a mano', () => {
  assert.deepEqual(serie('naranjas', 'dentro'), [0, 0, 1, 5, 14, 30]);
  assert.deepEqual(serie('andenes', 'dentro'), [0, 0, 1, 3, 6, 10]);
  assert.deepEqual(serie('andamio', 'dentro'), [0, 4, 8, 12, 16, 20]);
  assert.deepEqual(serie('cubo', 'dentro'), [0, 0, 1, 8, 27, 64]);
  assert.deepEqual(serie('torre', 'dentro'), [0, 1, 2, 3, 4, 5]);
});
test('las partes al desarmar', () => {
  assert.deepEqual(P.cuenta('naranjas', 4).grupos, [1, 4, 9, 16]);
  assert.deepEqual(P.cuenta('andenes', 4).grupos, [10, 10, 10]);
  assert.deepEqual(P.cuenta('andamio', 3).grupos, [12, 8, 8]);
  assert.deepEqual(P.cuenta('cubo', 4).grupos, [8, 24, 24, 8]);
  assert.deepEqual(P.cuenta('torre', 4).grupos, [4, 6, 6, 6, 6]);
  assert.equal(P.desglose('torre', 4), 'Columna y brazos: 4 + 4 × 6');
  assert.deepEqual(P.CASOS.map(c => P.partes(c, 4)), ['1+4+9+16 = 30 naranjas', '3 × 10 = 30 cubos', '12 + 3 × 8 = 36 tubos', '8 con 3 · 24 con 2 · 24 con 1 · 8 sin pintar', '4 + 4 × 6 = 28 cubos']);
});
test('ninguna pieza se encima con otra, ni armada ni desarmada, y todas se apoyan sobre el piso', () => {
  for (const caso of P.CASOS) for (const n of [1, 3, 6]) for (const sep of [0, 0.5, 1]) {
    const ps = P.escena({ caso, n, sep }).piezas;
    if (caso === 'andamio') {
      const k = new Set(ps.map(q => [q.de, q.a].map(r => r.map(x => x.toFixed(3)).join()).sort().join('|')));
      assert.equal(k.size, ps.length); continue;
    }
    for (let i = 0; i < ps.length; i++) {
      assert.ok(ps[i].p[1] >= 0.5 - 1e-9);
      for (let j = 0; j < i; j++) assert.ok(Math.hypot(...ps[i].p.map((x, k) => x - ps[j].p[k])) >= 1 - 1e-9, `${caso} ${n} ${sep}`);
    }
  }
});
test('resaltar por caras: a mano en el cubo de lado 4 y en la torre 2; 0 y −1 son los valores de la mesa anterior', () => {
  assert.deepEqual([3, 2, 1, 0].map(k => P.conCaras('cubo', 4, k)), [8, 24, 24, 8]);
  assert.deepEqual([5, 4, 1, 0].map(k => P.conCaras('torre', 2, k)), [1, 4, 0, 1]);
  assert.equal(P.conCaras('naranjas', 4, 2), null);
  assert.equal(P.escena({ caso: 'cubo', n: 4, ver: 0 }).ver, 'dentro'); assert.equal(P.escena({ caso: 'cubo', n: 4, ver: -1 }).ver, 'todo');
});
test('datos inválidos avisan', () => { assert.throws(() => P.armar('x', 2)); assert.throws(() => P.armar('cubo', 7)); });
