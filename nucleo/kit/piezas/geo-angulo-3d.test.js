// Pruebas de la pieza geo-angulo-3d: respaldo plano, rótulos que salen del motor, sombra coherente y presupuesto.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./geo-angulo-3d.js');
const M = require('../../angulos3d.js');
const TODOS = M.CASOS.flatMap(caso => [40, 65, 90, 115, 140].flatMap(a => [0, 30, 75].map(g => M.escena({ caso, a, g }))));

test('el respaldo es un SVG sano con el ángulo y su sombra rotulados', () => {
  for (const d of TODOS) {
    const s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${d.caso} ${d.a} ${d.g}`);
    for (const x of [d.real, d.sombra]) assert.ok(s.includes(`>${M.grados(x)}<`), `${d.caso}: ${x}`);
  }
  // Laptop de 45° girada 60°: la sombra mide 63,4° (tan = 2).
  assert.match(P.alt(M.escena({ caso: 'laptop', a: 45, g: 60 })), /45°.*60°.*≈ 63°/);
});
test('cada lado y su sombra: misma x y misma y, en la pared', () => {
  for (const d of TODOS) {
    const l = P.marcas(d).lados;
    for (let i = 0; i < l.length; i += 2) for (const p of ['de', 'a']) {
      assert.ok(Math.abs(l[i][p][0] - l[i + 1][p][0]) < 1e-9 && Math.abs(l[i][p][1] - l[i + 1][p][1]) < 1e-9);
      assert.ok(Math.abs(l[i + 1][p][2] - M.PARED) < 0.05);
    }
  }
});
test('nada atraviesa el piso ni la pared, ni se sale del marco', () => {
  for (const d of TODOS) { const L = P.LUGAR[d.caso]; for (const s of P.solidos(d)) { assert.ok(P.OBJ[s.mat], s.mat); for (const p of P.vertices(s).flat()) assert.ok(p[1] > -0.03 && p[1] < L.alto && p[2] > M.PARED && Math.abs(p[0]) <= L.x[1] + 0.05, `${d.caso} ${d.a} ${d.g} ${s.mat}: ${p}`); } }
});
test('presupuesto: menos de 60 mallas y de 20 000 triángulos', () => {
  for (const d of TODOS) {
    const ss = P.solidos(d), m = P.marcas(d), tri = ss.reduce((n, s) => n + P.triangulos(s).length / 3, 0);
    assert.ok(tri < 6000, `${tri}`);
    assert.ok(new Set(ss.map(s => s.mat)).size + m.lados.length + 4 * m.arcos.length + 6 < 60);
  }
});
test('separar deja los rótulos sin pisarse', () => {
  const cs = [{ x: 50, y: 50, w: 60, h: 20 }, { x: 60, y: 55, w: 60, h: 20 }, { x: 70, y: 59, w: 60, h: 20 }];
  const y = P.separar(cs, 300).map(c => c.y).sort((p, q) => p - q);
  assert.ok(y[1] - y[0] >= 20 && y[2] - y[1] >= 20);
});
test('la carga de la grúa cuelga: ni toca el piso ni la cabina, aunque el brazo baje', () => {
  // Brazo a 40° de la torre: la punta queda a 2,7 − 2,3 · cos 40° = 0,94 m; con el cable corto (0,94 − 0,76 = 0,18 m) la
  // carga (0,26 m de alto) tiene su base a 0,94 − 0,18 − 0,25 = 0,51 m del piso.
  for (const a of [40, 65, 90, 140]) for (const g of [0, 30, 75]) {
    const d = M.escena({ caso: 'grua', a, g }), ss = P.solidos(d), carga = ss.filter(s => s.mat === 'carga').pop(), cab = ss.find(s => s.mat === 'cabina');
    const ys = P.vertices(carga).flat().map(p => p[1]);
    assert.ok(Math.min(...ys) > 0.5 - 1e-9, `${a} ${g}: ${Math.min(...ys)}`);
    // lejos de la cabina: sus centros distan en horizontal más que la suma de sus medios anchos (0,18 + 0,23)
    assert.ok(Math.hypot(carga.c[0] - cab.c[0], carga.c[2] - cab.c[2]) > 0.6, `${a} ${g}`);
  }
});
