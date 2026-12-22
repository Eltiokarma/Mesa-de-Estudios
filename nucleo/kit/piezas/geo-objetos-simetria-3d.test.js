// Pruebas de la pieza geo-objetos-simetria-3d (docs/3d.md §2, regla 6): el respaldo y el alt dicen lo que calcula
// nucleo/simetria3d.js, girar no cambia la figura, la animación no rearma la escena y se cumple el presupuesto.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./geo-objetos-simetria-3d.js');
const S = require('../../simetria3d.js');
const esc = (caso, mov, ang, t) => S.escena({ caso, mov, ang, t }).datos;

test('el respaldo es un SVG sano y puro en todos los casos', () => {
  for (const c of S.CASOS) for (const m of S.MOVS) for (const t of [0, 0.4, 1]) {
    const d = esc(c, m, 45, t), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${c} ${m} ${t}`);
    assert.equal(s, P.dibujar(d));
    assert.equal(/kit-plano/.test(s), m.startsWith('plano')); assert.equal(/kit-eje/.test(s), m.startsWith('eje')); assert.equal(/kit-centro/.test(s), m === 'centro');
  }
});
test('el alt dice si calza', () => {
  assert.match(P.alt(esc('silla', 'plano-v', 30, 1)), /La silla.*calza justo encima/);
  assert.match(P.alt(esc('silla', 'plano-v', 45, 1)), /sobresale/);
  assert.match(P.alt(esc('flor', 'eje-v', 60, 1)), /girada 60°.*calza/);
});
test('girar la vista conserva las distancias', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1]], D = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  for (const [g, i] of [[35, 20], [-80, 60]]) { const q = pts.map(p => P.girar(p, g, i)); assert.ok(Math.abs(D(...q) - D(...pts)) < 1e-9); }
});
test('mientras corre t la forma no cambia y las mallas no pasan de 60', () => {
  for (const c of S.CASOS) for (const m of S.MOVS) {
    const f0 = P.forma(esc(c, m, 45, 0));
    for (let t = 0; t <= 1; t += 0.05) assert.equal(P.forma(esc(c, m, 45, t)), f0);
    assert.ok(P.mallas(esc(c, m, 45, 0)) <= 60);
  }
});
test('los colores de los objetos no se confunden con los de las variables (OKLab > 0,12)', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.ok(dE > 0.12, `${n} (${c}) se parece a ${v}: ${dE.toFixed(3)}`);
  }
});
