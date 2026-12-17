// Pruebas de la pieza «trig-campo-3d»: el respaldo plano y el alt muestran lo que calcula el motor del campo
// (plantillas/trig-angulos-verticales/motor.js); girar no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./trig-campo-3d.js');
const M = require('../../../plantillas/trig-angulos-verticales/motor.js');

const DOS = { h: 12, obs: [{ id: 'A', az: 180, d: 16, ang: 'α' }, { id: 'B', az: 90, d: 9, ang: 'β' }], par: true, pie: true };

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['trig-campo-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el alt dice las elevaciones y AB que da el motor', () => {
  const c = M.campo(DOS);
  const a = P.alt(DOS);
  assert.match(a, /Torre de 12 m/);
  assert.match(a, new RegExp(`elevación de ${Kit.formatear(c.obs[0].elev, 1)}°`));
  assert.match(a, /A, al S, a 16 m/);
  assert.match(a, new RegExp(`AB mide ${Kit.formatear(c.pares[0].distancia, 1)} m`));
  assert.match(a, /ángulo en el pie de 90°/);
});

test('el respaldo es un SVG sin NaN: torre, dos distancias, dos visuales, AB y los arcos', () => {
  const s = P.dibujar(DOS, {});
  assert.match(s, /^<svg/);
  assert.doesNotMatch(s, /NaN|undefined|Infinity/);
  assert.equal((s.match(/var\(--c-d/g) || []).length, 2, 'dos visuales');
  assert.equal((s.match(/var\(--c-i/g) || []).length, 2, 'dos distancias al pie');
  assert.equal((s.match(/var\(--c-f/g) || []).length, 1, 'AB');
  assert.equal((s.match(/<polyline/g) || []).length, 3, 'dos elevaciones y el ángulo en el pie');
  const sin = P.dibujar(DOS, { visuales: false });
  assert.equal((sin.match(/var\(--c-d/g) || []).length, 0, 'sin visuales');
});

test('la escena respeta el motor: las distancias en el piso salen a escala', () => {
  const e = P.escena(DOS);
  const ab = Math.hypot(e.obs[0].pie[0] - e.obs[1].pie[0], e.obs[0].pie[2] - e.obs[1].pie[2]) / e.k;
  assert.ok(Math.abs(ab - M.campo(DOS).pares[0].distancia) < 1e-9);
  assert.ok(Math.abs(e.punta[1] / e.k - 12) < 1e-9);
  // B al este: x positiva; A al sur: z positiva (el norte queda al fondo).
  assert.ok(e.obs[1].pie[0] > 0 && Math.abs(e.obs[1].pie[2]) < 1e-9);
  assert.ok(e.obs[0].pie[2] > 0);
});

test('girar conserva el largo (la vista no cambia la figura)', () => {
  const v = [1.2, 0.7, -0.4], g = P.girar(v, 70, -30);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  const otra = Object.assign({}, DOS, { vista: { giro: 120, inclinacion: 50 } });
  assert.notEqual(P.dibujar(otra), P.dibujar(DOS));
  assert.equal(P.alt(otra), P.alt(DOS));
});

// Pieza hermana «trig-mirada-3d» (Mesa 2.0, 17 dic 2026): un objeto real y el triángulo de su mirada, con lo que
// calcula el motor (MotorCampo.miradaDe).
const PM = Kit.piezas['trig-mirada-3d'];

test('trig-mirada-3d: se registra con su parte viva, en el mismo archivo', () => {
  assert.equal(PM, P.mirada);
  assert.equal(typeof PM.montar, 'function');
});

test('mirada: el alt dice catetos, visual, ángulo y razones del motor, en los cinco objetos', () => {
  for (const caso of Object.keys(M.CASOS)) for (const d of [2, 9, 16, 33, 60]) {
    const m = M.miradaDe(caso, d), a = PM.alt({ caso, d });
    assert.match(a, new RegExp(`${m.tipo === 'depresion' ? 'depresión' : 'elevación'} de ${Kit.formatear(m.angulo, 1)}°`), `${caso} ${d}`);
    assert.match(a, new RegExp(`(Visual|Pita) de ${Kit.formatear(m.H, 1)} m`), `${caso} ${d}`);
    assert.match(a, new RegExp(`sen ${Kit.formatear(m.sen, 2)}, cos ${Kit.formatear(m.cos, 2)} y tan ${Kit.formatear(m.tan, 2)}`), `${caso} ${d}`);
    assert.match(a, new RegExp(`${Kit.formatear(m.CA, 1)} m`), `${caso} ${d}`);
  }
  assert.match(PM.alt({ caso: 'faro', d: 18 }), /^Faro: tus ojos, a 24 m sobre el mar, miran una lancha a 18 m del pie\. Visual de 30 m; depresión de 53,1°/);
  assert.match(PM.alt({ caso: 'cometa', d: 40 }), /Pita de 50 m; elevación de 36,9°; sen 0,6, cos 0,8 y tan 0,75/);
});

test('mirada: la escena es el triángulo del motor (catetos a escala y ángulo recto) y el respaldo no tiene NaN', () => {
  for (const caso of Object.keys(M.CASOS)) for (const d of [2, 16, 60]) {
    const e = PM.miradaEsc({ caso, d }), m = M.miradaDe(caso, d);
    assert.ok(Math.abs((e.R[0] - e.A[0]) - m.CA) < 1e-9, 'CA horizontal');
    assert.ok(Math.abs((e.top[1] - e.R[1]) - m.CO) < 1e-9, 'CO vertical');
    assert.equal(e.A[1], e.R[1]);
    assert.equal(e.R[0], e.top[0]);
    const tan = (e.top[1] - e.A[1]) / (e.top[0] - e.A[0]);
    assert.ok(Math.abs(Math.atan(tan) * 180 / Math.PI - m.angulo) < 1e-9, 'el ángulo en A es el del motor');
    assert.ok(e.k > 0 && e.k * Math.max(m.alto, e.max - e.min) <= 5.0 + 1e-9, 'cabe en el lienzo');
    const s = PM.dibujar({ caso, d });
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|Infinity/);
    assert.equal((s.match(/var\(--c-i/g) || []).length, 2, 'CA y su rótulo');
    assert.equal((s.match(/var\(--c-o/g) || []).length, 2, 'CO y su rótulo');
    assert.equal((s.match(/var\(--c-h/g) || []).length, m.tipo === 'depresion' ? 3 : 2, 'arcos de θ y su letra');
  }
});

test('mirada: girar no cambia la figura; el campo no se toca', () => {
  const a = { caso: 'torre', d: 16 }, b = { caso: 'torre', d: 16, vista: { giro: 60, inclinacion: 30 } };
  assert.notEqual(PM.dibujar(a), PM.dibujar(b));
  assert.equal(PM.alt(a), PM.alt(b));
  assert.match(P.alt(DOS), /^Torre de 12 m sobre un piso plano/);
  assert.doesNotMatch(P.dibujar(DOS), /#7fb6d9|lancha/);
});
