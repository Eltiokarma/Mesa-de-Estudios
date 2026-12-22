// Pruebas de nucleo/induccion3d.js (Mesa 6, 17 dic 2026): cada número de la mesa «Donde nace la corriente» coincide con
// un cálculo aparte (ε = B·L·v, ε = N·B·A·ω·sen ωt, Vs = Vp·Ns/Np), la fem es cero cuando el flujo no cambia y las cargas
// avanzan en el sentido que da la ley de Lenz (contra motor.lenz y motor.femMovimiento).
const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('./induccion3d.js');
const M = require('../plantillas/induccion/motor.js');

const cerca = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const TS = Array.from({ length: 81 }, (_, i) => Math.round(i * 5) / 100);

test('varilla sobre rieles: ε = B·L·v mientras corre y 0 cuando se detiene', () => {
  for (const v of [1, 2, 3, 4]) for (const t of TS) {
    const m = I.medidas({ caso: 'barra', v, N: 200, t }), x = Math.min(38, 6 + 10 * v * t);
    cerca(m.Phi, 0.75 * 0.2 * x / 100);
    cerca(m.fem, x < 38 ? 0.75 * 0.2 * v : 0);
    cerca(m.I, m.fem / 1);
  }
});

test('central: ε = N·B·A·ω·sen ωt con ω = 5π·v y el pico en la espira paralela al campo', () => {
  for (const v of [1, 2, 3, 4]) for (const N of [100, 400]) for (const t of [0, 0.3, 0.5, 1.7]) {
    const m = I.medidas({ caso: 'generador', v, N, t }), w = 5 * Math.PI * v, tr = t / 10;
    cerca(m.fem, N * 0.1 * 0.0036 * w * Math.sin(w * tr), 1e-6);
    cerca(m.Phi, 0.1 * 0.0036 * Math.cos(w * tr), 1e-6);
    cerca(m.femPico, N * 0.1 * 0.0036 * w);
  }
  const m = I.medidas({ caso: 'generador', v: 2, N: 200, t: 0.5 });     // ωt = π/2: Φ = 0 y ε en su pico
  cerca(m.Phi, 0, 1e-9); cerca(Math.abs(m.fem), m.femPico);
});

test('transformador: Vs = 220·Ns/200; con batería, 0 V con el interruptor quieto y un destello al conectar y desconectar', () => {
  for (const N of [100, 200, 300, 400]) {
    cerca(I.medidas({ caso: 'trafo', v: 2, N, t: 1 }).Vs, 220 * N / 200);
    assert.equal(I.medidas({ caso: 'bateria', v: 2, N, t: 0.2 }).fem, 0, 'antes de conectar');
    assert.equal(I.medidas({ caso: 'bateria', v: 2, N, t: 2.2 }).fem, 0, 'conectada hace rato: corriente fija');
    assert.equal(I.medidas({ caso: 'bateria', v: 2, N, t: 3.6 }).fem, 0, 'desconectada hace rato');
    assert.ok(Math.abs(I.medidas({ caso: 'bateria', v: 2, N, t: 0.45 }).fem) >= 1, 'destello al conectar');
    assert.ok(Math.abs(I.medidas({ caso: 'bateria', v: 2, N, t: 2.45 }).fem) >= 1, 'destello al desconectar');
    assert.equal(I.medidas({ caso: 'bateria', v: 2, N, t: 2 }).Vs, 0, 'motor.transformador con continua');
  }
});

test('espira que cruza: ε = N·B·L·v solo mientras un borde está dentro, y cambia de signo al salir', () => {
  for (const v of [1, 2, 4]) for (const N of [100, 300]) {
    let vioEntra = false, vioSale = false, vioDentro = false;
    for (const t of TS) {
      const m = I.medidas({ caso: 'entra', v, N, t }), xl = Math.min(27, -13 + 10 * v * t);
      const tramo = xl > -10 && xl < 0 ? 1 : xl > 14 && xl < 24 ? -1 : 0;
      const borde = [-10, 0, 14, 24, 27].some(b => Math.abs(xl - b) < 10 * v * 0.002);   // junto a una esquina de Φ(x)
      if (borde) continue;
      cerca(m.fem, -tramo * N * 0.05 * 0.1 * v, 1e-5);
      if (tramo === 1) vioEntra = true; if (tramo === -1) vioSale = true; if (xl >= 0 && xl <= 14) vioDentro = vioDentro || m.fem === 0;
    }
    assert.ok(vioEntra && vioSale && vioDentro);
  }
});

