const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./geo-analitica-3d.js');
const M = require('../../analitica3d.js');
const todos = f => { for (const caso of M.CASOS) for (let x = 2; x <= 6; x++) for (let y = 1; y <= 4; y++) for (const mira of ['escena', 'plano']) f({ caso, x, y, mira }); };

test('el respaldo es un SVG sano con todos los rótulos del motor', () => todos(v => {
  const d = M.escena(Object.assign({ t: 0.4 }, v)).datos, s = P.dibujar(d);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify(v));
  for (const r of d.puntos.map(p => p.rotulo).concat(d.lineas.map(l => l.rotulo))) assert.ok(s.includes(r));
}));
test('el alt dice los números', () => {
  assert.match(P.alt(M.escena({ caso: 'dron', x: 2, y: 2 }).datos), /distancia es 5\./);
  assert.match(P.alt(M.escena({ caso: 'puente', x: 2, y: 3 }).datos), /M\(−1; 1\)/);
  assert.match(P.alt(M.escena({ caso: 'antena', x: 6, y: 3 }).datos), /a 6 del foco y a 6 de la directriz/);
});
test('la animación no rearma la escena y el presupuesto se cumple', () => todos(v => {
  const a = M.escena(Object.assign({ t: 0 }, v)).datos, b = M.escena(Object.assign({ t: 0.7 }, v)).datos;
  assert.equal(P.forma(a), P.forma(b));
  const total = P.mallas(a) + (v.caso === 'antena' ? 15 : 0);   // la parábola son 16 tramos
  assert.ok(total <= 60, `${v.caso}: ${total} mallas`);
}));
test('separar deja los rótulos sin pisarse y dentro del cuadro', () => {
  const c = [[100, 100], [102, 101], [110, 104], [100, 98], [2, 2]].map(([x, y]) => ({ x, y, w: 60, h: 18 })), q = P.separar(c, 328, 328);
  for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) assert.ok(Math.abs(q[i][0] - q[j][0]) >= 60 || Math.abs(q[i][1] - q[j][1]) >= 18);
  for (const [x, y] of q) assert.ok(x >= 30 && y >= 9);
});
test('girar conserva las distancias', () => {
  const a = P.girar([1, 2, 3], 35, 20), b = P.girar([-2, 0, 1], 35, 20);
  assert.ok(Math.abs(Math.hypot(...a.map((q, i) => q - b[i])) - Math.hypot(3, 2, 2)) < 1e-9);
});
