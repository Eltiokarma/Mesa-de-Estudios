const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./raices3d.js');
const e = (caso, pedido, x) => M.escena({ caso, pedido, x });

test('volúmenes calculados a mano', () => {
  // bandeja, x = 2: 2 · 44 · 26 = 2288;  x = 11: 11 · 26 · 8 = 2288;  x = 6: 6 · 36 · 18 = 3888;  x = 5: 5 · 38 · 20 = 3800
  for (const [x, V] of [[0, 0], [2, 2288], [5, 3800], [6, 3888], [11, 2288], [15, 0]]) assert.equal(M.volumen('bandeja', x), V);
  // jardinera, x = 4: 4 · 13 · 11 = 572;  x = 13: 13 · 22 · 2 = 572;  x = 9: 9 · 18 · 6 = 972
  for (const [x, V] of [[0, 0], [4, 572], [9, 972], [13, 572], [15, 0]]) assert.equal(M.volumen('jardinera', x), V);
  // lata (sin π), x = 4,5: 20,25 · 12 = 243;  x = 9: 81 · 3 = 243;  x = 7: 49 · 7 = 343;  x = 12: 144 · (−3) = −432
  for (const [x, V] of [[0, 0], [4.5, 243], [7, 343], [9, 243], [10.5, 0], [12, -432]]) assert.equal(M.volumen('lata', x), V);
  // pecera (sin π), x = 6: 36 · 16,5 / 3 = 198;  media esfera, x = 7,5: 2/3 · 421,875 = 281,25;  llena: 4/3 · 421,875 = 562,5
  for (const [x, V] of [[0, 0], [6, 198], [7.5, 281.25], [15, 562.5]]) assert.equal(M.volumen('pecera', x), V);
});

test('las medidas multiplicadas dan el volumen', () => {
  for (let x = 0; x <= 15; x += 0.5) {
    for (const caso of ['bandeja', 'jardinera']) assert.ok(Math.abs(e(caso, 'medio', x).medidas.reduce((p, m) => p * m.v, 1) - M.volumen(caso, x)) < 1e-6);
    const [r, h] = e('lata', 'medio', x).medidas; assert.ok(Math.abs(r.v * r.v * h.v - M.volumen('lata', x)) < 1e-6);
    // El borde de arriba de la lata toca el cono: a esa altura, el radio del cono es 10,5 · (21 − alto)/21.
    assert.ok(Math.abs(M.CONO.r * (M.CONO.h - h.v) / M.CONO.h - r.v) < 1e-9);
  }
  // La pecera, contra la suma de 20 000 discos de radio √(15z − z²).
  for (const x of [3, 6, 11, 15]) { let s = 0; const n = 20000; for (let i = 0; i < n; i++) { const z = (i + 0.5) * x / n; s += (15 * z - z * z) * x / n; } assert.ok(Math.abs(s - M.volumen('pecera', x)) < 1e-4); }
});

test('las x del control que cumplen cada pedido, y ninguna otra', () => {
  const hallar = (caso, p) => { const l = []; for (let x = 0; x <= 15; x += 0.5) if (e(caso, p, x).cumple) l.push(x); return l; };
  assert.deepEqual(Object.fromEntries(M.CASOS.map(c => [c, M.PEDIDOS.map(p => hallar(c, p))])), {
    bandeja: [[0, 15], [2, 11], [6]], jardinera: [[0, 15], [4, 13], [9]], lata: [[0, 10.5], [4.5, 9], [7]], pecera: [[0], [6], [15]],
  });
});

test('el pedido mayor es raíz doble y ningún x posible da más', () => {
  for (const [caso, x] of [['bandeja', 6], ['jardinera', 9], ['lata', 7], ['pecera', 15]]) {
    const [a, b, c] = M.OBJ[caso].cs;
    assert.ok(Math.abs(3 * a * x * x + 2 * b * x + c) < 1e-9, `${caso}: la derivada es 0 en ${x}`);
    for (let t = 0; t <= 15; t += 0.01) if (e(caso, 'maximo', t).posible) assert.ok(M.volumen(caso, t) <= M.pedido(caso, 'maximo') + 1e-6);
  }
});

test('una lata de más de 10,5 cm de radio no existe', () => {
  const r = e('lata', 'medio', 12);
  assert.equal(r.posible, false); assert.equal(r.cumple, false); assert.equal(r.falta.id, 'alto'); assert.equal(r.falta.v, -3);
  assert.match(r.datos.alt, /alto saldría −3 cm/);
  // El medidor (el tubo) no guarda la escala del objeto: lo dice el texto alternativo.
  assert.match(e('lata', 'medio', 5).datos.alt, /El medidor de al lado no está a escala\.$/);
});

test('textos con coma decimal, π y ≈', () => {
  assert.equal(M.num(-1234.5), '−1 234,5');
  assert.equal(e('lata', 'medio', 5.5).datos.textoV, '302,5π cm³');      // 30,25 · 10
  assert.equal(e('pecera', 'medio', 5).textoV, '≈ 145,8π');              // 25 · 17,5 / 3 = 145,83…
  assert.equal(e('pecera', 'medio', 1.5).textoP, '−182,2π');               // 2,25 · 21 / 3 = 15,75 ≈ 15,8;  15,8 − 198 = −182,2
  assert.equal(e('bandeja', 'cero', 5).textoK, '0');
});
