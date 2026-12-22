// Pruebas de nucleo/sistemas3d.js. Los resultados esperados se hallaron a mano, no con el mismo código:
//   cuarto: x = 2 y y = 2; en x + 2z = 6 + k queda z = (4 + k)/2 → 2; 2,5; 3; 3,5; 4.
//   libro: las tapas dan x = y y x = −y → x = y = 0; 3x + y = k solo se cumple con k = 0 (la recta es el eje z).
//   edificio: z no puede valer 4 y 2 a la vez, con ningún k.
//   carpa: sumando las dos lonas, 2z = 4 → z = 2, x = 0; la estera 2z = k pasa por ahí solo con k = 4.
//   panel: 3x + 3z = 3 · 2 = 6, así que solo k = 0 no se contradice.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./sistemas3d.js');
const KS = [0, 1, 2, 3, 4];
const tipos = caso => KS.map(k => S.escena({ caso, k }).r.caso);
const cerca = (a, b) => Math.abs(a - b) < 1e-9;

test('cuarto: siempre un punto, y su altura sube medio por cada unidad del total', () => {
  assert.deepEqual(KS.map(k => S.escena({ caso: 'cuarto', k }).r.punto), [[2, 2, 2], [2, 2, 2.5], [2, 2, 3], [2, 2, 3.5], [2, 2, 4]]);
});
test('los demás casos cambian donde dice la cuenta a mano', () => {
  assert.deepEqual(tipos('libro'), ['recta', 'prisma', 'prisma', 'prisma', 'prisma']);
  assert.deepEqual(tipos('edificio'), Array(5).fill('paralelos'));
  assert.deepEqual(tipos('carpa'), ['prisma', 'prisma', 'prisma', 'prisma', 'recta']);
  assert.deepEqual(tipos('panel'), ['plano', 'paralelos', 'paralelos', 'paralelos', 'paralelos']);
});
test('qué ecuaciones son el mismo plano', () => {
  const c = (caso, k) => S.escena({ caso, k }).coinciden;
  assert.deepEqual(c('panel', 0), [[0, 1, 2]]);
  assert.deepEqual(c('panel', 1), [[0, 1]]);
  assert.deepEqual(c('edificio', 2), [[1, 2]]);
  assert.deepEqual(c('edificio', 4), [[0, 2]]);
  assert.deepEqual(c('carpa', 4), []);
});
test('la recta común del libro es el lomo (x = y = 0) y la de la carpa, la cumbre (x = 0, z = 2)', () => {
  for (const q of S.escena({ caso: 'libro', k: 0 }).datos.comun) assert.ok(cerca(q[0], 0) && cerca(q[1], 0));
  for (const q of S.escena({ caso: 'carpa', k: 4 }).datos.comun) assert.ok(cerca(q[0], 0) && cerca(q[2], 2));
});
test('cada pedazo está en su plano y dentro de la caja; cada recta de dos en dos cumple sus dos ecuaciones y no la otra', () => {
  for (const caso of S.CASOS) for (const k of KS) {
    const e = S.escena({ caso, k }), d = e.datos, en = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2] - p[3];
    d.planos.forEach((p, i) => {
      assert.ok(p.puntos.length >= 3, `${caso} ${k}: falta el plano ${i + 1}`);
      assert.ok(cerca(en(e.planos[i], p.rotulo), 0), `${caso} ${k}: rótulo ${i + 1} fuera de su plano`);
      for (const q of p.puntos) { assert.ok(cerca(en(e.planos[i], q), 0)); q.forEach((x, j) => assert.ok(x >= d.caja[j][0] - 1e-9 && x <= d.caja[j][1] + 1e-9)); }
    });
    for (const r of d.rectas) for (const q of r.tramo) {
      assert.ok(cerca(en(e.planos[r.i], q), 0) && cerca(en(e.planos[r.j], q), 0));
      if (e.r.caso === 'prisma') assert.ok(!cerca(en(e.planos[3 - r.i - r.j], q), 0));
    }
  }
});
test('las ecuaciones se escriben como en clase', () => {
  assert.deepEqual(S.escena({ caso: 'carpa', k: 1 }).datos.planos.map(p => p.ec), ['−x + z = 2', 'x + z = 2', '2z = 1']);
  assert.deepEqual(S.escena({ caso: 'panel', k: 0 }).datos.planos.map(p => p.ec), ['x + z = 2', '2x + 2z = 4', '3x + 3z = 6']);
});
test('los objetos son del tamaño debido: números sanos en todos los casos', () => {
  for (const caso of S.CASOS) for (const k of KS) for (const o of S.escena({ caso, k }).datos.objetos)
    assert.ok([...o.en, ...(o.tam || [o.r])].every(Number.isFinite), caso);
});
