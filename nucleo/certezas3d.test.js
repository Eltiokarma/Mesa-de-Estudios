// Pruebas del motor de la mesa 3D de Certezas. Los valores esperados están resueltos a mano, no con el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./certezas3d.js');
const E = (caso, n, suerte = 'peor', t = 100) => C.escena({ caso, n, suerte, t });

test('peor caso y sacada con suerte, resueltos a mano', () => {
  // [caso, n, sin cumplir, asegura, con suerte]
  const T = [
    ['urna', 3, 6, 7, 3], ['urna', 4, 6, 7, 3], ['urna', 5, 6, 7, 3],            // 2 de cada color y una más
    ['medias', 3, 4, 5, 2], ['medias', 4, 5, 6, 2], ['medias', 5, 6, 7, 2],       // todas las azules y una blanca
    ['guantes', 3, 3, 4, 2], ['guantes', 5, 5, 6, 2],                             // todos los de una mano
    ['domino', 3, 6, 7, 1], ['domino', 4, 10, 11, 1], ['domino', 5, 15, 16, 1],   // 6, 10 y 15 fichas sin doble
    ['llaves', 3, 3, 3, 2], ['llaves', 4, 6, 6, 3], ['llaves', 5, 10, 10, 4],     // 2 + 1, 3 + 2 + 1, 4 + 3 + 2 + 1
  ];
  for (const [caso, n, s, a, b] of T) for (const su of ['peor', 'buena']) {
    const r = E(caso, n, su);
    assert.deepEqual([r.sinCumplir, r.asegura, r.conSuerte], [s, a, b], `${caso} ${n}`);
    assert.equal(r.van, su === 'peor' ? a : b); assert.ok(r.cumplida);
  }
});

test('la secuencia: antes de la última no se cumple la meta y con la última, sí', () => {
  for (const caso of ['urna', 'medias', 'guantes', 'domino']) for (const n of [3, 4, 5]) for (const su of ['peor', 'buena']) {
    const o = E(caso, n, su).orden, cuenta = (xs, k) => xs.filter(x => x === k).length;
    const ok = { urna: xs => ['celeste', 'negra', 'blanca'].some(c => cuenta(xs, c) >= 3), medias: xs => cuenta(xs, 'blanca') >= 2,
      guantes: xs => cuenta(xs, 'izquierdo') > 0 && cuenta(xs, 'derecho') > 0, domino: xs => cuenta(xs, 'doble') > 0 }[caso];
    assert.ok(!ok(o.slice(0, -1)) && ok(o), `${caso} ${n} ${su}: ${o}`);
  }
});

test('las fichas de dominó son todas distintas y las dobles tienen los dos lados iguales', () => {
  for (const [n, total] of [[3, 10], [4, 15], [5, 21]]) for (const su of ['peor', 'buena']) {
    const xs = E('domino', n, su).datos.objetos;
    assert.equal(xs.length, total); assert.equal(new Set(xs.map(o => o.ficha.join('-'))).size, total, `${n} ${su}`);
    for (const o of xs) assert.equal(o.clase === 'doble', o.ficha[0] === o.ficha[1]);
  }
});

test('llaves: cada llave termina en un candado distinto y nunca se prueba la última', () => {
  for (const n of [3, 4, 5]) for (const su of ['peor', 'buena']) {
    const r = E('llaves', n, su);
    assert.equal(new Set(r.casa).size, n); assert.ok(r.pruebas.every(x => x.llave < n - 1));
    for (const x of r.pruebas) assert.equal(x.abre, r.casa[x.llave] === x.candado);
    assert.ok(r.datos.abiertos.every(Boolean)); assert.ok(E('llaves', n, su, 0).datos.abiertos.every(x => !x));
  }
});

test('las bolas no se atraviesan dentro de la urna ni sobre la mesa', () => {
  for (const n of [3, 4, 5]) for (const t of [0, 100]) {
    const xs = E('urna', n, 'peor', t).datos.objetos;
    for (let i = 0; i < xs.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(...xs[i].en.map((x, k) => x - xs[j].en[k])) >= 2 * C.R_BOLA - 1e-9, `${n} ${t} ${i} ${j}`);
  }
});

test('nada salta: entre dos cuadros seguidos cada objeto avanza un tramo corto, y todo es finito', () => {
  for (const caso of C.CASOS) for (const n of [3, 5]) for (const su of ['peor', 'buena']) {
    let antes = null;
    for (let t = 0; t <= 100; t += 0.25) {
      const o = E(caso, n, su, t).datos.objetos;
      assert.ok(o.every(x => x.en.concat(x.giro).every(Number.isFinite)));
      if (antes) o.forEach((x, i) => assert.ok(Math.hypot(...x.en.map((v, k) => v - antes[i].en[k])) < 0.35, `${caso} ${n} ${su} ${t} ${x.id}`));
      antes = o;
    }
  }
});
