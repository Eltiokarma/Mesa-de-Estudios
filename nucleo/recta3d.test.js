// Pruebas de nucleo/recta3d.js: pendientes e inclinaciones calculadas a mano, con triángulos conocidos.
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('./recta3d.js');
const cerca = (a, b, e = 0.05) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const e = (caso, dx, dy, t = 0) => R.escena({ caso, dx, dy, t });

test('pendiente e inclinación calculadas a mano', () => {
  for (const [dx, dy, m, th] of [[4, 4, 1, 45], [4, 3, 0.75, 36.87], [3, 4, 4 / 3, 53.13], [4, -4, -1, 135], [4, -2, -0.5, 153.43], [4, 2, 0.5, 26.57], [5, 0, 0, 0]]) {
    for (const c of ['teleferico', 'escalera', 'tobogan', 'vigas']) { const r = e(c, dx, dy); cerca(r.m, m, 1e-9); cerca(r.theta, th); }
  }
});
test('la vertical tiene 90° y no tiene pendiente', () => {
  for (const c of R.CASOS) for (const dy of [3, -3]) { const r = e(c, 0, dy); assert.equal(r.m, null); assert.equal(r.theta, 90); assert.match(r.datos.alt, /no tiene pendiente/); }
});
test('la carretera: 4 m de subida en 50 m de avance es 8 %, y 1 m en 10 m, 10 %', () => {
  cerca(e('carretera', 5, 4).porcentaje, 8, 1e-9); cerca(e('carretera', 1, 1).porcentaje, 10, 1e-9); cerca(e('carretera', 5, 4).theta, 4.57);
  assert.equal(e('carretera', 5, 4).datos.rotulos.find(x => x.id === 'senal').texto, '8 %');
});
test('vigas perpendiculares (−1/m) y pasamanos paralelo (misma m)', () => {
  cerca(e('vigas', 4, 2).m2, -2, 1e-9); cerca(e('vigas', 3, -4).m2, 0.75, 1e-9); cerca(e('vigas', 0, 3).m2, 0, 1e-9); assert.equal(e('vigas', 3, 0).m2, null);
  cerca(e('escalera', 6, 3).m2, 0.5, 1e-9);
});
test('lo dibujado tiene la pendiente que se lee, y las vigas se cruzan en ángulo recto', () => {
  for (const c of R.CASOS) for (let dx = 0; dx <= 6; dx++) for (let dy = -4; dy <= 4; dy++) {
    const r = e(c, dx, dy, 0.3), l = r.datos.lineas.find(x => x.id === 'm'), q = r.datos.lineas.find(x => x.id === 'm2');
    assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(r.datos)) && !JSON.stringify(r.datos.solidos).includes('null'), `${c} ${dx} ${dy}`);
    if (!dx && !dy) { assert.ok(r.punto && !l); continue; }
    const v = [l.a[0] - l.de[0], l.a[1] - l.de[1]];
    if (r.m !== null) cerca(v[1] / v[0], r.m, 1e-9); else cerca(v[0], 0, 1e-9);
    if (q) { const w = [q.a[0] - q.de[0], q.a[1] - q.de[1]]; if (c === 'vigas') cerca(v[0] * w[0] + v[1] * w[1], 0, 1e-9); else cerca(v[0] * w[1] - v[1] * w[0], 0, 1e-9); }
  }
});
