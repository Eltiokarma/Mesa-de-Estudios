// Pruebas de nucleo/reduccion3d.js. Los valores salen de la tabla de senos y cosenos y de cuentas a mano, no del motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./reduccion3d.js');
const cerca = (a, b, m, e = 0.005) => a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < e, `${m}: ${a} contra ${b}`));

test('θ, P, P′ y α de cada objeto, con la cuenta a mano', () => {
  // Con φ = 35°: cos 35° = 0,81915 y sen 35° = 0,57358; por r = 10: 8,19 y 5,74.
  // rampa:      720 + 35 = 755; 755 − 2 · 360 = 35 → (8,19; 5,74), y P′ en el mismo sitio.
  // cuaderno:   90 + 35 = 125; le faltan 55 para 180 → x = −10 cos 55° = −5,74; y = 10 sen 55° = 8,19. Al pasar la hoja, x cambia de lado.
  // quiosco:    −90 + 35 = −55 → x = 10 cos 55° = 5,74; y = −8,19. La tapa sube: y cambia de lado.
  // mapa:       180 + 35 = 215 → (−8,19; −5,74). Dos dobleces: las dos cambian de lado.
  // servilleta: 125 → (−5,74; 8,19) → doblez: (5,74; 8,19) → sobre la diagonal se intercambian: (8,19; 5,74).
  const A = 8.1915, B = 5.7358;
  for (const [caso, theta, alfa, P, Pf] of [
    ['rampa', 755, 35, [A, B], [A, B]], ['cuaderno', 125, 55, [-B, A], [B, A]], ['quiosco', -55, 55, [B, -A], [B, A]],
    ['mapa', 215, 35, [-A, -B], [A, B]], ['servilleta', 125, 55, [-B, A], [A, B]],
  ]) {
    const e = M.escena({ caso, phi: 35, t: 0 });
    assert.equal(e.theta, theta, caso); assert.equal(e.alfa, alfa, caso);
    cerca(e.P, P, `${caso} P`); cerca(e.Pf, Pf, `${caso} P′`);
  }
});

test('a mitad de camino: lo que P se levanta de la hoja', () => {
  // Media vuelta a la mitad = 90°: P queda sobre su eje, tan alto como estaba lejos de él. En el quiosco, 10 sen 55° = 8,19 dm;
  // en el cuaderno, 10 cos 55° = 5,74 cm. (La capa suma menos de 0,1.)
  assert.ok(Math.abs(M.escena({ caso: 'quiosco', phi: 35, t: 50 }).altura - 8.19) < 0.1);
  assert.ok(Math.abs(M.escena({ caso: 'cuaderno', phi: 35, t: 50 }).altura - 5.74) < 0.1);
  // Rampa: 3 m por vuelta. 755° → 755 · 3/360 = 6,29 m; abajo, 35 · 3/360 = 0,29 m: baja 6 m, 2 pisos.
  assert.ok(Math.abs(M.escena({ caso: 'rampa', phi: 35, t: 0 }).altura - 6.292) < 0.001);
  assert.ok(Math.abs(M.escena({ caso: 'rampa', phi: 35, t: 100 }).altura - 0.292) < 0.001);
});

test('todo movimiento es rígido y nada atraviesa la mesa', () => {
  const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), S = { 1: [1, 1], 2: [-1, 1], 3: [-1, -1], 4: [1, -1] };
  for (const caso of M.CASOS.slice(1)) for (let t = 0; t <= 100; t += 5) for (const z of [1, 2, 3, 4]) {
    if (caso === 'servilleta' && z > 2) continue;
    const g = M.girosDe(caso, t), pts = [[0, 0, 0], [11 * S[z][0], 0, 0], [11 * S[z][0], 11 * S[z][1], 0], [0, 11 * S[z][1], 0]], q = pts.map(p => M.lugar(caso, g, p, z));
    for (let i = 0; i < 4; i++) { assert.ok(q[i][2] > -0.01, `${caso} ${t} zona ${z}: ${q[i]}`); for (let j = 0; j < i; j++) assert.ok(Math.abs(D(q[i], q[j]) - D(pts[i], pts[j])) < 1e-9); }
    const m = M.marco(caso, g, z), p = M.lugar(caso, g, [3, 4, 0.5], z), det = m.u[0] * (m.v[1] * m.w[2] - m.v[2] * m.w[1]) - m.u[1] * (m.v[0] * m.w[2] - m.v[2] * m.w[0]) + m.u[2] * (m.v[0] * m.w[1] - m.v[1] * m.w[0]);
    cerca(m.o.map((o, i) => o + 3 * m.u[i] + 4 * m.v[i] + 0.5 * m.w[i]), p, `${caso} marco`, 1e-9);
    assert.ok(Math.abs(det - 1) < 1e-9, `${caso}: es un giro, no un reflejo`);
  }
});

test('todos los casos terminan en el primer cuadrante, a 10 del origen, con rótulos sanos', () => {
  for (const caso of M.CASOS) for (let phi = 5; phi <= 85; phi += 10) for (const t of [0, 30, 50, 75, 100]) {
    const e = M.escena({ caso, phi, t });
    assert.ok(e.Pf[0] > 0 && e.Pf[1] > 0 && Math.abs(Math.hypot(...e.Pf) - 10) < 1e-9);
    assert.ok(![250, 240, -60, 480, 110, 20].includes(e.theta), 'los giros de las Predice no salen en la mesa');
    assert.ok(!/NaN|undefined|-/.test(JSON.stringify(e.datos.rotulos) + e.datos.alt), `${caso} ${phi}`);
  }
  const r = M.escena({ caso: 'quiosco', phi: 35, t: 0 }).datos.rotulos;
  assert.deepEqual([r.theta, r.alfa, r.x, r.y, r.yf], ['θ = −55°', 'α = 55°', 'x = 5,7 dm', 'y = −8,2 dm', 'y = 8,2 dm']);
});
