// Pruebas de la pieza geo-poligonos-3d: respaldo sano, alt con los números del motor, presupuesto y animación sin rearmar.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./geo-poligonos-3d.js');
const M = require('../../poligonos3d.js');
const cada = fn => { for (const caso of M.CASOS) for (const n of [3, 4, 5, 6, 7, 8]) for (const k of caso === 'losetas' ? [3, 4, 5, 6] : [3]) fn(caso, n, k); };

test('el respaldo es un SVG sano y puro, con radio, apotema y lado rotulados', () => cada((caso, n, k) => {
  for (const t of [0, 0.4, 1]) {
    const d = M.escena({ caso, n, k, l: 2, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${n} ${t}`);
    assert.equal(s, P.dibujar(d));
    for (const x of ['>R ', '>a ', '>ℓ ']) assert.ok(s.includes(x), `${caso} ${n}: falta ${x}`);
  }
}));
test('el alt dice los números del motor', () => {
  assert.match(P.alt(M.escena({ caso: 'lapiz', n: 6, l: 2, t: 0 }).datos), /1,73 cm, la apotema.*2 cm, el radio/);
  assert.match(P.alt(M.escena({ caso: 'losetas', n: 5, k: 3, l: 2, t: 1 }).datos), /36°.*dodecaedro/);
});
test('presupuesto de docs/3d.md, y t mueve sin rearmar', () => cada((caso, n, k) => {
  const f0 = P.forma(M.escena({ caso, n, k, l: 2, t: 0 }).datos);
  for (const t of [0.3, 0.9, 1]) {
    const d = M.escena({ caso, n, k, l: 2, t }).datos;
    assert.equal(P.forma(d), f0, `${caso} ${n} ${k} ${t}`);
    assert.ok(P.mallas(d) <= 60, `${caso} ${n}: ${P.mallas(d)} mallas`); assert.ok(P.triangulos(d) < 20000);
  }
}));
test('los rótulos separados no se pisan', () => {
  const c = [{ x: 50, y: 50, w: 40, h: 16 }, { x: 60, y: 54, w: 40, h: 16 }, { x: 55, y: 45, w: 40, h: 16 }], y = P.separar(c);
  for (let i = 0; i < 3; i++) for (let j = 0; j < i; j++) assert.ok(Math.abs(y[i] - y[j]) >= 16);
});
