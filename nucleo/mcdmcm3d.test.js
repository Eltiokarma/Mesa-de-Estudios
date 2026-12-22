// Pruebas de nucleo/mcdmcm3d.js. Los valores esperados están calculados a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./mcdmcm3d.js');
const e = (caso, a, b, c, m, t) => D.escena({ caso, a, b, c, m, t });
const lote = (r, id) => r.datos.lotes.find(l => l.id === id);
const volumen = l => l.cajas.reduce((s, q) => s + q[3] * q[4] * q[5], 0);

test('caja de 12 × 8 × 6: cubos de 2 llenan justo (6 × 4 × 3 = 72) y es el MCD; de 5, caben 2 y sobra', () => {
  const r = e('caja', 12, 8, 6, 2);
  assert.deepEqual([r.cantidad, r.exacto, r.mejor, r.mcd, r.partes, lote(r, 'sobra').cajas.length], [72, true, true, 2, [6, 4, 3], 0]);
  const s = e('caja', 12, 8, 6, 5);
  assert.deepEqual([s.cantidad, s.exacto, s.sobra], [2, false, [2, 3, 1]]);
  assert.ok(Math.abs(volumen(lote(s, 'sobra')) - (576 - 250)) < 1e-9);          // 12·8·6 − 2·125
  const u = e('caja', 12, 8, 6, 1);
  assert.deepEqual([u.cantidad, u.exacto, u.mejor], [576, true, false]);
});
test('poza de 12 × 8 × 6: losetas de 2: 24 en el piso y 60 en las paredes', () => {
  const r = e('poza', 12, 8, 6, 2);
  assert.equal(lote(r, 'piso').cajas.length, 24);
  assert.deepEqual([r.cantidad, r.exacto, r.mejor], [84, true, true]);          // 24 + 2·18 + 2·12
  const s = e('poza', 12, 8, 6, 4);                                             // 4 no divide a 6: el piso cubre, las paredes no
  assert.deepEqual([lote(s, 'piso-sobra').cajas.length, lote(s, 'fondo-sobra').cajas.length, s.exacto], [0, 1, false]);
});
test('kits: 12, 8 y 6 en 2 bandejas dan 6, 4 y 3; en 4 bandejas sobran 2 borradores', () => {
  const r = e('kits', 12, 8, 6, 2);
  assert.deepEqual([r.partes, r.exacto, r.mejor, lote(r, 'cuadernos').cajas.length, lote(r, 'lapices').cajas.length, lote(r, 'borradores').cajas.length], [[6, 4, 3], true, true, 12, 8, 6]);
  const s = e('kits', 12, 8, 6, 4);
  assert.deepEqual([s.partes, s.sobra, s.exacto, lote(s, 'sobra').cajas.length], [[3, 2, 1], [0, 0, 2], false, 2]);
});
test('ladrillos de 12 × 8 × 6: el cubo más chico mide 24 y lleva 2 × 3 × 4 = 24', () => {
  const r = e('ladrillos', 12, 8, 6, 24);
  assert.deepEqual([r.mcm, r.cantidad, r.exacto, r.mejor, lote(r, 'piezas').cajas.length], [24, 24, true, true, 24]);
  const d = e('ladrillos', 12, 8, 6, 48);
  assert.deepEqual([d.cantidad, d.exacto, d.mejor], [192, true, false]);        // 4 × 6 × 8
  const n = e('ladrillos', 12, 8, 6, 18);
  assert.deepEqual([n.exacto, n.sobra], [false, [6, 2, 0]]);
  assert.equal(e('ladrillos', 12, 8, 6, 5).cantidad, 0);
});
test('faros cada 12, 8 y 6 s: juntos a los 24 y a los 48 s', () => {
  const r = e('faros', 12, 8, 6, 24, 24);
  assert.deepEqual([r.mejor, r.datos.juntos, lote(r, 'juntos').cajas.length, lote(r, 'juntos').ver], [true, true, 2, 1]);
  assert.deepEqual(r.datos.lotes.slice(0, 3).map(l => l.ver), [2, 3, 4]);
  assert.deepEqual(e('faros', 12, 8, 6, 24, 16).datos.faros.map(f => f.luz), [false, true, false]);
  assert.equal(e('faros', 12, 8, 6, 24, 0).datos.juntos, false);
  assert.equal(e('faros', 7, 11, 5, 24, 60).mcm, 385);
});
test('el tiempo arma la figura y no cambia la cuenta', () => {
  assert.equal(lote(e('caja', 12, 8, 6, 2, 0), 'piezas').ver, 72);     // detenida al empezar: completa
  assert.equal(lote(e('caja', 12, 8, 6, 2, 0.5), 'piezas').ver, 3);
  assert.equal(lote(e('caja', 12, 8, 6, 2, 6), 'piezas').ver, 36);
  assert.equal(lote(e('caja', 12, 8, 6, 2, 12), 'piezas').ver, 72);
  assert.equal(e('caja', 12, 8, 6, 2, 0).cantidad, 72);
});
