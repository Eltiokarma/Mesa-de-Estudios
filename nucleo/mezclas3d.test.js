// Pruebas de nucleo/mezclas3d.js: medias hechas a mano, equilibrio de la regla y recorrido del apoyo.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./mezclas3d.js');
const casi = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} y ${b}`);
test('la media de cada caso, calculada a mano', () => {
  for (const [caso, C1, C2, m] of [['cafe', 1, 3, 33], ['cafe', 2, 6, 33], ['cafe', 5, 1, 26], ['jugo', 3, 1, 25], ['jugo', 1, 4, 80], ['pintura', 2, 1, 30], ['pintura', 1, 5, 45], ['pintura', 1, 1, 35], ['pintura', 9, 1, 23], ['pintura', 3, 6, 40], ['oro', 1, 2, 20], ['oro', 4, 4, 18], ['oro', 9, 3, 15]])
    casi(M.escena({ caso, C1, C2, t: 1 }).media, m);
});
test('la pintura junta dos concentraciones intermedias: celeste al 20 % y azul al 50 %', () => {
  // A mano: 2 L al 20 % traen 0,4 L de azul y 1 L al 50 %, 0,5 L: 0,9 L de azul en 3 L, 30 %. Con 1 L y 5 L: 0,2 + 2,5 = 2,7 L en 6 L, 45 %.
  // Con 9 L y 1 L: 1,8 + 0,5 = 2,3 L en 10 L, 23 %. La media nunca sale del tramo de 20 a 50.
  const k = M.CASOS.pintura;
  assert.deepEqual([k.P1, k.P2, k.divisiones], [20, 50, 6]);   // una marca cada 5 puntos
  assert.ok(k.P1 > 0 && k.P2 < 100);
  const r = M.escena({ caso: 'pintura', C1: 2, C2: 1, t: 1 });
  casi(r.media, 30); casi(r.frac, 1 / 3); assert.equal(r.valor, '30\u00a0%');
  assert.deepEqual(r.datos.rotulos, { c1: '2 L', c2: '1 L', p1: '20\u00a0%', p2: '50\u00a0%', media: '30\u00a0%' });
  assert.equal(r.datos.alt, 'Una regla sobre un apoyo: a la izquierda, 2 L de pintura celeste (20\u00a0%); a la derecha, 1 L de pintura azul (50\u00a0%). Queda a nivel con el apoyo en 30\u00a0%.');
  for (let C1 = 1; C1 <= 9; C1++) for (let C2 = 1; C2 <= 9; C2++) { const m = M.escena({ caso: 'pintura', C1, C2, t: 1 }).media; assert.ok(m > 20 && m < 50); casi(m, (20 * C1 + 50 * C2) / (C1 + C2)); }
  // El único caso con un ingrediente al 0 % y otro al 100 % es el refresco.
  assert.deepEqual(Object.keys(M.CASOS).filter(c => M.CASOS[c].P1 === 0), ['jugo']);
});
test('a nivel, cada cantidad por su distancia al apoyo da lo mismo; el apoyo queda más cerca de lo que más hay', () => {
  for (const caso of Object.keys(M.CASOS)) for (let C1 = 1; C1 <= 9; C1++) for (let C2 = 1; C2 <= 9; C2++) {
    const r = M.escena({ caso, C1, C2, t: 1 }), d1 = r.apoyo + M.X, d2 = M.X - r.apoyo;
    casi(C1 * d1, C2 * d2); assert.ok(r.nivel);
    assert.equal(Math.sign(d2 - d1), Math.sign(C1 - C2));
  }
});
test('con el apoyo en el medio, la regla cae hacia donde hay más', () => {
  const t = (C1, C2) => M.escena({ caso: 'cafe', C1, C2, t: 0 });
  assert.ok(t(6, 2).tilt > 0); assert.ok(t(2, 6).tilt < 0); assert.ok(t(4, 4).nivel);
  casi(t(2, 6).apoyo, 0); assert.equal(t(2, 6).datos.rotulos.media, '?');
  casi(t(2, 6).tilt, -6);   // 24 · (2 − 6) · X / (8 · 2X)
});
