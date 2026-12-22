// Pruebas de nucleo/mezclas3d.js: medias hechas a mano, equilibrio de la regla y recorrido del apoyo.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./mezclas3d.js');
const casi = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} y ${b}`);
test('la media de cada caso, calculada a mano', () => {
  for (const [caso, C1, C2, m] of [['cafe', 1, 3, 33], ['cafe', 2, 6, 33], ['cafe', 5, 1, 26], ['jugo', 3, 1, 25], ['jugo', 1, 4, 80], ['pintura', 2, 1, 20], ['pintura', 1, 5, 50], ['oro', 1, 2, 20], ['oro', 4, 4, 18], ['oro', 9, 3, 15]])
    casi(M.escena({ caso, C1, C2, t: 1 }).media, m);
});
test('a nivel, cada cantidad por su distancia al apoyo da lo mismo; el apoyo queda más cerca de lo que más hay', () => {
  for (const caso of Object.keys(M.CASOS)) for (let C1 = 1; C1 <= 9; C1++) for (let C2 = 1; C2 <= 9; C2++) {
    const r = M.escena({ caso, C1, C2, t: 1 }), d1 = r.apoyo + M.X, d2 = M.X - r.apoyo;
    casi(C1 * d1, C2 * d2); assert.ok(r.nivel);
    assert.equal(Math.sign(d2 - d1), Math.sign(C1 - C2));
  }
});
test('con el apoyo en el medio, la regla cae hacia donde hay más', () => {
  const t = (C1, C2) => M.escena({ caso: 'cafe', C1, C2, t: 0 });
  assert.ok(t(6, 2).tilt > 0); assert.ok(t(2, 6).tilt < 0); assert.ok(t(4, 4).nivel);
  casi(t(2, 6).apoyo, 0); assert.equal(t(2, 6).datos.rotulos.media, '?');
  casi(t(2, 6).tilt, -6);   // 24 · (2 − 6) · X / (8 · 2X)
});
