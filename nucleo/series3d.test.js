// Pruebas de nucleo/series3d.js. Los valores esperados están calculados a mano (la cuenta va en el comentario).
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./series3d.js');
const E = (caso, n, s = 0) => S.escena({ caso, n, s });
const ter = (caso, n) => E(caso, n).terminos.map(S.fr);

test('cubos: 1, 8, 27, 64, 125; juntos 1, 9, 36, 100, 225 = 1², 3², 6², 10², 15²', () => {
  assert.deepEqual(ter('cubos', 5), ['1', '8', '27', '64', '125']);
  assert.deepEqual([1, 2, 3, 4, 5].map(n => E('cubos', n).suma[0]), [1, 9, 36, 100, 225]);   // 1+8, +27, +64, +125
  assert.deepEqual([1, 2, 3, 4, 5].map(n => E('cubos', n).lado), [1, 3, 6, 10, 15]);         // 1, 1+2, +3, +4, +5
});
test('cubos: desarmados llenan el cuadrado, una casilla cada cubito, sin huecos ni repetidos', () => {
  for (const n of [1, 2, 3, 4, 5]) {
    const e = E('cubos', n, 1), L = e.lado, casillas = new Set(e.datos.cubos.map(c => {
      assert.ok(Math.abs(c.p[1] - 0.5) < 1e-9, 'todos en el piso');
      const x = c.p[0] + L / 2 - 0.5, z = c.p[2] + L / 2 - 0.5;
      assert.ok(Math.abs(x - Math.round(x)) < 1e-6 && Math.abs(z - Math.round(z)) < 1e-6 && x > -0.1 && x < L - 0.9 && z > -0.1 && z < L - 0.9, `${n}: ${x}, ${z}`);
      return `${Math.round(x)},${Math.round(z)}`;
    }));
    assert.equal(casillas.size, L * L);
  }
});
test('cubos: armados no hay dos cubitos en el mismo lugar', () => {
  for (const n of [2, 3, 4, 5]) { const e = E('cubos', n, 0); assert.equal(new Set(e.datos.cubos.map(c => c.p.map(x => x.toFixed(2)).join())).size, e.suma[0]); }
});
test('capas: 1, 8 − 1 = 7, 27 − 8 = 19, 64 − 27 = 37, 125 − 64 = 61', () => {
  assert.deepEqual(ter('capas', 5), ['1', '7', '19', '37', '61']);
  assert.deepEqual([1, 2, 3, 4, 5].map(n => E('capas', n).suma[0]), [1, 8, 27, 64, 125]);
});
test('capas: la capa n rodea a las anteriores sin tocarlas mientras se abre', () => {
  for (const s of [0, 0.3, 1]) { const c = E('capas', 4, s).datos.cubos; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) assert.ok(c[i].p.some((x, k) => Math.abs(x - c[j].p[k]) > 0.95), `se pisan en s = ${s}`); }
});
test('mitades: de 32 cubitos, 16, 8, 4, 2 y 1; lo que falta es igual al último trozo', () => {
  assert.deepEqual(ter('mitades', 5), ['1/2', '1/4', '1/8', '1/16', '1/32']);
  assert.deepEqual([1, 2, 3, 4, 5].map(n => E('mitades', n).datos.cubos.length), [16, 24, 28, 30, 31]);
  assert.deepEqual([1, 2, 3, 4, 5].map(n => S.fr(E('mitades', n).suma)), ['1/2', '3/4', '7/8', '15/16', '31/32']);
  assert.equal(S.fr(E('mitades', 4).resto), '1/16');
});
test('reparto: siete platos iguales; 7 · 585 + 1 = 4096 y 7 · 4681 + 1 = 32 768', () => {
  assert.deepEqual(ter('reparto', 4), ['1/8', '1/64', '1/512', '1/4096']);
  assert.equal(S.fr(E('reparto', 3).suma), '73/512');        // 64 + 8 + 1 = 73
  assert.equal(S.fr(E('reparto', 4).suma), '585/4096');      // 73 · 8 + 1
  assert.equal(S.fr(E('reparto', 5).suma), '4681/32 768');   // 585 · 8 + 1
  const c = E('reparto', 3).datos.cubos, vol = f => c.filter(f).reduce((v, x) => v + (x.l[0] / 0.985) ** 3, 0);
  assert.ok(Math.abs(vol(() => true) - 8) < 1e-9);           // un queso de lado 2: 8
  for (let i = 0; i < 7; i++) assert.ok(Math.abs(vol(x => x.plato === i) - 8 * 73 / 512) < 1e-9);
});
test('adorno: 1, 6 caras, 6 · 5 = 30, 30 · 5 = 150, 150 · 5 = 750; ningún cubo entra en otro', () => {
  assert.deepEqual(ter('adorno', 5), ['1', '6', '30', '150', '750']);
  assert.deepEqual([1, 2, 3, 4, 5].map(n => E('adorno', n).suma[0]), [1, 7, 37, 187, 937]);
  for (const s of [0, 1]) { const c = E('adorno', 4, s).datos.cubos; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) assert.ok(c[i].p.some((x, k) => Math.abs(x - c[j].p[k]) > (c[i].l[k] + c[j].l[k]) / 2 - 1e-6), `${i} y ${j}`); }
});
test('desarmar no cambia ni los términos ni la suma, y el alt dice la suma', () => {
  for (const caso of S.CASOS) for (const n of [1, 2, 3, 4, 5]) for (const s of [0, 0.4, 1]) {
    const a = E(caso, n, 0), b = E(caso, n, s);
    assert.deepEqual([a.terminos, a.suma], [b.terminos, b.suma]);
    assert.ok(b.datos.alt.endsWith(`La suma es ${S.fr(b.suma)}.`));
  }
  assert.equal(S.sumandos(E('capas', 3)), '1 + 7 + 19');
  assert.equal(S.sumandos(E('reparto', 4)), '1/8 + … + 1/4096');
});
