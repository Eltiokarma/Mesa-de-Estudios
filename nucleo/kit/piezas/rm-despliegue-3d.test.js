// Pieza rm-despliegue-3d: respaldo sano, alt con los números del motor, la animación no rearma y presupuesto de mallas.
const test = require('node:test'), assert = require('node:assert/strict');
const P = require('./rm-despliegue-3d.js'), M = require('../../caminos3d.js');
test('respaldo sano y puro, con sus rótulos; forma fija y presupuesto', () => {
  for (const caso of M.CASOS) {
    const f0 = P.forma(M.escena({ caso, x: 3, u: 0 }).datos);
    for (const x of [0.5, 3, 4.5, 8]) for (const u of [0, 0.25, 0.5, 1]) {
      const d = M.escena({ caso, x, u }).datos, s = P.dibujar(d);
      assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${x} ${u}`);
      assert.equal(s, P.dibujar(d));
      for (const r of d.rotulos.filter(z => !z.oculto)) assert.ok(s.includes(r.texto));
      assert.equal(P.forma(d), f0); assert.ok(P.mallas(d) <= 60);
    }
  }
});
test('el alt dice los números del motor', () => {
  assert.match(P.alt(M.escena({ caso: 'cuarto', x: 3, u: 0 }).datos), /3 m.*10 m/);
  assert.match(P.alt(M.escena({ caso: 'lata', x: 4.5, u: 0 }).datos), /4,5 cm.*15 cm/);
  assert.match(P.alt(M.escena({ caso: 'caja', x: 3, u: 0 }).datos), /12 por 12 por 3 cm.*432/);
});
test('girar conserva las distancias', () => {
  const a = P.girar([1, 2, 3], 35, 20), b = P.girar([-2, 0.5, 1], 35, 20);
  assert.ok(Math.abs(Math.hypot(...a.map((v, i) => v - b[i])) - Math.hypot(3, 1.5, 2)) < 1e-9);
});
