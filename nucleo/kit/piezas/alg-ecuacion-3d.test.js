// Pruebas de la pieza alg-ecuacion-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-ecuacion-3d.js');
const E = require('../../ecuacion3d.js');
const TODOS = E.CASOS.flatMap(caso => [1, 2, 3.5, 8].flatMap(x => [3, 9, 18].map(N => ({ caso, x, N }))));
const datos = (v, t) => E.escena(Object.assign({ t }, v)).datos;

test('el respaldo es un SVG sano y puro, con sus rótulos en el color de su variable', () => {
  for (const v of TODOS) for (const t of [0, 0.45, 1]) {
    const d = datos(v, t), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify(v));
    assert.equal(s, P.dibujar(d));
    assert.ok(s.includes('var(--c-f') && s.includes('var(--c-o'));
  }
});
test('el alt dice los números del motor', () => {
  assert.match(P.alt(datos({ caso: 'bandeja', x: 5, N: 9 }, 1)), /caben 9 litros.*Se cumple/);
  assert.match(P.alt(datos({ caso: 'chorro', x: 3, N: 12 }, 1)), /15 dm.*Todavía no/);
  assert.match(P.alt(datos({ caso: 'balanza', x: 5, N: 12 }, 1)), /5 kg.*12 kg.*Se cumple/);
  assert.match(P.alt(datos({ caso: 'patio', x: 3, N: 15 }, 1)), /15 m².*Se cumple/);
});
test('girar conserva las distancias', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) assert.ok(Math.abs(L(P.girar(a, g, i), P.girar(b, g, i)) - L(a, b)) < 1e-9);
});
test('mientras corre t no cambian los cuerpos y el presupuesto se cumple', () => {
  for (const v of TODOS) for (let t = 0; t <= 1; t += 0.05) {
    const d = datos(v, t); assert.equal(P.mallas(d), P.mallas(datos(v, 0))); assert.equal(P.forma(d), P.forma(datos(v, 0))); assert.ok(P.mallas(d) <= 60, `${v.caso}: ${P.mallas(d)}`);
  }
});
test('la barra de la balanza baja del lado que pesa más', () => {
  const barra = x => P.objetos(datos({ caso: 'balanza', x, N: 12 }, 0)).cuerpos.find(o => o.f === 'palo');
  const pesaIzq = barra(6), pesaDer = barra(4);     // a: extremo derecho; b: extremo izquierdo
  assert.ok(pesaIzq.b[1] < pesaIzq.a[1]); assert.ok(pesaDer.a[1] < pesaDer.b[1]);
});
