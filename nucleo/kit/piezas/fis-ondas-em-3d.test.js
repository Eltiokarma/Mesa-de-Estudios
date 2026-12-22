// Pruebas de la pieza fis-ondas-em-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula
// nucleo/ondasem3d.js, girar no cambia la figura, la animación no rearma la escena, el presupuesto de mallas y triángulos se
// cumple y ningún color de objeto se confunde con un color de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./fis-ondas-em-3d.js');
const O = require('../../ondasem3d.js');
const TS = Array.from({ length: 21 }, (_, k) => k * 0.05), ANGS = [0, 45, 90];
const cada = fn => { for (const caso of O.CASOS) for (const ang of ANGS) for (const t of TS) fn(O.escena({ caso, ang, t }).datos, caso, ang, t); };

test('el respaldo es un SVG sano y puro en todos los casos, con los tres nombres y la λ', () => {
  cada((d, caso, ang, t) => {
    const s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${ang} ${t}`);
    assert.equal(s, P.dibujar(d));
    for (const x of ['>E</text>', '>B</text>', '>c</text>', d.rotuloL]) assert.ok(s.includes(x), `${caso}: falta ${x}`);
  });
});

test('el alt dice los números del motor y si el dibujo está a escala', () => {
  const alt = caso => P.alt(O.escena({ caso, ang: 0, t: 0 }).datos);
  assert.match(alt('radio'), /f = 1,5 MHz.*λ = 200 m.*En 3 km caben 15 λ: dibujo sin escala/);
  assert.match(alt('horno'), /2,45 GHz.*12,2 cm.*dibujo a escala/);
  assert.match(alt('remoto'), /940 nm/); assert.match(alt('placa'), /0,02 nm/);
});

test('girar solo cambia el punto de vista: las distancias se conservan', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) {
    const q = pts.map(p => P.girar(p, g, i));
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) assert.ok(Math.abs(dist(q[a], q[b]) - dist(pts[a], pts[b])) < 1e-9);
  }
});

test('mientras corre t o se inclina E la forma no cambia, y el presupuesto se cumple', () => {
  cada((d, caso) => {
    assert.equal(P.forma(d), P.forma(O.escena({ caso, ang: 0, t: 0 }).datos));
    assert.ok(P.mallas(d) <= 60, `${caso}: ${P.mallas(d)} mallas`);
  });
  // Triángulos: caja 12, cilindro de 14 caras 56, esfera 24 × 12 = 528 (10 × 6 = 100 si son más de 20), cono 96; la onda, unos 3500.
  for (const caso of O.CASOS) {
    const ps = P.escenario({ caso }), petalos = ps.filter(p => p.mat === 'petalo').length;
    const tri = ps.reduce((s, p) => s + (p.f === 'caja' ? 12 : p.f === 'esf' ? (p.mat === 'petalo' && petalos > 20 ? 100 : 528) : p.f === 'cil' ? 56 : 96), 0) + 3500;
    assert.ok(tri <= 20000, `${caso}: ${tri} triángulos`);
  }
});

test('cada parte tiene un color que existe y los colores no se confunden con los de las variables', () => {
  for (const caso of O.CASOS) for (const p of P.escenario({ caso })) assert.ok(P.OBJ[p.mat], `${caso}: ${p.mat}`);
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
