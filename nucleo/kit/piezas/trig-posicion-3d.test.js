// Pruebas de la pieza trig-posicion-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./trig-posicion-3d.js');
const M = require('../../posicion3d.js');

test('el respaldo plano es sano, puro y dice x, y y r del motor en todos los casos', () => {
  for (const caso of M.CASOS) for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) for (const t of [0, 0.3, 1]) {
    const d = M.escena({ caso, x, y, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${x} ${y} ${t}`);
    assert.equal(s, P.dibujar(d));
    // «x < 0» va escapado en el SVG; un rótulo vacío (el punto que viaja pasa por un eje) no deja texto suelto.
    if (x || y) for (const k of ['x', 'y', 'r']) assert.ok(s.includes(`>${d.rotulos[k].replace('<', '&lt;')}</text>`), `${caso} ${x} ${y} ${t} ${k}`);
    for (const t of ['>x</text>', '>y</text>', '>I</text>', '>II</text>', '>III</text>', '>IV</text>']) assert.ok(s.includes(t), `falta ${t}`);
  }
  assert.match(P.alt(M.escena({ caso: 'grua', x: -3, y: -4, t: 1 }).datos), /cuadrante III: x = −3, y = −4 y r = 5/);
});
test('la animación solo mueve: la forma no cambia con t ni con P', () => {
  for (const caso of M.CASOS) {
    const f = P.forma(M.escena({ caso, x: 3, y: 4, t: 0 }).datos);
    for (const t of [0.2, 0.7, 1]) assert.equal(P.forma(M.escena({ caso, x: -2, y: 1, t }).datos), f);
  }
});
test('girar conserva las distancias', () => {
  const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), a = [1, 2, 3], b = [-2, 0.5, 1];
  for (const [g, i] of [[35, 20], [-80, 60]]) assert.ok(Math.abs(D(P.girar(a, g, i), P.girar(b, g, i)) - D(a, b)) < 1e-9);
});
test('los rótulos separados no se pisan', () => {
  const cs = [{ x: 50, y: 50, w: 40, h: 20 }, { x: 60, y: 55, w: 40, h: 20 }, { x: 55, y: 45, w: 40, h: 20 }], y = P.separar(cs);
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(Math.abs(y[i] - y[j]) >= 20);
});
