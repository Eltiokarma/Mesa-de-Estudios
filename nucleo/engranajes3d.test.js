// Pruebas de nucleo/engranajes3d.js (Mesa 3.0): vueltas y sentidos con cálculo independiente (las cuentas de la teoría,
// escritas a mano para cada mecanismo), geometría que encaja (dientes que se tocan, fajas tangentes) y animación coherente.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engranajes3d.js');

const cerca = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test('vueltas y sentidos de cada mecanismo, contados a mano', () => {
  // [caso, n de A, { rueda: [vueltas, sentido] }] (+1 horario, −1 antihorario)
  const esperado = [
    ['tren', 3, { A: [3, 1], B: [24 * 3 / 12, -1], C: [24 * 3 / 36, 1] }],               // 72 dientes por cada contacto
    ['abierta', 2, { A: [2, 1], B: [10 * 2 / 4, 1] }],                                    // 40π cm de faja
    ['cruzada', 2, { A: [2, 1], B: [6 * 2 / 3, -1] }],
    ['eje', 2, { A: [2, 1], B: [6, -1], C: [6, -1], D: [40 * 6 / 20, 1] }],
    ['bici', 1, { A: [1, 1], B: [3, 1], C: [3, 1] }],                                     // 48 / 16 = 3
    ['mixto', 1, { A: [1, 1], B: [3, 1], C: [3, 1], D: [15 * 3 / 45, -1] }],
  ];
  for (const [id, n, rs] of esperado) {
    const R = E.resolver(id, n);
    for (const [k, [v, s]] of Object.entries(rs)) {
      assert.ok(cerca(R.ruedas[k].vueltas, v), `${id} ${k}: ${R.ruedas[k].vueltas} y no ${v}`);
      assert.equal(R.ruedas[k].sentido, s, `${id} ${k}: sentido`);
    }
  }
  // La bicicleta avanza 2π · 35 · 3 cm por pedalada: unos 6,6 m.
  assert.ok(cerca(E.resolver('bici', 1).avanza, 2 * Math.PI * 35 * 3));
  assert.ok(cerca(E.resolver('bici', 1).avanza / 100, 6.597, 1e-3));
});

test('lo que se conserva en cada unión: dientes · vueltas, radio · vueltas o las vueltas', () => {
  for (const id of E.IDS) for (const n of [1, 2.5, 6]) {
    const c = E.caso(id), R = E.resolver(id, n), w = k => c.ruedas.find(r => r.id === k);
    for (const u of c.uniones) {
      const p = w(u.de), q = w(u.a), np = R.ruedas[u.de].vueltas, nq = R.ruedas[u.a].vueltas;
      if (u.tipo === 'eje') assert.ok(cerca(np, nq), `${id}: eje`);
      else if (u.tipo === 'contacto' || u.tipo === 'cadena') assert.ok(cerca(p.z * np, q.z * nq), `${id}: dientes`);
      else assert.ok(cerca(E.radio(p) * np, E.radio(q) * nq), `${id}: borde`);
    }
  }
});

test('variedad: seis mecanismos distintos, con las cinco uniones y salidas en los dos sentidos', () => {
  assert.ok(E.IDS.length >= 5);
  const tipos = new Set(E.CASOS.flatMap(c => c.uniones.map(u => u.tipo)));
  for (const t of ['contacto', 'cadena', 'faja', 'cruzada', 'eje']) assert.ok(tipos.has(t), t);
  const sentidos = new Set(E.IDS.map(id => { const R = E.resolver(id, 1); return R.ruedas[R.salida].sentido; }));
  assert.deepEqual([...sentidos].sort(), [-1, 1]);
});

test('geometría: los engranajes en contacto se tocan, los de un eje comparten centro y la faja abraza sus poleas', () => {
  for (const id of E.IDS) {
    const M = E.montaje(id), w = Object.fromEntries(M.ruedas.map(r => [r.id, r]));
    for (const u of E.caso(id).uniones) {
      const p = w[u.de], q = w[u.a], d = Math.hypot(p.centro[0] - q.centro[0], p.centro[1] - q.centro[1]);
      if (u.tipo === 'contacto') { assert.ok(cerca(d, p.r + q.r), `${id}: contacto`); assert.equal(p.modulo, q.modulo); assert.equal(p.capa, q.capa); }
      if (u.tipo === 'eje') { assert.ok(cerca(d, 0)); assert.notEqual(p.capa, q.capa); }
    }
    for (const f of M.fajas) {
      const p = w[f.de], q = w[f.a];
      // Cada punto de la faja está sobre una polea (a su radio) o en un tramo recto, nunca dentro de una polea.
      for (const pt of f.puntos) {
        const dp = Math.hypot(pt[0] - p.centro[0], pt[1] - p.centro[1]), dq = Math.hypot(pt[0] - q.centro[0], pt[1] - q.centro[1]);
        assert.ok(dp > p.r - 1e-6 && dq > q.r - 1e-6, `${id}: la faja entra en una polea`);
      }
      // Largo de una faja abierta: 2·√(d² − (r1 − r2)²) + arcos (fórmula de libro); el polígono la aproxima por dentro.
      if (f.tipo === 'faja') {
        const d = Math.hypot(p.centro[0] - q.centro[0], p.centro[1] - q.centro[1]), b = Math.acos((p.r - q.r) / d);
        const L = 2 * Math.sqrt(d * d - (p.r - q.r) ** 2) + q.r * 2 * b + p.r * (2 * Math.PI - 2 * b);
        assert.ok(Math.abs(f.largo - L) / L < 0.005, `${id}: largo ${f.largo} y ${L}`);
      }
    }
    // Las ruedas de una misma capa no se pisan (salvo los dientes que encajan).
    for (const p of M.ruedas) for (const q of M.ruedas) {
      if (p.id >= q.id || p.capa !== q.capa) continue;
      const d = Math.hypot(p.centro[0] - q.centro[0], p.centro[1] - q.centro[1]);
      assert.ok(d >= p.r + q.r - 1e-9, `${id}: ${p.id} y ${q.id} se pisan`);
    }
  }
});

