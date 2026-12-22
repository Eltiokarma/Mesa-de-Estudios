// Pruebas del motor interes3d. Los valores están hechos a mano; la cuenta va en el comentario.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./interes3d.js');
const igual = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m || ''} ${a} ≠ ${b}`);

test('préstamo: el bloque suma el monto compuesto', () => {
  // 12 %: 1000 → 1120 → 1120 + 134,40 = 1254,40 → 1254,40 + 150,528 = 1404,928
  igual(M.cuenta({ caso: 'prestamo', r: 12, n: 1 }).compuesto, 1120);
  igual(M.cuenta({ caso: 'prestamo', r: 12, n: 2 }).compuesto, 1254.4);
  igual(M.cuenta({ caso: 'prestamo', r: 12, n: 3 }).compuesto, 1404.928);
  // 30 %: 1000 → 1300 → 1690 → 2197
  igual(M.cuenta({ caso: 'prestamo', r: 30, n: 3 }).compuesto, 2197);
});
test('piezas de 30 % y 3 periodos: 3 losas de 300, 3 barras de 90 y una esquina de 27', () => {
  const ps = M.bloque(3, 3), de = k => ps.filter(p => p.lados === k).map(p => Math.round(p.soles * 1e6) / 1e6);
  assert.deepEqual([de(0), de(1), de(2), de(3)], [[1000], [300, 300, 300], [90, 90, 90], [27]]);   // 10·10·3, 10·3·3, 3·3·3
});
test('simple contra compuesto: al simple le faltan las barras y la esquina', () => {
  // 18 %, 3 periodos: simple 1000 + 3 × 180 = 1540; compuesto 1180 → 1392,40 → 1643,032; diferencia 103,032
  const q = M.cuenta({ caso: 'contraste', r: 18, n: 3 });
  igual(q.simple, 1540); igual(q.compuesto, 1643.032); igual(q.extra, 103.032);
  // Con un periodo son iguales: 1000 + 60 = 1060
  const u = M.cuenta({ caso: 'contraste', r: 6, n: 1 }); igual(u.simple, 1060); igual(u.compuesto, 1060); igual(u.extra, 0);
});
test('más seguido: la tasa nominal se reparte', () => {
  // 30 % en 3 veces es 10 % cada vez: 1100 → 1210 → 1331; una vez, 1300. 12 % en 2 veces es 6 %: 1060 → 1123,60
  const q = M.cuenta({ caso: 'seguido', r: 30, n: 3 }); igual(q.gn, 1); igual(q.simple, 1300); igual(q.compuesto, 1331); igual(q.extra, 31);
  igual(M.cuenta({ caso: 'seguido', r: 12, n: 2 }).compuesto, 1123.6);
});
test('caja: billetes × soles por billete × periodos', () => {
  igual(M.cuenta({ caso: 'caja', r: 12, n: 3 }).interes, 360);   // 10 × 12 × 3
  igual(M.cuenta({ caso: 'caja', r: 18, n: 2 }).interes, 360);   // 10 × 18 × 2
});
test('las piezas armadas se tocan y no se pisan; separadas no cambian de tamaño', () => {
  for (const n of [1, 2, 3]) for (const sep of [0, 3]) {
    const ps = M.bloque(1.8, n, true, sep), lo = (p, e) => p.en[e] - p.tam[e] / 2, hi = (p, e) => p.en[e] + p.tam[e] / 2;
    ps.forEach((a, i) => ps.slice(i + 1).forEach(b => assert.ok([0, 1, 2].some(e => hi(a, e) <= lo(b, e) + 1e-9 || hi(b, e) <= lo(a, e) + 1e-9))));
    if (!sep) { const lado = e => Math.max(...ps.map(p => hi(p, e))); igual(lado(0) * lado(1) * lado(2), ps.reduce((s, p) => s + p.soles, 0)); }
  }
});
test('el volumen de los cuerpos dibujados son los soles que dice la cuenta, también separados', () => {
  const vol = cs => cs.reduce((s, c) => s + c.tam[0] * c.tam[1] * c.tam[2], 0);
  for (const r of [6, 18, 30]) for (const n of [1, 2, 3]) for (const t of [0, 0.5, 1]) {
    const de = (caso, pre) => vol(M.escena({ caso, r, n, t }).datos.cuerpos.filter(c => c.rejilla && c.id.startsWith(pre)));
    const c = M.cuenta({ caso: 'contraste', r, n }), s = M.cuenta({ caso: 'seguido', r, n });
    igual(de('prestamo', 'a'), c.compuesto); igual(de('contraste', 'a'), c.simple); igual(de('contraste', 'b'), c.compuesto);
    igual(de('seguido', 'a'), s.simple); igual(de('seguido', 'b'), s.compuesto); igual(de('caja', 'i'), M.cuenta({ caso: 'caja', r, n }).interes);
  }
});
