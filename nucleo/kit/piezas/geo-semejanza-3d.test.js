// Pruebas de la pieza geo-semejanza-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula
// nucleo/semejanza3d.js, girar no cambia la figura, la animación no rearma la escena, el presupuesto se cumple y ningún
// color de objeto se confunde con un color de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./geo-semejanza-3d.js');
const S = require('../../semejanza3d.js');
const KS = [1, 1.5, 2, 2.5, 3], DS = [1, 1.6, 2];

test('el respaldo es un SVG sano y puro, con los dos triángulos y sus cuatro medidas', () => {
  for (const caso of S.CASOS) for (const k of KS) for (const d of DS) for (const t of [0, 0.5, 1]) {
    const x = S.escena({ caso, k, d, t }).datos, s = P.dibujar(x);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${k} ${d} ${t}`);
    assert.equal(s, P.dibujar(x));
    assert.equal(s.match(/kit-triangulo/g).length, 2);
    for (const r of Object.values(x.rotulos)) assert.ok(s.includes(`>${r}<`), `${caso}: falta «${r}»`);
    assert.equal((s.match(/kit-panel/g) || []).length, x.puestos);
  }
});

test('el alt dice los números', () => {
  assert.match(P.alt(S.escena({ caso: 'sombra', k: 2.5, d: 1.2 }).datos), /1,6 m.*1,2 m.*4 m.*3 m.*k = 2,5/);
  assert.match(P.alt(S.escena({ caso: 'camara', k: 2, d: 1 }).datos), /1,6 m a 2 m.*de cabeza de 0,8 m/);
});

test('girar conserva las distancias', () => {
  const p = [1, 2, 3], q = [-2, 0.5, 1], D = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) assert.ok(Math.abs(D(P.girar(p, g, i), P.girar(q, g, i)) - D(p, q)) < 1e-9);
});

test('mientras corre t la forma no cambia y el presupuesto de 60 mallas se cumple', () => {
  for (const caso of S.CASOS) for (const k of KS) for (const d of DS) {
    const f0 = P.forma(S.escena({ caso, k, d, t: 0 }).datos);
    for (const t of [0.2, 0.7, 1]) assert.equal(P.forma(S.escena({ caso, k, d, t }).datos), f0);
    const m = P.mallas(S.escena({ caso, k, d, t: 0 }).datos);
    assert.ok(m <= 60, `${caso} k=${k}: ${m} mallas`);
  }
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
