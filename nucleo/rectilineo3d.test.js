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

// Casos y valores de la mesa 2D «La pista y su gráfica» (22 dic 2026): velocidad y distancia en números.
test('con números: buses de frente a 200 m, 12 y −8 m/s, se encuentran a los 10 s en x = 120 m', () => {
  const r = e('frente', 12, 200, 10);
  cerca(r.tClave, 10); cerca(r.xClave, 120); cerca(r.xs[0], 120); cerca(r.xs[1], 120);
});
test('con números: a 5 m/s no alcanza al que va a 5 m/s; a 4 m/s, tampoco', () => {
  for (const v of [5, 4]) { const r = e('alcance', v, 100, 30); assert.equal(r.tClave, Infinity); assert.ok(!r.llego); }
  cerca(e('alcance', 5, 100, 20).xs[1] - e('alcance', 5, 100, 20).xs[0], 100);
});
test('ida y vuelta: a 10 m/s hasta 120 m, a los 14 s está en 100 m y recorrió 140 m; vuelve a los 24 s', () => {
  const r = e('vuelta', 10, 120, 14);
  cerca(r.xs[0], 100); cerca(r.recorrido, 140); cerca(r.tClave, 24); cerca(r.datos.moviles[0].vAhora, -10);
  const s = e('vuelta', 10, 120, 26); cerca(s.xs[0], 0); cerca(s.recorrido, 240); assert.ok(s.llego);
  cerca(e('vuelta', 4, 240, 30).xs[0], 120);   // no llega al mercado en 30 s
});
test('río: el bote avanza 8 m/s en el agua y la corriente lo lleva 2 m/s más; llega a 180 m a los 18 s', () => {
  const r = e('rio', 8, 180, 18);
  cerca(r.tClave, 18); cerca(r.xs[0], 180); cerca(r.xs[1], 36);
  const m = e('rio', 8, 180, 5); cerca(m.xs[0] - m.xs[1], 40);   // se aleja del tronco 8 m cada segundo
});
test('con números nadie se sale de la pista antes de tiempo: el tren saca la cola y el de atrás alcanza dentro del rango', () => {
  const r = e('tren', 16, 240, 21); cerca(r.tClave, 20.625); cerca(r.xs[0], 336); cerca(r.xs[1], 246);   // (240 + 90) / 16
  const a = e('alcance', 16, 200, 30); cerca(a.tClave, 200 / 11); cerca(a.xs[0], 480); cerca(a.xs[1], 350);
  for (const c of R.CASOS_2D) for (const v of [4, 10, 16]) for (const d of [80, 160, 240]) for (let t = 0; t <= 30; t += 1.5) assert.ok(!/NaN|undefined/.test(JSON.stringify(e(c, v, d, t).datos)), `${c} ${v} ${d} ${t}`);
});
