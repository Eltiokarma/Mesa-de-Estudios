// Pruebas de la pieza trig-ondas-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula
// nucleo/ondas3d.js, girar no cambia la figura, la animación no rearma la escena, el presupuesto se cumple y ningún color de
// objeto se confunde con uno de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./trig-ondas-3d.js');
const O = require('../../ondas3d.js');
const XS = Array.from({ length: 25 }, (_, k) => 15 * k);

test('el respaldo es un SVG sano y puro, con A, B, C, D e y rotulados', () => {
  for (const caso of O.CASOS) for (const A of [0.5, 2]) for (const B of [1, 4]) for (const C of [0, 135]) for (const D of [2.5, 4]) for (const x of [0, 105, 360]) {
    const d = O.escena({ caso, A, B, C, D, x }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), caso);
    assert.equal(s, P.dibujar(d));
    for (const t of Object.values(d.textos)) assert.ok(s.includes(t), `${caso}: falta «${t}»`);
  }
});

test('el alt dice los números del motor', () => {
  assert.match(P.alt(O.escena({ caso: 'marea', A: 1.5, B: 2, C: 0, D: 3, x: 45 }).datos), /de 1,5 a 4,5 m.*cada 12 h.*4,5 m/);
  assert.match(P.alt(O.escena({ caso: 'cuerda', A: 1, B: 1, C: 0, D: 3, x: 0 }).datos), /de 2 a 4 mm.*110 veces por segundo/);
});

test('girar solo cambia el punto de vista', () => {
  const q = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[0, 0], [35, 20], [170, -30]]) {
    const r = q.map(p => P.girar(p, g, i));
    for (let a = 0; a < 3; a++) assert.ok(Math.abs(dist(r[a], r[(a + 1) % 3]) - dist(q[a], q[(a + 1) % 3])) < 1e-9);
  }
});

test('mientras corre x la forma no cambia y el presupuesto se cumple', () => {
  for (const caso of O.CASOS) {
    const v = { caso, A: 1, B: 2, C: 45, D: 3 }, f0 = P.forma(O.escena(v).datos);
    for (const x of XS) assert.equal(P.forma(O.escena(Object.assign({ x }, v)).datos), f0);
    assert.ok(P.mallas(O.escena(v).datos) <= 60, `${caso}: ${P.mallas(O.escena(v).datos)} mallas`);
  }
});

test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.ok(dE > 0.12, `${n} (${c}) se parece a ${v} (${cv}): ${dE.toFixed(3)}`);
  }
});
