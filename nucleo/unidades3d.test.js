// Pruebas del motor unidades3d. Los valores esperados están contados a mano (la cuenta va en el comentario).
const test = require('node:test');
const assert = require('node:assert/strict');
const U = require('./unidades3d.js');
const e = (caso, a, u, dir) => U.escena({ caso, a, u, dir });

test('cubos contados a mano', () => {
  const casos = [
    ['cajon', 1, 'chica', 'fila', 10],      // 1 m = 10 dm
    ['cajon', 1, 'chica', 'capa', 100],     // 10 × 10
    ['cajon', 1, 'chica', 'todo', 1000],    // 10 × 10 × 10
    ['cajon', 3, 'chica', 'capa', 300],     // 30 × 10
    ['acuario', 4, 'grande', 'todo', 24],   // 4 × 2 × 3
    ['acuario', 4, 'chica', 'todo', 24000], // 40 × 20 × 30 = 800 × 30
    ['zanja', 3, 'grande', 'todo', 6],      // 3 × 1 × 2
    ['zanja', 3, 'chica', 'todo', 6000],    // 30 × 10 × 20
    ['adobe', 4, 'chica', 'todo', 8000],    // 40 × 20 × 10
    ['adobe', 4, 'grande', 'fila', 4],
    ['hielo', 2, 'chica', 'todo', 8000],    // 20 × 20 × 20
    ['hielo', 1, 'chica', 'capa', 200],     // 10 × 20
  ];
  for (const [c, a, u, d, n] of casos) assert.equal(e(c, a, u, d).total, n, `${c} ${a} ${u} ${d}`);
});
test('litros: 1 dm³ es 1 L', () => {
  assert.equal(e('acuario', 4, 'chica', 'todo').litros, 24);   // 40 cm × 20 cm × 30 cm = 24 000 cm³ = 24 L
  assert.equal(e('zanja', 4, 'chica', 'todo').litros, null);
});
test('regla 3: ningún caso va de m a cm ni cuenta 10 000 cubos', () => {
  for (const c of U.CASOS) {
    assert.notDeepEqual([U.DATOS[c].grande, U.DATOS[c].chica], ['m', 'cm']);
    for (const a of [1, 2, 3, 4]) for (const u of ['grande', 'chica']) for (const d of U.DIRS) assert.notEqual(e(c, a, u, d).total, 10000);
  }
});
test('el bloque dibujado tiene tantos cubos como dice la cuenta y no sale del cuerpo', () => {
  for (const c of U.CASOS) for (const a of [1, 2, 3, 4]) for (const u of ['grande', 'chica']) for (const d of U.DIRS) {
    const r = e(c, a, u, d), b = r.datos.bloque, t = b.de.map((x, i) => (b.a[i] - x) / b.lado);
    assert.ok(Math.abs(t[0] * t[1] * t[2] - r.total) < 1e-6, `${c} ${a} ${u} ${d}`);
    assert.ok(b.de.every((x, i) => x >= [0, r.datos.y0, 0][i] - 1e-9) && b.a[1] <= r.datos.y0 + r.grandes[2] + 1e-9);
    assert.equal(r.datos.cotas.length, U.DIRS.indexOf(d) + 1);
  }
});
test('números con el espacio de miles desde cinco cifras', () => {
  assert.equal(U.miles(4000), '4000'); assert.equal(U.miles(24000), '24\u00a0000');
});
