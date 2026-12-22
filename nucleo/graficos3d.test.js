// Pruebas de nucleo/graficos3d.js: los valores esperados están calculados a mano (la cuenta va en cada comentario).
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('./graficos3d.js');
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const de = (e, id) => e.datos.cuerpos.find(c => c.id === id);
const rot = e => e.datos.rotulos.map(r => r.texto);

test('pilas: un paquete por kilo, y el lugar cambia el orden pero no los datos', () => {
  const orden = p => G.escena({ caso: 'pilas', u: 7, p }).orden.map(q => q.v);
  assert.deepEqual(orden('cerca'), [7, 3, 4, 5, 6]);
  assert.deepEqual(orden('medio'), [3, 4, 7, 5, 6]);
  assert.deepEqual(orden('lejos'), [3, 4, 5, 6, 7]);
  assert.equal(de(G.escena({ caso: 'pilas', u: 7, p: 'lejos' }), 'pilaTu pila').n, 7);
  assert.equal(de(G.escena({ caso: 'pilas', u: 7, p: 'lejos' }), 'pilaA').n, 3);
});
test('pilas: con 3 kg cada una, la de A, que está cerca, se ve más de 1,5 veces la del fondo', () => {
  const e = G.escena({ caso: 'pilas', u: 3, p: 'lejos' }), d = e.datos, ve = id => G.aparente(d, de(e, id).en, 3 * 0.6);
  // Bases a z = ±6 · 0,4 = ±2,4. Al ojo: 7,9 ∓ 2,4 · cos 33° · cos 15° = 7,9 ∓ 1,94; la base baja 0,58 y suma 0,15.
  // Razón: (7,9 + 1,94 + 0,15) ÷ (7,9 − 1,94 + 0,15) = 9,99 ÷ 6,11 = 1,64.
  assert.ok(Math.abs(ve('pilaA') / ve('pilaTu pila') - 1.64) < 0.01);
});
test('torta: 24 alumnos a 15° cada uno', () => {
  const e = G.escena({ caso: 'torta', u: 6, p: 'cerca' });
  // 24 − 6 − 6 = 12: coco 6 y lúcuma 6. 6 × 15° = 90°.
  assert.deepEqual(e.partes.map(q => q.v), [6, 6, 6, 6]); assert.equal(e.grados, 90);
  // u = 7: quedan 11, coco 6 y lúcuma 5; 7 × 15° = 105°.
  const s = G.escena({ caso: 'torta', u: 7, p: 'lejos' });
  assert.deepEqual(s.partes.map(q => q.v), [7, 6, 6, 5]); assert.equal(s.grados, 105);
  for (let u = 1; u <= 8; u++) for (const p of G.LUGARES) {
    const q = G.escena({ caso: 'torta', u, p }).partes;
    assert.equal(q.reduce((a, x) => a + x.v, 0), 24); assert.equal(q.reduce((a, x) => a + x.grados, 0), 360);
    cerca(q[3].a1 - q[0].a0, 2 * Math.PI);
  }
  // Cerca, la mitad de tu tajada apunta al alumno (0); lejos, al lado contrario (π).
  cerca((e.partes[0].a0 + e.partes[0].a1) / 2, 0); cerca((s.partes[0].a0 + s.partes[0].a1) / 2, Math.PI);
});
test('cajas: el dato crece u ÷ 4 y la caja, tres veces ese factor', () => {
  const v = u => { const e = G.escena({ caso: 'cajas', u, p: 'medio' }); return [e.veces, e.vecesCaja]; };
  assert.deepEqual(v(8), [2, 8]);            // 2 × 2 × 2
  assert.deepEqual(v(4), [1, 1]);
  assert.deepEqual(v(6), [1.5, 3.375]);      // 1,5 × 1,5 × 1,5
  assert.deepEqual(v(2), [0.5, 0.125]);      // la octava parte
  const e = G.escena({ caso: 'cajas', u: 8, p: 'lejos' });
  for (let i = 0; i < 3; i++) cerca(de(e, 'ahora').tam[i], 2 * de(e, 'antes').tam[i]);
  // Por debajo del dato de antes, en fracción: 1/4 y (1/4)³ = 1/64; 2/4 = 1/2 y 1/8; 3/4 y 27/64; 8/4 = 2/1 y 512/64 = 8/1.
  const fr = u => { const q = G.escena({ caso: 'cajas', u, p: 'medio' }); return [q.fraccion, q.fraccionCaja]; };
  assert.deepEqual(fr(1), [[1, 4], [1, 64]]); assert.deepEqual(fr(2), [[1, 2], [1, 8]]);
  assert.deepEqual(fr(3), [[3, 4], [27, 64]]); assert.deepEqual(fr(8), [[2, 1], [8, 1]]);
  // Una caja de 1 o 2 cm lleva un solo rótulo de medida; las demás, tres (alto, ancho y fondo).
  const medidas = u => rot(G.escena({ caso: 'cajas', u, p: 'medio' })).filter(t => t.startsWith(`${u} cm`));
  assert.deepEqual(medidas(1), ['1 cm por lado']); assert.deepEqual(medidas(2), ['2 cm por lado']); assert.equal(medidas(8).length, 3);
});
test('cajas: cerca, la caja nueva de 8 cm no se cruza delante de la de antes en la vista inicial', () => {
  // Giro −27°: el eje horizontal de la pantalla es x·cos 27° − z·sen 27° = 0,891x − 0,454z (en unidades de escena).
  // Antes (centro −3,6; 0; lado 2,88): su esquina más a la derecha, (−2,16; −1,44), queda en −1,92 + 0,65 = −1,27.
  // Ahora cerca (centro 3,8; 1,8; lado 5,76): su esquina más a la izquierda, (0,92; 4,68), queda en 0,82 − 2,12 = −1,30.
  // Se rozan en el centro (−1,30 contra −1,27) y la perspectiva agranda la nueva, que está más cerca: se acepta que
  // tape como mucho un quinto del ancho de la de antes. Con el lugar anterior (2,9; 2,4) tapaba la mitad.
  const h = ([x, z]) => 0.891 * x - 0.454 * z, esquinas = c => [-1, 1].flatMap(a => [-1, 1].map(b => h([c.en[0] + a * c.tam[0] / 2, c.en[2] + b * c.tam[2] / 2])));
  const e = G.escena({ caso: 'cajas', u: 8, p: 'cerca' }), A = esquinas(de(e, 'antes')), N = esquinas(de(e, 'ahora'));
  cerca(Math.round(Math.max(...A) * 100), -127); cerca(Math.round(Math.min(...N) * 100), -130);
  assert.ok(Math.max(...A) - Math.min(...N) < 0.2 * (Math.max(...A) - Math.min(...A)));
  // Y la caja cabe en el piso: 3,8 + 2,88 = 6,68 < 6,8 (medio ancho del piso).
  assert.ok(de(e, 'ahora').en[0] + de(e, 'ahora').tam[0] / 2 < de(e, 'piso').tam[0] / 2);
});
test('tabla: totales de fila, de turno y general, iguales en los tres lugares', () => {
  for (const p of G.LUGARES) {
    const e = G.escena({ caso: 'tabla', u: 7, p });
    // Mañana 4 + 7 + 3 = 14; tarde 5 + 4 + 3 = 12; general 26. Filas: 9, 11 y 6.
    assert.deepEqual(e.porTurno, [14, 12]); assert.equal(e.total, 26);
    assert.deepEqual(Object.fromEntries(e.filas.map(q => [q.n, q.total])), { Panes: 9, Jugos: 11, Fruta: 6 });
    assert.ok(rot(e).includes('26')); assert.equal(rot(e).filter(t => t === 'Total').length, 2);   // cabecera de la columna y de la fila de totales
  }
  assert.deepEqual(G.escena({ caso: 'tabla', u: 5, p: 'cerca' }).porTurno, [12, 12]);
  assert.equal(G.escena({ caso: 'tabla', u: 5, p: 'cerca' }).filas[0].n, 'Jugos');
});
