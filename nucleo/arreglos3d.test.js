// Valores calculados a mano (la cuenta va en cada comentario), no con el código del motor.
const test = require('node:test'), assert = require('node:assert/strict');
const M = require('./arreglos3d.js');
const ev = (caso, A, B, C) => M.evaluar({ caso, A, B, C });
const orden = xs => xs.slice().sort((a, b) => a - b);
const UNO9 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const todas = caso => UNO9.flatMap(A => UNO9.flatMap(B => UNO9.filter(C => ev(caso, A, B, C).listo).map(C => [A, B, C].join())));

test('cubo: las seis caras suman 18 con 3, 2 y 7', () => {
  // Atrás 1 + 4 + 8 + 5 = 18; adelante 6 + 7 + 3 + 2 = 18; izquierda 1 + 8 + 6 + 3 = 18; derecha 4 + 5 + 7 + 2 = 18;
  // abajo 1 + 4 + 6 + 7 = 18; arriba 8 + 5 + 3 + 2 = 18.
  const r = ev('cubo', 3, 2, 7);
  assert.deepEqual(r.sumas, [18, 18, 18, 18, 18, 18]); assert.ok(r.listo); assert.equal(r.S, 18);
  assert.deepEqual(orden(r.nums), [1, 2, 3, 4, 5, 6, 7, 8]);
  // Con 8, 6 y 3: izquierda 1 + 8 + 6 + 8 = 23; derecha 4 + 5 + 3 + 6 = 18; abajo 1 + 4 + 6 + 3 = 14; arriba 8 + 5 + 8 + 6 = 27;
  // atrás 18; adelante 6 + 3 + 8 + 6 = 23. Coinciden de dos en dos.
  const s = ev('cubo', 8, 6, 3);
  assert.deepEqual(s.sumas, [23, 18, 14, 27, 18, 23]); assert.equal(s.iguales, 2); assert.deepEqual(s.repetidos, [6, 8]);
});
test('cubo: solo la cara de atrás está completa', () => {
  const f = M.FIG.cubo, llenas = f.lineas.filter(l => l.ids.every(i => typeof f.nums[i] === 'number'));
  assert.equal(llenas.length, 1); assert.deepEqual(llenas[0].normal, [0, 0, -1]);
});
test('pelota: cada aro pasa por cuatro cruces; hay dos maneras de igualarlos', () => {
  // Pares opuestos 2 + 5, 1 + 6 y 3 + 4: cada uno suma 7, y un aro junta dos pares: 14.
  assert.deepEqual(ev('pelota', 5, 3, 4).sumas, [14, 14, 14]);
  assert.deepEqual(todas('pelota'), ['5,3,4', '5,4,3']);
  // Con 8, 6 y 3: pares 2 + 8 = 10, 1 + 6 = 7, 6 + 3 = 9 → 7 + 9 = 16, 10 + 9 = 19, 10 + 7 = 17.
  assert.deepEqual(ev('pelota', 8, 6, 3).sumas, [16, 19, 17]);
});
test('yax: tres palos que comparten el centro', () => {
  // 6 + 1 + 7 = 14; 5 + 2 + 7 = 14; 3 + 4 + 7 = 14.
  assert.deepEqual(ev('yax', 7, 5, 4).sumas, [14, 14, 14]);
  assert.deepEqual(todas('yax'), ['7,5,4']);
  // Con centro 9 los palos también empatan (6 + 1 + 9 = 5 + 2 + 9 = 3 + 4 + 9 = 16), pero 9 no está del 1 al 7.
  const n = ev('yax', 9, 5, 4);
  assert.ok(n.parejo && !n.listo); assert.deepEqual(n.fuera, [9]); assert.deepEqual(n.sumas, [16, 16, 16]);
});
test('melones: cada uno vale la suma de los tres que lo sostienen', () => {
  // Abajo 3, 4, 6 en las esquinas y 1, 2, 5 entre ellas: 3 + 1 + 5 = 9; 4 + 1 + 2 = 7; 6 + 2 + 5 = 13; arriba 9 + 7 + 13 = 29.
  const r = ev('melones', 4, 5, 7);
  assert.deepEqual(r.sumas, [9, 7, 13, 29]); assert.deepEqual(r.metas, [9, 7, 13, 29]); assert.ok(r.listo); assert.equal(r.S, null);
  assert.deepEqual(todas('melones'), ['4,5,7']);
});
test('melones: todos se tocan sin meterse uno en otro', () => {
  const P = M.FIG.melones.pos, d = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) assert.ok(d(P[i], P[j]) > 1.0999, `${i} ${j}`);
  for (const l of M.FIG.melones.lineas) for (const i of l.ids) assert.ok(Math.abs(d(P[l.meta], P[i]) - 1.1) < 1e-9);
});
test('farol: del 1 al 12 en las aristas, cada cara suma 26', () => {
  // El total es 78 y cada arista está en dos caras: 2 × 78 ÷ 6 = 26.
  const r = ev('farol', 9, 2, 4);
  assert.deepEqual(r.sumas, [26, 26, 26, 26, 26, 26]);
  assert.deepEqual(orden(r.nums), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  // Las tres caras completas, a mano: 11 + 5 + 3 + 7 = 26; 1 + 10 + 3 + 12 = 26; 1 + 6 + 11 + 8 = 26.
  const f = M.FIG.farol, llenas = f.lineas.filter(l => l.ids.every(i => typeof f.nums[i] === 'number'));
  assert.deepEqual(llenas.map(l => orden(l.ids.map(i => f.nums[i]))), [[3, 5, 7, 11], [1, 3, 10, 12], [1, 6, 8, 11]]);
});
test('cubo y farol tienen una sola solución', () => { assert.deepEqual(todas('cubo'), ['3,2,7']); assert.deepEqual(todas('farol'), ['9,2,4']); });
test('la escena rotula lo que suma el motor', () => {
  for (const caso of M.CASOS) {
    const v = { caso, A: 8, B: 6, C: 3 }, e = M.escena(v), r = M.evaluar(v);
    assert.equal(e.bolas.filter(b => b.hueco).length, 3);
    e.lineas.forEach((l, i) => assert.equal(+l.texto.match(/\d+/)[0], r.sumas[i]));
    assert.ok(!r.listo && !/NaN|undefined/.test(JSON.stringify(e)));
  }
});
test('una suma solo lleva visto bueno cuando todo está en regla', () => {
  const vistos = (caso, A, B, C) => M.escena({ caso, A, B, C }).lineas.filter(l => l.texto.includes('✓')).length;
  // Yax con 9 en el centro: los tres palos suman 16, pero el 9 no va. Con 3 en el centro suman 10 y el 3 se repite.
  assert.equal(vistos('yax', 9, 5, 4), 0); assert.equal(vistos('yax', 3, 5, 4), 0); assert.equal(vistos('yax', 7, 5, 4), 3);
  // Pelota con 5, 1 y 6: los aros suman 14, pero se repiten el 1 y el 6.
  assert.equal(vistos('pelota', 5, 1, 6), 0); assert.equal(vistos('pelota', 5, 3, 4), 3);
  assert.equal(vistos('cubo', 3, 2, 7), 6); assert.equal(vistos('farol', 9, 2, 4), 6);
  // Melones: cada uno por su cuenta. Con B = 5 cumplen el 9 (3 + 1 + 5) y el 13 (6 + 2 + 5), aunque falten los otros dos.
  assert.equal(vistos('melones', 8, 5, 3), 2);
});
test('farol: la suma de la cara de arriba no queda bajo el asa', () => {
  // El asa cruza la cara de arriba por la diagonal x = −z; el rótulo va sobre la otra diagonal, dentro de la cara (lado 1,07).
  const arriba = M.FIG.farol.lineas.find(l => l.normal[1] === 1), [x, y, z] = arriba.en[0];
  assert.ok(Math.abs(x + z) / Math.SQRT2 > 0.5 && Math.abs(x) < 1 && Math.abs(z) < 1 && y > 1.07);
});
