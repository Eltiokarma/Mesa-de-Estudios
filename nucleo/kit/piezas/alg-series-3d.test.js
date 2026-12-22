// Pruebas de la pieza alg-series-3d: respaldo plano sano, presupuesto, animación sin rearmar y rótulos separados.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-series-3d.js');
const S = require('../../series3d.js');
const cada = f => { for (const caso of S.CASOS) for (const n of [1, 2, 3, 4, 5]) for (const s of [0, 0.5, 1]) f(S.escena({ caso, n, s }).datos, `${caso} ${n} ${s}`); };

test('el respaldo es un SVG sano, con sus rótulos visibles', () => cada((d, q) => {
  const s = P.dibujar(d);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), q);
  for (const r of d.rotulos.filter(x => !x.oculto)) assert.ok(s.includes(`>${r.texto}<`), `${q}: ${r.texto}`);
  for (const c of d.cuerpos) assert.ok(c.color ? P.VAR[c.color] : P.OBJ[c.mat], `${q}: cuerpo sin color`);
}));
test('cabe en 20 000 triángulos y 60 mallas', () => cada((d, q) => {
  const tri = d.cubos.length * 12 + d.cuerpos.reduce((a, c) => a + (c.tipo === 'cil' ? 160 : 12), 0) + d.marcos.length * 12 * 32;
  assert.ok(tri <= 20000, `${q}: ${tri}`);
  assert.ok(4 + d.cuerpos.length + d.marcos.length * 12 <= 60, q);
}));
test('mientras se desarma, la escena no se rearma y cada tono conserva sus piezas', () => {
  for (const caso of S.CASOS) for (const n of [1, 3, 5]) {
    const a = S.escena({ caso, n, s: 0 }).datos, b = S.escena({ caso, n, s: 0.7 }).datos;
    assert.equal(P.forma(a), P.forma(b));
    assert.deepEqual(a.cubos.map(c => c.tono), b.cubos.map(c => c.tono));
    assert.equal(a.rotulos.length, b.rotulos.length);
    assert.equal(a.cuerpos.length, b.cuerpos.length);
  }
});
test('separar deja los rótulos sin pisarse y dentro del lienzo', () => {
  const cs = [0, 1, 2, 3, 4].map(i => ({ x: 100 + i * 5, y: 280 + i, w: 40, h: 16 })), y = P.separar(cs, 300);
  for (let a = 0; a < 5; a++) { assert.ok(y[a] >= 8 && y[a] <= 292); for (let b = a + 1; b < 5; b++) assert.ok(Math.abs(y[a] - y[b]) >= 16); }
});
