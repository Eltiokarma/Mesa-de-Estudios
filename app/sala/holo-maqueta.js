/*
 * Los objetos del taller de geometría (docs/holograma.md, «Taller de geometría»): qué cosa de verdad reemplaza a cada dibujo
 * marcado con data-objeto en las figuras de geometría. holo-plano.js pone los segmentos, los ángulos y los rótulos; aquí
 * están la pista, el tijeral, la cartulina, la lámpara, el canal. Cada uno sale de los mismos trazos, a su misma escala.
 *
 *   Holo.maqueta.de(datos)   cómo se mira la figura: { pie, suelo, vuelca, h, objetos… }, según su objeto y su tipo
 *   Holo.maqueta.OBJETOS     { nombre: (T) → cuerpos }; «armazon-taller» gana a «armazon»
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { maqueta: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, esPapel = p => /card/.test(p.relleno || ''), cerrado = p => p.t === 'trazo' && p.L[0].cerrada, pts = p => p.L[0].pts;
  const medio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], centro = l => [l.reduce((s, p) => s + p[0], 0) / l.length, l.reduce((s, p) => s + p[1], 0) / l.length];
  const plancha = p => cerrado(p) && !p.raya && !esPapel(p), ancho = p => p.t === 'trazo' && p.raya && !p.relleno && p.w >= 8;

  // ---------- piezas que se repiten ----------
  // Un cono o un tronco de cono entre dos puntos de la escena.
  function cono(T, k, a, b, ra, rb, m, x) {
    const { M } = T, e = M.uno(M.res(b, a)), u = M.uno(M.cruz(e, Math.abs(e[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = M.cruz(e, u), N = 14, r = [...Array(N).keys()];
    const aro = (c, R) => r.map(i => c.map((z, j) => z + R * (Math.cos(2 * PI * i / N) * u[j] + Math.sin(2 * PI * i / N) * v[j])));
    return M.poli(k, [...aro(a, ra), ...aro(b, rb)], undefined, { m, caras: [r.slice().reverse(), r.map(i => i + N), ...r.map(i => [i, (i + 1) % N, (i + 1) % N + N, i + N])], ...x });
  }
  // En una figura de pie, el piso o la mesa: un bloque con su cara de arriba en la línea y (px).
  const piso = (T, k, y, m, o = {}) => { const [x0, , z0] = T.F(T.B[0], T.B[3] + 2), [x1, , z1] = T.F(T.B[2], y); return T.O.caja(k, o.x0 === undefined ? x0 : o.x0, o.y0 === undefined ? -0.5 : o.y0, z0 - 0.06, o.x1 === undefined ? x1 : o.x1, o.y1 === undefined ? 0.9 : o.y1, z1, m, { atras: 6 }); };
  const pista = (T, p, k = 'pi') => (p.L[0].rect ? T.placa(k, [[T.B[0], pts(p)[0][1]], [T.B[2], pts(p)[0][1]], [T.B[2], pts(p)[2][1]], [T.B[0], pts(p)[2][1]]], 0.005, 0.03, 'pista', { sinFilo: true, atras: 12 }) : T.placa(k, pts(p), 0.005, 0.03, 'pista', { sinFilo: true, atras: 12 }));
  const libre = (T, x, y, r) => !T.L.some(p => (p.t === 'texto' ? Math.abs(p.x - x) < r + p.tam * 0.6 && Math.abs(p.y - 5 - y) < r + 8 : p.t === 'trazo' && p.raya && !p.obj && p.L.some(s => s.pts.some((a, i) => { const b = s.pts[i + 1]; if (!b) return false; const L = T.largo(a, b) || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (L * L))); return Math.hypot(a[0] + (b[0] - a[0]) * u - x, a[1] + (b[1] - a[1]) * u - y) < r; }))));
  const casita = (T, p, k) => { const b = T.caja(pts(p)), w = (b[2] - b[0]) * T.U * 1.3; return T.pon(k, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + 3, T.O.casa('c', [0, 0, 0], w), null, 0.01); };
  const nino = (T, k, x, y, jala, m) => { const { M, O } = T, s = jala, z = 1.15; return T.pon(k, x, y, [
    ...[-1, 1].map(d => O.palo(`p${d}`, [d * 0.09 - s * 0.14, d * 0.07, 0.02], [s * 0.02, d * 0.05, z * 0.42], 0.06, 'noche')), M.globo('t', [s * 0.02, 0, z * 0.44], [s * 0.16, 0, z * 0.72], 0.12, 0.14, undefined, { m }), M.esfera('h', [s * 0.24, 0, z * 0.95], 0.15, undefined, { m: 'piel' }), M.esfera('g', [s * 0.26, 0.03, z * 1.0], 0.145, undefined, { m: 'carbon' }),
    ...[-1, 1].map(d => O.palo(`b${d}`, [s * 0.14, d * 0.1, z * 0.68], [-s * 0.24, d * 0.02, 0.45], 0.045, 'piel'))]); };
  const auto = T => { const c = T.grupo.find(p => esPapel(p)); if (!c) return []; const l = pts(c), e = [1, 0], d = c.L[0].pts, dir = [d[1][0] - d[0][0], d[1][1] - d[0][1]], n = Math.hypot(...dir) || 1; e[0] = dir[0] / n; e[1] = dir[1] / n; const pr = l.map(p => p[0] * e[0] + p[1] * e[1]), L = (Math.max(...pr) - Math.min(...pr)) * T.U, b = T.caja(l); return T.pon('mt', (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, T.O.mototaxi('m', [0, 0, 0], L * 1.15), e, 0.03); };
  // Las calles de una plaza vistas desde arriba, y al centro su jardín.
  const calles = T => T.grupo.flatMap((p, i) => (ancho(p) ? T.cinta(`c${i}`, pts(p), p.w, 0.004 + i * 0.002, 0.02 + i * 0.002, 'pista', { sinFilo: true, atras: 12 }) : plancha(p) && !p.L[0].rect ? [T.placa(`j${i}`, pts(p), 0.03, 0.06, 'pasto', { atras: 8, filo: 0.5 }), ...(() => { const c = centro(pts(p)); return libre(T, c[0], c[1], 13) ? T.pon('ar', c[0], c[1], T.O.arbol('a', [0, 0, 0], 0.95), null, 0.06) : []; })()] : []));
  // La cuadra entre dos avenidas: casas donde no estorban a ninguna línea ni a ningún rótulo.
  const casas = T => { const av = T.grupo.filter(plancha).map(p => T.caja(pts(p))), y0 = av[0][3], y1 = av[1][1], m = (y0 + y1) / 2, out = [[T.B[0] + 24, m], [T.B[0] + 62, m], [T.B[2] - 24, y0 + 28], [T.B[2] - 24, m], [T.B[2] - 24, y1 - 22]].filter(([x, y]) => libre(T, x, y, 19)); return out.flatMap(([x, y], i) => T.pon(`ca${i}`, x, y, T.O.casa('c', [0, 0, 0], 0.78, { h: 0.3 }))); };
  const vigas = (T, h, m = 'madera', a = 0) => T.grupo.flatMap((p, i) => (cerrado(p) && esPapel(p) ? [T.placa(`v${i}`, pts(p), a, h, m)] : plancha(p) && !p.L[0].rect ? [T.placa(`s${i}`, pts(p), -0.005, 0.01, 'piedra', { sinFilo: true, atras: 10, op: Math.min(1, p.ro * 4) })] : []));

  const OBJETOS = {
    // ---------- caminos ----------
    carretera: T => T.grupo.flatMap((p, i) => { if (plancha(p)) return [pista(T, p)]; const [a, b] = pts(p); if (p.guion) return [T.hilo(`g${i}`, [[T.B[0], a[1]], [T.B[2], b[1]]], 'papel', { g: 2, guion: [9, 8], h: 0.035 })]; if (Math.abs(a[0] - b[0]) < 0.1) return [T.vara(`h${i}`, a, a, 0.03, 't', 'hueso', 0.04), T.M.vara(`k${i}`, T.F(a[0], a[1] - 3, 0), T.F(a[0], a[1] - 3, 0.2), 0.03, undefined, { m: 'hueso' })]; return [T.hilo(`b${i}`, [[T.B[0], a[1]], [T.B[2], b[1]]], 'papel', { g: 2.2, h: 0.036 })]; }),
    combi: T => { const b = T.caja(T.grupo.filter(p => p.t === 'trazo').flatMap(p => pts(p))); return T.pon('co', (b[0] + b[2]) / 2, b[3] + 2, T.O.combi('c', [0, 0, 0], (b[2] - b[0]) * T.U * 1.5), null, 0.03); },
    regla: T => T.grupo.flatMap((p, i) => (cerrado(p) ? [T.placa(`r${i}`, pts(p), 0.03, 0.09, 'cartulina')] : p.t === 'trazo' ? [T.hilo(`m${i}`, pts(p), 't', { g: p.w, h: 0.1 })] : [])),
    soga: T => { const g = T.grupo, s = g.find(p => p.t === 'trazo' && p.raya && !p.guion && p.w > 5), [a, b] = pts(s), H = 0.45, out = [];
      g.forEach((p, i) => { if (p.guion) { const [c, d] = pts(p); for (let j = 0; j < 4; j++) { const y = c[1] + (d[1] - c[1]) * j / 4; out.push(T.placa(`ra${j}`, [[c[0] - 2.4, y], [c[0] + 2.4, y], [c[0] + 2.4, y + 7], [c[0] - 2.4, y + 7]], 0.005, 0.02, 'teja', { sinFilo: true })); } } else if (cerrado(p) && !p.L[0].rect) { const c = pts(p); out.push(T.M.poli('pa', [T.F(c[0][0] - 5, c[0][1], H + 0.02), T.F(c[0][0] + 5, c[0][1], H + 0.02), T.F(c[0][0], c[0][1] + 1, 0.12), T.F(c[0][0], c[0][1] - 1, 0.12)], undefined, { m: 'teja' })); } });
      const n = Math.max(6, Math.round(T.largo(a, b) / 9)); out.push(T.vara('so', a, b, 0.075, 't', 'cartulina', H), ...Array.from({ length: n }, (_, i) => { const x = a[0] + (b[0] - a[0]) * (i + 0.5) / n; return T.M.linea(`tr${i}`, [T.F(x - 2, a[1] + 1.4, H + 0.06), T.F(x + 2, a[1] - 1.6, H + 0.07)], undefined, { m: 'tabla', g: 1.2 }); }));
      return [...out, ...[[a[0] - 6, -1, 'agua', 'n1'], [a[0] - 24, -1, 'hoja', 'n2'], [b[0] + 6, 1, 'teja', 'n3'], [b[0] + 24, 1, 'naranja', 'n4']].flatMap(([x, d, m, k]) => nino(T, k, x, a[1], d, m))]; },
    rieles: T => { const g = T.grupo.filter(p => p.t === 'trazo' && p.raya && pts(p).length === 2), out = T.grupo.filter(plancha).map((p, i) => pista(T, p, `ca${i}`)), filas = []; let x = Infinity;
      for (const p of g) { const c = medio(...pts(p)); if (c[0] < x) filas.push([]); x = c[0]; filas[filas.length - 1].push(p); }
      filas.forEach((f, j) => { if (f.length < 2) return; const c0 = medio(...pts(f[0])), c1 = medio(...pts(f[f.length - 1])), L = T.largo(c0, c1), u = [(c1[0] - c0[0]) / L, (c1[1] - c0[1]) / L], n = [-u[1], u[0]], en = (xx, d) => { const t = (xx - c0[0]) / u[0]; return [c0[0] + u[0] * t + n[0] * d, c0[1] + u[1] * t + n[1] * d]; };
        f.forEach((p, i) => { const c = medio(...pts(p)); out.push(...T.cinta(`d${j}-${i}-`, [[c[0] - n[0] * 7.5, c[1] - n[1] * 7.5], [c[0] + n[0] * 7.5, c[1] + n[1] * 7.5]], 5, 0.01, 0.06, 'madera', { filo: 0.6 })); });
        for (const d of [-4.6, 4.6]) out.push(T.vara(`r${j}${d}`, en(T.B[0] + 2, d), en(T.B[2] - 2, d), 0.032, 't', 'hierro', 0.09)); }); return out; },
    pasaje: T => [...casas(T), ...T.grupo.flatMap((p, i) => (plancha(p) ? [pista(T, p, `av${i}`)] : ancho(p) ? T.cinta('ps', pts(p), p.w, 0.012, 0.045, 'piedra', { sinFilo: true, punta: 5 }) : p.guion ? [T.hilo(`g${i}`, pts(p), 'papel', { g: 2, guion: [9, 8], h: 0.036 })] : []))],
    plaza: T => calles(T), mototaxi: auto, 'parcela-plaza': T => calles(T),
    caserio: T => T.grupo.flatMap((p, i) => (plancha(p) ? [pista(T, p)] : cerrado(p) && esPapel(p) ? casita(T, p, `h${i}`) : [])),
    'armazon-mapa': () => [],
    parque: T => T.grupo.filter(plancha).map((p, i) => T.placa(`p${i}`, pts(p), 0.01, 0.06, 'pasto', { atras: 10 })),
    pileta: T => { const c = T.grupo.find(p => cerrado(p)) || T.grupo[0], b = c.t === 'circulo' ? [c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r] : T.caja(pts(c)), r = (b[2] - b[0]) / 2 * T.U * 1.35, F = T.O; return T.pon('pl', (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, [F.torno('m', 0, 0, 0, [[r, 0], [r, 0.12], [r * 0.82, 0.12], [r * 0.82, 0.07]], 'piedra', { abierto: true }), F.torno('a', 0, 0, 0.05, [[r * 0.82, 0], [r * 0.82, 0.02]], 'agua'), F.torno('c', 0, 0, 0.05, [[r * 0.2, 0], [r * 0.12, 0.28]], 'piedra')], null, 0.05); },

    // ---------- taller y escritorio ----------
    reloj: T => { const out = []; T.grupo.forEach((p, i) => { if (p.t === 'circulo' && p.r > 12) out.push(T.placa(`a${i}`, T.circulo(p.x, p.y, p.r + 3.5), -0.35, 0.02, 'bronce'), T.placa(`e${i}`, T.circulo(p.x, p.y, p.r - 1), 0.02, 0.04, 'tiza', { sinFilo: true })); else if (p.t === 'circulo') out.push(T.M.esfera(`o${i}`, T.F(p.x, p.y, 0.14), 0.09, undefined, { m: 'noche' })); else if (cerrado(p)) { const l = pts(p), w = l[1][0] - l[0][0]; out.push(w > 45 ? T.placa(`b${i}`, l, -0.55, 0.12, 'piedra') : T.placa(`b${i}`, l, -0.12, 0.02, 'caucho')); } else out.push(...p.L.map((s, j) => T.hilo(`l${i}-${j}`, s.pts, 't', { g: Math.max(1.6, p.w * 1.2), h: 0.06 }))); }); return out; },
    tranquera: T => { const g = T.grupo.filter(cerrado), s = g.find(p => p.L[0].rect && !p.raya), po = g.find(p => p.L[0].rect && p.raya), y = pts(s)[0][1], out = [piso(T, 'pi', y, 'pista')];
      if (po) { const [a, , c] = pts(po), [x0, , z1] = T.F(a[0] - 1, a[1]), [x1, , z0] = T.F(c[0] + 1, c[1]); out.push(T.O.caja('po', x0, -0.17, z0, x1, 0.17, z1, 'acero', { atras: 1 }), T.O.caja('bp', x0 - 0.14, -0.3, z0, x1 + 0.14, 0.3, z0 + 0.12, 'piedra')); }
      g.forEach((p, i) => { if (p === s || p === po) return; out.push(esPapel(p) ? T.placa(`ba${i}`, pts(p), -0.1, 0.06, 'tiza') : T.placa(`fr${i}`, pts(p), -0.105, 0.075, 'teja', { sinFilo: true, atras: -1 })); }); return out; },
    tijeral: T => T.grupo.flatMap((p, i) => { if (!cerrado(p)) return []; if (esPapel(p)) return [T.placa(`v${i}`, pts(p), -0.14, 0.07, 'madera')]; if (p.L[0].rect) return [T.placa(`m${i}`, pts(p), -0.75, -0.16, 'pared', { atras: 4 })]; return [T.placa(`t${i}`, pts(p), -0.85, 0.3, 'teja', { atras: 2 })]; }),
    cartulina: T => T.grupo.flatMap((p, i) => { if (p.t !== 'trazo') return []; if (!cerrado(p)) return p.raya && p.so < 0.2 ? [T.hilo(`v${i}`, pts(p), 't', { m: 'tabla', g: 1.4, op: 0.35, h: 0.006, atras: 12 })] : p.L.map((s, j) => T.hilo(`n${i}-${j}`, s.pts, 't', { g: Math.max(1.2, p.w), h: 0.1 })); if (p.L[0].rect) return p.raya ? [T.placa(`r${i}`, pts(p), 0.01, 0.075, 'queso')] : []; return esPapel(p) ? [T.placa(`c${i}`, pts(p), 0.015, 0.06, 'cartulina')] : []; }),
    compas: T => { const out = [], pu = []; T.grupo.forEach((p, i) => { if (!cerrado(p)) return; const l = pts(p), b = T.caja(l); if (p.L[0].rect && !p.raya) return; if (esPapel(p)) { const [x, , z] = T.F((b[0] + b[2]) / 2, b[3]), r = (b[2] - b[0]) / 2 * T.U, h = (b[3] - b[1]) * T.U; out.push(T.O.torno('ma', x, 0, z, [[r * 0.8, 0], [r, h * 0.12], [r, h * 0.9], [r * 0.6, h]], 'acero'), ...[0.3, 0.45, 0.6, 0.75].map((f, j) => T.O.torno(`an${j}`, x, 0, z + h * f, [[r * 1.04, 0], [r * 1.04, 0.03]], 'hierro'))); } else pu.push(l); });
      const y = Math.max(...pu.map(l => l[0][1])) + 1.5, [x0, , z] = T.F(T.B[0], y), [x1] = T.F(T.B[2], y); out.unshift(piso(T, 'me', y + 1.6, 'madera', { y0: -0.6, y1: 1.2 }), T.O.caja('hj', x0 + 0.25, -0.45, z - 0.05, x1 - 0.25, 1, z, 'papel', { atras: 5 }));
      pu.forEach((l, i) => { const m = medio(l[1], l[2]); out.push(cono(T, `pu${i}`, T.F(l[0][0], l[0][1], 0.1), T.F(m[0], m[1], 0.1), 0.015, 0.085, i ? 'madera' : 'acero')); }); return out; },
    lampara: T => { const out = []; T.grupo.forEach((p, i) => { if (!cerrado(p)) return; const l = pts(p), b = T.caja(l); if (p.L[0].rect) return void out.push(piso(T, 'me', b[1], 'madera', { y0: -0.8, y1: 1 })); if (l.length > 7) return void out.push(T.M.esfera(`j${i}`, T.F((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0.1), (b[2] - b[0]) / 2 * T.U * 1.25, undefined, { m: 'hierro' }));
        if (!esPapel(p)) { const [x, , z] = T.F((b[0] + b[2]) / 2, b[3]), r = (b[2] - b[0]) / 2 * T.U; return void out.push(T.O.torno('ba', x, 0, z, [[r * 1.15, 0], [r * 1.1, 0.08], [r * 0.4, (b[3] - b[1]) * T.U]], 'hierro')); }
        const a = medio(l[0], l[1]), c = medio(l[2], l[3]), R = T.largo(l[2], l[3]) / 2 * T.U; out.push(cono(T, `pa${i}`, T.F(...a, 0.1), T.F(...c, 0.1), R * 0.34, R * 1.02, 'teja'), T.M.esfera(`fo${i}`, T.F(...c, 0.1), R * 0.5, undefined, { m: 'queso' })); }); return out; },
    'armazon-taller': T => vigas(T, 0.18),
    'armazon-costura': T => T.grupo.filter(p => plancha(p) && !p.L[0].rect).map((p, i) => T.placa(`t${i}`, pts(p), 0.01, 0.05, 'tela')),
    'armazon-escuadras': T => T.grupo.filter(cerrado).filter(p => !p.L[0].rect).map((p, i) => (esPapel(p) ? T.hilo(`h${i}`, [...pts(p), pts(p)[0]], 't', { g: 1.8, op: 0.6, h: 0.075 }) : T.placa(`e${i}`, pts(p), 0.01, 0.07, 'queso', { vidrio: 0.55 }))),
    // La pared y el piso salen de sus rayitas: cada tanda dice dónde está su línea y hacia qué lado queda el macizo.
    'armazon-escalera': T => T.grupo.filter(p => p.t === 'trazo' && p.L.length > 3).map((p, i) => { const a = p.L[0].pts[0], b = p.L[p.L.length - 1].pts[0], L = T.largo(a, b) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], c = p.L[0].pts[1]; let n = [-u[1], u[0]]; if ((c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1] < 0) n = [-n[0], -n[1]]; const e = 9, w = 13, q = (s, t, d) => [s[0] + u[0] * t + n[0] * d, s[1] + u[1] * t + n[1] * d]; const acostada = Math.abs(u[0]) > 0.9; return T.placa(`w${i}`, [q(a, -e, 1.4), q(b, e, 1.4), q(b, e, w), q(a, -e, w)], -1, acostada ? 0.7 : 0.35, acostada ? 'losa' : 'adobe', { atras: acostada ? 4 : 3 }); }),

    // ---------- terrenos ----------
    'parcela-terreno': T => T.grupo.filter(p => plancha(p) && !p.L[0].rect).map((p, i) => T.placa(`t${i}`, pts(p), 0.01, 0.04, 'arena', { atras: 10 })),
    'parcela-geoplano': T => T.grupo.filter(p => p.t === 'circulo').map((p, i) => T.placa(`g${i}`, T.circulo(p.x, p.y, p.r + 9), -0.12, 0.06, 'madera', { atras: 10 })),
    'parcela-canal': T => { const ag = T.grupo.find(p => cerrado(p) && !p.L[0].rect), l = T.suelto.filter(p => p.t === 'trazo' && p.raya && !p.guion && p.L[0].pts.length === 2).map(pts), out = []; if (l.length >= 3) { const A = l[0][0], b = l[0][1], c = l[2][0], D = l[2][1], x0 = T.B[0], x1 = T.B[2], y1 = T.B[3]; out.push(T.placa('ti', [[x0, A[1]], A, b, [b[0], y1], [x0, y1]], -1.1, 0, 'arena', { atras: 5 }), T.placa('td', [D, [x1, D[1]], [x1, y1], [c[0], y1], c], -1.1, 0, 'arena', { atras: 5 }), T.placa('tf', [b, c, [c[0], y1], [b[0], y1]], -1.1, 0, 'arena', { atras: 5 })); } if (ag) out.push(T.placa('ag', pts(ag), -1.05, -0.02, 'agua', { vidrio: 0.7, atras: 2 })); return out; },
  };

  // ---------- cómo se mira cada figura ----------
  const DE = {
    carretera: { suelo: 'pasto', vuelca: 0.72, alto: 0.7 }, soga: { suelo: 'losa', alto: 1.3, vuelca: 0.6, lados: 26, suelto: (p, T) => (p.t === 'circulo' ? [T.M.esfera(T.clave(p, 'z'), T.F(p.x, p.y, 0.45), 0.15, undefined, { m: 'hueso' })] : null) }, reloj: { pie: true, vuelca: 0.1 }, tranquera: { pie: true, h: 0.14 }, rieles: { suelo: 'pasto', h: 0.12 }, pasaje: { suelo: 'pared' },
    tijeral: { pie: true, h: 0.12 }, cartulina: { suelo: 'madera' }, plaza: { suelo: 'losa' }, compas: { pie: true, vuelca: 0.22, h: 0.1, mueve: (p, d) => (/cm/.test(d) ? [0, 15] : null) }, lampara: { pie: true, vuelca: 0.16 }, caserio: { suelo: 'pasto', vuelca: 0.84, alto: 0.5 }, parque: { suelo: 'losa' }, angulos: { suelo: 'papel' }, recta: { suelo: 'papel' },
    'armazon-taller': { suelo: 'losa', h: 0.22 }, 'armazon-costura': { suelo: 'madera' }, 'armazon-mapa': { suelo: 'pasto', vuelca: 0.84, alto: 0.5, suelto: (p, T) => (p.t !== 'circulo' ? null : p.r < 4 ? [] : T.pon(T.clave(p, 'z'), p.x, p.y, [T.O.torno('m', 0, 0, 0, [[0.23, 0], [0.23, 0.2], [0.17, 0.2], [0.17, 0.12]], 'piedra', { abierto: true }), T.O.torno('a', 0, 0, 0.1, [[0.17, 0], [0.17, 0.02]], 'agua')])) }, 'armazon-escalera': { pie: true, vuelca: 0.14, suelto: (p, T) => (p.t === 'trazo' && p.L.length > 6 && T.clave ? p.L.map((s, i) => T.vara(`es${i}`, s.pts[0], s.pts[1], i < 2 ? 0.05 : 0.036, 't', 'madera', 0.05)) : null) }, 'armazon-escuadras': { suelo: 'papel' },
    'parcela-terreno': { suelo: 'pasto', suelto: (p, T) => (p.t === 'circulo' && esPapel(p) ? [T.M.vara(T.clave(p, 'z'), T.F(p.x, p.y, 0), T.F(p.x, p.y, 0.42), 0.06, undefined, { m: 'madera' })] : null) }, 'parcela-plaza': { suelo: 'losa' }, 'parcela-geoplano': { suelo: 'pared', h: 0.2, suelto: (p, T) => (p.t === 'circulo' ? [T.M.vara(T.clave(p, 'z'), T.F(p.x, p.y, 0.06), T.F(p.x, p.y, 0.3), 0.055, undefined, { m: 'acero' })] : null) }, 'parcela-canal': { pie: true, vuelca: 0.2, baja: 14 },
  };
  const suelto = (p, T) => (cerrado(p) && esPapel(p) && pts(p).length === 5 && p.raya && !T.pie && pts(p)[3][1] < pts(p)[2][1] && T.largo(pts(p)[0], pts(p)[1]) < 26 ? casita(T, p, T.clave(p, 'h')) : null);
  const de = d => { const x = DE[`${d.objeto}-${d.tipo}`] || DE[d.objeto] || { suelo: 'papel' }; return { ...x, objetos: OBJETOS, suelto: (p, T) => (x.suelto && x.suelto(p, T)) || suelto(p, T) }; };
  return { OBJETOS, DE, de, cono, piso, pista, libre };
});
