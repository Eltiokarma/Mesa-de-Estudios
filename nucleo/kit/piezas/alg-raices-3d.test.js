const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-raices-3d.js');
const M = require('../../raices3d.js');
const datos = (caso, pedido, x) => M.escena({ caso, pedido, x }).datos;

test('el respaldo es un SVG sano y trae todos los rótulos', () => {
  for (const caso of M.CASOS) for (const pedido of M.PEDIDOS) for (let x = 0; x <= 15; x += 0.5) {
    const d = datos(caso, pedido, x), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${pedido} ${x}`);
    assert.equal(s, P.dibujar(d));
    for (const r of P.rotulos(d).concat(P.rotulosTubo(d))) assert.ok(s.includes(r.texto), r.texto);
    assert.equal(s.includes('kit-tubo'), d.posible, 'sin objeto, el tubo queda vacío');
    assert.ok(!/height="-/.test(s));
  }
});
test('las medidas se leen en la figura, y x cambia de color al ser raíz', () => {
  const t = (...a) => P.rotulos(datos(...a)).map(r => r.texto);
  assert.deepEqual(t('bandeja', 'medio', 5), ['V = x(48 − 2x)(30 − 2x)', 'largo 38 cm', 'ancho 20 cm', 'alto x = 5 cm']);
  assert.deepEqual(t('jardinera', 'medio', 4), ['V = x(x + 9)(15 − x)', 'largo 13 cm', 'ancho x = 4 cm', 'alto 11 cm']);
  assert.deepEqual(t('lata', 'medio', 12), ['V = πx²(21 − 2x)', 'radio x = 12 cm', 'alto −3 cm']);
  const color = x => P.rotulos(datos('bandeja', 'medio', x)).find(r => /alto/.test(r.texto)).color;
  assert.equal(color(5), 'c-i'); assert.equal(color(2), 'c-f'); assert.equal(color(11), 'c-f');
});
test('el alt dice medidas y volúmenes', () => {
  assert.match(P.alt(datos('bandeja', 'medio', 5)), /largo 38 cm, ancho 20 cm, alto 5 cm\. Caben 3.800 cm³ y se piden 2.288 cm³/);
});
test('separar deja los rótulos sin pisarse y dentro del lienzo', () => {
  const cs = [[100, 200], [110, 203], [120, 190], [90, 10], [95, 12]].map(([x, y]) => ({ x, y, w: 120, h: 18 })), ys = P.separar(cs, 240);
  ys.forEach((y, i) => { assert.ok(y >= 11 && y <= 229); ys.forEach((z, j) => { if (j > i) assert.ok(Math.abs(y - z) >= 20, `${i} y ${j}`); }); });
});
