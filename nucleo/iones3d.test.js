// Pruebas de nucleo/iones3d.js: valores escritos a mano (tabla de cargas de los iones), no calculados con el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('./iones3d.js');
const MANO = { // caso: [carga catión, carga anión, nc, na de la fórmula, fórmula, nombre]
  nacl: [1, -1, 1, 1, 'NaCl', 'cloruro de sodio'], caco3: [2, -2, 1, 1, 'CaCO₃', 'carbonato de calcio'],
  caoh2: [2, -1, 1, 2, 'Ca(OH)₂', 'hidróxido de calcio'], al2o3: [3, -2, 2, 3, 'Al₂O₃', 'óxido de aluminio'], h2so4: [1, -2, 2, 1, 'H₂SO₄', 'ácido sulfúrico'] };
test('cargas, fórmula y nombre de cada caso', () => {
  assert.deepEqual(I.CASOS.slice().sort(), Object.keys(MANO).sort());
  for (const [caso, [zc, za, nc, na, f, nom]] of Object.entries(MANO)) {
    const r = I.escena({ caso, nc, na, t: 0.5 });
    assert.deepEqual([r.zc, r.za, r.formula, r.nombre, r.suma, r.neutra, r.simple, r.datos.aparece], [zc, za, f, nom, 0, true, true, true], caso);
  }
});
test('la suma en toda la grilla y cuándo aparece la sustancia', () => {
  for (const caso of I.CASOS) for (let nc = 1; nc <= 3; nc++) for (let na = 1; na <= 3; na++) {
    const [zc, za] = MANO[caso], r = I.escena({ caso, nc, na, t: 0.5 });
    assert.equal(r.suma, nc * zc + na * za); assert.equal(r.datos.aparece, nc * zc === -na * za);
    assert.equal(I.escena({ caso, nc, na, t: 0 }).datos.aparece, false);
  }
  assert.equal(I.escena({ caso: 'nacl', nc: 2, na: 2, t: 0.5 }).simple, false);
});
test('cada carga ocupa el mismo ancho: las filas miden igual solo si la suma es 0', () => {
  for (const caso of I.CASOS) for (let nc = 1; nc <= 3; nc++) for (let na = 1; na <= 3; na++) {
    const r = I.escena({ caso, nc, na, t: 0.5 }), largo = l => l.reduce((s, p) => s + p.ancho, 0);
    assert.equal(Math.abs(largo(r.datos.cationes) - largo(r.datos.aniones)) < 1e-9, r.suma === 0);
    const c = r.datos.cationes.flatMap(p => p.cargas), a = r.datos.aniones.flatMap(p => p.cargas);
    for (let i = 0; i < Math.min(c.length, a.length); i++) assert.ok(Math.abs(c[i] - a[i]) < 1e-9, 'cada perno frente a su hueco');
    assert.ok(largo(r.datos.cationes) <= 3.41 && largo(r.datos.aniones) <= 3.41);
  }
});
test('las filas empiezan y terminan separadas y se juntan al medio', () => {
  assert.equal(I.acerca(0), 0); assert.equal(I.acerca(0.6), 1); assert.ok(I.acerca(1) < 1e-9);
});
