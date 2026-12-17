// Pruebas de la pieza «fis-equilibrio-3d» (Mesa 4, 17 dic 2026): el respaldo plano y el alt muestran lo que calcula
// nucleo/estatica3d.js con el motor de estática; las flechas llevan el color de su clase de fuerza; girar no cambia la
// figura; cada caso cabe en el presupuesto de docs/3d.md (60 mallas); la forma no cambia mientras x corre (la animación
// solo mueve) y sí al cambiar de caso; la pieza usa la atmósfera de las mesas.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-equilibrio-3d.js');
const E = require('../../estatica3d.js');

const casos = E.CASOS.map(c => c.valor);

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['fis-equilibrio-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.SPEC.ambiente, 'mesa');
});

test('el respaldo dibuja cada flecha con su color: tensión naranja, peso carmín, apoyos violeta, rozamiento turquesa', () => {
  const s = P.dibujar(E.escena({ caso: 'semaforo', m: 30, x: 2 }).datos);
  assert.match(s, /^<svg/);
  assert.equal((s.match(/class="kit-flecha"/g) || []).length, 3);
  assert.match(s, /fill="var\(--c-o, #a95300\)"[^>]*>T₁ 250 N/);
  assert.match(s, /fill="var\(--c-h, #c02a5c\)"[^>]*>P 300 N/);
  const e = P.dibujar(E.escena({ caso: 'escalera', m: 30, x: 2.8 }).datos);
  assert.match(e, /fill="var\(--c-i, #07746e\)"[^>]*>f 195 N/);
  assert.match(e, /fill="var\(--c-f, #6b3dbd\)"[^>]*>N 400 N/);
  assert.match(e, /data-prueba="1"/);
});

test('los arcos de torque dicen los números del motor', () => {
  const s = P.dibujar(E.escena({ caso: 'balancin', m: 40, x: 3.5 }).datos);
  assert.equal((s.match(/class="kit-arco"/g) || []).length, 2);
  assert.match(s, /↺ 600 N·m/); assert.match(s, /↻ 600 N·m/);
});

test('el alt cuenta lo que calcula el motor', () => {
  assert.match(P.alt(E.escena({ caso: 'bisagra', m: 20, x: 2 }).datos), /cable jala 250 N y la bisagra empuja 250 N/);
  assert.match(P.alt(E.escena({ caso: 'escalera', m: 30, x: 2.9 }).datos), /resbala/);
  assert.match(P.alt(E.escena({ caso: 'tablon', m: 60, x: 3.4 }).datos), /se voltea/);
});

test('girar no cambia la figura: las distancias entre puntos se conservan', () => {
  const p = [1.2, -0.4, 0.7], q = [-0.3, 0.9, -1.1], d0 = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (const [g, i] of [[0, 0], [35, 20], [-80, 45], [170, -30]]) {
    const a = P.girar(p, g, i), b = P.girar(q, g, i);
    assert.ok(Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - d0) < 1e-9);
  }
});

test('presupuesto: cada caso, con cualquier masa y posición, arma 60 mallas o menos', () => {
  for (const caso of casos) for (const m of [10, 60]) for (const x of [0, 2, 4]) {
    const n = P.mallas(E.escena({ caso, m, x }).datos);
    assert.ok(n <= 60, `${caso}: ${n} mallas`);
  }
});

test('la forma se queda mientras x corre (la animación solo mueve) y cambia con el caso', () => {
  for (const caso of casos) {
    const f0 = P.forma(E.escena({ caso, m: 30, x: 0 }).datos);
    for (const x of [0.7, 2, 3.33, 4]) assert.equal(P.forma(E.escena({ caso, m: 30, x }).datos), f0, `${caso} ${x}`);
  }
  assert.equal(new Set(casos.map(caso => P.forma(E.escena({ caso, m: 30, x: 1 }).datos))).size, casos.length);
});
