// Pruebas de la pieza ari-interes-3d: respaldo plano sano, presupuesto, separar sin rearmar y rótulos que no se pisan.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./ari-interes-3d.js');
const M = require('../../interes3d.js');
const cada = f => { for (const caso of M.CASOS) for (const r of [6, 12, 18, 24, 30]) for (const n of [1, 2, 3]) for (const t of [0, 0.5, 1]) f({ caso, r, n, t }, M.escena({ caso, r, n, t }).datos); };

test('el respaldo es un SVG sano, con todos sus rótulos, y cabe en 60 mallas', () => cada((v, d) => {
  const s = P.dibujar(d), q = JSON.stringify(v);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), q);
  for (const r of d.rotulos.filter(x => !x.cara || P.girar(x.cara, d.vista.giro, d.vista.inclinacion)[2] > 0.05)) assert.ok(s.includes(`>${r.texto}<`), `${q}: ${r.texto}`);
  for (const c of d.cuerpos) assert.ok(P.VARIABLE[c.mat] || P.OBJ[c.mat], `${c.id} sin color`);
  assert.equal(new Set(d.cuerpos.map(c => c.id)).size, d.cuerpos.length, 'ids repetidos');
  assert.ok(d.cuerpos.length + d.cuerpos.filter(c => c.rejilla).length <= 60, `${q}: ${d.cuerpos.length}`);
}));
test('separar las piezas no rearma la escena; cambiar la tasa sí', () => {
  cada((v, d) => assert.equal(P.forma(d), P.forma(M.escena(Object.assign({}, v, { t: 0 })).datos)));
  assert.notEqual(P.forma(M.escena({ caso: 'caja', r: 6, n: 2, t: 0 }).datos), P.forma(M.escena({ caso: 'caja', r: 12, n: 2, t: 0 }).datos));
});
test('el alt dice el resultado del motor', () => {
  assert.match(P.alt(M.escena({ caso: 'prestamo', r: 12, n: 2, t: 0 }).datos), /1254,40; S\/ 14,40/);   // 10 × 1,2 × 1,2
  assert.match(P.alt(M.escena({ caso: 'contraste', r: 30, n: 2, t: 0 }).datos), /1600; a interés compuesto, S\/ 1690/);
  assert.match(P.alt(M.escena({ caso: 'seguido', r: 24, n: 2, t: 0 }).datos), /1240; .*1254,40/);
  assert.match(P.alt(M.escena({ caso: 'caja', r: 18, n: 3, t: 0 }).datos), /540/);
});
test('la rejilla de una cara de 10 tiene 11 líneas por sentido', () => {
  // 3 pares de caras × 2 caras × 2 sentidos × 11 líneas × 2 puntas = 264
  assert.equal(P.lineas([10, 10, 10]).length, 264);
});
test('los rótulos no se pisan ni se salen por abajo', () => {
  const cs = [0, 1, 2, 3, 4].map(i => ({ x: 100 + i * 5, y: 150 + i * 3, w: 60, h: 18 })), y = P.encajar(cs, 180);
  for (let a = 0; a < 5; a++) { assert.ok(y[a] + 9 <= 180); for (let b = a + 1; b < 5; b++) assert.ok(Math.abs(y[a] - y[b]) >= 18); }
});
