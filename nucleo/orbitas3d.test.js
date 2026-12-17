// Pruebas de nucleo/orbitas3d.js (Mesa 4, «Cinco órbitas de verdad»). El motor se comprueba por otros caminos:
// el período de la tercera ley contra el período medido de cada cuerpo; la posición de la ecuación de Kepler contra una
// integración numérica independiente de la ley de Newton (Runge-Kutta 4); la rapidez de la vis viva contra la derivada
// numérica de las posiciones; la segunda ley de Kepler con polígonos finos; y valores conocidos de los libros (radio
// geoestacionario, fuerza Tierra-Luna, rapidez del Halley en el perihelio).
const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('./orbitas3d.js');

const cerca = (a, b, tolRel, msg) => assert.ok(Math.abs(a - b) <= tolRel * Math.abs(b), `${msg}: ${a} no está a ${tolRel * 100} % de ${b}`);

test('los cinco casos, y el período de la tercera ley coincide con el medido (menos de 0,5 %)', () => {
  assert.deepEqual(O.IDS, ['iss', 'geo', 'luna', 'tierra', 'halley']);
  for (const id of O.IDS) {
    const c = O.caso(id);
    cerca(c.T, c.medido.T, 0.005, `${id}: T`);
    assert.ok(c.medido.fuente.length > 5, `${id}: fuente del período medido`);
    assert.ok(c.a > c.central.R, `${id}: la órbita queda fuera del cuerpo central`);
  }
});

test('valores conocidos: radio geoestacionario, Estación, fuerza Tierra-Luna, Tierra-Sol y el Halley', () => {
  cerca(O.caso('geo').a, 42164e3, 0.001, 'radio geoestacionario');           // 42 164 km, el de los manuales
  cerca(O.caso('geo').a - 6371e3, 35793e3, 0.001, 'altura geoestacionaria');   // ≈ 35 786 km sobre el ecuador
  cerca(O.caso('iss').vp, 7.66e3, 0.002, 'rapidez de la Estación');
  // F = G·M·m / r², con G = 6,6743e-11 y las masas de los libros, a la distancia media.
  const G = 6.6743e-11, MT = 5.9722e24, ML = 7.346e22, MS = 1.989e30;
  cerca(O.caso('luna').GM * ML / 384400e3 ** 2, G * MT * ML / 384400e3 ** 2, 0.001, 'F Tierra-Luna');
  cerca(O.en('luna', 0.25).F, 1.98e20, 0.05, 'F Tierra-Luna ≈ 2 × 10²⁰ N');
  cerca(O.caso('tierra').GM * MT / 1.496e11 ** 2, G * MS * MT / 1.496e11 ** 2, 0.002, 'F Sol-Tierra');
  const h = O.caso('halley');
  cerca(h.rp / O.UA, 0.586, 0.005, 'perihelio del Halley (UA)');
  cerca(h.ra / O.UA, 35.08, 0.005, 'afelio del Halley (UA)');
  cerca(h.vp, 54.55e3, 0.005, 'rapidez del Halley en el perihelio');
  assert.ok(h.va < 1000, 'lejos del Sol va a menos de 1 km/s');
});

test('ecuación de Kepler: E − e·sen E = M en todo el rango, también con e = 0,967', () => {
  for (const e of [0, 0.0167, 0.0549, 0.96714]) for (let k = 0; k <= 200; k++) {
    const M = 2 * Math.PI * k / 200, E = O.kepler(M, e);
    assert.ok(Math.abs(E - e * Math.sin(E) - M) < 1e-10, `e = ${e}, M = ${M}`);
  }
});

