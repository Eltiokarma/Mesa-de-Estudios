// Pruebas de la pieza geo-puntosnotables-3d (docs/3d.md §2, regla 6): el respaldo y los rótulos dicen lo que calcula el
// motor, la animación no rearma la escena, girar conserva la figura y los rótulos terminan separados.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./geo-puntosnotables-3d.js');
const M = require('../../puntosnotables3d.js');
const todos = f => { for (const caso of M.CASOS) for (const forma of M.FORMAS) for (const [x, y] of [[4, 3], [0, 0], [6, 4.5], [12, 8], [6, -1.5]]) for (const t of [0, 0.4, 1]) f(M.escena({ caso, forma, x, y, t }).datos); };

test('el respaldo es un SVG sano y trae cada rótulo visible', () => todos(d => {
  const s = P.dibujar(d);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${d.caso} ${d.forma} ${d.P}`);
  for (const r of P.rotulos(d)) if (!r.oculta) assert.ok(s.includes(`>${r.texto}<`), r.texto);
}));
test('los rótulos y el alt dicen los números del motor', () => {
  const d = M.escena({ caso: 'antena', forma: 'recto', x: 0, y: 0, t: 1 }).datos;
  assert.deepEqual(P.rotulos(d).map(r => r.texto), ['A: 9 km', 'B: 0 km', 'C: 12 km']); assert.match(P.alt(d), /9 km de A, a 0 km de B y a 12 km de C/);
  assert.deepEqual(P.rotulos(M.escena({ caso: 'aspersor', forma: 'recto', x: 4, y: 3, t: 1 }).datos).slice(3).map(r => r.texto), ['3 m', '2,4 m', '4 m']);
});
test('mover P o el tiempo no cambia la forma ni la cantidad de rótulos', () => {
  for (const caso of M.CASOS) for (const forma of M.FORMAS) {
    const f = v => { const d = M.escena(Object.assign({ caso, forma }, v)).datos; return P.forma(d) + P.rotulos(d).length; };
    assert.equal(f({ x: 0, y: 0, t: 0 }), f({ x: 12, y: 8, t: 1 }));
  }
});
test('girar conserva las distancias', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], q = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]);
  for (const [g, i] of [[35, 20], [170, -30]]) assert.ok(Math.abs(q(P.girar(a, g, i), P.girar(b, g, i)) - q(a, b)) < 1e-9);
});
test('separar aparta los rótulos que se pisan y no los saca del cuadro', () => {
  const l = P.separar([0, 4, 6].map(y => ({ x: 50, y: 100 + y, w: 60, h: 20 })), 220);
  l.forEach((a, i) => { assert.ok(a.y >= 10 && a.y <= 210); l.forEach((b, j) => { if (i < j) assert.ok(Math.abs(a.y - b.y) > 20); }); });
});
test('las luces se recortan al redondel de la plaza', () => todos(d => {
  if (d.caso !== 'luces') return;
  for (const l of d.lineas) for (const p of P.recorte(d, l)) assert.ok(Math.hypot(p[0] - (Math.min(d.B[0], d.A[0]) + d.C[0]) / 2, p[1] - 3.6) < 11.5);
}));
test('ningún color de objeto se confunde con uno de variable', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) { const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); assert.ok(dE > 0.12, `${n} se parece a ${v}: ${dE.toFixed(3)}`); }
});
