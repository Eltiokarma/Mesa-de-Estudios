// Pruebas de la pieza «alg-planes-3d»: el respaldo plano dibuja lo que manda nucleo/planes3d.js, cada caso cabe en el
// presupuesto de mallas y girar no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./alg-planes-3d.js');
const M = require('../../planes3d.js');
const datos = v => M.escena(Object.assign({ caso: 'pan', x: 3, y: 2, k: 200 }, v)).datos;
const CASOS = Object.keys(M.CASOS);

test('se registra en el kit con su parte viva, y cada caso tiene productos, fondo y piso', () => {
  assert.equal(Kit.piezas['alg-planes-3d'], P);
  assert.equal(typeof P.montar, 'function');
  for (const c of CASOS) assert.ok(P.PRODUCTOS[c].x.length && P.PRODUCTOS[c].y.length && P.FONDO[c].length >= 8 && P.PISO[c], c);
});
test('presupuesto: 60 mallas como máximo en cada caso', () => {
  for (const c of CASOS) assert.ok(P.mallas(datos({ caso: c })) <= 60, `${c}: ${P.mallas(datos({ caso: c }))}`);
});
test('el respaldo cuenta los productos del plan y dice cuánto vale', () => {
  for (const caso of CASOS) {
    const s = P.dibujar(datos({ caso, x: 4, y: 5 }));
    assert.match(s, /^<svg/);
    assert.equal((s.match(/class="kit-x"/g) || []).length, 4);
    assert.equal((s.match(/class="kit-y"/g) || []).length, 5);
    assert.doesNotMatch(s, /NaN|undefined/);
  }
  assert.match(P.dibujar(datos({ x: 6, y: 4 })), />S\/ 440</);       // 40·6 + 50·4
  assert.match(P.dibujar(datos({ x: 9, y: 9 })), />no se puede</);
});
test('la recta de nivel se dibuja solo si el plano corta el techo', () => {
  assert.equal(P.plano(datos({ k: 200 })).nivel.length, 2);
  assert.equal(P.plano(datos({ k: 470 })).nivel.length, 0);
});
test('el alt dice el plan y su valor, o qué falta', () => {
  assert.match(P.alt(datos({ x: 6, y: 4 })), /deja S\/ 440/);
  assert.match(P.alt(datos({ x: 3, y: 7 })), /falta harina/);
});
test('mover un control no rearma la escena; cambiar de caso, sí', () => {
  assert.equal(P.forma(datos({ x: 1, k: 10 })), P.forma(datos({ x: 9, k: 300 })));
  assert.notEqual(P.forma(datos({})), P.forma(datos({ caso: 'feria' })));
});
test('girar conserva el largo', () => {
  const v = [0.7, -0.2, 1.1];
  assert.ok(Math.abs(Math.hypot(...P.girar(v, 40, -25)) - Math.hypot(...v)) < 1e-12);
});
test('repartir: un rótulo pisado pasa a su siguiente sitio libre, y no salta si el suyo sigue libre', () => {
  const a = { w: 60, h: 20, sitios: [[100, 100]] };
  assert.deepEqual(P.repartir([a, { w: 60, h: 20, sitios: [[120, 105], [200, 200]] }], 300, 300), [0, 1]);
  assert.deepEqual(P.repartir([a, { w: 60, h: 20, sitios: [[200, 100], [200, 200]] }], 300, 300), [0, 0]);
  assert.deepEqual(P.repartir([a, { w: 60, h: 20, sitios: [[200, 100], [200, 200]], antes: 1 }], 300, 300), [0, 0]);   // con holgura vuelve
  assert.deepEqual(P.repartir([a, { w: 60, h: 20, sitios: [[165, 100], [200, 200]], antes: 1 }], 300, 300), [0, 1]);   // justo: se queda
  assert.deepEqual(P.repartir([a, { w: 60, h: 20, sitios: [[100, 100], [130, 115]] }], 300, 300), [0, 1]);   // sin sitio libre: el que menos pisa
});
