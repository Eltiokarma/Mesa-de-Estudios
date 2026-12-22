// Motor de la mesa 3D de exponenciales: valores calculados a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./exponencial3d.js');
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('cada caso, contra cuentas hechas a mano', () => {
  assert.equal(E.escena({ caso: 'papel', b: 0.5, n: 5 }).y, 32);          // 2·2·2·2·2
  assert.equal(E.escena({ caso: 'tablero', b: 0.5, n: 7 }).y, 128);
  cerca(E.escena({ caso: 'pelota', b: 0.7, n: 3 }).y, 0.686);             // 2 · 0,343
  cerca(E.escena({ caso: 'pelota', b: 0.7, n: 4 }).y, 0.4802);            // 2 · 0,2401
  const c = E.escena({ caso: 'cafe', b: 0.5, n: 2 }); cerca(c.y, 15); cerca(c.temperatura, 35);
});
test('el logaritmo devuelve los pasos', () => {
  cerca(E.pasos('papel', 2, 64), 6); cerca(E.pasos('cafe', 0.5, 7.5), 3); cerca(E.pasos('pelota', 0.8, 1.28), 2);
  assert.ok(E.pasos('tablero', 2, 100) > 6.6 && E.pasos('tablero', 2, 100) < 6.7);
});
test('doblar no crea papel: largo × ancho × grosor se conserva', () => {
  for (let n = 0; n <= 7; n++) { const p = E.papel(n); cerca(p.x * p.z * p.alto, 0.216); }   // 4 · 3 · 0,018
  assert.deepEqual(E.papel(3), { capas: 8, x: 1, z: 1.5, alto: 0.144 });
});
test('la pelota: arriba en cada entero, en el piso a la mitad y sin saltos', () => {
  cerca(E.pelota(0.5, 1), 1); cerca(E.pelota(0.5, 0.5), 0); cerca(E.pelota(0.5, 0.25), 1.5);
  for (let u = 0; u < 7; u += 0.01) assert.ok(Math.abs(E.pelota(0.8, u) - E.pelota(0.8, u + 0.01)) < 0.09 && E.pelota(0.8, u) >= 0);
});
test('el montón tiene justo los granos pedidos, distintos y dentro de su casilla', () => {
  for (const k of [1, 2, 4, 128]) { const m = E.monton(k, 0.06); assert.equal(m.length, k); assert.equal(new Set(m.map(String)).size, k);
    for (const p of m) assert.ok(Math.hypot(p[0], p[2]) < 0.3); }
});
