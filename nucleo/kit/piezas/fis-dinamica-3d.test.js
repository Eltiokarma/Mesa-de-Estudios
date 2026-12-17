// Pruebas de la pieza fis-dinamica-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula el
// motor (nucleo/dinamica3d.js), girar no cambia la figura, la animación no rearma la escena, el presupuesto de mallas
// se cumple y ningún color de objeto se confunde con un color de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./fis-dinamica-3d.js');
const D = require('../../dinamica3d.js');
const TS = Array.from({ length: 21 }, (_, k) => k * 0.05);

test('el respaldo es un SVG sano y puro en todos los casos, con cada flecha visible en su color', () => {
  for (const caso of D.CASOS) for (const m of [2, 5, 8]) for (const mu of [0, 0.4, 0.8]) for (const t of [0, 0.5, 1]) {
    const d = D.escena({ caso, m, mu, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${m} ${mu} ${t}`);
    assert.equal(s, P.dibujar(d));
    for (const f of d.flechas.filter(x => !x.oculta && x.rotulo)) assert.ok(s.includes(f.rotulo.replace(/&/g, '&amp;')), `${caso}: falta «${f.rotulo}»`);
  }
});

test('el alt dice los números del motor', () => {
  assert.match(P.alt(D.escena({ caso: 'jalado', m: 4, mu: 0.2, t: 0 }).datos), /8 N.*4 N.*1 m\/s²/);
  assert.match(P.alt(D.escena({ caso: 'rampa', m: 4, mu: 0.8, t: 0 }).datos), /quieta.*24 N/);
  assert.match(P.alt(D.escena({ caso: 'ascensor', m: 4, mu: 0, t: 0.8 }).datos), /marca 20 N.*40 N/);
  assert.match(P.alt(D.escena({ caso: 'polea', m: 4, mu: 0, t: 0 }).datos), /2 m\/s².*8 N/);
  assert.match(P.alt(D.escena({ caso: 'frena', m: 4, mu: 0.3, t: 0 }).datos), /1,5 m\./);
});

test('girar solo cambia el punto de vista: la figura (distancias entre puntos) se conserva', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[0, 0], [35, 20], [-80, 60], [170, -30]]) {
    const q = pts.map(p => P.girar(p, g, i));
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) assert.ok(Math.abs(dist(q[a], q[b]) - dist(pts[a], pts[b])) < 1e-9);
  }
});

test('mientras corre t la forma no cambia (solo se mueve) y el presupuesto se cumple', () => {
  for (const caso of D.CASOS) for (const m of [2, 8]) for (const mu of [0, 0.3, 0.8]) {
    const f0 = P.forma(D.escena({ caso, m, mu, t: 0 }).datos);
    for (const t of TS) {
      const d = D.escena({ caso, m, mu, t }).datos;
      assert.equal(P.forma(d), f0, `${caso} ${m} ${mu} ${t}`);
      assert.ok(P.mallas(d) <= 60, `${caso}: ${P.mallas(d)} mallas`);
    }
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
