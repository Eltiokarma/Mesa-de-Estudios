// Pruebas de la pieza ari-conteo-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula
// nucleo/conteo3d.js, girar no cambia la figura, la animación no rearma la escena y ningún objeto toma un color de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./ari-conteo-3d.js');
const C = require('../../conteo3d.js');
const cuenta = (s, x) => s.split(x).length - 1;

test('el respaldo es un SVG sano y puro, con un objeto por cada cosa que se cuenta y todos sus rótulos', () => {
  for (const caso of C.CASOS) for (const n of [3, 4, 5, 6]) for (const r of [1, 2, 3]) for (const t of [1, 1.5, 7]) {
    const d = C.escena({ caso, n, r, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${n} ${r} ${t}`);
    assert.equal(s, P.dibujar(d));
    if (caso === 'ropero') assert.equal(cuenta(s, 'kit-conjunto'), n * r * 2);
    else if (caso === 'candado') assert.equal(cuenta(s, 'kit-anillo'), r);
    else assert.equal(cuenta(s, 'kit-persona'), n);
    for (const x of d.rotulos) assert.ok(s.includes(`>${x.texto}<`), `${caso}: falta «${x.texto}»`);
  }
});

test('el alt dice los números del motor', () => {
  const a = (caso, t) => P.alt(C.escena({ caso, n: 5, r: 3, t }).datos);
  assert.match(a('ropero', 1), /30 atuendos/); assert.match(a('candado', 1), /125 claves.*1-1-1/); assert.match(a('cola', 1), /60 colas.*A-B-C/);
  assert.match(a('ronda', 3), /120 maneras.*24 rondas.*ronda 1, girada 2 asientos/); assert.match(a('equipo', 2), /60 órdenes.*10 equipos.*A, B y C/);
});

test('una cara k tiene k puntos distintos', () => {
  for (let k = 1; k <= 6; k++) assert.equal(new Set(P.puntos(k).map(String)).size, k);
});

test('girar solo cambia el punto de vista', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]], dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) { const q = pts.map(p => P.girar(p, g, i)); assert.ok(Math.abs(dist(q[0], q[1]) - dist(pts[0], pts[1])) < 1e-9 && Math.abs(dist(q[1], q[2]) - dist(pts[1], pts[2])) < 1e-9); }
});

test('mientras corre la lista la forma no cambia y el presupuesto de mallas se cumple', () => {
  for (const caso of C.CASOS) for (const n of [3, 6]) for (const r of [1, 3]) {
    const f0 = P.forma(C.escena({ caso, n, r, t: 1 }).datos);
    for (let t = 1; t <= 36; t += 0.37) { const d = C.escena({ caso, n, r, t }).datos; assert.equal(P.forma(d), f0); assert.ok(P.mallas(d) <= 60); }
  }
});

test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const todos = Object.entries(P.OBJ).concat(Object.entries(P.NOCHE), Object.entries(P.ROPA), Object.entries(P.PANTALON));
  for (const [n, c] of todos) for (const [v, cv] of Object.entries(P.VAR)) { const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); assert.ok(dE > 0.12, `${n} (${c}) se parece a ${v}: ${dE.toFixed(3)}`); }
});

test('los rótulos que se pisan se separan: sube el de atrás y los fijos no se mueven', () => {
  const caja = (x, y, z, fijo) => ({ x, y, z, w: 20, h: 20, fijo });
  assert.deepEqual(P.separar([caja(0, 100, 1), caja(50, 100, 2)]), [0, 0]);
  assert.deepEqual(P.separar([caja(0, 100, 2), caja(5, 95, 1)]), [25, 0]);           // el de atrás queda en y = 75
  assert.deepEqual(P.separar([caja(0, 100, 3), caja(0, 100, 2), caja(0, 100, 9, true)]), [40, 20, 0]);
});
