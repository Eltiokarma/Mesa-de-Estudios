/*
 * Puntos notables del triángulo en 3D (Mesa 7, 22 dic 2026): el motor de la mesa «Cuatro lugares por encontrar» de
 * geometria.puntos-notables. En cada caso el alumno pone un objeto en P y la escena responde: una placa sobre un dedo,
 * una antena entre tres pueblos, un aspersor en un jardín y una estatua entre tres luces. Sin DOM ni three.js (regla 1).
 *
 *   CASOS, FORMAS            'placa' | 'antena' | 'aspersor' | 'luces'; 'agudo' | 'recto' | 'obtuso'
 *   triangulo(caso, forma)   { A, B, C } en el plano (x, y): cm en la placa, km en la antena, m en el jardín y la plaza
 *   centros(A, B, C)         { G, O, H, I, r, R } (H y O, null en un triángulo sin área)
 *   escena({ caso, forma, x, y, t })  → { …, logrado, datos }   t de 0 a 1: el avance de la animación
 *
 * Los triángulos se eligieron para que el punto buscado caiga en la grilla de 0,5 de la mesa: con el control se llega al
 * lugar exacto, sin imanes ni tolerancias. La placa que no está en equilibrio gira sobre el dedo, hacia donde queda su
 * baricentro, hasta que un vértice toca la mesa: el ángulo final sale de la altura del dedo, no se inventa. Lo que tarda
 * en caer va en cámara lenta (la consigna lo dice).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica();
  if (nodo) module.exports = api;
  else root.PuntosNotables3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['placa', 'antena', 'aspersor', 'luces'], FORMAS = ['agudo', 'recto', 'obtuso'];
  const DEDO = 4;                                  // altura de la yema sobre la mesa, en cm
  const COMUN = {
    agudo: { A: [4.5, 10.5], B: [0, 0], C: [15, 0] },
    recto: { A: [0, 9], B: [0, 0], C: [12, 0] },
    obtuso: { A: [4.5, 4.5], B: [0, 0], C: [12, 0] },
  };
  // El jardín usa triángulos de lados enteros (13-14-15, 9-12-15 y 9-10-17): así el incentro cae en la grilla.
  const JARDIN = {
    agudo: { A: [5, 12], B: [0, 0], C: [14, 0] },
    recto: COMUN.recto,
    obtuso: { A: [0, 8], B: [6, 0], C: [15, 0] },
  };
  const UNIDAD = { placa: 'cm', antena: 'km', aspersor: 'm', luces: 'm' };
  const triangulo = (caso, forma) => (caso === 'aspersor' ? JARDIN : COMUN)[forma];
  const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const cruz = (P, Q, R) => (Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0]);
  const pie = (P, X, Y) => { const d = [Y[0] - X[0], Y[1] - X[1]], s = ((P[0] - X[0]) * d[0] + (P[1] - X[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return [X[0] + d[0] * s, X[1] + d[1] * s]; };
  function centros(A, B, C) {
    const a = dist(B, C), b = dist(C, A), c = dist(A, B), s = a + b + c, D = 2 * cruz(A, B, C);
    const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    const I = [(a * A[0] + b * B[0] + c * C[0]) / s, (a * A[1] + b * B[1] + c * C[1]) / s];
    const r = Math.abs(D) / 2 / s;
    if (Math.abs(D) < 1e-9) return { G, I, r, O: null, H: null, R: null };
    const q = P => P[0] ** 2 + P[1] ** 2;
    const O = [(q(A) * (B[1] - C[1]) + q(B) * (C[1] - A[1]) + q(C) * (A[1] - B[1])) / D, (q(A) * (C[0] - B[0]) + q(B) * (A[0] - C[0]) + q(C) * (B[0] - A[0])) / D];
    return { G, I, r, O, H: [A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1]], R: dist(O, A) };
  }
  const dentro = (P, A, B, C) => { const s = [cruz(A, B, P), cruz(B, C, P), cruz(C, A, P)]; return s.every(v => v >= -1e-9) || s.every(v => v <= 1e-9); };
  const iguales = l => Math.max(...l) - Math.min(...l) < 1e-6;
  const n = v => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−');

  function escena(v) {
    const caso = CASOS.includes(v.caso) ? v.caso : 'placa', forma = FORMAS.includes(v.forma) ? v.forma : 'agudo';
    const { A, B, C } = triangulo(caso, forma), P = [v.x, v.y], t = Math.max(0, Math.min(1, v.t || 0)), V = [A, B, C], u = UNIDAD[caso];
    const c = centros(A, B, C), esta = dentro(P, A, B, C);
    const base = { caso, forma, A, B, C, P, t, dentro: esta, unidad: u };
    let r;
    if (caso === 'placa') {
      const e = dist(P, c.G), logrado = e < 1e-9;
      // Hacia dónde cae (u) y cuánto: hasta que el vértice más avanzado en esa dirección baja la altura del dedo.
      const d = logrado ? [0, 0] : [(c.G[0] - P[0]) / e, (c.G[1] - P[1]) / e];
      const brazo = logrado ? 0 : Math.max(...V.map(Q => (Q[0] - P[0]) * d[0] + (Q[1] - P[1]) * d[1]));
      const tope = !esta || logrado ? 0 : Math.asin(Math.min(1, DEDO / brazo));
      const av = Math.max(0, Math.min(1, (t - 0.12) / 0.4)), ang = tope * av * av, alto = esta ? DEDO : 0;
      const sube = Q => { const s = (Q[0] - P[0]) * d[0] + (Q[1] - P[1]) * d[1]; return [Q[0] - s * d[0] * (1 - Math.cos(ang)), Q[1] - s * d[1] * (1 - Math.cos(ang)), alto - s * Math.sin(ang)]; };
      r = { falta: e, logrado: logrado && esta, angulo: ang, tope, hacia: d, puntas: V.map(sube), alto, dedo: DEDO, valores: null };
      r.alt = !esta ? 'Una placa triangular ABC sobre la mesa: el dedo está fuera de la placa.'
        : logrado ? 'Una placa triangular ABC en equilibrio sobre un dedo.' : `Una placa triangular ABC que se inclina: el dedo está a ${n(e)} cm del punto de equilibrio.`;
    } else if (caso === 'antena') {
      const dd = V.map(Q => dist(P, Q)), frente = Math.max(...dd) * Math.min(1, t / 0.75);
      r = { valores: dd, logrado: iguales(dd), frente, llego: dd.map(x => frente >= x - 1e-9), lineas: V.map(Q => [P, Q]) };
      r.alt = `Una antena entre tres pueblos: está a ${n(dd[0])} km de A, a ${n(dd[1])} km de B y a ${n(dd[2])} km de C.`;
    } else if (caso === 'aspersor') {
      const pies = [pie(P, B, C), pie(P, C, A), pie(P, A, B)], dd = pies.map(Q => dist(P, Q));
      const radio = esta ? Math.min(...dd) : 0;
      r = { valores: dd, logrado: esta && iguales(dd), radio, toca: dd.map(x => esta && radio > 1e-9 && x - radio < 1e-6), lineas: pies.map(Q => [P, Q]) };
      r.alt = esta ? `Un aspersor en un jardín triangular: está a ${n(dd[0])} m de BC, a ${n(dd[1])} m de CA y a ${n(dd[2])} m de AB. El agua llega a ${n(radio)} m.`
        : 'Un jardín triangular con el aspersor fuera: no riega.';
    } else {
      // Cada luz sale de su esquina, perpendicular al borde de enfrente, y sigue derecho en los dos sentidos.
      const bordes = [[B, C], [C, A], [A, B]], LARGO = 17;
      const lejos = V.map((Q, i) => { const [X, Y] = bordes[i], L = dist(X, Y), w = [-(Y[1] - X[1]) / L, (Y[0] - X[0]) / L]; return Math.abs((P[0] - Q[0]) * w[1] - (P[1] - Q[1]) * w[0]); });
      const av = Math.min(1, t / 0.5);
      const luces = V.map((Q, i) => { const [X, Y] = bordes[i], L = dist(X, Y), w = [-(Y[1] - X[1]) / L, (Y[0] - X[0]) / L]; return [[Q[0] - w[0] * LARGO * av, Q[1] - w[1] * LARGO * av], [Q[0] + w[0] * LARGO * av, Q[1] + w[1] * LARGO * av]]; });
      const da = lejos.map(x => x < 1e-6);
      r = { valores: lejos, da, cuantas: da.filter(Boolean).length, logrado: da.every(Boolean), lineas: luces, avance: av };
      r.alt = `Una plaza triangular de noche con una luz en cada esquina: a la estatua le dan ${r.cuantas} de las 3 luces.`;
    }
    const datos = Object.assign({}, base, r);
    return Object.assign({ datos }, datos);
  }
  return { CASOS, FORMAS, UNIDAD, DEDO, triangulo, centros, dentro, escena, dist };
});
