// Pruebas de nucleo/redondos3d.js: los valores están calculados a mano, no con el mismo código.
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./redondos3d.js');
const cerca = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('medidas a mano', () => {
  cerca(D.medir({ caso: 'rueda', r: 3 }).L, 18.8495559, 1e-6);
  cerca(D.medir({ caso: 'pizza', r: 4 }).S, 50.2654825, 1e-6);
  const c = D.medir({ caso: 'colchoneta', r: 2, R: 8 }); assert.equal(c.SPi, 60); cerca(c.largo, 94.2477796, 1e-6);
  assert.equal(D.medir({ caso: 'cabra', r: 4 }).SPi, 12);      // ¾ · 16
  assert.equal(D.medir({ caso: 'cabra', r: 6 }).SPi, 29);      // 27 + 2 cuartos de radio 2
  const p = D.medir({ caso: 'pista', r: 5, R: 8 }); assert.equal(p.difPi, 6); cerca(p.afuera - p.adentro, 18.8495559, 1e-6);
});
test('la rueda termina a 2πr de la salida y la marca vuelve al piso', () => {
  const o = D.escena({ caso: 'rueda', r: 3, R: 8, t: 1 }).datos.objs.find(x => x.id === 'marca');
  cerca(o.en[0], 18.8495559, 1e-6); cerca(o.en[1], 0, 1e-6);
});
test('al desenrollar, el canto cubre siempre lo mismo', () => {
  for (const t of [0, 0.3, 0.5, 0.7, 1]) {
    const b = D.escena({ caso: 'colchoneta', r: 3, R: 9, t }).datos.objs, a = b.find(x => x.id === 'rollo'), h = b.find(x => x.id === 'hoja');
    cerca(Math.PI * (a.R ** 2 - 9) + 2 * h.tam[0], 226.1946711, 1);   // π(81 − 9) = 72π
  }
});
test('la cabra no entra en la casa y lo que barre mide lo que dice', () => {
  for (const [r, S] of [[2, 9.42477796], [4, 37.6991118], [6, 91.1061870]]) {
    for (let q = 0; q <= 1; q += 0.01) { const p = D.cabra(r, q).pos; assert.ok(!(p[0] > 1e-6 && p[0] < 4 - 1e-6 && p[1] < -1e-6 && p[1] > -4 + 1e-6), `${r} ${q}`); }
    const T = D.escena({ caso: 'cabra', r, R: 8, t: 1 }).datos.regiones[0].tris;
    const s = T.reduce((x, [a, b, c]) => x + Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])) / 2, 0);
    assert.ok(Math.abs(s - S) < 0.02 * S, `${r}: ${s} ≠ ${S}`);
  }
});
test('los corredores dan la vuelta y vuelven a la salida; al de afuera le falta la diferencia', () => {
  const c = D.corredor(5, 20 + 10 * Math.PI); cerca(c.pos[0], 0); cerca(c.pos[1], 5);
  const m = D.corredor(5, 5 + 5 * Math.PI); cerca(m.pos[0], 5); cerca(m.pos[1], -5);
});
