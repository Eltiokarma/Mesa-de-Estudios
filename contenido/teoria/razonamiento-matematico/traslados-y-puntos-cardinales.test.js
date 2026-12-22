// Prueba de la mesa 3D «La ruta en la maqueta»: cada reto se logra con un caso resuelto a mano y no con el inicial.
const test = require('node:test');
const assert = require('node:assert/strict');
const U = require('./traslados-y-puntos-cardinales.js');
test('los retos de la mesa 3D se logran con casos resueltos a mano', () => {
  const m = U.laboratorio[0]; assert.equal(m.id, 'ruta-en-la-maqueta');
  const v = (caso, e, n, k, t = 1) => ({ caso, vista: 'maqueta', e, n, k, t }), [norte, cinco, tres, sur, dos] = m.invitaciones, ini = v('ciudad', 4, 2, 1, 0);
  for (const r of m.invitaciones) assert.ok(!r.logrado(ini, []));
  assert.ok(norte.logrado(v('ciudad', 3, 2, 3), [])); assert.ok(!norte.logrado(v('ciudad', 3, 0, 3), []));
  assert.ok(cinco.logrado(v('barco', 4, 3, 0), [])); assert.ok(tres.logrado(v('dron', 2, 1, 2), []));
  assert.ok(!tres.logrado(v('dron', 3, 0, 0), [])); assert.ok(sur.logrado(v('sombra', 1, 0, 0, 0.5), []));
  assert.ok(dos.logrado(ini, [v('ciudad', 2, 1, 0), v('ciudad', 3, 1, 1)])); assert.ok(!dos.logrado(ini, [v('ciudad', 2, 1, 0), v('ciudad', 2, 1, 0)]));
});
