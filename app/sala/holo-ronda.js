/*
 * La ronda (docs/holograma.md, «Taller de la ronda»): los objetos de la circunferencia de radio 1 (el carrete de hilo, el plato con
 * su pedal, la pileta, el molino de viento y la ventana redonda) y los que se desenrollan en una gráfica (la rueda de la fortuna, la
 * bicicleta con su cadena, la lámpara con su pared y el pan). La gráfica va en una pizarra parada al lado del objeto, a la misma
 * altura: la raya punteada que los une sigue siendo horizontal. Va después de holo-plano.js y holo-noria.js.
 *
 *   Holo.ronda.de(q)       cómo se mira la figura, según su objeto y su pieza
 *   Holo.ronda.OBJETOS     { tipo: (T) → cuerpos }, los de la circunferencia
 *   Holo.ronda.GRAFICA     { tipo: (T) → cuerpos }, los que van al lado de una gráfica
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports, api = fabrica(() => (nodo ? require('./holo-noria.js') : root.Holo.noria)); if (nodo) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { ronda: api });
})(typeof self !== 'undefined' ? self : this, function (noria) {
  'use strict';
  const PI = Math.PI, rad = g => g * PI / 180, en = (C, r, a) => [C[0] + r * Math.cos(rad(a)), C[1] - r * Math.sin(rad(a))];
  const cuadro = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  // Una rueda dentada de verdad: dientes en trapecio, tantos como los de la figura.
  const dientes = (C, r, n, a0 = 0, alto = 3.4) => { const out = [], p = 360 / n; for (let i = 0; i < n; i++) { const a = a0 + p * i; out.push(en(C, r, a - p * 0.36), en(C, r + alto, a - p * 0.17), en(C, r + alto, a + p * 0.17), en(C, r, a + p * 0.36)); } return out; };
  const plato = (T, k, C, r, n, a0, h0, h1, x) => [T.placa(k, dientes(C, r, n, a0, x.alto), h0, h1, 'acero', { atras: x.atras }), T.placa(`${k}v`, T.circulo(C[0], C[1], r * 0.72), h1 - 0.01, h1 + 0.015, 'hierro', { atras: x.atras - 0.2 })];
  const piso = (T, y, m, y0, y1, x0 = T.B[0], x1 = T.B[2]) => { const [a, , z0] = T.F(x0, T.B[3] + 2), [b, , z1] = T.F(x1, y); return T.O.caja('pi', a, y0, z0 - 0.06, b, y1, z1, m, { atras: 14, piso: z1 }); };

  const OBJETOS = {
    // Echado sobre la mesa: el ala de madera, el tambor de radio 1 con sus vueltas de hilo y el hueco del eje.
    carrete: T => {
      const { X, Y, R, C } = noria().lugar(T), ala = Math.max(R + 8, ...T.grupo.filter(p => p.t === 'circulo').map(p => p.r)), aro = noria().aro, out = [T.placa('al', T.circulo(X, Y, ala), 0, 0.09, 'madera', { atras: 14 }), T.placa('ta', T.circulo(X, Y, R), 0.09, 0.34, 'hueso', { atras: 12 })];
      [0.92, 0.84, 0.76].forEach((f, i) => out.push(aro(T, `hi${i}`, C, R * f, 'yute', 1.6, 0.35, { atras: 11, op: 0.7 })));
      return [...out, T.placa('ej', T.circulo(X, Y, R * 0.3), 0.34, 0.37, 'tabla', { atras: 10 }), T.placa('hu', T.circulo(X, Y, R * 0.12), 0.37, 0.375, 'noche', { atras: 9.5, sinFilo: true })];
    },
    // El plato de una bicicleta sobre su soporte, con la biela y el pedal en el ángulo de los datos. El pedal queda horizontal.
    pedal: T => {
      const { g, o, X, Y, R, C } = noria().lugar(T), y = Math.min(g.y1, Y + R * 1.3), out = [piso(T, y, 'losa', -0.3, 0.9), T.vara('so', [X, y], [X, Y], 0.08, 't', 'oxido', -0.5, { atras: 13 }), T.placa('ba', cuadro(X - 26, y - 5, X + 26, y + 1), -0.75, -0.3, 'oxido', { atras: 13 }), ...plato(T, 'pl', C, R * 0.55, 24, 7.5, -0.34, -0.22, { atras: 12, alto: 5 })];
      for (let k = 0; k < 5; k++) out.push(T.placa(`ag${k}`, T.circulo(...en(C, R * 0.27, 54 + 72 * k), R * 0.075, R * 0.075, 18), -0.2, -0.19, 'tiza', { atras: 11, sinFilo: true }));
      if (o && o.pedal !== undefined) { const P = en(C, R, o.pedal), n = [Math.sin(rad(o.pedal)), Math.cos(rad(o.pedal))], u = (Q, w) => [Q[0] + n[0] * w, Q[1] + n[1] * w]; out.push(T.placa('bi', [u(C, 5), u(P, 3.4), u(P, -3.4), u(C, -5)], -0.18, -0.06, 'hierro', { atras: 9 }), T.placa('pe', cuadro(P[0] - 15, P[1] - 5, P[0] + 15, P[1] + 5), -0.05, 0.42, 'caucho', { atras: 8 })); }
      return [...out, T.placa('ce', T.circulo(X, Y, R * 0.1), -0.18, -0.03, 'bronce', { atras: 8.5 })];
    },
    // Desde arriba: las dos calles que se cruzan, el borde de piedra y el agua.
    pileta: T => {
      const { g, X, Y, R, C } = noria().lugar(T), w = Math.max(14, R * 0.34) / 2, out = [T.placa('ca', cuadro(g.x0, Y - w, g.x1, Y + w), 0, 0.03, 'pista', { atras: 16 }), T.placa('cb', cuadro(X - w, g.y0, X + w, g.y1), 0, 0.031, 'pista', { atras: 16 })];
      out.push(T.placa('bo', T.circulo(X, Y, R + 1.5), 0, 0.17, 'piedra', { atras: 13 }), T.placa('ag', T.circulo(X, Y, R - 6), 0.17, 0.175, 'agua', { atras: 12, sinFilo: true }));
      [0.62, 0.34].forEach((f, i) => out.push(noria().aro(T, `on${i}`, C, R * f, 'tiza', 1.2, 0.18, { atras: 11, op: 0.7 }))); return out;
    },
    // El molino de viento: la torre que se afina hacia arriba, la góndola y tres aspas de largo 1, la primera en su ángulo.
    molino: T => {
      const { g, o, X, Y, R, C } = noria().lugar(T), y = g.y1 - 6, p0 = !o || o.aspa === undefined ? 90 : o.aspa, out = [piso(T, y, 'pasto', -0.5, 0.9), T.placa('to', [[X - 5, Y + 4], [X - 13, y], [X + 13, y], [X + 5, Y + 4]], -0.62, -0.42, 'piedra', { atras: 13 }), T.placa('go', T.circulo(X, Y, 8), -0.75, -0.22, 'hierro', { atras: 12 })];
      for (let k = 0; k < 3; k++) { const a = rad(p0 + 120 * k), pt = (d, w) => [X + R * (d * Math.cos(a) + w * Math.sin(a)), Y - R * (d * Math.sin(a) - w * Math.cos(a))]; out.push(T.placa(`as${k}`, [pt(0.06, 0.05), pt(0.2, 0.082), pt(0.45, 0.07), pt(0.98, 0.016), pt(0.98, -0.014), pt(0.4, -0.035), pt(0.06, -0.05)], -0.2, -0.13, 'acero', { atras: 9, op: k ? 0.6 : 1 })); }
      return [...out, T.placa('ce', T.circulo(X, Y, 6.5), -0.14, -0.04, 'bronce', { atras: 8 })];
    },
    // La ventana redonda en su pared: el marco de madera por fuera del radio 1 y el vidrio adentro.
    ventana: T => {
      const { g, X, Y, R } = noria().lugar(T), x0 = Math.max(T.B[0], X - R - 40), x1 = Math.min(T.B[2], X + R + 40), out = [T.placa('pa', cuadro(x0, g.y0, x1, g.y1 + 4), -0.8, -0.2, 'pared', { atras: 15 }), T.placa('ma', T.circulo(X, Y, R + 12), -0.24, -0.08, 'madera', { atras: 13 }), T.placa('cl', T.circulo(X, Y, R + 1.5), -0.08, -0.075, 'agua', { atras: 12, sinFilo: true, op: 0.55 })];
      for (let k = 0; k < 4; k++) out.push(T.M.esfera(`re${k}`, T.F(...en([X, Y], R + 7, 45 + 90 * k), -0.05), 0.05, undefined, { m: 'bronce', atras: 11 })); return out;
    },
  };

  // ---------- al lado de una gráfica ----------
  // Los objetos de la noria, puestos donde los dibuja «trig-fn»: el centro y el radio salen de su propio círculo.
  const prestado = (T, tipo, o, y1) => { const c = T.grupo.find(p => p.t === 'circulo'), C = [c.x, c.y], R = c.r; T.lugar = { g: { y1, x0: 0, x1: 132 }, o, X: c.x, Y: c.y, R, C, en: (a, f = 1) => en(C, R * f, a) }; const B = T.B; T.B = [B[0], B[1], 128, B[3]]; const out = noria().OBJETOS[tipo](T); T.B = B; T.lugar = null; return out; };
  const suelo = T => { const p = T.grupo.filter(p => p.t === 'trazo' && p.L[0].pts.length === 2 && !p.guion).map(p => p.L[0].pts).filter(([a, b]) => Math.abs(a[1] - b[1]) < 0.2 && Math.abs(a[0] - b[0]) > 60); return p.length ? Math.max(...p.map(z => z[0][1])) : 206; };
  const GRAFICA = {
    rueda: T => [...prestado(T, 'rueda', { cabina: T.d.objeto.ang || 0 }, suelo(T)), ...T.grupo.filter(p => p.t === 'trazo' && p.w === 5).flatMap(p => T.trazo(p))],
    bici: T => {
      const o = T.d.objeto, B = o.B || 1, c = T.grupo.filter(p => p.t === 'circulo'), P = c.filter(p => p.r > 2 && p.r < 40), D = P[0], N = P[1] || P[0], C = [D.x, D.y], Q = [N.x, N.y], y = D.y + 22;
      const out = prestado(T, 'bici', { valvula: B * (o.ang || 0) }, y).filter(b => !/^(pi|ba|ho)/.test(b.k)), cad = T.grupo.filter(p => p.t === 'trazo' && p.guion);
      out.push(piso(T, y, 'losa', -0.9, 0.9, T.B[0], 136), T.placa('vn', [[Q[0] - 2, Q[1] - 4], [C[0] - 3, C[1] - 3], [C[0] + 3, C[1] + 2], [Q[0] + 3, Q[1] + 1]], -0.62, -0.5, 'oxido', { atras: 12 }), T.vara('pt', [C[0], y], C, 0.07, 't', 'hierro', -0.6, { atras: 12.5 }));
      cad.forEach((p, i) => out.push(T.hilo(`cd${i}`, p.L[0].pts, 't', { m: 'noche', g: 2.4, guion: [3, 1.5], h: 0.03, atras: 4 })));
      out.push(...plato(T, 'pl', C, D.r, 16, 0, -0.02, 0.05, { atras: 4.5, alto: 3 }), ...plato(T, 'pn', Q, N.r, Math.max(6, Math.round(16 / B)), 0, -0.02, 0.05, { atras: 4.5, alto: 3 }));
      return [...out, ...T.grupo.filter(p => p.t === 'trazo' && p.raya === 'var(--c-h)').flatMap(p => T.trazo(p)), ...T.grupo.filter(p => p.t === 'trazo' && p.L[0].rect && !p.raya).map((p, i) => T.placa(`pe${i}`, p.L[0].pts, -0.02, 0.3, 'caucho', { atras: 2 }))];
    },
    lampara: T => {
      const g = T.grupo, ps = g.filter(p => p.t === 'trazo' && p.L[0].pts.length === 2).map(p => p.L[0].pts), pie = ps.find(([a, b]) => Math.abs(a[0] - 34) < 0.6 && Math.abs(b[0] - 34) < 0.6) || [[34, 116], [34, 206]], X = pie[0][0], Y = Math.min(pie[0][1], pie[1][1]), y = Math.max(pie[0][1], pie[1][1]), w = ps.find(([a, b]) => Math.abs(a[0] - b[0]) < 0.2 && a[0] > X + 5 && Math.abs(a[1] - b[1]) > 100), R = (w ? w[0][0] : X + 30) - X, C = [X, Y];
      T.lugar = { g: { y0: w ? w[0][1] : 26, y1: y }, o: { paredes: ['x'], lampara: T.d.objeto.ang || 0 }, X, Y, R, C, en: (a, f = 1) => en(C, R * f, a) }; const out = noria().OBJETOS.pared(T); T.lugar = null;
      const m = g.find(p => p.t === 'circulo' && p.r > 5);
      return [...out, piso(T, y, 'losa', -1.2, 0.8, T.B[0], 128), T.vara('pt', [X, y], C, 0.06, 't', 'hierro', -0.3, { atras: 8 }), T.placa('bs', cuadro(X - 12, y - 3, X + 12, y), -0.5, 0.1, 'hierro', { atras: 7.5 }), ...(m ? [T.M.esfera('mn', T.F(m.x, m.y, 0), 0.17, undefined, { m: 'queso', atras: 5 })] : [])];
    },
    // El pan sobre su tabla. El corte, la vertical y el ángulo son los trazos de la figura.
    pan: T => {
      const g = T.grupo, r = g.find(p => p.t === 'trazo' && p.L[0].rect), q = r.L[0].pts, x0 = q[0][0], x1 = q[1][0], y0 = q[0][1], y1 = q[2][1], b = (y1 - y0) / 2, l = [], cy = (y0 + y1) / 2;
      for (let i = 0; i <= 14; i++) { const a = -90 + 180 * i / 14; l.push([x1 - b + b * Math.cos(rad(a)), cy + b * Math.sin(rad(a))]); } for (let i = 0; i <= 14; i++) { const a = 90 + 180 * i / 14; l.push([x0 + b + b * Math.cos(rad(a)), cy + b * Math.sin(rad(a))]); }
      const raya = p => p.t === 'trazo' && p.raya === 'currentColor' && p.L[0].pts.length === 2 && !p.guion && Math.abs(p.L[0].pts[0][0] - p.L[0].pts[1][0]) > 4 && T.largo(...p.L[0].pts) < 16;
      return [T.placa('tb', cuadro(x0 - 8, y1 + 1, x1 + 6, y1 + 9), -1.3, 0.35, 'madera', { atras: 13 }), T.placa('pa', l, -0.95, -0.03, 'naranja', { atras: 11 }), T.placa('mi', l.map(([x, y]) => [x + (x < 70 ? 2.5 : -2.5), cy + (y - cy) * 0.84]), -0.03, -0.02, 'carton', { atras: 10, sinFilo: true }), ...g.filter(raya).map((p, i) => T.hilo(`mr${i}`, p.L[0].pts, 't', { m: 'madera', g: 2.6, h: -0.01, atras: 9 })), ...g.filter(p => p !== r && !raya(p) && p.t === 'trazo').flatMap(p => T.trazo(p))];
    },
  };
  // La pizarra blanca de la gráfica: una plancha con su marco, parada al costado del objeto (o a todo lo ancho si no hay objeto).
  const pizarra = T => { const x0 = T.d.objeto ? 131 : T.B[0], x1 = T.B[2], y0 = T.B[1], y1 = T.B[3] + 2; return [T.placa('pz', cuadro(x0, y0, x1, y1), -0.14, -0.06, 'papel', { atras: 15 }), ...[[x0 - 2, y0 - 2, x1 + 2, y0 + 1], [x0 - 2, y1 - 1, x1 + 2, y1 + 2.5], [x0 - 2, y0, x0 + 1, y1], [x1 - 1, y0, x1 + 2, y1]].map((c, i) => T.placa(`mz${i}`, cuadro(...c), -0.17, 0, 'madera', { atras: 14.5 }))]; };
  const FN = { pie: true, vuelca: 0.12, h: 0.06, antes: T => [['la pizarra', pizarra(T)]] };

  const PARADO = { pie: true, vuelca: 0.14, h: 0.1 }, MODO = { carrete: { suelo: 'tela', vuelca: 1.02, h: 0.42 }, pedal: { ...PARADO, baja: 10 }, pileta: { suelo: 'pasto', vuelca: 1.0, h: 0.26 }, molino: PARADO, ventana: { ...PARADO, vuelca: 0.1 } };
  // Una idea que en algún momento deja su objeto afuera (para que se vean dos radios) conserva la misma mirada.
  const IDEAS = { 'lineas-seno-coseno': 'pedal' };
  // Las baldosas de sen x + cos x: cerámica con su junta. Si la baldosa es angosta, su nombre va en dos renglones.
  const baldosa = p => p.t === 'trazo' && p.L[0].rect && p.raya && /var/.test(p.relleno || '');
  const ENLOSADO = { suelo: 'piedra', h: 0.2, suelto: (p, T) => { if (!baldosa(p)) return null; const q = p.L[0].pts, x0 = q[0][0] + 1.2, x1 = q[2][0] - 1.2, y0 = q[0][1] + 1.2, y1 = q[2][1] - 1.2, c = /c-([a-z])/.exec(p.relleno)[1]; return x1 - x0 < 1 || y1 - y0 < 1 ? T.trazo(p) : [T.placa(`bz${T.L.indexOf(p)}`, cuadro(x0, y0, x1, y1), 0.02, 0.17, undefined, { c, atras: 4 })]; },
    lados: 6, mueve: (p, d, L) => { if (p.ancla === 'end' && (d === 'sen x' || d === 'cos x')) return [-9, 0]; if (d !== 'sen x cos x') return null; const c = L.find(z => baldosa(z) && p.x > z.L[0].pts[0][0] && p.x < z.L[0].pts[2][0] && p.y > z.L[0].pts[0][1] && p.y < z.L[0].pts[2][1] + 4); if (!c) return null; const q = c.L[0].pts, w = q[2][0] - q[0][0], h = q[2][1] - q[0][1], x = (q[0][0] + q[2][0]) / 2 - p.x; if (h < 22) return [x, q[2][1] + 15 - p.y]; return w < 104 && h > 44 ? parte(p, L, 'sen x ·', 'cos x', [x, -9], 18) : [x, 0]; } };
  // Un rótulo largo en dos renglones: el segundo es otro texto, en la misma columna.
  function parte(p, L, a, b, [dx, dy], alto) { const t = p.partes[0]; p.partes = [{ ...t, t: a }]; const s = { ...p, partes: [{ ...t, t: b }], x: p.x + dx, y: p.y + dy + alto }; L.push(s); return [dx, dy]; }
  // Rótulos que en 3D quedarían sobre una línea: cuánto se corre cada uno, por idea.
  const CORRE = {
    'lineas-seno-coseno': (p, d, L) => { if (/^cos 170° ≈/.test(d)) { p.ancla = 'end'; return parte(p, L, 'cos 170°', '≈ −0,98', [62 - p.x, 2], 18); } return d === 'cos' && p.y > 157 ? [4, 4] : null; },
    'lineas-secante-cosecante': (p, d) => (d === 'sec' ? [9, 5] : d === '0,5' ? [-10, 5] : d === 'M' && p.y > 157 ? [0, 5] : d === 'B' ? [-3, 4] : null),
    'lineas-tangente-cotangente': (p, d) => (d === 'Q' && p.x < 160 ? [-6, 0] : null),
    'tres-ramas': (p, d) => (d === '−90°' ? [-62, -6] : d === '90°' ? [12, 0] : d === 'P' && p.y > 200 ? [16, -2] : null),
    'periodo-general': (p, d) => (d === '360°' ? [4, 60] : d === 'sen 2x' ? [54, -24] : null),
    argumento: (p, d) => (d === '255°' || d === '75°' ? [-8, 0] : null),
    'secante-copas': (p, d) => (d === 'sec x' ? [3, -11] : d === 'grosor' && p.x < 200 ? [28, -14] : null),
    'amplitud-periodo': (p, d) => { if (d !== 'línea media' || p.x < 200) return null; p.tam = 13; return [9, 0]; },
  };
  const conCorre = (q, m) => (CORRE[q.idea] ? { ...m, mueve: (p, d, L) => CORRE[q.idea](p, d, L) || (m.mueve ? m.mueve(p, d, L) : null) } : m);
  const de = q => conCorre(q, modo(q));
  const modo = q => {
    const o = q.datos.objeto, tipo = (o || {}).tipo, pieza = q.pieza || '';
    if (pieza === 'alg-baldosas') return ENLOSADO;
    if (pieza === 'trig-fn') return { ...FN, objetos: GRAFICA };
    if (OBJETOS[tipo]) return { ...MODO[tipo], objetos: OBJETOS };
    if (!tipo && IDEAS[q.idea]) { const t = IDEAS[q.idea]; return { ...MODO[t], objetos: OBJETOS, antes: T => { const o0 = T.d.objeto; T.grupo = []; const g = T.P.geometria(T.d), X = g.X(0), Y = g.Y(0), R = g.k; T.lugar = { g, o: o0, X, Y, R, C: [X, Y], en: (a, f = 1) => en([X, Y], R * f, a) }; const out = OBJETOS[t](T); T.lugar = null; return [['el objeto', out]]; } }; }
    return noria().de(q);
  };
  return { de, OBJETOS, GRAFICA, MODO };
});
