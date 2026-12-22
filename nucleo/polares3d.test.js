// Pruebas de nucleo/polares3d.js: los valores esperados se sacaron a mano con los triángulos de 30-60 y de 45.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./polares3d.js');
const cerca = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m || ''} ${a} ≠ ${b}`);

test('radar y grúa: (r; θ) cae donde dice el triángulo', () => {
  for (const [r, th, x, y] of [[2, 30, Math.sqrt(3), 1], [4, 150, -2 * Math.sqrt(3), 2], [2, 270, 0, -2], [3, 180, -3, 0], [1, 0, 1, 0], [2, 315, Math.SQRT2, -Math.SQRT2]])
    for (const caso of ['radar', 'grua']) { const e = P.escena({ caso, r, th, m: 1, n: 3, t: 0.3 }); cerca(e.x, x); cerca(e.y, y); }
});
test('la antena da una vuelta y el eco se enciende justo al pasar por el bote', () => {
  const eco = t => P.escena({ caso: 'radar', r: 2, th: 90, t }).datos.eco;
  assert.equal(eco(0.25), 1); assert.equal(eco(0.2), 0); assert.ok(Math.abs(eco(0.25 + 30 / 360) - 0.5) < 1e-9); assert.equal(eco(0.6), 0);
});
test('la grúa primero gira, después corre el carro y al final baja la carga', () => {
  const d = t => P.escena({ caso: 'grua', r: 3, th: 120, t }).datos;
  assert.equal(d(0).pluma, 0); cerca(d(0.2).pluma, 60); cerca(d(0.4).pluma, 120); cerca(d(0.4).carro, P.R0);
  cerca(d(0.65).carro, 3); cerca(d(0.65).alto, P.ALTA); cerca(d(1).alto, P.BAJA); cerca(d(1).pluma, 120);
});
test('escalera: potencias calculadas a mano', () => {
  const p = P.potencias(1.2, 60, 3); cerca(p[1].largo, 1.44); cerca(p[2].largo, 1.728); assert.equal(p[2].giro, 180); cerca(p[2].x, -1.728); cerca(p[2].y, 0);
  const i = P.potencias(1, 90, 4).map(q => [q.x, q.y]); assert.deepEqual(i, [[0, 1], [-1, 0], [0, -1], [1, 0]]);
});
test('escalera: coincide con multiplicar (a + bi) paso a paso', () => {
  const [a, b] = P.xy(0.9, 75); let x = 1, y = 0;
  for (const q of P.potencias(0.9, 75, 6)) { [x, y] = [x * a - y * b, x * b + y * a]; cerca(q.x, x); cerca(q.y, y); }
});
