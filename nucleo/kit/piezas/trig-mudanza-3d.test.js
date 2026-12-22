// Pruebas de la pieza trig-mudanza-3d: respaldo plano sano, movimiento sin rearmar, alt del motor y rótulos separados.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./trig-mudanza-3d.js');
const M = require('../../mudanza3d.js');
const GIROS = [[0, 0], [15, 20], [40, 50], [0, 50], [40, 0]];
const cada = f => { for (const caso of M.CASOS) for (const lado of M.LADOS) for (const [a, b] of GIROS) f(M.escena({ caso, lado, a, b }).datos, `${caso} ${lado} ${a} ${b}`); };

test('el respaldo es un SVG sano, con sus rótulos visibles y colores conocidos', () => cada((d, donde) => {
  const s = P.dibujar(d);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), donde);
  for (const r of d.rotulos.filter(x => !x.oculto)) assert.ok(s.includes(`>${r.texto}<`), `${donde}: ${r.texto}`);
  for (const c of d.cuerpos) assert.ok(c.color ? P.VAR[c.color] : c.mat === 'tinta' || P.OBJ[c.mat], `${donde}: ${c.id} sin color`);
}));
test('mover α o β no rearma la escena; cambiar de caso o de lado, sí', () => {
  cada(d => assert.equal(P.forma(d), P.forma(M.escena({ caso: d.caso.split('-')[0], lado: d.caso.split('-')[1], a: 10, b: 10 }).datos)));
  assert.equal(new Set(M.CASOS.flatMap(caso => M.LADOS.map(lado => P.forma(M.escena({ caso, lado, a: 10, b: 10 }).datos)))).size, 8);
});
test('el alt dice el resultado', () => {
  assert.match(P.alt(M.escena({ caso: 'volquete', lado: 'frente', a: 15, b: 30 }).datos), /14,1 cm/);
  assert.match(P.alt(M.escena({ caso: 'ropero', lado: 'costado', a: 30, b: 30 }).datos), /2,42 m del piso.*choca/);
});
test('una pared vista por detrás no se dibuja', () => {
  const d = M.escena({ caso: 'sofa', lado: 'frente', a: 10, b: 10 }).datos, atras = Object.assign({}, d, { vista: { giro: 170, inclinacion: 20 } });
  assert.ok(P.dibujar(d).includes(P.OBJ.muro + '"') && !P.dibujar(atras).includes(P.OBJ.muro + '"'));
});
test('separar deja los rótulos sin pisarse', () => {
  const cs = [0, 1, 2, 3].map(i => ({ x: 100 + i * 5, y: 50 + i, w: 40, h: 16 })), y = P.separar(cs);
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) assert.ok(Math.abs(y[a] - y[b]) >= 16);
  const z = P.separar([{ x: 50, y: 12, w: 40, h: 20 }, { x: 50, y: 10, w: 40, h: 20 }]);   // arriba no hay lugar: el segundo baja
  assert.ok(z.every(v => v >= 10) && Math.abs(z[0] - z[1]) >= 20);
});
