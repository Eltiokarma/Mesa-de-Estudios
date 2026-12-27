/*
 * La traza (docs/holograma.md, «Taller de la traza»): los objetos con que se mide y se traza sobre una hoja, un patio o un terreno.
 * Áreas (la laptop, el terreno, la plaza, la chacra y la cometa), cónicas (la estaca con su cuerda, el plato de la antena, los clavos
 * del carpintero, las torres, el aro con su regla y la bandeja), polares (la grúa, el dron, la foto, el caracol y la rueda) y rectas
 * (las calles, la pista con su paradero, el terreno del topógrafo, las gradas, la regla y los rieles). Cada cosa mide y apunta lo que
 * dicen los trazos de la figura: el carro de la grúa está en el extremo de r, la cuerda va de clavo a lápiz. Va después de holo-plano.js.
 *
 *   Holo.traza.de(q)       cómo se mira la figura, según su idea
 *   Holo.traza.OBJETOS     { tipo: (T) → cuerpos }
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { traza: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, rad = g => g * PI / 180, tinta = c => (/--c-([a-z])/.exec(c || '') || [])[1] || (c === 'currentColor' ? 't' : null);
  const cuadro = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), cerca = (a, b, r = 3) => largo(a, b) < r;
  // De a hacia b, a una distancia s de a y corrido w hacia su izquierda (en px de la figura).
  const va = (a, b, s, w = 0) => { const d = largo(a, b) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return [a[0] + u[0] * s + u[1] * w, a[1] + u[1] * s - u[0] * w]; };
  // Los tramos rectos de la figura, por color. Los de guiones no cuentan: son ayudas, no cosas.
  const tramos = (T, c, w = 2.5) => T.L.filter(p => p.t === 'trazo' && !p.obj && !p.guion && !p.relleno && p.w >= w && p.L.length === 1 && p.L[0].pts.length === 2 && tinta(p.raya) === c).map(p => p.L[0].pts);
  const puntos = T => T.L.filter(p => p.t === 'circulo' && !p.obj && p.r <= 7).map(p => ({ en: [p.x, p.y], c: tinta(p.relleno) || tinta(p.raya), r: p.r }));
  const lejosDeLetras = (T, p, r = 16) => T.L.every(z => { if (z.t !== 'texto') return true; const n = z.partes.reduce((s, k) => s + k.t.length, 0) * z.tam * 0.27, x = z.ancla === 'middle' ? z.x : z.ancla === 'end' ? z.x - n : z.x + n; return Math.abs(p[0] - x) > n + r * 0.5 || Math.abs(p[1] - z.y + 5) > r; });
  const estaca = (T, k, p, h = 0.5, m = 'madera', r = 0.08) => [T.M.vara(k, T.F(p[0], p[1], 0), T.F(p[0], p[1], h), r, undefined, { m, atras: 2 })];
  // Una chinche: la punta queda en el punto y la cabeza, encima.
  const chinche = (T, k, p, m = 'oxido', h = 0.42) => [T.M.vara(`${k}p`, T.F(p[0], p[1], 0.05), T.F(p[0], p[1], h), 0.03, undefined, { m: 'acero', atras: 1 }), T.M.esfera(`${k}c`, T.F(p[0], p[1], h + 0.05), 0.12, undefined, { m, atras: 0 })];
  // Una regla de madera con el filo justo sobre la recta ab: las rayitas salen del filo. s dice de qué lado queda el cuerpo.
  const regla = (T, k, a, b, s, x = {}) => { const d = largo(a, b), n = Math.floor((d - 8) / 8), ancho = x.ancho || 15; return [T.placa(k, [a, b, va(a, b, d, s * ancho), va(a, b, 0, s * ancho)], 0.05, x.h || 0.1, 'madera', { atras: x.atras || 7 }), ...Array.from({ length: Math.max(0, n) }, (_, i) => { const t = 8 + 8 * i, p = va(a, b, t, s * 1.5); return T.L.some(z => z.t === 'texto') && !lejosDeLetras(T, p, 15) ? null : T.hilo(`${k}r${i}`, [p, va(a, b, t, s * (i % 5 === 4 ? 7.5 : 4.5))], 't', { m: 'tabla', g: 1, h: (x.h || 0.1) + 0.005, atras: (x.atras || 7) - 0.3 }); }).filter(Boolean)]; };
  // Una soga tensa entre dos puntos, a la altura h.
  const soga = (T, k, a, b, c, h = 0.3, r = 0.045) => T.vara(k, a, b, r, c, null, h, { atras: 1 });
  const casita = (T, k, p, w = 0.62, m = 'pared', giro) => T.pon(k, p[0], p[1], T.O.casa('c', [0, 0, 0], w, { d: w * 0.62, h: w * 0.95, techo2: 0.5, muro: m }), giro);

  const OBJETOS = {
    // ---------- áreas ----------
    // La laptop vista de costado sobre la mesa: el teclado llega hasta C y la pantalla, hasta B.
    laptop: T => {
      const g = T.P.geometria(T.d), o = T.d.objeto, P = z => [g.X(z[0]), g.Y(z[1])], [A, C, B] = [P(o.A), P(o.C), P(o.B)], y = A[1], f = -1.35, izq = B[0] < A[0] ? 1 : -1, x0 = T.B[0], x1 = T.B[2];
      const p = (a, b, s, w) => va(a, b, s, w), dAB = largo(A, B), s = 1;
      return [T.placa('me', cuadro(x0, y + 4, x1, y + 10), f - 0.5, 0.45, 'madera', { atras: 14 }), T.placa('ba', cuadro(A[0], y - 0.5, C[0], y + 4), f, 0.02, 'acero', { atras: 10 }), T.placa('te', cuadro(A[0] + 14, y - 1, C[0] - 26, y - 0.4), f + 0.25, -0.18, 'noche', { atras: 9.5, sinFilo: true }), T.placa('to', cuadro(C[0] - 21, y - 1, C[0] - 6, y - 0.4), f + 0.45, -0.4, 'hierro', { atras: 9.4, sinFilo: true }),
        T.placa('pa', [A, B, p(A, B, dAB, s * 3.4), p(A, B, 0, s * 3.4)], f, 0.02, 'acero', { atras: 9 }), T.placa('vi', [p(A, B, 6, -0.2), p(A, B, dAB - 5, -0.2), p(A, B, dAB - 5, -0.7), p(A, B, 6, -0.7)], f + 0.12, -0.1, 'agua', { atras: 8.8, sinFilo: true }), T.M.vara('bi', T.F(A[0], A[1] + 1, f), T.F(A[0], A[1] + 1, 0.03), 0.09, undefined, { m: 'hierro', atras: 8 })].filter(Boolean);
    },
    // Un pedazo de tierra con su estaca en cada esquina. El cordel son los lados de la figura.
    terreno: T => { const g = T.P.geometria(T.d), v = T.d.objeto.vertices.map(z => [g.X(z[0]), g.Y(z[1])]); return [...(Math.abs(areaDe(v)) > 40 ? [T.placa('ti', v, 0.005, 0.05, 'barro', { atras: 14 })] : []), ...v.flatMap((p, i) => estaca(T, `es${i}`, p))]; },
    // La plaza de losetas y su pileta redonda: el borde de piedra pasa por el radio r.
    plaza: T => (Array.isArray(T.d.objeto) ? T.d.objeto : [T.d.objeto]).flatMap((o, j) => {
      const g = T.P.geometria(T.d), v = o.vertices.map(z => [g.X(z[0]), g.Y(z[1])]), out = [T.placa(`pl${j}`, v, 0.005, 0.07, 'losa', { atras: 15 })], q = o.pileta; if (!q) return out;
      const c = [g.X(q.cx), g.Y(q.cy)], r = q.r * g.k; return [...out, T.placa(`bo${j}`, T.circulo(...c, r), 0.07, 0.19, 'piedra', { atras: 12 }), T.placa(`ag${j}`, T.circulo(...c, Math.max(2, r - 3.5)), 0.19, 0.195, 'agua', { atras: 11, sinFilo: true })];
    }),
    // La chacra: la tierra, sus surcos (los de la figura) y una mata de papa cada tanto, lejos de los rótulos y del cerco.
    chacra: T => {
      const g = T.P.geometria(T.d), v = T.d.objeto.vertices.map(z => [g.X(z[0]), g.Y(z[1])]), filas = {}; for (const p of T.grupo) if (p.t === 'trazo' && p.L[0].pts.length === 2 && largo(...p.L[0].pts) < 6) { const [a, b] = p.L[0].pts, y = Math.round((a[1] + b[1]) / 2); const f = filas[y] = filas[y] || [1e9, -1e9]; f[0] = Math.min(f[0], a[0], b[0]); f[1] = Math.max(f[1], a[0], b[0]); }
      const cercos = tramos(T, 'o').concat(tramos(T, 'i')), sep = p => cercos.every(([a, b]) => { const d = largo(a, b) || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (d * d))); return largo(p, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]) > 9; });
      const out = [T.placa('ti', v, 0.005, 0.05, 'barro', { atras: 15 }), ...v.flatMap((p, i) => estaca(T, `es${i}`, p))];
      Object.keys(filas).map(Number).sort((a, b) => a - b).forEach((y, i) => { const [a, b] = filas[y]; let ini = null, m = 0; for (let x = a + 1; x <= b; x += 3) { const libre = lejosDeLetras(T, [x, y], 13) && x < b - 1; if (libre && ini === null) ini = x; if (!libre && ini !== null) { if (x - ini > 5) out.push(T.hilo(`su${i}_${m++}`, [[ini, y], [x - 1, y]], 't', { m: 'tabla', g: 1.6, op: 0.6, h: 0.055, atras: 14 })); ini = null; } } for (let x = a + 6; x < b - 3; x += 12) if (sep([x, y]) && lejosDeLetras(T, [x, y], 17)) out.push(T.M.esfera(`ma${i}_${Math.round(x - a)}`, T.F(x, y, 0.09), 0.09, undefined, { m: 'hoja', atras: 9, sinSombra: true })); });
      // El cerco: un poste cada tanto y el alambre arriba, que es el trazo de la figura.
      tramos(T, 'o').forEach(([a, b], j) => { const d = largo(a, b), n = Math.max(2, Math.round(d / 13)); for (let i = 0; i <= n; i++) out.push(...estaca(T, `ce${j}_${i}`, va(a, b, d * i / n), 0.32, 'tabla', 0.045)); out.push(T.vara(`ca${j}`, a, b, 0.02, 't', 'tabla', 0.12, { atras: 3 })); });
      return out;
    },
    // La cometa sobre el pasto: cuatro paños de papel, sus dos varillas de caña y la cola.
    cometa: T => {
      const g = T.P.geometria(T.d), o = T.d.objeto, P = z => [g.X(z[0]), g.Y(z[1])], v = o.vertices.map(P), [[a, b], [c, d]] = o.varillas.map(w => w.map(P)), D = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]), t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / D, E = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
      const cola = T.grupo.filter(p => p.t === 'trazo' && p.raya && p.w < 2), hilo = cola.find(p => p.L[0].pts.length > 5), lazos = cola.filter(p => p !== hilo && p.L.length === 2);
      return [...v.map((p, i) => T.placa(`pa${i}`, [E, p, v[(i + 1) % 4]], 0.03, 0.06, i % 2 ? 'cartulina' : 'queso', { atras: 14 })), ...[[a, b], [c, d]].map(([p, q], i) => T.vara(`va${i}`, p, q, 0.075, 't', 'madera', 0.11 + i * 0.03, { atras: 9 })), ...(hilo ? [T.hilo('co', hilo.L[0].pts, 't', { m: 'yute', g: 2, h: 0.05 })] : []), ...lazos.flatMap((p, i) => { const q = p.L.flatMap(s => s.pts), x0 = Math.min(...q.map(z => z[0])), x1 = Math.max(...q.map(z => z[0])), y0 = Math.min(...q.map(z => z[1])), y1 = Math.max(...q.map(z => z[1])), x = (x0 + x1) / 2, y = (y0 + y1) / 2; return [T.placa(`li${i}`, [[x0, y0], [x, y], [x0, y1]], 0.05, 0.08, 'oxido'), T.placa(`ld${i}`, [[x, y], [x1, y0], [x1, y1]], 0.05, 0.08, 'oxido')]; })];
    },

    // ---------- polares ----------
    // La grúa vista desde arriba: la torre en el origen, la pluma girada t y el carro en r. La contrapesa queda del otro lado.
    grua: T => {
      const { C, k } = polo(T), z = brazo(T, 'o', C), o = T.d.objeto, t = o ? o.t : z && z.t, r = o ? (o.r === undefined ? undefined : o.r * k) : z && z.r, out = [T.placa('to', cuadro(C[0] - 9, C[1] - 9, C[0] + 9, C[1] + 9), 0, 0.2, 'hierro', { atras: 10 })]; if (t === undefined || t === null) return out;
      const L = Math.max(2.3 * k, (r || 0) + 14), en = (s, w = 0) => [C[0] + s * Math.cos(rad(t)) + w * Math.sin(rad(t)), C[1] - s * Math.sin(rad(t)) + w * Math.cos(rad(t))], zig = []; for (let i = 0; i <= 18; i++) zig.push(en(9 + (L - 9) * i / 18, i % 2 ? -5 : 5));
      out.push(...[-5, 5].map((w, i) => T.vara(`pl${i}`, en(-0.62 * k, w), en(L, w), 0.035, 't', 'queso', 0.14, { atras: 8 })), T.hilo('zi', zig, 't', { m: 'queso', g: 1.8, h: 0.14, atras: 8.2 }), T.placa('cp', [en(-0.64 * k, -9), en(-0.36 * k, -9), en(-0.36 * k, 9), en(-0.64 * k, 9)], 0.08, 0.3, 'piedra', { atras: 7 }), T.M.esfera('gi', T.F(...C, 0.2), 0.13, undefined, { m: 'acero', atras: 6 }));
      if (r !== undefined && r !== null) out.push(T.placa('ca', [en(r - 9, -9), en(r + 9, -9), en(r + 9, 9), en(r - 9, 9)], 0.02, 0.09, 'hierro', { atras: 9 }));
      return out;
    },
    // El patio con su plataforma en el origen y el dron en z.
    dron: T => {
      const { C } = polo(T), o = T.d.objeto, g = T.P.geometria(T.d), z = o ? [g.X(o.x), g.Y(o.y)] : (puntos(T).find(p => p.c === 'f') || {}).en, w = 46 * T.U, out = [T.placa('pf', T.circulo(...C, 13), 0, 0.055, 'hierro', { atras: 12 }), T.hilo('pa', [...T.circulo(...C, 9), T.circulo(...C, 9)[0]], 't', { m: 'queso', g: 2, h: 0.06, atras: 11 })];
      return z && largo(z, C) > 4 ? [...out, ...T.O.dron('dr', T.F(z[0], z[1], 0.16), w, 'f')] : out;
    },
    // La foto del celular: su borde de abajo es el lado que mide r y gira t. La primera queda debajo, más clara.
    foto: T => {
      const { C, k } = polo(T), o = T.d.objeto; let l; if (o) l = o.lados.map(s => ({ r: s.r * k, t: s.t })); else { const n = brazo(T, 't', C, 1.8), f = brazo(T, 'f', C); l = [n, f].filter(Boolean); }
      return l.filter(s => s.r > 4).flatMap((s, i) => { const w = s.r, h = 0.66 * w, m = Math.max(1.5, w * 0.03), a = rad(s.t), p = (x, y) => [C[0] + x * Math.cos(a) - y * Math.sin(a), C[1] - x * Math.sin(a) - y * Math.cos(a)], z = 0.03 + i * 0.03, lam = (kk, q, mt, dz) => T.placa(`${kk}${i}`, q.map(e => p(...e)), z + dz, z + dz + 0.004, mt, { sinFilo: true, atras: 13 - i * 3 - dz * 60 });
        return [T.placa(`fo${i}`, [[0, 0], [w, 0], [w, h], [0, h]].map(e => p(...e)), z - 0.02, z, 'leche', { atras: 13 - i * 3 }), lam('ci', [[m, m], [w - m, m], [w - m, h - m], [m, h - m]], 'agua', 0.002), lam('ce', [[m, m], [0.34 * w, 0.72 * h], [0.52 * w, 0.4 * h], [0.52 * w, m]], 'hoja', 0.007), lam('cf', [[0.52 * w, m], [0.52 * w, 0.4 * h], [0.68 * w, 0.6 * h], [w - m, m]], 'hoja', 0.007), lam('so', T.circulo(0.8 * w, 0.78 * h, 0.07 * w, 0.07 * w, 18), 'queso', 0.007)]; });
    },
    // El caracol partido por la mitad: el piso de la concha y sus paredes, en relieve.
    caracol: T => T.grupo.filter(p => p.t === 'trazo').flatMap((p, i) => { const l = p.L[0].pts; if (p.relleno) return [T.placa('pi', l, 0.01, 0.05, 'arena', { atras: 15, sinFilo: true })]; const q = l.length > 40 ? l.filter((_, j) => j % 2 === 0 || j === l.length - 1) : l; return T.cinta(`pa${i}_`, q, l.length > 5 ? 3 : 2, 0.03, l.length > 5 ? 0.17 : 0.13, 'naranja', { sinFilo: true, atras: 12, punta: 0.4 }); }),
    // La rueda de la bicicleta echada sobre el plano: la llanta, los rayos y el reflector en r cis t.
    rueda: T => {
      const { C, k } = polo(T), o = T.d.objeto, z = brazo(T, 'o', C), f = (puntos(T).find(p => p.c === 'f') || {}).en, R = 2.2 * k, aro = (kk, r, m, g, h, at) => T.hilo(kk, [...T.circulo(...C, r, r, 60), T.circulo(...C, r, r, 60)[0]], 't', { m, g, h, atras: at }), t = o ? o.t : f ? Math.atan2(C[1] - f[1], f[0] - C[0]) * 180 / PI : z && z.t, r = o ? o.r * k : f ? largo(f, C) : null, out = [aro('ll', R, 'caucho', 9, 0.08, 13), aro('ar', R - 4.5, 'acero', 3, 0.09, 12), T.placa('mz', T.circulo(...C, 7), 0.02, 0.1, 'hierro', { atras: 11 })];
      for (let i = 0; i < 12; i++) { const a = rad((t || 0) + 30 * i); out.push(T.hilo(`ra${i}`, [C, [C[0] + (R - 8) * Math.cos(a), C[1] - (R - 8) * Math.sin(a)]], 't', { m: 'acero', g: 1.3, op: 0.75, h: 0.06, atras: 12.5 })); }
      if (r) { const a = rad(t), p = (s, w) => [C[0] + s * Math.cos(a) + w * Math.sin(a), C[1] - s * Math.sin(a) + w * Math.cos(a)]; out.push(T.placa('rf', [p(r - 7, -11), p(r + 7, -11), p(r + 7, 11), p(r - 7, 11)], 0.03, 0.1, 'naranja', { atras: 10 })); }
      return out;
    },
  };
  // Donde la figura solo trae los puntos z, z², z³…, la concha se arma con ellos y llega hasta el último que ya se ve.
  const concha = T => {
    const { C, k } = polo(T), ps = puntos(T).map(p => p.en), z = ps[0]; if (!z) return []; const r = largo(z, C) / k, t = Math.atan2(C[1] - z[1], z[0] - C[0]), P = u => [C[0] + k * r ** u * Math.cos(u * t), C[1] - k * r ** u * Math.sin(u * t)]; if (r < 1.05) return [];
    let n = 1; while (n < 8 && ps.some(p => cerca(p, P(n + 1), 2))) n++; const vuelta = 2 * PI / Math.abs(t), tira = (a, b, d) => Array.from({ length: d + 1 }, (_, i) => P(a + (b - a) * i / d)), fuera = tira(n - vuelta, n, 40), out = [T.placa('pi', fuera, 0.01, 0.05, 'arena', { atras: 15, sinFilo: true }), ...T.cinta('pe', tira(n - 3 * vuelta, n, 66), 3, 0.03, 0.17, 'naranja', { sinFilo: true, atras: 12, punta: 0.4 })];
    for (let i = n; i > n - 1.9 * vuelta; i--) out.push(...T.cinta(`pm${n - i}_`, [P(i - vuelta), P(i)], 2, 0.03, 0.13, 'naranja', { sinFilo: true, atras: 12 })); return out;
  };
  const areaDe = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
  // El origen de la figura polar, lo que mide una unidad y el lado que sale del origen con cierto color.
  const polo = T => { const g = T.P.geometria(T.d); return { g, C: [g.X(0), g.Y(0)], k: g.k }; };
  const brazo = (T, c, C, w = 2.5) => { const s = tramos(T, c, w).filter(([a, b]) => (cerca(a, C, 2) || cerca(b, C, 2)) && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 4).map(([a, b]) => (cerca(a, C, 2) ? b : a))[0]; if (!s) return null; const punta = T.L.filter(p => p.t === 'trazo' && p.relleno && p.L[0].cerrada && p.L[0].pts.length === 3 && tinta(p.relleno) === c).map(p => p.L[0].pts[0]).find(p => cerca(p, s, 16)) || s; return { r: largo(C, punta), t: Math.atan2(C[1] - punta[1], punta[0] - C[0]) * 180 / PI, en: punta }; };

  // ---------- cónicas: qué hay en cada punto ----------
  const focos = T => (T.d.objetos || []).filter(o => (o.desde || 0) <= ((T.q.estado || {}).corte || 0) && !(o.hasta < ((T.q.estado || {}).corte || 0))).map(o => { const g = T.P.geometria(T.d); return { ...o, en: [g.X(o.x), g.Y(o.y)] }; });
  const curva = (T, w = 3) => T.L.filter(p => p.t === 'trazo' && !p.obj && !p.guion && !p.relleno && p.w >= w && tinta(p.raya) === 't' && p.L[0].pts.length > 12);
  const redonda = p => p.L[0].cerrada || largo(p.L[0].pts[0], p.L[0].pts[p.L[0].pts.length - 1]) < 4;
  // El lápiz (o la tiza) con la punta en p, inclinado hacia afuera.
  const lapiz = (T, k, p, m = 'queso', dir = [30, -20], alto = 0.62) => { const a = T.F(p[0], p[1], 0.06), b = T.F(p[0] + dir[0], p[1] + dir[1], alto), e = a.map((n, i) => n + (b[i] - n) * 0.2); return [...(m === 'tiza' ? [T.M.vara(`${k}t`, a, b, 0.075, undefined, { m, atras: 0 })] : [T.M.vara(`${k}g`, a, e, 0.035, undefined, { m: 'noche', atras: 0 }), T.M.vara(`${k}t`, e, b, 0.09, undefined, { m, atras: 0 })])]; };
  // El lápiz se inclina hacia afuera de la curva: no tapa la cuerda ni los clavos.
  const afuera = (T, p) => { const g = T.P.geometria(T.d), dx = p[0] - g.X(0), dy = p[1] - g.Y(0); return [dx < 0 ? -36 : 36, dy < -3 ? -25 : 22]; };
  const torre = (T, k, p, h, w) => { const f = T.F(p[0], p[1], 0), q = (a, z) => [f[0] + a[0] * w * (1 - z), f[1] + a[1] * w * (1 - z), 0.05 + h * z], e = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; return [...e.map((a, i) => T.M.vara(`${k}p${i}`, q(a, 0), q(a, 0.9), 0.025, undefined, { m: 'oxido', atras: 2 })), ...[0.25, 0.5, 0.75].map((z, i) => T.M.linea(`${k}a${i}`, [...e, e[0]].map(a => q(a, z)), undefined, { m: 'oxido', g: 1.6, halo: 0, atras: 2 })), T.M.vara(`${k}m`, q([0, 0], 0.88), [f[0], f[1], h * 1.25], 0.03, undefined, { m: 'acero', atras: 1 }), T.M.esfera(`${k}f`, [f[0], f[1], h * 1.27], 0.07, undefined, { m: 'naranja', atras: 0 })]; };

  // Cada idea: la hoja, el piso y lo que se pone antes de la figura. `suelto` cambia un trazo por su cosa.
  const esArea = p => p.t === 'trazo' && p.relleno && !p.raya && p.L[0].cerrada && p.L[0].pts.length === 3 && p.ro < 0.5;
  const linea2 = p => p.t === 'trazo' && !p.guion && !p.relleno && p.L.length === 1 && p.L[0].pts.length === 2 && p.w >= 2.5;
  const cuerdas = (h, r) => (p, T) => (linea2(p) && /^[iof]$/.test(tinta(p.raya)) ? [soga(T, T.clave(p, 'so'), ...p.L[0].pts, tinta(p.raya), h, r)] : null);
  const extremo = (T, cs, otros) => { const l = cs.flatMap(c => tramos(T, c)), z = l.flat(); return z.find(p => (otros || []).every(o => !cerca(p, o, 6)) && z.filter(q => cerca(p, q, 2)).length === l.length); };
  const IDEAS = {
    'heron-semiangulos': { suelo: 'pasto', h: 0.3 }, 'area-y-radios': { suelo: 'pasto', h: 0.24 }, cevianas: { suelo: 'pasto', h: 0.3 }, 'area-cuadrilatero': { suelo: 'pasto', h: 0.2 }, 'area-dos-lados': { pie: true, vuelca: 0.26, h: 0.06 },
    'lugar-geometrico': { hoja: 'losa', suelo: 'piedra', suelto: cuerdas(0.3), pone: T => { const o = focos(T), C = o.find(z => z.tipo === 'estaca'), r = tramos(T, 'f')[0], P = r && C && r.find(p => !cerca(p, C.en, 4)); return [...(C ? estaca(T, 'es', C.en, 0.5) : []), ...(P ? lapiz(T, 'ti', P, 'tiza', [24, -18], 0.45) : [])]; } },
    'lugar-parabola': { hoja: 'papel', suelo: 'madera', suelto: (p, T) => (curva(T).includes(p) && !p.L[0].cerrada ? [...T.cinta(T.clave(p, 'pl'), p.L[0].pts.filter((_, i, a) => i % 3 === 0 || i === a.length - 1), 15, 0.05, 0.2, 'acero', { sinFilo: true, atras: 3, punta: 0.6 }), ...T.trazo(p)] : null), pone: T => { const g = T.P.geometria(T.d), F = focos(T).find(z => z.tipo === 'receptor'), n = T.L.find(p => p.t === 'texto' && p.partes.map(z => z.t).join('') === 'F'), q = F ? F.en : n && (puntos(T).filter(p => Math.abs(p.en[0] - g.X(0)) < 1)[0] || {}).en; return q ? [T.O.torno('re', ...T.F(q[0], q[1], 0.05), [[0.16, 0], [0.16, 0.14], [0.09, 0.2], [0.05, 0.34], [0, 0.34]], 'hierro', { atras: 2 })] : []; } },
    elipse: { hoja: 'papel', suelo: 'madera', suelto: cuerdas(0.2, 0.03), pone: T => { const o = focos(T), F = o.filter(z => z.tipo === 'clavo'), L = o.find(z => z.tipo === 'lapiz'), P = L ? L.en : extremo(T, ['i', 'o'], F.map(f => f.en)); return [...F.flatMap((f, i) => [T.M.vara(`cl${i}`, T.F(...f.en, 0), T.F(...f.en, 0.38), 0.045, undefined, { m: 'acero', atras: 1 }), T.O.torno(`cc${i}`, ...T.F(...f.en, 0.36), [[0.11, 0], [0.11, 0.04], [0, 0.05]], 'acero', { atras: 0 })]), ...(P ? lapiz(T, 'la', P, 'naranja', afuera(T, P), 0.7) : [])]; } },
    hiperbola: { hoja: 'pasto', suelo: 'pasto', pone: T => { const f = focos(T).filter(z => z.tipo === 'poste').map(z => z.en), g = T.P.geometria(T.d), ps = f.length ? f : [-5, 5].map(x => [g.X(x), g.Y(0)]).filter(p => T.vb && p[0] > T.B[0] && p[0] < T.B[2]), s = Math.min(1, largo(ps[0] || [0, 0], ps[1] || [200, 0]) / 90); return ps.flatMap((p, i) => torre(T, `to${i}`, p, 1.25 * Math.max(0.45, s), 0.19 * Math.max(0.5, s))); } },
    'recta-tangente': { hoja: 'papel', suelo: 'madera', suelto: (p, T) => (curva(T).includes(p) ? [T.hilo(T.clave(p, 'ar'), p.L[0].cerrada ? [...p.L[0].pts, p.L[0].pts[0]] : p.L[0].pts, 't', { m: redonda(p) ? 'oxido' : 'hierro', g: redonda(p) ? 7 : 6, h: 0.13, atras: 4 }), T.hilo(T.clave(p, 'eje'), p.L[0].cerrada ? [...p.L[0].pts, p.L[0].pts[0]] : p.L[0].pts, 't', { g: 1, op: 0.6, h: 0.14, atras: 3.8 })] : null), pone: T => { const c = curva(T)[0]; return tramos(T, 'h').concat(tramos(T, 'f')).filter(([a, b]) => largo(a, b) > 60).flatMap(([a, b], i) => { const m = va(a, b, largo(a, b) / 2, 10), l = c ? c.L[0].pts : [], u = l.reduce((s, z) => [s[0] + z[0] / l.length, s[1] + z[1] / l.length], [0, 0]), lado = l.length && redonda(c) ? (largo(m, u) > largo(va(a, b, largo(a, b) / 2, -10), u) ? 1 : -1) : -1; return regla(T, `re${i}`, a, b, lado); }); } },
    'rotacion-ecuacion-general': { hoja: 'papel', suelo: 'madera', suelto: (p, T) => (curva(T).includes(p) && redonda(p) ? [T.placa(T.clave(p, 'bn'), p.L[0].pts.filter((_, i) => i % 3 === 0), 0.05, 0.07, 'madera', { atras: 13, op: 0.8 }), ...T.trazo(p)] : null), pone: T => { const g = T.P.geometria(T.d); return tramos(T, 'i').concat(tramos(T, 'o')).some(([a, b]) => largo(a, b) > 80) ? chinche(T, 'ch', [g.X(0), g.Y(0)], 'bronce', 0.2) : []; } },
    'polar-punto': { hoja: 'losa', suelo: 'piedra', h: 0.18, solo: 'grua' }, argumento: { hoja: 'losa', suelo: 'piedra', solo: 'dron' }, multiplicar: { hoja: 'papel', suelo: 'madera', solo: 'foto' }, 'de-moivre': { hoja: 'papel', suelo: 'madera', h: 0.18, pone: T => (T.d.objeto ? [] : concha(T)) }, exponencial: { hoja: 'papel', suelo: 'madera', h: 0.12, solo: 'rueda' },
    // ---------- la recta en el plano ----------
    // El plano es un barrio: cada cuadrito, una manzana, y las rayas, sus calles. Δx y Δy van por la pista; d, por encima.
    distancia: { hoja: 'losa', suelo: 'losa', pone: T => { const j = reja(T); if (!j) return []; const { xs, ys } = j, v = [], caras = []; for (let a = 0; a < xs.length - 1; a++) for (let b = 0; b < ys.length - 1; b++) { const n = v.length, e = Math.min(2.4, (xs[a + 1] - xs[a]) * 0.14); cuadro(xs[a] + e, ys[b] + e, xs[a + 1] - e, ys[b + 1] - e).reverse().forEach(p => v.push(T.F(...p, 0.05))); caras.push([n, n + 1, n + 2, n + 3]); } return [T.M.poli('ma', v, undefined, { m: 'pasto', caras, sinFilo: true, atras: 14 }), ...puntos(T).filter(p => p.c === 't').flatMap((p, i) => chinche(T, `ch${i}`, p.en))]; } },
    // Dos barrios y su pista. El tramo de la figura es la línea del medio de la pista.
    division: { hoja: 'pasto', suelo: 'pasto', suelto: (p, T) => (linea2(p) && tinta(p.raya) === 't' ? [T.hilo(T.clave(p, 'li'), p.L[0].pts, 't', { m: 'tiza', g: 2.6, h: 0.09, atras: 5 })] : null), pone: T => {
      const s = tramos(T, 't'), ps = puntos(T).filter(p => p.c === 't' && s.some(l => l.some(q => cerca(q, p.en, 2)))).map(p => p.en), A = ps[0], B = ps[ps.length - 1], M = puntos(T).find(p => p.c === 'f'); if (!A || !B || cerca(A, B)) return [];
      const d = largo(A, B), barrio = (k, p, q) => [[-13, 0], [-7, 15], [-7, -15]].map((w, i) => casita(T, `${k}${i}`, va(p, q, w[0], w[1]), 0.5, ['pared', 'ladrillo', 'adobe'][i])).filter((_, i) => { const w = va(p, q, [-13, -7, -7][i], [0, 15, -15][i]); return lejosDeLetras(T, w, 15); }).flat();
      return [...T.cinta('pi', [A, B], 11, 0.04, 0.075, 'pista', { atras: 13, punta: 3, sinFilo: true }), ...barrio('a', A, B), ...barrio('b', B, A), ...(M ? T.pon('pr', ...va(M.en, B, 0, lejosDeLetras(T, va(M.en, B, 0, -15), 15) ? -15 : 15), T.O.paradero('p', [0, 0, 0], 0.62), [B[0] - A[0], B[1] - A[1]]) : [])]; } },
    'baricentro-area': { hoja: 'pasto', suelo: 'pasto', h: 0.24, suelto: (p, T) => (esArea(p) ? [T.M.lamina(T.clave(p, 'ar'), p.L[0].pts.map(z => T.F(z[0], z[1], 0.1)), 'f', { a: 0.16, a0: 0.16, borde: 0, atras: 12 })] : null), pone: T => { const s = T.L.find(esArea); return s ? [T.placa('ti', s.L[0].pts, 0.046, 0.08, 'barro', { atras: 14 }), ...s.L[0].pts.flatMap((p, i) => estaca(T, `es${i}`, p, 0.4))] : []; } },
    // Unas gradas de la parte baja a la parte alta: cada grada avanza y sube lo mismo, y su esquina toca la recta.
    pendiente: { hoja: 'papel', pie: true, vuelca: 0.2, pone: T => { const ps = puntos(T).filter(p => p.c === 't').map(p => p.en); if (ps.length < 2) return []; let [a, b] = ps; if (a[1] < b[1]) [a, b] = [b, a]; const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.max(2, Math.min(6, Math.round(-dy / 13))); if (Math.abs(dx) < 3 || dy > -6) return []; const l = [[a[0] + dx / n, a[1]]]; for (let i = 1; i <= n; i++) l.push([a[0] + dx * i / n, a[1] + dy * i / n], [a[0] + dx * Math.min(n, i + 1) / n, a[1] + dy * i / n]); l.push([b[0] + 5 * Math.sign(dx), b[1]], [b[0] + 5 * Math.sign(dx), a[1]]); const h = reja(T) ? [0.046, 0.09] : [-0.55, 0.02]; return [T.placa('gr', l, ...h, 'madera', { atras: 13 })];} },
    ecuaciones: { hoja: 'papel', suelo: 'madera', pone: T => tramos(T, 't').filter(([a, b]) => largo(a, b) > 90).slice(0, 1).flatMap(l => { const [a, b] = recorta(T, l); return regla(T, 're', a, b, a[0] < b[0] === true ? -1 : 1); }) },
    // La recta fija es un riel con sus durmientes: siempre lo cruzan a 90°.
    'paralelas-perpendiculares': { hoja: 'arena', suelo: 'arena', pone: T => tramos(T, 't').filter(([a, b]) => largo(a, b) > 90).slice(0, 1).flatMap(l => { const [a, b] = recorta(T, l), d = largo(a, b), n = Math.floor(d / 17); return [...Array.from({ length: n }, (_, i) => { const s = d * (i + 0.5) / n, p = va(a, b, s); return lejosDeLetras(T, p, 13) ? T.placa(`du${i}`, [va(a, b, s - 3, 12), va(a, b, s + 3, 12), va(a, b, s + 3, -12), va(a, b, s - 3, -12)], 0.046, 0.075, 'tabla', { atras: 13 }) : null; }).filter(Boolean), T.vara('ri', a, b, 0.075, 't', 'acero', 0.09, { atras: 9 })]; }) },
  };
  // Las rayas de la cuadrícula: sus x y sus y.
  const reja = T => { const r = T.L.find(p => p.t === 'trazo' && !p.obj && !p.relleno && p.w <= 1 && p.L.length >= 5 && p.L.every(s => s.pts.length === 2)); if (!r) return null; const xs = [], ys = []; for (const { pts: [a, b] } of r.L) (Math.abs(a[0] - b[0]) < 0.2 ? xs : ys).push(Math.abs(a[0] - b[0]) < 0.2 ? a[0] : a[1]); const pone = (l, z) => { l.sort((a, b) => a - b); if (z[0] < l[0] - 4) l.unshift(z[0]); if (z[1] > l[l.length - 1] + 4) l.push(z[1]); return l; }, de = i => [r.L.flatMap(s => s.pts.map(p => p[i]))].flatMap(v => [Math.min(...v), Math.max(...v)]); return { xs: pone(xs, de(0)), ys: pone(ys, de(1)) }; };
  // Las figuras de Trigonometría traen la cuadrícula suelta, raya por raya: su hoja va hasta donde llegan esas rayas.
  const hojaDe = (T, m) => { if (reja(T)) return []; const l = T.L.filter(p => p.t === 'trazo' && !p.obj && p.so < 0.3 && p.w <= 1 && p.L[0].pts.length === 2).flatMap(p => p.L[0].pts), v = l.length > 8 ? l : null, B = v ? [Math.min(...v.map(p => p[0])) - 5, Math.min(...v.map(p => p[1])) - 5, Math.max(...v.map(p => p[0])) + 5, Math.max(...v.map(p => p[1])) + 5] : [T.B[0] + 5, T.B[1] + 5, T.B[2] - 5, T.B[3] - 5]; return [T.placa('hj', cuadro(...B), 0.004, 0.03, m, { atras: 18 })]; };
  // Una recta que se sale de la hoja: la parte que queda dentro de la cuadrícula.
  const recorta = (T, [a, b]) => { const r = reja(T), x0 = r && r.xs.length ? r.xs[0] : T.B[0], x1 = r && r.xs.length ? r.xs[r.xs.length - 1] : T.B[2], y0 = r && r.ys.length ? r.ys[0] : T.B[1], y1 = r && r.ys.length ? r.ys[r.ys.length - 1] : T.B[3]; let u = 0, v = 1; const d = [b[0] - a[0], b[1] - a[1]]; for (const [p, q] of [[-d[0], a[0] - x0], [d[0], x1 - a[0]], [-d[1], a[1] - y0], [d[1], y1 - a[1]]]) { if (!p) continue; const t = q / p; if (p < 0) u = Math.max(u, t); else v = Math.min(v, t); } return v > u ? [[a[0] + d[0] * u, a[1] + d[1] * u], [a[0] + d[0] * v, a[1] + d[1] * v]] : [a, b]; };

  // Rótulos que en 3D quedarían sobre una línea o sobre otro rótulo: cuánto se corre cada uno, por idea.
  // Una recta infinita se corta un poco afuera de la cuadrícula: si no, la hoja se achica para que quepa todo su largo.
  const cortadas = new WeakSet(), corta = L => { if (cortadas.has(L)) return; cortadas.add(L); const j = reja({ L }); if (!j || !j.xs.length || !j.ys.length) return; for (const p of L) if (linea2(p) && largo(...p.L[0].pts) > 90) { const l = recorta({ L }, p.L[0].pts), [a, b] = l, d = largo(a, b); if (d > 20 && d < largo(...p.L[0].pts) - 12) p.L[0].pts = [va(a, b, -8), va(a, b, d + 8)]; } };
  const CORRE = {
    'recta-tangente': (p, d, L, q) => { if (q.momento !== 'juega' || !/^y = \(3/.test(d)) return null; p.tam = 13.5; return [0, -4]; },
    'paralelas-perpendiculares': (p, d, L, q) => (d === 'y' && q.momento === 'juega' ? [-23, 2] : /°$/.test(d) && q.momento === 'juega' ? [6, -4] : null),
    pendiente: (p, d, L, q) => (d === 'θ' && q.momento === 'juega' ? [-3.5, 6] : null),
    'rotacion-ecuacion-general': (p, d, L, q) => (d === '2' && q.momento !== 'juega' && p.ancla === 'end' ? [-5, 6] : null),
  };
  // Un número de los ejes que quedaría debajo de una línea de color pasa al otro lado de su eje.
  const cruza = (p, L, dx, dy, x = p.x) => { const n = p.partes.reduce((s, z) => s + z.t.length, 0) * p.tam * 0.29 + 2, cx = p.ancla === 'middle' ? x + dx : p.ancla === 'end' ? x + dx - n : x + dx + n, cy = p.y + dy - p.tam * 0.35, caja = [cx - n - 2, cy - 10, cx + n + 2, cy + 10]; return L.some(z => { if (z.t !== 'trazo' || z.obj || z.relleno || z.w < 2.5 || !/^[iofh]$/.test(tinta(z.raya)) || z.L[0].pts.length !== 2) return false; const [a, b] = z.L[0].pts; for (let i = 0; i <= 40; i++) { const u = a[0] + (b[0] - a[0]) * i / 40, v = a[1] + (b[1] - a[1]) * i / 40; if (u > caja[0] && u < caja[2] && v > caja[1] && v < caja[3]) return true; } return false; }); };
  const numero = (p, d, L) => { if (!/^−?\d+$/.test(d) || p.c !== 't' || !cruza(p, L, 0, 0)) return null; const w = d.length * p.tam * 0.56, o = p.ancla === 'end' ? [w + 13, 0] : p.ancla === 'middle' ? [0, -27] : null; return o && !cruza(p, L, ...o) ? o : null; };
  const de = q => {
    const { pone, solo, ...o } = IDEAS[q.idea] || { hoja: 'papel' }, obj = q.datos.objeto;
    return { vuelca: 0.76, margen: 12, ...o, objetos: { ...OBJETOS, conica: () => [] }, antes: T => { const c = pone ? pone(T) : solo && !obj ? OBJETOS[solo](T) : [], h = o.hoja && !(o.pie && !reja(T)) ? hojaDe(T, o.hoja) : []; return [...(h.length ? [['la hoja', h]] : []), ...(c && c.length ? [['las cosas', c.flat().filter(Boolean)]] : [])]; }, mueve: (p, d, L) => corta(L) || (CORRE[q.idea] && CORRE[q.idea](p, d, L, q)) || (/^trig-/.test(q.pieza || '') ? numero(p, d, L) : null) };
  };
  return { de, OBJETOS, IDEAS };
});
