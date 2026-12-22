// Pruebas de la pieza geo-areas-3d: el respaldo y el alt muestran lo que calcula nucleo/areas3d.js, girar no cambia la
// figura, el corte no rearma la escena, se cumple el presupuesto y ningún objeto se confunde con una variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./geo-areas-3d.js');
const A = require('../../areas3d.js');
const cada = fn => { for (const caso of A.CASOS) for (const b of [3, 6]) for (const h of [3, 6]) for (const mira of ['lugar', 'frente']) fn({ caso, b, h, mira }); };

test('el respaldo es un SVG sano con cada medida rotulada', () => cada(v => {
  for (const corte of [0, 0.5, 1]) {
    const d = A.escena({ ...v, corte }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify(v));
    for (const m of d.medidas) assert.ok(s.includes(m.rotulo));
  }
}));
test('el alt dice los números del motor', () => {
  assert.match(P.alt(A.escena({ caso: 'carpa', b: 4, h: 5 }).datos), /base 4 m.*altura 5 m.*mide 4 m.*10 m²/);
  assert.match(P.alt(A.escena({ caso: 'techo', b: 4, h: 5 }).datos), /8 m y 4 m.*sube 3 m.*30 m²/);
});
test('el corte solo mueve, con la misma cuenta que el motor, y el presupuesto alcanza', () => cada(v => {
  const f = P.forma(A.escena({ ...v, corte: 0 }).datos);
  for (const corte of [0.4, 1]) {
    const d = A.escena({ ...v, corte }).datos; assert.equal(P.forma(d), f); assert.ok(P.mallas(d) <= 60, `${v.caso}: ${P.mallas(d)}`);
    for (const z of d.piezas) for (const p of z.puntos) assert.deepEqual(P.llevar(p, z.pose), A.llevar(p, z.pose));
  }
}));
test('girar conserva las distancias', () => {
  const D = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])), p = [1, 2, 3], q = [-2, 0.5, 1];
  for (const [g, i] of [[35, 20], [-80, 60]]) assert.ok(Math.abs(D(P.girar(p, g, i), P.girar(q, g, i)) - D(p, q)) < 1e-9);
});
test('separar deja los rótulos sin pisarse', () => {
  const cs = [{ x: 50, y: 50, w: 60, h: 20 }, { x: 60, y: 52, w: 60, h: 20 }, { x: 55, y: 45, w: 60, h: 20 }], y = P.separar(cs).sort((a, b) => a - b);
  assert.ok(y[1] - y[0] >= 20 && y[2] - y[1] >= 20);
});
test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = x => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(x.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const c of Object.values(P.OBJ).concat(...Object.values(P.TONOS))) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(...a.map((x, i) => x - b[i])); assert.ok(dE > 0.12, `${c} se parece a ${v}: ${dE.toFixed(3)}`);
  }
});
