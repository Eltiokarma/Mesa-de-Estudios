// Pruebas de la pieza trig-razones-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./trig-razones-3d.js');
const R = require('../../razones3d.js');
const todos = fn => { for (const caso of R.CASOS) for (const desde of ['abajo', 'arriba']) for (const g of [15, 30, 45, 65]) for (const k of [1, 1.5, 2]) fn({ caso, desde, g, k }); };

test('el respaldo es un SVG sano, con los tres lados y el ángulo rotulados, dentro del cuadro', () => todos(v => {
  const d = R.escena({ ...v, t: 0.6 }).datos, s = P.dibujar(d), id = JSON.stringify(v);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), id);
  assert.equal(s, P.dibujar(d));
  for (const l of d.lados) assert.ok(s.includes(l.rotulo), `${id}: falta ${l.rotulo}`);
  assert.ok(s.includes(d.angulo.rotulo), id);
  const pl = P.plano(d);
  for (const [x, y] of pl.triangulo) assert.ok(x > 5 && x < pl.W - 5 && y > 5 && y < pl.H - 5, `${id}: el triángulo se sale (${x}, ${y})`);
}));

test('el alt dice los nombres y las medidas del motor (a mano: 2,5 m a 30°)', () => {
  assert.match(P.alt(R.escena({ caso: 'escalera', desde: 'abajo', g: 30, k: 1, t: 1 }).datos), /θ = 30°, el opuesto es la pared \(1,25 m\), el adyacente es el piso hasta la pared \(2,17 m\) y la hipotenusa es la escalera \(2,5 m\)/);
  assert.match(P.alt(R.escena({ caso: 'escalera', desde: 'arriba', g: 30, k: 1, t: 1 }).datos), /α = 60°, el opuesto es el piso hasta la pared \(2,17 m\)/);
});

test('girar conserva las distancias', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) assert.ok(Math.abs(dist(P.girar(a, g, i), P.girar(b, g, i)) - dist(a, b)) < 1e-9);
});

test('el viajero no rearma la escena y el presupuesto de mallas se cumple', () => todos(v => {
  const f0 = P.forma(R.escena({ ...v, t: 0.2 }).datos);
  for (const t of [0.35, 0.6, 1]) assert.equal(P.forma(R.escena({ ...v, t }).datos), f0);
  assert.ok(P.mallas(R.escena({ ...v, t: 1 }).datos) <= 60, `${v.caso}: ${P.mallas(R.escena({ ...v, t: 1 }).datos)}`);
}));

test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.ok(dE > 0.12, `${n} (${c}) se parece a ${v}: ${dE.toFixed(3)}`);
  }
});

test('los rótulos separados no se pisan', () => {
  // Como en la caja mirando α en un celular: «H = 50 cm» y «α = 60°» casi en el mismo sitio, y CO junto a CA.
  const cs = [{ x: 160, y: 60, w: 84, h: 22 }, { x: 215, y: 64, w: 68, h: 22 }, { x: 130, y: 130, w: 96, h: 22 }, { x: 215, y: 134, w: 92, h: 22 }], y = P.separar(cs);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(Math.abs(cs[i].x - cs[j].x) >= (cs[i].w + cs[j].w) / 2 || Math.abs(y[i] - y[j]) >= 22, `${i} y ${j} se pisan`);
  // Lo que no se pisa no se mueve.
  assert.deepEqual(P.separar([{ x: 50, y: 50, w: 60, h: 20 }, { x: 250, y: 52, w: 60, h: 20 }]), [50, 52]);
});
