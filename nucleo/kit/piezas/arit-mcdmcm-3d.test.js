// Pruebas de la pieza arit-mcdmcm-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./arit-mcdmcm-3d.js');
const D = require('../../mcdmcm3d.js');
const NUM = [[12, 8, 6], [12, 12, 8], [2, 2, 2], [7, 11, 5], [4, 6, 8]], MED = [1, 2, 5, 12, 24, 60];
const todas = f => { for (const caso of D.CASOS) for (const [a, b, c] of NUM) for (const m of MED) f(t => D.escena({ caso, a, b, c, m, t }).datos, `${caso} ${a} ${b} ${c} ${m}`); };

test('el respaldo es un SVG sano y puro, con todos los rótulos', () => todas((d, q) => {
  for (const t of [0, 7.5, 60]) {
    const s = P.dibujar(d(t));
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), q);
    assert.equal(s, P.dibujar(d(t)));
    for (const r of d(t).rotulos) assert.ok(s.includes(r.texto), `${q}: falta «${r.texto}»`);
  }
}));
test('el alt dice los números del motor', () => {
  const al = (caso, m) => P.alt(D.escena({ caso, a: 12, b: 8, c: 6, m }).datos);
  assert.match(al('caja', 2), /caben 72 y la llenan justo/);
  assert.match(al('poza', 2), /entran 84 enteras y la cubren justo/);
  assert.match(al('kits', 4), /3, 2 y 1 en cada una, y sobran 0, 0 y 2/);
  assert.match(al('ladrillos', 24), /cierra justo con 24/);
  assert.match(al('faros', 24), /segundo 24: ahí destellan los tres/);
});
test('el tiempo no rearma la escena y el presupuesto se cumple (60 mallas, 20 000 triángulos)', () => todas((d, q) => {
  for (const t of [0.5, 12, 24, 60]) assert.equal(P.forma(d(t)), P.forma(d(0)), q);
  assert.ok(P.mallas(d(0)) <= 60, `${q}: ${P.mallas(d(0))} mallas`);
  assert.ok(P.triangulos(d(0)) <= 20000, `${q}: ${P.triangulos(d(0))} triángulos`);
}));
test('girar solo cambia el punto de vista', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (const [g, i] of [[35, 20], [-80, 60]]) assert.ok(Math.abs(dist(P.girar(a, g, i), P.girar(b, g, i)) - dist(a, b)) < 1e-9);
});
test('los rótulos de los faros no se pisan en ningún giro a 360 px: el que choca sube', () => {
  const F = 501;                                     // px por unidad a distancia 1 (lienzo de 316 px, cámara de 35°)
  for (const m of [2, 24, 60]) for (const inc of [0, 22, 45]) for (let g = -180; g < 180; g += 5) {
    const d = D.escena({ caso: 'faros', a: 12, b: 8, c: 6, m, t: 24 }).datos;
    const pr = p => { const v = P.girar(p, g, inc), k = F / (d.distancia - v[2]); return [v[0] * k, -v[1] * k]; };
    const pts = d.rotulos.map(r => ({ p: r.p.map((x, i) => (x - d.centro[i]) * d.escala), w: r.texto.startsWith('cada') ? 80 : 45 }));
    const q = P.apartar(pts, pr, 0.05).map(pr);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(Math.abs(q[i][0] - q[j][0]) >= (pts[i].w + pts[j].w) / 2 || Math.abs(q[i][1] - q[j][1]) >= 24, `m ${m}, giro ${g}, inclinación ${inc}`);
  }
});
test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.ok(dE > 0.12, `${n} (${c}) se parece a ${v} (${cv}): ${dE.toFixed(3)}`);
  }
});
