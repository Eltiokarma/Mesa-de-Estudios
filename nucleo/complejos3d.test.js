// Pruebas de nucleo/complejos3d.js. Los valores esperados están calculados a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./complejos3d.js');
const e = (caso, a, b, t) => C.escena({ caso, a, b, t });
const casi = (p, q) => p.forEach((x, i) => assert.ok(Math.abs(x - q[i]) < 1e-9, `${p} ≠ ${q}`));

test('escalera: cada piso gira 90° y se repite cada cuatro', () => {
  for (const [t, re, im] of [[0, 2, 1], [1, -1, 2], [2, -2, -1], [3, 1, -2], [4, 2, 1], [7, 1, -2], [8, 2, 1]]) {
    const r = e('escalera', 2, 1, t);
    casi([r.res.re, r.res.im, r.punta.re, r.punta.im], [re, im, re, im]);
  }
});
test('lago: el conjugado cambia solo la parte imaginaria', () => {
  const r = e('lago', -3, 2, 8), f = r.datos.flechas[1];
  casi([r.res.re, r.res.im], [-3, -2]); casi(f.a, [-3, -2, 0]);
  casi(r.datos.objetos.find(o => o.movil).en, [-3, -2, 0]);
});
test('patio: la suma y su distancia', () => {
  let r = e('patio', 1, 2, 8); casi([r.res.re, r.res.im, r.moduloRes], [3, 0, 3]); casi([r.camina.re, r.camina.im], [3, 0]);
  r = e('patio', -2, 2, 8); casi([r.res.re, r.res.im, r.moduloRes], [0, 0, 0]);
  r = e('patio', 2, 1, 3); casi([r.camina.re, r.camina.im], [2, 1]);
  casi([e('patio', 2, 1, 0).moduloRes], [Math.sqrt(17)]);
});
test('puente: el arco vale b² en el centro y 0 en las raíces; el cable no baja de b²', () => {
  const r = e('puente', 1, 2, 4); casi([r.s, r.p], [0, 4]); casi([r.res.re, r.res.im], [1, -2]);
  casi([e('puente', 1, 2, 7.2).p], [0]); casi([e('puente', 1, 2, 0.8).p], [0]);
  casi([Math.min(...r.datos.curvas[0].pts.map(p => p[1]))], [4 / 3]);
});
test('textos', () => {
  assert.equal(C.texto({ re: 0, im: -1 }), '−i'); assert.equal(C.texto({ re: 2, im: -3 }), '2 − 3i'); assert.equal(C.texto({ re: 0, im: 0 }), '0');
});
