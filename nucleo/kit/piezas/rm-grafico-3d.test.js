// Pruebas de la pieza rm-grafico-3d: respaldo plano sano, colores, presupuesto y rótulos separados.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./rm-grafico-3d.js');
const G = require('../../graficos3d.js');
const todos = f => { for (const caso of G.CASOS) for (let u = 1; u <= 8; u++) for (const p of G.LUGARES) f(G.escena({ caso, u, p }).datos, `${caso} ${u} ${p}`); };

test('el respaldo es un SVG sano con todos sus rótulos, y la escena cabe en 60 mallas', () => todos((d, q) => {
  const s = P.dibujar(d);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), q);
  for (const r of d.rotulos) assert.ok(s.includes(`>${r.texto}<`), `${q}: ${r.texto}`);
  for (const c of d.cuerpos) assert.ok(c.color ? P.VAR[c.color] : P.OBJ[c.mat], `${q}: ${c.id} sin color`);
  assert.ok(d.cuerpos.filter(c => !/^copete/.test(c.id)).length + 1 <= 60, q);
}));
test('el alt dice los números del motor', () => {
  assert.match(P.alt(G.escena({ caso: 'pilas', u: 7, p: 'lejos' }).datos), /D, 6 kg; Tu pila, 7 kg/);
  assert.match(P.alt(G.escena({ caso: 'torta', u: 7, p: 'lejos' }).datos), /105°/);
  assert.match(P.alt(G.escena({ caso: 'cajas', u: 8, p: 'lejos' }).datos), /2 veces el de antes; el volumen de la caja, 8 veces/);
  assert.match(P.alt(G.escena({ caso: 'tabla', u: 7, p: 'lejos' }).datos), /mañana 14, tarde 12, general 26/);
});
test('separar aparta los rótulos que se pisan y los deja dentro del dibujo', () => {
  const cs = [0, 1, 2, 3, 4].map(i => ({ x: 100 + i * 5, y: 12 + i, w: 40, h: 18 })), y = P.separar(cs, 300);
  for (let a = 0; a < 5; a++) { assert.ok(y[a] >= 9 && y[a] <= 291); for (let b = a + 1; b < 5; b++) assert.ok(Math.abs(y[a] - y[b]) >= 18); }
  assert.deepEqual(P.separar([{ x: 0, y: 50, w: 20, h: 18 }, { x: 90, y: 50, w: 20, h: 18 }], 300), [50, 50]);
});
