// Pruebas de nucleo/ecuacion3d.js con valores calculados a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./ecuacion3d.js');
const e = (caso, x, N, t = 1) => E.escena({ caso, x, N, t });
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('bandeja: un cartón de 5 dm da una base de 3 por 3 y llena 9 litros al ras', () => {
  const r = e('bandeja', 5, 9); assert.equal(r.izq, 9); assert.ok(r.cumple); assert.deepEqual(r.raices, [-1, 5]);
  cerca(r.datos.nivel, 1); cerca(r.datos.derrame, 0); cerca(r.datos.doblez, 90); cerca(r.datos.tanque, 0);
  const d = e('bandeja', 4, 9); cerca(d.datos.derrame, 5); cerca(e('bandeja', 8, 9).datos.nivel, 0.25);
  // x = 1 cumple la cuenta con N = 1, pero no queda cartón para la base.
  const s = e('bandeja', 1, 1); assert.equal(s.izq, 1); assert.equal(s.sirve, false); assert.equal(s.cumple, false);
});
test('chorro: dos raíces, una o ninguna según la altura de la cinta', () => {
  assert.deepEqual(e('chorro', 2, 12).raices, [2, 6]); assert.equal(e('chorro', 2, 12).delta, 16); assert.ok(e('chorro', 6, 12).cumple);
  assert.deepEqual(e('chorro', 4, 16).raices, [4]); assert.equal(e('chorro', 4, 16).delta, 0);
  assert.deepEqual(e('chorro', 4, 17).raices, []); assert.equal(e('chorro', 4, 17).delta, -4);
  for (const [x, y] of e('chorro', 3, 12, 0.3).datos.gotas) { assert.ok(x >= 0 && x < 8); cerca(y, 8 * x - x * x); }
});
test('balanza: 3x + 2 = x + 12 se equilibra con 5 kg', () => {
  const r = e('balanza', 5, 12); assert.equal(r.izq, 17); assert.equal(r.der, 17); assert.ok(r.cumple); assert.deepEqual(r.raices, [5]); cerca(r.datos.angulo, 0);
  assert.equal(e('balanza', 4, 12).dif, -2); assert.equal(e('balanza', 4, 12).datos.angulo, -4);
  assert.equal(e('balanza', 8, 3).datos.angulo, 14);
});
test('patio: x² + 2x = 15 con 3 m, y el cuadrado completo mide 4 m', () => {
  const r = e('patio', 3, 15); assert.ok(r.cumple); assert.deepEqual(r.raices, [-5, 3]); assert.equal(r.delta, 64); cerca(r.datos.ladoPedido, 4);
  cerca(r.datos.gira, 1); cerca(r.datos.baja, 1); cerca(e('patio', 3, 15, 0).datos.gira, 0);
});
