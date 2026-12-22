// Pruebas de nucleo/polinomios3d.js. Los volúmenes de los casos fijos se calcularon a mano (la cuenta, en el comentario).
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./polinomios3d.js');
const TODOS = M.CASOS.flatMap(caso => [2, 3, 4, 5].flatMap(x => [1, 2, 3].map(n => ({ caso, x, n }))));
const vol = p => p.tam[0] * p.tam[1] * p.tam[2];

test('volumen y escritura, calculados a mano', () => {
  const filas = [
    ['pedido', 4, 2, [64, 32, 12, 2], 110, 'x³ + 2x² + 3x + 2'],      // 4·4·4; 2·16; 3·4; 2
    ['pedido', 2, 3, [8, 12, 6, 2], 28, 'x³ + 3x² + 3x + 2'],         // 2·2·2; 3·4; 3·2; 2
    ['letras', 4, 2, [96, 72], 168, '2x²y + 2xy²'],                   // 2·(4·4·3); 2·(4·3·3)
    ['letras', 5, 1, [75, 90], 165, 'x²y + 2xy²'],                    // 5·5·3; 2·(5·3·3)
    ['producto', 3, 3, [27, 54, 33, 6], 120, 'x³ + 6x² + 11x + 6'],   // 5·4·6 = 120; 27 + 6·9 + 11·3 + 6
    ['producto', 2, 1, [8, 16, 10, 2], 36, 'x³ + 4x² + 5x + 2'],      // 4·3·3 = 36; 8 + 4·4 + 5·2 + 2
    ['comparar', 4, 3, [64, 48], 112, 'x³'],                          // 4·4·4; 3·16
    ['escala', 4, 2, [512, 64, 8, 1], 585, 'x³ + x² + x + 1'],        // 8·8·8; 8·8; 8; 1
  ];
  for (const [caso, x, n, partes, total, poli] of filas) {
    const r = M.escena({ caso, x, n, t: 0 });
    assert.deepEqual(r.partes, partes, `${caso} ${x} ${n}`); assert.equal(r.volumen, total); assert.equal(r.poli, poli);
  }
  assert.deepEqual(M.escena({ caso: 'producto', x: 3, n: 3, t: 0 }).medidas, [5, 4, 6]);
  assert.deepEqual(M.escena({ caso: 'escala', x: 4, n: 2, t: 0 }).copias, [8, 4, 2]);
});

test('lo que se dibuja suma el volumen que se escribe, en todos los casos', () => {
  for (const v of TODOS) { const r = M.escena({ ...v, t: 0 }); assert.equal(r.piezas.reduce((s, p) => s + vol(p), 0), r.volumen, JSON.stringify(v)); assert.equal(r.partes.reduce((a, b) => a + b), r.volumen); }
});

test('de frente no se distinguen: el cubo y la losa, y las dos cajas, tienen el mismo ancho y el mismo alto', () => {
  const de = (caso, id) => M.escena({ caso, x: 5, n: 2, t: 0 }).piezas.find(p => p.id === id).tam;
  assert.deepEqual([de('pedido', 'cubo'), de('pedido', 'losa1')], [[5, 5, 5], [5, 5, 1]]);
  assert.deepEqual([de('pedido', 'barra1'), de('pedido', 'cubito1')], [[1, 1, 5], [1, 1, 1]]);
  assert.deepEqual([de('letras', 'a1'), de('letras', 'b1')], [[5, 3, 5], [5, 3, 3]]);
});

test('en todo momento las piezas quedan sobre el piso y ninguna atraviesa a otra', () => {
  for (const v of TODOS) for (let t = 0; t <= 100; t += 2) {
    const r = M.escena({ ...v, t }), cs = r.piezas.map(p => { const c = M.pose(p, t); return c.map((m, k) => [m - p.tam[k] / 2, m + p.tam[k] / 2]); });
    for (const c of cs) assert.ok(c[1][0] > -1e-9);
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++)
      assert.ok([0, 1, 2].some(k => cs[i][k][1] <= cs[j][k][0] + 1e-9 || cs[j][k][1] <= cs[i][k][0] + 1e-9), `${JSON.stringify(v)} t=${t}: ${r.piezas[i].id} y ${r.piezas[j].id}`);
  }
});

