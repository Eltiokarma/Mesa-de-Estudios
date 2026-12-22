// Pruebas del motor de la mesa 3D de polígonos regulares. Los valores se calcularon a mano (triángulos notables).
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./poligonos3d.js');
const cerca = (a, b, e = 0.005) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const e = (caso, n, l, t = 0, k = 3) => M.escena({ caso, n, l, t, k });

test('radio y apotema de los notables', () => {
  cerca(M.radio(6, 2), 2); cerca(M.apotema(6, 2), 1.732);
  cerca(M.radio(4, 2), 1.4142); cerca(M.apotema(4, 2), 1);
  cerca(M.radio(3, 3), 1.7321); cerca(M.apotema(3, 3), 0.866);
  cerca(M.apotema(8, 2), 2.4142); cerca(M.radio(8, 2), 2.6131);
});
test('lápiz: el centro va de la apotema al radio y avanza un lado por cara', () => {
  cerca(e('lapiz', 6, 2, 0).altura, 1.732); cerca(e('lapiz', 6, 2, 1 / 6).altura, 2); cerca(e('lapiz', 6, 2, 1 / 3).altura, 1.732);
  cerca(M.rueda(6, 2, 1).x, 6); cerca(M.rueda(4, 2, 1 / 3).x, 2);
  // Ningún punto del lápiz se hunde en el papel, y siempre lo toca.
  for (const n of [3, 5, 6, 8]) for (let t = 0; t <= 1; t += 0.05) {
    const y = Math.min(...e('lapiz', n, 2, t).solidos.find(s => s.id === 'cuerpo').anillos.flat().map(p => p[1]));
    assert.ok(Math.abs(y) < 1e-9, `${n} ${t}: ${y}`);
  }
});
test('tuerca: la llave abre dos apotemas si n es par; si es impar no hay caras paralelas', () => {
  const h = e('tuerca', 6, 2); assert.ok(h.par); cerca(h.abertura, 3.4641);
  const c = e('tuerca', 5, 2); assert.ok(!c.par); cerca(c.abertura, 1.3764 + 1.7013);
});
test('glorieta: en la columna la distancia es el radio; en el medio del lado, la apotema; el área sale de los triángulos', () => {
  cerca(e('glorieta', 8, 2, 0).distancia, 2.6131); cerca(e('glorieta', 8, 2, 1 / 16).distancia, 2.4142);
  cerca(e('glorieta', 6, 2).area, 10.392); cerca(e('glorieta', 4, 3).area, 9);
});
test('losetas: encajan 6 triángulos, 4 cuadrados y 3 hexágonos; 3 pentágonos dejan 36°; 3 octógonos no caben', () => {
  for (const [n, k] of [[3, 6], [4, 4], [6, 3]]) { const r = e('losetas', n, 2, 1, k); cerca(r.hueco, 0); assert.ok(r.cabe && !r.cierra && !r.poliedro); }
  cerca(e('losetas', 5, 2).hueco, 36); assert.equal(e('losetas', 5, 2).poliedro, 'dodecaedro');
  const o = e('losetas', 8, 2); assert.ok(!o.cabe); assert.equal(o.puestas, 2);
});
test('losetas dobladas: conservan sus lados y completan el poliedro con sus aristas', () => {
  for (const [n, k, ar] of [[3, 3, 6], [3, 4, 12], [3, 5, 30], [4, 3, 12], [5, 3, 30]]) {
    const r = e('losetas', n, 2, 1, k);
    assert.equal(r.fantasma.length, ar, r.poliedro);
    for (const [p, q] of r.fantasma) cerca(D(p, q), 2, 1e-3);
    for (const t of [0, 0.4, 1]) for (const v of e('losetas', n, 2, t, k).vars.filter(x => x.id === 'l')) cerca(D(v.de, v.a), 2, 1e-6);
  }
});
test('las líneas dibujadas miden R, a y ℓ en todos los casos', () => {
  for (const caso of M.CASOS) for (const n of [3, 4, 5, 6, 7, 8]) for (const t of [0, 0.13, 0.5, 0.77, 1]) {
    const r = e(caso, n, 1.5, t), L = id => { const v = r.vars.find(x => x.id === id); return D(v.de, v.a); };
    cerca(L('R'), r.R, 1e-6); cerca(L('a'), r.a, 1e-6); cerca(L('l'), 1.5, 1e-6);
  }
});
