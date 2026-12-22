// Pruebas de la pieza rm-rutas-3d: respaldo sano, alt con los números del motor, forma estable y rótulos sin pisarse.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./rm-rutas-3d.js');
const R = require('../../rutas3d.js');
const VISTAS = ['maqueta', 'mapa', 'viaje'];

test('el respaldo es un SVG sano y puro, con los cuatro rumbos', () => {
  for (const caso of R.CASOS) for (const vista of VISTAS) for (const t of [0, 0.3, 0.6, 1]) for (const k of [0, 3]) {
    const d = R.escena({ caso, vista, t, k, e: 3, n: 2 }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${vista} ${t}`);
    assert.equal(s, P.dibujar(d));
    for (const r of 'NSEO') assert.ok(s.includes(`>${r}</text>`));
  }
});
test('el alt dice el recorrido y la distancia', () => {
  assert.match(P.alt(R.escena({ caso: 'barco', e: 4, n: 3, k: 0, t: 1 }).datos), /4 al este, 3 al sur.*Camino de 7 km; termina a 5/);
  assert.match(P.alt(R.escena({ caso: 'sombra', t: 0.5 }).datos), /12 horas.*0,33 m.*sur/);
});
test('mientras corre el tiempo la forma no cambia', () => {
  for (const caso of R.CASOS) for (const vista of VISTAS) {
    const f = t => P.forma(R.escena({ caso, vista, t, e: 3, n: 2, k: 1 }).datos);
    for (const t of [0.1, 0.5, 0.9, 1]) assert.equal(f(t), f(0));
  }
});
test('separar deja los rótulos sin pisarse', () => {
  const c = [0, 5, 8, 90].map(x => ({ x, y: 50, w: 30, h: 20 })), y = P.separar(c);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(Math.abs(c[i].x - c[j].x) >= 30 || Math.abs(y[i] - y[j]) >= 20);
});
