// Pruebas de la pieza alg-alcance-3d: respaldo plano sano, presupuesto, mover sin rearmar y rótulos separados.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-alcance-3d.js');
const A = require('../../alcance3d.js');
const esc = (caso, x, d, h) => A.escena({ caso, x, d, h }).datos;

test('el respaldo es un SVG sano, con sus rótulos, y cabe en 60 mallas', () => {
  for (const caso of A.NOMBRES) for (const x of [0, 4.5, 8, 16]) for (const d of [0, 4, 8]) for (const h of [1, 6, 9]) {
    const q = esc(caso, x, d, h), s = P.dibujar(q);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${x} ${d} ${h}`);
    for (const r of q.rotulos.filter(z => !z.oculto)) assert.ok(s.includes(`>${r.texto}<`), `${caso}: ${r.texto}`);
    for (const c of q.cuerpos) assert.ok(c.color ? P.VAR[c.color] : P.OBJ[c.mat], `${c.id} sin color`);
    assert.ok(q.cuerpos.length <= 60, `${caso}: ${q.cuerpos.length}`);
  }
});
test('al mover x no se rearma: misma forma y los mismos cuerpos en el mismo orden', () => {
  for (const caso of A.NOMBRES) for (const [d, h] of [[4, 4], [0, 9], [8, 1]]) {
    const q0 = esc(caso, 0, d, h), ids = z => z.cuerpos.map(c => c.id).join();
    for (const x of [0.7, 6, 7, 8, 9, 16]) { const q = esc(caso, x, d, h); assert.equal(P.forma(q), P.forma(q0)); assert.equal(ids(q), ids(q0)); }
  }
});
test('el alt dice el resultado del motor', () => {
  assert.match(P.alt(esc('antena', 12, 4, 7)), /distancia es 9 m: justo llega/);       // 16 + 16 + 49 = 81
  assert.match(P.alt(esc('sismo', 9, 6, 8)), /un solo punto a 10 km/);                 // 36 + 64 = 100
});
test('separar deja los rótulos sin pisarse y dentro del lienzo', () => {
  const cs = [0, 1, 2, 3, 4].map(i => ({ x: 100 + i * 5, y: 190 + i, w: 40, h: 16 })), ps = P.separar(cs, 300, 200, [{ x: 110, y: 170, w: 30, h: 20 }]);
  for (let a = 0; a < 5; a++) {
    assert.ok(ps[a][1] <= 192);
    assert.ok(Math.abs(ps[a][0] - 110) >= 35 || Math.abs(ps[a][1] - 170) >= 18, 'no tapa la caja fija');
    for (let b = a + 1; b < 5; b++) assert.ok(Math.abs(ps[a][1] - ps[b][1]) >= 16 || Math.abs(ps[a][0] - ps[b][0]) >= 40);
  }
});
test('girar no cambia las medidas', () => {
  const p = [3, 4, 12], g = P.girar(p, 37, 21);
  assert.ok(Math.abs(Math.hypot(...g) - 13) < 1e-9);   // 9 + 16 + 144 = 169 = 13²
});
