// Pruebas de trazos3d: los valores se sacaron a mano (cuenta en cada comentario), no con el mismo código.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./trazos3d.js');

// Vértices, aristas y aristas que llegan a cada vértice, contados sobre un dibujo.
const FICHA = {
  dado: [8, 12, [3, 3, 3, 3, 3, 3, 3, 3]],      // 8 · 3 / 2 = 12
  carpa: [6, 9, [3, 3, 3, 3, 3, 3]],            // 6 · 3 / 2 = 9
  piramide: [5, 8, [4, 3, 3, 3, 3]],            // punta 4 y base 3: (4 + 12) / 2 = 8
  farol: [5, 9, [4, 4, 4, 3, 3]],               // cintura 4 y dos puntas 3: (12 + 6) / 2 = 9
  adorno: [6, 12, [4, 4, 4, 4, 4, 4]],          // 6 · 4 / 2 = 12
};
/* Lo menos que se repite, a mano. Con salida s y llegada libre, los vértices impares se emparejan salvo los que hacen de
 * salida y de llegada:
 *   dado: 8 impares; sale de uno y llega a otro, quedan 6, tres pares vecinos: 3.
 *   carpa: 6 impares; quedan 4, dos pares vecinos: 2.
 *   pirámide: 4 impares en la base. Desde la base quedan 2 vecinos: 1. Desde la punta A (par), A también queda sin pareja:
 *     de los 4 impares uno es la llegada, y los otros 3 con A forman dos pares vecinos: 2.
 *   farol: impares D y E. Desde D o E, 0. Desde la cintura, la salida se junta con una punta y la otra es la llegada: 1.
 *   adorno: ningún impar: 0.
 * Sin repetir, al quitar esas mismas aristas queda una figura unida, así que faltan tantas como se repetirían. */
const MIN = { dado: [3, 3, 3, 3, 3], carpa: [2, 2, 2, 2, 2], piramide: [2, 1, 1, 1, 1], farol: [1, 1, 1, 0, 0], adorno: [0, 0, 0, 0, 0] };

test('cada cuerpo tiene los vértices, las aristas y los cruces contados a mano', () => {
  assert.deepEqual(M.CASOS, Object.keys(FICHA));
  for (const [id, [v, a, g]] of Object.entries(FICHA)) {
    const K = M.cuerpo(id);
    assert.deepEqual([K.vertices.length, K.aristas.length, K.grados], [v, a, g], id);
    assert.equal(K.caras.length + v, a + 2, `${id}: Euler`);
    for (const [i, j] of K.aristas) assert.ok(Math.abs(Math.hypot(...K.vertices[i].map((x, k) => x - K.vertices[j][k])) - 2) < 1e-9, `${id}: arista de 2`);
    for (const f of K.caras) { const n = M.normal(K, f), p = K.vertices[f[0]]; assert.ok(n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > 0.1, `${id}: cara hacia afuera`); }
  }
});
test('repeticiones mínimas y aristas que faltan, según el vértice de partida', () => {
  for (const id of M.CASOS) M.DESDE.forEach((s, i) => {
    const c = M.recorrido(id, s, 'con'), n = M.recorrido(id, s, 'sin');
    assert.deepEqual([c.repetidas, c.faltan, c.pasos.length], [MIN[id][i], 0, FICHA[id][1] + MIN[id][i]], `${id} desde ${s}, con`);
    assert.deepEqual([n.faltan, n.repetidas, n.pasos.length], [MIN[id][i], 0, FICHA[id][1] - MIN[id][i]], `${id} desde ${s}, sin`);
    assert.equal(n.sobran.length, n.faltan);
  });
});
test('el recorrido es continuo, sale de donde se pide y cada paso va por su arista', () => {
  for (const id of M.CASOS) for (const s of M.DESDE) for (const m of ['sin', 'con']) {
    const K = M.cuerpo(id), { pasos } = M.recorrido(id, s, m), veces = {};
    assert.equal(K.letras[pasos[0].de], s);
    pasos.forEach((p, k) => {
      if (k) assert.equal(p.de, pasos[k - 1].a);
      assert.deepEqual([p.de, p.a].sort(), K.aristas[p.arista].slice().sort());
      assert.equal(p.repite, !!veces[p.arista]); veces[p.arista] = 1;
    });
  }
});
test('la hormiga sale del vértice, va por la mitad de una arista y llega al final con el avance completo', () => {
  const K = M.cuerpo('dado'), r = M.recorrido('dado', 'A', 'sin'), p0 = M.punto('dado', r, 0);
  assert.deepEqual(p0.en, [-1, -1, 1]);
  // 9 pasos en todo el avance (de 0 a 1): a 1 / 18 va por la mitad de la primera arista y a 17 / 18, por la mitad de la
  // última (paso 8). Recién con el avance en 1 llega al último vértice: el deslizador no tiene tramo muerto.
  const m = M.punto('dado', r, 1 / 18); assert.equal(m.k, 0); assert.ok(Math.abs(m.f - 0.5) < 1e-9);
  const u = M.punto('dado', r, 17 / 18); assert.equal(u.k, 8); assert.ok(Math.abs(u.f - 0.5) < 1e-9);
  assert.deepEqual(M.punto('dado', r, 1).en, K.vertices[r.pasos[8].a]);
});
test('el alt nombra con letra solo los vértices de partida', () => {
  // Dado: 8 vértices, letras A–E (las de «Empieza en») y tres sin letra, todos con 3 aristas.
  assert.match(M.escena({ caso: 'dado', desde: 'A', modo: 'sin', avance: 0 }).alt, /A, 3; B, 3; C, 3; D, 3; E, 3; los demás, sin letra: 3, 3, 3\./);
  // Pirámide: 5 vértices, todos con letra.
  assert.match(M.escena({ caso: 'piramide', desde: 'A', modo: 'sin', avance: 0 }).alt, /A, 4; B, 3; C, 3; D, 3; E, 3\. La hormiga/);
});
