// Pruebas de nucleo/disoluciones3d.js (Mesa 6, 17 dic 2026): «El banco del laboratorio» de quimica.soluciones.
// Los valores esperados se escriben a mano, sin pasar por el motor: masas molares de academia (CuSO₄ = 63,5 + 32 + 4·16 =
// 159,5; NaCl = 23 + 35,5 = 58,5; C₁₂H₂₂O₁₁ = 12·12 + 22 + 11·16 = 342; KNO₃ = 39 + 14 + 48 = 101), n = m / M, C = n / V
// con V en litros, la dilución contando moles antes y después, la mezcla sumando moles y volúmenes, y la tabla de
// solubilidad del KNO₃ de la cabecera del motor (20 °C: 31,6 g; 30 °C: 45,8 g por 100 g de agua).
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./disoluciones3d.js');

const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const cuenta = (e, rec, tipo) => e.particulas.filter(p => p.rec === rec && (!tipo || p.tipo === tipo)).length;

test('seis casos, cada uno con su soluto', () => {
  assert.deepEqual(S.CASOS.map(c => c.id), ['matraz', 'diluir', 'mezclar', 'sal-azucar', 'saturar', 'suero']);
  assert.throws(() => S.escena({ caso: 'otro', m: 10, t: 0 }));
  assert.throws(() => S.escena({ caso: 'matraz', m: 0, t: 0 }));
});

test('matraz: n = m / 159,5 y C = n / 0,250 L; una pareja Cu²⁺ y SO₄²⁻ por cada 0,0025 mol', () => {
  for (const m of [1, 10, 20, 40]) {
    const e = S.escena({ caso: 'matraz', m, t: 10 }), n = m / 159.5;
    assert.ok(cerca(e.valores.n, n), `n con ${m} g`);
    assert.ok(cerca(e.valores.C, n / 0.25), `C con ${m} g`);
    assert.equal(e.valores.V, 250);
    assert.equal(cuenta(e, 0, 'Cu'), Math.round(n / 0.0025));
    assert.equal(cuenta(e, 0, 'SO4'), Math.round(n / 0.0025));
    assert.equal(e.fase, 'lista');
    assert.ok(e.montones.every(x => x.g < 1e-9), 'nada sin disolver');
  }
  // 20 g: 0,1254 mol en 0,250 L → 0,5016 M (a mano: 20 / 159,5 / 0,25).
  assert.ok(cerca(S.escena({ caso: 'matraz', m: 20, t: 10 }).valores.C, 0.50157, 1e-4));
});

test('matraz: primero se pesa, luego se echa y al final se completa con agua hasta la marca', () => {
  const pesando = S.escena({ caso: 'matraz', m: 20, t: 1 }), echado = S.escena({ caso: 'matraz', m: 20, t: 3.5 });
  assert.equal(pesando.fase, 'pesar');
  assert.ok(pesando.balanza.g > 0 && pesando.balanza.g < 20);
  assert.ok(cerca(S.escena({ caso: 'matraz', m: 20, t: 2 }).balanza.g, 20), 'la balanza marca los 20 g');
  assert.equal(echado.balanza.g, 0);
  assert.equal(echado.recipientes[0].mL, 0);
  assert.equal(pesando.particulas.length, 0, 'nada se disuelve sin agua');
  let antes = -1;
  for (let t = 3.5; t <= 10; t += 0.5) { const v = S.escena({ caso: 'matraz', m: 20, t }).recipientes[0].mL; assert.ok(v >= antes); antes = v; }
  assert.equal(antes, 250);
});

test('diluir: los moles no cambian, el volumen crece y C · V se conserva', () => {
  for (const m of [5, 20, 40]) {
    const C1 = m / 159.5 / 0.25, n = C1 * 0.1;
    let pares = null;
    for (let t = 0; t <= 10; t += 0.5) {
      const e = S.escena({ caso: 'diluir', m, t });
      assert.ok(cerca(e.valores.n, n), `n a los ${t} s`);
      assert.ok(cerca(e.valores.C * e.valores.V / 1000, n), `C · V a los ${t} s`);
      assert.ok(cerca(e.recipientes[1].tinte, e.valores.C), 'el color del vaso es el de su molaridad');
      const k = cuenta(e, 1);
      if (pares === null) pares = k; else assert.equal(k, pares, 'las mismas bolitas en el vaso');
    }
    assert.equal(pares, 2 * Math.round(n / 0.0025));
    const fin = S.escena({ caso: 'diluir', m, t: 10 });
    assert.equal(fin.valores.V, 500);
    assert.ok(cerca(fin.valores.C, C1 / 5), 'cinco veces más volumen, un quinto de la molaridad');
    assert.ok(fin.recipientes[1].tinte < fin.recipientes[0].tinte, 'más claro que la solución de partida');
  }
});

