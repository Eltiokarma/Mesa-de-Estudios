// Pruebas de la pieza rm-orden-3d: el respaldo y el alt dicen lo que calcula nucleo/orden3d.js, y el presupuesto se cumple.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./rm-orden-3d.js');
const O = require('../../orden3d.js');
const VALS = [[1, 2, 3, 4], [3, 1, 4, 2], [2, 3, 1, 4], [4, 4, 4, 4], [2, 1, 2, 1]];
test('el respaldo es un SVG sano, con las personas, los puestos y cada pista con su marca', () => {
  for (const caso of O.CASOS) for (const [a, b, c, d] of VALS) {
    const x = O.escena({ caso, a, b, c, d }).datos, s = P.dibujar(x);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), caso);
    assert.equal(s, P.dibujar(x));
    assert.equal(s.split('class="kit-persona"').length - 1, 4);
    for (const q of x.pistas) assert.ok(s.includes(`${q.ok === null ? '○' : q.ok ? '✓' : '✗'} ${q.t}`), `${caso}: ${q.t}`);
    for (const g of O.GENTE) assert.ok(s.includes(g));
  }
});
test('el alt dice dónde está cada uno y qué pistas se cumplen', () => {
  assert.match(P.alt(O.escena({ caso: 'edificio', a: 3, b: 1, c: 4, d: 2 }).datos), /Ana en el 3, Beto en el 1.*arriba que Beto \(se cumple\)/);
  assert.match(P.alt(O.escena({ caso: 'calle', a: 1, b: 2, c: 3, d: 4 }).datos), /impar \(no se cumple\)/);
});
test('mover a alguien no rearma la escena y hay 60 mallas como máximo', () => {
  for (const caso of O.CASOS) {
    const x = O.escena({ caso, a: 1, b: 2, c: 3, d: 4 }).datos, y = O.escena({ caso, a: 2, b: 1, c: 4, d: 3 }).datos;
    assert.equal(P.forma(x), P.forma(y));
    assert.ok(P.mallas(x) <= 60, `${caso}: ${P.mallas(x)}`);
  }
});
