// Pruebas de la pieza «fis-pista-3d» (Mesa 1.0): el respaldo plano y el alt muestran lo que calcula el motor de la pista
// (plantillas/energia/motor.js) a través de la mesa «La pista» de fisica.trabajo-y-energia; girar no cambia la figura;
// el arrastre lee la altura del dedo; la escena cabe en el presupuesto de docs/3d.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-pista-3d.js');
const M = require('../../../plantillas/energia/motor.js');
const U = require('../../../contenido/teoria/fisica/trabajo-y-energia.js');

const mesa = U.laboratorio.find(m => m.id === 'pista');
const datos = v => mesa.dibujo(Object.assign({ h: 4, mu: 0.2, m: 2, t: 0 }, v)).datos;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['fis-pista-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('la caja y las barras siguen al motor: Ep, Ec y calor suman m·g·h', () => {
  for (const v of [{ t: 0 }, { t: 1.1 }, { t: 3.7, mu: 0.3 }, { t: 9, m: 5, h: 2.6 }]) {
    const val = Object.assign({ h: 4, mu: 0.2, m: 2 }, v), e = M.pista(val).en(val.t), d = datos(val);
    assert.ok(Math.abs(d.caja.x - e.x) < 1e-12 && Math.abs(d.caja.y - e.y) < 1e-12);
    const suma = d.barras.reduce((s, b) => s + b.alto, 0);
    assert.ok(Math.abs(suma - val.h) < 1e-9, `las barras suman h (${suma})`);
    assert.ok(Math.abs(d.barras[0].alto - e.y) < 1e-9, 'la barra de E_PG mide la altura de la caja');
  }
});

test('el respaldo dibuja la pista, la caja de prueba, la línea de partida y tres barras con sus joules', () => {
  const s = P.dibujar(datos({ t: 1.1 }));
  assert.match(s, /^<svg/);
  assert.match(s, /class="kit-pista"/);
  assert.match(s, /class="kit-caja" data-prueba="1"/);
  assert.match(s, /class="kit-nivel"/);
  assert.equal((s.match(/ J<\/text>/g) || []).length, 3);
  assert.match(s, /μₖ = 0,2/);
  assert.doesNotMatch(P.dibujar(datos({ mu: 0 })), /kit-aspero/);
});

test('al empezar todo es potencial; al final, todo es calor', () => {
  const d0 = datos({ t: 0 }), d1 = datos({ t: 12, mu: 0.5 });
  assert.match(P.alt(d0), /potencial 80 J, cinética 0 J y calor 0 J/);
  assert.match(P.alt(d1), /potencial 0 J, cinética 0 J y calor 80 J/);
});

test('girar conserva el largo (la vista no cambia la figura)', () => {
  const v = [0.7, -0.2, 1.1], g = P.girar(v, 40, -25);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  assert.equal(P.forma(datos({ t: 0 })), P.forma(datos({ t: 3, h: 2.2, m: 4 })), 'mover la caja no rearma la escena');
  assert.notEqual(P.forma(datos({ mu: 0 })), P.forma(datos({ mu: 0.4 })));
});

test('arrastrar la caja: la altura del dedo sobre el plano de la pista, dentro de los límites', () => {
  const d = datos({}), rayo = y => ({ origin: { x: 0, y: y * 0.4 - 0.55, z: 5 }, direction: { x: 0, y: 0, z: -1 } });
  const r = P.arrastrar(null, rayo(3), d);
  assert.ok(Math.abs(r.h - 3) < 1e-9 && r.t === 0);
  assert.deepEqual(P.arrastrar(null, rayo(9), d), { h: 5, t: 0 });
  assert.deepEqual(P.arrastrar(null, rayo(-1), d), { h: 1, t: 0 });
  assert.equal(P.arrastrar(null, { origin: { x: 0, y: 0, z: 5 }, direction: { x: 1, y: 0, z: 0 } }, d), null);
});

test('cabe en el presupuesto de docs/3d.md', () => {
  assert.ok(P.mallas(datos({})) <= 60);
});
