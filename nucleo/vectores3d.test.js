// Pruebas de nucleo/vectores3d.js (Mesa 6, 17 dic 2026): las escenas de «Cinco flechas en el espacio» dicen lo que
// calcula el motor de la plantilla vectores, y se comprueban con cuentas hechas a mano aquí (cálculo independiente:
// Pitágoras dos veces, ley de cosenos, A · B = AxBx + AyBy + AzBz y el determinante de A × B).
const test = require('node:test');
const assert = require('node:assert/strict');
const V3 = require('./vectores3d.js');

const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const fin = (caso, mirar = 'suma') => V3.escena({ caso, mirar, t: 8 });

test('cinco casos distintos y tres maneras de mirar', () => {
  assert.deepEqual(V3.ORDEN, ['salon', 'dron', 'poste', 'fuerzas', 'cubo']);
  assert.deepEqual(V3.MIRAR, ['suma', 'caja', 'productos']);
  assert.equal(new Set(V3.ORDEN.map(k => V3.CASOS[k].metodo)).size, 4);
  // Los productos (área en unidades², A⃗ × B⃗) solo en los lugares geométricos; en el poste y las sogas, solo el ángulo.
  assert.deepEqual(V3.ORDEN.filter(k => V3.CASOS[k].productos !== false), ['salon', 'dron', 'cubo']);
  assert.equal(new Set(V3.ORDEN.map(k => fin(k).datos.distancia)).size >= 4, true);
});

test('resultantes, a mano', () => {
  // Salón de 7,5 × 5 × 3 m: diagonal √(56,25 + 25 + 9) = √90,25 = 9,5 m.
  const s = fin('salon').medidas; assert.deepEqual(s.R, [7.5, 5, 3]); cerca(s.modR, 9.5);
  // Dron: 50 m al noreste (40, 30), 20 m al este y sube 20 m: R = (60, 30, 20), √(3600 + 900 + 400) = 70 m.
  const d = fin('dron').medidas; assert.deepEqual(d.R, [60, 30, 20]); cerca(d.modR, 70);
  // Poste: tres cables de 500 N a 120°, cada uno baja 8 de cada 10: lo de lado se anula y quedan 3 · 400 = 1200 N abajo.
  const p = fin('poste').medidas; cerca(p.R[0], 0); cerca(p.R[1], 0); cerca(p.R[2], -1200); cerca(p.modR, 1200);
  // Dos fuerzas de 50 N y 30 N a 60°: R² = 2500 + 900 + 2 · 50 · 30 · 1/2 = 4900, R = 70 N.
  const fz = fin('fuerzas').medidas; cerca(fz.modR, 70); cerca(fz.R[0], 65); cerca(fz.R[1], 15 * Math.sqrt(3));
  // Cubo de 2 m: AF + AC + AH = (2, 0, 2) + (2, 2, 0) + (0, 2, 2) = (4, 4, 4), el doble de la diagonal: 4√3.
  const c = fin('cubo').medidas; assert.deepEqual(c.R, [4, 4, 4]); cerca(c.modR, 4 * Math.sqrt(3));
});

test('productos, a mano: escalar, ángulo, vectorial y área', () => {
  // Salón: largo por ancho, perpendiculares: A · B = 0 y A × B = (0, 0, 37,5), el área del piso hacia arriba.
  const s = fin('salon', 'productos').medidas; cerca(s.punto, 0); cerca(s.theta, 90); assert.deepEqual(s.cruz, [0, 0, 37.5]);
  // Dron: (40, 30, 0) · (20, 0, 0) = 800; cos θ = 800/(50 · 20) = 4/5 → 36,87°; A × B = (0, 0, −600): hacia abajo.
  const d = fin('dron', 'productos').medidas; cerca(d.punto, 800); cerca(d.theta, Math.acos(0.8) * 180 / Math.PI); assert.deepEqual(d.cruz, [0, 0, -600]);
  cerca(d.sombra, 16);                                             // la sombra de B sobre A: 800/50
  // Fuerzas: 50 · 30 · cos 60° = 750; |A × B| = 1500 · sen 60° ≈ 1299, hacia arriba.
  const fz = fin('fuerzas', 'productos').medidas; cerca(fz.punto, 750); cerca(fz.area, 750 * Math.sqrt(3)); assert.ok(fz.cruz[2] > 0);
  // Cubo: dos diagonales de cara: (2, 0, 2) · (2, 2, 0) = 4; cos θ = 4/8 → 60°; A × B = (−4, 4, 4), mide 4√3.
  const c = fin('cubo', 'productos').medidas; cerca(c.punto, 4); cerca(c.theta, 60); assert.deepEqual(c.cruz, [-4, 4, 4]); cerca(c.area, 4 * Math.sqrt(3));
  // Poste: dos cables vistos desde arriba forman 120°, pero en el espacio: 250 000 · (0,36 · (−1/2) + 0,64) = 115 000.
  const p = fin('poste', 'productos').medidas; cerca(p.punto, 115000); cerca(p.theta, Math.acos(0.46) * 180 / Math.PI);
  // Poste y sogas: la escena de «productos» trae A⃗, B⃗ y el arco de θ; nada de cara ni de A⃗ × B⃗.
  for (const k of ['poste', 'fuerzas']) {
    const e = fin(k, 'productos');
    assert.equal(e.medidas.productos, false); assert.equal(e.datos.cara, null);
    assert.deepEqual(e.datos.flechas.map(x => x.id), ['A', 'B']); assert.ok(e.datos.arco);
  }
  assert.equal(fin('dron', 'productos').medidas.productos, true);
});

