// Pruebas de nucleo/proporcion3d.js: los valores esperados se calcularon a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./proporcion3d.js');
const y = (caso, n, h) => D.escena({ caso, n, h, t: 1 }).y;
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} no es ${b}`);

test('valores calculados a mano', () => {
  [60, 30, 20, 15, 12, 10].forEach((v, i) => cerca(y('tanque', i + 1), v));
  [6, 3, 2, 1.5, 1.2, 1].forEach((v, i) => cerca(y('engranajes', i + 1), v));
  [36, 9, 4, 2.25, 1.44, 1].forEach((v, i) => cerca(y('linterna', i + 1), v));
  for (const [n, h, d] of [[1, 4, 24], [2, 8, 6], [3, 4, 8], [4, 6, 4], [5, 4, 4.8], [6, 8, 2]]) cerca(y('muro', n, h), d);
});
test('el tanque sube parejo y se detiene lleno', () => {
  cerca(D.escena({ caso: 'tanque', n: 2, t: 0.25 }).litros, 300);
  cerca(D.escena({ caso: 'tanque', n: 6, t: 0.5 }).litros, 600);
  assert.equal(D.escena({ caso: 'tanque', n: 6, t: 0.5 }).datos.abierto, false);
});
test('los engranajes pasan los mismos dientes por el contacto', () => {
  for (let n = 1; n <= 6; n++) { const [a, b] = D.escena({ caso: 'engranajes', n, t: 0.4 }).datos.angulos; cerca(a * 24, -b * 8 * n); }
});
test('el bloque tiene siempre 96 cubos, sin repetir, y cabe en obreros × horas', () => {
  for (const h of [4, 6, 8]) for (let n = 1; n <= 6; n++) {
    const { cubos } = D.escena({ caso: 'muro', n, h, t: 1 }).datos;
    assert.equal(new Set(cubos.map(String)).size, 96);
    assert.ok(cubos.every(([d, q, o]) => d < 96 / (n * h) && q < h && o < n));
  }
});
