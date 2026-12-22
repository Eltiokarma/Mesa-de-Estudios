// Pruebas de alcance3d: los valores se calcularon a mano (la cuenta va en cada comentario).
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./alcance3d.js');
const c = (caso, x, d, h) => A.calcular({ caso, x, d, h });
const casi = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('distancia en la línea y en el espacio', () => {
  let q = c('antena', 5, 4, 4);          // |5 − 8| = 3; 9 + 16 + 16 = 41; √41 = 6,4031… (6,403² = 40,998)
  assert.equal(q.s, 3); assert.equal(q.D2, 41); casi(q.D, 6.4031, 1e-4); assert.equal(q.rel, '<'); assert.equal(q.estado, 'hay señal');
  q = c('antena', 12, 4, 7);             // |12 − 8| = 4; 16 + 16 + 49 = 81 = 9²
  assert.equal(q.D, 9); assert.equal(q.rel, '='); assert.ok(q.exacta);
  q = c('dron', 1, 2, 9);                // |1 − 7| = 6; 36 + 4 + 81 = 121 = 11²
  assert.equal(q.D, 11); assert.equal(q.rel, '=');
  q = c('sismo', 16, 6, 8);              // |16 − 9| = 7; 49 + 36 + 64 = 149 > 100
  assert.equal(q.D2, 149); assert.equal(q.estado, 'no se siente (modelo)');
});
test('con D = R: dos puntos, uno o ninguno', () => {
  assert.deepEqual(c('antena', 0, 4, 4).puntos, [1, 15]);   // 81 − 16 − 16 = 49 = 7²; 8 ∓ 7
  assert.deepEqual(c('antena', 0, 4, 7).puntos, [4, 12]);   // 81 − 16 − 49 = 16 = 4²; 8 ∓ 4
  assert.deepEqual(c('antena', 0, 0, 9).puntos, [8]);       // 81 − 0 − 81 = 0
  assert.deepEqual(c('antena', 0, 1, 9).puntos, []);        // 81 − 1 − 81 = −1
  assert.deepEqual(c('dron', 0, 6, 7).puntos, [1, 13]);     // 121 − 36 − 49 = 36 = 6²; 7 ∓ 6
  assert.deepEqual(c('sismo', 0, 6, 8).puntos, [9]);        // 100 − 36 − 64 = 0
  assert.deepEqual(c('sismo', 0, 0, 8).puntos, [3, 15]);    // 100 − 64 = 36 = 6²; 9 ∓ 6
});
test('en el cable solo sirve la estaca en tierra firme', () => {
  let q = c('cable', 10, 4, 7);          // 81 − 16 − 49 = 16; 6 ∓ 4 = 2 y 10; el río ocupa de 0 a 3
  assert.deepEqual(q.puntos, [2, 10]); assert.deepEqual(q.sirven, [10]); assert.equal(q.estado, 'tenso');
  q = c('cable', 2, 4, 7);               // |2 − 6| = 4; 16 + 16 + 49 = 81 = 9²: cumple la cuenta, pero 2 ≤ 3 es río
  assert.equal(q.rel, '='); assert.ok(q.enRio); assert.equal(q.estado, 'tenso, pero termina en el río');
  q = c('cable', 3, 4, 4);               // |3 − 6| = 3; 9 + 16 + 16 = 41 < 81; el borde x = 3 todavía es río
  assert.ok(q.enRio); assert.equal(q.estado, 'flojo; termina en el río');
  q = c('cable', 0, 8, 9);               // |0 − 6| = 6; 36 + 64 + 81 = 181 > 81: no llega, da igual dónde caiga
  assert.equal(q.estado, 'no alcanza');
  assert.ok(!c('cable', 3.5, 4, 4).enRio); assert.ok(!c('antena', 2, 4, 7).enRio);
  q = c('cable', 5, 4, 8);               // 81 − 16 − 64 = 1; 6 ∓ 1
  assert.deepEqual(q.sirven, [5, 7]);
});
test('«justo» solo con D² = R² exacto; si se lee igual sin serlo, dice de qué lado', () => {
  let q = c('antena', 8.3, 0, 9);        // 0,3² + 0 + 81 = 81,09; √81,09 = 9,00499… se lee 9, pero pasa de 9
  assert.equal(q.rel, '>'); assert.equal(q.casi, 'más'); assert.equal(q.estado, 'no llega');
  q = c('sismo', 9.2, 6, 8);             // 0,2² + 36 + 64 = 100,04; √100,04 = 10,002 se lee 10, pero pasa de 10
  assert.equal(q.rel, '>'); assert.equal(q.casi, 'más');
  q = c('antena', 8, 0, 9);              // 0 + 0 + 81 = 81 = 9²
  assert.equal(q.rel, '='); assert.equal(q.casi, null); assert.equal(q.estado, 'justo llega');
  q = c('antena', 5, 4, 4);              // √41 = 6,40: lejos de 9, sin «casi»
  assert.equal(q.casi, null);
});
test('el sismo avisa que su borde es un supuesto; la antena no tapa su mástil', () => {
  const R = caso => A.escena({ caso, x: 3, d: 4, h: 4 }).datos.rotulos.find(r => r.id === 'R').texto;
  assert.equal(R('sismo'), 'R = 10 km (supuesto)'); assert.equal(R('antena'), 'R = 9 m');
  assert.match(A.escena({ caso: 'sismo', x: 3, d: 4, h: 4 }).datos.alt, /se siente \(modelo\)/);
  const l = A.escena({ caso: 'antena', x: 3, d: 4, h: 7 }).datos.libres[0];   // mástil de 0 a h + 1,5 = 8,5: centro 4,25
  assert.equal(l.en[1], 4.25); assert.ok(l.en[1] - l.alto / 2 <= 0 && l.en[1] + l.alto / 2 >= 8.5);
});
test('la escena usa los números del motor y mide lo que dice', () => {
  const largo = b => Math.hypot(...b.de.map((v, i) => v - b.a[i]));
  for (const caso of A.NOMBRES) for (const x of [0, 5, 16]) for (const d of [0, 4, 8]) for (const h of [1, 5, 9]) {
    const { datos, calculo } = A.escena({ caso, x, d, h }), de = id => datos.cuerpos.find(b => b.id === id);
    casi(largo(de('ms')), Math.abs(x - A.CASOS[caso].a)); casi(largo(de('mr')), A.CASOS[caso].R, 0.01);
    const total = largo(de('mD')) + (de('falta').oculto ? 0 : largo(de('falta')));
    casi(total, calculo.D, 0.13);   // el extremo de la barra va 12 cm sobre el suelo
    assert.equal(!!de('tramo'), caso !== 'cable' && calculo.r2 >= 0);
    assert.ok(!/NaN|undefined|Infinity/.test(datos.alt));
  }
});
test('el tramo cubierto mide 2r, recortado a la línea', () => {
  const t = (caso, d, h) => A.escena({ caso, x: 3, d, h }).datos.cuerpos.find(b => b.id === 'tramo');
  assert.equal(t('antena', 4, 7).tam[0], 8);     // de 4 a 12
  assert.equal(t('antena', 1, 4).tam[0], 16);    // 81 − 1 − 16 = 64 = 8²: de 0 a 16
});
test('el cable flojo mide casi su largo; tenso, es recto', () => {
  const L = p => p.slice(1).reduce((s, q, i) => s + Math.hypot(...q.map((v, k) => v - p[i][k])), 0);
  casi(L(A.curvaCable([0, 9, 0], [8, 9, 0], 9, 8, 40)), 9, 0.15);     // 8 + 8f²/(3·8) con f² = 3/8 · 8 · 1 = 3 → 9
  casi(L(A.curvaCable([0, 9, 0], [12, 9, 0], 9, 12, 10)), 9);         // no alcanza: se queda en 9
});
test('el disco se recorta al terreno', () => {
  for (const [x, z] of A.disco(8, -4, 9, 0, 16, -10, 2)) assert.ok(x > -1e-9 && x < 16 + 1e-9 && z > -10 - 1e-9 && z < 2 + 1e-9);
});