test('la línea de tiempo: las flechas llegan una por una y R⃗ se forma al final', () => {
  const at = (caso, t, mirar = 'suma') => V3.escena({ caso, mirar, t }).medidas;
  // Dron (cadena): a los 2,8 s ya hizo dos tramos y todavía no sube; el parcial es (60, 30, 0).
  for (const t of [2.8, 2.9, 3, 3.1]) { const m = at('dron', t); assert.equal(m.llegaron, 2, `t = ${t}`); assert.deepEqual(m.parcial, [60, 30, 0]); assert.equal(m.completa, false); }
  assert.equal(at('dron', 0).llegaron, 0);
  assert.equal(at('dron', 8).completa, true);
  // Poste (concurrente): la primera ya está; la última copia llega a los 2,8 s y R⃗ termina a los 4 s.
  // Poste: las tres copias viajan al costado (llegan a 1,4, 2,8 y 4,2 s) y R⃗ baja entera hasta la vereda a 5,4 s.
  assert.equal(at('poste', 1.3).llegaron, 0); assert.equal(at('poste', 1.4).llegaron, 1); assert.equal(at('poste', 2.8).llegaron, 2);
  assert.equal(at('poste', 4.1).llegaron, 2); assert.equal(at('poste', 4.2).llegaron, 3);
  assert.equal(at('poste', 5.3).completa, false); assert.equal(at('poste', 5.4).completa, true);
  const pR = V3.escena({ caso: 'poste', mirar: 'suma', t: 6 }).datos, R = pR.flechas.find(x => x.id === 'R'), suelo = -pR.escenario.centro[2];
  assert.ok(Math.abs(R.a[2] - suelo - 0.03) < 1e-9, 'R⃗ termina justo sobre la vereda');
  assert.ok(Math.hypot(R.de[0] - pR.escenario.origen[0], R.de[1] - pR.escenario.origen[1]) > 1.2, 'R⃗ va al costado del poste');
  // Paralelogramo: las dos copias juntas; R⃗ después.
  assert.equal(at('fuerzas', 1).llegaron, 1); assert.equal(at('fuerzas', 1.6).llegaron, 2); assert.equal(at('fuerzas', 2.8).completa, true);
  // Productos: sombra, cara, cruz.
  assert.deepEqual(['inicio', 'sombra', 'cara', 'cruz'].map(x => x), [0.2, 1.4, 2.8, 4.2].map(t => at('cubo', t, 'productos').fase));
});

test('la escena: misma cantidad de flechas en todo t, todo centrado y sin números rotos', () => {
  for (const caso of V3.ORDEN) for (const mirar of V3.MIRAR) {
    const ns = new Set(), ids = new Set();
    for (let t = 0; t <= 8; t += 0.7) {
      const e = V3.escena({ caso, mirar, t });
      ns.add(e.datos.flechas.length); ids.add(e.datos.flechas.map(x => x.id).join());
      assert.doesNotMatch(JSON.stringify(e.datos), /NaN|null,null|Infinity/);
    }
    assert.equal(ns.size, 1, `${caso} ${mirar}`); assert.equal(ids.size, 1);
    const d = fin(caso, mirar).datos, pts = d.flechas.flatMap(x => [x.de, x.a]);
    for (const j of [0, 1, 2]) assert.ok(Math.abs(Math.min(...pts.map(p => p[j])) + Math.max(...pts.map(p => p[j]))) < 6, `${caso} centrado en ${j}`);
  }
  // R⃗ en la escena mide lo que dice el motor, a la escala del caso.
  const d = fin('salon').datos, R = d.flechas.find(x => x.id === 'R');
  cerca(Math.hypot(...R.a.map((x, j) => x - R.de[j])), 9.5 * V3.CASOS.salon.k);
  assert.match(R.rotulo, /R = 9,5 m/);
  assert.match(fin('poste').datos.flechas.find(x => x.id === 'R').rotulo, /1 200 N/);
});

test('el alt dice los números del motor', () => {
  assert.match(fin('salon', 'caja').datos.alt, /√\(7,5² \+ 5² \+ 3²\) = 9,5 m/);
  assert.match(fin('dron', 'productos').datos.alt, /36,9°.*800.*600/);
  assert.match(fin('cubo').datos.alt, /6,93 m/);
  assert.throws(() => V3.escena({ caso: 'nada', mirar: 'suma', t: 0 }));
});
