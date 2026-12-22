// Pruebas de la pieza ari-conjuntos-3d: respaldo plano sano, presupuesto, animación sin rearmar y rótulos separados.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./ari-conjuntos-3d.js');
const C = require('../../conjuntos3d.js');
const TODAS = C.CASOS.flatMap(caso => [1, 2, 3].flatMap(k => [0, 0.5, 1].flatMap(s => [0, 0.4, 1].map(t => ({ caso, k, s, t })))));

test('el respaldo es un SVG sano, con sus rótulos, y cabe en el presupuesto', () => {
  for (const v of TODAS) {
    const d = C.escena(v).datos, s = P.dibujar(d), donde = JSON.stringify(v);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), donde);
    for (const r of d.rotulos) assert.ok(s.includes(`>${r.texto}<`), `${donde}: ${r.texto}`);
    for (const c of d.cuerpos) assert.ok(c.color ? P.VAR[c.color] : P.OBJ[c.mat], `${c.id} sin color`);
    assert.ok(Object.keys(P.grupos(d)).length <= 10, donde);
    assert.ok(P.triangulos(d) <= 20000, `${donde}: ${P.triangulos(d)}`);
  }
});
test('el recorrido y la separación no rearman la escena; otro caso u otra cantidad, sí', () => {
  for (const v of TODAS) assert.equal(P.forma(C.escena(v).datos), P.forma(C.escena({ ...v, s: 0, t: 0 }).datos), JSON.stringify(v));
  assert.notEqual(P.forma(C.escena({ caso: 'edificio', k: 2 }).datos), P.forma(C.escena({ caso: 'edificio', k: 3 }).datos));
});
test('el alt dice lo que cuenta el motor', () => {
  assert.match(P.alt(C.escena({ caso: 'loncheras', k: 3, t: 0 }).datos), /8 loncheras.*lleva nada/);
  assert.match(P.alt(C.escena({ caso: 'edificio', k: 3, t: 1 }).datos), /18 departamentos.*parte de atrás/);
  assert.match(P.alt(C.escena({ caso: 'talleres', k: 3, t: 0 }).datos), /Fichas en cada una: 5, 4, 4\. Rosa tiene 1/);
  assert.match(P.alt(C.escena({ caso: 'cajas', k: 2, t: 0 }).datos), /caja A tiene 2 elementos/);
});
test('separar deja los rótulos sin pisarse y dentro del lienzo; el primero no se mueve', () => {
  const cs = [0, 1, 2, 3].map(i => ({ x: 100 + i * 5, y: 180 - i, w: 40, h: 16 })), y = P.separar(cs, 200);
  assert.equal(y[0], 180);
  for (let a = 0; a < 4; a++) { assert.ok(y[a] >= 8 && y[a] <= 192); for (let b = a + 1; b < 4; b++) assert.ok(Math.abs(y[a] - y[b]) >= 16); }
});
