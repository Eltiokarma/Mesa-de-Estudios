// Pruebas de nucleo/mol3d.js. Los valores esperados están calculados a mano (M con masas redondeadas; ρ del encabezado).
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./mol3d.js');
const cerca = (a, b, e, q) => assert.ok(Math.abs(a - b) <= e, `${q || ''}: ${a} y no ${b}`);
const de = (r, s) => r.items.find(i => i.sus === s);

test('un mol de cada sustancia: masa y volumen', () => {
  const r = D.escena({ caso: 'mostrador', sus: 'H2O', n: 1 });
  // 2·1+16; 23+35,5; 12·12+22+11·16 = 342. Volúmenes: 18/1; 58,5/2,16; 56/7,87; 342/1,59; 63,5/8,96.
  for (const [s, m, v] of [['H2O', 18, 18], ['NaCl', 58.5, 27.08], ['Fe', 56, 7.116], ['C12H22O11', 342, 215.09], ['Cu', 63.5, 7.087]]) {
    cerca(de(r, s).masa, m, 1e-9, s); cerca(de(r, s).volumen, v, 0.01, s);
  }
});
test('cada objeto guarda el volumen verdadero, para todo n y toda masa', () => {
  // Cilindro π·r²·h; bolsa de base cuadrada; alambre π·r²·largo de la hélice (sin su inclinación); perno: hexágono + cilindro.
  const V = o => ({
    vaso: () => Math.PI * o.r ** 2 * o.nivel, salero: () => Math.PI * o.r ** 2 * o.nivel, bolsa: () => o.ancho ** 2 * o.nivel,
    rollo: () => Math.PI * o.hilo ** 2 * 2 * Math.PI * o.r * o.vueltas,
    pernos: () => o.pernos.reduce((a, p) => a + p.escala ** 3 * (Math.sqrt(3) / 2 * o.caras ** 2 * o.cabeza + Math.PI * o.r ** 2 * o.largo), 0),
  })[o.tipo]();
  const casos = [{ caso: 'elementos', sus: 'Fe' }, { caso: 'gas', n: 1.5, sus: 'Cu' }, ...[0.5, 1, 1.5, 2].map(n => ({ caso: 'mostrador', n })), ...[10, 60, 90, 120].map(m => ({ caso: 'masas', m }))];
  for (const v of casos) for (const i of D.escena(v).items) {
    cerca(V(i.objeto), i.volumen, 1e-9, `${i.sus} ${i.n}`);
    assert.equal(i.objeto.marcas.length, Math.floor(i.n + 1e-9), `${i.sus}: una marca por mol completo`);
  }
});
test('nada se derrama ni se encima: el nivel cabe en su envase y los objetos no se tocan', () => {
  for (const v of [...[0.5, 1, 1.5, 2].map(n => ({ caso: 'mostrador', n })), ...[10, 60, 120].map(m => ({ caso: 'masas', m }))]) {
    const it = D.escena(v).items;
    for (const i of it) { const o = i.objeto; if (o.nivel) assert.ok(o.nivel < o.alto - (o.tapa || 0) - 0.3, `${i.sus} ${i.n}`); }
    for (const a of it) for (const b of it) if (a !== b) assert.ok(Math.abs(a.en[0] - b.en[0]) >= (a.lado + b.lado) / 2 || Math.abs(a.en[1] - b.en[1]) >= (a.lado + b.lado) / 2, `${a.sus} y ${b.sus}`);
  }
});
test('un perno de hierro entero es 1 mol: 12 mm de grueso y 56 g', () => {
  const o = D.objeto('Fe', 2); assert.equal(o.pernos.length, 2); cerca(2 * o.r, 1.2, 1e-9);
  // Cabeza: 0,866·1,9²·0,75 = 2,345 cm³; vástago: 7,116 − 2,345 = 4,771 cm³ entre π·0,36 = 1,131 cm² → 4,22 cm.
  cerca(o.largo, 4.22, 0.01); assert.equal(D.objeto('Fe', 1.5).pernos.length, 2); cerca(D.objeto('Fe', 1.5).pernos[1].escala ** 3, 0.5, 1e-9);
});
test('100 g de cada sustancia: moles', () => {
  const r = D.escena({ caso: 'masas', m: 100 });
  // 100/18; 100/58,5; 100/56; 100/63,5.
  for (const [s, n] of [['H2O', 5.5556], ['NaCl', 1.7094], ['Fe', 1.7857], ['Cu', 1.5748]]) { cerca(de(r, s).n, n, 1e-4, s); cerca(de(r, s).masa, 100, 1e-9, s); }
  cerca(de(D.escena({ caso: 'masas', m: 90 }), 'H2O').n, 5, 1e-9);
});
test('«Igual masa» no trae el azúcar: agua y azúcar con la misma masa es la Predice de la idea 2 (regla 3)', () => {
  for (const sus of D.CLAVES) for (const m of [10, 90, 100, 120]) {
    const r = D.escena({ caso: 'masas', sus, m });
    assert.deepEqual(r.items.map(i => i.sus), ['H2O', 'NaCl', 'Fe', 'Cu'], sus);
    assert.ok(!/azúcar/.test(r.datos.alt) && !r.items.some(i => /azúcar/.test(i.rotulo)), sus);
    if (sus === 'C12H22O11') assert.equal(r.item, null); else assert.equal(r.item.sus, sus);
  }
  // En las otras escenas el azúcar sigue: 1 mol pesa 342 g.
  cerca(D.escena({ caso: 'mostrador', sus: 'C12H22O11', n: 1 }).item.masa, 342, 1e-9);
  assert.equal(D.escena({ caso: 'gas', sus: 'C12H22O11', n: 1 }).item.sus, 'C12H22O11');
});
test('el gas: 22,4 L por mol, en una caja de 28,19 cm de lado', () => {
  const g = D.escena({ caso: 'gas', n: 1, t: 0 }).gas;
  cerca(g.litros, 22.4, 1e-9); cerca(g.lado, 28.19, 0.01); cerca(g.lado ** 2 * g.alto, 22400, 1e-6); cerca(g.masa, 32, 1e-9);
  cerca(D.escena({ caso: 'gas', n: 2, t: 0 }).gas.litros, 44.8, 1e-9);
});
test('las moléculas del gas no salen de la caja y el recorrido se cierra', () => {
  for (const n of [0.5, 1, 2]) {
    for (let t = 0; t <= D.T_GAS; t += 0.25) for (const q of D.gas(n, t).moleculas) {
      const g = D.gas(n, 0);
      assert.ok(Math.abs(q.en[0]) <= g.lado / 2 - g.r && Math.abs(q.en[2]) <= g.lado / 2 - g.r && q.en[1] >= g.r && q.en[1] <= g.alto - g.r);
    }
    const a = D.gas(n, 0).moleculas, b = D.gas(n, D.T_GAS).moleculas;
    a.forEach((q, i) => q.en.forEach((x, k) => cerca(x, b[i].en[k], 1e-6)));
  }
});
test('la lupa: los átomos de cada entidad son los de su fórmula y caben en su cubo', () => {
  const cuenta = s => D.entidad(s).reduce((o, a) => { o[a.el] = (o[a.el] || 0) + 1; return o; }, {});
  assert.deepEqual(cuenta('H2O'), { O: 1, H: 2 }); assert.deepEqual(cuenta('NaCl'), { Na: 1, Cl: 1 });
  assert.deepEqual(cuenta('C12H22O11'), { C: 12, O: 11, H: 22 }); assert.deepEqual(cuenta('Fe'), { Fe: 1 });
  for (const s of D.CLAVES) for (const a of D.entidad(s)) for (const x of a.en) assert.ok(Math.abs(x) + a.r <= 0.5 + 1e-9, `${s} ${a.el}`);
});
test('composición por elemento', () => {
  const p = (s, e) => D.elementos(s).find(x => x.el === e);
  cerca(p('H2O', 'H').pct, 11.111, 0.001); cerca(p('H2O', 'O').pct, 88.889, 0.001);          // 2/18 y 16/18
  cerca(p('NaCl', 'Na').pct, 39.316, 0.001); cerca(p('NaCl', 'Cl').pct, 60.684, 0.001);      // 23/58,5
  cerca(p('C12H22O11', 'C').pct, 42.105, 0.001); cerca(p('C12H22O11', 'H').pct, 6.433, 0.001); cerca(p('C12H22O11', 'O').pct, 51.462, 0.001);
  cerca(p('C12H22O11', 'H').pctAtomos, 48.889, 0.001);                                       // 22/45
  assert.equal(p('Fe', 'Fe').pct, 100);
});
test('la lupa amplía unos 84 millones de veces: el cubo de una partícula por ese factor es el de 1 mol', () => {
  // ∛(6,02·10²³) = 8,44·10⁷. Agua: 18 cm³ / 6,02·10²³ = 2,990·10⁻²³ cm³ → lado 3,104·10⁻⁸ cm; el de 1 mol mide 2,621 cm.
  cerca(2.621 / 3.104e-8, 8.44e7, 2e5); cerca(D.ladoMol('H2O'), 2.621, 0.001);
});
