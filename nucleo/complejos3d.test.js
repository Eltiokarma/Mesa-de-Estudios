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
test('puente: la altura escrita es (x − a)² + b² y vale 0 en a ± bi (a mano: (2i)² + 4 = −4 + 4 = 0)', () => {
  assert.equal(e('puente', 1, 2, 0).altura, '(x − 1)² + 4'); assert.equal(e('puente', -3, 3, 0).altura, '(x + 3)² + 9'); assert.equal(e('puente', 0, 3, 0).altura, 'x² + 9');
  assert.ok(e('puente', 1, 2, 0).datos.rotulos.some(r => r.texto === 'altura = (x − 1)² + 4'));
  // (x − a)² + b² con x = a ± bi, multiplicando complejos a mano: (±bi)² = −b².
  for (const [a, b] of [[1, 2], [-3, 3], [0, 3], [2, 1]]) for (const sg of [1, -1]) {
    const d = [0, sg * b], cuad = [d[0] * d[0] - d[1] * d[1], 2 * d[0] * d[1]];
    casi([cuad[0] + b * b, cuad[1]], [0, 0]);
    casi([e('puente', a, b, sg > 0 ? 8 * (2 * b + 0.5) / (2 * b + 1) : 8 * 0.5 / (2 * b + 1)).p], [0]);
  }
});
test('patio: una distancia que no es entera se escribe con su raíz y «≈»', () => {
  assert.equal(e('patio', -3, 1, 8).moduloTexto, '√2 ≈ 1,41');   // (−3 + i) + (2 − 2i) = −1 − i; √(1 + 1)
  assert.equal(e('patio', 1, 2, 8).moduloTexto, '3');            // (1 + 2i) + (2 − 2i) = 3
  assert.equal(e('patio', 2, 1, 8).moduloTexto, '√17 ≈ 4,12');   // 4 − i; √(16 + 1) = 4,123…
  assert.match(e('patio', -3, 1, 8).datos.alt, /a √2 ≈ 1,41 del origen/);
});
test('textos', () => {
  assert.equal(C.texto({ re: 0, im: -1 }), '−i'); assert.equal(C.texto({ re: 2, im: -3 }), '2 − 3i'); assert.equal(C.texto({ re: 0, im: 0 }), '0');
});
