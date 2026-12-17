// Pruebas de nucleo/circular3d.js (Mesa 4, 17 dic 2026): las escenas de «Cinco cosas que giran» dicen lo que calcula el
// motor de la plantilla, y se comprueban con cuentas hechas a mano aquí (cálculo independiente: ω = 2π/T, v = ω · r,
// a_c = ω² · r, posición r·(cos θ, sen θ) y, en la honda suelta, línea recta con la velocidad del instante de soltar).
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./circular3d.js');

const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const PI = Math.PI;

test('cinco casos distintos, con su objeto, su plano y su encuadre', () => {
  assert.deepEqual(C.ORDEN, ['bici', 'fortuna', 'carrusel', 'honda', 'curva']);
  assert.equal(new Set(C.ORDEN.map(k => C.CASOS[k].distancia)).size >= 4, true);
  assert.equal(new Set(C.ORDEN.map(k => C.CASOS[k].plano)).size, 2);
});

test('números de cada caso, a mano: ω = 2π/T, v = ω · r, a_c = ω² · r', () => {
  // Rueda de bicicleta: R = 0,35 m, T = 0,4 s → ω = 5π rad/s ≈ 15,71; v = 1,75π ≈ 5,50 m/s; a_c = 25π² · 0,35 ≈ 86,4 m/s².
  const b = C.escena({ caso: 'bici', p: 100, ritmo: 1, t: 0 });
  cerca(b.omega, 5 * PI); cerca(b.v, 1.75 * PI); cerca(b.ac, 25 * PI * PI * 0.35); cerca(b.T, 0.4); cerca(b.f, 2.5);
  // Rueda de la fortuna a la mitad del radio: r = 4 m, T = 40 s → v = 0,2π ≈ 0,628 m/s, a_c = (π/20)² · 4 ≈ 0,0987.
  const fo = C.escena({ caso: 'fortuna', p: 50, ritmo: 1, t: 0 });
  cerca(fo.r, 4); cerca(fo.v, 0.2 * PI); cerca(fo.ac, (PI / 20) ** 2 * 4);
  // Carrusel con ritmo ×2: T = 6 s; en el borde, v = 2π · 4/6 ≈ 4,19 m/s y a_c = (π/3)² · 4 ≈ 4,39 m/s².
  const ca = C.escena({ caso: 'carrusel', p: 100, ritmo: 2, t: 0 });
  cerca(ca.T, 6); cerca(ca.v, 4 * PI / 3); cerca(ca.ac, (PI / 3) ** 2 * 4);
  // Rotonda: R = 48 m, T = 24 s → v = 4π ≈ 12,57 m/s (45 km/h), a_c = (π/12)² · 48 ≈ 3,29 m/s².
  const cu = C.escena({ caso: 'curva', p: 100, ritmo: 1, t: 0 });
  cerca(cu.v, 4 * PI); cerca(cu.ac, PI * PI / 3);
});

test('misma rueda, mismo ritmo: igual ω, y v y a_c crecen con r (cuerpo rígido)', () => {
  const a = C.escena({ caso: 'fortuna', p: 25, ritmo: 1, t: 0 }), b = C.escena({ caso: 'fortuna', p: 100, ritmo: 1, t: 0 });
  cerca(a.omega, b.omega); cerca(b.v / a.v, 4); cerca(b.ac / a.ac, 4);
  const x1 = C.escena({ caso: 'carrusel', p: 75, ritmo: 1, t: 0 }), x2 = C.escena({ caso: 'carrusel', p: 75, ritmo: 2, t: 0 });
  cerca(x2.v / x1.v, 2); cerca(x2.ac / x1.ac, 4); cerca(x1.T / x2.T, 2);
});

