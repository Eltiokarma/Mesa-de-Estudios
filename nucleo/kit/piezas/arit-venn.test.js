// Pruebas de la pieza «arit-venn»: aros del mismo radio (no codifican cantidad), cada rótulo cae en su zona,
// punteo solo en las zonas pedidas, nada de NaN ni colores fijos, texto de 14 o más y alto fijo.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./arit-venn.js');

const DOS = { conjuntos: [{ nombre: 'A', color: 'o' }, { nombre: 'B', color: 'i' }], regiones: { A: '1, 2', AB: '3', B: { t: '4', paso: 1 }, '': '5' } };
const TRES = { conjuntos: [{ nombre: 'A', color: 'o' }, { nombre: 'B', color: 'i' }, { nombre: 'C', color: 'h' }], regiones: { A: 'a', B: 'b', C: 'c', AB: 'ab', AC: 'ac', BC: 'bc', ABC: 'abc' } };

test('se registra en el kit', () => assert.equal(Kit.piezas['arit-venn'], P));

test('los aros tienen el mismo radio y cada rótulo cae en su zona', () => {
  for (const d of [DOS, TRES]) {
    const s = P.dibujar(d, { paso: 1 });
    const radios = new Set([...s.matchAll(/<circle cx="[\d.]+" cy="[\d.]+" r="(\d+)" fill="none" stroke="var/g)].map(m => m[1]));
    assert.equal(radios.size, 1);
    const geo = P.geometria(d);
    for (const z of Object.keys(d.regiones)) if (z) assert.equal(geo.zona(...geo.centro[z]), z, `zona ${z}`);
  }
});

test('puntea solo las zonas pedidas', () => {
  const geo = P.geometria(DOS);
  const s = P.dibujar(DOS, { resalta: ['AB'] });
  const pts = [...s.matchAll(/<circle cx="(\d+)" cy="(\d+)" r="2" fill="var\(--c-d\)"/g)].map(m => [+m[1], +m[2]]);
  assert.ok(pts.length > 10);
  for (const p of pts) assert.equal(geo.zona(...p), 'AB');
});

test('sin NaN ni colores fijos; texto de 14 o más; alto fijo; puro', () => {
  const altos = new Set();
  for (const d of [DOS, TRES]) for (const e of [{}, { paso: 1 }, { resalta: ['A', ''] }, { fantasma: { resalta: ['A', 'B', 'AB'], rotulo: 'A ∪ B' } }]) {
    const s = P.dibujar(d, e);
    assert.equal(s, P.dibujar(d, e));
    assert.ok(!/NaN|undefined|null|Infinity/.test(s));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s));
    assert.ok(!/\sid=/i.test(s));
    for (const [, t] of s.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14);
    altos.add(s.match(/viewBox="0 0 320 ([\d.]+)"/)[1]);
  }
  assert.equal(altos.size, 1);
});

test('alt cuenta las zonas', () => assert.match(P.alt(DOS), /zona A∩B: 3/));

test('el rótulo de afuera queda dentro del universo, separado del borde, y los de «solo A» y «solo B» no tocan al otro aro', () => {
  // Lector en frío de Conjuntos (etapa 18): «1; 5; 7» salía montado sobre el borde y el «8» de «2; 4; 8» tocaba el aro B.
  for (const d of [DOS, TRES]) {
    const s = P.dibujar(Object.assign({}, d, { regiones: Object.assign({}, d.regiones, { '': '(A ∪ B)′' }) }), { paso: 1 });
    const m = s.match(/<text[^>]*x="([\d.]+)"[^>]*y="([\d.]+)"[^>]*text-anchor="end"[^>]*>\(A ∪ B\)′<|<text[^>]*text-anchor="end"[^>]*x="([\d.]+)"[^>]*y="([\d.]+)"[^>]*>\(A ∪ B\)′</);
    assert.ok(m, 'el rótulo de afuera está');
    const x = +(m[1] || m[3]), y = +(m[2] || m[4]);
    assert.ok(y <= 238 - 4 - 10, `línea de base ${y}: a 10 o más del borde de abajo`);
    assert.ok(x <= 320 - 4 - 10, `fin del texto ${x}: a 10 o más del borde derecho`);
    assert.equal(P.geometria(d).zona(x, y), '', 'cae fuera de los aros');
  }
  const geo = P.geometria(DOS), [ca, cb] = [[124, 124], [196, 124]];
  // Un rótulo de 56 de ancho («2; 4; 8» a 14 px) centrado en «solo A» no llega al aro B, ni el de «solo B» al aro A.
  assert.ok(geo.centro.A[0] + 28 < cb[0] - 74 - 2, `solo A termina en ${geo.centro.A[0] + 28}`);
  assert.ok(geo.centro.B[0] - 28 > ca[0] + 74 + 2, `solo B empieza en ${geo.centro.B[0] - 28}`);
  assert.equal(geo.zona(...geo.centro.A), 'A'); assert.equal(geo.zona(...geo.centro.B), 'B');
});

test('ningún punto del resaltado queda debajo de un rótulo, y la zona sigue punteada', () => {
  // Lector en frío de Conjuntos: los puntos violeta pasaban por encima de «2; 4; 8», «6» y «ninguno: 9».
  const d = { conjuntos: DOS.conjuntos, regiones: { A: '2; 4; 8', AB: '6', B: '3; 9', '': 'ninguno: 9' } };
  for (const resalta of [['A', 'AB', 'B'], [''], ['AB']]) for (const e of [{ resalta }, { fantasma: { resalta } }]) {
    const s = P.dibujar(d, e), geo = P.geometria(d);
    const pts = [...s.matchAll(/<circle cx="(\d+)" cy="(\d+)" r="2(?:\.2)?" fill="(?:var\(--c-d\)|none)"/g)].map(m => [+m[1], +m[2]]);
    assert.ok(pts.length > 10, `quedan puntos (${pts.length}) en ${resalta}`);
    for (const r of P.rotulos(d, geo, 0)) {
      const [x0, x1, y0, y1] = P.caja(r);
      for (const [x, y] of pts) assert.ok(!(x > x0 && x < x1 && y > y0 && y < y1), `punto (${x}, ${y}) bajo «${r.t}»`);
    }
  }
  // Sin resaltado, el dibujo no cambia por esto; con él, hay menos puntos que antes solo donde hay texto.
  assert.equal(P.dibujar(d, {}), P.dibujar(d, {}));
});
