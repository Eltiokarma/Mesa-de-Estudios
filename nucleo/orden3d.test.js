// Pruebas de nucleo/orden3d.js: los órdenes posibles de cada lugar se sacaron a mano, uno por uno.
const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('./orden3d.js');
const orden = o => [1, 2, 3, 4].map(p => O.GENTE.find(g => o[g] === p)).join(' ');
// A mano, del puesto 1 al 4.
const A_MANO = {
  edificio: ['Beto Dina Ana Ciro', 'Beto Dina Ciro Ana'],
  butacas: ['Ciro Ana Beto Dina', 'Dina Ana Beto Ciro'],
  mesa: ['Ana Beto Dina Ciro', 'Beto Dina Ciro Ana', 'Ciro Ana Beto Dina', 'Dina Ciro Ana Beto'],
  calle: ['Dina Ciro Beto Ana'],
};
test('los órdenes que cumplen las pistas son los sacados a mano', () => {
  assert.deepEqual(O.CASOS, Object.keys(A_MANO));
  for (const c of O.CASOS) assert.deepEqual(O.posibles(c).map(orden).sort(), A_MANO[c], c);
});
test('la derecha depende de hacia dónde mira cada uno', () => {
  const der = c => [1, 2, 3, 4].map(p => [1, 2, 3, 4].find(q => O.aLaDerecha(c, p, q)) || null);
  assert.deepEqual(der('butacas'), [2, 3, 4, null]);
  assert.deepEqual(der('mesa'), [2, 3, 4, 1]);
  assert.deepEqual(der('calle'), [3, null, null, 2]);
});
test('frente a frente: en la mesa y en la calle; en el cine nadie se mira', () => {
  const fr = c => [1, 2, 3, 4].map(p => [1, 2, 3, 4].find(q => O.frente(c, p, q)) || null);
  assert.deepEqual(fr('mesa'), [3, 4, 1, 2]);
  assert.deepEqual(fr('calle'), [2, 1, 4, 3]);
  assert.deepEqual(fr('butacas'), [null, null, null, null]);
});
test('si dos piden el mismo puesto, el segundo espera y sus pistas quedan sin decidir', () => {
  const e = O.escena({ caso: 'mesa', a: 2, b: 2, c: 3, d: 4 });
  assert.deepEqual(e.orden, [null, 'Ana', 'Ciro', 'Dina']);
  assert.deepEqual(e.espera, ['Beto']);
  assert.deepEqual(e.estados, [null, null]);
  assert.equal(e.todas, false);
});
test('el orden inicial 1, 2, 3, 4 no resuelve ningún lugar', () => {
  for (const caso of O.CASOS) assert.equal(O.escena({ caso, a: 1, b: 2, c: 3, d: 4 }).todas, false, caso);
});
