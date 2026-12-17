/*
 * Órbitas reales (Mesa 4, 17 dic 2026): el cálculo de la mesa «Cinco órbitas de verdad» de fisica.gravitacion (pieza
 * fis-orbita-3d). Sin DOM ni three.js (regla 1): la pieza solo dibuja lo que este módulo calcula. Funciona en el
 * navegador (window.Orbitas3D) y en Node.
 *
 * El modelo: dos cuerpos que se atraen con la ley de Newton. El movimiento relativo es una elipse (una circunferencia si
 * e = 0) con el cuerpo central en un foco, el perihelio sobre +x y el giro antihorario visto desde +z:
 *   μ = G·(M + m)            (para la Estación, un satélite o un cometa, m no cuenta; para la Luna cambia T en un 1 %)
 *   T = 2π·√(a³/μ)            (tercera ley de Kepler)
 *   M = 2π·t/T = E − e·sen E  (ecuación de Kepler, resuelta con Newton y bisección)
 *   x = a·(cos E − e), y = b·sen E, r = a·(1 − e·cos E), v² = μ·(2/r − 1/a)   (vis viva)
 *   F = G·M·m / r²            (la fuerza que el central hace sobre el que gira; con GM medido y la masa m del cuerpo)
 * Con e = 0 todo queda constante salvo la posición: es la órbita circular de la idea 4.
 *
 * Datos (valores medidos; las cuentas los usan tal cual):
 *   Tierra: GM = 3,986004418 × 10¹⁴ m³/s² y radio medio 6371 km; día sideral 86 164,1 s (NASA, NSSDC Earth Fact Sheet).
 *   Luna: masa 7,346 × 10²² kg, radio 1737,4 km, semieje 384 400 km, e = 0,0549, período sideral 27,3217 días
 *         (NASA, NSSDC Moon Fact Sheet; GM de la Luna 4,9028 × 10¹² m³/s²).
 *   Sol: GM = 1,32712440018 × 10²⁰ m³/s², radio 695 700 km (NASA, NSSDC Sun Fact Sheet; IAU 2015 para el radio).
 *   Órbita de la Tierra: semieje 149,598 millones de km, e = 0,0167, año sideral 365,256 días; masa 5,9722 × 10²⁴ kg
 *         (NASA, NSSDC Earth Fact Sheet).
 *   Estación Espacial Internacional: unos 420 km de altura (cambia: la frenan el aire y los motores la suben) y
 *         unos 420 000 kg (NASA, «International Space Station Facts and Figures»). Órbita casi circular: e = 0.
 *   Satélite geoestacionario: su período es el día sideral (así queda sobre el mismo punto del ecuador); e = 0. La
 *         masa, 3000 kg, es la de un satélite de comunicaciones típico: un ejemplo, no un satélite en particular.
 *   Cometa Halley (1P): semieje 17,834 UA, e = 0,96714, período 75,32 años (JPL Small-Body Database, aparición de 1986);
 *         masa estimada 2,2 × 10¹⁴ kg (núcleo medido por las sondas Giotto y Vega en 1986; la masa es estimada).
 *   1 UA = 149 597 870 700 m (IAU 2012). G = 6,6743 × 10⁻¹¹ N·m²/kg² (CODATA 2018), solo para pasar masa a GM.
 * Las pruebas comprueban que el T que sale de la tercera ley coincide con el período medido (menos de 0,5 %).
 *
 * Funciones:
 *   IDS                         los cinco casos: iss, geo, luna, tierra, halley
 *   caso(id) → { id, nombre, central, cuerpo, a, e, b, mu, GM, m, T, rp, ra, vp, va, Fp, Fa, medido, unidad, ... }
 *   en(id, f) → { f, t, E, nu, r, x, y, vx, vy, v, F, g, dentroColaUA }  f: fracción del período (0 a 1) desde el perihelio
 *   sector(id, f0, f1, n) → n + 1 puntos [x, y] de la elipse entre esos tiempos, y area (con el foco): Kepler II
 *   escena(id, f) → lo que dibuja la pieza: puntos en unidades de escena, con la elipse centrada en el origen
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Orbitas3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const G = 6.6743e-11, UA = 149597870700, DIA = 86400, DIA_SIDERAL = 86164.1, ANIO = 365.25 * DIA;
  const TIERRA = { nombre: 'Tierra', GM: 3.986004418e14, R: 6371e3, m: 5.9722e24 };
  const SOL = { nombre: 'Sol', GM: 1.32712440018e20, R: 695700e3 };
  const LUNA = { nombre: 'Luna', GM: 4.9028e12, R: 1737.4e3, m: 7.346e22 };
  const IDS = ['iss', 'geo', 'luna', 'tierra', 'halley'];

  // Unidades de tiempo para leer t y T en cada caso.
  const MIN = { nombre: 'min', s: 60 }, HORA = { nombre: 'h', s: 3600 }, DIAS = { nombre: 'días', s: DIA }, ANIOS = { nombre: 'años', s: ANIO };
  const DATOS = {
    iss: { nombre: 'Estación Espacial', central: TIERRA, cuerpo: { nombre: 'Estación', m: 420000, R: 55 },
      a: TIERRA.R + 420e3, e: 0, unidad: MIN, distancia: 'km', medido: { T: 92.9 * 60, fuente: 'NASA: una vuelta cada 90 a 93 min según la altura' } },
    geo: { nombre: 'Satélite geoestacionario', central: TIERRA, cuerpo: { nombre: 'Satélite', m: 3000, R: 4 },
      periodo: DIA_SIDERAL, e: 0, unidad: HORA, distancia: 'km', medido: { T: DIA_SIDERAL, fuente: 'el día sideral (NASA, NSSDC)' } },
    luna: { nombre: 'La Luna', central: TIERRA, cuerpo: LUNA, a: 384400e3, e: 0.0549, unidad: DIAS, distancia: 'km',
      medido: { T: 27.3217 * DIA, fuente: 'NASA, NSSDC Moon Fact Sheet' } },
    tierra: { nombre: 'La Tierra', central: SOL, cuerpo: TIERRA, a: 149.598e9, e: 0.0167, unidad: DIAS, distancia: 'Mkm',
      medido: { T: 365.256 * DIA, fuente: 'NASA, NSSDC Earth Fact Sheet' } },
    halley: { nombre: 'Cometa Halley', central: SOL, cuerpo: { nombre: 'Halley', m: 2.2e14, R: 5.5e3 }, a: 17.834 * UA, e: 0.96714,
      unidad: ANIOS, distancia: 'Mkm', medido: { T: 75.32 * ANIO, fuente: 'JPL Small-Body Database' } },
  };
  // Encuadre de cada caso (unidades de escena): el semieje mayor mide S; la cámara, a su distancia; la vista, desde
  // arriba cuando el cuerpo pasa pegado al central (la Estación, que si no se escondería detrás de la Tierra; el
  // cometa, para ver toda su elipse) y algo de lado en las demás.
  // Radio dibujado de los cuerpos: el real a escala, o el mínimo si a escala sería un punto (entonces «agrandado»).
  const ENCUADRE = {
    iss: { S: 2.2, dist: 7.6, vista: { giro: 20, inclinacion: 80 }, minCentral: 0.28, minCuerpo: 0.3 },
    geo: { S: 2.2, dist: 7.6, vista: { giro: 20, inclinacion: 34 }, minCentral: 0.28, minCuerpo: 0.26 },
    luna: { S: 2.2, dist: 7.6, vista: { giro: 20, inclinacion: 34 }, minCentral: 0.3, minCuerpo: 0.16 },
    tierra: { S: 2.2, dist: 7.6, vista: { giro: 20, inclinacion: 34 }, minCentral: 0.32, minCuerpo: 0.16 },
    halley: { S: 2.4, dist: 7.6, vista: { giro: 35, inclinacion: 80 }, minCentral: 0.05, minCuerpo: 0.055 },
  };

  const cache = new Map();
  function caso(id) {
    if (cache.has(id)) return cache.get(id);
    const d = DATOS[id];
    if (!d) throw new Error(`Caso desconocido: ${id}`);
    const GM = d.central.GM, m = d.cuerpo.m, mu = GM + G * m;
    const a = d.a !== undefined ? d.a : Math.cbrt(mu * d.periodo ** 2 / (4 * Math.PI ** 2));
    const e = d.e, b = a * Math.sqrt(1 - e * e), T = 2 * Math.PI * Math.sqrt(a ** 3 / mu);
    const rp = a * (1 - e), ra = a * (1 + e);
    const vis = r => Math.sqrt(mu * (2 / r - 1 / a));
    const c = Object.assign({}, d, ENCUADRE[id], { id, GM, m, mu, a, e, b, T, rp, ra, vp: vis(rp), va: vis(ra),
      Fp: GM * m / rp ** 2, Fa: GM * m / ra ** 2, h: a - d.central.R });
    cache.set(id, c);
    return c;
  }

  // Ecuación de Kepler: E − e·sen E = M, con M en [0, 2π]. Newton, con bisección de respaldo (e cerca de 1).
  function kepler(M, e) {
    let E = e < 0.8 ? M : Math.PI, lo = 0, hi = 2 * Math.PI;
    for (let i = 0; i < 60; i++) {
      const fE = E - e * Math.sin(E) - M;
      if (Math.abs(fE) < 1e-13) return E;
      if (fE > 0) hi = E; else lo = E;
      let nuevo = E - fE / (1 - e * Math.cos(E));
      if (!(nuevo > lo && nuevo < hi)) nuevo = (lo + hi) / 2;
      E = nuevo;
    }
    return E;
  }

  function en(id, f) {
    const c = caso(id);
    if (!Number.isFinite(f)) throw new Error(`f inválido: ${f}`);
    const fr = f - Math.floor(f), M = 2 * Math.PI * fr, E = kepler(M, c.e);
    const cosE = Math.cos(E), sinE = Math.sin(E), r = c.a * (1 - c.e * cosE);
    const x = c.a * (cosE - c.e), y = c.b * sinE;
    const Edot = (2 * Math.PI / c.T) / (1 - c.e * cosE);
    const vx = -c.a * sinE * Edot, vy = c.b * cosE * Edot;
    const nu = Math.atan2(y, x);
    return { f, t: f * c.T, E, nu: nu < 0 ? nu + 2 * Math.PI : nu, r, x, y, vx, vy, v: Math.hypot(vx, vy),
      F: c.GM * c.m / (r * r), g: c.GM / (r * r) };
  }

  // Puntos de la elipse entre dos tiempos (fracciones del período) y el área que barre el radio (con el foco).
  function sector(id, f0, f1, n = 16) {
    const pts = [];
    for (let k = 0; k <= n; k++) { const p = en(id, f0 + (f1 - f0) * k / n); pts.push([p.x, p.y]); }
    let area = 0;
    for (let k = 0; k < n; k++) area += (pts[k][0] * pts[k + 1][1] - pts[k + 1][0] * pts[k][1]) / 2;
    return { puntos: pts, area };
  }

  // Lo que dibuja la pieza en el instante f. Unidades de escena: S por semieje, la elipse centrada en el origen (así
  // la figura gira alrededor de su centro), z hacia arriba. Las flechas miden lo mismo que su valor en el perihelio
  // (largos LF y LV en el perihelio): en la circular no cambian; en el cometa casi desaparecen lejos del Sol, como sus valores.
  const TRAMOS = 8, LF = 1.3, LV = 1.2;
  function escena(id, f) {
    const c = caso(id), p = en(id, f), k = c.S / c.a, cx = c.a * c.e;
    const P = (x, y) => [(x + cx) * k, y * k, 0];
    const foco = P(0, 0), posicion = P(p.x, p.y);
    const camino = [];
    for (let j = 0; j <= 160; j++) { const s = j / 160, E = 2 * Math.PI * s; camino.push(P(c.a * (Math.cos(E) - c.e), c.b * Math.sin(E))); }
    const tramos = [];
    for (let j = 0; j < TRAMOS; j++) tramos.push([foco].concat(sector(id, j / TRAMOS, (j + 1) / TRAMOS, 18).puntos.map(q => P(q[0], q[1]))));
    const rC = Math.max(c.central.R * k, c.minCentral), rB = Math.max(c.cuerpo.R * k, c.minCuerpo);
    const ur = [-p.x / p.r, -p.y / p.r], uv = [p.vx / p.v, p.vy / p.v];
    // La flecha de F apunta al centro y no pasa de él.
    const largoF = Math.min(LF * p.F / c.Fp, 0.92 * p.r * k), largoV = LV * p.v / c.vp;
    const flechaF = { de: posicion, a: [posicion[0] + ur[0] * largoF, posicion[1] + ur[1] * largoF, 0] };
    const flechaV = { de: posicion, a: [posicion[0] + uv[0] * largoV, posicion[1] + uv[1] * largoV, 0] };
    // Giros: la Tierra gira una vez por día sideral (se dibuja solo cuando la vuelta dura un día o menos: con la Luna
    // daría 27 vueltas por vuelta y parpadearía); la Luna muestra siempre la misma cara a la Tierra.
    const giroCentral = c.central === TIERRA && c.T <= DIA_SIDERAL * 1.0001 ? 2 * Math.PI * p.t / DIA_SIDERAL : 0;
    const giroCuerpo = Math.atan2(p.y, p.x) + Math.PI;     // mira hacia el central (la Luna, la Estación, el satélite)
    // Cola del cometa: se forma a menos de unas 4 UA del Sol, apunta lejos del Sol y crece al acercarse.
    const cola = id === 'halley' && p.r < 4 * UA ? { largo: 0.15 + 0.75 * (1 - p.r / (4 * UA)), dir: [-ur[0], -ur[1], 0] } : null;
    return { id, foco, posicion, camino, tramos, rCentral: rC, rCuerpo: rB, agrandadoCentral: rC > c.central.R * k * 1.01,
      agrandadoCuerpo: rB > c.cuerpo.R * k * 1.01, flechaF, flechaV, giroCentral, giroCuerpo, cola, radio: [foco, posicion],
      dist: c.dist, vista: c.vista, estado: p };
  }

  return { IDS, G, UA, DIA, DIA_SIDERAL, ANIO, TRAMOS, caso, en, kepler, sector, escena };
});
