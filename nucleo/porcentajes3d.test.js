// Pruebas de nucleo/porcentajes3d.js. Los valores están calculados a mano; la cuenta va en el comentario.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./porcentajes3d.js');
const cerca = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6, `${m || ''}: ${a} ≠ ${b}`);
const fin = (caso, l, a, h) => P.escena({ caso, l, a, h, t: 1 });

test('volumen final de cada caso', () => {
  const T = [
    ['cubitos', 30, 10, -20, 1144, 114.4],   // 13 × 11 × 8 = 143 × 8 = 1144 de 1000
    ['cubitos', -30, -30, -30, 343, 34.3],   // 7 × 7 × 7 = 343
    ['piscina', 10, 20, 0, 132, 132],        // 11 × 6 × 2 = 132 de 100
    ['piscina', 30, 10, -20, 114.4, 114.4],  // 13 × 5,5 × 1,6 = 71,5 × 1,6 = 114,4
    ['empaque', 0, -30, 0, 2520, 70],        // 20 × 4,2 × 30 = 84 × 30 = 2520 de 3600
    ['empaque', 50, 50, 50, 12150, 337.5],   // 30 × 9 × 45 = 270 × 45 = 12 150; 12 150 ÷ 36 = 337,5
    ['camion', 30, 30, 20, 40.56, 202.8],    // 6,5 × 2,6 × 2,4 = 16,9 × 2,4 = 40,56 de 20
    ['casas', 20, 0, -30, 84, 84],           // 6 × 5 × 2,8 = 30 × 2,8 = 84 de 100
  ];
  for (const [c, l, a, h, v, pc] of T) { const e = fin(c, l, a, h); cerca(e.volumen, v, c); cerca(e.porciento, pc, c); assert.ok(e.listo); }
});
test('los cambios ocurren uno después de otro', () => {
  const e = t => P.escena({ caso: 'cubitos', l: 30, a: 10, h: -20, t });
  assert.deepEqual([e(0), e(0.3), e(0.6), e(0.9)].map(x => x.volumen), [1000, 1300, 1430, 1144]);   // 13·10·10, 13·11·10, 13·11·8
  assert.deepEqual([0, 0.3, 0.6, 0.9].map(t => e(t).listo), [false, false, false, true]);
});
test('dos casas: distinto camino, mismo final', () => {
  const e = t => P.escena({ caso: 'casas', l: 20, a: 10, h: -30, t }).dos;
  assert.deepEqual([e(0.3).a, e(0.3).b], [120, 70]);     // 6 × 5 × 4 = 120; 5 × 5 × 2,8 = 70
  assert.deepEqual([e(0.6).a, e(0.6).b], [132, 77]);     // 6 × 5,5 × 4 = 132; 5 × 5,5 × 2,8 = 77
  assert.deepEqual([e(1).a, e(1).b], [92.4, 92.4]);      // 6 × 5,5 × 2,8 = 33 × 2,8 = 92,4
});
test('las piezas no se pisan y suman el volumen, con cualquier signo, orden y centrado', () => {
  const vs = [-50, -30, 0, 10, 50];
  for (const orden of [P.ORDEN, P.REVES]) for (const cen of [-1, 1]) for (const l of vs) for (const a of vs) for (const h of vs) {
    const base = [10, 5, 2], act = base.map((b, i) => b * (100 + [l, a, h][i]) / 100), q = P.piezasDe(base, act, orden, cen).filter(x => !x.vacia);
    cerca(q.reduce((s, x) => s + [0, 1, 2].reduce((m, i) => m * (x.a[i] - x.de[i]), 1), 0), act[0] * act[1] * act[2], `${l} ${a} ${h}`);
    for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) assert.ok([0, 1, 2].some(k => q[i].a[k] <= q[j].de[k] + 1e-9 || q[j].a[k] <= q[i].de[k] + 1e-9), `${q[i].id} pisa ${q[j].id}`);
  }
});
test('la segunda losa abarca lo que dejó la primera', () => {
  // Largo 10 → 13 y ancho 10 → 11: la losa del ancho mide 13 × 1 × 10 = 130, no 100.
  const q = P.piezasDe([10, 10, 10], [13, 11, 10], P.ORDEN).find(x => x.k === 1);
  assert.deepEqual([q.a[0] - q.de[0], q.a[1] - q.de[1], q.a[2] - q.de[2]], [13, 1, 10]);
});
test('empaque: si solo cambia el ancho, el frente queda igual', () => {
  const m = P.escena({ caso: 'empaque', l: 0, a: -30, h: 0, t: 1 }).medidas;
  assert.deepEqual([m[0], m[2]], [20, 30]); cerca(m[1], 4.2);
});
test('paso cuenta los cambios terminados; mientras uno ocurre, los números son los de antes', () => {
  const e = t => P.escena({ caso: 'cubitos', l: 30, a: 10, h: -20, t });
  // Tramos: 0,08–0,26; 0,36–0,54; 0,64–0,82. En t = 0,17 el largo va a medio camino: todavía 10 × 10 × 10 = 1000.
  assert.deepEqual([e(0.17).paso, e(0.17).enCurso, e(0.17).volumen], [0, 0, 1000]);
  assert.deepEqual([e(0.26).paso, e(0.26).enCurso, e(0.26).volumen], [1, -1, 1300]);   // 13 × 10 × 10
  assert.deepEqual([e(0.45).paso, e(0.45).enCurso, e(0.45).volumen], [1, 1, 1300]);
  assert.deepEqual([e(0.82).paso, e(0.82).listo, e(0.82).volumen], [3, true, 1144]);   // 13 × 11 × 8
});
test('el control Paso (0 a 3): en cada entero hay ese número de cambios terminados', () => {
  assert.deepEqual([0, 0.5, 1, 1.5, 2, 2.5, 3].map(P.tDePaso), [0, 0.08, 0.26, 0.36, 0.54, 0.64, 0.82]);
  assert.equal(P.tDePaso(0.75), 0.17);   // a mitad del cambio del largo: 0,08 + (0,26 − 0,08) ÷ 2
  assert.deepEqual([0, 1, 2, 3].map(s => P.pasoDe(P.tDePaso(s))), [0, 1, 2, 3]);
  assert.deepEqual([0, 1, 2, 3].map(s => P.enCursoDe(P.tDePaso(s))), [-1, -1, -1, -1]);
});
test('cuerpo chico: las tres medidas van en un solo rótulo y los otros dos se esconden', () => {
  const r = (l, a, h) => P.escena({ caso: 'camion', l, a, h, t: 1 }).datos.rotulos;
  // 5 × 2 × 2 m con −50 % en las tres: 2,5 × 1 × 1 m.
  assert.deepEqual(r(-50, -50, -50).map(x => [x.texto, !!x.oculto]).slice(0, 3), [['2,5 × 1 × 1 m', false], ['Ancho: 1 m', true], ['Alto: 1 m', true]]);
  assert.deepEqual(r(-30, 10, 50).map(x => !!x.oculto), [false, false, false, false]);   // 70 % no es chico
  assert.equal(P.escena({ caso: 'cubitos', l: 0, a: -40, h: 0, t: 1 }).datos.rotulos[0].texto, '10 × 6 × 10');   // 60 % ya junta
});
test('formatos', () => { assert.equal(P.f(12150), '12 150'); assert.equal(P.f(4118.4), '4118,4'); assert.equal(P.cambioTxt(-20), '−20 %'); });
