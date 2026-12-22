// Pruebas de nucleo/organica3d.js: los valores esperados se escribieron a mano (fórmulas contadas en papel, y distancias
// por ley de cosenos con las longitudes y ángulos de tabla), no con el mismo código.
const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('./organica3d.js');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cerca = (x, y, e = 0.01) => assert.ok(Math.abs(x - y) < e, `${x} ≠ ${y}`);

test('cada sustancia tiene la familia, la fórmula y el grupo de su libro', () => {
  const ESPERADO = {
    alcohol: ['alcohol', 'C₂H₆O', 'etanol', 2, null], vinagre: ['acido', 'C₂H₄O₂', 'ácido etanoico', 4, 'plano'],
    quitaesmalte: ['cetona', 'C₃H₆O', 'propanona', 2, 'plano'], platano: ['ester', 'C₇H₁₄O₂', 'etanoato de 3-metilbutilo', 3, 'plano'],
    pescado: ['amina', 'C₃H₉N', 'N,N-dimetilmetanamina', 1, 'piramide'], naranja: ['aldehido', 'C₈H₁₆O', 'octanal', 3, 'plano'],
  };
  assert.deepEqual(O.CASOS, Object.keys(ESPERADO));
  for (const [caso, [fam, formula, nombre, n, forma]] of Object.entries(ESPERADO)) {
    const m = O.molecula(caso);
    assert.deepEqual([m.familia, m.formula, m.nombre, m.grupo.length, m.forma], [fam, formula, nombre, n, forma], caso);
  }
});

test('longitudes y ángulos: distancias calculadas a mano', () => {
  const e = O.estructura('CCO').at.map(a => a.p);
  cerca(dist(e[0], e[1]), 1.53); cerca(dist(e[1], e[2]), 1.43);
  cerca(dist(e[0], e[2]), 2.418);                    // √(1,53² + 1,43² − 2·1,53·1,43·cos 109,5°)
  const c = O.estructura('CC(=O)C').at.map(a => a.p);
  cerca(dist(c[0], c[3]), 2.615);                    // 1,51 · √3 (120°)
  cerca(dist(c[0], c[2]), 2.360);                    // √(1,51² + 1,21² + 1,51·1,21)
  const n = O.estructura('CN(C)C');
  for (const [a, b] of [[0, 2], [0, 3]]) cerca(dist(n.at[a].p, n.at[b].p), 2.422);  // 2 · 1,47 · sen 55,45°
  assert.ok(O.alturaCentral(n, 1) > 0.4 && O.alturaCentral(n, 1) < 0.5, 'el N queda unos 0,45 Å sobre sus tres C');
});

test('ningún par de átomos no enlazados se encima', () => {
  for (const s of Object.values(O.SUSTANCIAS)) {
    const e = O.estructura(s.smiles), unidos = new Set(e.en.flatMap(q => [`${q.a}-${q.b}`, `${q.b}-${q.a}`]));
    assert.ok(e.at.every(a => a.p.every(Number.isFinite)));
    e.at.forEach((a, i) => e.at.forEach((b, j) => { if (j > i && !unidos.has(`${i}-${j}`)) assert.ok(dist(a.p, b.p) > 1.5, `${s.smiles} ${i}-${j}: ${dist(a.p, b.p)}`); }));
  }
});

test('ocultar los H de la cadena deja el grupo completo', () => {
  const nAt = (caso, h) => O.escena({ caso, h }).datos.atomos.length;
  assert.deepEqual([nAt('alcohol', 'si'), nAt('alcohol', 'no')], [9, 4]);      // C, C, O y el H del OH
  assert.deepEqual([nAt('naranja', 'si'), nAt('naranja', 'no')], [25, 10]);    // 8 C, O y el H del CHO
  assert.deepEqual([nAt('pescado', 'si'), nAt('pescado', 'no')], [13, 4]);
});

test('el aroma se repite sin salto: t = 0 y t = 1 dan la misma figura', () => {
  for (const caso of O.CASOS) {
    const a = O.escena({ caso, t: 0 }).datos.aroma, b = O.escena({ caso, t: 1 }).datos.aroma;
    a.forEach((q, i) => { q.p.forEach((x, k) => cerca(x, b[i].p[k], 1e-6)); cerca(q.tam, b[i].tam, 1e-3); });
  }
});
