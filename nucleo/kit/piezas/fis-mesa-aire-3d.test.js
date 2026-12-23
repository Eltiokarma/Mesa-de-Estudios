// Pruebas de la pieza «fis-mesa-aire-3d» (Mesa 5): el respaldo plano y el alt muestran lo que calcula el motor de choques
// (plantillas/choques/motor.js, mesa y retroceso) a través de la mesa «La mesa de aire» de fisica.impulso-y-choques, en
// cada caso; girar no cambia la figura; la escena cabe en el presupuesto de docs/3d.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-mesa-aire-3d.js');
const M = require('../../../plantillas/choques/motor.js');
const U = require('../../../contenido/teoria/fisica/impulso-y-choques.js');

const mesa = U.laboratorio.find(m => m.id === 'mesa-de-aire');
const CASOS = mesa.controles.find(c => c.id === 'caso').opciones.map(o => o.valor);
const base = { caso: 'rebotan', mA: 2, mB: 2, v: 2, t: 0 };
const datos = v => mesa.dibujo(Object.assign({}, base, v)).datos;
const cerca = (a, b, que) => assert.ok(Math.abs(a - b) < 1e-9, `${que}: ${a} frente a ${b}`);

test('se registra en el kit con su parte viva y la mesa va primera en el laboratorio', () => {
  assert.equal(Kit.piezas['fis-mesa-aire-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(U.laboratorio[0], mesa);
  assert.deepEqual(CASOS, ['rebotan', 'pegan', 'frente', 'canon', 'billar']);
  assert.ok(U.requiere.indexOf('/plantillas/choques/motor.js') < U.requiere.indexOf('/nucleo/kit/piezas/fis-mesa-aire-3d.js'), 'el motor antes que la pieza');
});

test('los discos están donde dice el motor y la pizarra conserva P en todos los casos', () => {
  for (const caso of CASOS) for (const mA of [1, 2, 4]) for (const mB of [1, 3]) for (const t of [0, 0.4, 0.9, 1.7, 3]) {
    const val = Object.assign({}, base, { caso, mA, mB, v: 3, t }), d = datos(val);
    const rA = 0.22 * Math.cbrt(mA) + 0.07, rB = caso === 'canon' ? 0.14 : 0.22 * Math.cbrt(mB) + 0.07;
    let s;
    if (caso === 'canon') s = M.retroceso({ m1: mA, m2: mB, v2: 3, x1: -0.4, x2: -0.4 + rA + 0.42, t0: 0.4, r1: rA, r2: rB, borde: d.mesa });
    else {
      const o = { m1: mA, m2: mB, r1: rA, r2: rB, x1: -2.3, x2: -0.6, v1x: 3, e: caso === 'rebotan' || caso === 'billar' ? 1 : 0, borde: d.mesa };
      if (caso === 'frente') Object.assign(o, { x1: -1.6, x2: 1.6, v2x: -3 });
      if (caso === 'billar') Object.assign(o, { x2: 0, y1: -(rA + rB) / 2 });
      s = M.mesa(o);
    }
    const q = s.estado(t);
    cerca(d.discos[0].x, q.x1, `${caso}: x de A`); cerca(d.discos[1].y, q.y2, `${caso}: y de B`);
    cerca(d.cm.x, q.xcm, `${caso}: centro de masa`);
    // Punta con cola: antes y ahora terminan en el mismo punto (la P total no cambia).
    const suma = pz => pz.p.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y }), { x: 0, y: 0 });
    const A = suma(d.pizarra.antes), H = suma(d.pizarra.ahora);
    cerca(A.x, H.x, `${caso}: Px`); cerca(A.y, H.y, `${caso}: Py`);
    cerca(Math.hypot(d.P.x, d.P.y), Math.hypot(A.x, A.y), `${caso}: la flecha de P`);
    if (caso === 'canon') cerca(Math.hypot(A.x, A.y), 0, 'cañón: P total cero');
    cerca(d.pizarra.ahora.Ec, q.choco ? s.EcDespues : s.EcAntes, `${caso}: Ec de ahora`);
    assert.equal(d.huellas[0].length, Math.min(48, Math.floor(t * 16 + 1e-9) + 1));
  }
});

test('el respaldo dibuja la mesa, los discos de prueba, sus flechas, la P y la pizarra, sin NaN', () => {
  for (const caso of CASOS) for (const t of [0, 1.2, 3]) {
    const s = P.dibujar(datos({ caso, t }));
    assert.match(s, /^<svg/);
    assert.ok(!/NaN|undefined|Infinity/.test(s), `${caso}: sin NaN`);
    assert.match(s, /class="kit-mesa"/);
    assert.equal((s.match(/class="kit-disco" data-prueba="1"/g) || []).length, 2);
    assert.match(s, />Antes</); assert.match(s, />Ahora</);
    assert.match(s, /class="kit-ec"/);
  }
  assert.match(P.dibujar(datos({ caso: 'rebotan', t: 0.2 })), /class="kit-v"/);
  assert.match(P.dibujar(datos({ caso: 'rebotan', t: 0.2 })), /class="kit-P"/);
  assert.match(P.dibujar(datos({ caso: 'pegan', t: 3 })), /Ec 2 J/);
});

test('el alt dice los números del motor', () => {
  const a = P.alt(datos({ caso: 'pegan', t: 3 }));
  assert.match(a, /Se pegan/); assert.match(a, /4 kg·m\/s antes y 4 kg·m\/s después/); assert.match(a, /de 4 J a 2 J/); assert.match(a, /ya chocaron/);
  const c = P.alt(datos({ caso: 'canon', mA: 4, mB: 1, v: 4, t: 0 }));
  assert.match(c, /0 kg·m\/s antes y 0 kg·m\/s después/); assert.match(c, /de 0 J a 10 J/); assert.match(c, /todavía no chocan/);
});

test('girar no cambia la figura: el respaldo y la forma no dependen de la vista', () => {
  const d = datos({ caso: 'billar', t: 1.4 });
  assert.equal(P.dibujar(Object.assign({}, d, { vista: { giro: 70, inclinacion: 60 } })), P.dibujar(d));
  assert.equal(P.dibujar(d, { giro: 120 }), P.dibujar(d));
  // La animación solo mueve: la forma es la misma en todo el recorrido de t.
  const f0 = P.forma(datos({ caso: 'billar', t: 0 }));
  for (const t of [0.5, 1, 2, 3]) assert.equal(P.forma(datos({ caso: 'billar', t })), f0);
});

test('la pizarra usa la misma escala antes y después del choque', () => {
  for (const caso of CASOS) assert.equal(P.escalaP(datos({ caso, t: 0 })), P.escalaP(datos({ caso, t: 3 })), caso);
});

test('presupuesto de docs/3d.md: 60 mallas como máximo', () => {
  for (const caso of CASOS) assert.ok(P.mallas(datos({ caso })) <= 60, `${caso}: ${P.mallas(datos({ caso }))} mallas`);
});
