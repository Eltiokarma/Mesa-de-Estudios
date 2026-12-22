// Pruebas de las maquetas del ambiente (nucleo/cielo3d.js). Los valores esperados se contaron a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./cielo3d.js');
const e = (caso, n, t) => C.escena({ caso, n, t });

test('ozono: cada cloro rompe un O₃ por segundo y no se gasta', () => {
  for (const [n, t, rotos] of [[1, 0.9, 0], [1, 4, 4], [3, 2.5, 6], [4, 6, 24], [8, 4, 32], [8, 6, 36], [0, 6, 0]]) {
    const r = e('ozono', n, t); assert.equal(r.cuenta, rotos, `${n} Cl, ${t} s`);
    const b = id => r.bolas.find(x => x.id === id).en.filter(Boolean).length;
    assert.equal(b('o3') + b('o2'), 36); assert.equal(b('cl'), n);
    assert.equal(r.rayos[0].lista.filter(s => s[1][1] < 1).length, rotos);
  }
});
test('lluvia: tantas gotas con ácido como SO₂', () => {
  for (const [n, k] of [[0, 0], [1, 3], [4, 12], [8, 24]]) {
    const r = e('lluvia', n, 6); assert.equal(r.cuenta, k);
    assert.equal(r.bolas.find(x => x.id === 'acidas').en.filter(Boolean).length, k);
    assert.equal(r.bolas.find(x => x.id === 'gotas').en.filter(Boolean).length, 24 - k);
  }
});
test('agua: de cada cuatro granos, tres se asientan y uno queda en el filtro', () => {
  const r = e('agua', 5, 6); assert.deepEqual([r.total, r.asentados, r.filtrados], [20, 15, 5]);
  const y = r.bolas[0].en.filter(Boolean).map(p => p[1]); assert.equal(y.filter(v => Math.abs(v - 0.42) < 1e-9).length, 5); assert.equal(y.filter(v => v < 0.25).length, 15);
  assert.equal(e('agua', 5, 1).cuenta, 0);
});
test('invernadero: el rayo se absorbe solo si pasa cerca de un CO₂, y más CO₂ nunca atrapa menos', () => {
  assert.equal(e('invernadero', 0, 6).cuenta, 0);
  let antes = 0;
  for (let n = 1; n <= 8; n++) { const k = e('invernadero', n, 6).cuenta; assert.ok(k >= antes); antes = k; }
  assert.ok(antes >= 8 && antes <= 15, `con 24 CO₂: ${antes}`);
  const m = C.co2(0), cerca = d => C.choque({ de: [m[0] + d, 0, m[2]], u: [0, 1, 0] }, 1);
  assert.equal(cerca(0.29), 0); assert.equal(cerca(0.31), -1);
});
test('smog: sin sol no hay O₃; el cerro tapa el sol bajo y al final todos lo reciben', () => {
  assert.equal(e('smog', 8, 0).cuenta, 0);
  let antes = 0;
  for (let t = 0; t <= 6; t += 0.5) { const k = e('smog', 8, t).cuenta; assert.ok(k >= antes); antes = k; }
  assert.equal(antes, 24); assert.ok(e('smog', 8, 0.5).cuenta < 24);
  assert.equal(C.umbral([1, 5, 0]), 0); assert.ok(C.umbral([1, 0.3, 0.2]) > 40);
});
test('todo queda dentro de la maqueta, sin NaN, y las listas no cambian de largo', () => {
  for (const caso of C.CASOS) for (const n of [0, 3, 8]) for (let t = 0; t <= 6; t += 0.25) {
    const d = e(caso, n, t).datos, s = JSON.stringify([d.bolas, d.rayos, d.rotulos]); assert.ok(!/NaN/.test(s));
    d.bolas.forEach((b, i) => { assert.equal(b.en.length, e(caso, 8, 0).bolas[i].en.length); b.en.filter(Boolean).forEach(p => assert.ok(Math.abs(p[0]) <= 2.4 && Math.abs(p[2]) <= 1.5 && p[1] >= 0 && p[1] <= 2.8, `${caso} ${b.id} ${p}`)); });
  }
});
