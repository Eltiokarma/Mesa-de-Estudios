// Pruebas de la pieza «geo-torno-3d»: el alt y el respaldo plano dicen lo que calcula nucleo/torno3d.js; lo barrido
// crece con el ángulo; el arrastre lee el punto del dedo; girar la vista no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./geo-torno-3d.js');
const M = require('../../torno3d.js');

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['geo-torno-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el alt dice el sólido, el volumen y el área del motor', () => {
  for (const caso of M.CASOS) {
    const d = { caso, r: 2, h: 3, grados: 360 }, R = M.region(caso, 2, 3);
    assert.ok(P.alt(d).includes(R.solido), caso);
    assert.ok(P.alt(d).includes(`volumen ${M.enPi(R.Vpi)}`), caso);
    assert.ok(P.alt(d).includes(`área ${M.enPi(R.Api)}`), caso);
  }
  assert.match(P.alt({ caso: 'semielipse', r: 2, h: 4, grados: 360 }), /una esfera: volumen 32π\/3 y área 16π/);
  assert.match(P.alt({ caso: 'rectangulo', r: 2, h: 3, grados: 120 }), /gira 120° de 360°.*barrió un volumen de 4π de 12π/);
});

test('respaldo plano: sin girar, solo la región; con más ángulo, más superficie dibujada', () => {
  const cero = P.dibujar({ caso: 'rectangulo', r: 2, h: 3, grados: 0 });
  assert.match(cero, /^<svg/);
  assert.ok(!/NaN|undefined/.test(cero));
  assert.equal((cero.match(/<polygon /g) || []).length, 2);      // el plato y la región
  const n = g => (P.dibujar({ caso: 'trapecio', r: 2, h: 3, grados: g }).match(/<polyline /g) || []).length;
  assert.ok(n(90) < n(270) && n(270) <= n(360));
  for (const caso of M.CASOS) assert.ok(!/NaN|undefined/.test(P.dibujar({ caso, r: 3, h: 6, grados: 210 })));
  assert.match(cero, /data-prueba="plato"/);
});

test('las cotas miden r y h; el tirador está donde va la región', () => {
  const pl = P.plano({ caso: 'triangulo', r: 2, h: 4, grados: 90, vista: { giro: 0, inclinacion: 0 } });
  const E = 50;   // escala del respaldo
  assert.ok(Math.abs((pl.radio[1][0] - pl.radio[0][0]) - 2 * P.K * E) < 1e-9);
  assert.ok(Math.abs((pl.altura[0][1] - pl.altura[1][1]) - 4 * P.K * E) < 1e-9);
  assert.ok(Math.abs(pl.tirador[0] - pl.eje[0][0]) < 1e-9, 'a 90°, de frente, el tirador queda sobre el eje');
});

test('arrastrar lee el ángulo, el radio y la altura del punto del dedo', () => {
  const rayo = (o, v) => ({ origin: { x: o[0], y: o[1], z: o[2] }, direction: { x: v[0], y: v[1], z: v[2] } });
  const th = { userData: { arrastre: 'th' } }, r = { userData: { arrastre: 'r' } }, h = { userData: { arrastre: 'h' } };
  const d = { caso: 'rectangulo', r: 2, h: 3, grados: 120 };
  // Rayo vertical que cae sobre el plato en el punto a 90° (x = 0, z = −1).
  assert.ok(Math.abs(P.arrastrar(th, rayo([0, 5, -1], [0, -1, 0]), d).th - 90) < 1e-9);
  assert.equal(P.arrastrar(th, rayo([1, 5, -0.01], [0, -1, 0]), Object.assign({}, d, { grados: 345 })).th, 360);
  assert.equal(P.arrastrar(th, rayo([1, 5, 0.01], [0, -1, 0]), Object.assign({}, d, { grados: 15 })).th, 0);
  // Rayo de frente que atraviesa el plano de la región (z = 0) en x = 1,1 e y = Y0 + 2,2.
  assert.ok(Math.abs(P.arrastrar(r, rayo([1.1, 0, 5], [0, 0, -1]), d).r - 1.1 / P.K) < 1e-9);
  assert.ok(Math.abs(P.arrastrar(h, rayo([0, P.Y0 + 2.2, 5], [0, 0, -1]), d).h - 2.2 / P.K) < 1e-9);
  assert.equal(P.arrastrar({ userData: {} }, rayo([0, 0, 5], [0, 0, -1]), d), null);
});

test('girar la vista no cambia lo que dice', () => {
  const a = { caso: 'anillo', r: 3, h: 4, grados: 270 }, b = Object.assign({ vista: { giro: -50, inclinacion: 60 } }, a);
  assert.equal(P.alt(a), P.alt(b));
  assert.notEqual(P.dibujar(a), P.dibujar(b));
});
