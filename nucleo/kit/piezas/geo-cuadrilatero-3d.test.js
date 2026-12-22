// Pruebas de la pieza «geo-cuadrilatero-3d»: el respaldo plano y el alt dicen lo que calcula el motor; girar no cambia la
// figura; presupuesto de mallas y triángulos; colores; rótulos que no se pisan.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../../cuadrilateros3d.js');
const P = require('./geo-cuadrilatero-3d.js');
const CASOS = M.CASOS.flatMap(caso => [[0, 4], [20, 5], [45, 7]].map(([g, b]) => ({ caso, g, b })));

test('el respaldo plano y el alt muestran los ángulos del motor', () => {
  for (const v of CASOS) {
    const r = M.escena(v), svg = P.dibujar(r.datos);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
    for (const e of r.esquinas) { assert.ok(svg.includes(`${M.num(e.grados)}°</text>`), `${v.caso} ${e.id}`); assert.ok(P.alt(r.datos).includes(`${M.num(e.grados)}°`)); }
  }
});
test('girar la vista no cambia ningún rótulo', () => {
  const textos = s => [...s.matchAll(/>([^<>]+)<\/text>/g)].map(m => m[1]);
  for (const v of CASOS) { const d = M.escena(v).datos; assert.deepEqual(textos(P.dibujar(d)), textos(P.dibujar(Object.assign({}, d, { vista: { giro: 200, inclinacion: 50 } })))); }
});
test('el ángulo pintado queda en el plano de la esquina y mide lo que dice', () => {
  // De (1, 0, 0) a (0, 0, 1) con radio 2: el punto medio del borde es (√2, 0, √2).
  const b = P.borde({ en: [0, 0, 0], p: [1, 0, 0], q: [0, 0, 1], r: 2 }, 2);
  assert.ok(Math.abs(b[1][0] - Math.SQRT2) < 1e-9 && b[1][1] === 0 && Math.abs(b[1][2] - Math.SQRT2) < 1e-9);
});
test('presupuesto: 60 mallas y 20 000 triángulos como máximo; todo material existe', () => {
  for (const v of CASOS) {
    const c = M.escena(v).datos.cuerpos;
    assert.ok(c.length <= 60); assert.ok(c.reduce((s, x) => s + P.triangulos(x).length / 3, 0) <= 20000);
    for (const x of c) assert.ok(x.color ? P.VAR[x.color] : x.mat === 'tinta' || P.OBJ[x.mat], `${v.caso}: ${x.id} ${x.mat || x.color}`);
  }
});
test('ningún color de objeto se confunde con un color de variable', () => {
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  for (const [n, o] of Object.entries(P.OBJ)) for (const v of Object.values(P.VAR)) assert.ok(Math.hypot(...rgb(o).map((x, i) => x - rgb(v)[i])) > 60, n);
});
test('separar: los rótulos no se pisan ni salen del lienzo', () => {
  const cs = [0, 1, 2, 3, 4].map(i => ({ x: 50 + i, y: 100 + i, w: 40, h: 14 })), y = P.separar(cs, 120);
  for (let i = 0; i < 5; i++) { assert.ok(y[i] >= 7 && y[i] <= 113); for (let j = 0; j < i; j++) assert.ok(Math.abs(y[i] - y[j]) >= 14); }
});
