// Pruebas de nucleo/transformaciones3d.js: casos verificados a mano (dibujados en papel cuadriculado).
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const T = require('./transformaciones3d.js');

const P = T.PIEZAS.P;   // ■■ / ■■ / ■ : la «P»
const ordenadas = cs => cs.map(c => c.join(',')).sort();

test('girar 90° en sentido horario la P: a mano', () => {
  // P: filas «■■», «■■», «■·». Girada un cuarto de vuelta horario: «■■■», «·■■» (la casilla suelta pasa arriba a la izquierda).
  assert.deepStrictEqual(ordenadas(T.transformar(P, 90, 0)), ordenadas([[0, 0], [1, 0], [2, 0], [1, 1], [2, 1]]));
  // La marcada (arriba a la izquierda) queda arriba a la derecha.
  assert.deepStrictEqual(T.transformar(P, 90, 0)[0], [2, 0]);
});

test('voltear la P es su espejo: «■■», «■■», «·■»', () => {
  assert.deepStrictEqual(ordenadas(T.transformar(P, 0, 1)), ordenadas([[0, 0], [1, 0], [0, 1], [1, 1], [1, 2]]));
  assert.deepStrictEqual(T.transformar(P, 0, 1)[0], [1, 0]);
});

test('cuatro giros vuelven a la pieza; dos volteos también', () => {
  for (const k of Object.keys(T.PIEZAS)) {
    const p = T.PIEZAS[k];
    assert.deepStrictEqual(T.transformar(p, 360, 0), T.transformar(p, 0, 0));
    assert.deepStrictEqual(T.transformar(T.transformar(p, 0, 1), 0, 1), T.transformar(p, 0, 0));
  }
});

test('las piezas no tienen simetrías: las 8 posiciones son distintas', () => {
  for (const k of Object.keys(T.PIEZAS)) {
    const vistas = new Set();
    for (const g of [0, 90, 180, 270]) for (const v of [0, 1]) vistas.add(ordenadas(T.transformar(T.PIEZAS[k], g, v)).join(' '));
    assert.strictEqual(vistas.size, 8, k);
  }
});

test('la pose mueve cada centro de casilla a su imagen (girar y voltear no deforman)', () => {
  for (const k of Object.keys(T.PIEZAS)) for (const g of [0, 90, 180, 270]) for (const v of [0, 1]) {
    const p = T.PIEZAS[k], img = T.ubicar(p, g, v, 3, 1), ps = T.pose(p, g, v, 3, 1);
    p.forEach((c, i) => {
      const q = T.aplicar(ps, [c[0] + 0.5, c[1] + 0.5]);
      assert.ok(Math.abs(q[0] - img[i][0] - 0.5) < 1e-9 && Math.abs(q[1] - img[i][1] - 0.5) < 1e-9, `${k} ${g} ${v} casilla ${i}`);
    });
  }
});

test('cada caso de ficha calza en un solo movimiento de la mesa, y no al empezar', () => {
  for (const caso of ['giro', 'espejo', 'dos']) {
    const sol = [];
    for (const g of [0, 90, 180, 270]) for (const v of [0, 1]) for (let x = 0; x <= 6; x++) for (let y = 0; y <= 3; y++) if (T.ficha(caso, { g, v, x, y }).calza) sol.push([g, v, x, y]);
    const m = T.CASOS[caso].meta;
    assert.deepStrictEqual(sol, [[m.g, m.v, m.x, m.y]], caso);
    assert.strictEqual(T.ficha(caso, { g: 0, v: 0, x: 0, y: 0 }).calza, false);
  }
  // La L del espejo: ningún giro sin voltear calza.
  for (const g of [0, 90, 180, 270]) for (let x = 0; x <= 6; x++) for (let y = 0; y <= 3; y++) assert.strictEqual(T.ficha('espejo', { g, v: 0, x, y }).calza, false);
  // La meta queda dentro del tablero.
  for (const caso of ['giro', 'espejo', 'dos']) assert.ok(T.ficha(caso, T.CASOS[caso].meta).dentro);
});

test('el espejo de pie en c = 4,5: la L en (1, 2) se refleja justo en la meta, que es la L volteada (a mano)', () => {
  // L en (1, 2): (1,2), (1,3), (1,4), (2,4). Reflejo c → 8 − c: (7,2), (7,3), (7,4), (6,4) = la L volteada con esquina (6, 2).
  const k = T.ficha('espejo', { g: 0, v: 0, x: 1, y: 2 });
  assert.deepStrictEqual(ordenadas(k.reflejo), ordenadas([[7, 2], [7, 3], [7, 4], [6, 4]]));
  assert.strictEqual(k.reflejoEnMeta, true); assert.strictEqual(k.calza, false);
  // Un solo lugar de la mesa pone el reflejo en la meta.
  let n = 0;
  for (const g of [0, 90, 180, 270]) for (const v of [0, 1]) for (let x = 0; x <= 6; x++) for (let y = 0; y <= 3; y++) if (T.ficha('espejo', { g, v, x, y }).reflejoEnMeta) n++;
  assert.strictEqual(n, 1);
  // Reflejar dos veces devuelve la figura.
  assert.deepStrictEqual(T.reflejo(T.reflejo(k.celdas, 4.5), 4.5), k.celdas);
});

