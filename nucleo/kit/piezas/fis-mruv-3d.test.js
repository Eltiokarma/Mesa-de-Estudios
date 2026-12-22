// Pruebas de la pieza fis-mruv-3d (docs/3d.md §2, regla 6): el respaldo y el alt muestran lo que calcula
// nucleo/mruv3d.js, girar no cambia la figura, la animación no rearma la escena y se cumple el presupuesto de mallas.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./fis-mruv-3d.js');
const D = require('../../mruv3d.js');
const cada = f => { for (const caso of D.CASOS) for (const op of ['a', 'b', 'c']) for (const dt of [0.2, 0.3, 0.4]) f(caso, op, dt); };

test('el respaldo es un SVG sano, con sus fotos y sus flechas, y la forma no cambia mientras corre t', () => {
  cada((caso, op, dt) => {
    const f0 = P.forma(D.escena({ caso, op, dt, t: 0 }).datos);
    for (const t of [0, 0.35, 0.8, 1.2, 2.5]) {
      const d = D.escena({ caso, op, dt, t }).datos, s = P.dibujar(d);
      assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${op} ${t}`);
      assert.equal((s.match(/kit-foto/g) || []).length, d.fotos.filter(x => x.vista).length);
      for (const f of d.flechas.filter(x => !x.oculta)) assert.ok(s.includes(f.rotulo));
      assert.equal(P.forma(d), f0);
      assert.ok(P.mallas(d) <= 60, `${caso} ${op} ${dt}: ${P.mallas(d)} mallas`);
    }
  });
});
test('el alt dice los números del motor', () => {
  assert.match(P.alt(D.escena({ caso: 'balcon', op: 'b', dt: 0.2, t: 0.6 }).datos), /0,6 s bajó 1,8 m y va a 6 m\/s/);
  assert.match(P.alt(D.escena({ caso: 'auto', op: 'b', dt: 0.2, t: 1 }).datos), /avanzó 7,5 m y va a 5 m\/s/);
});
test('girar conserva las distancias', () => {
  const a = [1, 2, 3], b = [-1, 0.5, 0], l = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
  assert.ok(Math.abs(l(P.girar(a, 40, 20), P.girar(b, 40, 20)) - l(a, b)) < 1e-9);
});

test('los colores de los objetos no se confunden con los de las variables', () => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  // Distancia en OKLab: por debajo de 0,12 dos colores se leen como el mismo.
  const ok = h => {
    const [r, g, b] = rgb(h).map(lin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.ok(dE > 0.12, `${n} (${c}) se parece a ${v} (${cv}): ${dE.toFixed(3)}`);
  }
});
