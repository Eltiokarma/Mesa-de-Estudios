// Pruebas de la pieza ari-divisibilidad-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./ari-divisibilidad-3d.js');
const D = require('../../divisibilidad3d.js');
const NUM = [[2, 5, 3], [9, 9, 9], [1, 1, 1], [3, 6, 2], [6, 2, 8]];
const todas = f => { for (const caso of D.CASOS) for (const d of D.DIVISORES) for (const [a, b, c] of NUM) f(s => D.escena({ caso, a, b, c, d, s }).datos, `${caso} ${a}${b}${c} entre ${d}`); };

test('el respaldo es un SVG sano y puro, con todos los rótulos', () => todas((f, q) => {
  for (const s of [0, 1]) {
    const x = P.dibujar(f(s));
    assert.ok(x.startsWith('<svg') && !/NaN|undefined|Infinity/.test(x), q);
    assert.equal(x, P.dibujar(f(s)));
    for (const r of f(s).rotulos) assert.ok(x.includes(r.texto), `${q}: falta «${r.texto}»`);
  }
}));
test('el alt dice los números del motor', () => {
  const al = (caso, a, b, c, d) => P.alt(D.escena({ caso, a, b, c, d }).datos);
  assert.match(al('cubo', 2, 5, 3, 8), /1 253 cubitos entre 8.*1 000: no sobra.*sobran 8.*sobran 10.*sobran 5\.$/);
  assert.match(al('capas', 3, 6, 2, 9), /una columna de 3.*Arriba sobran 8.*sobran 2/);
  assert.match(al('juana', 5, 2, 6, 4), /131 paquetes: 5 capas de 25 y 6 encima. Sobran 2/);
  assert.match(al('bloque', 2, 6, 2, 8), /8 partes iguales de 3/);
});
test('separar no rearma la escena y el presupuesto se cumple (60 mallas, 20 000 triángulos)', () => todas((f, q) => {
  assert.equal(P.forma(f(0)), P.forma(f(1)));
  assert.ok(P.mallas(f(1)) <= 60, `${q}: ${P.mallas(f(1))} mallas`);
  assert.ok(P.triangulos(f(1)) <= 20000, `${q}: ${P.triangulos(f(1))} triángulos`);
}));
test('las rayas marcan cada cubito', () => {
  // 5 × 5 × 5: 12 aristas y 4 aros de 4 rayas en cada uno de los tres sentidos (48).
  const r = P.rayas([5, 5, 5]); assert.equal(r.aristas.length, 12); assert.equal(r.celdas.length, 48);
});
test('los rótulos no se pisan en ningún giro a 360 px', () => {
  const F = 501, W = 316, H = 316;                    // px por unidad a distancia 1 (cámara de 35°)
  for (const caso of D.CASOS) for (const d of [8, 9, 11]) for (const inc of [10, 30, 55]) for (let g = -180; g < 180; g += 10) {
    const e = D.escena({ caso, a: 5, b: 7, c: 9, d }).datos;
    const cs = e.rotulos.map(r => { const v = P.girar(r.en.map((x, i) => (x - e.centro[i]) * e.escala), g, inc), k = F / (e.distancia - v[2]), w = r.texto.length * 7.4 + 12; return { x: Math.max(w / 2, Math.min(W - w / 2, W / 2 + v[0] * k)), y: H / 2 - v[1] * k, w, h: 22 }; });
    const y = P.separar(cs);
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) assert.ok(Math.abs(cs[i].x - cs[j].x) >= (cs[i].w + cs[j].w) / 2 || Math.abs(y[i] - y[j]) >= 22, `${caso}/${d}, giro ${g}`);
  }
});
test('girar solo cambia el punto de vista', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], dist = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
  assert.ok(Math.abs(dist(P.girar(a, 40, -25), P.girar(b, 40, -25)) - dist(a, b)) < 1e-9);
});
