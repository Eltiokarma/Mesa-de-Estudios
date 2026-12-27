/*
 * Simetría en 3D: la hoja doblada con su mancha de tinta, el banderín en el tablero con su chinche, el romboide de
 * cartulina en su hueco, los dos espejos de pie sobre la mesa y la canica colgada sobre el espejo (docs/holograma.md,
 * «Taller de geometría» y «Taller de los sólidos»). Las medidas son las de la figura de siempre.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-espacio.js'), require('../../../app/sala/holo-plano.js')] : [root.Holo.espacio, root.Holo.plano]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['geometria.simetria'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [espacio, plano] = va(), D = q.datos, O = M.cosas, tinta = c => (/--c-([a-z])/.exec(c || '') || [])[1];

  if (D.tresD) {
    const espejo = r => r.puntos.length === 4 && r.puntos.every(p => Array.isArray(p) && p[1] === 0) && !r.discontinua && !r.desde;
    if (!(D.regiones || []).some(espejo)) return espacio(M, q, { m: 'jabon', vidrio: 0.42 }).escena();
    return espacio(M, q, {
      quita: { regiones: espejo, circulos: () => true },
      mueve: (t, T) => (t === 'P' ? [T.J ? 17 : 6, 0] : t === 'P′' ? [7, 0] : t === 'H' ? [T.J ? -14 : -4, 0] : null),
      objetos: T => { const r = T.D.regiones.find(espejo).puntos, X = [r[0][0], r[1][0]], Z = [r[0][2], r[2][2]], w = 0.16, P = T.P0('P'), Q = T.P0('Q');
        const lado = (k, a, b, c, d) => T.losa(k, a, b, c, d, 0.04, 0.12, 'madera', { atras: 6 });
        return [['el espejo', [T.losa('es', X[0], Z[0], X[1], Z[1], 0, 0.05, 'agua', { vidrio: 0.45, atras: 8 }), T.hoja('br', [[X[0], 0.01, Z[0]], [X[1], 0.01, Z[0]], [X[1], 0.01, Z[1]], [X[0], 0.01, Z[1]]], 'i', { a: 0.2, a0: 0.2, borde: 1.4, atras: 7 }), lado('m1', X[0] - w, Z[0] - w, X[1] + w, Z[0]), lado('m2', X[0] - w, Z[1], X[1] + w, Z[1] + w), lado('m3', X[0] - w, Z[0], X[0], Z[1]), lado('m4', X[1], Z[0], X[1] + w, Z[1])]],
          ['la canica', [M.linea('hi', [T.F(P[0], P[1], P[2]), T.F(P[0], 3.35, P[2])], undefined, { m: 'yute', g: 2, halo: 0 }), M.esfera('ca', T.F(...P), 0.22 * T.k, 'o', { atras: -0.2 })]],
          ['su reflejo', [M.esfera('re', T.F(...Q), 0.22 * T.k, 'f', { vidrio: 0.5, sinSombra: true })]]]; },
    }).escena();
  }

  // Un banderín: su palito y su tela, que en la hoja es una mancha de tinta y en el reflejo del espejo, solo su contorno.
  const TINTA = q.idea === 'simetria-axial', largo = p => Math.hypot(p.L[0].pts[1][0] - p.L[0].pts[0][0], p.L[0].pts[1][1] - p.L[0].pts[0][1]);
  const suelto = (p, T) => {
    if (p.t === 'circulo') { if (p.relleno && p.raya && p.r > 5 && p.r < 7) return [M.cosas.torno('ch', ...T.F(p.x, p.y, 0.1), [[0.05, 0], [0.05, 0.1], [0.2, 0.12], [0.22, 0.18], [0.12, 0.24], [0, 0.26]], undefined, { c: tinta(p.raya) })]; return null; }
    if (p.t !== 'trazo') return null; const l = p.L[0], c = tinta(p.relleno), k = T.clave(p, 'b');
    if (l.cerrada && l.pts.length === 5 && c && !p.guion) return TINTA ? [T.placa(k, l.pts, 0.05, 0.085, undefined, { c, sinFilo: true, atras: 6 })] : [T.placa(k, l.pts, 0.1, 0.17, undefined, { c, atras: 4 })];
    if (l.cerrada && l.pts.length === 4 && c) { const b = [l.pts.reduce((s, z) => s + z[0], 0) / 4, l.pts.reduce((s, z) => s + z[1], 0) / 4]; return [T.placa('hu', l.pts.map(z => [b[0] + (z[0] - b[0]) * 1.03, b[1] + (z[1] - b[1]) * 1.05]), 0, 0.02, 'noche', { atras: 14, sinFilo: true }), T.placa(k, l.pts, 0.03, 0.09, 'cartulina', { atras: 8 }), ...T.trazo({ ...p, relleno: null }), ...volteado(T, l.pts)]; }
    if (!l.cerrada && l.pts.length === 2 && !p.guion && !tinta(p.raya) && p.w === 2 && largo(p) > 40) return [T.vara(k, l.pts[0], l.pts[1], 0.07, null, 'madera', 0.13, { atras: 3 })];
    // Un espejo de pie: su base en la figura y el vidrio levantado.
    if (!l.cerrada && l.pts.length === 2 && p.w === 3 && q.idea === 'dos-reflejos') { const [a, b] = l.pts, i = tinta(p.raya), h = 0.85, V = [T.F(...a, 0.05), T.F(...b, 0.05), T.F(...b, h), T.F(...a, h)]; return [...T.trazo(p), M.lamina(`${k}v`, V, i, { ...(i ? null : { m: 'acero' }), a: 0.2, a0: 0.2, borde: 0, atras: 2 }), M.linea(`${k}m`, [V[0], V[3], V[2], V[1]], i, { ...(i ? null : { m: 'noche' }), g: 1.8, halo: 0, atras: 2 })]; }
    return null;
  };
  // El romboide volteado sobre AC: B y D caen fuera de su hueco (la prueba que falla).
  const volteado = (T, r) => { if (!T.L.some(p => p.t === 'texto' && p.partes.some(z => z.t === 'B′'))) return []; const [A, B, C, E] = r, u = [C[0] - A[0], C[1] - A[1]], n = u[0] * u[0] + u[1] * u[1], es = p => { const t = ((p[0] - A[0]) * u[0] + (p[1] - A[1]) * u[1]) / n; return [2 * (A[0] + u[0] * t) - p[0], 2 * (A[1] + u[1] * t) - p[1]]; }, v = [A, es(B), C, es(E)]; return [M.lamina('vo', v.map(z => T.F(z[0], z[1], 0.1)), 'f', { a: 0.16, a0: 0.16, borde: 0 }), T.hilo('vl', [...v, v[0]], 'f', { g: 1.6, guion: [5, 5], h: 0.11 })]; };
  const o = q.idea === 'simetria-axial' ? { hoja: 'papel', suelo: 'madera' } : q.idea === 'simetria-central' ? { hoja: 'yute', suelo: 'madera' } : { hoja: 'tabla', suelo: 'tabla', alto: 0.7 };
  const e = plano(M, q, { ...o, margen: 14, suelto, vuelca: 0.95 }).escena();
  // Los espejos se ven parados si la mesa está un poco girada.
  return q.idea === 'dos-reflejos' ? { ...e, giro: 0.16, vuelca: 0.85 } : e;
});