test('los dientes encajan en todo momento: diente de una frente a hueco de la otra en la línea de los centros', () => {
  for (const id of E.IDS) {
    const M = E.montaje(id), w = Object.fromEntries(M.ruedas.map(r => [r.id, r]));
    for (const u of E.caso(id).uniones.filter(x => x.tipo === 'contacto')) {
      const p = w[u.de], q = w[u.a], al = Math.atan2(q.centro[1] - p.centro[1], q.centro[0] - p.centro[0]);
      for (const a of [0, 0.13, 0.5, 1.7, 4]) {
        const th = E.angulos(id, a);
        // Fase del diente más cercano a la línea de los centros, en fracciones de paso: en p (un diente en θ + 2πk/z)
        // vale x; en q, el hueco (θ + π/z + 2πk/z) cae en la misma fracción, pero desde el otro lado.
        const fr = (t, z) => { const x = (t * z / (2 * Math.PI)) % 1; return (x + 1) % 1; };
        const xp = fr(al - th[u.de], p.z), xq = fr(al + Math.PI - th[u.a] - Math.PI / q.z, q.z);
        assert.ok(Math.min(Math.abs(xp + xq - 1), Math.abs(xp + xq), Math.abs(xp + xq - 2)) < 1e-6, `${id} ${u.de}${u.a} a=${a}: ${xp} ${xq}`);
      }
    }
  }
});

test('animación: con t = 100 cada rueda dio sus vueltas; la faja avanza lo que avanza el borde', () => {
  for (const id of E.IDS) {
    const s0 = E.estado({ caso: id, n: 2, t: 0 }), s1 = E.estado({ caso: id, n: 2, t: 100 }), sm = E.estado({ caso: id, n: 2, t: 40 });
    const R = E.resolver(id, 2);
    for (const w of s1.ruedas) {
      assert.ok(cerca(w.ahora, R.ruedas[w.id].vueltas));
      const w0 = s0.ruedas.find(x => x.id === w.id);
      assert.ok(cerca(-(w.angulo - w0.angulo) / (2 * Math.PI), w.vueltas * w.sentido, 1e-6), `${id} ${w.id}: ángulo recorrido`);
      assert.ok(cerca(sm.ruedas.find(x => x.id === w.id).ahora, 0.4 * w.vueltas));
    }
    assert.equal(s1.fin, true); assert.equal(sm.fin, false);
    for (const u of sm.uniones) {
      const p = sm.ruedas.find(x => x.id === u.de), q = sm.ruedas.find(x => x.id === u.a);
      // Lo que pasa se cuenta igual desde las dos ruedas.
      const desdeQ = u.tipo === 'eje' ? q.ahora : u.unidad === 'dientes' ? q.z * q.ahora : 2 * Math.PI * q.r * q.ahora;
      assert.ok(cerca(u.pasa, desdeQ), `${id}: ${u.tipo}`);
      assert.equal(u.punto.length, 3);
    }
    for (const f of sm.fajas) {
      assert.equal(f.marcas.length, E.MARCAS);
      const p = sm.ruedas.find(x => x.id === f.de);
      assert.ok(cerca(Math.abs(f.corrido), 2 * Math.PI * p.r * p.ahora));
    }
  }
  // Un caso desconocido cae en el primero; t fuera de rango se recorta.
  assert.equal(E.estado({ caso: 'x', n: 1, t: 500 }).caso, 'tren');
  assert.equal(E.estado({ caso: 'tren', n: 1, t: 500 }).t, 100);
  assert.throws(() => E.caso('nada'));
});

test('puntoFaja recorre la faja: s y s + largo caen en el mismo punto, y la faja cruzada pasa por delante y por detrás', () => {
  const f = E.montaje('cruzada').fajas[0];
  for (const s of [0, 3.3, 17]) {
    const a = E.puntoFaja(f, s), b = E.puntoFaja(f, s + f.largo), c = E.puntoFaja(f, s - f.largo);
    for (let i = 0; i < 3; i++) { assert.ok(cerca(a[i], b[i], 1e-6)); assert.ok(cerca(a[i], c[i], 1e-6)); }
  }
  const zs = f.puntos.map(p => p[2]);
  assert.ok(Math.max(...zs) > 0.5 && Math.min(...zs) < -0.5);
  assert.ok(E.montaje('abierta').fajas[0].puntos.every(p => p[2] === 0));
});
