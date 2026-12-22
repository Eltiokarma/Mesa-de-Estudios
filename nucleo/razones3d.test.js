// Pruebas de nucleo/razones3d.js: los valores esperados están hechos a mano (medio equilátero, medio cuadrado y tabla).
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('./razones3d.js');
const cerca = (a, b, m, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${m || ''}: ${a} y debía ser ${b}`);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const G = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65];

test('valores a mano: 30°, 45° y 60°', () => {
  let r = R.escena({ caso: 'escalera', desde: 'abajo', g: 30, k: 2, t: 0.5 });
  cerca(r.h, 5); cerca(r.co, 2.5); cerca(r.ca, 4.330127); cerca(r.sen, 0.5); cerca(r.tan, 0.5773503);
  cerca(r.chico.op, 1.25); cerca(r.chico.hip, 2.5);
  r = R.escena({ caso: 'rampa', desde: 'abajo', g: 45, k: 1, t: 1 });
  cerca(r.co, 1.4142136); cerca(r.ca, 1.4142136); cerca(r.tan, 1);
  r = R.escena({ caso: 'caja', desde: 'abajo', g: 60, k: 1, t: 1 });
  cerca(r.co, 43.3012702); cerca(r.ca, 25); assert.equal(r.unidad, 'cm');
});

test('mirar desde arriba intercambia opuesto y adyacente, pero no la hipotenusa; el color sigue al nombre', () => {
  for (const caso of R.CASOS) for (const g of G) {
    const a = R.escena({ caso, desde: 'abajo', g, k: 1.5, t: 0.6 }), b = R.escena({ caso, desde: 'arriba', g, k: 1.5, t: 0.6 });
    cerca(a.co, b.ca); cerca(a.ca, b.co); cerca(a.h, b.h); cerca(a.sen, b.cos); assert.equal(a.angulo + b.angulo, 90);
    for (const r of [a, b]) for (const l of r.datos.lados) {
      assert.equal(l.color, { CO: 'c-o', CA: 'c-i', H: null }[l.papel]);
      cerca(dist(l.de, l.a), { CO: r.co, CA: r.ca, H: r.h }[l.papel], l.papel);
      // El opuesto no toca el ángulo que se mira; los otros dos, sí.
      const toca = Math.min(dist(l.de, r.datos.angulo.en), dist(l.a, r.datos.angulo.en)) < 1e-9;
      assert.equal(toca, l.papel !== 'CO', `${caso} ${l.papel}`);
    }
  }
});

test('ni el tamaño ni el objeto ni el recorrido cambian la razón', () => {
  for (const desde of ['abajo', 'arriba']) for (const g of G) {
    const s0 = R.escena({ caso: 'rampa', desde, g, k: 1, t: 1 }).sen;
    for (const caso of R.CASOS) for (const k of [1, 1.5, 2]) for (const t of [0.2, 0.55, 1]) {
      const r = R.escena({ caso, desde, g, k, t }), v = r.datos.viajero;
      cerca(r.sen, s0); cerca(r.chico.op / r.chico.hip, s0);
      // Lo que se dibuja: el viajero está sobre la hipotenusa y su plomada mide el opuesto chico.
      cerca(dist(v.en, v.pie), r.chico.op); cerca(dist(v.en, r.datos.angulo.en), r.chico.hip);
    }
  }
});

test('el ángulo en C es recto en el espacio, también en la caja', () => {
  for (const caso of R.CASOS) for (const g of G) {
    const { A, B, C } = R.escena({ caso, desde: 'abajo', g, k: 2, t: 1 }).datos;
    cerca([0, 1, 2].reduce((s, i) => s + (A[i] - C[i]) * (B[i] - C[i]), 0), 0, caso);
  }
});
