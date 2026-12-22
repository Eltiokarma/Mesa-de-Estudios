// Pruebas de nucleo/metricas3d.js. Los valores esperados se calcularon a mano (ternas y cuadrados conocidos).
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./metricas3d.js');
const cerca = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const TS = [0, 0.13, 0.4, 0.62, 0.9, 1];

test('pozas: 6 y 8 dan 10, y el agua se conserva en todo momento', () => {
  cerca(M.escena({ caso: 'pozas', m: 6, n: 8, t: 0 }).b, 10);
  for (const t of TS) cerca(M.escena({ caso: 'pozas', m: 6, n: 8, t }).volumenes.reduce((a, b) => a + b, 0), 100);
  assert.deepEqual(M.escena({ caso: 'pozas', m: 6, n: 8, t: 0 }).volumenes, [36, 64, 0]);
  assert.deepEqual(M.escena({ caso: 'pozas', m: 6, n: 8, t: 1 }).volumenes.map(Math.round), [0, 0, 100]);
});
test('techo: 2 y 8 dan 4, y la cumbrera dibujada es recta', () => {
  const r = M.escena({ caso: 'techo', m: 2, n: 8, t: 0 }), L = id => r.datos.lineas.find(l => l.id === id);
  cerca(r.h, 4); cerca(dist(L('h').de, L('h').a), 4);
  const B = L('h').de, A = L('m').de, C = L('n').a;
  cerca((A[0] - B[0]) * (C[0] - B[0]) + (A[1] - B[1]) * (C[1] - B[1]), 0);
});
test('cuarto: 2 por 6 por 3 tiene diagonal de 7; con 3 y 4, el piso mide 5', () => {
  cerca(M.escena({ caso: 'cuarto', m: 2, n: 6, t: 0 }).d, 7);
  cerca(M.escena({ caso: 'cuarto', m: 3, n: 4, t: 0 }).p, 5);
  const l = M.escena({ caso: 'cuarto', m: 2, n: 6, t: 1 }).datos.lineas.find(x => x.id === 'd');
  cerca(dist(l.de, l.a), 7, 0.02);
});
test('faro: con PA = 2 y AB = 6, PT = 4 en toda dirección y perpendicular al radio', () => {
  for (const t of TS) {
    const r = M.escena({ caso: 'faro', m: 2, n: 6, t });
    cerca(r.PT, 4); cerca(dist(r.P, r.T), 4); cerca(dist(r.O, r.T), 3); cerca(16 + 9, dist(r.O, r.P) ** 2);
  }
});
test('bola: con 2 y 8 el producto es 16 en toda dirección, con C y D en la superficie', () => {
  const largos = new Set();
  for (const t of TS) {
    const r = M.escena({ caso: 'bola', m: 2, n: 8, t });
    cerca(r.PC * r.PD, 16); cerca(dist(r.O, r.C), 5); cerca(dist(r.O, r.D), 5); largos.add(r.PC.toFixed(2));
  }
  assert.ok(largos.size >= 4);
});
test('la mesa no llega a las medidas de las predicciones de la unidad (4 y 9; PA = 4 y AB = 12)', () => {
  assert.deepEqual(M.TRAMO, { min: 1, max: 8 });
  for (const c of M.CASOS) assert.ok(!/NaN|undefined/.test(JSON.stringify(M.escena({ caso: c, m: 1, n: 8, t: 0.5 }))));
});
