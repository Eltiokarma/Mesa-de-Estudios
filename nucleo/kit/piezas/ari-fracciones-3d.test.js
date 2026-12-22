const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./ari-fracciones-3d.js');
const F = require('../../fracciones3d.js');
test('respaldo sano, presupuesto de mallas y la animación no rearma, en todos los casos', () => {
  for (const caso of F.CASOS) for (const p of F.P) for (const q of F.Q) {
    const f0 = P.forma(F.escena({ caso, p, q, t: 0 }).datos);
    for (const t of [0, 0.4, 0.6, 1]) {
      const d = F.escena({ caso, p, q, t }).datos, s = P.dibujar(d);
      assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${p} ${q} ${t}`);
      assert.equal(P.forma(d), f0);
      assert.ok(P.mallas(d) <= 60, `${caso} ${p} ${q}: ${P.mallas(d)} mallas`);
      for (const e of d.etiquetas.filter(x => x.ver)) assert.ok(s.includes(e.texto));
    }
  }
});
test('el alt y los trozos pintados dicen lo que calcula el motor', () => {
  const d = F.escena({ caso: 'torta', p: '3/4', q: '2/3', t: 1 }).datos;
  assert.match(P.alt(d), /12 trozos iguales.*6 trozos, 1\/2/);
  assert.equal((P.dibujar(d).match(/kit-trozo n2/g) || []).length, 6);
  assert.match(P.alt(F.escena({ caso: 'tanque', p: '3/4', q: '2/3', t: 1 }).datos), /Quedan 1\/4/);
});
test('girar conserva las distancias', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], D = (x, y) => Math.hypot(...x.map((v, i) => v - y[i]));
  for (const [g, i] of [[40, 20], [-100, 60]]) assert.ok(Math.abs(D(P.girar(a, g, i), P.girar(b, g, i)) - D(a, b)) < 1e-9);
});
