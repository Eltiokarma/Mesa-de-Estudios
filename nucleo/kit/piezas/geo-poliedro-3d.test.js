// Pruebas de la pieza «geo-poliedro-3d»: el alt cuenta C, V y A con nucleo/solidos3d.js; el respaldo dibuja una cara por
// cara; armado, los vértices dibujados son los V del sólido; abierto, hay más (los que el pliegue junta). Lo resaltado va
// en el color de su variable y los números cuentan cada vértice, arista o cara una sola vez, también con copias.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./geo-poliedro-3d.js');

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['geo-poliedro-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('cubo armado: 6 caras en el SVG, 8 vértices y Euler en el alt', () => {
  const d = { solido: 'cubo', t: 1 };
  const s = P.dibujar(d);
  assert.equal((s.match(/<polygon /g) || []).length, 6);
  assert.equal((s.match(/<circle /g) || []).length, 8);
  assert.match(P.alt(d), /Cubo, con todas sus caras cerradas: 6 caras, 8 vértices y 12 aristas\. 6 \+ 8 = 12 \+ 2/);
});

test('abierto, el desarrollo tiene más vértices sueltos que el sólido; Euler no cambia', () => {
  for (const [solido, V] of [['cubo', 8], ['tetraedro', 4], ['icosaedro', 12], ['dodecaedro', 20]]) {
    const g = P.figura({ solido, t: 0 });
    assert.ok(g.vertices.length > V, solido);
    assert.equal(P.figura({ solido, t: 1 }).vertices.length, V, solido);
    assert.match(P.alt({ solido, t: 0 }), /con su desarrollo plano extendido/);
  }
});

test('el desarrollo cabe en el cuadro a cualquier pliegue y sin NaN', () => {
  for (const t of [0, 0.3, 0.7, 1]) {
    const s = P.dibujar({ solido: 'dodecaedro', t });
    assert.ok(!/NaN|undefined/.test(s));
    for (const [, x, y] of s.matchAll(/cx="([-\d.]+)" cy="([-\d.]+)"/g)) assert.ok(+x > 0 && +x < 320 && +y > 0 && +y < 260, `t = ${t}`);
  }
});

test('girar la vista no cambia el conteo', () => {
  const a = { solido: 'octaedro', t: 0.5 }, b = Object.assign({ vista: { giro: 100, inclinacion: -20 } }, a);
  assert.equal(P.alt(a), P.alt(b));
  assert.notEqual(P.dibujar(a), P.dibujar(b));
});

const S = require('../../solidos3d.js');
const numeros = e => e.rotulos.map(r => +r.texto);
const rango = k => Array.from({ length: k }, (_, i) => i + 1);

test('resaltar: solo lo pedido va en color, con el color de la unidad (caras c-o, vértices c-i, aristas c-f)', () => {
  const base = { familia: { tipo: 'prisma', n: 5 } };
  const col = (res, k) => [...new Set(P.escena(Object.assign({ resaltar: res }, base))[k].map(x => x.color))];
  assert.deepEqual(col('C', 'caras'), ['c-o']); assert.deepEqual(col('C', 'aristas'), [null]); assert.deepEqual(col('C', 'puntos'), [null]);
  assert.deepEqual(col('V', 'puntos'), ['c-i']); assert.deepEqual(col('V', 'caras'), [null]);
  assert.deepEqual(col('A', 'aristas'), ['c-f']); assert.deepEqual(col('A', 'puntos'), [null]);
  assert.deepEqual(col('todo', 'caras'), ['c-o']); assert.deepEqual(col('nada', 'aristas'), [null]);
  assert.match(P.dibujar(Object.assign({ resaltar: 'A' }, base)), /stroke="var\(--c-f/);
  assert.ok(!/var\(--c-d/.test(P.dibujar(Object.assign({ resaltar: 'todo' }, base))), 'sin verde');
});

test('números: armado, del 1 a C, V o A, cada uno una vez; abierto, las copias repiten el número de su vértice o arista', () => {
  for (const tipo of ['prisma', 'piramide']) for (const n of [3, 4, 5]) {
    const c = S.conteo(S.familia(tipo, n));
    for (const [res, k] of [['C', c.C], ['V', c.V], ['A', c.A]]) {
      const armado = P.escena({ familia: { tipo, n }, t: 1, resaltar: res, numeros: true });
      assert.deepEqual(numeros(armado).sort((a, b) => a - b), rango(k), `${tipo} ${n} ${res}`);
      const abierto = numeros(P.escena({ familia: { tipo, n }, t: 0, resaltar: res, numeros: true }));
      assert.deepEqual([...new Set(abierto)].sort((a, b) => a - b), rango(k), `${tipo} ${n} ${res} abierto`);
      if (res === 'C') assert.equal(abierto.length, k); else assert.ok(abierto.length > k, `${tipo} ${n} ${res}: sin copias`);
    }
    // En el desarrollo, cada arista tiene a lo más dos copias (una por cada cara que la toca).
    const A0 = numeros(P.escena({ familia: { tipo, n }, t: 0, resaltar: 'A', numeros: true }));
    for (const x of rango(c.A)) assert.ok(A0.filter(y => y === x).length <= 2);
  }
  assert.match(P.alt({ familia: { tipo: 'prisma', n: 4 }, t: 1, resaltar: 'V', numeros: true }), /En color, los 8 vértices, con números del 1 al 8\./);
});

test('escena calculada: se dibuja tal cual, con su alt, y girar no la cambia', () => {
  const d = { escena: { caras: [{ p: [[0, 0, 0], [1, 0, 0], [0, 1, 0]], color: 'c-o' }], aristas: [{ de: [0, 0, 0], a: [1, 0, 0], color: 'c-h', grueso: true }],
    puntos: [{ p: [0, 0, 0], color: 'c-i' }], rotulos: [{ p: [0.3, 0.3, 0], texto: '1', color: 'c-i' }] }, alt: 'Un triángulo con un borde en carmín.' };
  const s = P.dibujar(d);
  assert.equal((s.match(/<polygon /g) || []).length, 1);
  assert.match(s, /var\(--c-h/);
  assert.match(s, />1<\/text>/);
  assert.equal(P.alt(d), 'Un triángulo con un borde en carmín.');
  assert.notEqual(s, P.dibujar(Object.assign({ vista: { giro: 90, inclinacion: 0 } }, d)));
});
