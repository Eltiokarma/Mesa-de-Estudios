// Pruebas de la pieza trig-pendiente-3d (docs/3d.md §2, regla 6): el respaldo y el alt muestran lo que calcula
// nucleo/recta3d.js, girar no cambia la figura, el tiempo no rearma la escena, el presupuesto se cumple, los rótulos no se
// pisan y ningún color de objeto se confunde con un color de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./trig-pendiente-3d.js');
const R = require('../../recta3d.js');

test('respaldo sano y puro, con sus rótulos, y presupuesto, en todos los casos', () => {
  for (const caso of R.CASOS) for (let dx = 0; dx <= 6; dx++) for (let dy = -4; dy <= 4; dy++) {
    const d = R.escena({ caso, dx, dy, t: 0.4 }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${dx} ${dy}`);
    assert.equal(s, P.dibujar(d));
    for (const r of d.rotulos) assert.ok(s.includes(r.texto), `${caso}: falta «${r.texto}»`);
    assert.ok(P.mallas(d) <= 58, `${caso} ${dx} ${dy}: ${P.mallas(d)} mallas`);
    assert.equal(P.forma(d), P.forma(R.escena({ caso, dx, dy, t: 0.9 }).datos));
  }
});
test('el alt dice los números', () => {
  assert.match(P.alt(R.escena({ caso: 'teleferico', dx: 4, dy: 2 }).datos), /avanza 400 m y sube 200 m; pendiente 0,5/);
  assert.match(P.alt(R.escena({ caso: 'tobogan', dx: 4, dy: -2 }).datos), /baja 2 m; pendiente −0,5/);
});
test('los rótulos separados no se pisan', () => {
  const cs = [{ x: 50, y: 50, w: 60, h: 20 }, { x: 60, y: 55, w: 60, h: 20 }, { x: 55, y: 60, w: 60, h: 20 }, { x: 250, y: 50, w: 60, h: 20 }], y = P.separar(cs);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(Math.abs(cs[i].x - cs[j].x) >= 60 || Math.abs(y[i] - y[j]) >= 20);
});
test('girar solo cambia el punto de vista: la figura (distancias entre puntos) se conserva', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[0, 0], [35, 20], [-80, 60], [170, -30]]) {
    const q = pts.map(p => P.girar(p, g, i));
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) assert.ok(Math.abs(dist(q[a], q[b]) - dist(pts[a], pts[b])) < 1e-9);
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
test('el aviso de la vista desde atrás es corto y no dice si la vertical tiene pendiente', () => {
  assert.ok(P.ATRAS.split(/\s+/).length <= 12, P.ATRAS);
  assert.match(P.ATRAS, /^Desde atrás, la recta se ve invertida; m no cambia\.$/);
});
