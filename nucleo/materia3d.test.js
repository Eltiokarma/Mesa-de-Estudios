// Pruebas de nucleo/materia3d.js. Los números esperados están hechos a mano (no con el mismo código).
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./materia3d.js');
const cerca = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const TS = Array.from({ length: 41 }, (_, i) => i / 40), MS = [10, 20, 30, 40];

test('las separaciones terminan con todo separado y nada se pierde en el camino', () => {
  for (const caso of ['filtrar', 'destilar', 'decantar']) for (const m of MS) for (const t of TS) {
    const q = M.escena({ caso, m, t }).masas;
    cerca(q.pasa + q.queda + q.solido, 100);
    if (t === 0) assert.equal(q.pasa, 0);
    if (t === 1) assert.equal(q.pasa, 100 - m);
  }
  for (const m of MS) { const q = M.escena({ caso: 'iman', m, t: 1 }).masas; assert.equal(q.pasa, m); assert.equal(q.solido, 100 - m); }
});

test('papel: 40 g necesitan 47,4 g de O₂ y dan 65,2 g de CO₂ y 22,2 g de agua (a mano, con 162 g/mol)', () => {
  const r = M.escena({ caso: 'papel', m: 40, t: 1 }), q = r.masas;
  assert.ok(r.listo);
  cerca(q.O2, 47.407, 0.001); cerca(q.CO2, 65.185, 0.001); cerca(q.H2O, 22.222, 0.001);
  for (const t of TS) { const s = M.escena({ caso: 'papel', m: 30, t }).masas; cerca(s.queda + (q.O2 * 30 / 40 - s.O2) + s.CO2 + s.H2O, 65.5556, 0.001); }
});

test('por cada 10 g de papel hay 6 C, 10 H y 17 O, antes y después; el yodo conserva sus I₂', () => {
  for (const t of [0, 0.4, 1]) {
    const g = Object.fromEntries(M.escena({ caso: 'papel', m: 20, t }).datos.grupos.map(x => [x.id, x.puntos.length]));
    assert.deepEqual(g, { C: 12, O: 34, H: 20 });
    const I = M.escena({ caso: 'yodo', m: 40, t }).datos.grupos[0].puntos;
    assert.equal(I.length, 32);
    for (let i = 0; i < 32; i += 2) cerca(Math.hypot(...I[i].map((v, k) => v - I[i + 1][k])), 0.17);
  }
});

test('la cantidad de figuras no cambia con t, los puntos son números y el gas cabe en el frasco', () => {
  for (const caso of M.CASOS) for (const m of MS) {
    const n0 = M.escena({ caso, m, t: 0 }).datos.grupos.map(g => g.puntos.length);
    for (const t of TS) {
      const d = M.escena({ caso, m, t }).datos;
      assert.deepEqual(d.grupos.map(g => g.puntos.length), n0);
      for (const g of d.grupos) for (const p of g.puntos) {
        assert.ok(p.length === 3 && p.every(Number.isFinite), `${caso} ${m} ${t} ${g.id}`);
        if (caso === 'yodo' || caso === 'papel') assert.ok(Math.hypot(p[0], p[2]) < M.FRASCO.r + 0.02, `${caso} ${g.id}`);
      }
    }
  }
});

test('al final la arena sigue en el filtro, la sal en el matraz, el aceite en el embudo y el agua en el vaso', () => {
  const g = (caso, id) => M.escena({ caso, m: 40, t: 1 }).datos.grupos.find(x => x.id === id).puntos;
  assert.ok(g('filtrar', 'arena').every(p => p[1] > 1.5) && g('filtrar', 'O').every(p => p[1] < 1));
  assert.ok(g('destilar', 'Na').concat(g('destilar', 'Cl')).every(p => Math.hypot(p[0] + 1, p[1] - 1.2, p[2]) < 0.55));
  assert.equal(g('destilar', 'Na').length, 16); assert.equal(g('destilar', 'Cl').length, 16);
  assert.ok(g('destilar', 'O').every(p => p[0] > 0.7 && p[1] < 0.95));
  assert.ok(g('decantar', 'C').every(p => p[1] > 1.45) && g('decantar', 'O').every(p => p[1] < 1));
  assert.ok(g('iman', 'hierro').every(p => p[1] > 0.9) && g('iman', 'arena').every(p => p[1] < 0.3));
});
