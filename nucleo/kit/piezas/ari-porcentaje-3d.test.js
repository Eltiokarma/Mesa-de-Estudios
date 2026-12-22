// Pruebas de la pieza ari-porcentaje-3d: respaldo plano sano, presupuesto, animación sin rearmar y texto alternativo.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./ari-porcentaje-3d.js');
const M = require('../../porcentajes3d.js');
const TS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 1], CAMBIOS = [[0, 0, 0], [30, 10, -20], [-50, -50, -50], [50, 50, 50], [-30, 40, 10]];
const cada = fn => { for (const caso of M.CASOS) for (const [l, a, h] of CAMBIOS) for (const t of TS) fn({ caso, l, a, h, t }); };

test('el respaldo es un SVG sano, con sus rótulos, y cabe en 60 mallas', () => cada(v => {
  const d = M.escena(v).datos, s = P.dibujar(d), q = JSON.stringify(v);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), q);
  for (const r of d.rotulos.filter(x => !x.oculto)) assert.ok(s.includes(`>${r.texto}<`), `${q}: ${r.texto}`);
  for (const c of d.cuerpos) { assert.ok(c.color ? P.VAR[c.color] : P.OBJ[c.mat], `${c.id} sin color`); assert.ok(c.tam.every(x => x >= -1e-9 && Number.isFinite(x)), `${q} ${c.id}: ${c.tam}`); }
  assert.equal(new Set(d.cuerpos.map(c => c.id)).size, d.cuerpos.length, `${q}: id repetido`);
  assert.ok(d.cuerpos.length <= 60, `${q}: ${d.cuerpos.length}`);
}));
test('mientras corre t la escena no se rearma (los cubitos, solo cuando entra o sale una capa)', () => cada(v => {
  if (v.caso !== 'cubitos') assert.equal(P.forma(M.escena(v).datos), P.forma(M.escena(Object.assign({}, v, { t: 0 })).datos));
}));
test('el alt dice lo que calcula el motor', () => {
  assert.match(P.alt(M.escena({ caso: 'piscina', l: 10, a: 20, h: 0, t: 1 }).datos), /11 × 6 × 2 m: 132 m³/);
  assert.match(P.alt(M.escena({ caso: 'cubitos', l: -30, a: -30, h: -30, t: 1 }).datos), /7 × 7 × 7: 343 cubitos/);
});
test('separar deja los rótulos sin pisarse', () => {
  const cs = [0, 1, 2, 3].map(i => ({ x: 100 + i * 5, y: 50 + i, w: 40, h: 16 })), y = P.separar(cs);
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) assert.ok(Math.abs(y[a] - y[b]) >= 16);
});
