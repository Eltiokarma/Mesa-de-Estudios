// Pruebas de la pieza geo-triangulo-3d (docs/3d.md §2, regla 6): el respaldo y los rótulos dicen lo que calcula el motor,
// la animación no rearma la escena, girar conserva la figura y los rótulos terminan separados.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./geo-triangulo-3d.js');
const M = require('../../triangulos3d.js');
const datos = (caso, x, t) => M.escena({ caso, x, t }).datos;
const todos = f => { for (const caso of M.CASOS) for (let x = M.XMIN; x <= M.XMAX; x += 0.5) for (const t of [0, 40, 100]) f(datos(caso, x, t)); };

test('el respaldo es un SVG sano y trae cada rótulo', () => todos(d => {
  const s = P.dibujar(d); assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${d.caso} ${d.x}`);
  for (const r of P.rotulos(d)) assert.ok(s.includes(`>${r.texto}<`), r.texto);
}));
test('los rótulos dicen los números del motor', () => {
  const t = (c, x) => P.rotulos(datos(c, x, 40)).map(r => r.texto);
  assert.deepEqual(t('puntas', 5), ['A: 72°', 'B: 63°', 'C: 45°', 'BH = 5 cm', 'H']);
  assert.deepEqual(t('doblez', 6.5).slice(0, 2), ['29°', '29°']); assert.equal(t('doblez', 3.5)[2], '90°');
  assert.deepEqual(t('varillas', 8), ['B', 'C', 'AB = 7,7 cm', 'AC = 4,5 cm', 'BC = 8 cm']);
});
test('ni un rótulo ni el alt escriben la suma de los ángulos', () => todos(d => assert.ok(!/180|suma/.test(P.alt(d) + P.rotulos(d).map(r => r.texto).join()))));
test('el avance no cambia la forma ni los rótulos', () => {
  for (const caso of M.CASOS) { const f = t => { const d = datos(caso, 5, t); return P.forma(d) + P.rotulos(d).map(r => r.texto); }; assert.equal(f(0), f(70)); }
});
test('cada pintura de un ángulo queda dentro de su pedazo de papel', () => todos(d => (d.sectores || []).forEach(s => {
  if (!s.eje) return; const f = M.pie(s.en, s.eje), u = [s.en[0] - f[0], s.en[1] - f[1]];
  for (const p of P.anillo(s, 0, s.r)) assert.ok((p[0] - f[0]) * u[0] + (p[1] - f[1]) * u[1] >= -1e-9, `${d.caso} ${d.x} ${s.texto}`);
})));
test('girar conserva las distancias', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], q = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]);
  for (const [g, i] of [[35, 20], [170, -30]]) assert.ok(Math.abs(q(P.girar(a, g, i), P.girar(b, g, i)) - q(a, b)) < 1e-9);
});
test('separar aparta los rótulos que se pisan y no los saca del cuadro', () => {
  const l = P.separar([0, 4, 6].map(y => ({ x: 50, y: 100 + y, w: 60, h: 20 })), 220);
  l.forEach((a, i) => { assert.ok(a.y >= 10 && a.y <= 210); l.forEach((b, j) => { if (i < j) assert.ok(Math.abs(a.y - b.y) > 20); }); });
});
