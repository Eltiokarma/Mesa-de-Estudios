// Pruebas de la pieza rm-recreativos-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./rm-recreativos-3d.js');
const M = require('../../recreativos3d.js');
const datos = (caso, n, t) => M.escena({ caso, n, t }).datos;

test('el respaldo es sano y puro, y muestra cada rótulo visible', () => {
  for (const caso of M.CASOS) for (let n = 1; n <= 6; n++) for (let t = 0; t <= 12; t += 0.75) {
    const d = datos(caso, n, t), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${n} ${t}`);
    assert.equal(s, P.dibujar(d));
    for (const r of d.rotulos.filter(x => !x.oculto)) assert.ok(s.includes(`>${r.texto}<`), `${caso}: ${r.texto}`);
  }
});
test('el dado dibujado es el del motor: cada cara lleva sus puntos y su dirección', () => {
  for (let k = 1; k <= 6; k++) { assert.equal(P.PUNTOS[k].length, k); assert.deepEqual(P.CARAS[k][0], M.NORMAL[k]); }
});
test('el alt dice los números del motor', () => {
  assert.match(P.alt(datos('torre', 5, 0)), /5 arriba.*23 puntos/);
  assert.match(P.alt(datos('rincon', 1, 0)), /mesa con el 6.*el 5 y el 3.*7 puntos/);
  assert.match(P.alt(datos('rueda', 1, 4)), /4 vuelcos, arriba está el 3/);
  assert.match(P.alt(datos('cerillas', 1, 6)), /Seis cerillas/);
});
test('girar conserva las distancias', () => {
  const a = P.girar([1, 2, 3], 35, 20), b = P.girar([-2, 0, 1], 35, 20);
  assert.ok(Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - Math.sqrt(17)) < 1e-9);
});
test('el avance solo mueve y el presupuesto de mallas se cumple', () => {
  for (const caso of M.CASOS) { const f = P.forma(datos(caso, 5, 0)); for (let t = 0; t <= 12; t += 0.25) assert.equal(P.forma(datos(caso, 5, t)), f, `${caso} ${t}`); assert.ok(P.mallas(datos(caso, 5, 0)) <= 60); }
});
