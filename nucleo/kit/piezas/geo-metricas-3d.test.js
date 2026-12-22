// Pruebas de la pieza geo-metricas-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./geo-metricas-3d.js');
const M = require('../../metricas3d.js');
const TODOS = M.CASOS.flatMap(caso => [[1, 8], [3, 4], [8, 1], [8, 8]].map(([m, n]) => ({ caso, m, n })));

test('el respaldo es un SVG sano, con todos los rótulos del motor', () => {
  for (const v of TODOS) for (const t of [0, 0.5, 1]) {
    const d = M.escena({ ...v, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify(v));
    for (const r of d.rotulos) assert.ok(s.includes(r.texto), `${v.caso}: falta «${r.texto}»`);
    for (const q of ['cajas', 'cilindros', 'bolas', 'aros']) for (const c of d[q]) assert.ok(P.OBJ[c.mat], `${v.caso}: material ${c.mat}`);
  }
});
test('el alt dice los números del motor', () => {
  assert.match(P.alt(M.escena({ caso: 'pozas', m: 6, n: 8, t: 0 }).datos), /36 \+ 64 = 100.*b = 10 m/);
  assert.match(P.alt(M.escena({ caso: 'cuarto', m: 2, n: 6, t: 0 }).datos), /40 \+ 9 = 49.*d = 7 m/);
  assert.match(P.alt(M.escena({ caso: 'faro', m: 2, n: 6, t: 0 }).datos), /2 · 8 = 16.*PT = 4 m/);
});
test('el tiempo solo mueve: la forma y el número de cuerpos no cambian, y caben en 60 mallas', () => {
  for (const v of TODOS) {
    const a = M.escena({ ...v, t: 0 }).datos;
    for (const t of [0.1, 0.3, 0.6, 1]) { const b = M.escena({ ...v, t }).datos; assert.equal(P.forma(a), P.forma(b)); assert.equal(P.mallas(a), P.mallas(b)); }
    assert.ok(P.mallas(a) < 60, `${v.caso}: ${P.mallas(a)}`);
  }
});
test('girar conserva las distancias, y separar deja los rótulos sin pisarse', () => {
  const g = P.girar([1, 2, 3], 40, 25); assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(1, 2, 3)) < 1e-9);
  const c = [0, 1, 2].map(i => ({ x: 50 + i, y: 100, w: 60, h: 20 })), y = P.separar(c).sort((a, b) => a - b);
  assert.ok(y[1] - y[0] >= 20 && y[2] - y[1] >= 20);
});
test('los colores de los objetos no se confunden con los de las variables', () => {
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, w] of Object.entries(P.VAR)) { const a = ok(c), b = ok(w), e = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); assert.ok(e > 0.12, `${n} se parece a ${v}: ${e.toFixed(3)}`); }
});