test('juntas, las piezas llenan la caja del producto, el cubo grande y el fondo de las losas', () => {
  const lados = (v, f) => { const r = M.escena({ ...v, t: 100 }), ps = r.piezas.filter(f); return [0, 1, 2].map(k => Math.round(1e6 * (Math.max(...ps.map(p => M.pose(p, 100)[k] + p.tam[k] / 2)) - Math.min(...ps.map(p => M.pose(p, 100)[k] - p.tam[k] / 2)))) / 1e6); };
  for (const { x, n } of TODOS.filter(v => v.caso === 'pedido')) {
    assert.deepEqual(lados({ caso: 'producto', x, n }, () => true), [x + 2, x + 1, x + n]);
    assert.deepEqual(lados({ caso: 'escala', x, n }, p => p.id[0] === 'c'), [n * x, n * x, n * x]);
    assert.deepEqual(lados({ caso: 'comparar', x, n }, p => p.id !== 'cubo'), [x, x, n]);
  }
});

test('los rótulos de las piezas las acompañan mientras se juntan, y siempre hay alguno a la vista', () => {
  // A mano, «Un pedido» con x = 4, n = 2 y t = 100: las dos losas van de x = 5,7 (4 + 1,7) a x = 0 y no cambian de
  // altura; sus centros en z pasan de −0,5 y −2,6 a 1,5 y 0,5: se corren 2 y 3,1, en promedio 2,55.
  const r0 = M.escena({ caso: 'pedido', x: 4, n: 2, t: 0 }).rotulos.find(q => q.id === 'losa'), r1 = M.escena({ caso: 'pedido', x: 4, n: 2, t: 100 }).rotulos.find(q => q.id === 'losa');
  r1.en.forEach((v, k) => assert.ok(Math.abs(v - r0.en[k] - [-5.7, 0, 2.55][k]) < 1e-9, `eje ${k}: ${v - r0.en[k]}`));
  for (const v of TODOS) for (let t = 0; t <= 100; t += 5) {
    const r = M.escena({ ...v, t }), ver = r.rotulos.filter(q => M.seVe(q, r.datos));
    assert.ok(ver.length + r.cotas.filter(c => M.seVe(c, r.datos)).length >= 1 && (ver.length >= 1 || (v.caso === 'producto' && t >= M.T1)), `${JSON.stringify(v)} t=${t}`);   // armada, la caja lleva sus tres medidas
    if (v.caso !== 'producto' && v.caso !== 'comparar') assert.equal(ver.every(q => q.ver === (t >= M.T1 ? 'armado' : 'suelto')), true);
  }
  // Las medidas no viajan: solo se ven con las piezas quietas.
  const d = M.escena({ caso: 'pedido', x: 4, n: 2, t: 50 }).datos;
  assert.equal(M.seVe(d.cotas.find(c => c.id === 'uno'), d), false);
});

test('«Producto»: ninguna medida lleva color de variable y el tercer factor se escribe con n', () => {
  const r = M.escena({ caso: 'producto', x: 4, n: 2, t: 100 });
  assert.deepEqual(r.cotas.map(c => c.color), [null, null, null, null]);
  assert.equal(r.factores, '(x + 2)(x + 1)(x + n)'); assert.equal(r.cotas.find(c => c.id === 'fondo').texto, 'x + n = 6');   // 4 + 2
  assert.equal(M.escena({ caso: 'escala', x: 5, n: 1, t: 0 }).rotulos.find(q => q.id === 'sueltob').texto, 'x');
});
