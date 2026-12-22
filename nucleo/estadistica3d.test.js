// Pruebas de nucleo/estadistica3d.js: los valores esperados están calculados a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./estadistica3d.js');
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const de = (e, id) => e.datos.cuerpos.find(c => c.id === id);

test('agua: 4, 9, 2, 6 y 4 cm se emparejan en 5 cm sin perder agua', () => {
  for (const t of [0, 0.2, 0.4, 0.6, 1]) cerca(E.escena({ caso: 'agua', u: 6, t }).niveles.reduce((a, b) => a + b, 0), 25);
  assert.deepEqual(E.escena({ caso: 'agua', u: 6, t: 0 }).niveles, [4, 9, 2, 6, 4]);
  E.escena({ caso: 'agua', u: 6, t: 1 }).niveles.forEach(n => cerca(n, 5));
  cerca(E.escena({ caso: 'agua', u: 1, t: 1 }).media, 4);
});
test('balancín: horizontal solo con el apoyo en la media; si no, baja el lado que pesa más y nada se hunde', () => {
  for (let u = 1; u <= 10; u++) for (let k = 0; k <= 50; k++) {
    const e = E.escena({ caso: 'balancin', u, t: k / 50 }), m = (19 + u) / 5;
    assert.equal(e.listo, Math.abs(k / 5 - m) < 1e-9);
    if (!e.listo) assert.equal(Math.sign(e.angulo), k / 5 < m ? -1 : 1);
    for (const s of [0, 10]) assert.ok(2.2 + (s - e.p) * Math.sin(e.angulo) > 0, `u ${u}, apoyo ${e.p}`);
  }
  assert.ok(E.escena({ caso: 'balancin', u: 6, t: 0.5 }).listo);
});
test('plantas: ordenadas de menor a mayor, la del centro mide 4 cm con cualquier dato', () => {
  for (let u = 1; u <= 10; u++) { const e = E.escena({ caso: 'plantas', u, t: 1 }); assert.equal(e.mediana, 4); assert.equal(e.xs[e.orden[2]], 4); cerca(de(e, `maceta${e.orden[2]}`).en[2], 0); }
});
test('zapatos: la moda es la talla 34; con el dato 9 empata la 39 y con el 2, la 32', () => {
  const m = u => E.escena({ caso: 'zapatos', u, t: 1 }).modas;
  assert.deepEqual(m(6), [4]); assert.deepEqual(m(9), [4, 9]); assert.deepEqual(m(2), [2, 4]); assert.deepEqual(m(4), [4]);
});
test('salones: misma media 10; σ² = 2/5 en A y 2u²/5 en B', () => {
  for (let u = 1; u <= 10; u++) { const e = E.escena({ caso: 'salones', u, t: 1 }); cerca(e.media, 10); cerca(e.sigma ** 2, 0.4 * u * u); cerca(e.sigmaA ** 2, 0.4); }
  cerca(E.escena({ caso: 'salones', u: 5, t: 1 }).sigma, Math.sqrt(10));
});
