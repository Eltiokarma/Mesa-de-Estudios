// Pruebas de nucleo/mruv3d.js: los valores están calculados a mano (g = 10 m/s²; en la Luna, 1,6 m/s²).
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./mruv3d.js');
const ok = (x, y, q) => assert.ok(Math.abs(x - y) < 1e-6, `${q || ''}: ${x} ≠ ${y}`);
const e = (caso, op, t, dt = 0.2) => D.escena({ caso, op, t, dt });

test('tiempos, recorridos y rapideces finales, a mano', () => {
  // [caso, op, tFin, largo, v al final]
  for (const [c, o, tf, l, v] of [['balcon', 'a', 0.8, 3.2, 8], ['balcon', 'b', 1, 5, 10], ['balcon', 'c', 1.2, 7.2, 12],
    ['pelota', 'a', 0.8, 0.8, -4], ['pelota', 'b', 1.2, 1.8, -6], ['pelota', 'c', 1.6, 3.2, -8],
    ['pozo', 'a', Math.sqrt(2.4), 12, Math.sqrt(240)], ['pozo', 'b', 1.2, 12, 16], ['pozo', 'c', 1, 12, 17],
    ['luna', 'a', 1, 0.8, 1.6], ['luna', 'b', 1.5, 1.8, 2.4], ['luna', 'c', 2, 3.2, 3.2],
    ['auto', 'a', 1.6, 6.4, 0], ['auto', 'b', 2, 10, 0], ['auto', 'c', 2.4, 14.4, 0]]) {
    const r = e(c, o, 9);
    ok(r.tFin, tf, `${c} ${o} tFin`); ok(r.largo, l, `${c} ${o} largo`); ok(r.v, v, `${c} ${o} v`); assert.ok(r.quieto);
  }
});
test('a mitad de camino', () => {
  ok(e('balcon', 'b', 0.6).s, 1.8); ok(e('balcon', 'b', 0.6).v, 6);
  ok(e('pelota', 'c', 0.8).v, 0); ok(e('pelota', 'c', 0.8).s, 3.2);
  ok(e('auto', 'c', 1).s, 9.5); ok(e('auto', 'c', 1).v, 7); ok(e('auto', 'c', 1).a, -5);
});
test('las fotos van a intervalos iguales, sobre la trayectoria y apartadas según su instante', () => {
  const r = e('balcon', 'b', 0.6), q = r.fotos;
  assert.equal(q.length, 6); assert.equal(q.filter(x => x.vista).length, 4);
  [0, 0.2, 0.8, 1.8, 3.2, 5].forEach((s, i) => ok(q[i].s, s, `foto ${i}`));
  for (let i = 1; i < q.length; i++) { ok(q[i].en[2] - q[i - 1].en[2], 0.2 * D.K_T); ok(q[i].en[0], q[0].en[0]); }
  ok(q[3].en[1], r.datos.en[1], 'la foto de ahora está a la altura del cuerpo');
});
test('la pelota no dibuja a (la pregunta la Predice) y los demás sí', () => {
  for (const c of D.CASOS) assert.equal(e(c, 'b', 0.4).datos.flechas.some(x => x.id === 'a'), c !== 'pelota');
});
