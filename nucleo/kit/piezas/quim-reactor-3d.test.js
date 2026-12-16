// Pruebas de la pieza «quim-reactor-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/quimica3d.js (un
// círculo por átomo de cada molécula a la vista, el halo de lo que sobra y los rótulos); los átomos van con la paleta de
// elementos y nunca con un color de variable; girar no cambia la figura; la forma no cambia mientras corre un paquete.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-reactor-3d.js');
const Q = require('../../quimica3d.js');

const caso = (v, t) => Q.reactor(Object.assign({ t }, v)).datos;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['quim-reactor-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el respaldo dibuja un círculo por átomo: los de las moléculas que da el motor', () => {
  for (const [v, t] of [[{ r: 'h2o', h: 6, x: 2 }, 0], [{ r: 'h2o', h: 6, x: 2 }, Q.DURACION], [{ r: 'nh3', h: 9, x: 3 }, Q.DURACION], [{ r: 'nh3', h: 5, x: 2 }, 2]]) {
    const R = Q.reactor(Object.assign({ t }, v)), s = P.dibujar(R.datos);
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|null/);
    const atomos = R.datos.moleculas.filter(m => m.escala > 0.005).reduce((n, m) => n + Q.FORMAS[m.f].length, 0);
    assert.equal((s.match(/class="kit-atomo /g) || []).length, atomos, JSON.stringify(v));
    assert.equal((s.match(/class="kit-halo"/g) || []).length, R.fin ? R.sobraH + R.sobraX : 0);
    assert.equal((s.match(/<line /g) || []).length, 12, 'las 12 aristas de la caja');
  }
  // Al empezar, 6 H₂ y 2 O₂: 16 átomos (12 H y 4 O). Al terminar, 4 H₂O y 2 H₂ con halo: 12 H y 4 O.
  const a = P.dibujar(caso({ r: 'h2o', h: 6, x: 2 }, 0)), b = P.dibujar(caso({ r: 'h2o', h: 6, x: 2 }, Q.DURACION));
  for (const s of [a, b]) { assert.equal((s.match(/kit-el-H"/g) || []).length, 12); assert.equal((s.match(/kit-el-O"/g) || []).length, 4); }
  assert.equal((b.match(/class="kit-halo"/g) || []).length, 2);
  assert.match(b, />H₂ sobra</); assert.match(b, />H₂O</); assert.doesNotMatch(b, />O₂</);
});

test('los átomos van con la paleta de elementos, nunca con un color de variable', () => {
  const s = P.dibujar(caso({ r: 'nh3', h: 9, x: 2 }, Q.DURACION));
  assert.doesNotMatch(s, /--c-[a-z]/);
  assert.match(s, /var\(--el-N, /); assert.match(s, /var\(--el-H, /);
});

test('el alt dice la ecuación, lo que hay en el instante y lo que queda al final', () => {
  assert.match(P.alt(caso({ r: 'h2o', h: 6, x: 2 }, 0)), /6 moléculas de H₂ y 2 moléculas de O₂.*2 H₂ \+ O₂ → 2 H₂O.*6 H₂, 2 O₂ y 0 H₂O.*se forman 4 H₂O, limita el O₂ y sobran 2 H₂/);
  assert.match(P.alt(caso({ r: 'nh3', h: 9, x: 3 }, Q.DURACION)), /0 H₂, 0 N₂ y 6 NH₃.*se acaban los dos a la vez/);
  assert.match(P.alt(caso({ r: 'h2o', h: 1, x: 3 }, Q.DURACION)), /no se forma H₂O/);
  assert.match(P.alt(caso({ r: 'h2o', h: 4, x: 2 }, 0)), /modelo/);
});

test('tocar una molécula dice qué es y en qué está', () => {
  const d = caso({ r: 'h2o', h: 6, x: 2 }, Q.DURACION);
  assert.equal(P.nota(d, d.moleculas.find(m => m.estado === 'sobra')), 'H₂: hidrógeno. Sobra: ya no tiene con qué reaccionar.');
  assert.equal(P.nota(d, d.moleculas.find(m => m.f === 'H2O')), 'H₂O: agua. Producto de la reacción.');
  assert.match(P.nota(caso({ r: 'nh3', h: 5, x: 2 }, 0), { f: 'N2', estado: 'reactivo' }), /^N₂: nitrógeno\. Reactivo/);
});

test('girar conserva el largo (la vista no cambia la figura)', () => {
  const v = [0.7, -0.2, 1.1];
  assert.ok(Math.abs(Math.hypot(...P.girar(v, 40, -25)) - Math.hypot(...v)) < 1e-12);
  assert.ok(Math.abs(Math.hypot(...P.euler(v, 1, 2, 3)) - Math.hypot(...v)) < 1e-12);
  // Cada átomo de una molécula queda a la misma distancia del centro, gire como gire.
  const d = caso({ r: 'nh3', h: 3, x: 1 }, 0), m = d.moleculas.find(x => x.f === 'N2');
  for (const g of [[0, 0, 0], [1, 2, 3]]) {
    const ps = Q.FORMAS.N2.map(([, q]) => P.euler(q, ...g));
    assert.ok(Math.abs(Math.hypot(...ps[0].map((z, i) => z - ps[1][i])) - Math.hypot(...Q.FORMAS.N2[0][1].map((z, i) => z - Q.FORMAS.N2[1][1][i]))) < 1e-12);
  }
  assert.ok(m);
});

test('animación: mientras corre un paquete la forma no cambia; cambia al aparecer el producto o al quedar lo que sobra', () => {
  const v = { r: 'h2o', h: 6, x: 2 }, D = Q.dur(2);
  assert.equal(P.forma(caso(v, 0)), P.forma(caso(v, 0.6)));
  assert.equal(P.forma(caso(v, Q.T0 + 0.1 * D)), P.forma(caso(v, Q.T0 + 0.3 * D)));
  assert.notEqual(P.forma(caso(v, 0)), P.forma(caso(v, Q.T0 + 0.9 * D)), 'aparece el H₂O');
  assert.notEqual(P.forma(caso(v, Q.T0 + 1.5 * D)), P.forma(caso(v, Q.DURACION)), 'el H₂ que sobra lo dice');
  assert.notEqual(P.forma(caso(v, 0)), P.forma(caso({ r: 'h2o', h: 5, x: 2 }, 0)));
  // A lo largo de una pasada, se rearma pocas veces (no en cada cuadro).
  const formas = new Set(); for (let t = 0; t <= Q.DURACION; t += 1 / 30) formas.add(P.forma(caso(v, t)));
  assert.ok(formas.size <= 6, `${formas.size} formas`);
});

test('la balanza bajo la caja marca lo mismo al empezar y al terminar (caja cerrada)', () => {
  // 6 H₂ y 2 O₂: 6 · 2 + 2 · 32 = 76 u, hecho a mano.
  for (const t of [0, 2.5, Q.DURACION]) assert.match(P.dibujar(caso({ r: 'h2o', h: 6, x: 2 }, t)), />Balanza: 76 u</);
  // 3 H₂ y 2 N₂: 3 · 2 + 2 · 28 = 62 u.
  assert.match(P.alt(caso({ r: 'nh3', h: 3, x: 2 }, Q.DURACION)), /marca 62 u todo el tiempo/);
  assert.equal((P.dibujar(caso({ r: 'h2o', h: 6, x: 2 }, 0)).match(/class="kit-balanza"/g) || []).length, 1);
});


test('segunda vuelta: con dos productos y con átomos sueltos, un círculo por átomo y los colores de sus elementos', () => {
  // CH₄ + 2 O₂ → CO₂ + 2 H₂O con 2 CH₄ y 4 O₂, al final: 2 CO₂ y 4 H₂O → 2 C, 8 O y 8 H (contados a mano).
  const s = P.dibujar(caso({ r: 'ch4', h: 2, x: 4 }, Q.DURACION));
  assert.equal((s.match(/kit-el-C"/g) || []).length, 2); assert.equal((s.match(/kit-el-O"/g) || []).length, 8); assert.equal((s.match(/kit-el-H"/g) || []).length, 8);
  assert.match(s, />CO₂</); assert.match(s, />H₂O</);
  // 2 Al + 3 Cl₂ → 2 AlCl₃ con 3 Al y 3 Cl₂, al final: 2 AlCl₃ y 1 Al que sobra → 3 Al y 6 Cl.
  const a = P.dibujar(caso({ r: 'alcl3', h: 3, x: 3 }, Q.DURACION));
  assert.equal((a.match(/kit-el-Al"/g) || []).length, 3); assert.equal((a.match(/kit-el-Cl"/g) || []).length, 6);
  assert.match(a, />Al sobra</);
  assert.match(P.alt(caso({ r: 'alcl3', h: 3, x: 3 }, 0)), /3 átomos de Al y 3 moléculas de Cl₂/);
  assert.deepEqual(caso({ r: 'ch4', h: 2, x: 4 }, 0).especies, ['CH4', 'O2', 'CO2', 'H2O']);
});
