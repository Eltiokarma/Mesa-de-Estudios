// Pruebas de la pieza «fis-giro-3d» (Mesa 4, 17 dic 2026): el respaldo plano y el alt dicen lo que calcula
// nucleo/circular3d.js con el motor de movimiento-circular; girar no cambia la figura; la animación solo mueve (misma
// forma en todo t); cada caso cabe en el presupuesto de docs/3d.md y trae la atmósfera de las mesas.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-giro-3d.js');
const C = require('../../circular3d.js');

const caso = (c, o = {}) => C.escena(Object.assign({ caso: c, p: 100, ritmo: 1, t: 1.3 }, o)).datos;

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['fis-giro-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.spec.ambiente, 'mesa');
  assert.equal(typeof P.spec.forma, 'function'); assert.equal(typeof P.spec.mover, 'function');
});

test('el respaldo dibuja v en naranja y a_c en fucsia, y el alt dice los números del motor', () => {
  for (const c of C.ORDEN) {
    const s = P.dibujar(caso(c));
    assert.match(s, /^<svg/);
    assert.equal((s.match(/class="kit-flecha"/g) || []).length, 2, c);
    assert.match(s, /stroke="var\(--c-o, #a95300\)"/); assert.match(s, /stroke="var\(--c-h, #c02a5c\)"/);
    assert.doesNotMatch(s, /NaN|undefined|Infinity/);
  }
  const b = C.escena({ caso: 'bici', p: 100, ritmo: 1, t: 0 });
  assert.match(P.alt(b.datos), /0,4 s/); assert.match(P.alt(b.datos), /5,5 m\/s/); assert.match(P.alt(b.datos), /86 m\/s²/);
});

test('la honda suelta: una sola flecha (v), la recta de salida y sin radio', () => {
  const d = caso('honda', { t: 5.5 }), pl = P.plano(d), s = P.dibujar(d);
  assert.equal((s.match(/class="kit-flecha"/g) || []).length, 1);
  assert.ok(pl.recta); assert.equal(pl.radio, null);
  assert.match(P.alt(d), /línea recta/);
});

test('girar conserva largos; la animación mueve sin rearmar; cambiar de caso o de punto rearma', () => {
  const v = [0.4, -1.2, 0.7];
  for (const [g, i] of [[0, 0], [35, 22], [-80, 60]]) assert.ok(Math.abs(Math.hypot(...P.girar(v, g, i)) - Math.hypot(...v)) < 1e-12);
  for (const c of C.ORDEN) {
    const fs = [0, 1.1, 2.7, 5.2, 7.9].map(t => P.forma(caso(c, { t })));
    assert.ok(fs.every(x => x === fs[0]), c);
  }
  assert.notEqual(P.forma(caso('bici')), P.forma(caso('fortuna')));
  assert.notEqual(P.forma(caso('curva', { p: 50 })), P.forma(caso('curva')));
});

test('cada caso cabe en el presupuesto (60 mallas) y tiene su propio encuadre', () => {
  for (const c of C.ORDEN) assert.ok(P.mallas(caso(c)) <= 60, `${c}: ${P.mallas(caso(c))}`);
  assert.ok(new Set(C.ORDEN.map(c => P.spec.distancia(caso(c)))).size >= 4);
});
