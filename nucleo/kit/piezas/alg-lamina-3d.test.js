// Pruebas de la pieza alg-lamina-3d: respaldo plano sano, presupuesto, giro igual al del motor y rótulos separados.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-lamina-3d.js');
const L = require('../../laminas3d.js');
const cada = fn => { for (const caso of L.CASOS) for (const mov of L.MOVS) for (const a of [-4, 0, 2]) for (const g of [0, 60, 90, 180]) fn({ caso, mov, a, g }); };

test('el respaldo es un SVG sano, con sus rótulos y colores conocidos', () => cada(v => {
  const d = L.escena(v).datos, s = P.dibujar(d);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify(v));
  for (const t of [d.rotP, d.rotQ, ...d.ejes].filter(Boolean)) assert.ok(s.includes(`>${t}<`), `${JSON.stringify(v)}: ${t}`);
  for (const c of d.maqueta.concat(d.figura)) assert.ok(c.color ? P.VAR[c.color] : P.OBJ[c.mat], `${c.tipo} ${c.mat} sin color`);
}));
test('cabe en 60 mallas: la maqueta, la figura y las 18 de la lámina, los puntos y el eje', () => cada(v => {
  const d = L.escena(v).datos; assert.ok(d.maqueta.length + d.figura.length + 18 <= 60, `${v.caso}: ${d.maqueta.length + d.figura.length}`);
}));
test('la lámina gira como dice el motor: el punto dibujado en ella llega a donde el motor lo pone', () => cada(v => {
  const d = L.escena(v).datos; P.girar(d.P, d.eje, d.angulo).forEach((x, i) => assert.ok(Math.abs(x - d.p[i]) < 1e-5, JSON.stringify(v)));
}));
test('mientras gira la lámina la escena no se rearma; al cambiar la curva, el movimiento o el punto, sí', () => {
  const F = v => P.forma(L.escena(Object.assign({ caso: 'puente', mov: 'eje-y', a: 2, g: 0 }, v)).datos);
  assert.equal(F({ g: 135 }), F({}));
  for (const v of [{ caso: 'termo' }, { mov: 'recta' }, { a: 4 }]) assert.notEqual(F(v), F({}));
});
test('el alt dice el resultado del motor', () => {
  assert.match(P.alt(L.escena({ caso: 'puente', mov: 'eje-y', a: 2, g: 180 }).datos), /calza con la turquesa\. El punto \(2; −1\) va a \(−2; −1\)/);
  assert.match(P.alt(L.escena({ caso: 'rieles', mov: 'recta', a: 2, g: 180 }).datos), /no calza con la turquesa y no es función/);
});
test('separar deja los rótulos sin pisarse y dentro del alto', () => {
  const cs = [0, 1, 2, 3, 4].map(i => ({ x: 100 + i * 5, y: 180 + i, w: 40, h: 16 })), y = P.separar(cs, 200);
  for (let a = 0; a < 5; a++) { assert.ok(y[a] >= 8 && y[a] <= 192, `${y}`); for (let b = a + 1; b < 5; b++) assert.ok(Math.abs(y[a] - y[b]) >= 16, `${y}`); }
});