test('mezclar: se suman moles y volúmenes; ninguna bolita se pierde al verter', () => {
  for (const m of [4, 20, 40]) {
    const C1 = m / 159.5 / 0.25, nA = C1 * 0.1, nB = 0.1 * 0.2;
    const KA = Math.round(nA / 0.0025), KB = Math.round(nB / 0.0025);
    for (let t = 0; t <= 10; t += 0.25) {
      const e = S.escena({ caso: 'mezclar', m, t });
      assert.equal(e.particulas.length, 2 * (KA + KB), `${m} g, ${t} s`);
      assert.ok(cerca(e.valores.C, (nA + nB) / 0.3), 'C final');
      const v = e.recipientes.reduce((s, r) => s + r.mL, 0);
      assert.ok(cerca(v, 300), 'el volumen total no cambia al verter');
    }
    const fin = S.escena({ caso: 'mezclar', m, t: 10 });
    assert.equal(cuenta(fin, 2), 2 * (KA + KB));
    assert.ok(cerca(fin.recipientes[2].tinte, (nA + nB) / 0.3));
    const [lo, hi] = [Math.min(C1, 0.1), Math.max(C1, 0.1)];
    assert.ok(fin.valores.C >= lo - 1e-12 && fin.valores.C <= hi + 1e-12, 'queda entre las dos');
  }
});

test('sal frente a azúcar: con la misma masa, la sal da unas 11,7 veces más partículas', () => {
  const e = S.escena({ caso: 'sal-azucar', m: 40, t: 10 }), nS = 40 / 58.5, nA = 40 / 342;
  assert.ok(cerca(e.valores.nSal, nS)); assert.ok(cerca(e.valores.nAzucar, nA)); assert.ok(cerca(e.valores.nIones, 2 * nS));
  assert.ok(cerca(e.valores.nIones / e.valores.nAzucar, 2 * 342 / 58.5));
  assert.equal(cuenta(e, 0, 'Na'), Math.round(nS / 0.02)); assert.equal(cuenta(e, 0, 'Cl'), Math.round(nS / 0.02));
  assert.equal(cuenta(e, 1, 'azucar'), Math.round(nA / 0.02));
  assert.ok(e.particulas.filter(p => p.rec === 0).every(p => p.agua === 1 && Math.abs(p.carga) === 1), 'los iones, rodeados de agua');
  assert.ok(e.particulas.filter(p => p.rec === 1).every(p => p.agua === undefined), 'el azúcar no se separa');
});

test('saturar: lo que no cabe queda al fondo y se disuelve al calentar (tabla del KNO₃ en 50 g de agua)', () => {
  // 20 °C: caben 31,6 / 2 = 15,8 g; con 20 g quedan 4,2 g al fondo. T = 10 + 5 t, así que 20 °C es t = 2.
  const a = S.escena({ caso: 'saturar', m: 20, t: 2 });
  assert.equal(a.T, 20); assert.ok(cerca(a.valores.cabe, 15.8)); assert.ok(cerca(a.montones[0].g, 4.2)); assert.equal(a.fase, 'satura');
  // 30 °C: caben 22,9 g: todo disuelto.
  const b = S.escena({ caso: 'saturar', m: 20, t: 4 });
  assert.equal(b.T, 30); assert.equal(b.montones[0].g, 0); assert.equal(b.fase, 'todo');
  // Empieza a no sobrar nada a 20 + (40 − 31,6) / (45,8 − 31,6) · 10 °C.
  assert.ok(cerca(a.valores.Tsat, 20 + 8.4 / 14.2 * 10));
  // Más caliente, más bolitas sueltas (hasta que se disuelve todo).
  let antes = -1;
  for (let t = 0; t <= 10; t += 0.5) { const k = S.escena({ caso: 'saturar', m: 40, t }).particulas.length; assert.ok(k >= antes); antes = k; }
  assert.equal(antes, 2 * Math.round(40 / 101 / 0.01));
});

test('sal en un litro: %m/v = m / 1000 mL · 100', () => {
  for (const m of [9, 20, 35]) {
    const e = S.escena({ caso: 'suero', m, t: 10 });
    assert.ok(cerca(e.valores.pctMV, m / 10));
    assert.ok(cerca(e.valores.pctMM, 100 * m / (m + 1000)));
    assert.equal(cuenta(e, 0, 'Na'), Math.round(m / 58.5 / 0.02));
  }
});

test('cada bolita cae dentro de su líquido, y la escena es siempre la misma', () => {
  for (const c of S.CASOS) for (const m of [1, 13, 40]) for (const t of [0, 1.3, 4.7, 7, 10]) {
    const e = S.escena({ caso: c.id, m, t });
    for (const p of e.particulas) {
      assert.ok(Math.hypot(p.x, p.z) <= 0.9 + 1e-9, `${c.id} radio`);
      assert.ok(p.w >= 0 && p.w <= 1, `${c.id} altura`);
      assert.ok(e.recipientes[p.rec], `${c.id} recipiente`);
    }
    assert.deepEqual(S.escena({ caso: c.id, m, t }), e);
  }
});
