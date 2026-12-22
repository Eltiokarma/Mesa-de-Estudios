// Pruebas de la pieza rm-certeza-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./rm-certeza-3d.js');
const C = require('../../certezas3d.js');
const todos = f => { for (const caso of C.CASOS) for (const n of [3, 4, 5]) for (const suerte of ['peor', 'buena']) f(caso, n, suerte); };
const cuenta = (s, re) => (s.match(re) || []).length;

test('el respaldo es un SVG sano y puro, con un objeto y una marca por cada uno del motor', () => {
  todos((caso, n, suerte) => { for (const t of [0, 40, 100]) {
    const d = C.escena({ caso, n, suerte, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${n} ${t}`);
    assert.equal(s, P.dibujar(d));
    assert.equal(cuenta(s, /class="kit-objeto"/g), d.objetos.length);
    assert.equal(cuenta(s, /class="kit-marca"/g), d.discos.filter(x => !x.oculto).length);
    for (const r of d.rotulos) assert.equal(s.includes(`>${r.texto}<`), !r.oculto, `${caso} ${n} ${t} ${r.texto}`);
  } });
});

test('las marcas naranjas y turquesas cuentan el peor caso (a mano) y con suerte no hay naranja', () => {
  const marcas = (caso, n, suerte) => { const s = P.dibujar(C.escena({ caso, n, suerte, t: 100 }).datos); return ['peor', 'obliga', 'suerte'].map(p => cuenta(s, new RegExp(`data-papel="${p}"`, 'g'))); };
  assert.deepEqual(marcas('urna', 4, 'peor'), [6, 1, 0]); assert.deepEqual(marcas('urna', 4, 'buena'), [0, 0, 3]);
  assert.deepEqual(marcas('medias', 4, 'peor'), [5, 1, 0]); assert.deepEqual(marcas('guantes', 5, 'peor'), [5, 1, 0]);
  assert.deepEqual(marcas('domino', 5, 'peor'), [15, 1, 0]); assert.deepEqual(marcas('domino', 5, 'buena'), [0, 0, 1]);
  assert.deepEqual(marcas('llaves', 4, 'peor'), [6, 4, 0]); assert.deepEqual(marcas('llaves', 4, 'buena'), [0, 1, 3]);
});

test('el alt dice los números del motor', () => {
  assert.match(P.alt(C.escena({ caso: 'medias', n: 4, suerte: 'peor', t: 100 }).datos), /salen 5 medias.*con 6 es seguro/);
  assert.match(P.alt(C.escena({ caso: 'llaves', n: 5, suerte: 'peor', t: 100 }).datos), /fallan 10 pruebas/);
});

test('girar conserva las distancias: solo cambia el punto de vista', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (const [g, i] of [[0, 0], [35, 20], [-80, 60], [170, -30]]) assert.ok(Math.abs(dist(P.girar(a, g, i), P.girar(b, g, i)) - dist(a, b)) < 1e-9);
});

test('mientras avanza t la forma no cambia y hay 60 mallas o menos; las columnas de candados son las del motor', () => {
  todos((caso, n, suerte) => {
    const f0 = P.forma(C.escena({ caso, n, suerte, t: 0 }).datos);
    for (let t = 0; t <= 100; t += 5) { const d = C.escena({ caso, n, suerte, t }).datos; assert.equal(P.forma(d), f0); assert.ok(P.mallas(d) <= 60, `${caso} ${n}: ${P.mallas(d)}`); }
    for (let c = 0; c < n; c++) assert.equal(P.colX(n, c), C.colX(n, c));
  });
});

test('los colores de los objetos no se confunden con los de los papeles', () => {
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
