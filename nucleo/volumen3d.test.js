// Pruebas de nucleo/volumen3d.js. Volúmenes a mano: base por altura.
const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('./volumen3d.js');
const dets = caso => [0, 1, 2, 3].map(n => V.escena({ caso, n }).det);

test('cubos: el determinante cuenta los cubos de lado 1', () => {
  assert.deepEqual(dets('cubos'), [0, 6, 12, 18]);
  for (const n of [0, 1, 2, 3]) assert.equal(V.escena({ caso: 'cubos', n }).datos.cubos.length, 6 * n);
});
test('mazo: inclinarlo no cambia el volumen (3 · 2 · 2 = 12)', () => {
  assert.deepEqual(dets('mazo'), [12, 12, 12, 12]);
  const z = n => V.escena({ caso: 'mazo', n }).datos.naipes.map(p => p[2]);
  assert.deepEqual(z(0), z(3));
});
test('cartón: el lado mide siempre 5 y el volumen cae a 0', () => {
  assert.deepEqual(dets('carton'), [30, 24, 18, 0]);
  for (const n of [0, 1, 2, 3]) assert.equal(Math.hypot(...V.escena({ caso: 'carton', n }).w), 5);
});
test('espejo: mismo volumen, signo contrario', () => {
  assert.deepEqual(dets('espejo'), [0, 4, 8, 12]);
  assert.deepEqual([1, 2, 3].map(n => V.escena({ caso: 'espejo', n }).detReflejo), [-4, -8, -12]);
});