test('el punto está donde dice el MCU, con la flecha v tangente y la de a_c hacia el centro', () => {
  for (const caso of C.ORDEN) for (const t of [0, 0.7, 2.3, 3.9]) {
    const e = C.escena({ caso, p: 75, ritmo: 1.5, t }), c = C.CASOS[caso], d = e.datos;
    const k = (c.rs || C.RS) / c.R, w = c.sentido * 2 * PI * 1.5 / c.T, th = c.ang0 * PI / 180 + w * t * c.T / 4;
    const u = e.r * Math.cos(th) * k, v = e.r * Math.sin(th) * k;
    const esp = c.plano === 'vertical' ? [u, 0, v] : [u, v, 0];
    if (caso === 'honda' && e.suelta) continue;
    esp.forEach((x, i) => cerca(d.punto[i], x, 1e-7));
    const dv = d.v.a.map((x, i) => x - d.punto[i]), da = d.ac.a.map((x, i) => x - d.punto[i]);
    cerca(dv[0] * d.punto[0] + dv[1] * d.punto[1] + dv[2] * d.punto[2], 0, 1e-7);         // v ⟂ radio
    const cosA = -(da[0] * d.punto[0] + da[1] * d.punto[1] + da[2] * d.punto[2]) / (Math.hypot(...da) * Math.hypot(...d.punto));
    cerca(cosA, 1, 1e-7);                                                                   // a_c apunta al eje
  }
});

test('el tiempo real: cámara lenta en la bici y la honda, rápida en la fortuna, el carrusel y la rotonda', () => {
  cerca(C.escena({ caso: 'bici', p: 100, ritmo: 1, t: 4 }).tReal, 0.4);
  cerca(C.escena({ caso: 'fortuna', p: 100, ritmo: 1, t: 4 }).tReal, 40);
  cerca(C.escena({ caso: 'bici', p: 100, ritmo: 1, t: 4 }).vueltas, 1);
  cerca(C.escena({ caso: 'bici', p: 100, ritmo: 2, t: 4 }).vueltas, 2);
});

test('la honda: antes de soltar gira; después sigue en línea recta, tangente, a la misma rapidez y sin a_c', () => {
  const antes = C.escena({ caso: 'honda', p: 100, ritmo: 1, t: 6.5 }), despues = C.escena({ caso: 'honda', p: 100, ritmo: 1, t: 7 });
  assert.equal(antes.suelta, false); assert.equal(despues.suelta, true);
  cerca(despues.v, antes.v); assert.equal(despues.ac, 0);
  // A mano: suelta a los 6,5 · 0,4/4 = 0,65 s reales, tras 1,625 vueltas desde abajo (−90°): θ = −90° + 585° = 495° = 135°,
  // en 0,8 · (cos 135°, sen 135°) m, con v = 2π · 0,8 / 0,4 = 4π m/s hacia (−sen 135°, cos 135°). 0,05 s después está
  // 4π · 0,05 m más allá, en línea recta.
  const k = 1 / 0.8, dt = 0.5 * 0.4 / 4, vv = 4 * PI, a = 135 * PI / 180;
  const x = 0.8 * Math.cos(a) - Math.sin(a) * vv * dt, y = 0.8 * Math.sin(a) + Math.cos(a) * vv * dt;
  cerca(despues.datos.punto[0], x * k, 1e-7); cerca(despues.datos.punto[1], y * k, 1e-7);
  // La recta empieza donde se soltó y va en la dirección de v.
  const [S, Q] = despues.datos.recta;
  cerca(S[0], 0.8 * Math.cos(a) * k, 1e-7); cerca(S[1], 0.8 * Math.sin(a) * k, 1e-7);
  cerca((Q[0] - S[0]) * Math.cos(a) + (Q[1] - S[1]) * Math.sin(a), 0, 1e-7);              // la recta es tangente
  assert.equal(C.escena({ caso: 'honda', p: 100, ritmo: 2, t: 8 }).fuera, true);
  assert.equal(C.escena({ caso: 'honda', p: 100, ritmo: 1, t: 7.3 }).fuera, false);       // se ve volar un rato
});

test('sin NaN en toda la grilla de la mesa', () => {
  for (const caso of C.ORDEN) for (const p of [25, 50, 75, 100]) for (const ritmo of [0.5, 1, 1.5, 2]) for (let t = 0; t <= 8; t += 0.5) {
    const e = C.escena({ caso, p, ritmo, t });
    assert.doesNotMatch(JSON.stringify(e.datos) + e.datos.alt, /NaN|Infinity|undefined/);
  }
});
