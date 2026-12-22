// Pruebas de la pieza geo-redondos-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./geo-redondos-3d.js');
const D = require('../../redondos3d.js');

test('el respaldo es un SVG sano y puro, con sus rótulos; la forma no cambia con t y el presupuesto se cumple', () => {
  for (const caso of D.CASOS) for (const [r, R] of [[2, 8], [4, 9], [6, 10]]) {
    const f0 = P.forma(D.escena({ caso, r, R, t: 0 }).datos);
    for (const t of [0, 0.02, 0.3, 0.5, 0.77, 1]) {
      const d = D.escena({ caso, r, R, t }).datos, s = P.dibujar(d);
      assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${r} ${t}`);
      assert.equal(s, P.dibujar(d)); assert.equal(P.forma(d), f0, `${caso} ${r} ${t}`);
      assert.ok(P.mallas(d) <= 60, `${caso}: ${P.mallas(d)} mallas`);
      for (const l of d.lineas.filter(x => !x.oculta && x.rotulo)) assert.ok(s.includes(`>${l.rotulo}</text>`), `${caso}: ${l.rotulo}`);
    }
  }
});
test('el alt dice los números del motor', () => {
  const a = (caso, r, R) => P.alt(D.escena({ caso, r, R, t: 1 }).datos);
  assert.match(a('rueda', 3, 8), /6π cm, unos 18,8 cm/);
  assert.match(a('pizza', 4, 8), /16π dm²/);
  assert.match(a('colchoneta', 2, 8), /60π cm².*94 cm/);
  assert.match(a('cabra', 6, 8), /dobla.*29π m²/);
  assert.match(a('pista', 5, 8), /6π m más larga.*18,8 m/);
});
test('girar conserva las distancias', () => {
  const p = [1, 2, 3], q = [-2, 0.5, 1], L = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[35, 20], [-80, 60]]) assert.ok(Math.abs(L(P.girar(p, g, i), P.girar(q, g, i)) - L(p, q)) < 1e-9);
});
test('los rótulos que se pisan se separan', () => {
  const y = P.separar([{ x: 50, y: 50, w: 30, h: 20 }, { x: 55, y: 52, w: 30, h: 20 }]);
  assert.ok(Math.abs(y[0] - y[1]) >= 20);
});
test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, w] of Object.entries(P.VAR)) { const a = ok(c), b = ok(w); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.12, `${n} se parece a ${v}`); }
});
