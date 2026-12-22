// Pruebas de la pieza «alg-volumen-3d»: el alt dice el volumen y el signo del motor; el plano dibuja las cajas.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./alg-volumen-3d.js');
const V = require('../../volumen3d.js');
const d = (caso, n) => V.escena({ caso, n }).datos;

test('se registra en el kit con su parte viva', () => { assert.equal(Kit.piezas['alg-volumen-3d'], P); assert.equal(typeof P.montar, 'function'); });
test('el alt da el volumen y el signo', () => {
  assert.match(P.alt(d('mazo', 3)), /volumen 12, determinante 12/);
  assert.match(P.alt(d('carton', 3)), /aplastado.*determinante 0/);
  assert.match(P.alt(d('espejo', 2)), /determinante 8 y el del reflejo −8/);
});
test('el respaldo dibuja todos los casos sin números rotos', () => {
  for (const c of V.CASOS) for (const n of [0, 1, 2, 3]) { const s = P.dibujar(d(c, n)); assert.match(s, /^<svg/); assert.doesNotMatch(s, /NaN|undefined/); }
  assert.equal(P.plano(d('espejo', 2)).aristas.length, 24);
});
test('girar no cambia los largos', () => { const a = [1, 2, 3]; assert.ok(Math.abs(Math.hypot(...P.girar(a, 70, 30)) - Math.hypot(...a)) < 1e-12); });
