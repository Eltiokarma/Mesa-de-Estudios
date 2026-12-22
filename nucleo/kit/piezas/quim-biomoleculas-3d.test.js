const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-biomoleculas-3d.js');
const B = require('../../biomoleculas3d.js');
const datos = v => Object.assign(B.escena(v).datos, { rotulos: { L: 'L = 1 nm', unidad: 'unidad', une: 'enlace' }, alt: 'Prueba' });
test('respaldo plano sano, con sus rótulos; la forma no cambia con el tiempo y el presupuesto se cumple', () => {
  for (const caso of B.CASOS) for (const n of [12, 20]) {
    const f = P.forma(datos({ caso, n, t: 0 }));
    for (const t of [0, 1.5, 6]) {
      const d = datos({ caso, n, t }), s = P.dibujar(d);
      assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${n} ${t}`);
      for (const r of Object.values(d.rotulos)) assert.ok(s.includes(r));
      assert.equal(P.forma(d), f);
      assert.ok(P.mallas(d) <= 60, `${caso}: ${P.mallas(d)} mallas`); assert.ok(P.triangulos(d) <= 20000, `${caso} ${n}: ${P.triangulos(d)}`);
    }
  }
});
test('girar conserva las distancias', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], D = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
  for (const [g, i] of [[35, 20], [-80, 60]]) assert.ok(Math.abs(D(P.girar(a, g, i), P.girar(b, g, i)) - D(a, b)) < 1e-9);
});
test('separar deja los rótulos sin pisarse', () => {
  const c = [{ x: 50, y: 50, w: 80, h: 20 }, { x: 60, y: 55, w: 80, h: 20 }, { x: 55, y: 60, w: 80, h: 20 }], y = P.separar(c);
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(Math.abs(y[i] - y[j]) >= 22);
});
