// Pruebas de la pieza alg-complejos-3d (docs/3d.md §2): respaldo sano, alt con los números del motor, forma fija y presupuesto.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-complejos-3d.js');
const C = require('../../complejos3d.js');

test('respaldo sano, forma fija en el tiempo y presupuesto de mallas', () => {
  for (const caso of C.CASOS) for (const a of [-3, 0, 2]) for (const b of [1, 2, 3]) {
    const f0 = P.forma(C.escena({ caso, a, b, t: 0 }).datos), n0 = C.escena({ caso, a, b, t: 0 }).datos.objetos.length;
    for (const t of [0, 1.3, 4, 8]) {
      const d = C.escena({ caso, a, b, t }).datos, s = P.dibujar(d);
      assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${a} ${b} ${t}`);
      assert.equal(P.forma(d), f0); assert.equal(d.objetos.length, n0);
      assert.ok(P.mallas(d) <= 60, `${caso}: ${P.mallas(d)}`);
      for (const f of d.flechas.filter(x => !x.oculta)) assert.ok(s.includes(f.rotulo));
    }
  }
});
test('el alt dice los números del motor', () => {
  assert.match(P.alt(C.escena({ caso: 'escalera', a: 2, b: 1, t: 1 }).datos), /piso 1 apunta a −1 \+ 2i/);
  assert.match(P.alt(C.escena({ caso: 'patio', a: 1, b: 2, t: 8 }).datos), /terminan en 3, a 3 del origen/);
});
test('girar conserva distancias y separar deja libres los rótulos', () => {
  const p = [1, 2, 3], q = P.girar(p, 70, 25);
  assert.ok(Math.abs(Math.hypot(...p) - Math.hypot(...q)) < 1e-9);
  const y = P.separar([{ x: 50, y: 50, w: 40, h: 20 }, { x: 55, y: 52, w: 40, h: 20 }]);
  assert.ok(Math.abs(y[0] - y[1]) >= 21);
});
