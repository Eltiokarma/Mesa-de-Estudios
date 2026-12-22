// Pruebas de nucleo/planes3d.js. Los vértices y los valores de Z se hallaron a mano, cruzando los bordes de dos en dos.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./planes3d.js');

// caso → vértices con su Z (a mano) y el mejor valor.
const A_MANO = {
  pan: { vs: { '0,0': 0, '10,0': 400, '6,4': 440, '0,8': 400 }, mejor: 440, en: ['6,4'] },
  carpinteria: { vs: { '0,0': 0, '7,0': 420, '4,6': 360, '0,8': 160 }, mejor: 420, en: ['7,0'] },
  chacra: { vs: { '0,0': 0, '8,0': 160, '7,3': 260, '2,8': 360, '0,8': 320 }, mejor: 360, en: ['2,8'] },
  gallinas: { vs: { '2,4': 160, '10,0': 200, '10,10': 500, '0,10': 300 }, mejor: 160, en: ['2,4'] },
  feria: { vs: { '0,0': 0, '7,0': 210, '7,3': 300, '4,6': 300, '0,6': 180 }, mejor: 300, en: ['4,6', '7,3'] },
};
test('cada caso tiene los vértices, los valores y el óptimo hallados a mano', () => {
  assert.deepEqual(Object.keys(P.CASOS), Object.keys(A_MANO));
  for (const [caso, m] of Object.entries(A_MANO)) {
    const r = P.resuelto(caso);
    assert.deepEqual(Object.fromEntries(r.vs.map(v => [v.p.join(','), v.z])), m.vs, caso);
    assert.equal(r.valor, m.mejor, caso);
    assert.deepEqual(r.optimos.map(p => p.join(',')).sort(), m.en, caso);
  }
});
test('ningún plan entero posible supera al óptimo, y hay alguno que lo iguala', () => {
  for (const caso of Object.keys(P.CASOS)) {
    const zs = [];
    for (let x = 0; x <= 10; x++) for (let y = 0; y <= 10; y++) { const e = P.escena({ caso, x, y, k: 0 }); if (e.factible) zs.push(e.z); }
    assert.equal(caso === 'gallinas' ? Math.min(...zs) : Math.max(...zs), A_MANO[caso].mejor, caso);
  }
});
test('un plan que no se puede dice qué falta', () => {
  const f = (caso, x, y) => P.escena({ caso, x, y, k: 0 });
  assert.equal(f('pan', 3, 7).falta, 'falta harina');          // 2·3 + 3·7 = 27 > 24
  assert.equal(f('pan', 9, 2).falta, 'no entran en el horno'); // 9 + 2 = 11 > 10
  assert.equal(f('chacra', 8, 1).falta, 'falta agua');         // 24 + 1 = 25 > 24
  assert.equal(f('gallinas', 1, 5).falta, 'falta energía');    // 3 + 5 = 8 < 10
  assert.equal(f('pan', 6, 4).factible, true);
  assert.equal(f('pan', 6, 4).esMejor, true);
  assert.equal(f('pan', 3, 7).esMejor, false);
});
test('la recta de nivel: un segmento en medio, un punto en la esquina, un lado en el empate y nada fuera', () => {
  const n = (caso, k) => P.escena({ caso, x: 0, y: 0, k }).datos.nivel.map(p => p.map(c => Math.round(c * 1e6) / 1e6)).sort((a, b) => a[0] - b[0]);
  assert.deepEqual(n('pan', 200), [[0, 4], [5, 0]]);            // 40x + 50y = 200
  assert.deepEqual(n('pan', 440), [[6, 4]]);
  assert.deepEqual(n('pan', 450), []);
  assert.deepEqual(n('gallinas', 160), [[2, 4]]);
  assert.deepEqual(n('gallinas', 150), []);
  assert.deepEqual(n('feria', 300), [[4, 6], [7, 3]]);
});
test('el plano avisa cuando llega al óptimo', () => {
  assert.equal(P.escena({ caso: 'chacra', x: 1, y: 1, k: 350 }).datos.llego, false);
  assert.equal(P.escena({ caso: 'chacra', x: 1, y: 1, k: 360 }).datos.llego, true);
});
// Auditoría del laboratorio (22 dic 2026): las restricciones van escritas junto a su borde, y x e y dicen qué cuentan.
test('cada restricción se escribe y se ubica en el punto medio de su lado de la región (a mano)', () => {
  const lim = caso => Object.fromEntries(P.escena({ caso, x: 0, y: 0, k: 0 }).datos.limites.map(l => [l.texto, l.en.join(',')]));
  // Panadería: el lado del horno va de (10; 0) a (6; 4), y el de la harina, de (6; 4) a (0; 8).
  assert.deepEqual(lim('pan'), { 'horno: x + y ≤ 10': '8,2', 'harina: 2x + 3y ≤ 24': '3,6' });
  // Carpintería: madera, de (7; 0) a (4; 6); horas, de (4; 6) a (0; 8).
  assert.deepEqual(lim('carpinteria'), { 'madera: 2x + y ≤ 14': '5.5,3', 'horas: x + 2y ≤ 16': '2,7' });
  // Chacra: parcelas, de (7; 3) a (2; 8); agua, de (8; 0) a (7; 3); semilla, de (0; 8) a (2; 8).
  assert.deepEqual(lim('chacra'), { 'parcelas: x + y ≤ 10': '4.5,5.5', 'agua: 3x + y ≤ 24': '7.5,1.5', 'semilla: y ≤ 8': '1,8' });
  // Gallinero: proteína, de (2; 4) a (10; 0); energía, de (2; 4) a (0; 10); los dos límites del almacén, en su esquina (10; 10).
  assert.deepEqual(lim('gallinas'), { 'proteína: x + 2y ≥ 10': '6,2', 'energía: 3x + y ≥ 10': '1,7', 'almacén: x ≤ 10, y ≤ 10': '10,10' });
  // Feria: lana, de (7; 3) a (4; 6); pedidos de chullos, de (7; 0) a (7; 3); de chalinas, de (0; 6) a (4; 6).
  assert.deepEqual(lim('feria'), { 'lana: x + y ≤ 10': '5.5,4.5', 'pedidos: x ≤ 7': '7,1.5', 'pedidos: y ≤ 6': '2,6' });
});
test('el rótulo de una restricción sale hacia el lado que no la cumple', () => {
  for (const caso of Object.keys(P.CASOS)) for (const l of P.escena({ caso, x: 0, y: 0, k: 0 }).datos.limites) {
    const fuera = [l.en[0] + l.fuera[0] * 0.5, l.en[1] + l.fuera[1] * 0.5];
    const rompe = P.CASOS[caso].limites.some(r => (r[2] === '<=' ? r[0] * fuera[0] + r[1] * fuera[1] > r[3] : r[0] * fuera[0] + r[1] * fuera[1] < r[3]));
    assert.ok(rompe, `${caso}: ${l.texto}`);
  }
});
test('el plan dice qué cuenta cada letra, en singular o plural', () => {
  assert.match(P.escena({ caso: 'pan', x: 3, y: 1, k: 0 }).datos.alt, /El plan 3 bandejas de pan francés y 1 bandeja de pan dulce deja S\/ 170\./);   // 120 + 50
  assert.match(P.escena({ caso: 'gallinas', x: 1, y: 5, k: 0 }).datos.alt, /El plan 1 saco de maíz y 5 sacos de soya no se puede: falta energía\./);       // 3 + 5 = 8 < 10
  assert.equal(P.escena({ caso: 'chacra', x: 2, y: 8, k: 0 }).datos.x.nombre, 'parcelas de papa');
});
