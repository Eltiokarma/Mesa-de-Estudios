// Pruebas de nucleo/torno3d.js: casos verificados a mano y un cálculo independiente (Pappus sobre un contorno fino).
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('./torno3d.js');

const cerca = (a, b, tol = 1e-9, msg) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg || ''} ${a} ≠ ${b}`);

// Casos hechos a mano (en múltiplos de π):
//   cilindro r 2, h 3: V = 4·3 = 12; A = 2·4 + 2·2·3 = 20.
//   cono r 3, h 4: g = 5; V = 9·4/3 = 12; A = 9 + 3·5 = 24.
//   esfera r 2, h 4: V = 4/3·8 = 32/3; A = 4·4 = 16.
//   tronco r 2, h 3 (radios 2 y 1): V = 3/3·(4 + 2 + 1) = 7; g = √(1 + 9) = √10; A = 4 + 1 + (2 + 1)·√10.
//   tubo r 3, h 4 (radios 3 y 1,5): V = 4·(9 − 2,25) = 27; A = 2·(9 − 2,25) + 2·3·4 + 2·1,5·4 = 13,5 + 24 + 12 = 49,5.
const A_MANO = [
  { caso: 'rectangulo', r: 2, h: 3, V: 12, A: 20, solido: 'cilindro' },
  { caso: 'triangulo', r: 3, h: 4, V: 12, A: 24, solido: 'cono' },
  { caso: 'semielipse', r: 2, h: 4, V: 32 / 3, A: 16, solido: 'esfera' },
  { caso: 'trapecio', r: 2, h: 3, V: 7, A: 5 + 3 * Math.sqrt(10), solido: 'tronco de cono' },
  { caso: 'anillo', r: 3, h: 4, V: 27, A: 49.5, solido: 'tubo' },
];

test('casos hechos a mano', () => {
  for (const c of A_MANO) {
    const R = T.region(c.caso, c.r, c.h);
    cerca(R.Vpi, c.V, 1e-12, `${c.caso} V`);
    cerca(R.Api, c.A, 1e-12, `${c.caso} A`);
    assert.equal(R.solido, c.solido);
  }
});

test('esferoides: área de la fórmula cerrada contra la integral de superficie', () => {
  // A = 2π ∫ x ds sobre el cuarto de elipse x = a cos t, y = c sen t (t de −π/2 a π/2), por Simpson.
  const integral = (a, c) => {
    const n = 20000; let s = 0;
    for (let k = 0; k <= n; k++) {
      const t = -Math.PI / 2 + Math.PI * k / n, x = a * Math.cos(t), ds = Math.hypot(a * Math.sin(t), c * Math.cos(t));
      s += (k === 0 || k === n ? 1 : k % 2 ? 4 : 2) * x * ds;
    }
    return 2 * s * (Math.PI / n) / 3;   // ya en múltiplos de π: 2π·∫/π
  };
  for (const [a, c] of [[2, 1], [1, 3], [3, 0.5], [0.5, 3], [2, 2]]) cerca(T.esferoidePi(a, c), integral(a, c), 1e-7, `a ${a} c ${c}`);
});

// Contorno fino de cada región, armado aquí sin usar el perfil del motor.
function contorno(caso, r, h) {
  const n = 4000;
  if (caso === 'semielipse') return Array.from({ length: n + 1 }, (_, k) => { const t = -Math.PI / 2 + Math.PI * k / n; return [r * Math.cos(t), h / 2 + h / 2 * Math.sin(t)]; });
  return { rectangulo: [[0, 0], [r, 0], [r, h], [0, h]], triangulo: [[0, 0], [r, 0], [0, h]],
    trapecio: [[0, 0], [r, 0], [r / 2, h], [0, h]], anillo: [[r / 2, 0], [r, 0], [r, h], [r / 2, h]] }[caso];
}
// Pappus por fórmulas de Green sobre el polígono: área, ∫∫x dA (volumen = 2π ∫∫x dA) y ∫ x ds del borde (área = 2π ∫ x ds).
function pappus(P) {
  let A = 0, Mx = 0, S = 0;
  for (let i = 0; i < P.length; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length];
    const cr = x0 * y1 - x1 * y0;
    A += cr / 2; Mx += (x0 + x1) * cr / 6;
    S += (x0 + x1) / 2 * Math.hypot(x1 - x0, y1 - y0);
  }
  return { area: Math.abs(A), V: 2 * Math.abs(Mx), A: 2 * S };   // V y A en múltiplos de π
}

test('Pappus independiente: volumen, área, área de la región y centroide en toda la grilla de la mesa', () => {
  for (const caso of T.CASOS) for (let r = 0.5; r <= 3; r += 0.5) for (let h = 1; h <= 6; h += 0.5) {
    const R = T.region(caso, r, h), p = pappus(contorno(caso, r, h)), tol = caso === 'semielipse' ? 1e-5 : 1e-12;
    cerca(R.Vpi, p.V, tol, `${caso} ${r} ${h} V`);
    cerca(R.Api, p.A, tol, `${caso} ${r} ${h} A`);
    cerca(R.area, p.area, tol, `${caso} ${r} ${h} área`);
    cerca(R.Vpi, 2 * R.area * R.rc, 1e-12, `${caso} V = área · 2π · rc`);
  }
});

test('lo barrido crece parejo con el ángulo; la vuelta entera da el sólido', () => {
  const t0 = T.torno('rectangulo', 2, 3, 0), t1 = T.torno('rectangulo', 2, 3, 120), t2 = T.torno('rectangulo', 2, 3, 360);
  assert.equal(t0.Vg, 0); assert.equal(t0.Ag, 0); assert.equal(t0.entero, false);
  cerca(t1.Vg, 4, 1e-12); cerca(t1.Vg, T.region('triangulo', 2, 3).Vpi, 1e-12, 'un tercio de cilindro = el cono');
  assert.equal(t2.entero, true); cerca(t2.Vg, 12, 1e-12); cerca(t2.Ag, 20, 1e-12);
  assert.equal(T.torno('triangulo', 2, 3, 500).grados, 360);
});

test('Arquímedes: cono, esfera y cilindro de igual r y h están como 1 : 2 : 3', () => {
  for (const r of [1, 1.5, 2]) {
    const h = 2 * r, cil = T.region('rectangulo', r, h).Vpi;
    cerca(T.region('triangulo', r, h).Vpi * 3, cil, 1e-12);
    cerca(T.region('semielipse', r, h).Vpi * 3 / 2, cil, 1e-12);
    assert.equal(T.region('semielipse', r, h).solido, 'esfera');
  }
  assert.equal(T.region('semielipse', 2, 3).solido, 'esferoide achatado');
  assert.equal(T.region('semielipse', 1, 3).solido, 'esferoide alargado');
});

test('perfil: cerrado sin repetir, del lado del eje (x ≥ 0) y dentro de r y h', () => {
  for (const caso of T.CASOS) {
    const R = T.region(caso, 2, 3);
    assert.ok(R.perfil.length >= 3);
    for (const [x, y] of R.perfil) { assert.ok(x >= -1e-12 && x <= 2 + 1e-12); assert.ok(y >= -1e-12 && y <= 3 + 1e-12); }
    assert.ok(Math.max(...R.perfil.map(p => p[0])) === 2, `${caso}: el radio mayor es r`);
  }
  assert.throws(() => T.region('pentagono', 1, 1));
  assert.throws(() => T.region('rectangulo', 0, 1));
});

test('anguloDe sigue la convención de la pieza', () => {
  const en = g => { const a = g * Math.PI / 180; return T.anguloDe(Math.cos(a), -Math.sin(a)); };
  for (const g of [0, 30, 90, 180, 270, 345]) cerca(en(g), g, 1e-9);
});

test('enPi escribe k·π como en el examen', () => {
  assert.equal(T.enPi(12), '12π'); assert.equal(T.enPi(1), 'π'); assert.equal(T.enPi(0), '0');
  assert.equal(T.enPi(16 / 3), '16π/3'); assert.equal(T.enPi(0.5), 'π/2'); assert.equal(T.enPi(7 / 12 * 4 * 3), '7π');
  assert.equal(T.enPi(3.5), '7π/2'); assert.equal(T.enPi(5 + 3 * Math.sqrt(10)), '≈ 14,49π');
});

test('parte del cilindro que lo envuelve: 1, 1/3, 2/3, 7/12 y 3/4, la misma para todo r y h', () => {
  const esperado = { rectangulo: '1', triangulo: '1/3', semielipse: '2/3', trapecio: '7/12', anillo: '3/4' };
  for (const caso of T.CASOS) for (const [r, h] of [[1, 2], [2.5, 5.5], [3, 1]]) assert.equal(T.fraccion(T.region(caso, r, h).parte), esperado[caso]);
  assert.equal(T.fraccion(T.torno('triangulo', 2, 3, 120).parteG), '1/9');
  assert.equal(T.fraccion(0), '0'); assert.equal(T.fraccion(0.2871), '≈ 0,29');
});
