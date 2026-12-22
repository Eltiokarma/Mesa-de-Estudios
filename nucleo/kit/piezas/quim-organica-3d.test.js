// Pruebas de la pieza quim-organica-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-organica-3d.js');
const O = require('../../organica3d.js');

test('el respaldo es un SVG sano y puro, con todos los átomos y los rótulos', () => {
  for (const caso of O.CASOS) for (const h of ['si', 'no']) {
    const d = O.escena({ caso, h, t: 0.3 }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), caso);
    assert.equal(s, P.dibujar(d));
    assert.equal(s.split('class="kit-atomo"').length - 1, d.atomos.length, caso);
    for (const r of d.rotulos) assert.ok(s.includes(r.texto), r.texto);
  }
});

test('el alt nombra la sustancia, su fórmula y su familia', () => {
  assert.match(P.alt(O.escena({ caso: 'alcohol' }).datos), /etanol, C₂H₆O.*OH.*un alcohol/);
  assert.match(P.alt(O.escena({ caso: 'platano' }).datos), /C₇H₁₄O₂.*COO.*un éster/);
  assert.match(P.alt(O.escena({ caso: 'pescado' }).datos), /trimetilamina.*una amina/);
});

test('girar conserva las distancias', () => {
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), a = [1, 2, 3], b = [-2, 0.5, 1];
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) assert.ok(Math.abs(d(P.girar(a, g, i), P.girar(b, g, i)) - d(a, b)) < 1e-9);
});

test('mientras corre t la forma no cambia y se cumple el presupuesto de 60 mallas', () => {
  for (const caso of O.CASOS) {
    const f0 = P.forma(O.escena({ caso, t: 0 }).datos);
    for (const t of [0.05, 0.5, 1]) assert.equal(P.forma(O.escena({ caso, t }).datos), f0);
    assert.ok(P.mallas(O.escena({ caso }).datos) <= 60, caso);
  }
});
