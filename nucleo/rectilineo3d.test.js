// Pruebas de nucleo/rectilineo3d.js. Los valores esperados se calcularon a mano, no con el mismo código.
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('./rectilineo3d.js');
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const e = (caso, v, d, t) => R.escena({ caso, v, d, t });

test('buses de frente: 180 m, 10 y −8 m/s se encuentran a los 10 s en x = 100 m', () => {
  const r = e('frente', 'media', 'media', 10);
  cerca(r.tClave, 10); cerca(r.xClave, 100); cerca(r.xs[0], 100); cerca(r.xs[1], 100); assert.ok(r.llego);
  assert.ok(!e('frente', 'media', 'media', 9.9).llego);
});
test('alcance: 70 m de ventaja, 15 contra 5 m/s: 7 s y x = 105 m', () => {
  const r = e('alcance', 'alta', 'media', 7);
  cerca(r.tClave, 7); cerca(r.xs[0], 105); cerca(r.xs[1], 105);
});
test('tren de 90 m en un túnel de 120 m a 15 m/s: la cola sale a los 14 s, con el frente en 210 m', () => {
  const r = e('tren', 'media', 'media', 14);
  cerca(r.tClave, 14); cerca(r.xs[0], 210); cerca(r.xs[1], 120);
});
test('nadador en 15 m a 1,5 m/s: a los 14 s está en 9 m y recorrió 21 m; vuelve a los 20 s', () => {
  const r = e('nado', 'media', 'media', 14);
  cerca(r.xs[0], 9); cerca(r.recorrido, 21); cerca(r.tClave, 20);
  const s = e('nado', 'media', 'media', 25); cerca(s.xs[0], 0); cerca(s.recorrido, 30);
});
test('faja de 30 m: caminando a 1 m/s sobre 1 m/s llega a los 15 s; por el piso va en 15 m', () => {
  const r = e('faja', 'media', 'media', 15);
  cerca(r.tClave, 15); cerca(r.xs[0], 30); cerca(r.xs[1], 15);
});
test('en toda la grilla los móviles quedan en su rango y todo es finito', () => {
  for (const c of R.CASOS) for (const v of R.NIVELES) for (const d of R.NIVELES) for (let t = 0; t <= 30; t += 0.5) {
    const r = e(c, v, d, t), [a, b] = R.RANGO[c];
    for (const m of r.datos.moviles) if (m.id !== 'cola') assert.ok(m.x >= a - 1e-9 && m.x <= b + 1e-9, `${c} ${v} ${d} ${t}: ${m.x}`);
    if (c !== 'nado') assert.ok(r.tClave <= 30, `${c} ${v} ${d}`);
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(r.datos)));
  }
});
