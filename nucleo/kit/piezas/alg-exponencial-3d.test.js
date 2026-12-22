// Pieza alg-exponencial-3d: el respaldo y el alt muestran lo que da el motor, y la animación no rearma la escena.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-exponencial-3d.js');
const E = require('../../exponencial3d.js');
test('respaldo sano y puro, con los rótulos del motor', () => {
  for (const caso of E.CASOS) for (const b of [0.5, 0.8]) for (let n = 0; n <= 7; n += 0.5) {
    const d = E.escena({ caso, b, n }), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${b} ${n}`);
    assert.equal(s, P.dibujar(d)); assert.ok(s.includes(P.rotY(d)) && s.includes(P.rotN(d)));
  }
});
test('el alt dice los números', () => {
  assert.match(P.alt(E.escena({ caso: 'papel', b: 0.5, n: 4 })), /4 veces.*16 capas/);
  assert.match(P.alt(E.escena({ caso: 'tablero', b: 0.5, n: 6 })), /64 granos/);
  assert.match(P.alt(E.escena({ caso: 'pelota', b: 0.5, n: 2 })), /2 botes.*0,5 m/);
  assert.match(P.alt(E.escena({ caso: 'cafe', b: 0.5, n: 1 })), /10 minutos.*50 °C, 30 °C/);
});
test('mientras avanzan los pasos, la forma no cambia', () => {
  for (const caso of E.CASOS) { const f0 = P.forma(E.escena({ caso, b: 0.7, n: 0 })); for (let n = 0; n <= 7; n += 0.1) assert.equal(P.forma(E.escena({ caso, b: 0.7, n })), f0); }
});
