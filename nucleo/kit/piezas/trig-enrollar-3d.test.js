// Pruebas de la pieza «trig-enrollar-3d» (Mesa 6, 17 dic 2026): el respaldo plano y el alt dicen lo que calcula
// nucleo/enrollar3d.js; girar no cambia la figura; enrollar solo mueve (misma forma en todo t); cada objeto cabe en el
// presupuesto de docs/3d.md y trae la atmósfera de las mesas.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./trig-enrollar-3d.js');
const E = require('../../enrollar3d.js');

const caso = (g, o = {}) => E.escena(Object.assign({ g, r: 24, t: 100 }, o)).datos;
const UNO = { helado: 90, gorro: 120, canchita: 180, embudo: 240, lampara: 300 };

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['trig-enrollar-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.spec.ambiente, 'mesa');
  assert.equal(typeof P.spec.forma, 'function'); assert.equal(typeof P.spec.mover, 'function');
});

test('el respaldo dibuja el arco turquesa, los radios naranja y el ángulo carmín, con los números del motor', () => {
  for (const [k, g] of Object.entries(UNO)) for (const t of [0, 40, 100]) {
    const d = caso(g, { t }), s = P.dibujar(d);
    assert.equal(d.objeto, k);
    assert.match(s, /^<svg/); assert.doesNotMatch(s, /NaN|undefined|Infinity/);
    assert.match(s, /stroke="var\(--c-i, #07746e\)"/); assert.match(s, /stroke="var\(--c-o, #a95300\)"/); assert.match(s, /stroke="var\(--c-h, #c02a5c\)"/);
  }
  const d = caso(120, { r: 30 });
  assert.match(P.dibujar(d), /s = 20π cm/); assert.match(P.dibujar(d), /r = 30 cm/);
  assert.match(P.alt(d), /Gorro de fiesta/); assert.match(P.alt(d), /20π cm/); assert.match(P.alt(d), /10 cm de radio/);
});

test('los papeles de los objetos no usan los colores de las variables', () => {
  const lejos = (a, b) => { const x = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const [p, q] = [x(a), x(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 60; };
  for (const pa of Object.values(P.PAPEL)) for (const v of ['#a95300', '#07746e', '#c02a5c', '#6b3dbd']) assert.ok(lejos(pa.fondo, v), `${pa.fondo} se parece a ${v}`);
});

test('girar conserva largos; enrollar mueve sin rearmar; otro ángulo o radio rearma', () => {
  const v = [0.4, -1.2, 0.7];
  for (const [g, i] of [[0, 0], [35, 22], [-80, 60]]) assert.ok(Math.abs(Math.hypot(...P.girar(v, g, i)) - Math.hypot(...v)) < 1e-12);
  for (const g of Object.values(UNO)) {
    const fs = [0, 20, 50, 70, 90, 100].map(t => P.forma(caso(g, { t })));
    assert.ok(fs.every(x => x === fs[0]), String(g));
  }
  assert.notEqual(P.forma(caso(120)), P.forma(caso(150)));
  assert.notEqual(P.forma(caso(120)), P.forma(caso(120, { r: 30 })));
});

test('cada objeto cabe en el presupuesto (60 mallas, 20 000 triángulos) y tiene su encuadre', () => {
  for (const g of Object.values(UNO)) {
    const d = caso(g);
    assert.ok(P.mallas(d) <= 60, `${g}: ${P.mallas(d)}`);
    assert.ok(P.triangulosPapel(d) < 4000);
  }
  assert.ok(new Set(Object.values(UNO).map(g => JSON.stringify(P.spec.vista(caso(g))))).size >= 4);
  assert.ok(P.spec.distancia(caso(330, { r: 36 })) > P.spec.distancia(caso(30, { r: 12 })));
});
