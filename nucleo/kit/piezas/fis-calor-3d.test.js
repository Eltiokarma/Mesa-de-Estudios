// Pruebas de la pieza «fis-calor-3d» (mesa «El calor en marcha»): lo que dibuja sale del motor de
// plantillas/calorimetria (escenario); las bolitas valen 5 g; el hielo queda en su red y el vapor sale de la olla; la
// agitación crece con la temperatura; la varilla crece con Δℓ; los objetos no usan colores de variable; girar no cambia
// la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-calor-3d.js');
const M = require('../../../plantillas/calorimetria/motor.js');
const E = require('../../elementos.js');

const datos = (caso, m, tmin, extra) => {
  const r = M.escenario({ caso, m, t: tmin * 60 });
  return Object.assign({ caso, m, t: tmin, cuerpos: r.cuerpos, ritmo: r.ritmo, dl: r.dl, fase: r.fase,
    rotulos: { T: r.cuerpos.map(c => `T = ${Kit.formatear(c.T, 1)} °C`), Q: `Q = ${Kit.formatear(r.Q, 0)} cal` } }, extra || {});
};

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['fis-calor-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.SPEC.ambiente, 'mesa');
});

test('una bolita de agua por cada 5 g: más masa, más bolitas', () => {
  for (const m of [100, 300, 500]) {
    assert.equal(P.particulas(datos('olla', m, 0)).length, m / 5);
    assert.equal(P.particulas(datos('mezcla', m, 0)).filter(q => q.cuerpo === 1).length, m / 5);
    assert.equal(P.particulas(datos('mezcla', m, 0)).filter(q => q.cuerpo === 0).length, 40);
  }
});

test('hielo, agua y vapor: tantas bolitas en cada fase como gramos da el motor', () => {
  for (const [caso, m, t] of [['hielo', 200, 0], ['hielo', 200, 1], ['olla', 100, 5], ['hielo', 100, 8]]) {
    const d = datos(caso, m, t), ps = P.particulas(d), b = d.cuerpos[0], n = m / 5;
    assert.equal(ps.filter(q => q.tipo === 'hielo').length, Math.round(n * b.hielo / m), `${caso} ${m} ${t}: hielo`);
    assert.equal(ps.filter(q => q.tipo === 'vapor').length, Math.round(n * b.vapor / m), `${caso} ${m} ${t}: vapor`);
  }
  // El vapor está arriba del borde de la olla; el agua líquida, abajo.
  const a = P.armado(datos('olla', 100, 5)), ps = P.particulas(datos('olla', 100, 5));
  assert.ok(ps.filter(q => q.tipo === 'vapor').every(q => q.p[1] >= a.yb + a.H * 0.8 - 1e-9));
  assert.ok(ps.filter(q => q.tipo === 'agua').every(q => q.p[1] < a.yb + a.H));
});

test('la agitación crece con la temperatura, y el sólido vibra menos que el líquido', () => {
  assert.ok(P.agitacion(80, false) > P.agitacion(20, false) * 1.5);
  assert.ok(P.agitacion(0, true) < P.agitacion(0, false));
  for (let T = -10; T < 300; T += 10) assert.ok(P.agitacion(T + 10, false) >= P.agitacion(T, false));
});

test('la varilla crece en el dibujo lo que da el motor, por EXAG', () => {
  const d = datos('varilla', 100, 10);
  Kit.formatear(d.dl, 2);
  assert.ok(Math.abs(P.largoVarilla(d) - 3.0 * (1 + d.dl / 1000 * P.EXAG)) < 1e-12);
  assert.ok(P.largoVarilla(datos('varilla', 100, 10)) > P.largoVarilla(datos('varilla', 400, 10)));
});

test('el respaldo plano: SVG sin huecos, con una bolita por partícula y los rótulos de T y Q', () => {
  for (const caso of ['olla', 'hielo', 'mezcla', 'varilla', 'metal']) for (const t of [0, 3, 10]) {
    const d = datos(caso, 300, t), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|null/, `${caso} ${t}`);
    assert.equal((s.match(/<circle /g) || []).length, P.particulas(d).length, caso);
    assert.match(s, /var\(--c-h/); assert.match(s, /var\(--c-f/);
  }
});

test('girar no cambia la figura: las partículas no dependen de la vista', () => {
  const a = P.particulas(datos('metal', 300, 2)), b = P.particulas(datos('metal', 300, 2, { vista: { giro: 120, inclinacion: -40 } }));
  assert.deepEqual(a, b);
  assert.equal(P.forma(datos('olla', 200, 1)), P.forma(datos('olla', 200, 7)));
  assert.notEqual(P.forma(datos('olla', 200, 1)), P.forma(datos('olla', 300, 1)));
});

test('los objetos llevan colores reales, lejos de los colores de las variables', () => {
  const VAR = ['#a95300', '#07746e', '#c02a5c', '#3d6b0c', '#6b3dbd'];
  for (const [k, c] of Object.entries(P.OBJ)) for (const v of VAR) assert.ok(E.deltaE00(c, v) > 12, `${k} ${c} se parece a ${v}`);
});
