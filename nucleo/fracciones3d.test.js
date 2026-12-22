// Valores hechos a mano: 2/3 de 3/4 = 1/2; 2/5 de 3/5 = 6/25; de 3/4 se pasan 2/3 y queda 1/4.
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./fracciones3d.js');
const cerca = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, `${x} ≠ ${y}`);

test('la parte de la parte y lo que queda, contra valores a mano', () => {
  for (const [p, q, parte, queda] of [['3/4', '2/3', [1, 2], [1, 4]], ['3/5', '2/5', [6, 25], [9, 25]], ['1/2', '1/2', [1, 4], [1, 4]], ['2/3', '3/4', [1, 2], [1, 6]]]) {
    const r = F.cuenta({ p, q }); assert.deepEqual(r.parte, parte); assert.deepEqual(r.queda, queda);
  }
});
test('torta y queso: los trozos llenan el entero y los tomados son a × c', () => {
  const t = F.escena({ caso: 'torta', p: '3/4', q: '2/3', t: 0 }).datos.celdas;
  assert.equal(t.length, 12); assert.equal(t.filter(c => c.nivel === 2).length, 6); assert.equal(t.filter(c => c.nivel === 1).length, 3);
  cerca(t.reduce((s, c) => s + c.tam[0] * c.tam[1] * c.tam[2], 0), 3.6 * 2.6 * 0.75);
  const q = F.escena({ caso: 'queso', p: '3/5', q: '2/5', t: 1 }).datos.celdas;
  assert.equal(q.length, 25); assert.equal(q.filter(c => c.nivel === 2).length, 6);
  cerca(q.reduce((s, c) => s + (c.a1 - c.a0) / 2 * c.r ** 2 * c.alto, 0), Math.PI * 1.6 ** 2 * 1.5);
});
test('tanque: el agua que sale de uno entra en el otro', () => {
  const g = t => F.escena({ caso: 'tanque', p: '3/4', q: '2/3', t }).datos.tanque;
  cerca(g(0).n1, 0); cerca(g(0.4).n1, 0.75); cerca(g(1).n1, 0.25); cerca(g(1).n2, 0.5);
  for (const t of [0.5, 0.6, 0.7]) cerca(g(t).n1 + g(t).n2, 0.75);
});
test('pelota: parte de 3, toca el suelo, sube a 2 y termina en 1', () => {
  const y = t => F.pelota(2 / 3, 1 / 2, t).y, tot = 1 + 2 * Math.sqrt(2 / 3) + Math.sqrt(1 / 3);
  cerca(y(0), 3); cerca(y(1 / tot), 0); cerca(y((1 + Math.sqrt(2 / 3)) / tot), 2); cerca(y(1), 1);
  let ant = F.pelota(2 / 3, 1 / 2, 0);
  for (let i = 1; i <= 400; i++) { const e = F.pelota(2 / 3, 1 / 2, i / 400); assert.ok(e.y > -1e-9 && Math.abs(e.x - ant.x) < 0.05, `salto en ${i}`); ant = e; }
});
