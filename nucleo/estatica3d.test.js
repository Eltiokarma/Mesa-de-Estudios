// Pruebas de nucleo/estatica3d.js (Mesa 4, 17 dic 2026): lo que dibuja la mesa «Cinco cosas en equilibrio» sale del
// motor de estática y cumple el equilibrio que dice.
//  1. En toda la grilla de la mesa (5 casos × 6 masas × 41 posiciones) no hay NaN y las flechas dibujadas, leídas de
//     vuelta como fuerzas (largo / escala), suman cero cuando el caso está en equilibrio; los arcos de torque son iguales.
//  2. Números a mano (independientes del motor) de los cinco casos y de los límites que piden los retos.
//  3. Cuando no hay equilibrio, se dice: el sube y baja se inclina hacia el que gana, la escalera resbala, el tablón se voltea.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./estatica3d.js');

const cerca = (a, b, tol = 1e-6, que = '') => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${que}: ${a} ≠ ${b}`);
const ESC = { semaforo: E.SEM.k, balancin: E.BAL.k, bisagra: E.BIS.k, escalera: E.ESC.k, tablon: E.TAB.k };
const xs = Array.from({ length: 41 }, (_, i) => Math.round(i * 10) / 100);

test('toda la grilla: sin NaN; en equilibrio las flechas suman cero y los dos arcos de torque miden lo mismo', () => {
  for (const { valor: caso } of E.CASOS) for (const m of [10, 20, 30, 40, 50, 60]) for (const x of xs) {
    const { datos, medidas } = E.escena({ caso, m, x });
    assert.doesNotMatch(JSON.stringify(datos), /NaN|null,null/, `${caso} ${m} ${x}`);
    if (!medidas.equilibrio) continue;
    let Fx = 0, Fy = 0;
    for (const fl of datos.flechas) if (!fl.fantasma) { Fx += (fl.a[0] - fl.de[0]) / ESC[caso]; Fy += (fl.a[1] - fl.de[1]) / ESC[caso]; }
    cerca(Fx, 0, 1e-6, `${caso} ${m} ${x} ΣFx`); cerca(Fy, 0, 1e-6, `${caso} ${m} ${x} ΣFy`);
    if (datos.arcos.length) cerca(medidas.tauAnti, medidas.tauHor, 1e-9, `${caso} ${m} ${x} Στ`);
  }
});

test('semáforo: en el centro, 250 N por cable con 30 kg (37°); pegado a un poste, el cable parado jala más del doble', () => {
  const c = E.escena({ caso: 'semaforo', m: 30, x: 2 }).medidas;
  cerca(c.T1, 250); cerca(c.T2, 250);
  const p = E.escena({ caso: 'semaforo', m: 30, x: 0 }).medidas;
  // A mano: u1 = (−1, 2,25)/√6,0625, u2 = (5, 2,25)/√30,0625; T1·u1 + T2·u2 = (0, 300).
  const a = [-1 / Math.sqrt(6.0625), 2.25 / Math.sqrt(6.0625)], b = [5 / Math.sqrt(30.0625), 2.25 / Math.sqrt(30.0625)];
  const det = a[0] * b[1] - a[1] * b[0], T1 = (0 * b[1] - 300 * b[0]) / det, T2 = (a[0] * 300 - a[1] * 0) / det;
  cerca(p.T1, T1); cerca(p.T2, T2);
  assert.ok(p.T1 > 2 * p.T2);
  const q = E.escena({ caso: 'semaforo', m: 30, x: 4 }).medidas;
  assert.ok(q.T2 > 2 * q.T1);
});

test('sube y baja: 40 kg a 1,5 m del eje equilibran a Ana (30 kg a 2 m); con menos brazo baja Ana', () => {
  const r = E.escena({ caso: 'balancin', m: 40, x: 3.5 });
  assert.equal(r.medidas.equilibrio, true); cerca(r.medidas.tauAnti, 600); cerca(r.medidas.R, 800);
  const d = r.datos.cosas.find(c => c.tipo === 'tabla'); cerca(d.de[1], d.a[1]);   // horizontal
  const b = E.escena({ caso: 'balancin', m: 40, x: 3 });
  assert.equal(b.medidas.lado, 'baja Ana');
  const t = b.datos.cosas.find(c => c.tipo === 'tabla'); assert.ok(t.de[1] < t.a[1]);
  assert.equal(E.escena({ caso: 'balancin', m: 40, x: 4 }).medidas.lado, 'baja el niño');
});

test('pescante: T · 0,6 · 4 = 100 · 2 + P · x; 250 N con m · x = 40', () => {
  for (const [m, x] of [[10, 4], [20, 2], [40, 1], [50, 0.8]]) cerca(E.escena({ caso: 'bisagra', m, x }).medidas.T, 250, 1e-9, `${m} ${x}`);
  const r = E.escena({ caso: 'bisagra', m: 60, x: 4 }).medidas;
  cerca(r.T, 2600 / 2.4); cerca(r.Rx, 2600 / 2.4 * 0.8); cerca(r.Ry, 700 - 2600 / 2.4 * 0.6);
});

test('escalera: con 30 kg, a 2,8 m no resbala y a 2,9 m sí (límite 26/9 m); el rozamiento dibujado no pasa su tope', () => {
  const a = E.escena({ caso: 'escalera', m: 30, x: 2.8 }), b = E.escena({ caso: 'escalera', m: 30, x: 2.9 });
  assert.equal(a.medidas.resbala, false); assert.equal(b.medidas.resbala, true);
  cerca(a.medidas.dMax, 26 / 9);
  cerca(a.medidas.Np, (100 * 2 + 300 * 2.8) * 0.6 / 3.2);
  const fl = b.datos.flechas.find(q => q.id === 'f'); cerca(fl.F, 200);
  assert.ok(b.datos.rotulos.some(r => /Resbala/.test(r.texto)));
  assert.ok(a.datos.rotulos.every(r => r.texto === ''));
});

test('tablón: el pintor de 60 kg llega a 3,3 m; a 3,4 m el tablón se voltea sobre el caballete B', () => {
  const a = E.escena({ caso: 'tablon', m: 60, x: 3.3 }).medidas, b = E.escena({ caso: 'tablon', m: 60, x: 3.4 });
  assert.equal(a.vuelca, false); cerca(a.NA, 20 / 3); cerca(a.NB, 800 - 20 / 3);
  assert.equal(b.medidas.vuelca, true); assert.equal(b.medidas.NA, 0);
  assert.ok(b.medidas.tauHor > b.medidas.tauAnti);
  const t = b.datos.cosas.find(c => c.tipo === 'tabla'); assert.ok(t.a[1] < t.de[1]);
});

test('errores de entrada', () => {
  assert.throws(() => E.escena({ caso: 'grua', m: 10, x: 1 }));
  assert.throws(() => E.escena({ caso: 'tablon', m: 0, x: 1 }));
  assert.throws(() => E.escena({ caso: 'tablon', m: 10, x: 5 }));
});
