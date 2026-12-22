// Pruebas de nucleo/balance3d.js. Las cuentas de átomos, las masas y los balances esperados están hechos a mano
// (H 1, C 12, N 14, O 16, Fe 56), no con el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('./balance3d.js');
const N = [1, 2, 3, 4];
const todos = f => { for (const caso of Object.keys(B.CASOS)) for (const a of N) for (const b of N) for (const c of N) f({ caso, a, b, c }); };
const cuenta = l => l.reduce((r, x) => { r[x.e] = (r[x.e] || 0) + 1; return r; }, {});

test('las únicas combinaciones que cuadran son las hechas a mano, y solo ellas dejan la balanza a nivel', () => {
  const A_MANO = { metano: ['2,1,2'], agua: ['2,1,2', '4,2,4'], amoniaco: ['1,3,2'], hierro: ['4,3,2'], oxigenada: ['2,2,1', '4,4,2'] };
  const salen = {};
  todos(v => { const r = B.escena(v); if (r.cuadra) (salen[v.caso] = salen[v.caso] || []).push([v.a, v.b, v.c].join()); assert.equal(r.inclina === 0, r.cuadra, JSON.stringify(v)); });
  assert.deepEqual(salen, A_MANO);
  assert.equal(B.medir({ caso: 'agua', a: 4, b: 2, c: 4 }).minima, false);
  assert.equal(B.medir({ caso: 'agua', a: 2, b: 1, c: 2 }).minima, true);
});

test('átomos y masas de cada lado, a mano', () => {
  // 1 CH₄ + 1 O₂ → 1 CO₂ + 1 H₂O: C 1, H 4, O 2 (48 u) contra C 1, H 2, O 3 (62 u).
  let r = B.escena({ caso: 'metano', a: 1, b: 1, c: 1, t: 0 });
  assert.deepEqual(r.cuenta.izq, { C: 1, H: 4, O: 2 }); assert.deepEqual(r.cuenta.der, { C: 1, H: 2, O: 3 });
  assert.equal(r.masaIzq, 48); assert.equal(r.masaDer, 62); assert.ok(r.inclina < 0);
  assert.deepEqual(r.sobranIzq, { H: 2 }); assert.deepEqual(r.sobranDer, { O: 1 });
  // 4 Fe + 3 O₂ → 2 Fe₂O₃: 224 + 96 = 320 u a cada lado; 7 unidades pasan a 2.
  r = B.escena({ caso: 'hierro', a: 4, b: 3, c: 2, t: 0 });
  assert.equal(r.masaIzq, 320); assert.equal(r.masaDer, 320); assert.equal(r.unidadesIzq, 7); assert.equal(r.unidadesDer, 2);
  // 2 H₂O₂ → 2 H₂O + O₂: 68 u.
  assert.equal(B.medir({ caso: 'oxigenada', a: 2, b: 2, c: 1 }).masaIzq, 68);
});

test('se dibuja lo que se cuenta: átomos por elemento, halos y conservación en cada instante', () => {
  for (const t of [0, 2, 2.4, 3.7, 5.3, 5.5, 8]) todos(v => {
    const r = B.escena({ ...v, t }), [I, D] = r.datos.platos;
    assert.deepEqual(cuenta(I.atomos), Object.fromEntries(Object.entries(r.cuenta.izq))); assert.deepEqual(cuenta(D.atomos), r.cuenta.der);
    assert.deepEqual(cuenta(I.atomos.filter(x => x.sobra)), r.sobranIzq); assert.deepEqual(cuenta(D.atomos.filter(x => x.sobra)), r.sobranDer);
    for (const P of [I, D]) {
      for (const x of P.atomos) assert.ok(x.p.every(Number.isFinite) && x.p[1] - B.RADIO[x.e] > 0, `${JSON.stringify(v)}: un átomo atraviesa el plato`);
      for (const e of P.enlaces) for (const i of e) assert.ok(P.atomos[i]);
    }
  });
});

test('al terminar, la bandeja izquierda queda igual a la derecha; si no cuadra, nada reacciona', () => {
  for (const [caso, a, b, c] of [['metano', 2, 1, 2], ['agua', 4, 2, 4], ['amoniaco', 1, 3, 2], ['hierro', 4, 3, 2], ['oxigenada', 2, 2, 1]]) {
    const r = B.escena({ caso, a, b, c, t: 6 }), [I, D] = r.datos.platos;
    assert.equal(r.fase, 'después');
    const orden = l => l.map(x => x.e + x.p.map(q => (Math.round(q * 1e6) / 1e6 + 0).toFixed(5))).sort();
    assert.deepEqual(orden(I.atomos), orden(D.atomos)); assert.equal(I.enlaces.length, D.enlaces.length);
    for (const [i, j] of I.enlaces) assert.ok(Math.hypot(...I.atomos[i].p.map((q, k) => q - I.atomos[j].p[k])) < 0.45, `${caso}: enlace estirado`);
  }
  assert.equal(B.escena({ caso: 'metano', a: 1, b: 1, c: 1, t: 4 }).avance, 0);
});

test('las formas tienen los átomos de su fórmula y los ángulos de siempre', () => {
  const ang = (f, o, i, j) => { const P = B.FORMAS[f].at.map(x => x[1]), u = P[i].map((q, k) => q - P[o][k]), w = P[j].map((q, k) => q - P[o][k]);
    return Math.acos(u.reduce((s, q, k) => s + q * w[k], 0) / Math.hypot(...u) / Math.hypot(...w)) * 180 / Math.PI; };
  assert.ok(Math.abs(ang('H2O', 0, 1, 2) - 104.5) < 0.1); assert.ok(Math.abs(ang('CH4', 0, 1, 2) - 109.47) < 0.1);
  assert.ok(Math.abs(ang('NH3', 0, 1, 2) - 107) < 1); assert.ok(Math.abs(ang('CO2', 0, 1, 2) - 180) < 0.1);
  const at = { H2: 2, O2: 2, N2: 2, Fe: 1, CO2: 3, H2O: 3, CH4: 5, NH3: 4, H2O2: 4, Fe2O3: 5 };
  for (const [f, n] of Object.entries(at)) assert.equal(B.FORMAS[f].at.length, n, f);
});

test('ningún par de moléculas de una bandeja se encima', () => {
  todos(v => { for (const P of B.escena({ ...v, t: 0 }).datos.platos) { const lig = new Set(P.enlaces.map(e => e.join()));
    P.atomos.forEach((x, i) => P.atomos.forEach((y, j) => { if (j <= i || lig.has(`${i},${j}`)) return;
      const mismo = P.enlaces.some(e => e.includes(i) && P.enlaces.some(g => g.includes(j) && g.some(k => e.includes(k))));
      if (!mismo) assert.ok(Math.hypot(...x.p.map((q, k) => q - y.p[k])) > (B.RADIO[x.e] + B.RADIO[y.e]) * 0.8, `${JSON.stringify(v)} ${i} ${j}`); })); } });
});
