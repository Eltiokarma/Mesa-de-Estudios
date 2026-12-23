// Pruebas de nucleo/tiro3d.js (el patio de los lanzamientos): cada número sale del motor de plantillas/tiro-parabolico
// y coincide con la cuenta hecha a mano (g = 10 m/s², sen 37° = 3/5, sen 53° = 4/5).
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('./tiro3d.js');

const casi = (a, b, tol = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= tol, `${m} ${a} ≠ ${b}`);

test('azotea de 20 m, de lado a 10 m/s: cae en 2 s a 20 m, en la piscina', () => {
  // h = 5t² → 20 = 5t² → t = 2 s; x = 10 · 2 = 20 m. A 1 s: x = 10 m, cayó 5 m (y = 15 m).
  const r = T.escena({ caso: 'azotea', v0: 10, ang: 0, t: 1 });
  casi(r.tVuelo, 2); casi(r.cae, 20); casi(r.x, 10); casi(r.y, 15);
  assert.equal(r.acierta, true);
  assert.equal(r.tSubida, 0);
  assert.equal(T.escena({ caso: 'azotea', v0: 12, ang: 0, t: 0 }).acierta, false);     // 24 m: se pasa (20 ± 2,5)
  assert.equal(T.escena({ caso: 'azotea', v0: 9, ang: 0, t: 0 }).acierta, true);       // 18 m: dentro
});

test('cancha a 20 m/s y 30°: vy = 10 m/s, sube 1 s y 5 m, cae a 20√3 m tras 2 s', () => {
  const r = T.escena({ caso: 'cancha', v0: 20, ang: 30, t: 1 });
  casi(r.tSubida, 1); casi(r.tVuelo, 2); casi(r.H, 5); casi(r.alcance, 20 * Math.sqrt(3));
  casi(r.x, 10 * Math.sqrt(3)); casi(r.y, 5);
  assert.equal(r.enCima, true);
  assert.equal(r.vy, 0);
  assert.equal(T.escena({ caso: 'cancha', v0: 20, ang: 30, t: 1.1 }).enCima, false);
});

test('dos pelotas a 10 m/s, 37° y 53°: las dos caen a 9,6 m', () => {
  // 37°: vx = 8, vy = 6 → T = 1,2 s → 9,6 m. 53°: vx = 6, vy = 8 → T = 1,6 s → 9,6 m.
  const r = T.escena({ caso: 'dos', v0: 10, ang: 37, t: 0.5 });
  casi(r.alcance, 9.6); casi(r.gemela.alcance, 9.6); casi(r.tVuelo, 1.2); casi(r.gemela.tVuelo, 1.6);
  assert.equal(r.gemela.ang, 53);
  assert.equal(T.escena({ caso: 'cancha', v0: 10, ang: 37, t: 0.5 }).gemela, null);
  assert.equal(T.escena({ caso: 'dos', v0: 10, ang: 37, t: 0.5 }).datos.gemela.camino.length, T.N + 1);
});

test('balcón de 15 m a 20 m/s y 30°: sube 1 s hasta 20 m y baja 20 m en 2 s: 3 s en el aire', () => {
  const r = T.escena({ caso: 'balcon', v0: 20, ang: 30, t: 0 });
  casi(r.tVuelo, 3); casi(r.H, 20); casi(r.alcance, 30 * Math.sqrt(3));
});

test('canasta: a 9 m/s y 45° la pelota baja por el aro; a 10 m/s, no', () => {
  // y = 2 + 6,364t − 5t² = 3,05 al bajar → t ≈ 1,078 s → x ≈ 6,86 m: a 0,14 m del centro del aro (7 m).
  const r = T.escena({ caso: 'canasta', v0: 9, ang: 45, t: 0 });
  assert.equal(r.acierta, true);
  assert.equal(T.escena({ caso: 'canasta', v0: 10, ang: 45, t: 0 }).acierta, false);
  assert.equal(T.escena({ caso: 'canasta', v0: 9, ang: 53, t: 0 }).acierta, true);
  assert.equal(T.escena({ caso: 'canasta', v0: 12, ang: 75, t: 0 }).acierta, true);
  assert.equal(T.escena({ caso: 'canasta', v0: 9, ang: 30, t: 0 }).acierta, false);
});

test('desde el suelo, a 0° no vuela', () => {
  const r = T.escena({ caso: 'cancha', v0: 20, ang: 0, t: 2 });
  assert.equal(r.vuela, false); assert.equal(r.enAire, false);
  assert.match(r.datos.alt, /no vuela/);
});

test('las marcas: una cada dt ya pasado, sobre el camino; después de caer la pelota espera en el piso', () => {
  const r = T.escena({ caso: 'cancha', v0: 20, ang: 30, t: 1.2 });
  const vis = r.datos.marcas.filter(m => m.visible);
  assert.equal(r.datos.marcas.length, 12);
  assert.equal(vis.length, 2);                                      // 0,5 s y 1 s
  casi(vis[1].x, 10 * Math.sqrt(3)); casi(vis[1].y, 5);             // la marca de 1 s, en la cima
  casi(vis[1].x - vis[0].x, vis[0].x);                              // en el piso, pasos iguales (MRU)
  const fin = T.escena({ caso: 'cancha', v0: 20, ang: 30, t: 5 });
  casi(fin.t, 2); assert.equal(fin.y, 0); assert.equal(fin.enAire, false);
  assert.equal(fin.datos.marcas.filter(m => m.visible).length, 4); // 0,5; 1; 1,5 y 2 s (la última, en el piso)
  assert.equal(T.escena({ caso: 'canasta', v0: 9, ang: 45, t: 0 }).datos.marcas.length, 24);
});

test('lo que sale del cuadro se recorta: el camino se detiene en el borde y la pelota se esconde', () => {
  const r = T.escena({ caso: 'canasta', v0: 25, ang: 45, t: 3 });
  assert.equal(r.sale, true);
  assert.equal(r.datos.bola.visible, false);
  for (const [x, y] of r.datos.camino) assert.ok(x <= 10 + 1e-9 && y <= 7.5 + 1e-9);
});

test('ningún caso de la mesa da NaN', () => {
  for (const caso of T.IDS) for (const ang of T.ANGULOS) for (const v0 of [5, 13, 25]) for (const t of [0, 0.7, 6]) {
    const r = T.escena({ caso, v0, ang, t });
    assert.doesNotMatch(JSON.stringify(r), /NaN|null,null/);
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y));
  }
});
