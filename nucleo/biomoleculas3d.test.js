const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('./biomoleculas3d.js');
const cerca = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} y ${b}`);
const dist = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
test('largos calculados a mano', () => {
  cerca(B.escena({ caso: 'almidon', n: 12 }).L, 1.6);      // 2 vueltas de 0,8
  cerca(B.escena({ caso: 'celulosa', n: 12 }).L, 6.18);    // 12 · 0,515
  cerca(B.escena({ caso: 'proteina', n: 18 }).L, 2.7);     // 5 vueltas de 0,54
  cerca(B.escena({ caso: 'adn', n: 20 }).L, 6.8);          // 20 · 0,34
  cerca(B.escena({ caso: 'almidon', n: 18 }).vueltas, 3); cerca(B.escena({ caso: 'proteina', n: 18 }).vueltas, 5);
});
test('cadena recta: 17 enlaces de 0,154 · cos 34° a lo largo y uno sin pareja de lado; la cis se dobla 44°', () => {
  // 0,154 · cos 34° = 0,127672; × 17 = 2,170422. De lado: 0,154 · sen 34° = 0,086116. Punta a punta: 2,17213.
  cerca(B.punta(B.cadena(18, false)), 2.17213, 1e-4);
  cerca(B.doblez(B.cadena(18, true)), 44, 0.01);
  for (const n of [12, 14, 16, 18, 20]) assert.ok(B.punta(B.cadena(n, true)) < B.punta(B.cadena(n, false)));
});
test('ángulos de la cadena: 112° en los sencillos y 124° junto al doble', () => {
  const p = B.cadena(18, true);
  for (let i = 1; i < 17; i++) {
    const u = [p[i - 1][0] - p[i][0], p[i - 1][1] - p[i][1]], v = [p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]];
    cerca(Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI, i === 8 || i === 9 ? 124 : 112, 1e-3);
  }
});
test('al plegarse, la proteína se acorta y la distancia entre vecinos no cambia', () => {
  const d1 = dist(...B.helice('proteina', 2, 1)), d2 = dist(...B.helice('proteina', 2, 0.7)); cerca(d1, d2); cerca(d1, 0.383, 0.002);
  assert.ok(B.escena({ caso: 'proteina', n: 12, t: 0 }).L > B.escena({ caso: 'proteina', n: 12, t: 4 }).L);
});
test('todo caso y todo tiempo da números finitos y las mismas piezas', () => {
  for (const caso of B.CASOS) for (const n of [12, 14, 16, 18, 20]) {
    const c0 = B.escena({ caso, n, t: 0 }).datos;
    for (const t of [0, 1.3, 3.8, 6]) { const d = B.escena({ caso, n, t }).datos; assert.ok(!/null|NaN/.test(JSON.stringify(d))); for (const q of ['bolas', 'anillos', 'tubos', 'cintas']) assert.equal(d[q].length, c0[q].length); }
  }
});
