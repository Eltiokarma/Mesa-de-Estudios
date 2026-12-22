// Pruebas de nucleo/giro3d.js: los valores esperados están calculados a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('./giro3d.js');
const cerca = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m || ''} ${a} ≠ ${b}`);
const e = (caso, g, t = 1) => G.escena({ caso, g, t });

test('grados, radianes y dirección', () => {
  for (const [g, num, den, dir] of [[390, 13, 6, 30], [30, 1, 6, 30], [-330, -11, 6, 30], [720, 4, 1, 0], [-90, -1, 2, 270], [450, 5, 2, 90], [0, 0, 1, 0], [-540, -3, 1, 180]]) {
    const r = e('danza', g);
    assert.deepEqual(r.fraccion, [num, den], `${g}`); cerca(r.direccion, dir, `${g}`); cerca(r.radianes, Math.PI * num / den, `${g}`);
  }
});

test('cada caso: lo que sube, entra, abre o marca', () => {
  cerca(e('escalera', 390).sube, 2.34); cerca(e('escalera', 720).sube, 4.32); cerca(e('escalera', -180).sube, -1.08);
  cerca(e('tornillo', -540).sube, -6); cerca(e('tornillo', 90).sube, 1);
  cerca(e('danza', 390).sube, 0); cerca(e('reloj', -390).sube, 0);
  cerca(e('cano', -720).abierto, 0); cerca(e('cano', 180).abierto, 2.5);
  for (const [g, h] of [[0, '10:00'], [-390, '11:05'], [-90, '10:15'], [-720, '12:00'], [30, '9:55'], [720, '8:00']]) assert.equal(e('reloj', g).hora, h);
  assert.equal(e('tornillo', -540).final, 'entra 6 mm'); assert.equal(e('escalera', 390).final, 'sube 2,34 m'); assert.equal(e('cano', -720).final, 'cerrado');
  assert.equal(e('tornillo', 390).final, 'sale unos 4,33 mm'); assert.equal(e('cano', -360).final, 'abierto 1 vuelta'); assert.equal(e('danza', -330).final, 'termina como 30°');
});

test('antihorario visto desde arriba (y de frente en el reloj), y 30° y 390° en la misma vertical', () => {
  // Visto desde arriba, a la derecha es +x y arriba de la página es −z.
  const d = e('danza', 90).datos, p = G.punto(d, 1, 90, 0.75);
  cerca(p[0], 0); cerca(p[1], 0); cerca(p[2], -1.45);
  // El minutero parte de las 12 (arriba, +y); con −90° queda en las 3 (a la derecha, +x).
  const r = e('reloj', -90).datos, a = G.punto(r, 10, 0, 2), b = G.punto(r, 10, -90, 2);
  cerca(a[0], 0); cerca(a[1], 1.15); cerca(b[0], 1.15); cerca(b[1], 0);
  for (const caso of ['escalera', 'tornillo', 'danza', 'cano']) {
    const q = e(caso, 390).datos, c = G.cinta(q, 390, 13);          // un punto cada 30°
    cerca(c[1][0], c[13][0], caso); cerca(c[1][2], c[13][2], caso);
    cerca(c[13][1] - c[1][1], G.CASO[caso].cinta.paso * G.CASO[caso].escala, caso);
  }
});

test('la animación llega justo al ángulo pedido y se queda ahí', () => {
  cerca(e('escalera', 390, 0).datos.ga, 0); cerca(e('escalera', 390, 0.35).datos.ga, 195);
  for (const t of [0.7, 0.85, 1]) cerca(e('escalera', 390, t).datos.ga, 390);
  assert.equal(e('escalera', 390, 0.35).final, 'sube 2,34 m');
});

test('la cinta de un objeto que no sube se aparta igual para los dos sentidos', () => {
  cerca(G.alturaCinta('reloj', -360), 6); cerca(G.alturaCinta('reloj', 360), 6); cerca(G.alturaCinta('tornillo', -360), -4);
});
