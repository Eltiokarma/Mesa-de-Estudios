// Pruebas de la pieza arit-mezclas-3d: el respaldo y el alt muestran lo que calcula nucleo/mezclas3d.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./arit-mezclas-3d.js');
const M = require('../../mezclas3d.js');
test('el respaldo es sano, puro y dibuja una unidad por cada una que hay', () => {
  for (const caso of Object.keys(M.CASOS)) for (const [C1, C2] of [[1, 1], [2, 6], [9, 9]]) for (const t of [0, 0.4, 1]) {
    const d = M.escena({ caso, C1, C2, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s)); assert.equal(s, P.dibujar(d));
    assert.equal(s.split('kit-unidad').length - 1, C1 + C2);
    for (const r of Object.values(d.rotulos)) assert.ok(s.includes(r), r);
  }
});
test('el alt dice la media solo cuando la regla queda a nivel', () => {
  assert.match(P.alt(M.escena({ caso: 'cafe', C1: 1, C2: 3, t: 1 }).datos), /a nivel con el apoyo en S\/ 33\./);
  assert.match(P.alt(M.escena({ caso: 'cafe', C1: 1, C2: 3, t: 0 }).datos), /cae hacia la derecha/);
});
test('el tiempo mueve sin rearmar, y las unidades no se enciman', () => {
  assert.equal(P.forma(M.escena({ caso: 'oro', C1: 2, C2: 6, t: 0 }).datos), P.forma(M.escena({ caso: 'oro', C1: 2, C2: 6, t: 0.7 }).datos));
  assert.equal(new Set(Array.from({ length: 9 }, (_, i) => P.lugar(i).join())).size, 9);
});
test('la mezcla queda entre los dos tonos', () => {
  assert.equal(P.tono({ caso: 'pintura', c1: 1, c2: 0 }), P.OBJ.pintura.a); assert.equal(P.tono({ caso: 'pintura', c1: 0, c2: 1 }), P.OBJ.pintura.b);
});
test('los rótulos que se pisan se separan', () => {
  const y = P.separar([{ x: 50, y: 50, w: 40, h: 20 }, { x: 60, y: 55, w: 40, h: 20 }, { x: 200, y: 52, w: 40, h: 20 }]);
  assert.ok(y[1] - y[0] >= 21); assert.equal(y[2], 52);
});
