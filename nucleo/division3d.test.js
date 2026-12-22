// Pruebas de nucleo/division3d.js. Los valores están calculados a mano; la cuenta va en el comentario de cada fila.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./division3d.js');
const TODOS = M.CASOS.flatMap(caso => [2, 3, 4, 5].flatMap(x => [0, 1, 2, 3, 4].map(k => ({ caso, x, k, t: 100 }))));

test('los polinomios y sus valores, a mano', () => {
  const F = [
    // 27 + 18 + 3 + 1 = 49 = 9 · 5 + 4
    ['torre', 3, 1, 'x³ + 2x² + x + 1', 'x²', 'x + 2', 'x + 1', 49, 9, 5, 4],
    // 8 + 8 + 2 + 2 = 20 = 4 · 4 + 4: los sueltos alcanzan para otra capa
    ['torre', 2, 2, 'x³ + 2x² + x + 2', 'x²', 'x + 2', 'x + 2', 20, 4, 4, 4],
    // 125 + 50 + 5 = 180 = 25 · 7 + 5
    ['torre', 5, 0, 'x³ + 2x² + x', 'x²', 'x + 2', 'x', 180, 25, 7, 5],
    // 64 + 32 + 8 + 1 = 105 = 21 · 5
    ['vitrina', 4, 0, 'x³ + 2x² + 2x + 1', 'x² + x + 1', 'x + 1', '0', 105, 21, 5, 0],
    // 8 + 8 + 4 + 5 = 25 = 7 · 3 + 4
    ['vitrina', 2, 4, 'x³ + 2x² + 2x + 5', 'x² + x + 1', 'x + 1', '4', 25, 7, 3, 4],
    // 125 + 50 + 5 + 2 = 182 = 7 · 26
    ['torta', 5, 0, 'x³ + 2x² + x + 2', 'x + 2', 'x² + 1', '0', 182, 7, 26, 0],
    // 27 + 18 + 3 + 5 = 53 = 5 · 10 + 3
    ['torta', 3, 3, 'x³ + 2x² + x + 5', 'x + 2', 'x² + 1', '3', 53, 5, 10, 3],
    // 256 − 1 = 255 = 3 · 85, con 85 = 64 + 16 + 4 + 1
    ['camiones', 4, 0, 'x⁴ − 1', 'x − 1', 'x³ + x² + x + 1', '0', 255, 3, 85, 0],
    // 81 = 2 · 40 + 1
    ['camiones', 3, 1, 'x⁴', 'x − 1', 'x³ + x² + x + 1', '1', 81, 2, 40, 1],
    // 16 + 3 = 19 = 1 · 15 + 4
    ['camiones', 2, 4, 'x⁴ + 3', 'x − 1', 'x³ + x² + x + 1', '4', 19, 1, 15, 4],
  ];
  for (const [caso, x, k, D, d, q, r, total, piso, alto, resto] of F) {
    const e = M.escena({ caso, x, k, t: 100 });
    assert.deepEqual([e.D, e.d, e.q, e.r, e.total, e.piso, e.alto, e.resto], [D, d, q, r, total, piso, alto, resto], `${caso} ${x} ${k}`);
  }
});

test('lo que se dibuja son D(x) cubos: los de las partes, sin cruzarse, y los sueltos', () => {
  for (const v of TODOS) {
    const e = M.escena(v), vistos = new Set(); let n = 0;
    const partes = e.datos.porciones.map(p => p.bloques.reduce((s, b) => s + b.tam[0] * b.tam[1] * b.tam[2], 0));
    assert.equal(partes.length, e.partes); assert.ok(partes.every(c => c === e.porParte), JSON.stringify(v));
    assert.equal(partes.reduce((a, b) => a + b, 0) + e.datos.sueltos.length, e.total);
    assert.equal(e.piso * e.alto + e.resto, e.total);
    for (const p of e.datos.porciones) for (const b of p.bloques) for (let i = 0; i < b.tam[0]; i++) for (let j = 0; j < b.tam[1]; j++) for (let l = 0; l < b.tam[2]; l++) { n++; vistos.add([b.en[0] + i, b.en[1] + j, b.en[2] + l].map(q => q.toFixed(2)).join()); }
    assert.equal(vistos.size, n, `cubos en el mismo lugar: ${JSON.stringify(v)}`);
    for (const s of e.datos.sueltos) assert.ok(s.en[0] > e.datos.medida.W + 1, 'los sueltos quedan aparte');
  }
});

test('el tiempo: vacío al inicio, las partes en orden y todo quieto al final', () => {
  for (const v of TODOS) {
    let antes = -1;
    for (let t = 0; t <= 100; t += 5) { const e = M.escena({ ...v, t }); assert.ok(e.hechas >= antes); antes = e.hechas; }
    const a = M.escena({ ...v, t: 0 }), z = M.escena(v);
    assert.equal(a.hechas, 0); assert.ok(!a.lleno && z.lleno); assert.equal(z.hechas, z.partes);
    for (const p of [...a.datos.porciones, ...a.datos.sueltos]) { assert.equal(M.lugar(p, 0).ver, false); assert.deepEqual(M.lugar(p, 100), { ver: true, mover: [0, 0, 0] }); }
  }
});

test('k solo cambia el resto, y el piso de la vitrina encierra su área', () => {
  for (const v of TODOS) { const a = M.escena({ ...v, k: 0 }), b = M.escena(v); assert.deepEqual([a.d, a.q], [b.d, b.q]); assert.equal(b.resto - a.resto, v.k); }
  for (const x of [2, 3, 4, 5]) {
    const p = M.escena({ caso: 'vitrina', x, k: 0, t: 0 }).datos.contorno.puntos;
    const area = Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[2] - b[0] * a[2]; }, 0)) / 2;
    assert.equal(area, [0, 0, 7, 13, 21, 31][x]);                   // 4+2+1, 9+3+1, 16+4+1, 25+5+1
  }
});

test('el reparto completo se ve desde 65 %: queda a la vista un buen rato de cada ciclo', () => {
  // Las partes llegan de 5 a 55 y los sueltos, de 55 a 65. La mesa abre en 100 y baja a 10 por segundo:
  // (100 − 65) ÷ 10 = 3,5 s con d, q y r completos antes de que empiece a desarmarse.
  assert.deepEqual([M.T0, M.T1, M.T2], [5, 55, 65]);
  for (const v of TODOS) {
    const a = M.escena({ ...v, t: 60 }), b = M.escena({ ...v, t: 65 }), c = M.escena({ ...v, t: 75 });
    assert.equal(a.hechas, a.partes); assert.equal(a.lleno, false);          // a 60 % faltan cubos sueltos por caer (o el último instante)
    assert.ok(b.lleno && c.lleno);
    for (const e of [b, c]) assert.deepEqual(e.datos.rotulos.map(r => r.ver), [true, true, true, true]);
    for (const s of b.datos.sueltos) assert.deepEqual(M.lugar(s, 65).mover, [0, 0, 0]);
  }
});
