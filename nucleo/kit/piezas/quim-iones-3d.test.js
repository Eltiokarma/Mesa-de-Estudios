// Pruebas de la pieza quim-iones-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-iones-3d.js');
const I = require('../../iones3d.js');
const cuenta = (s, c) => s.split(`class="${c}"`).length - 1;
const todos = f => { for (const caso of I.CASOS) for (let nc = 1; nc <= 3; nc++) for (let na = 1; na <= 3; na++) f({ caso, nc, na }); };
test('el respaldo es puro y muestra tantas piezas, pernos y huecos como cargas da el motor', () => todos(v => {
  const r = I.escena({ ...v, t: 0.5 }), s = P.dibujar(r.datos);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s)); assert.equal(s, P.dibujar(r.datos));
  assert.deepEqual([cuenta(s, 'kit-cation'), cuenta(s, 'kit-anion'), cuenta(s, 'kit-perno'), cuenta(s, 'kit-hueco')], [v.nc, v.na, r.mas, -r.menos]);
  for (const t of Object.values(r.datos.rotulos)) assert.ok(s.includes(t), t);
}));
test('el alt dice los números y la sustancia', () => {
  assert.match(P.alt(I.escena({ caso: 'al2o3', nc: 2, na: 3, t: 0 }).datos), /\+6.*−6.*Al₂O₃, óxido de aluminio/);
  assert.match(P.alt(I.escena({ caso: 'caoh2', nc: 1, na: 1, t: 0 }).datos), /suma es \+1: sobran pernos/);
});
test('el tiempo y el giro no cambian la forma; el presupuesto de mallas se cumple', () => todos(v => {
  const f = P.forma(I.escena({ ...v, t: 0 }).datos);
  for (const t of [0.1, 0.3, 0.6, 0.95, 1]) assert.equal(P.forma({ ...I.escena({ ...v, t }).datos, vista: { giro: 90, inclinacion: 0 } }), f);
  const d = I.escena({ ...v, t: 0 }).datos; assert.equal(P.dibujar(d), P.dibujar({ ...d, vista: { giro: 90, inclinacion: 0 } }));
  assert.ok(P.mallas(d) <= 60, `${v.caso}: ${P.mallas(d)}`);
}));
test('ningún color de objeto se confunde con el de una variable', () => {
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  for (const [k, o] of Object.entries(P.OBJ)) for (const c of Object.values(P.VAR)) assert.ok(Math.hypot(...rgb(o).map((x, i) => x - rgb(c)[i])) > 60, `${k} y ${c}`);
});
