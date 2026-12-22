// Pruebas de la pieza arit-estadistica-3d: respaldo plano sano, presupuesto, animación sin rearmar y rótulos separados.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./arit-estadistica-3d.js');
const E = require('../../estadistica3d.js');
const TS = [0, 0.1, 0.3, 0.5, 0.8, 1];

test('el respaldo es un SVG sano, con sus rótulos visibles, y cabe en 60 mallas', () => {
  for (const caso of E.CASOS) for (const u of [1, 4, 6, 9, 10]) for (const t of TS) {
    const d = E.escena({ caso, u, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${u} ${t}`);
    for (const r of d.rotulos.filter(x => !x.oculto)) assert.ok(s.includes(`>${r.texto}<`), `${caso}: ${r.texto}`);
    for (const c of d.cuerpos) assert.ok(c.color ? P.VAR[c.color] : P.OBJ[c.mat], `${c.id} sin color`);
    assert.ok(d.cuerpos.length <= 60, `${caso}: ${d.cuerpos.length}`);
  }
});
test('mientras corre t la escena no se rearma', () => {
  for (const caso of E.CASOS) for (const u of [2, 6]) for (const t of TS) assert.equal(P.forma(E.escena({ caso, u, t }).datos), P.forma(E.escena({ caso, u, t: 0 }).datos));
});
test('el alt dice el resultado del motor', () => {
  assert.match(P.alt(E.escena({ caso: 'agua', u: 6, t: 1 }).datos), /parejo en 5 cm/);
  assert.match(P.alt(E.escena({ caso: 'plantas', u: 10, t: 1 }).datos), /centro mide 4 cm/);
  assert.match(P.alt(E.escena({ caso: 'zapatos', u: 9, t: 1 }).datos), /34 y 39/);
  assert.match(P.alt(E.escena({ caso: 'salones', u: 5, t: 1 }).datos), /0,63 en A y 3,16 en B/);
});
test('separar deja los rótulos sin pisarse', () => {
  const cs = [0, 1, 2, 3].map(i => ({ x: 100 + i * 5, y: 50 + i, w: 40, h: 16 })), y = P.separar(cs);
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) assert.ok(Math.abs(y[a] - y[b]) >= 16);
});
