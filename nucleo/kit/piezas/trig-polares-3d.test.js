// Pruebas de la pieza trig-polares-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./trig-polares-3d.js');
const M = require('../../polares3d.js');
const casos = [];
for (const caso of M.CASOS) for (const th of [0, 60, 90, 225, 345]) for (const r of [1, 4]) for (const m of [0.9, 1.2]) for (const n of [1, 6]) casos.push({ caso, th, r, m, n });

test('el respaldo es un SVG sano, puro y con sus rótulos', () => {
  for (const c of casos) for (const t of [0, 0.5, 1]) {
    const d = M.escena({ ...c, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify(c)); assert.equal(s, P.dibujar(d));
    for (const [, texto] of P.rotulos(d)) assert.ok(s.includes(texto), texto);
  }
});
test('el alt dice los números del motor', () => {
  assert.match(P.alt(M.escena({ caso: 'radar', r: 4, th: 60, t: 0 }).datos), /4 km.*60°.*\(2; 3,46\)/);
  assert.match(P.alt(M.escena({ caso: 'grua', r: 3, th: 180, t: 0 }).datos), /180°.*30 m.*\(−30; 0\)/);
  assert.match(P.alt(M.escena({ caso: 'escalera', m: 1.2, th: 60, n: 2, t: 0 }).datos), /60°.*120°.*1,44/);
});
test('mientras corre el avance la forma no cambia', () => {
  for (const c of casos) { const f0 = P.forma(M.escena({ ...c, t: 0 }).datos); for (const t of [0.2, 0.5, 0.9, 1]) assert.equal(P.forma(M.escena({ ...c, t }).datos), f0); }
});
test('girar no cambia la figura y los rótulos separados no se pisan', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (const [g, i] of [[35, 20], [170, -30]]) assert.ok(Math.abs(D(P.girar(a, g, i), P.girar(b, g, i)) - D(a, b)) < 1e-9);
  const cs = [0, 3, 8].map(y => ({ x: 50, y: 100 + y, w: 60, h: 20 })), y = P.separar(cs).sort((p, q) => p - q);
  assert.ok(y[1] - y[0] >= 20 && y[2] - y[1] >= 20);
});
test('los colores de los objetos no se confunden con los de las variables', () => {
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) { const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); assert.ok(dE > 0.12, `${n} se parece a ${v}: ${dE.toFixed(3)}`); }
});
test('en la escalera el rótulo nombra la potencia: el primer escalón es z y el k-ésimo es zᵏ', () => {
  // z = 1,2 cis 60°: z¹ mide 1,2 y gira 60°; z⁴ mide 1,2⁴ = 2,0736 y gira 240°.
  const en = t => P.rotulos(M.escena({ caso: 'escalera', m: 1.2, th: 60, n: 5, t }).datos)[0][1];
  assert.equal(en(0), 'z¹ = z: 1,2 y 60°');
  assert.equal(en(0.7), 'z⁴: 2,07 y 240°');
  assert.equal(en(1), 'z⁵: 2,49 y 300°');
});