// Runge-Kutta 4 de la ley de Newton (a = −μ·r/|r|³), desde el perihelio, sin usar la ecuación de Kepler.
function integrar(c, hasta, pasos) {
  let s = [c.rp, 0, 0, c.vp];
  const d = ([x, y, vx, vy]) => { const r3 = Math.hypot(x, y) ** 3; return [vx, vy, -c.mu * x / r3, -c.mu * y / r3]; };
  const h = hasta / pasos, sum = (a, b, k) => a.map((x, i) => x + k * b[i]);
  for (let i = 0; i < pasos; i++) {
    const k1 = d(s), k2 = d(sum(s, k1, h / 2)), k3 = d(sum(s, k2, h / 2)), k4 = d(sum(s, k3, h));
    s = s.map((x, j) => x + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
  }
  return s;
}
test('la posición y la velocidad coinciden con una integración independiente de la ley de Newton', () => {
  for (const [id, f, pasos] of [['luna', 0.3, 4000], ['tierra', 0.6, 4000], ['halley', 0.25, 400000], ['halley', 0.5, 400000]]) {
    const c = O.caso(id), p = O.en(id, f), s = integrar(c, f * c.T, pasos);
    assert.ok(Math.hypot(s[0] - p.x, s[1] - p.y) < 1e-5 * c.a, `${id} en f = ${f}: posición`);
    assert.ok(Math.hypot(s[2] - p.vx, s[3] - p.vy) < 1e-5 * c.vp, `${id} en f = ${f}: velocidad`);
  }
});

test('rapidez: la vis viva coincide con la derivada numérica de las posiciones; energía y momento angular constantes', () => {
  for (const id of O.IDS) {
    const c = O.caso(id), E0 = c.vp ** 2 / 2 - c.mu / c.rp, L0 = c.rp * c.vp;
    for (let k = 0; k < 40; k++) {
      const f = k / 40 + 0.0123, p = O.en(id, f), dt = c.T * 1e-7;
      const a = O.en(id, f - 1e-7), b = O.en(id, f + 1e-7);
      cerca(Math.hypot(b.x - a.x, b.y - a.y) / (2 * dt), p.v, 1e-5, `${id}: v en f = ${f}`);
      cerca(p.v ** 2 / 2 - c.mu / p.r, E0, 1e-9, `${id}: energía`);
      cerca(p.x * p.vy - p.y * p.vx, L0, 1e-9, `${id}: momento angular`);
      cerca(p.F, c.GM * c.m / p.r ** 2, 1e-12, `${id}: F`);
    }
  }
});

test('segunda ley de Kepler: los ocho tramos de igual tiempo barren la misma área (π·a·b/8)', () => {
  for (const id of O.IDS) {
    const c = O.caso(id), ideal = Math.PI * c.a * c.b / 8;
    for (let j = 0; j < 8; j++) cerca(O.sector(id, j / 8, (j + 1) / 8, 3000).area, ideal, 1e-4, `${id}: tramo ${j}`);
  }
  // En el cometa los tramos tienen ángulos muy distintos: el del perihelio abarca mucho más ángulo que el del afelio.
  const ang = (f0, f1) => { const a = O.en('halley', f0), b = O.en('halley', f1); return ((b.nu - a.nu) + 2 * Math.PI) % (2 * Math.PI); };
  assert.ok(ang(0, 1 / 8) > 20 * ang(4 / 8, 5 / 8));
});

test('escena: la elipse centrada, el central en el foco, flechas que miden lo que su valor y F hacia el centro', () => {
  for (const id of O.IDS) {
    const c = O.caso(id);
    for (const f of [0, 0.13, 0.5, 0.77]) {
      const s = O.escena(id, f), p = s.estado, k = c.S / c.a;
      assert.equal(s.camino.length, 161); assert.equal(s.tramos.length, 8);
      for (const t of s.tramos) assert.deepEqual(t[0], s.foco);
      cerca(Math.hypot(s.posicion[0] - s.foco[0], s.posicion[1] - s.foco[1]), p.r * k, 1e-9, `${id}: r en la escena`);
      const lF = Math.hypot(s.flechaF.a[0] - s.flechaF.de[0], s.flechaF.a[1] - s.flechaF.de[1]);
      const lV = Math.hypot(s.flechaV.a[0] - s.flechaV.de[0], s.flechaV.a[1] - s.flechaV.de[1]);
      assert.ok(lF <= 0.92 * p.r * k + 1e-12, `${id}: F no pasa del centro`);
      if (lF < 0.92 * p.r * k - 1e-9) cerca(lF, 1.3 * p.F / c.Fp, 1e-9, `${id}: largo de F`);
      cerca(lV, 1.2 * p.v / c.vp, 1e-9, `${id}: largo de v`);
      // F apunta al foco: el producto cruz con el radio es nulo y el producto punto, negativo.
      const rx = s.posicion[0] - s.foco[0], ry = s.posicion[1] - s.foco[1], fx = s.flechaF.a[0] - s.flechaF.de[0], fy = s.flechaF.a[1] - s.flechaF.de[1];
      assert.ok(Math.abs(rx * fy - ry * fx) < 1e-9 && rx * fx + ry * fy < 0, `${id}: F hacia el centro`);
      // El cuerpo no se dibuja dentro del central (sí puede rozarlo agrandado en el perihelio del cometa).
      if (id !== 'halley') assert.ok(p.r * k > s.rCentral, `${id}: fuera del central`);
    }
  }
  // La circular: centro y foco coinciden; v y F no cambian.
  const a = O.escena('geo', 0.1), b = O.escena('geo', 0.7);
  assert.deepEqual(a.foco, [0, 0, 0]);
  cerca(a.estado.v, b.estado.v, 1e-12, 'v constante en la circular');
  // La Tierra del geoestacionario gira una vez por vuelta: el satélite queda sobre el mismo punto.
  for (const f of [0.1, 0.4, 0.9]) {
    const s = O.escena('geo', f), ang = Math.atan2(s.estado.y, s.estado.x);
    assert.ok(Math.abs(Math.sin(s.giroCentral - ang)) < 1e-4 && Math.cos(s.giroCentral - ang) > 0, `geo en f = ${f}`);
  }
  assert.equal(O.escena('luna', 0.3).giroCentral, 0);       // con la Luna no se dibuja el giro de la Tierra
  // La cola del cometa: solo cerca del Sol, y apunta lejos de él.
  assert.equal(O.escena('halley', 0.5).cola, null);
  const cerca0 = O.escena('halley', 0.002);
  assert.ok(cerca0.cola && cerca0.cola.dir[0] * (cerca0.posicion[0] - cerca0.foco[0]) + cerca0.cola.dir[1] * (cerca0.posicion[1] - cerca0.foco[1]) > 0);
});

test('errores de entrada', () => {
  assert.throws(() => O.caso('marte'), /desconocido/);
  assert.throws(() => O.en('luna', NaN), /inválido/);
});
