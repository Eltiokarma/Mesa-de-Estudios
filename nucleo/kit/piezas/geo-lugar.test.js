// Prueba de la pieza «geo-lugar»: función pura, textos dentro del lienzo y sin pisarse, y cada objeto fiel a su definición.
const { test } = require('node:test');
const assert = require('node:assert');
const P = require('./geo-lugar.js');
const g = o => P.geometria({ objeto: o });
const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

test('función pura, marcada como dibujo de prueba, con texto alternativo y sin colores fijos', () => {
  assert.deepStrictEqual(P.constantes.OBJETOS, ['lancha', 'rampa', 'tuberia', 'cabra', 'antena', 'jardin']);
  for (const objeto of P.constantes.OBJETOS) {
    const a = P.dibujar({ objeto }), b = P.dibujar({ objeto });
    assert.strictEqual(a, b);
    assert.ok(!/NaN|undefined|Infinity/.test(a), objeto);
    assert.ok(/data-prueba="si"/.test(a) && /aria-label="[^"]{20,}"/.test(a), objeto);
    assert.ok(!/var\(--c-[hd]\)/.test(a) && !/#[0-9a-f]{3,6}/i.test(a), objeto);
  }
});

test('todo texto cabe en el lienzo y ningún texto pisa a otro', () => {
  for (const objeto of P.constantes.OBJETOS) {
    assert.ok(P.cabe({ objeto }), `no cabe: ${objeto}`);
    const t = g(objeto).textos;
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) assert.ok(!(t[i].x0 < t[j].x1 && t[j].x0 < t[i].x1 && t[i].y0 < t[j].y1 && t[j].y0 < t[i].y1), `«${t[i].txt}» pisa a «${t[j].txt}»`);
  }
});

test('fieles: la lancha va por la recta, la rampa sube 1 en 12 y la soga mide el radio', () => {
  const [A, m, B] = g('lancha').recta;
  assert.ok(Math.abs(d(A, m) + d(m, B) - d(A, B)) < 1e-9);
  const r = g('rampa'); assert.ok(Math.abs(r.avance / r.subida - 12) < 1e-9);
  const c = g('cabra'); assert.ok(Math.abs(d(c.C, c.Q) - c.r) < 1e-9);
});

test('fieles: las mangueras llegan al tubo y ninguna es la perpendicular', () => {
  const t = g('tuberia'), [a, b] = t.tubo;
  for (const q of t.mangueras) {
    assert.ok(Math.abs(d(a, q) + d(q, b) - d(a, b)) < 1e-9);
    const cos = ((q[0] - t.P[0]) * (b[0] - a[0]) + (q[1] - t.P[1]) * (b[1] - a[1])) / d(q, t.P) / d(a, b);
    assert.ok(Math.abs(cos) > 0.1, 'delata la perpendicular');
  }
});

test('fieles: el plato es una parábola con foco F y la cuerda del jardín mide 2a', () => {
  const p = g('antena');
  for (const q of p.rebotes) assert.ok(Math.abs(d(q, p.F) - (p.V[1] + p.p - q[1])) < 1e-9, 'distancia al foco = distancia a la directriz');
  const j = g('jardin'); assert.ok(Math.abs(d(j.P, j.F1) + d(j.P, j.F2) - 2 * j.a) < 1e-9);
});
