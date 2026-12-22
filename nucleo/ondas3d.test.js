// Pruebas de nucleo/ondas3d.js (Mesa 7): valores calculados a mano con los ángulos notables.
const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('./ondas3d.js');
const cerca = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m || ''} ${a} ≠ ${b}`);

test('la altura sigue A sen(Bx + C) + D (a mano)', () => {
  // [A, B, C, D, x, y]: sen 30° = 1/2, sen 90° = 1, sen 270° = −1, sen 180° = 0, sen 150° = 1/2, sen 45° = √2/2.
  for (const [A, B, C, D, x, y] of [[1, 1, 0, 3, 30, 3.5], [2, 2, 0, 4, 45, 6], [1.5, 3, 0, 3, 90, 1.5], [2, 1, 90, 2.5, 90, 2.5],
    [1, 2, 90, 3, 30, 3.5], [2, 1, 45, 3, 0, 3 + Math.SQRT2], [0.5, 4, 270, 2.5, 0, 2]]) {
    for (const caso of O.CASOS) cerca(O.escena({ caso, A, B, C, D, x }).y, y, `${caso} ${A} ${B} ${C} ${D} ${x}`);
  }
});

test('alto, bajo, periodo y su duración en cada lugar', () => {
  const e = O.escena({ caso: 'marea', A: 1.5, B: 2, C: 0, D: 3, x: 0 });
  cerca(e.alto, 4.5); cerca(e.bajo, 1.5); cerca(e.T, 180); cerca(e.real, 12);
  assert.equal(e.periodo, 'cada 12 h');
  assert.equal(O.escena({ caso: 'rueda', A: 1, B: 4, C: 0, D: 3, x: 0 }).periodo, 'cada 0,25 s');
  assert.equal(O.escena({ caso: 'resorte', A: 1, B: 2, C: 0, D: 3, x: 0 }).periodo, 'cada 1 s');
  assert.equal(O.escena({ caso: 'cuerda', A: 1, B: 2, C: 0, D: 3, x: 0 }).periodo, '220 veces por segundo');
});

test('el papel: su borde derecho es ahora, y el punto x = 0 se aleja con el papel', () => {
  const d = O.escena({ caso: 'marea', A: 2, B: 1, C: 90, D: 3, x: 90 }).datos;
  cerca(d.puntos[0][0], 0); cerca(d.puntos[0][1], 3);            // sen 180° = 0
  cerca(d.marca[0], -O.LARGO / 4); cerca(d.marca[1], 5);         // hace 90°: sen 90° = 1
  cerca(d.puntos[24][0], d.marca[0]); cerca(d.puntos[24][1], 5);
  cerca(O.escena({ caso: 'marea', A: 2, B: 3, C: 0, D: 3, x: 0 }).datos.anchoT, O.LARGO / 3);
});

test('la rueda deja una hélice: todos sus puntos están a A del eje', () => {
  const d = O.escena({ caso: 'rueda', A: 1.5, B: 2, C: 45, D: 3.5, x: 100 }).datos;
  for (const [, y, z] of d.helice) cerca(Math.hypot(y - 3.5, z), 1.5);
  cerca(O.escena({ caso: 'rueda', A: 2, B: 1, C: 0, D: 3, x: 0 }).datos.foco[2], 2);   // cos 0° = 1
});

test('la cuerda queda fija en los extremos y vibra entera en el centro', () => {
  const d = O.escena({ caso: 'cuerda', A: 2, B: 1, C: 0, D: 3, x: 90 }).datos;
  for (const fila of d.cuerdas) { cerca(fila[0][1], 3); cerca(fila[12][1], 3); }
  cerca(d.cuerdas[0][6][1], 5); cerca(d.cuerdas[0][2][1], 4);    // centro: 3 + 2; a un sexto: 3 + 2 · sen 30°
});

test('la animación de 0° a 360° cierra sin salto y rechaza lo imposible', () => {
  for (const caso of O.CASOS) for (const B of [1, 2, 3, 4]) {
    const a = O.escena({ caso, A: 1, B, C: 45, D: 3, x: 0 }).datos, b = O.escena({ caso, A: 1, B, C: 45, D: 3, x: 360 }).datos;
    a.puntos.forEach((p, k) => cerca(p[1], b.puntos[k][1]));
  }
  assert.throws(() => O.escena({ caso: 'luna', A: 1, B: 1, D: 3 }));
  assert.throws(() => O.escena({ caso: 'marea', A: 0, B: 1, D: 3 }));
});

test('cada lugar dice qué sube y baja (el sujeto de la lectura)', () => {
  const v = { A: 1.5, B: 2, C: 0, D: 3, x: 0 };
  assert.deepEqual(O.CASOS.map(caso => O.escena(Object.assign({ caso }, v)).sujeto), ['El agua', 'El foco', 'El bloque', 'La cuerda']);
});

test('reto de la rueda: el foco llega a la altura del eje con C = 0° o 180° y cualquier B; con otros C, no siempre', () => {
  // x va de 15° en 15°. El foco está a la altura del eje cuando sen(Bx + C) = 0, es decir, Bx + C es múltiplo de 180°.
  const XS = Array.from({ length: 25 }, (_, k) => 15 * k), CS = Array.from({ length: 8 }, (_, k) => 45 * k);
  const llega = (B, C) => XS.some(x => Math.abs(O.escena({ caso: 'rueda', A: 1.5, B, C, D: 3, x }).y - 3) < 1e-9);
  // Con C = 0° basta x = 0°: sen 0° = 0. Con C = 180°, también: sen 180° = 0.
  for (const B of [1, 2, 3, 4]) for (const C of [0, 180]) {
    assert.ok(llega(B, C), `B = ${B}, C = ${C}`);
    cerca(O.escena({ caso: 'rueda', A: 1.5, B, C, D: 3, x: 0 }).y, 3);
  }
  // A mano: Bx recorre los múltiplos de 15B°. Con B = 2 (múltiplos de 30°) no se compensa un C impar de 45°: 4 casos.
  // Con B = 4 (múltiplos de 60°) solo sirven C = 0° y 180°: fallan 6. Con B = 1 y 3 (15° y 45°) sirven todos. Total: 10 de 32.
  const fallan = [];
  for (const B of [1, 2, 3, 4]) for (const C of CS) if (!llega(B, C)) fallan.push(`${B}:${C}`);
  assert.deepEqual(fallan, ['2:45', '2:135', '2:225', '2:315', '4:45', '4:90', '4:135', '4:225', '4:270', '4:315']);
});
