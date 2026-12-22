// Valores calculados a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./analitica3d.js');
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('los cinco casos, con cuentas hechas a mano', () => {
  cerca(M.calcular({ caso: 'dron', x: 2, y: 2 }).d, 5);            // 4 y 3
  cerca(M.calcular({ caso: 'dron', x: 6, y: 4 }).d ** 2, 89);      // 8 y 5
  cerca(M.calcular({ caso: 'carretera', x: 4, y: 4 }).m, 0.5);     // 4 ÷ 8
  cerca(M.calcular({ caso: 'carretera', x: 6, y: 1 }).m, 0.1);     // 1 ÷ 10
  assert.deepEqual(M.calcular({ caso: 'puente', x: 2, y: 3 }).M, [-1, 1]);
  assert.equal(M.calcular({ caso: 'aspersor', x: 4, y: 2 }).r2, 13);
  cerca(M.calcular({ caso: 'aspersor', x: 4, y: 4 }).r, 5);
  cerca(M.calcular({ caso: 'aspersor', x: 5, y: 3 }).r, 5);
  const a = M.calcular({ caso: 'antena', x: 6, y: 3 });            // 36 = 4p · 3
  cerca(a.p, 3); cerca(a.QF, 6); cerca(a.QD, 6);
});

test('el agua cae siempre a r del centro y el dron va de A a Q', () => {
  for (const t of [0, 0.2, 0.55, 1]) {
    const g = M.escena({ caso: 'aspersor', x: 4, y: 4, t }).datos.moviles[7].en;
    cerca(Math.hypot(g[0] - 1, g[2]), 5); cerca(g[1], 0);
  }
  assert.deepEqual(M.escena({ caso: 'dron', x: 2, y: 2, t: 0.5 }).datos.moviles[0].en, [0, 2.4, -0.5]);
});

test('en la antena todo punto equidista de foco y directriz, y las señales llegan juntas al foco', () => {
  for (let x = 2; x <= 6; x++) for (let y = 1; y <= 4; y++) {
    const { datos, p } = M.escena({ caso: 'antena', x, y, t: 1 });
    for (const q of datos.curva) cerca(Math.hypot(q[0], q[1] - p), q[1] + p);
    for (const m of datos.moviles) assert.ok(dist(m.en, [0, p, 0]) < 1e-9);
  }
});