test('la copa: girada media vuelta junto a la original, se mueven solo 2 fósforos (a mano)', () => {
  // Original (en medios fósforos): paredes x = 3 y x = 5 de y = 0 a 2, base y = 2, pie x = 4 de 2 a 4; aceituna (4, 1).
  // Al revés con la esquina en (2, 0): base y = 2 de x = 2 a 4, paredes x = 2 y x = 4 de y = 2 a 4, pie x = 3 de 0 a 2.
  // Comparten: el pie nuevo es la pared izquierda vieja y la pared derecha nueva es el pie viejo. Se mueven la base y
  // la pared derecha. La aceituna (4, 1) queda fuera de la cavidad nueva (x de 2 a 4, y de 2 a 4).
  const c = T.copa({ g: 180, v: 0, x: 2, y: 0 });
  assert.strictEqual(c.mover, 2);
  assert.deepStrictEqual(c.quedan, [true, false, false, true]);
  assert.strictEqual(c.alReves, true);
  assert.strictEqual(c.fuera, true);
  // Sin mover nada: la copa en su lugar (0 fósforos), derecha y con la aceituna dentro.
  const igual = T.copa({ g: 0, v: 0, x: 3, y: 0 });
  assert.strictEqual(igual.mover, 0); assert.strictEqual(igual.fuera, false); assert.strictEqual(igual.alReves, false);
  // Al revés pero lejos: se mueven los 4.
  assert.strictEqual(T.copa({ g: 180, v: 0, x: 6, y: 3 }).mover, 4);
  // Con dos fósforos y al revés hay solo dos lugares (simétricos): esquina en (2, 0) o en (4, 0).
  const dos = [];
  for (const g of [0, 90, 180, 270]) for (let x = 0; x <= 6; x++) for (let y = 0; y <= 3; y++) { const k = T.copa({ g, v: 0, x, y }); if (k.alReves && k.mover === 2) dos.push([g, x, y]); }
  assert.deepStrictEqual(dos, [[180, 2, 0], [180, 4, 0]]);
  // Ningún caso mueve solo 1 fósforo y la deja al revés.
  for (const g of [0, 90, 180, 270]) for (const v of [0, 1]) for (let x = 0; x <= 6; x++) for (let y = 0; y <= 3; y++) { const k = T.copa({ g, v, x, y }); assert.ok(!(k.alReves && k.mover < 2)); }
});

test('el papel doblado dos veces: una muesca deja cuatro reflejos (a mano)', () => {
  // Muesca en L en la esquina (0, 0): casillas (0,0), (1,0), (0,1). Al abrir, una L en cada esquina de la hoja.
  const h = T.huecos({ g: 0, v: 0, x: 0, y: 0 });
  assert.strictEqual(h.casillas, 12); assert.strictEqual(h.piezas, 4);
  assert.deepStrictEqual(ordenadas(h.huecos.filter(([c, f]) => c >= 4 && f < 4)), ordenadas([[7, 0], [6, 0], [7, 1]]));
  // La meta: la L girada media vuelta junto al centro (2, 2): (3,3), (2,3), (3,2). Al abrir, una cruz de 12 casillas.
  const m = T.huecos(T.PAPEL.meta);
  assert.strictEqual(m.calza, true); assert.strictEqual(m.piezas, 1); assert.strictEqual(m.casillas, 12);
  assert.deepStrictEqual(ordenadas(m.huecos), ordenadas([[3, 3], [4, 3], [3, 4], [4, 4], [2, 3], [5, 3], [2, 4], [5, 4], [3, 2], [4, 2], [3, 5], [4, 5]]));
  // La muesca no se sale del cuarto doblado.
  for (const g of [0, 90, 180, 270]) for (const v of [0, 1]) for (let x = 0; x <= 6; x++) for (let y = 0; y <= 3; y++)
    assert.ok(T.huecos({ g, v, x, y }).muesca.every(([c, f]) => c >= 0 && c < 4 && f >= 0 && f < 4));
  // Muesca que toca un solo doblez: (3, 0) junto al doblez vertical → dos L que se unen (2 huecos arriba y 2 abajo...
  // en total 2 piezas: la de arriba y la de abajo).
  const borde = T.huecos({ g: 90, v: 0, x: 3, y: 0 });
  assert.strictEqual(borde.piezas, 2);
});
