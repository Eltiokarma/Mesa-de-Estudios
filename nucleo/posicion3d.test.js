// Pruebas de nucleo/posicion3d.js. Los valores esperados están calculados a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./posicion3d.js');
const cerca = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('r es positivo y el cuadrante sale de los signos de x e y', () => {
  for (const [x, y, r, q] of [[3, 4, 5, 1], [-3, 4, 5, 2], [-3, -4, 5, 3], [4, -3, 5, 4], [0, -4, 4, 0], [-2, 0, 2, 0]]) for (const caso of M.CASOS) {
    const s = M.escena({ caso, x, y, t: 1 }); cerca(s.r, r); assert.equal(s.cuad, q); assert.equal(s.px, x); assert.equal(s.py, y);
  }
  assert.equal(M.rTexto(-2, 3), '√13'); assert.equal(M.rTexto(-3, -4), '5');
});
test('el ángulo se mide desde el eje x positivo, de 0° a 360°', () => {
  for (const [x, y, a] of [[2, 0, 0], [3, 3, 45], [0, 1, 90], [-2, 2, 135], [-1, 0, 180], [-4, -4, 225], [0, -3, 270], [1, -1, 315]]) cerca(M.angulo(x, y), a);
});
test('mientras el lado final gira, r no cambia; a mitad del giro va por la mitad del ángulo', () => {
  for (let t = 0; t <= 1.0001; t += 0.05) { const s = M.escena({ caso: 'faro', x: -3, y: -4, t }); cerca(Math.hypot(s.px, s.py), 5); }
  const s = M.escena({ caso: 'grua', x: -4, y: 0, t: 0.35 }); cerca(s.px, 0); cerca(s.py, 4);
  const o = M.escena({ caso: 'grua', x: -4, y: 0, t: 0 }); cerca(o.px, 4); cerca(o.py, 0);
});
test('el codo del robot queda a un tramo del hombro y a un tramo de la pinza', () => {
  for (const r of [1, 3, 5, Math.sqrt(32)]) {
    const c = M.codo(r); cerca(Math.hypot(c.u, c.h - 1.1), 3.2); cerca(Math.hypot(r - c.u, c.h - 0.75), 3.2); assert.ok(c.h > 1.1);
  }
});
test('P en el origen: no hay lado final', () => {
  const s = M.escena({ caso: 'robot', x: 0, y: 0, t: 0.3 }); assert.equal(s.sinLado, true); assert.match(s.datos.alt, /no hay lado final/);
});
test('mientras gira, los rótulos dan el signo del punto que viaja; al llegar, los valores de P', () => {
  // P(−3; −4): θ = 180° + 53,13° = 233,13°. En t = 0,35 va por la mitad, 116,57°: x = 5 cos 116,57° = −2,24 e y = 4,47.
  const a = M.escena({ caso: 'faro', x: -3, y: -4, t: 0.35 });
  cerca(a.px, -2.236, 1e-3); cerca(a.py, 4.472, 1e-3);
  assert.deepEqual([a.datos.rotulos.x, a.datos.rotulos.y, a.datos.rotulos.r], ['x < 0', 'y > 0', 'r = 5']);
  assert.deepEqual(a.lee, { x: 'x = −3', y: 'y = −4', r: 'r = 5' });
  const b = M.escena({ caso: 'faro', x: -3, y: -4, t: 0.7 });
  assert.deepEqual([b.datos.rotulos.x, b.datos.rotulos.y], ['x = −3', 'y = −4']);
  // P(−4; 0) a mitad del giro (90°): el punto pasa por el eje y, x no tiene signo y su rótulo se calla.
  const c = M.escena({ caso: 'grua', x: -4, y: 0, t: 0.35 });
  assert.deepEqual([c.datos.rotulos.x, c.datos.rotulos.y], ['', 'y > 0']);
  // Al salir (t = 0) el punto está en (r; 0): solo x tiene signo.
  const o = M.escena({ caso: 'molino', x: 4, y: 3, t: 0 });
  assert.deepEqual([o.datos.rotulos.x, o.datos.rotulos.y, o.lee.x], ['x > 0', '', 'x = 4']);
  // Ningún rótulo de la figura lleva, mientras gira, un número distinto del de P.
  for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) for (const t of [0, 0.1, 0.33, 0.5, 0.69]) {
    const r = M.escena({ caso: 'robot', x, y, t }).datos.rotulos;
    for (const k of ['x', 'y']) assert.match(r[k], /^$|^[xy] [<>] 0$/, `${x} ${y} ${t}: ${r[k]}`);
  }
});
