// Pruebas del motor de la mesa 3D de Elementos recreativos. Los valores se hallaron a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./recreativos3d.js');
const e = (caso, n, t) => M.escena({ caso, n, t });

test('todo dado puesto en la mesa es el dado de la unidad: opuestas suman 7 y el mismo sentido de giro', () => {
  for (let n = 1; n <= 6; n++) for (let q = 0; q < 4; q++) {
    const m = M.postura(n, q), c = M.caras(m);
    assert.equal(c.arriba, n);
    assert.equal(c.arriba + c.abajo, 7); assert.equal(c.frente + c.atras, 7); assert.equal(c.izquierda + c.derecha, 7);
    const det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    assert.equal(det, 1);
  }
});
test('torre de cuatro: tapadas 27, 26, 25, 24, 23 y 22 con el 1 a 6 arriba; abrirla no cambia la cuenta', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(n => e('torre', n, 0).T), [27, 26, 25, 24, 23, 22]);
  assert.equal(e('torre', 5, 0).V, 61);                       // 84 − 23
  for (const t of [0, 2.5, 6, 11]) assert.equal(e('torre', 5, t).T, 23);
  assert.deepEqual(e('torre', 5, 0).datos.dados.map(d => d.en[1]), [3.5, 2.5, 1.5, 0.5]);
});
test('rincón: con el 1 arriba se ven 1, 2 y 4; tapados 6, 5 y 3', () => {
  const r = e('rincon', 1, 0);
  assert.equal(r.V, 7); assert.equal(r.T, 14);
  assert.deepEqual(r.datos.dados[0].tapadas, [6, 5, 3]);
  assert.deepEqual(r.datos.dados[0].en, [0.5, 0.5, 0.5]);
});
test('rueda: 1, 3, 2, 1 y, al cerrar la primera vuelta, el 3 (a mano); a los 12 vuelcos vuelve como al inicio', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(t => e('rueda', 1, t).arriba), [1, 3, 2, 1, 3]);
  const v = e('rueda', 1, 4); assert.equal(v.frente, 1); assert.equal(v.derecha, 5); assert.equal(v.igual, false);
  assert.equal(e('rueda', 1, 8).igual, false);
  for (let n = 1; n <= 6; n++) assert.equal(e('rueda', n, 12).igual, true);
});
test('rueda: el dado nunca atraviesa la mesa y su punto más bajo la toca', () => {
  for (let t = 0; t <= 12; t += 0.125) {
    const d = e('rueda', 3, t).datos.dados[0];
    const bajo = d.en[1] - d.rot[1].reduce((s, x) => s + Math.abs(x), 0) / 2;
    assert.ok(Math.abs(bajo) < 1e-9, `t=${t}: ${bajo}`);
  }
});
test('cerillas: 9 en el plano y 6 al cerrar, todas del mismo largo; la altura es 2·√(2/3) = 1,633', () => {
  assert.equal(e('cerillas', 1, 0).c, 9); assert.equal(e('cerillas', 1, 6).c, 6);
  for (const t of [0, 2, 3, 6]) for (const [a, b] of e('cerillas', 1, t).palos) assert.ok(Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 2) < 1e-9);
  for (const p of e('cerillas', 1, 6).puntas) { assert.ok(Math.abs(p[1] - 1.632993) < 1e-5); assert.ok(Math.hypot(p[0], p[2]) < 1e-9); }
});
