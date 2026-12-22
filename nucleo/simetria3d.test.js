// Pruebas de nucleo/simetria3d.js. Los valores esperados se hallaron a mano, mirando cada objeto: no salen del motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./simetria3d.js');
const casi = (p, q) => p.forEach((v, i) => assert.ok(Math.abs(v - q[i]) < 1e-9, `${p} ≠ ${q}`));

test('movimientos: puntos hallados a mano', () => {
  casi(S.mover([2, 3, 5], 'plano-v', 0), [-2, 3, 5]);          // el plano x = 0
  casi(S.mover([2, 3, 5], 'plano-v', 90), [2, 3, -5]);         // el plano z = 0
  casi(S.mover([2, 3, 5], 'plano-v', 45), [5, 3, 2]);          // el plano x = z: se intercambian
  casi(S.mover([2, 3, 5], 'plano-h', 0), [2, -3, 5]);
  casi(S.mover([2, 3, 5], 'eje-v', 90), [5, 3, -2]);           // de z hacia x
  casi(S.mover([2, 3, 5], 'eje-v', 180), [-2, 3, -5]);
  casi(S.mover([2, 3, 5], 'eje-d', 120), [5, 2, 3]);           // 120° en la diagonal: las coordenadas rotan
  casi(S.mover([2, 3, 5], 'centro', 0), [-2, -3, -5]);
  casi(S.mover([2, 3, 5], 'plano-v', 0, 0.5), [0, 3, 5]);      // a mitad de camino está en el plano
});

test('planos verticales y orden del eje vertical de cada objeto', () => {
  const esperado = { mariposa: [1, 1], flor: [6, 6], ventilador: [0, 3], cubo: [4, 4], cantaro: [2, 2], silla: [1, 1] };
  assert.deepEqual(S.CASOS, Object.keys(esperado));
  for (const [c, [p, n]] of Object.entries(esperado)) { assert.equal(S.planosVerticales(c), p, `planos ${c}`); assert.equal(S.orden(c, 'eje-v'), n, `eje ${c}`); }
});

test('solo el cubo tiene plano horizontal, centro y eje inclinado de orden 3', () => {
  for (const c of S.CASOS) {
    assert.equal(S.calza(c, 'plano-h', 0), c === 'cubo', c);
    assert.equal(S.calza(c, 'centro', 0), c === 'cubo', c);
    assert.equal(S.orden(c, 'eje-d'), c === 'cubo' ? 3 : 1, c);
  }
});

test('casos puntuales: silla a 30°, cántaro a 60° y 150°, flor cada 30°', () => {
  for (let g = 0; g < 180; g += 15) {
    assert.equal(S.calza('silla', 'plano-v', g), g === 30, `silla ${g}`);
    assert.equal(S.calza('cantaro', 'plano-v', g), g === 60 || g === 150, `cántaro ${g}`);
    assert.equal(S.calza('flor', 'plano-v', g), g % 30 === 0, `flor ${g}`);
    assert.equal(S.calza('mariposa', 'plano-v', g), g === 0, `mariposa ${g}`);
  }
});

test('la copia sale del objeto, llega y espera; el giro de 0° no cuenta', () => {
  assert.equal(S.avance(0), 0); assert.equal(S.avance(0.65), 1); assert.equal(S.avance(1), 1);
  const e = S.escena({ caso: 'silla', mov: 'eje-v', ang: 0, t: 1 });
  assert.equal(e.si, true); assert.equal(e.nulo, true);
  casi(S.escena({ caso: 'cubo', mov: 'centro', ang: 0, t: 1 }).datos.imagen, [-0.85, -0.85, -0.85]);
});

test('todo objeto tiene su centro a media altura y cabe en el cuadro', () => {
  for (const c of S.CASOS) for (const v of S.OBJETOS[c].partes.flatMap(p => p.pts || [])) assert.ok(Math.hypot(...v) < 1.9, c);
});
