// Pruebas de nucleo/dinamica3d.js: cada caso da los números que se calculan aquí a mano, sin el motor (g = 10,
// sen 37° = 0,6, cos 37° = 0,8): ΣF = m · a con las fuerzas del DCL, la cinemática con aceleración constante, la
// balanza del ascensor por tramos y la distancia de frenado v₀² / (2 · μ · g).
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./dinamica3d.js');
const casi = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const MS = [2, 3, 4, 5, 6, 7, 8], MUS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8], TS = Array.from({ length: 21 }, (_, k) => k * 0.05);
const fl = (r, id) => r.datos.flechas.find(x => x.id === id);
const largo = x => Math.hypot(x.a[0] - x.de[0], x.a[1] - x.de[1], x.a[2] - x.de[2]);

test('el cajón jalado con 12 N: a = (12 − μ·m·g) / m si 12 vence μ·m·g; si no, quieto con fₛ = 12 N', () => {
  for (const m of MS) for (const mu of MUS) {
    const r = D.escena({ caso: 'jalado', m, mu, t: 0.5 }), fsMax = mu * m * 10;
    if (12 > fsMax + 1e-9) { casi(r.a, (12 - fsMax) / m); casi(r.fuerzas.f, fsMax); casi(r.x, r.a * 0.125); assert.equal(r.quieto, false); }
    else { casi(r.a, 0); casi(r.fuerzas.f, 12); assert.equal(r.quieto, true); assert.equal(r.tipoRoce, 'estatico'); }
    casi(r.neta, r.masa * r.a);                                  // ΣF = m · a con lo que dibuja la escena
    casi(r.fuerzas.N, m * 10); casi(r.fuerzas.P, m * 10);
  }
});

test('la rampa de 37°: a = g·(0,6 − 0,8·μ), sin la masa; con μ ≥ 0,75 se queda quieta', () => {
  for (const mu of MUS) {
    const as = MS.map(m => D.escena({ caso: 'rampa', m, mu, t: 1 }).a);
    const esperado = mu >= 0.75 ? 0 : 10 * (0.6 - 0.8 * mu);
    for (const a of as) casi(a, esperado);
    for (const m of MS) { const r = D.escena({ caso: 'rampa', m, mu, t: 1 }); casi(r.fuerzas.N, m * 8); casi(r.neta, m * r.a); }
  }
});

test('el ascensor: la balanza marca m·(g + a) en cada tramo y la cabina sube 1,05 m en total', () => {
  for (const m of MS) for (const t of TS) {
    const r = D.escena({ caso: 'ascensor', m, mu: 0, t });
    const a = t < 0.3 - 1e-9 ? 5 : t < 0.7 - 1e-9 ? 0 : t < 1 - 1e-9 ? -5 : 0;
    casi(r.a, a); casi(r.marca, m * (10 + a)); casi(r.neta, m * a);
  }
  casi(D.escena({ caso: 'ascensor', m: 4, mu: 0, t: 1 }).x, 0.225 + 0.6 + 0.225);
  casi(D.escena({ caso: 'ascensor', m: 4, mu: 0, t: 0.5 }).v, 1.5);
  casi(D.escena({ caso: 'ascensor', m: 4, mu: 0, t: 1 }).v, 0);
});

test('la polea: a = (10 − μ·m·g) / (m + 1) y T = 1·(10 − a); quietos si μ·m·g ≥ 10', () => {
  for (const m of MS) for (const mu of MUS) {
    const r = D.escena({ caso: 'polea', m, mu, t: 0.4 }), fsMax = mu * m * 10;
    const a = 10 > fsMax + 1e-9 ? (10 - fsMax) / (m + 1) : 0;
    casi(r.a, a); casi(r.fuerzas.T, 10 - a); casi(r.neta, r.masa * r.a);
    casi(r.fuerzas.T - (a > 0 ? fsMax : 10), m * a);           // el cajón solo: T − f = m · a
  }
});

test('la piedra lanzada a 3 m/s frena con a = −μ·g y se detiene a v₀² / (2·μ·g), sin importar la masa', () => {
  for (const mu of MUS.slice(1)) for (const m of MS) {
    const r = D.escena({ caso: 'frena', m, mu, t: 1 });
    casi(r.dParada, 9 / (20 * mu));
    const tp = 3 / (10 * mu);
    casi(r.x, tp <= 1 ? 9 / (20 * mu) : 3 - 5 * mu);
    assert.equal(r.quieto, tp <= 1 + 1e-9);
  }
  const libre = D.escena({ caso: 'frena', m: 5, mu: 0, t: 1 });
  assert.equal(libre.dParada, null); casi(libre.x, 3); casi(libre.v, 3); casi(libre.a, 0);
});

test('las flechas miden lo que dice el motor y no cambian de número ni de orden en el tiempo (la escena no se rearma)', () => {
  for (const caso of D.CASOS) for (const m of [2, 5, 8]) for (const mu of [0, 0.3, 0.8]) {
    const ids = D.escena({ caso, m, mu, t: 0 }).datos.flechas.map(x => x.id);
    for (const t of TS) {
      const r = D.escena({ caso, m, mu, t });
      assert.deepEqual(r.datos.flechas.map(x => x.id), ids);
      const k = D.K_F[caso];
      casi(largo(fl(r, 'P')), r.fuerzas.P * k);
      casi(largo(fl(r, 'N')), r.fuerzas.N * k);
      if (fl(r, 'f')) { casi(largo(fl(r, 'f')), r.fuerzas.f * k); assert.equal(fl(r, 'f').oculta, r.fuerzas.f < 1e-9); }
      casi(largo(fl(r, 'a')), Math.abs(r.a) * D.K_A);
      for (const x of r.datos.flechas) assert.ok(x.de.concat(x.a).every(Number.isFinite), `${caso} ${x.id}`);
    }
  }
});

test('nada sale de su escenario: el cajón no choca el motor, la caja no pasa el pie de la rampa, el balde no atraviesa el piso', () => {
  for (const m of MS) for (const mu of MUS) {
    const j = D.escena({ caso: 'jalado', m, mu, t: 1 }); assert.ok(j.datos.cuerpo.en[0] + D.lado(m) / 2 < 2.3);
    const r = D.escena({ caso: 'rampa', m, mu, t: 1 }); assert.ok(r.x + 0.2 + D.lado(m) < 5);
    const p = D.escena({ caso: 'polea', m, mu, t: 1 }); assert.ok(p.balde[1] - 0.2 >= 0, `${m} ${mu}`); assert.ok(p.datos.cuerpo.en[0] + D.lado(m) / 2 < D.POLEA[0]);
    const f = D.escena({ caso: 'frena', m, mu, t: 1 }); assert.ok(f.datos.cuerpo.en[0] + f.datos.cuerpo.tam[0] / 2 < 2.8);
  }
});
