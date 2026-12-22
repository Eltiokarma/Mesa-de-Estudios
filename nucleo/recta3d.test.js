// Pruebas de nucleo/recta3d.js: pendientes e inclinaciones calculadas a mano, con triángulos conocidos.
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('./recta3d.js');
const cerca = (a, b, e = 0.05) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const e = (caso, dx, dy, t = 0) => R.escena({ caso, dx, dy, t });

test('pendiente e inclinación calculadas a mano', () => {
  for (const [dx, dy, m, th] of [[4, 4, 1, 45], [4, 3, 0.75, 36.87], [3, 4, 4 / 3, 53.13], [4, -4, -1, 135], [4, -2, -0.5, 153.43], [4, 2, 0.5, 26.57], [5, 0, 0, 0]]) {
    for (const c of ['teleferico', 'escalera', 'tobogan', 'vigas']) { const r = e(c, dx, dy); cerca(r.m, m, 1e-9); cerca(r.theta, th); }
  }
});
test('la vertical tiene 90° y no tiene pendiente', () => {
  for (const c of R.CASOS) for (const dy of [3, -3]) {
    const r = e(c, 0, dy); assert.equal(r.m, null); assert.equal(r.theta, 90);
    assert.match(r.datos.alt, dy > 0 ? /recta vertical: sube \d+ m sin avanzar; inclinación 90°/ : /recta vertical: baja \d+ m sin avanzar; inclinación 90°/);
  }
});
// Regla 3 (22 dic 2026): la Predice de la idea «pendiente» pregunta por la pendiente de una vertical. La figura muestra
// Δx = 0 m y θ = 90°, y no dice si hay pendiente ni en un rótulo ni en el texto alternativo.
test('la vertical no adelanta la Predice: sin rótulo de m y sin «no hay» ni «no tiene pendiente»', () => {
  for (const c of R.CASOS) for (const dy of [-4, -1, 2, 4]) {
    const d = e(c, 0, dy).datos, ids = d.rotulos.map(x => x.id);
    assert.ok(!ids.includes('m'), `${c}: la vertical rotula m`);
    if (c === 'escalera') assert.ok(!ids.includes('m2'), 'el pasamanos vertical rotula m₂');
    assert.ok(ids.includes('dx') && ids.includes('dy') && ids.includes('theta'), c);
    assert.equal(d.rotulos.find(x => x.id === 'dx').texto, 'Δx = 0 m');
    assert.equal(d.rotulos.find(x => x.id === 'theta').texto, 'θ = 90°');
    assert.ok(!/no hay|no tiene pendiente/.test(JSON.stringify(d)), c);
    assert.ok(d.lineas.some(x => x.id === 'm'), `${c}: la recta vertical se dibuja`);
  }
  // La segunda viga, vertical cuando la primera es horizontal, tampoco se rotula; con la primera vertical, m₂ = 0.
  assert.ok(!e('vigas', 3, 0).datos.rotulos.some(x => x.id === 'm2'));
  assert.equal(e('vigas', 0, 3).datos.rotulos.find(x => x.id === 'm2').texto, 'm₂ = 0');
  // Las demás rectas siguen rotuladas.
  assert.equal(e('teleferico', 5, 2).datos.rotulos.find(x => x.id === 'm').texto, 'm = 0,4');
  assert.equal(e('vigas', 4, 2).datos.rotulos.find(x => x.id === 'm2').texto, 'm₂ = −2');
});
test('la escala de cada lugar: 100 m por paso en el teleférico; 10 m de avance y 1 m de subida en la carretera', () => {
  // A mano: 5 pasos y 2 pasos. Teleférico: 500 m y 200 m, m = 200 ÷ 500 = 0,4. Carretera: 50 m y 2 m, m = 2 ÷ 50 = 0,04.
  const t = e('teleferico', 5, 2), c = e('carretera', 5, 2), txt = (r, id) => r.datos.rotulos.find(x => x.id === id).texto;
  assert.equal(t.avance, 500); assert.equal(t.subida, 200); assert.equal(txt(t, 'dx'), 'Δx = 500 m'); assert.equal(txt(t, 'dy'), 'Δy = 200 m');
  assert.equal(c.avance, 50); assert.equal(c.subida, 2); assert.equal(txt(c, 'dx'), 'Δx = 50 m'); assert.equal(txt(c, 'dy'), 'Δy = 2 m'); assert.equal(txt(c, 'm'), 'm = 0,04');
  // A mano: −4 ÷ 60 = −0,06666…; el rótulo lleva cuatro decimales, como la lectura de la mesa.
  assert.equal(txt(e('carretera', 6, -4), 'm'), 'm = −0,0667');
  for (const k of ['escalera', 'tobogan', 'vigas']) assert.equal(txt(e(k, 5, 2), 'dx'), 'Δx = 5 m');
});
test('la cabina y el auto avisan, al tocarlos, que no están a escala; los demás no dicen nada', () => {
  assert.match(e('teleferico', 5, 2).datos.moviles[0].dice, /^La cabina está dibujada mucho más grande que a escala/);
  assert.match(e('carretera', 5, 2).datos.moviles[0].dice, /^El auto está dibujado más grande que a escala/);
  for (const k of ['escalera', 'tobogan', 'vigas']) assert.ok(e(k, 5, 2).datos.moviles.every(q => !q.dice), k);
});
test('la carretera: 4 m de subida en 50 m de avance es 8 %, y 1 m en 10 m, 10 %', () => {
  cerca(e('carretera', 5, 4).porcentaje, 8, 1e-9); cerca(e('carretera', 1, 1).porcentaje, 10, 1e-9); cerca(e('carretera', 5, 4).theta, 4.57);
  assert.equal(e('carretera', 5, 4).datos.rotulos.find(x => x.id === 'senal').texto, '8 %');
});
test('vigas perpendiculares (−1/m) y pasamanos paralelo (misma m)', () => {
  cerca(e('vigas', 4, 2).m2, -2, 1e-9); cerca(e('vigas', 3, -4).m2, 0.75, 1e-9); cerca(e('vigas', 0, 3).m2, 0, 1e-9); assert.equal(e('vigas', 3, 0).m2, null);
  cerca(e('escalera', 6, 3).m2, 0.5, 1e-9);
});
test('lo dibujado tiene la pendiente que se lee, y las vigas se cruzan en ángulo recto', () => {
  for (const c of R.CASOS) for (let dx = 0; dx <= 6; dx++) for (let dy = -4; dy <= 4; dy++) {
    const r = e(c, dx, dy, 0.3), l = r.datos.lineas.find(x => x.id === 'm'), q = r.datos.lineas.find(x => x.id === 'm2');
    assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(r.datos)) && !JSON.stringify(r.datos.solidos).includes('null'), `${c} ${dx} ${dy}`);
    if (!dx && !dy) { assert.ok(r.punto && !l); continue; }
    const v = [l.a[0] - l.de[0], l.a[1] - l.de[1]];
    if (r.m !== null) cerca(v[1] / v[0], r.m, 1e-9); else cerca(v[0], 0, 1e-9);
    if (q) { const w = [q.a[0] - q.de[0], q.a[1] - q.de[1]]; if (c === 'vigas') cerca(v[0] * w[0] + v[1] * w[1], 0, 1e-9); else cerca(v[0] * w[1] - v[1] * w[0], 0, 1e-9); }
  }
});
