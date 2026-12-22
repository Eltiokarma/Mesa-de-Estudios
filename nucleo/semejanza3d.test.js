// Pruebas de nucleo/semejanza3d.js: valores calculados a mano y propiedades de los triángulos semejantes.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./semejanza3d.js');
const cerca = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m || ''} ${a} ≠ ${b}`);
const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));

test('valores a mano', () => {
  // [caso, k, d, base grande, alto grande, área grande entre área chica]
  for (const [caso, k, d, base, alto, area] of [
    ['sombra', 2.5, 1.2, 3, 4, 6.25],          // 1,6 · 2,5 = 4 m de ciprés; sombra 1,2 · 2,5 = 3 m
    ['linterna', 2, 1.5, 3, 1.6, 4],           // la pared al doble de distancia: sombra al doble, área × 4
    ['camara', 3, 1, 3, 2.4, 9],
    ['espejo', 3, 1.5, 4.5, 4.8, 9],
    ['maqueta', 1.5, 2, 3, 2.4, 2.25],
  ]) {
    const r = S.escena({ caso, k, d, t: 0 });
    cerca(r.grande.base, base, caso); cerca(r.grande.alto, alto, caso); cerca(r.factorArea, area, caso);
  }
  cerca(S.escena({ caso: 'sombra', k: 2, d: 1.6 }).angulo, 45);
  cerca(S.escena({ caso: 'sombra', k: 2.5, d: 1.2 }).grande.hip, 5);   // 3-4-5
});

test('los puntos dibujados forman triángulos rectángulos con los mismos ángulos y lados en razón k', () => {
  for (const caso of S.CASOS) for (const k of [1, 1.5, 3]) for (const d of [1, 1.7, 2]) {
    const { chico: c, grande: g } = S.escena({ caso, k, d, t: 0.3 });
    for (const [a, b] of [['V', 'B'], ['B', 'P'], ['V', 'P']]) cerca(dist(g[a], g[b]) / dist(c[a], c[b]), k, `${caso} ${a}${b}`);
    for (const q of [c, g]) cerca(dist(q.V, q.P) ** 2, dist(q.V, q.B) ** 2 + dist(q.B, q.P) ** 2, caso);
  }
});

test('la luz va en línea recta: linterna, hueco y espejo', () => {
  for (const k of [1, 2, 3]) for (const d of [1, 1.4]) {
    const l = S.escena({ caso: 'linterna', k, d });
    assert.deepEqual(l.chico.V, l.grande.V);
    cerca((l.chico.P[1] - 1) / l.chico.base, (l.grande.P[1] - 1) / l.grande.base);
    const c = S.escena({ caso: 'camara', k, d });
    // La punta de la casita, el hueco y la punta de la imagen están en una recta; la imagen queda abajo.
    cerca(dist(c.grande.P, c.chico.P), c.grande.hip + c.chico.hip); assert.ok(c.chico.P[1] < 1);
    const e = S.escena({ caso: 'espejo', k, d });
    cerca(e.grande.alto / e.grande.base, e.chico.alto / e.chico.base);   // entra y sale con el mismo ángulo
  }
});

test('la luz recorre su camino y las fachadas suman k² sin salirse del edificio', () => {
  assert.deepEqual(S.sobreCamino([[0, 0, 0], [3, 0, 0], [3, 1, 0]], 0.75), [3, 0, 0]);
  const ini = S.escena({ caso: 'espejo', k: 2, d: 1, t: 0 }), fin = S.escena({ caso: 'espejo', k: 2, d: 1, t: 1 });
  cerca(dist(ini.datos.luces[0], ini.grande.P), 0); cerca(dist(fin.datos.luces[0], fin.chico.P), 0);
  for (const [k, n] of [[1, 1], [1.5, 4], [2, 4], [2.5, 9], [3, 9]]) {
    const p = S.fachadas(k, 1.3, 1.6);
    assert.equal(p.length, n);
    cerca(p.reduce((s, q) => s + q[2] * q[3], 0) / (1.3 * 1.6), k * k);
    for (const q of p) assert.ok(q[0] + q[2] <= k * 1.3 + 1e-9 && q[1] + q[3] <= k * 1.6 + 1e-9);
    assert.equal(S.escena({ caso: 'maqueta', k, d: 1.3, t: 0 }).datos.puestos, 0);
    assert.equal(S.escena({ caso: 'maqueta', k, d: 1.3, t: 1 }).datos.puestos, n);
  }
});
