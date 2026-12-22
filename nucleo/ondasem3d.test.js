// Pruebas de nucleo/ondasem3d.js. Los valores esperados se calcularon a mano con c = 3 × 10⁸ m/s, no con el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('./ondasem3d.js');
const cerca = (a, b, rel = 1e-6) => assert.ok(Math.abs(a - b) <= rel * Math.max(1e-30, Math.abs(b)), `${a} ≠ ${b}`);
const punto = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const ANGS = [0, 15, 30, 45, 60, 75, 90];

test('λ, f y cuántas λ caben en cada lugar, contra la cuenta a mano', () => {
  // [caso, f, λ, λ que caben]: 3e8/1,5e6 = 200 m, 3000/200 = 15; 3e8/2,45e9 = 0,12245 m, 0,306/0,12245 = 2,499;
  // 3e8/9,4e-7 = 3,1915e14, 3/9,4e-7 = 3,1915e6; 3e8/5,5e-7 = 5,4545e14, 1,5e11/5,5e-7 = 2,7273e17; 3e8/2e-11 = 1,5e19, 1/2e-11 = 5e10.
  for (const [caso, f, l, n] of [['radio', 1.5e6, 200, 15], ['horno', 2.45e9, 0.122449, 2.499], ['remoto', 3.191489e14, 9.4e-7, 3191489],
    ['sol', 5.454545e14, 5.5e-7, 2.727273e17], ['placa', 1.5e19, 2e-11, 5e10]]) {
    const r = O.escena({ caso, ang: 0, t: 0 });
    cerca(r.f, f, 1e-5); cerca(r.lambda, l, 1e-5); cerca(r.caben, n, 1e-5);
    assert.equal(r.aEscala, caso === 'horno', caso);
  }
});

test('cada onda cae en su región del espectro', () => {
  const nombres = O.CASOS.map(caso => O.escena({ caso, ang: 0, t: 0 }).region.nombre.toLowerCase());
  ['radio', 'microondas', 'infrarrojo', 'visible', 'rayos x'].forEach((n, i) => assert.ok(nombres[i].includes(n), `${nombres[i]} / ${n}`));
});

test('E, B y el avance son perpendiculares entre sí y E × B apunta al avance, con cualquier inclinación', () => {
  for (const caso of O.CASOS) for (const ang of ANGS) {
    const { dirE: e, dirB: b, avance: k } = O.escena({ caso, ang, t: 0.1 });
    for (const [p, q] of [[e, b], [e, k], [b, k]]) assert.ok(Math.abs(punto(p, q)) < 1e-9);
    const cruz = [e[1] * b[2] - e[2] * b[1], e[2] * b[0] - e[0] * b[2], e[0] * b[1] - e[1] * b[0]];
    cruz.forEach((x, i) => assert.ok(Math.abs(x - k[i]) < 1e-9, `${ang}: ${cruz}`));
  }
  assert.deepEqual(O.escena({ caso: 'radio', ang: 0, t: 0 }).dirB, [0, 0, 1]);
  assert.deepEqual(O.escena({ caso: 'radio', ang: 90, t: 0 }).dirB.map(x => x + 0), [0, -1, 0]);
});

test('en el punto de prueba, E y B llegan juntos al máximo, a cero y al mínimo', () => {
  for (const [t, v] of [[0, 1], [0.25, 0], [0.5, -1], [0.75, 0], [1, 1]]) {
    const r = O.escena({ caso: 'sol', ang: 30, t });
    assert.ok(Math.abs(r.E - v) < 1e-9 && Math.abs(r.B - v) < 1e-9, `t = ${t}: ${r.E}, ${r.B}`);
    assert.equal(r.datos.enCero, v === 0);
  }
});

test('la regla de λ mide una λ, va de cresta a cresta y no se sale del camino', () => {
  for (let k = 0; k <= 20; k++) {
    const t = k * 0.05, r = O.escena({ caso: 'radio', ang: 0, t }), [a, b] = r.datos.regla;
    assert.ok(Math.abs(b[0] - a[0] - 1.28) < 1e-9);                      // 3,2 unidades / 2,5 λ
    assert.ok(a[0] >= -1.6 - 1e-9 && b[0] <= 1.6 + 1e-9);
    assert.ok(Math.abs(Math.sin(2 * Math.PI * (r.cresta - t)) - 1) < 1e-9);
  }
});

test('los textos: números grandes en notación científica y el aviso de escala', () => {
  assert.equal(O.num(1000), '1000'); assert.equal(O.num(3191489), '3,2 × 10⁶'); assert.equal(O.num(5e10), '5 × 10¹⁰'); assert.equal(O.num(9.99e9), '10¹⁰');
  assert.match(O.escena({ caso: 'horno', ang: 0, t: 0 }).datos.alt, /2,45 GHz.*12,2 cm.*30,6 cm caben 2,5 λ: dibujo a escala/);
  assert.match(O.escena({ caso: 'sol', ang: 0, t: 0 }).datos.alt, /5,5 × 10¹⁴ Hz.*550 nm.*1,5 × 10⁸ km caben 2,7 × 10¹⁷ λ: dibujo sin escala/);
});
