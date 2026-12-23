// Motor de la mesa 3D de congruencia (Mesa 8): valores calculados a mano, con la cuenta en el comentario.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./congruencia3d.js');
const cerca = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} no es ${b}`);
const GIROS = Array.from({ length: 12 }, (_, i) => 30 * i), VUELTAS = [0, 30, 60, 90, 120, 150, 180];
const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));

test('lados en cm', () => {
  assert.deepEqual(M.lados('37-53', 2), [6, 8, 10]);            // 3·2, 4·2, 5·2
  assert.deepEqual(M.lados('techo', 3), [9, 12, 15]);           // 3·3, 4·3, 5·3
  const m = M.lados('30-60', 5); cerca(m[1], 8.660254, 1e-5); assert.equal(m[2], 10);   // 5 × 1,7320508
  cerca(M.lados('45-45', 5)[2], 7.0710678, 1e-6);               // 5 × 1,41421356
});

test('solo la tela calla una medida: su borde largo (el índice 2)', () => {
  assert.deepEqual(M.callados('45-45'), [2]);
  for (const t of ['37-53', '30-60', 'techo']) assert.deepEqual(M.callados(t), [], t);
  assert.deepEqual(M.escena({ tipo: '45-45', k: 6 }).callados, [2]);
  assert.deepEqual(M.escena({ tipo: '30-60', k: 5 }).callados, []);
});

test('un triángulo de lados distintos no calza con ningún giro sin voltear; volteado, con uno solo', () => {
  for (const t of ['37-53', '30-60', 'techo']) {
    const van = []; for (const g of GIROS) for (const f of VUELTAS) if (M.calza(t, g, f)) van.push([g, f]);
    assert.deepEqual(van, [[0, 180]], t);
  }
});

test('el de catetos iguales calza también girando: un cuarto de vuelta horario (270°) lleva el ángulo recto a su sitio', () => {
  // Gemela: catetos hacia −x y +y. Con −90°, (−1, 0) pasa a (0, 1) y (0, 1) pasa a (1, 0): los catetos del hueco.
  const van = []; for (const f of VUELTAS) for (const g of GIROS) if (M.calza('45-45', g, f)) van.push([g, f]);
  assert.deepEqual(van, [[270, 0], [0, 180]]);
});

test('mover es rígido: los tres lados no cambian, y de canto la pieza se levanta lo que mide su cateto menor', () => {
  for (const t of Object.keys(M.TIPOS)) for (const g of GIROS) for (const f of VUELTAS) {
    const a = M.pieza(t, g, f), { m, M: May } = M.catetos(t), v = a.vertices;
    cerca(dist(v[0], v[1]), m, 1e-9); cerca(dist(v[0], v[2]), May, 1e-9); cerca(dist(v[1], v[2]), Math.hypot(m, May), 1e-9);
    if (!a.calza) assert.ok(Math.min(...v.map(p => p[2])) > M.T, `${t} ${g} ${f}: atraviesa las piezas vecinas`);
    if (f === 90) cerca(Math.max(...v.map(p => p[2])) - Math.min(...v.map(p => p[2])), m, 1e-9);
  }
});

test('el techo: caras vecinas que comparten la arista, con la misma apotema; planos con n = u × v', () => {
  const E = M.escena({ tipo: 'techo', k: 1, giro: 0, volteo: 0 }), en = (f, P) => P.map(p => M.aMundo(f, p));
  const g = en(E.marcos.gemela, E.gemela), h = en(E.marcos.hueco, E.hueco);
  cerca(dist(g[1], h[1]), 0); cerca(dist(g[2], h[2]), 0);       // la esquina y la punta son las mismas
  // Apotema 4 y medio borde 3: alto √(16 − 9) = √7 = 2,6457513; aquí la apotema se dibuja de 2,7.
  cerca(M.altoTecho(), 2.7 * 2.6457513 / 4, 1e-6);
  for (const t of Object.keys(M.TIPOS)) for (const f of Object.values(M.marcos(t))) {
    const { u, v, n } = f, x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    x.forEach((c, i) => cerca(c, n[i])); cerca(Math.hypot(...v), 1);
  }
});

test('la cuadrícula: el hueco de 6 cm por 8 cm tiene 6 líneas de un lado y 8 del otro', () => {
  assert.equal(M.cuadricula('37-53', 2).length, 14);
  const q = M.cuadricula('37-53', 2);
  cerca(q[3][1][1], 2.9 / 2);                                   // a 3 cm de 6, la hipotenusa va a media altura
});

test('sin giro ni volteo (casos guardados de antes) se dibuja igual', () => {
  const E = M.escena({ tipo: '30-60', k: 5 });
  assert.equal(E.giro, 0); assert.equal(E.volteo, 0); assert.equal(E.pieza.calza, false);
});
