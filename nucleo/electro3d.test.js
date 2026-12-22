// Pruebas de nucleo/electro3d.js (mesas «Pilas en el banco» y «Cubas en el banco»): las cuentas se rehacen aparte, con los datos de
// academia escritos a mano (E° Mg −2,37; Zn −0,76; Ni −0,25; Cu +0,34 V; M Mg 24, Zn 65, Ni 58,7, Cu 63,5, Na 23 g/mol;
// F = 96 500 C/mol; 22,4 L/mol), sin pasar por el motor de la celda.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./electro3d.js');

const F = 96500;
const cerca = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= (tol || 1e-9), `${msg || ''} ${a} ≠ ${b}`);

test('siete casos distintos: tres pilas y cuatro cubas', () => {
  assert.deepEqual(E.CASOS.map(c => c.id), ['daniell', 'mg-cu', 'zn-ni', 'agua', 'cobreado', 'refinacion', 'nacl']);
  assert.equal(E.CASOS.filter(c => c.tipo === 'pila').length, 3);
  assert.throws(() => E.escena({ caso: 'nada', I: 1, min: 1 }));
  assert.throws(() => E.escena({ caso: 'agua', I: 0, min: 1 }));
  assert.throws(() => E.escena({ caso: 'agua', I: 1, min: -1 }));
});

test('la fem de cada pila: E°(cátodo) − E°(ánodo), con el ánodo en el par de menor E°', () => {
  for (const [id, fem, an, ca] of [['daniell', 1.10, 'Zn', 'Cu'], ['mg-cu', 2.71, 'Mg', 'Cu'], ['zn-ni', 0.51, 'Zn', 'Ni']]) {
    const r = E.escena({ caso: id, I: 2, min: 10 });
    cerca(r.fem, fem, 1e-9, id);
    assert.equal(r.anodo.especie, an); assert.equal(r.catodo.especie, ca);
    assert.equal(r.anodo.polo, '−'); assert.equal(r.catodo.polo, '+');
    assert.equal(r.electrones.de, r.anodo.lado); assert.equal(r.electrones.a, r.catodo.lado);
    assert.notEqual(r.anodo.lado, r.catodo.lado);
  }
  assert.equal(E.escena({ caso: 'daniell', I: 1, min: 1 }).notacion, 'Zn │ Zn²⁺ ║ Cu²⁺ │ Cu');
});

test('Faraday: m = M · I · t / (z · F); el ánodo de la pila pierde y el cátodo gana', () => {
  // Daniell, 5 A por 30 min: Q = 9000 C → 0,09326 mol de e⁻ → Zn −3,031 g; Cu +2,961 g.
  const r = E.escena({ caso: 'daniell', I: 5, min: 30 });
  cerca(r.Q, 9000); cerca(r.molE, 9000 / F);
  cerca(r.anodo.g, -65 * 9000 / (2 * F), 1e-9, 'Zn'); cerca(r.catodo.g, 63.5 * 9000 / (2 * F), 1e-9, 'Cu');
  cerca(r.anodo.g, -3.0311, 1e-4); cerca(r.catodo.g, 2.9611, 1e-4);
  // Zn–Ni: el níquel también pide dos electrones por átomo: 58,7 · 9000 / (2 · 96 500) = 2,737 g; el zinc pierde lo mismo que en la de Daniell.
  const s = E.escena({ caso: 'zn-ni', I: 5, min: 30 });
  cerca(s.catodo.g, 58.7 * 9000 / (2 * F)); cerca(s.catodo.g, 2.7373, 1e-4); cerca(s.anodo.g, r.anodo.g);
  // Ninguna pila de la mesa marca 1,56 V, la respuesta de la «Predice» de la idea 2 (Zn y Ag), ni usa la plata.
  for (const c of E.CASOS.filter(x => x.tipo === 'pila')) { assert.notEqual(E.escena({ caso: c.id, I: 1, min: 1 }).fem, 1.56); assert.ok(c.izq !== 'Ag' && c.der !== 'Ag'); }
  // Mg–Cu, 10 A por 60 min: Mg −24 · 36 000 / (2 · 96 500) = −4,477 g.
  cerca(E.escena({ caso: 'mg-cu', I: 10, min: 60 }).anodo.g, -24 * 36000 / (2 * F));
  // Cobreado y refinación: lo que pierde el ánodo de cobre lo gana el cátodo.
  for (const id of ['cobreado', 'refinacion']) {
    const c = E.escena({ caso: id, I: 8, min: 20 });
    cerca(c.catodo.g, 63.5 * 8 * 1200 / (2 * F), 1e-9, id); cerca(c.anodo.g, -c.catodo.g);
    assert.equal(c.catodo.polo, '−'); assert.equal(c.anodo.polo, '+');
  }
});

test('electrólisis del agua: H₂ en el cátodo y O₂ en el ánodo, en volúmenes 2 : 1', () => {
  // 5 A por 30 min: 0,09326 mol de e⁻ → 0,04663 mol de H₂ (1,045 L) y 0,02332 mol de O₂ (0,522 L).
  const r = E.escena({ caso: 'agua', I: 5, min: 30 });
  assert.equal(r.catodo.producto, 'H₂'); assert.equal(r.anodo.producto, 'O₂');
  cerca(r.catodo.L, 9000 / F / 2 * 22.4); cerca(r.anodo.L, 9000 / F / 4 * 22.4);
  cerca(r.catodo.L / r.anodo.L, 2); assert.equal(r.razonVolumen, 2);
  assert.equal(r.catodo.g, null); assert.equal(r.catodo.cm3, null);
});

test('NaCl fundido: sodio en el cátodo (un electrón por átomo) y cloro gaseoso en el ánodo', () => {
  const r = E.escena({ caso: 'nacl', I: 10, min: 60 }), molE = 36000 / F;
  assert.equal(r.catodo.producto, 'Na'); assert.equal(r.anodo.producto, 'Cl₂');
  cerca(r.catodo.g, 23 * molE); cerca(r.anodo.L, molE / 2 * 22.4);
  cerca(r.catodo.cm3, 23 * molE / 0.97);
});

test('sin tiempo no pasa carga: todo en 0; el hito suma uno cada 0,05 mol de e⁻', () => {
  for (const c of E.CASOS) {
    const r = E.escena({ caso: c.id, I: 7, min: 0 });
    assert.equal(r.Q, 0); assert.equal(r.hito, 0);
    for (const k of ['anodo', 'catodo']) { assert.equal(r[k].mol, 0); if (r[k].g !== null) assert.equal(r[k].g, 0); if (r[k].L !== null) assert.equal(r[k].L, 0); }
  }
  // 0,05 mol de e⁻ = 4825 C: con 5 A, a los 16,08 min.
  assert.equal(E.escena({ caso: 'agua', I: 5, min: 16 }).hito, 0);
  assert.equal(E.escena({ caso: 'agua', I: 5, min: 17 }).hito, 1);
  assert.equal(E.escena({ caso: 'agua', I: 10, min: 60 }).hito, 7);
});

test('el volumen del metal que cambia sigue a su densidad', () => {
  const r = E.escena({ caso: 'daniell', I: 10, min: 60 });
  cerca(r.anodo.cm3, r.anodo.g / 7.14); cerca(r.catodo.cm3, r.catodo.g / 8.96);
  assert.ok(r.anodo.cm3 < 0 && r.catodo.cm3 > 0);
});
