const test = require('node:test'), assert = require('node:assert/strict');
const M = require('../../arreglos3d.js'), P = require('./rm-arreglo-3d.js');
const V = [{ A: 8, B: 6, C: 3 }, { A: 1, B: 1, C: 1 }, { A: 9, B: 9, C: 9 }, { A: 3, B: 2, C: 7 }];
test('el respaldo plano escribe todos los números y todas las sumas', () => {
  for (const caso of M.CASOS) for (const v of V) {
    const d = M.escena({ caso, ...v }), s = P.dibujar(d), r = M.evaluar({ caso, ...v });
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), caso);
    for (const b of d.bolas) assert.ok(s.includes(`>${b.texto}<`), `${caso}: ${b.texto}`);
    for (const x of r.sumas) assert.match(s.split('Sumas:')[1], new RegExp(`\\b${x}\\b`));
  }
});
test('el alt dice los números y las sumas del motor', () => {
  // Cubo resuelto a mano: cada cara suma 18.
  assert.match(P.alt(M.escena({ caso: 'cubo', A: 3, B: 2, C: 7 })), /6 caras suman 18, 18, 18, 18, 18 y 18/);
  assert.match(P.alt(M.escena({ caso: 'melones', A: 4, B: 5, C: 7 })), /suman 9, 7, 13 y 29/);
});
test('cambiar un número no rearma la escena; cambiar de caso, sí', () => {
  const f = (caso, v) => P.forma(M.escena({ caso, ...v }));
  for (const caso of M.CASOS) assert.equal(f(caso, V[0]), f(caso, V[1]));
  assert.equal(new Set(M.CASOS.map(c => f(c, V[0]))).size, 5);
});
test('girar no cambia los tamaños y los palos unen puntos de la figura', () => {
  const p = [1, 2, 3], q = P.girar(p, 37, -52); assert.ok(Math.abs(Math.hypot(...p) - Math.hypot(...q)) < 1e-9);
  assert.deepEqual(M.CASOS.map(caso => P.palos(M.escena({ caso, ...V[0] })).length), [12, 0, 3, 0, 12]);
});
test('separar deja los rótulos sin pisarse', () => {
  const cs = [0, 1, 2, 3].map(i => ({ x: 100 + i * 5, y: 50 + i, w: 40, h: 16 })), y = P.separar(cs);
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) assert.ok(Math.abs(y[a] - y[b]) >= 16);
});
