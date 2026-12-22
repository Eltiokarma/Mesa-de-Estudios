// Pruebas de la pieza ari-cuadrados-cubos-3d: el respaldo muestra lo que da el motor y la animación no rearma.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./ari-cuadrados-cubos-3d.js');
const M = require('../../cuadradoscubos3d.js');

test('respaldo sano y puro, con todas las piezas, las que sobran y sus rótulos', () => {
  for (const caso of M.CASOS) for (const N of [4, 8, 30, 50, 64, 80]) for (const t of [0, 0.4, 1]) {
    const e = M.escena({ caso, N, t }), s = P.dibujar(e.datos);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${N} ${t}`);
    assert.equal(s, P.dibujar(e.datos));
    if (t === 1) { assert.equal((s.match(/class="kit-pieza/g) || []).length, N); assert.equal((s.match(/kit-sobra/g) || []).length, e.r); }
    assert.ok(s.includes(`k = ${e.k}`)); assert.equal(s.includes('>r = '), e.r > 0);
  }
});

test('el alt dice los números', () => {
  assert.match(P.alt(M.escena({ caso: 'patio', N: 50 }).datos), /7 × 7.*50 = 7² \+ 1.*Sobran 1 y faltan 14 para 8²/);
  assert.match(P.alt(M.escena({ caso: 'capas', N: 27 }).datos), /3 capas de 3 × 3.*27 = 3³ \+ 0.*No sobra.*faltan 37 para 4³/);
});

test('mientras corre t la forma no cambia y las mallas caben en el presupuesto', () => {
  for (const caso of M.CASOS) for (const N of [4, 30, 80]) {
    const f = P.forma(M.escena({ caso, N, t: 0 }).datos);
    for (const t of [0.2, 0.5, 1]) assert.equal(P.forma(M.escena({ caso, N, t }).datos), f);
    assert.ok(P.mallas(M.escena({ caso, N }).datos) <= 60);
  }
});
