// Pruebas de nucleo/puntosnotables3d.js con valores calculados a mano (sin el motor).
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./puntosnotables3d.js');
const casi = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const par = (p, q) => { casi(p[0], q[0]); casi(p[1], q[1]); };

test('los centros, a mano', () => {
  let T = M.triangulo('placa', 'recto'), c = M.centros(T.A, T.B, T.C);          // 9-12-15
  par(c.G, [4, 3]); par(c.O, [6, 4.5]); par(c.H, [0, 0]); par(c.I, [3, 3]); casi(c.r, 3); casi(c.R, 7.5);
  T = M.triangulo('placa', 'agudo'); c = M.centros(T.A, T.B, T.C);
  par(c.G, [6.5, 3.5]); par(c.O, [7.5, 3]); par(c.H, [4.5, 4.5]);
  T = M.triangulo('placa', 'obtuso'); c = M.centros(T.A, T.B, T.C);
  par(c.G, [5.5, 1.5]); par(c.O, [6, -1.5]); par(c.H, [4.5, 7.5]);
  T = M.triangulo('aspersor', 'agudo'); c = M.centros(T.A, T.B, T.C); par(c.I, [6, 4]); casi(c.r, 4);      // área 84, s 21
  T = M.triangulo('aspersor', 'obtuso'); c = M.centros(T.A, T.B, T.C); par(c.I, [7, 2]); casi(c.r, 2);     // área 36, s 18
});

test('cada caso se logra en un solo lugar de la grilla, y es el centro que toca', () => {
  const META = { placa: { agudo: [6.5, 3.5], recto: [4, 3], obtuso: [5.5, 1.5] }, antena: { agudo: [7.5, 3], recto: [6, 4.5], obtuso: [6, -1.5] },
    aspersor: { agudo: [6, 4], recto: [3, 3], obtuso: [7, 2] }, luces: { agudo: [4.5, 4.5], recto: [0, 0], obtuso: [4.5, 7.5] } };
  for (const caso of M.CASOS) for (const forma of M.FORMAS) {
    const ok = [];
    for (let x = 0; x <= 15; x += 0.5) for (let y = -3; y <= 9; y += 0.5) if (M.escena({ caso, forma, x, y, t: 1 }).logrado) ok.push([x, y]);
    assert.deepEqual(ok, [META[caso][forma]], `${caso} ${forma}`);
  }
});

test('la placa: quieta en su punto; si no, gira rígida hasta tocar la mesa; fuera, no se apoya', () => {
  const q = M.escena({ caso: 'placa', forma: 'recto', x: 4, y: 3, t: 1 }); casi(q.angulo, 0); q.puntas.forEach(p => casi(p[2], 4));
  // Dedo en (4, 2): G queda a 1 en +y; A(0, 9) está 7 adelante: sen θ = 4/7.
  const r = M.escena({ caso: 'placa', forma: 'recto', x: 4, y: 2, t: 1 });
  casi(r.falta, 1); casi(Math.sin(r.angulo), 4 / 7); casi(r.puntas[0][2], 0); casi(r.puntas[1][2], 4 + 2 * 4 / 7);
  const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const t of [0, 0.3, 0.6, 1]) { const s = M.escena({ caso: 'placa', forma: 'recto', x: 4, y: 2, t }).puntas; casi(d3(s[0], s[1]), 9); casi(d3(s[1], s[2]), 12); casi(d3(s[2], s[0]), 15); }
  for (const forma of M.FORMAS) for (let x = 0; x <= 15; x += 0.5) for (let y = -3; y <= 9; y += 0.5) for (const p of M.escena({ caso: 'placa', forma, x, y, t: 1 }).puntas) assert.ok(p[2] > -1e-9, `${forma} ${x} ${y}`);
  const f = M.escena({ caso: 'placa', forma: 'recto', x: 12, y: 8, t: 1 }); assert.equal(f.logrado, false); casi(f.alto, 0);
});

test('antena, aspersor y luces: distancias a mano', () => {
  const a = M.escena({ caso: 'antena', forma: 'recto', x: 0, y: 0, t: 1 }); [9, 0, 12].forEach((x, i) => casi(a.valores[i], x)); casi(a.frente, 12);
  assert.deepEqual(M.escena({ caso: 'antena', forma: 'recto', x: 6, y: 4.5, t: 0.75 }).llego, [true, true, true]);
  // Desde (4, 3): a BC, 3; a CA (3x + 4y = 36), (36 − 24)/5 = 2,4; a AB, 4.
  const s = M.escena({ caso: 'aspersor', forma: 'recto', x: 4, y: 3, t: 0 }); [3, 2.4, 4].forEach((x, i) => casi(s.valores[i], x)); casi(s.radio, 2.4); assert.deepEqual(s.toca, [false, true, false]);
  casi(M.escena({ caso: 'aspersor', forma: 'recto', x: 12, y: 8, t: 0 }).radio, 0);
  // En el recto, la luz de A va por AB y la de C por BC: en (0, 3) solo da la de A.
  assert.deepEqual(M.escena({ caso: 'luces', forma: 'recto', x: 0, y: 3, t: 1 }).da, [true, false, false]);
});
