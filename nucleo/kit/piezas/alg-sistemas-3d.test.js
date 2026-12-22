// Pruebas de la pieza alg-sistemas-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula
// nucleo/sistemas3d.js, girar no cambia la figura, las franjas cubren el plano sin encimarse, el presupuesto se cumple
// y ningún color de objeto se confunde con uno de ecuación o de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./alg-sistemas-3d.js');
const S = require('../../sistemas3d.js');
const D = (caso, k) => S.escena({ caso, k }).datos;
const todos = fn => { for (const caso of S.CASOS) for (let k = 0; k <= S.K_MAX; k++) fn(D(caso, k), `${caso} ${k}`); };
const cuenta = (s, re) => (s.match(re) || []).length;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['alg-sistemas-3d'], P);
  assert.equal(typeof P.montar, 'function');
});
test('el respaldo es un SVG sano, con las tres ecuaciones escritas y cada material conocido', () => todos((d, n) => {
  const s = P.dibujar(d);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), n);
  assert.equal(s, P.dibujar(d));
  for (const p of d.planos) assert.ok(s.includes(`>${p.ec}</text>`), `${n}: falta ${p.ec}`);
  for (const o of d.objetos) assert.ok(/^ec[123]$/.test(o.mat) || P.OBJ[o.mat], `${n}: material ${o.mat}`);
}));
test('el respaldo marca lo común: punto, recta o nada', () => {
  assert.equal(cuenta(P.dibujar(D('cuarto', 0)), /<circle class="kit-comun"/g), 1);
  assert.equal(cuenta(P.dibujar(D('libro', 0)), /<line [^>]*class="kit-comun"/g), 1);
  assert.equal(cuenta(P.dibujar(D('carpa', 0)), /kit-comun/g), 0);
  assert.equal(cuenta(P.dibujar(D('carpa', 0)), /kit-par/g), 3);
  assert.equal(cuenta(P.dibujar(D('edificio', 0)), /kit-comun|kit-par/g), 0);
  assert.equal(cuenta(P.dibujar(D('panel', 0)), /class="kit-plano"/g), 12);
});
test('el alt dice las ecuaciones y qué comparten', () => {
  assert.match(P.alt(D('cuarto', 2)), /x \+ 2z = 8.*un punto: \(2; 2; 3\)/);
  assert.match(P.alt(D('carpa', 4)), /2z = 4\. Comparten una recta/);
  assert.match(P.alt(D('edificio', 0)), /ninguna solución/);
});
test('las franjas suman el área del polígono', () => {
  const area = Q => { let s = [0, 0, 0]; for (let i = 1; i < Q.length - 1; i++) { const a = Q[i].map((x, j) => x - Q[0][j]), b = Q[i + 1].map((x, j) => x - Q[0][j]); s = [s[0] + a[1] * b[2] - a[2] * b[1], s[1] + a[2] * b[0] - a[0] * b[2], s[2] + a[0] * b[1] - a[1] * b[0]]; } return Math.hypot(...s) / 2; };
  const Q = [[0, 0, 0], [4, 0, 0], [5, 2, 0], [1, 3, 0]], F = P.franjas(Q, 12);
  assert.equal(F.length, 12);
  assert.ok(Math.abs(F.reduce((s, x) => s + area(x), 0) - area(Q)) < 1e-9);
});
test('girar conserva las distancias y el presupuesto de mallas se cumple', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], dist = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) assert.ok(Math.abs(dist(P.girar(a, g, i), P.girar(b, g, i)) - dist(a, b)) < 1e-9);
  todos((d, n) => assert.ok(P.mallas(d) <= 60, `${n}: ${P.mallas(d)} mallas`));
});
test('los colores de los objetos no se confunden con los de las ecuaciones ni las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const dE = (p, q) => Math.hypot(...ok(p).map((x, i) => x - ok(q)[i]));
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) assert.ok(dE(c, cv) > 0.12, `${n} se parece a ${v}: ${dE(c, cv).toFixed(3)}`);
});
test('las ecuaciones no usan los colores de x, y, z ni un color fuera del sistema: la tercera va en tinta y rayada', () => {
  assert.deepEqual(P.EC, ['c-h', 'c-d', null]);
  todos((d, n) => {
    const s = P.dibujar(d);
    assert.doesNotMatch(s, /#1f64b8|#7fb4f5|var\(--c-[oif]\b/, `${n}: color de variable o azul fijo`);
    const entero = d.grupos.some(g => g.length === 1 && g[0] === 2);
    assert.equal(/class="kit-raya"/.test(s), entero, `${n}: rayas de la ecuación 3`);
  });
  // Un cuadrado de lado 3, con rayas cada 0,3: nueve rayas de largo 3, todas dentro del plano z = 1.
  const R = P.rayas([[0, 0, 1], [3, 0, 1], [3, 3, 1], [0, 3, 1]]);
  assert.equal(R.length, 9);
  for (const [a, b] of R) { assert.ok(Math.abs(Math.hypot(...a.map((x, i) => x - b[i])) - 3) < 1e-9); assert.equal(a[2], 1); assert.equal(b[2], 1); }
});
