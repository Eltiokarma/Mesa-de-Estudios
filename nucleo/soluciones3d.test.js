// Pruebas de nucleo/soluciones3d.js. Los valores están calculados a mano (la cuenta va en cada comentario).
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./soluciones3d.js');
const xs = (caso, u, b) => S.escena({ caso, u, b }).dentro;
const casi = (a, b, m) => { assert.equal(a.length, b.length, `${m}: ${a}`); a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < 0.01, `${m}: ${a}`)); };

test('seno: el resorte y el agua', () => {
  casi(xs('resorte', '√2/2', 720), [45, 135, 405, 495], 'sen 45° = √2/2; 180 − 45 = 135; más 360');
  casi(xs('resorte', '√2/2', 450), [45, 135, 405], '495 > 450 queda fuera');
  casi(xs('resorte', '−√2/2', 720), [225, 315, 585, 675], '180 + 45 y 360 − 45; más 360');
  casi(xs('resorte', '1', 720), [90, 450], 'un punto por vuelta, arriba');
  casi(xs('resorte', '−1', 720), [270, 630], 'un punto por vuelta, abajo');
  casi(xs('resorte', '√3', 720), [], '√3 ≈ 1,73 > 1');
});
test('coseno: el tobogán y la pared', () => {
  casi(xs('tobogan', '√2/2', 720), [45, 315, 405, 675], '45 y 360 − 45; más 360');
  casi(xs('tobogan', '−√2/2', 720), [135, 225, 495, 585], '180 − 45 y 180 + 45; más 360');
  casi(xs('tobogan', '1', 720), [0, 360, 720], 'a la derecha: 0 y vueltas enteras');
  casi(xs('tobogan', '−1', 720), [180, 540], 'a la izquierda');
  casi(xs('tobogan', '√3', 720), [], 'la pared pasa por fuera');
});
test('tangente: la escalera y la lámina por el poste', () => {
  casi(xs('escalera', '1', 720), [45, 225, 405, 585], '45 y cada 180');
  casi(xs('escalera', '−1', 720), [135, 315, 495, 675], '−45 + 180 = 135 y cada 180');
  casi(xs('escalera', '√3', 720), [60, 240, 420, 600], '60 y cada 180');
  // arctan 0,70711 = 35,264° (tan 35,264° = 1/√2: el triángulo de catetos 1 y √2).
  casi(xs('escalera', '√2/2', 720), [35.264, 215.264, 395.264, 575.264], '35,264 y cada 180');
});
test('seno de 2x: el carrete da dos vueltas por cada una de x', () => {
  // 2x = 45, 135, 405, 495, 765, 855, 1125, 1215 → la mitad.
  casi(xs('carrete', '√2/2', 720), [22.5, 67.5, 202.5, 247.5, 382.5, 427.5, 562.5, 607.5], 'mitades');
  casi(xs('carrete', '−1', 720), [135, 315, 495, 675], '2x = 270, 630, 990, 1350');
  casi(xs('carrete', '√3', 720), [], 'sin solución');
});
test('los dos extremos del intervalo entran', () => {
  casi(xs('resorte', '1', 450), [90, 450], '450 es el final');
  casi(S.soluciones('sen', 1, Math.SQRT2 / 2, -360, 0), [-315, -225], '45 − 360 y 135 − 360');
});
test('cada solución está en su plano, y ningún otro giro del tramo lo está', () => {
  for (const caso of S.CASOS) for (const u of S.US) {
    const sol = xs(caso, u, 720);
    for (const x of sol) assert.ok(Math.abs(S.fueraDelPlano(caso, S.VALOR[u], S.punto(caso, x))) < 1e-6, `${caso} ${u} ${x}`);
    // Barrido por separado: los cambios de signo de la distancia al plano son tantos como los cortes (salvo si solo lo roza).
    if (Math.abs(S.VALOR[u]) === 1 && caso !== 'escalera') continue;
    let n = 0, a = S.fueraDelPlano(caso, S.VALOR[u], S.punto(caso, 0.123));
    for (let x = 1.123; x < 720; x++) { const b = S.fueraDelPlano(caso, S.VALOR[u], S.punto(caso, x)); if (a * b < 0) n++; a = b; }
    assert.equal(n, sol.length, `${caso} ${u}`);
  }
});
test('por el eje, una vuelta más cae en la misma dirección; de costado, a un paso', () => {
  for (const caso of ['tobogan', 'escalera']) { const p = S.punto(caso, 45), q = S.punto(caso, 405); assert.ok(Math.hypot(p[0] - q[0], p[2] - q[2]) < 1e-9); assert.ok(Math.abs(q[1] - p[1] - 1.35) < 1e-9); }
  const p = S.punto('carrete', 22.5), q = S.punto('carrete', 202.5);        // media vuelta de x, una vuelta del carrete
  assert.ok(Math.hypot(p[1] - q[1], p[2] - q[2]) < 1e-9 && Math.abs(q[0] - p[0] - 0.85) < 1e-9);
});
test('el texto alternativo dice la ecuación y los cortes; el paseo queda dentro del intervalo', () => {
  assert.match(S.escena({ caso: 'carrete', u: '√2/2', b: 90 }).datos.alt, /sen 2x = √2\/2, con x de 0° a 90°: 2 cortes, en 22,5°; 67,5°\./);
  assert.match(S.escena({ caso: 'resorte', u: '√3', b: 360 }).datos.alt, /ningún corte/);
  assert.equal(S.escena({ caso: 'resorte', u: '1', b: 540, t: 0.5 }).datos.xt, 270);
  assert.equal(S.escena({ caso: 'tobogan', u: '1', b: 540, t: 0 }).datos.xt, 540);
});
