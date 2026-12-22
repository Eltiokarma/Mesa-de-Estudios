// Motor de la mesa rm-despliegue-3d. Los valores esperados se calcularon a mano.
const test = require('node:test'), assert = require('node:assert/strict');
const M = require('./caminos3d.js');
const cerca = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const largo = p => p.slice(1).reduce((s, q, i) => s + Math.hypot(...q.map((v, e) => v - p[i][e])), 0);

test('valores a mano: cuarto 10 m, lata 15 cm, caja 432 cm³', () => {
  cerca(M.valor('cuarto', 3), 10);           // √(8² + 6²)
  cerca(M.valor('lata', 4.5), 15);           // √(12² + 9²)
  cerca(M.valor('caja', 3), 432);            // 3 · 12 · 12
  cerca(M.valor('caja', 1), 256); cerca(M.valor('caja', 6), 216); cerca(M.valor('caja', 2.5), 422.5);
  cerca(M.valor('lata', 8), 10 + Math.sqrt(37)); // √(6² + 8²) + √(6² + 1²)
  assert.deepEqual(M.OPTIMO, { cuarto: 3, lata: 4.5, caja: 3 });
});
test('desplegar no estira: el camino dibujado mide lo mismo con cualquier u', () => {
  for (const x of [0.5, 3, 8]) {
    for (const u of [0, 0.3, 0.7, 1]) {
      const c = M.escena({ caso: 'cuarto', x, u }).datos.lineas[0].puntos, l = M.escena({ caso: 'lata', x, u }).datos.lineas[0].puntos;
      cerca(largo(c), M.valor('cuarto', x), 0.15); cerca(largo(l), M.valor('lata', x), 0.79);  // va 0,25 cm por fuera: a lo más 12 · 0,25 ÷ 3,82 = 0,785 cm de más
    }
    cerca(largo(M.escena({ caso: 'lata', x, u: 1 }).datos.lineas[0].puntos), M.valor('lata', x), 1e-9);
  }
});
test('desplegado, el camino más corto es una recta', () => {
  for (const caso of ['cuarto', 'lata']) {
    const p = M.escena({ caso, x: M.OPTIMO[caso], u: 1 }).datos.lineas[0].puntos;
    cerca(largo(p), Math.hypot(...p[0].map((v, e) => v - p[p.length - 1][e])), 1e-6);
  }
});
test('la caja armada tiene sus lados de alto x y la base de 18 − 2x', () => {
  const s = M.escena({ caso: 'caja', x: 4, u: 0 }).datos.superficies, lado = s[1].puntos;
  cerca(lado[1][0][1] - lado[0][0][1], 4); cerca(s[0].puntos[0][1][0] - s[0].puntos[0][0][0], 10);
});
