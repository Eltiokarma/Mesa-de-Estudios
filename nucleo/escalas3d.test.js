// Pruebas de nucleo/escalas3d.js. Los valores esperados están hechos a mano; la cuenta va en el comentario.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./escalas3d.js');
const e = (caso, ancho, alto, fondo) => E.escena({ caso, ancho, alto, fondo });

test('iglesia: razones de la copia a la maqueta de 12 × 18 × 24 cm, las dos en cm', () => {
  const r = e('iglesia', 6, 9, 8);            // 6/12 = 1/2, 9/18 = 1/2, 8/24 = 1/3
  assert.deepEqual(r.razones.map(q => [q.p, q.q]), [[6, 12], [9, 18], [8, 24]]);
  assert.equal(r.iguales, false);
  assert.equal(e('iglesia', 6, 9, 12).iguales, true);   // 12/24 = 1/2
  assert.equal(e('iglesia', 4, 6, 8).iguales, true);    // 4/12 = 6/18 = 8/24 = 1/3
  assert.equal(e('iglesia', 2, 3, 4).iguales, true);    // 1/6 las tres
  assert.equal(e('iglesia', 7, 10, 13 - 1).iguales, false);
  // Una razón compara cantidades en la misma unidad: las seis medidas van en cm, y los nombres no hablan de metros.
  assert.deepEqual(r.datos.cotas.map(c => c.texto), ['6 cm', '9 cm', '8 cm', '12 cm', '18 cm', '24 cm']);
  assert.deepEqual(r.datos.nombres.map(n => n.texto), ['Copia', 'Maqueta']);
  assert.ok(!/ m\b|100 veces/.test(r.datos.alt), r.datos.alt);
});
test('librero: 8 × 12 × 4 dm', () => {
  assert.equal(e('librero', 6, 9, 8).iguales, false);   // 6/8 = 9/12 = 3/4, pero 8/4 = 2
  assert.equal(e('librero', 6, 9, 3).iguales, true);    // 3/4 las tres
  assert.equal(e('librero', 4, 6, 2).iguales, true);    // 1/2 las tres
});
test('cajas: el volumen no crece como los lados', () => {
  const dos = e('cajas', 6, 8, 2), tres = e('cajas', 9, 12, 3), otra = e('cajas', 6, 9, 8);
  // 6·8·2 = 96 y 3·4·1 = 12: 96/12 = 8 (2 a lo ancho, 2 a lo alto, 2 al fondo)
  assert.deepEqual([dos.iguales, dos.vCopia, dos.vBase, dos.veces, dos.enteras], [true, 96, 12, 8, 8]);
  // 9·12·3 = 324; 324/12 = 27 = 3·3·3
  assert.deepEqual([tres.iguales, tres.vCopia, tres.veces, tres.enteras], [true, 324, 27, 27]);
  // 6·9·8 = 432; 432/12 = 36, pero a lo alto solo entran 2 enteras: 2·2·8 = 32
  assert.deepEqual([otra.iguales, otra.veces, otra.enteras], [false, 36, 32]);
  assert.equal(e('cajas', 2, 12, 12).enteras, 0);       // 2 cm de ancho: no entra ninguna de 3
});
test('barra: a : b = b : c da el mismo volumen que el cubo de lado b', () => {
  const r = e('barra', 8, 4, 2);              // 8/4 = 4/2 = 2; 8·4·2 = 64 = 4·4·4
  assert.deepEqual([r.iguales, r.vCopia, r.vBase], [true, 64, 64]);
  assert.deepEqual([e('barra', 12, 6, 3).vCopia, e('barra', 12, 6, 3).vBase], [216, 216]);   // 12·18 = 216 = 6·36
  const s = e('barra', 6, 9, 8);              // 6·72 = 432; 9·81 = 729
  assert.deepEqual([s.iguales, s.vCopia, s.vBase], [false, 432, 729]);
  for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) for (let c = 1; c <= 12; c++) assert.equal(e('barra', a, b, c).iguales, a * b * c === b * b * b);
});
test('las figuras se dibujan con sus medidas, a la misma escala y sin salirse de su caja', () => {
  const lim = (cs, j) => [Math.min(...cs.map(c => c.en[j] - c.tam[j] / 2)), Math.max(...cs.map(c => c.en[j] + c.tam[j] / 2))];
  const mide = (r, id) => [0, 1, 2].map(j => { const [a, b] = lim(r.datos.cuerpos.filter(c => c.id.startsWith(`${id}-`)), j); return Math.round((b - a) * 100) / 100; });
  // Las ventanas y las puertas de la iglesia sobresalen un poco del muro: hasta 1,5 % de la medida.
  const cerca = (xs, ys) => xs.forEach((x, i) => assert.ok(x >= ys[i] && x <= ys[i] * 1.015, `${xs} y ${ys}`));
  cerca(mide(e('iglesia', 6, 9, 8), 'copia'), [6, 9, 8]); cerca(mide(e('iglesia', 6, 9, 8), 'maqueta'), [12, 18, 24]);
  assert.deepEqual(mide(e('librero', 6, 9, 8), 'copia'), [6, 9, 8]);
  assert.deepEqual(mide(e('librero', 6, 9, 8), 'original'), [8, 12, 4]);
});
test('las cajas chicas de adentro no se salen de la grande ni se cruzan', () => {
  for (const [a, b, c] of [[6, 8, 2], [9, 12, 3], [12, 12, 12], [7, 11, 5]]) {
    const r = e('cajas', a, b, c), d = r.datos.cuerpos.find(q => q.id === 'dentro-0'), G = r.datos.cuerpos.find(q => q.id === 'grande');
    assert.equal(d.copias.length, r.enteras);
    assert.equal(new Set(d.copias.map(String)).size, r.enteras);
    for (const s of d.copias) for (let j = 0; j < 3; j++) assert.ok(Math.abs(d.en[j] + s[j] - G.en[j]) + d.tam[j] / 2 <= G.tam[j] / 2 + 1e-9);
  }
});
test('barra: el cubo lleva una sola medida, su alto, que es el alto de la barra', () => {
  const c = e('barra', 6, 9, 8).datos.cotas;      // barra 6, 9 y 8 cm; cubo de 9 cm de lado
  assert.deepEqual(c.map(q => [q.color, q.eje, q.texto]), [['c-o', 0, '6 cm'], ['c-o', 1, '9 cm'], ['c-o', 2, '8 cm'], ['c-i', 1, '9 cm']]);
  for (const caso of ['iglesia', 'librero', 'cajas']) assert.equal(e(caso, 6, 9, 8).datos.cotas.length, 6);
});
test('con una medida grande la vista se aleja, y los dos objetos siguen a la misma escala', () => {
  for (const caso of E.CASOS) {
    const chica = e(caso, 8, 8, 8).datos.escala, grande = e(caso, 12, 8, 8).datos.escala;   // la barra se aleja desde 9; los demás, desde 10
    assert.ok(grande < chica, `${caso}: ${grande} y ${chica}`);
    assert.equal(e(caso, 9, 12, 3).datos.escala, grande);
  }
});
test('todo es finito y las entradas raras se ajustan a la grilla', () => {
  for (const caso of E.CASOS) for (const v of [1, 6, 12]) assert.ok(!/null|NaN/.test(JSON.stringify(e(caso, v, 13 - v, v))));
  assert.deepEqual(E.escena({ caso: 'nada', ancho: 0, alto: 99 }).copia, [1, 12, 1]);
});
