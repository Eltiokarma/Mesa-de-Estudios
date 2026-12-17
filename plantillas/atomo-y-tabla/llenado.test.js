// Pruebas del llenado electrón por electrón (motor.js: llenado, llenadoHasta, radioMedio), para la mesa 3D «El átomo
// por dentro» de quimica.estructura-atomica (Mesa 2.0, 17 dic 2026). Las configuraciones esperadas van escritas a mano
// (tabla de estado fundamental de NIST, Atomic Spectra Database; OpenStax Chemistry 2e §6.4), no salen del motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./motor.js');

// Especie → [configuración completa, electrones desapareados], escritas aparte.
const TABLA = {
  H: ['1s1', 1], He: ['1s2', 0], C: ['1s2 2s2 2p2', 2], N: ['1s2 2s2 2p3', 3], O: ['1s2 2s2 2p4', 2], Ne: ['1s2 2s2 2p6', 0],
  Na: ['1s2 2s2 2p6 3s1', 1], Cl: ['1s2 2s2 2p6 3s2 3p5', 1], 'Cl-': ['1s2 2s2 2p6 3s2 3p6', 0], 'Na+': ['1s2 2s2 2p6', 0],
  'O2-': ['1s2 2s2 2p6', 0], K: ['1s2 2s2 2p6 3s2 3p6 4s1', 1], Fe: ['1s2 2s2 2p6 3s2 3p6 4s2 3d6', 4],
  'Fe2+': ['1s2 2s2 2p6 3s2 3p6 3d6', 4], 'Fe3+': ['1s2 2s2 2p6 3s2 3p6 3d5', 5], Cr: ['1s2 2s2 2p6 3s2 3p6 4s1 3d5', 6],
  'Zn2+': ['1s2 2s2 2p6 3s2 3p6 3d10', 0],
};

test('al terminar el llenado queda la configuración de la tabla y sus desapareados', () => {
  for (const [x, [conf, d]] of Object.entries(TABLA)) {
    const L = M.llenado(x), f = M.llenadoHasta(x, 0, L.pasos);
    assert.equal(f.texto, conf, x);
    assert.equal(f.desapareados, d, x);
    const sp = M.especie(x);
    assert.equal(f.electrones.length, sp.Z - sp.carga, x);
    assert.equal(L.pasos, L.entran.length + L.salen.length, x);
  }
});

test('entran Z electrones (más los del anión) y salen los del catión; nunca dos con los mismos cuatro números', () => {
  for (const x of Object.keys(TABLA)) {
    const L = M.llenado(x), sp = M.especie(x);
    assert.equal(L.entran.length, sp.Z + Math.max(0, -sp.carga), x);
    assert.equal(L.salen.length, Math.max(0, sp.carga), x);
    for (let k = 0; k <= L.pasos; k++) {
      const h = M.llenadoHasta(x, 0, k), claves = h.electrones.map(e => `${e.n},${e.l},${e.ml},${e.ms}`);
      assert.equal(new Set(claves).size, claves.length, `${x}, paso ${k}: Pauli`);
      for (const e of h.electrones) assert.ok(e.l < e.n && Math.abs(e.ml) <= e.l && Math.abs(e.ms) === 0.5, `${x}: ${JSON.stringify(e)}`);
    }
  }
});

test('el orden: 4s antes que 3d al entrar; en el Fe³⁺ salen los dos 4s y después un 3d', () => {
  const fe = M.llenado('Fe').entran.map(e => e.subcapa);
  assert.deepEqual([...new Set(fe)], ['1s', '2s', '2p', '3s', '3p', '4s', '3d']);
  assert.deepEqual(M.llenado('Fe3+').salen.map(e => e.subcapa), ['4s', '4s', '3d']);
  const f = M.llenadoHasta('Fe3+', 0, 27);
  assert.equal(f.ultimo.tipo, 'sale');
  assert.equal(f.abreviada, '[Ar] 4s1 3d6');
});

test('Hund: los tres primeros 2p del oxígeno van solos, uno por orbital, y el cuarto se aparea', () => {
  const p = M.llenado('O').entran.filter(e => e.subcapa === '2p');
  assert.deepEqual(p.map(e => [e.ml, e.ms]), [[-1, 0.5], [0, 0.5], [1, 0.5], [-1, -0.5]]);
  const h = M.llenadoHasta('O', 0, 7);
  assert.equal(h.desapareados, 3);
  assert.equal(M.llenadoHasta('O', 0, 8).ultimo.ms, -0.5);
});

test('paso fuera de rango: se ajusta a 0 o al final', () => {
  assert.equal(M.llenadoHasta('C', 0, -3).electrones.length, 0);
  assert.equal(M.llenadoHasta('C', 0, 99).electrones.length, 6);
  assert.equal(M.llenadoHasta('C', 0, 0).ultimo, null);
});

test('radioMedio: la fórmula ⟨r⟩ = (3n² − l(l + 1)) / 2 coincide con la integral de las funciones radiales', () => {
  // ⟨r⟩ = ∫ (1 − P(dentro de r)) dr, con P de dentroDe (Simpson sobre R²r²); trapecios de 0 a 70 a₀.
  for (const [n, l] of [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2]]) {
    const h = 0.1; let s = 0;
    for (let r = 0; r < 70; r += h) s += h * ((1 - M.dentroDe(n, l, r, 600)) + (1 - M.dentroDe(n, l, r + h, 600))) / 2;
    assert.ok(Math.abs(s - M.radioMedio(n, l)) < 0.01, `n = ${n}, l = ${l}: ${s}`);
  }
  // Dentro de una capa, el d más cerca que el p, y el p más cerca que el s.
  assert.ok(M.radioMedio(3, 2) < M.radioMedio(3, 1) && M.radioMedio(3, 1) < M.radioMedio(3, 0));
});