test('imán y bobina: con el imán quieto (afuera o adentro) no hay fem; al moverse, la del motor (femIman)', () => {
  for (const v of [1, 2, 3, 4]) for (const N of [100, 400]) for (const t of TS) {
    const m = I.medidas({ caso: 'iman', v, N, t });
    if (m.quieto) assert.equal(m.fem, 0);
    else cerca(m.fem, M.femIman(m.d, m.vd, { polo: 'N' }, N).fem);
  }
  assert.ok(I.medidas({ caso: 'iman', v: 2, N: 200, t: 2 }).dentro && I.medidas({ caso: 'iman', v: 2, N: 200, t: 2 }).fem === 0);
  // Más rapidez, más pico (cambioRapidez del motor: proporcional).
  const p1 = I.medidas({ caso: 'iman', v: 1, N: 200, t: 0 }).femPico, p4 = I.medidas({ caso: 'iman', v: 4, N: 200, t: 0 }).femPico;
  cerca(p4 / p1, 4, 1e-3);
});

// Las cargas avanzan Q = N·(Φ0 − Φ)/R a lo largo de un camino orientado con la mano derecha respecto de la normal de Φ.
// Comprobamos el sentido con el producto vectorial: el giro de las cargas alrededor del centro del circuito.
function giroCargas(c0, c1, centro, eje) {
  let s = 0;
  for (let i = 0; i < Math.min(c0.length, c1.length); i++) {
    const r = c0[i].map((x, k) => x - centro[k]), d = c1[i].map((x, k) => x - c0[i][k]);
    const cr = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]];
    s += cr[0] * eje[0] + cr[1] * eje[1] + cr[2] * eje[2];
  }
  return Math.sign(s);
}
test('Lenz: la varilla que avanza (B hacia abajo) mueve las cargas en sentido antihorario visto desde arriba, como el motor', () => {
  const a = I.escena({ caso: 'barra', v: 1, N: 200, t: 0.5 }).datos, b = I.escena({ caso: 'barra', v: 1, N: 200, t: 0.52 }).datos;
  const r = M.femMovimiento(0.75, 0.2, 1, 1, { campo: 'entra', haciaDerecha: true });
  assert.equal(r.sentido, 'antihorario');
  // Compara la misma carga (la cantidad cambia con el largo del camino: se toman las primeras, que siguen siendo las mismas).
  assert.equal(giroCargas(a.cargas.slice(0, 4), b.cargas.slice(0, 4), [5, 0, 1.2], [0, 0, 1]), 1);
});
test('Lenz: la espira que entra a un campo hacia arriba mueve las cargas en sentido horario visto desde arriba (y al salir, al revés)', () => {
  // En el marco de la espira: se resta su posición (la espira también avanza).
  const rel = (t) => { const d = I.escena({ caso: 'entra', v: 1, N: 200, t }).datos; const x = d.grupos.movil.en[0]; return d.cargas.map(p => [p[0] - x - 5, p[1], 0]); };
  assert.equal(giroCargas(rel(0.6), rel(0.62), [0, 0, 0], [0, 0, 1]), -1, 'entrando: Φ hacia arriba crece, el inducido apunta abajo');
  assert.equal(giroCargas(rel(3), rel(3.02), [0, 0, 0], [0, 0, 1]), 1, 'saliendo: Φ baja, el inducido apunta arriba');
});
test('Lenz: con el imán que entra (norte adelante) la bobina le muestra una cara norte y lo repele', () => {
  const m = I.medidas({ caso: 'iman', v: 2, N: 200, t: 0.6 });
  assert.equal(m.lenz.cara, 'N'); assert.equal(m.lenz.fuerza, 'repele');
  const s = I.medidas({ caso: 'iman', v: 2, N: 200, t: 2.6 });
  assert.equal(s.lenz.cara, 'S'); assert.equal(s.lenz.fuerza, 'atrae');
});
test('transformador: la corriente de la secundaria se opone al cambio del flujo del núcleo', () => {
  // Φ sube (t de 0 a 0,5 en la red): la secundaria debe empujar flujo al revés → sus cargas, contra el camino (Q < 0).
  const a = I.medidas({ caso: 'trafo', v: 2, N: 200, t: 0.1 }), b = I.medidas({ caso: 'trafo', v: 2, N: 200, t: 0.2 });
  assert.ok(b.Phi > a.Phi && b.Q < a.Q);
});

test('todas las escenas salen sin NaN y con el alt que dice sus números', () => {
  for (const c of I.CASOS) for (const v of [1, 4]) for (const N of [100, 400]) for (const t of [0, 0.45, 1, 2.45, 4]) {
    const { datos } = I.escena({ caso: c.valor, v, N, t });
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(datos)), `${c.valor} ${v} ${N} ${t}`);
    assert.ok(datos.alt.length > 40);
  }
});
