// Pruebas de la pieza quim-mol-3d (docs/3d.md §2, regla 6): el respaldo y el alt muestran lo que calcula nucleo/mol3d.js,
// y la animación no rearma la escena. Mallas y triángulos se midieron en el navegador.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-mol-3d.js');
const D = require('../../mol3d.js');
const TODOS = [];
for (const caso of D.CASOS) for (const sus of D.CLAVES) for (const n of [0.5, 1, 2]) for (const m of [10, 120]) TODOS.push({ caso, sus, n, m, t: 1.3 });

test('el respaldo es un SVG sano, puro y con todos los rótulos', () => {
  for (const v of TODOS) {
    const d = D.escena(v).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify(v));
    assert.equal(s, P.dibujar(d));
    for (const i of d.items) assert.ok(s.includes(i.rotulo), `falta «${i.rotulo}»`);
  }
});
test('el alt dice los números del motor', () => {
  assert.match(P.alt(D.escena({ caso: 'mostrador', n: 1 }).datos), /agua, 18 g y 18 mL.*sal, 58,5 g y 27 mL.*hierro, 56 g y 7,1 mL.*azúcar, 342 g y 215 mL.*cobre, 63,5 g y 7,1 mL/);
  // 100/18 = 5,56; 100/58,5 = 1,71; 100/56 = 1,79; 100/63,5 = 1,57. El azúcar no entra en «Igual masa» (regla 3, idea 2).
  assert.match(P.alt(D.escena({ caso: 'masas', m: 100 }).datos), /agua, 5,56 mol.*sal, 1,71 mol.*hierro, 1,79 mol.*cobre, 1,57 mol/);
  assert.doesNotMatch(P.alt(D.escena({ caso: 'masas', sus: 'C12H22O11', m: 100 }).datos), /azúcar/);
  assert.match(P.alt(D.escena({ caso: 'gas', sus: 'Fe', n: 1 }).datos), /22,4 L.*hierro ocupa 7,1 mL/);
  assert.match(P.alt(D.escena({ caso: 'elementos', sus: 'H2O' }).datos), /H, 2 átomos y 11,1 %.*O, 1 átomo y 88,9 %/);
});
test('girar conserva las distancias', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (const [g, i] of [[35, 20], [-80, 60]]) assert.ok(Math.abs(dist(P.girar(a, g, i), P.girar(b, g, i)) - dist(a, b)) < 1e-9);
});
test('el tiempo solo mueve: la forma no cambia', () => {
  for (const v of TODOS) assert.equal(P.forma(D.escena(v).datos), P.forma(D.escena(Object.assign({}, v, { t: 6 })).datos));
});
test('las bolitas son los átomos de la fórmula y no se enciman', () => {
  const d = D.escena({ caso: 'elementos', sus: 'C12H22O11' }).datos;
  d.elementos.forEach((e, i) => {
    const b = P.bolitas(d, e, i); assert.equal(b.length, e.atomos);
    b.forEach((p, j) => b.slice(j + 1).forEach(q => assert.ok(Math.hypot(p[0] - q[0], p[2] - q[2]) > 0.96)));
  });
});
test('los rótulos que se pisan se separan, y los que no, no se mueven', () => {
  const c = [{ x: 100, y: 100, w: 90, h: 22 }, { x: 120, y: 104, w: 90, h: 22 }, { x: 110, y: 90, w: 90, h: 22 }, { x: 260, y: 100, w: 60, h: 22 }];
  const y = P.separar(c);
  assert.equal(y[1], 104); assert.equal(y[3], 100);
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) assert.ok(Math.abs(c[i].x - c[j].x) >= (c[i].w + c[j].w) / 2 || Math.abs(y[i] - y[j]) >= 22, `${i} y ${j}`);
  // Entre dos rótulos apilados quedan 6 px de aire: el de arriba sube a 104 − 22 − 6 = 76, y el tercero, a 76 − 28 = 48.
  assert.equal(y[0], 76); assert.equal(y[2], 48);
});
