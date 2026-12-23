// Pruebas del motor de prismas y pirámides (nucleo/prismas3d.js). Cada medida se compara con la fórmula del libro,
// calculada a mano aparte (no con el mismo código): B · h, p · ap / 2, B · h / 3, h/3 · (B + b + √(Bb)) y Cavalieri.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./prismas3d.js');
const G = require('./geometria3d.js');

const casi = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} ≠ ${b}`);
const r3 = Math.sqrt(3);

// [id, B, AL, AT, V] a mano.
const LIBRO = [
  ['cubo', 4, 16, 24, 8],
  ['ladrillo', 6, 2 * (3 + 2) * 1.6, 2 * (3 + 2) * 1.6 + 12, 9.6],
  ['prisma-3', r3, 3 * 2 * 3, 18 + 2 * r3, r3 * 3],                                       // B = √3/4 · 2²
  ['prisma-6', 3 * r3 / 2, 6 * 1 * 2.5, 15 + 3 * r3, 3 * r3 / 2 * 2.5],                    // B = 6 · √3/4 · 1²
  // Oblicuo: base 2 × 2, h = 2, arista 2,5 corrida 1,5 en x. Dos caras de 2 · 2 (las que contienen la corrida) y dos de 2 · 2,5.
  ['oblicuo', 4, 2 * 4 + 2 * 5, 18 + 8, 8],
  ['piramide-4', 9, 4 * 3 * 2.5 / 2, 15 + 9, 9 * 2 / 3],                                  // ap = √(2² + 1,5²) = 2,5
  ['piramide-6', 6 * r3 / 4 * 1.5 ** 2, 6 * 1.5 * Math.hypot(2.6, 1.5 * r3 / 2) / 2, null, 6 * r3 / 4 * 1.5 ** 2 * 2.6 / 3],
  ['tronco', 4, 4 * (2 + 1) / 2 * Math.hypot(3, 0.5), 4 * (2 + 1) / 2 * Math.hypot(3, 0.5) + 5, 3 / 3 * (4 + 1 + 2)],   // papiro a la mitad: 56 / 8
];

test('el catálogo trae los ocho sólidos de la mesa, con su altura entre y = −h/2 y h/2', () => {
  assert.deepEqual(P.SOLIDOS, LIBRO.map(x => x[0]));
  for (const id of P.SOLIDOS) {
    const s = P.solido(id), ys = s.vertices.map(p => p[1]);
    casi(Math.min(...ys), -s.h / 2, `${id} abajo`); casi(Math.max(...ys), s.h / 2, `${id} arriba`);
    assert.equal(s.caras.length, s.tipo === 'piramide' ? s.n + 1 : s.n + 2, `${id} caras`);
  }
  assert.throws(() => P.solido('esfera'));
});

test('base, área lateral, área total y volumen, como en el libro', () => {
  for (const [id, B, AL, AT, V] of LIBRO) {
    const m = P.medidas(P.solido(id));
    casi(m.B, B, `${id} B`); casi(m.AL, AL, `${id} AL`); casi(m.V, V, `${id} V`);
    casi(m.AT, AT === null ? AL + B : AT, `${id} AT`);
  }
});

test('apotema de la pirámide y del tronco, y arista del oblicuo (53°: 3-4-5)', () => {
  casi(P.medidas(P.solido('piramide-4')).ap, 2.5, 'ap pirámide');
  casi(P.medidas(P.solido('tronco')).ap, Math.hypot(3, 0.5), 'ap tronco');
  const ob = P.medidas(P.solido('oblicuo'));
  casi(ob.arista, 2.5, 'arista'); casi(ob.h / ob.arista, 0.8, 'sen 53°');
  casi(P.medidas(P.solido('cubo')).arista, 2, 'en el recto, la arista es la altura');
});

test('Cavalieri: el oblicuo y el cubo tienen la misma sección a toda altura y el mismo volumen', () => {
  const c = P.solido('cubo'), o = P.solido('oblicuo');
  for (const y of [-0.8, -0.4, 0, 0.4, 0.8]) {
    const a = P.horizontal(c, y), b = P.horizontal(o, y);
    assert.equal(b.nombre, 'cuadrado'); casi(a.area, b.area, `y = ${y}`);
  }
  casi(P.medidas(c).V, P.medidas(o).V, 'volumen');
  assert.ok(P.medidas(o).AL > P.medidas(c).AL, 'pero el oblicuo gasta más cartulina');
});

test('pirámide: a media altura la sección es la base a escala 1/2 (un cuarto del área)', () => {
  const s = P.solido('piramide-4'), m = P.medidas(s);
  casi(P.horizontal(s, 0).area, m.B / 4, 'k = 1/2');
  casi(P.horizontal(s, 0.5).area, m.B / 16, 'k = 1/4');
  assert.equal(P.horizontal(P.solido('piramide-6'), 0).nombre, 'hexágono regular');
  // Tronco: la sección del medio tiene lado (2 + 1)/2 = 1,5.
  casi(P.horizontal(P.solido('tronco'), 0).area, 2.25, 'tronco');
});

test('las secciones paralelas a la base del prisma regular son iguales a ella', () => {
  assert.equal(P.horizontal(P.solido('prisma-3'), 0.7).nombre, 'triángulo equilátero');
  assert.equal(P.horizontal(P.solido('prisma-6'), -0.5).nombre, 'hexágono regular');
});

test('en el cubo y el ladrillo, el corte coincide con nucleo/geometria3d.js', () => {
  const cajas = { cubo: { a: 2, b: 2, c: 2 }, ladrillo: { a: 3, b: 1.6, c: 2 } };
  for (const id of ['cubo', 'ladrillo']) for (const [inc, giro, d] of [[0, 0, 0.3], [55, 45, 0], [55, 45, 0.6], [40, 20, -0.4], [80, 90, 0.2], [30, 70, 1.2]]) {
    const n = P.normalDe(inc, giro), a = P.seccion(P.solido(id), n, d), b = G.seccion(cajas[id], n, d);
    assert.equal(a.lados, b.lados, `${id} ${inc} ${giro} ${d}`); casi(a.area, b.area, `${id} área`);
  }
});

test('cubo: hexágono regular por el centro, triángulo por una esquina, nada fuera', () => {
  const c = P.solido('cubo');
  assert.equal(P.seccion(c, [1, 1, 1], 0).nombre, 'hexágono regular');
  const t = P.seccion(c, [1, 1, 1], 1.2);
  assert.equal(t.nombre, 'triángulo equilátero');
  assert.equal(P.seccion(c, [0, 1, 0], 1.5).lados, 0);
  assert.equal(P.seccion(c, [1, 1, 1], Math.sqrt(3)).lados, 0);   // solo toca un vértice
});

test('nombres de cuadriláteros: trapecio, paralelogramo, rombo', () => {
  assert.equal(P.nombrePoligono([[0, 0, 0], [4, 0, 0], [3, 0, 2], [1, 0, 2]]), 'trapecio');
  assert.equal(P.nombrePoligono([[0, 0, 0], [4, 0, 0], [5, 0, 2], [1, 0, 2]]), 'paralelogramo');
  assert.equal(P.nombrePoligono([[0, 0, 0], [2, 0, 1], [4, 0, 0], [2, 0, -1]]), 'rombo');
  assert.equal(P.nombrePoligono([[0, 0, 0], [3, 0, 0], [3, 0, 1], [0, 0, 1]]), 'rectángulo');
});

test('el desarrollo abierto queda en el piso y conserva el área total; armado es el sólido', () => {
  for (const id of P.SOLIDOS) {
    const s = P.solido(id), m = P.medidas(s), abierto = P.desarrollo(s, 0), armado = P.desarrollo(s, 1);
    for (const f of abierto.caras) for (const p of f) casi(p[1], -s.h / 2, `${id} plano`);
    casi(abierto.caras.reduce((a, f) => a + P.areaPoligono(f), 0), m.AT, `${id} área de la plantilla`);
    armado.caras.forEach((f, k) => f.forEach((p, q) => casi(Math.hypot(...p.map((x, i) => x - s.vertices[s.caras[k][q]][i])), 0, `${id} armado`)));
    assert.deepEqual(abierto.bases, s.tipo === 'piramide' ? [0] : [0, 1]);
  }
});
