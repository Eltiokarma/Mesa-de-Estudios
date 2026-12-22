// Pruebas de la pieza quim-ambiente-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-ambiente-3d.js');
const C = require('../../cielo3d.js');
const cada = fn => { for (const caso of C.CASOS) for (const n of [0, 3, 8]) for (const t of [0, 1.5, 3.5, 6]) fn(C.escena({ caso, n, t }).datos, `${caso} ${n} ${t}`); };
const cuenta = (s, c) => s.split(`class="kit-${c}"`).length - 1;

test('el respaldo es un SVG sano y puro, con sus rótulos', () => cada((d, q) => {
  const s = P.dibujar(d);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), q); assert.equal(s, P.dibujar(d));
  for (const r of d.rotulos.filter(x => !x.oculto)) assert.ok(s.includes(r.texto), `${q}: ${r.texto}`);
}));
test('el respaldo y el alt muestran las cuentas del motor', () => {
  const o = C.escena({ caso: 'ozono', n: 3, t: 4 }).datos;
  assert.equal(cuenta(P.dibujar(o), 'o3'), 24); assert.equal(cuenta(P.dibujar(o), 'cl'), 3); assert.match(P.alt(o), /3 átomos de cloro ya rompieron 12 de 36/);
  assert.equal(cuenta(P.dibujar(C.escena({ caso: 'lluvia', n: 4, t: 6 }).datos), 'acidas'), 12);
  assert.match(P.alt(C.escena({ caso: 'agua', n: 4, t: 6 }).datos), /16 granos.*12 se asentaron y 4 quedaron/);
});
test('girar no cambia la figura', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) { const q = pts.map(p => P.girar(p, g, i)); for (let a = 0; a < 3; a++) assert.ok(Math.abs(dist(q[a], q[(a + 1) % 3]) - dist(pts[a], pts[(a + 1) % 3])) < 1e-9); }
});
test('mientras corre t la forma no cambia, y el presupuesto se cumple', () => cada((d, q) => {
  assert.equal(P.forma(d), P.forma(C.escena({ caso: d.caso, n: d.n, t: 0 }).datos));
  assert.ok(P.mallas(d) <= 60 && P.triangulos(d) <= 20000, `${q}: ${P.mallas(d)} mallas, ${P.triangulos(d)} triángulos`);
}));
test('los rótulos que se pisarían se separan', () => {
  const c = [{ x: 50, y: 60, w: 40, h: 20 }, { x: 60, y: 55, w: 40, h: 20 }, { x: 200, y: 55, w: 40, h: 20 }];
  assert.deepEqual(P.separar(c), [60, 38, 55]);
});
