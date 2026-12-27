/*
 * La vereda (docs/holograma.md, «Taller de la vereda»): lo que hay en la calle y en las tiendas y trae un número que no se puede
 * pasar, o una cuenta por sacar. Los termómetros de pared, el aviso clavado, los letreros, la balanza de mostrador y la cinta métrica;
 * el ascensor con su carga máxima, el poste de estatura, la pelota junto a la pared, la lámina que se vuelve caja y la pila de volantes;
 * la avenida con su paradero, las losetas, el terreno y la varilla con sus sombras; las boletas, la pizarra, las monedas y el corral;
 * las cenefas de losetas y la caja de cartón con sus tres medidas.
 * Se lee del dibujo de cada pieza, con las mismas medidas. Va junto a holo-pupitre.js, que decide cómo se mira cada figura.
 *
 *   Holo.vereda[pieza][objeto] = { f: (T) → cuerpos, ve: cómo se mira, mueve: (texto, dice, trazos, q) → [dx, dy] }
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { vereda: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const tinta = c => (/--c-([a-z])/.exec(c || '') || [])[1] || (c === 'currentColor' ? 't' : null), color = c => (c && c !== 't' ? c : undefined), PI = Math.PI;
  const cuadro = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], rect = p => p.t === 'trazo' && p.L.length === 1 && !!p.L[0].rect, bordes = p => { const l = p.L[0].pts; return [l[0][0], l[0][1], l[2][0], l[2][1]]; };
  const recta2 = p => p.t === 'trazo' && p.L.length === 1 && p.L[0].pts.length === 2 && !p.L[0].cerrada, cerrado = p => p.t === 'trazo' && !p.L[0].rect && p.L[0].cerrada, puntas = p => p.L[0].pts, medio = b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  const disco = (T, k, x, y, r, a, b, m, o) => T.placa(k, T.circulo(x, y, r, r, 28), a, b, m, o);
  // Un tablero con sus cuatro listones: el marco no se come lo que va adentro.
  const marco = (T, k, [x0, y0, x1, y1], w, a, b, m, o) => [[x0 - w, y0 - w, x1 + w, y0], [x0 - w, y1, x1 + w, y1 + w], [x0 - w, y0, x0, y1], [x1, y0, x1 + w, y1]].map((c, i) => T.placa(`${k}${i}`, cuadro(...c), a, b, m, { sinFilo: true, ...o }));
  // El mostrador donde se apoya lo que está de pie, con los nombres de abajo en su canto.
  const mostrador = (T, y, f = -1.3, m = 'madera') => T.placa('mos', cuadro(T.B[0] + 2, y, T.B[2] - 2, Math.max(y + 5, T.B[3] - 1)), f, 0.3, m, { atras: 16 });
  const piso = (T, y, m, f = 1.2) => T.placa('piso', cuadro(T.B[0] + 2, y, T.B[2] - 2, y + 4), -f, f * 0.7, m, { atras: 16 });
  const raya = (T, p, h, o) => T.hilo(T.clave(p, 'ry'), puntas(p), tinta(p.raya) || 't', { g: Math.max(1.2, p.w * 1.2), h, op: p.so * p.op, ...(p.guion ? { guion: [6, 5] } : null), ...o });
  // Una persona: cuerpo de color y cabeza. Sirve para el adulto y el niño de la boleta.
  const ficha = (T, k, x, y, alto, c, m) => [T.M.globo(`${k}c`, T.F(x, y, 0.05), T.F(x, y, alto * 0.6), alto * 0.24, alto * 0.13, color(c), { ...(color(c) ? null : { m }), atras: 3 }), T.M.esfera(`${k}h`, T.F(x, y, alto * 0.82), alto * 0.17, undefined, { m: 'piel', atras: 2 })];
  const palitos = (T, L, h, r = 0.07) => L.filter(p => recta2(p) && !p.guion && p.w >= 1.9).map(p => T.vara(T.clave(p, 'pe'), ...puntas(p), r * (p.w > 2.1 ? 1.15 : 1), 't', 'sulfato', h, { atras: 3 }));
  const cabeza = (T, p, h) => T.M.esfera(T.clave(p, 'cb'), T.F(p.x, p.y, h), p.r * T.U, undefined, { m: 'piel', atras: 2 });

  // ---------- los termómetros de pared ----------
  const termometros = T => T.grupo.flatMap(p => {
    const k = T.clave(p, 'te');
    if (p.t === 'circulo') return [T.M.esfera(k, T.F(p.x, p.y, 0.06), p.r * T.U, color(tinta(p.relleno)), { ...(color(tinta(p.relleno)) ? null : { m: 'teja' }), atras: 1 })];
    if (rect(p) || cerrado(p) && p.L[0].pts.length > 6) { const b = T.caja(p.L[0].pts), w = b[2] - b[0], x = (b[0] + b[2]) / 2; if (w > 25) return [T.placa(k, cuadro(...b), -0.3, -0.14, 'madera', { atras: 14 })]; if (p.relleno) return [T.vara(k, [x, b[1]], [x, b[3]], 0.08, tinta(p.relleno) || 't', 'teja', 0.06, { atras: 2 })]; return [T.vara(k, [x, b[1] + 4], [x, b[3] - 2], w / 2 * T.U, 't', 'vidrio', 0.02, { atras: 6 })]; }
    if (recta2(p)) return [raya(T, p, p.w >= 1.9 && !p.guion ? 0.12 : -0.13, { atras: p.w >= 1.9 ? 1 : 10 })];
    return T.trazo(p);
  });

  // ---------- la balanza de mostrador ----------
  const bolsaCon = (T, p, m, papas) => { const b = T.caja(p.L[0].pts); return [T.placa('bo', p.L[0].pts, -0.55, -0.05, m, { atras: 7 }), ...papas.map((q, i) => T.M.esfera(`pp${i}`, T.F(q.x, q.y, 0.02), q.r * T.U * 0.92, undefined, { m: 'adobe', atras: 5 })), T.vara('nu', [(b[0] + b[2]) / 2 - 12, b[1] + 1], [(b[0] + b[2]) / 2 + 12, b[1] + 1], 0.07, 't', 'yute', -0.3, { atras: 5 })]; };
  const peso = T => {
    const g = T.grupo, R = g.filter(rect), S = [...g].filter(cerrado), papas = g.filter(p => p.t === 'circulo'), out = [];
    if (papas.length) {
      const [cuerpo, pant, precio] = R, c = bordes(cuerpo), a = bordes(pant), q = bordes(precio), plato = puntas(g.find(p => p.t === 'trazo' && p.w >= 2.9));
      out.push(mostrador(T, c[3]), T.placa('cu', cuadro(...c), -0.8, 0.02, 'acero', { atras: 10 }), T.placa('pa', cuadro(...a), 0.02, 0.06, 'cartulina', { atras: 4 }), T.vara('pt', [120, 118], [120, 130], 0.16, 't', 'hierro', -0.4, { atras: 9 }), T.placa('pl', cuadro(plato[0][0], plato[0][1] - 1, plato[1][0], plato[0][1] + 3), -0.95, 0.15, 'acero', { atras: 8 }), ...bolsaCon(T, S[0], 'tela', papas));
      out.push(T.vara('ps', [medio(q)[0], q[3]], [medio(q)[0], c[3]], 0.05, 't', 'madera', -0.1, { atras: 6 }), T.placa('pc', cuadro(...q), -0.1, 0.0, 'cartulina', { atras: 5 }));
    } else {
      const [plato, pant] = R, b = bordes(plato), a = bordes(pant), base = S.find(p => p.w > 1.7 && p.L[0].pts.length === 4), bolsa = S.find(p => p !== base), y = T.caja(base.L[0].pts)[3];
      out.push(mostrador(T, y), T.placa('cu', base.L[0].pts, -0.8, 0.1, 'acero', { atras: 10 }), T.placa('pl', cuadro(...b), -0.9, 0.15, 'plastico', { atras: 8 }), T.placa('bo', bolsa.L[0].pts, -0.6, -0.05, 'papel', { atras: 6 }), T.placa('bd', cuadro(88, 77, 136, 82), -0.62, -0.03, 'yute', { atras: 5 }), T.vara('ps', [medio(a)[0], a[3]], [medio(a)[0], b[1] + 6], 0.07, 't', 'hierro', -0.3, { atras: 7 }), T.placa('pc', cuadro(...a), -0.35, -0.2, 'acero', { atras: 6 }), T.placa('pq', cuadro(a[0] + 4, a[1] + 4, a[2] - 4, a[3] - 4), -0.2, -0.16, 'cartulina', { atras: 5 }));
    }
    return out;
  };

  // ---------- la caja de cartón con sus tres medidas ----------
  // De verdad tiene fondo: se para de esquina para que se vean el largo, el ancho y el alto a la vez.
  const carton = T => {
    const g = T.P.geometria(T.d, T.q.estado || {}), P = g.P, U = T.U, w = g.L * g.s * U, a = g.A * g.s * U, h = g.Al * g.s * U, t = 24 * PI / 180, C = Math.cos(t), S = Math.sin(t), y = g.P.fi[1], cc = color(g.color), O = T.F(P.fi[0] + (P.bd[0] - P.fi[0]) * w * C / (w * C + a * S), y, 0);
    const en = (u, v, z) => [O[0] - (1 - u) * w * C + v * a * S, O[1] + (1 - u) * w * S + v * a * C, O[2] + z * h], base = [en(1, 0, 0), en(1, 1, 0), en(0, 1, 0), en(0, 0, 0)], n = 4, r = [0, 1, 2, 3];
    const v = (k, p, q) => T.M.vara(k, p, q, 0.07, cc, { ...(cc ? null : { m: 'noche' }), atras: 1 });
    return [T.placa('mos', cuadro(T.B[0] + 2, y, T.B[2] - 2, Math.max(y + 26, T.B[3] - 1)), -a * C - w * S - 0.2, 0.25, 'madera', { atras: 18 }),
      T.M.poli('cj', [...base, ...base.map(p => [p[0], p[1], p[2] + h])], undefined, { m: 'carton', caras: [r.map(i => i + n), [3, 2, 1, 0], ...r.map(i => [i, (i + 1) % n, (i + 1) % n + n, i + n])], atras: 8 }),
      T.M.lamina('ct', [en(0, 0.45, 1.004), en(1, 0.45, 1.004), en(1, 0.55, 1.004), en(0, 0.55, 1.004)], undefined, { m: 'queso', a: 1, a0: 1, borde: 0, atras: 6 }), T.M.lamina('cf', [en(1.003, 0.45, 1), en(1.003, 0.55, 1), en(1.003, 0.55, 0.75), en(1.003, 0.45, 0.75)], undefined, { m: 'queso', a: 1, a0: 1, borde: 0, atras: 6 }),
      v('al', en(0, 0, 0), en(1, 0, 0)), v('aa', en(1, 0, 0), en(1, 1, 0)), v('ah', en(0, 0, 0), en(0, 0, 1))];
  };

  // Hasta dónde sube la tapa en la pantalla: el rótulo del volumen va encima, sin pisarla.
  const tapa = q => { const K = typeof module === 'object' && module.exports ? require('../../nucleo/kit/kit.js') : globalThis.Kit, g = K.piezas['alg-caja'].geometria(q.datos, q.estado || {}), P = g.P; return P.si[1] - (g.A * Math.cos(24 * PI / 180) + g.L * Math.sin(24 * PI / 180)) * g.s * 0.56 - 18; };

  // ---------- las cenefas ----------
  const cenefa = T => T.grupo.flatMap(p => {
    if (!rect(p)) return T.trazo(p); const b = bordes(p), k = T.clave(p, 'ce'), c = tinta(p.relleno);
    if (p.relleno && p.raya) return [T.placa(k, cuadro(b[0] + 0.3, b[1] + 0.3, b[2] - 0.3, b[3] - 0.3), 0.03, 0.2, color(c) ? undefined : 'losa', { c: color(c), atras: 6 })];
    if (p.relleno) return [T.vara(k, [b[0], (b[1] + b[3]) / 2], [b[2], (b[1] + b[3]) / 2], 0.05, c, null, 0.08, { atras: 2 })];
    return [T.hilo(k, [...puntas(p), puntas(p)[0]], tinta(p.raya), { g: 3, h: 0.24, atras: 1 })];
  });

  const DE = {
    'alg-reales': {
      termometros: { f: T => [T.placa('mu', cuadro(T.B[0] + 2, T.B[1] + 1, T.B[2] - 2, T.B[3]), -0.5, -0.3, 'pared', { atras: 20 }), ...termometros(T)], ve: { pie: true, vuelca: 0.1 }, mueve: p => (p.ancla === 'end' ? [-5, 0] : null) },
      ficha: {
        f: T => { const [f, r, cinta] = T.grupo.filter(rect), a = bordes(f), b = bordes(r), ch = T.grupo.find(p => p.t === 'circulo'), c = cinta && bordes(cinta);
          return [mostrador(T, b[3], -0.7), T.placa('co', cuadro(a[0] - 22, a[1] - 8, a[2] + 22, a[3] + 4), -0.62, -0.5, 'yute', { atras: 18 }), ...marco(T, 'cm', [a[0] - 22, a[1] - 8, a[2] + 22, a[3] + 4], 4, -0.64, -0.4, 'madera', { atras: 17 }), T.placa('fi', cuadro(...a), -0.5, -0.45, 'cartulina', { atras: 14 }), T.M.esfera('ch', T.F(ch.x, ch.y, -0.38), 0.13, undefined, { m: 'teja', atras: 9 }), T.placa('re', cuadro(...b), -0.3, 0, 'madera', { atras: 9 }),
            ...T.grupo.filter(recta2).map(p => raya(T, p, puntas(p)[0][1] < 100 ? -0.44 : 0.02, { atras: 7 })), ...(c ? [T.placa('ci', cuadro(...c), 0.0, 0.07, undefined, { c: 'o', atras: 3 })] : [])]; },
        ve: { pie: true, vuelca: 0.12 },
      },
      letreros: {
        f: T => { const y = T.B[3] - 1, out = [T.vara('p0', [9, 20], [9, y], 0.1, 't', 'madera', -0.12, { atras: 12 }), T.vara('p1', [311, 20], [311, y], 0.1, 't', 'madera', -0.12, { atras: 12 }), piso(T, y - 3, 'losa', 0.7)];
          T.grupo.forEach(p => { if (recta2(p)) { const [a, b] = puntas(p); if (Math.abs(a[1] - b[1]) < 1) out.push(T.vara('ba', a, b, 0.09, 't', 'hierro', -0.05, { atras: 11 })); else out.push(raya(T, p, -0.05, { m: 'yute', g: 2.4, atras: 10 })); } else if (rect(p)) { const b = bordes(p), k = T.clave(p, 'le'), c = color(tinta(p.raya)); out.push(T.placa(k, cuadro(...b), -0.14, 0, 'cartulina', { atras: 9 }), ...marco(T, `${k}m`, [b[0] + 3, b[1] + 3, b[2] - 3, b[3] - 3], 3, -0.16, 0.05, c ? undefined : 'tabla', { c, atras: 8 })); } });
          return out; },
        ve: { pie: true, vuelca: 0.12 },
      },
      balanza: { f: peso, ve: { pie: true, vuelca: 0.16 } },
      cinta: {
        f: T => T.grupo.flatMap(p => { if (rect(p)) return [T.placa('ci', cuadro(...bordes(p)), 0.03, 0.09, 'queso', { atras: 9 })]; if (cerrado(p)) return [T.placa('te', p.L[0].pts, 0.03, 0.12, undefined, { c: 'o', atras: 7 })]; return [raya(T, p, p.guion ? 0.14 : 0.1, { atras: p.guion ? 1 : 6 })]; }),
        ve: { suelo: 'madera', vuelca: 0.78, h: 0.16 },
      },
    },
    'alg-limites': {
      // El ascensor de verdad tiene fondo: la cabina se mete hacia atrás y las cajas van en su piso.
      ascensor: {
        f: T => {
          const [m, ca, ind, hi, hd, pl, bo, ...cj] = T.grupo.filter(rect), M0 = bordes(m), C = bordes(ca), B = T.B, D = -1.5, y = C[3];
          return [piso(T, y, 'losa', 1.5), T.placa('fo', cuadro(...C), D - 0.05, D, 'acero', { atras: 19 }), T.placa('pi', cuadro(C[0], y - 1.5, C[2], y), D, 0, 'tabla', { atras: 18 }), T.placa('li', cuadro(C[0], C[1], C[0] + 1.5, y), D, 0, 'acero', { atras: 17 }), T.placa('ld', cuadro(C[2] - 1.5, C[1], C[2], y), D, 0, 'acero', { atras: 17 }),
            ...[[B[0] + 4, B[1] + 1, M0[0], y], [M0[2], B[1] + 1, B[2] - 4, y], [M0[0], B[1] + 1, M0[2], M0[1]]].map((b, i) => T.placa(`pa${i}`, cuadro(...b), -0.3, -0.05, 'pared', { atras: 12, sinFilo: true })), ...[[M0[0], M0[1], C[0], y], [C[2], M0[1], M0[2], y], [C[0], M0[1], C[2], C[1]]].map((b, i) => T.placa(`ma${i}`, cuadro(...b), -0.3, 0.06, 'hierro', { atras: 9, sinFilo: true })),
            ...[hi, hd].map((p, i) => T.placa(`ho${i}`, cuadro(...bordes(p)), -0.3, -0.2, 'plastico', { atras: 10 })), T.placa('in', cuadro(...bordes(ind)), -0.05, 0.06, 'noche', { atras: 6 }), T.placa('bo', cuadro(...bordes(bo)), -0.05, 0.05, 'acero', { atras: 6 }), T.placa('pl', cuadro(bordes(pl)[0] - 8, bordes(pl)[1] - 3, bordes(pl)[2] + 8, bordes(pl)[3] + 3), -0.4, -0.34, 'cartulina', { atras: 8 }),
            ...cj.flatMap((p, i) => { const b = bordes(p); return [T.placa(`cj${i}`, cuadro(...b), -1.2, -0.5, 'carton', { atras: 13 }), T.placa(`cc${i}`, cuadro((b[0] + b[2]) / 2 - 2, b[1], (b[0] + b[2]) / 2 + 2, b[3]), -1.2, -0.49, 'queso', { atras: 12, sinFilo: true })]; }),
            ...T.grupo.filter(p => p.t === 'circulo').map(p => disco(T, T.clave(p, 'bt'), p.x, p.y, p.r, 0.04, 0.1, 'papel', { atras: 4 })), ...T.grupo.filter(p => p.t === 'trazo' && !p.L[0].rect && p.relleno && !p.raya).map((p, i) => T.placa(`fl${i}`, p.L[0].pts, 0.08, 0.13, i ? 'noche' : 'tiza', { atras: 3, sinFilo: true }))];
        },
        ve: { pie: true, vuelca: 0.14 },
      },
      estatura: {
        f: T => { const [po, cu] = T.grupo.filter(rect), b = bordes(po), h = T.grupo.find(p => p.t === 'circulo'), L = T.grupo.filter(recta2), suelo = L.find(p => Math.abs(puntas(p)[0][0] - puntas(p)[1][0]) > 200), y = puntas(suelo)[0][1], u = L.filter(p => tinta(p.raya) === 'i');
          return [piso(T, y, 'pasto'), T.placa('po', cuadro(b[0], b[1], b[2], y), -0.25, 0, 'madera', { atras: 10 }), ...L.filter(p => p !== suelo && p.w < 1.5 && !p.guion).map(p => raya(T, p, 0.02, { atras: 8 })), ...u.map((p, i) => { const [a, z] = puntas(p); return T.placa(`ma${i}`, cuadro(a[0], a[1] - 2, z[0], a[1] + 2), -0.05, 0.14, undefined, { c: 'i', atras: 4 }); }),
            cabeza(T, h, 0.05), T.placa('cu', cuadro(...bordes(cu)), -0.2, 0.2, 'tela', { atras: 4 }), ...palitos(T, L.filter(p => p !== suelo && p.w < 2.5 && tinta(p.raya) === 't'), 0.05), ...L.filter(p => p.guion).map(p => raya(T, p, 0.1, { op: 0.9, g: 2, atras: 1 }))]; },
        ve: { pie: true, vuelca: 0.12 },
      },
      pelota: {
        f: T => { const g = T.grupo, pa = bordes(g.find(rect)), L = g.filter(recta2), suelo = L.find(p => p.w > 2.1 && Math.abs(puntas(p)[0][0] - puntas(p)[1][0]) > 200), y = puntas(suelo)[0][1], bo = g.find(p => p.t === 'circulo' && tinta(p.raya) === 'f'), ca = g.find(p => p.t === 'circulo' && p !== bo);
          return [piso(T, y, 'losa'), T.placa('pa', cuadro(pa[0], pa[1], pa[2], y), -0.9, 0.5, 'ladrillo', { atras: 12 }), ...L.filter(p => p.w < 1).map(p => raya(T, p, 0.51, { atras: 10, op: 0.6 })), ...L.filter(p => p.guion).map(p => raya(T, p, 0.05, { op: 1, g: 3, atras: 5 })), T.placa('mq', cuadro(pa[0] - 0.4, bo.y - 2, pa[2], bo.y + 2), -0.9, 0.54, undefined, { c: 'i', atras: 6 }),
            ...g.filter(p => p.t === 'trazo' && p.guion && !recta2(p)).map(p => T.hilo('ca', p.L.flatMap(s => s.pts), 't', { g: 1.8, guion: [4, 5], h: 0.05, atras: 4 })), ...g.filter(p => p.t === 'trazo' && p.relleno && !p.raya && !p.L[0].rect).map((p, i) => T.placa(`fl${i}`, p.L[0].pts, 0.02, 0.1, 'noche', { atras: 3, sinFilo: true })),
            T.M.esfera('bo', T.F(bo.x, bo.y, 0.05), bo.r * T.U, 'f', { atras: 0 }), cabeza(T, ca, 0.05), ...palitos(T, L.filter(p => p !== suelo && !p.guion), 0.05)]; },
        ve: { pie: true, vuelca: 0.12 },
      },
      // La lámina con sus esquinas marcadas y, al lado, la caja que sale de ella, a la misma escala.
      caja: {
        f: T => {
          const R = T.grupo.filter(rect), l = bordes(R[0]), q = bordes(R[1]), e = q[2] - q[0], w = l[2] - l[0] - 2 * e, a = l[3] - l[1] - 2 * e, cx = 254, cy = 128, H = e * T.U, x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - a / 2, y1 = cy + a / 2, g = 2;
          return [T.placa('la', cuadro(...l), 0.03, 0.08, 'carton', { atras: 9 }), ...R.slice(1).flatMap((p, i) => [T.placa(`es${i}`, cuadro(...bordes(p)), 0.08, 0.1, undefined, { c: 'f', atras: 6 })]), ...T.grupo.filter(p => recta2(p) && puntas(p)[0][0] < 195).map(p => raya(T, p, p.guion ? 0.11 : 0.06, { atras: 5, ...(p.guion ? { op: 0.8, g: 1.6 } : { g: 2 }) })),
            T.placa('fo', cuadro(x0, y0, x1, y1), 0.02, 0.06, 'carton', { atras: 12 }), T.placa('w0', cuadro(x0, y0, x1, y0 + g), 0.02, H, 'carton', { atras: 11 }), T.placa('w1', cuadro(x0, y0, x0 + g, y1), 0.02, H, 'carton', { atras: 9 }), T.placa('w2', cuadro(x1 - g, y0, x1, y1), 0.02, H, 'carton', { atras: 9 }), T.placa('w3', cuadro(x0, y1 - g, x1, y1), 0.02, H, 'carton', { atras: 6 })];
        },
        ve: { suelo: 'madera', vuelca: 0.66, h: 0.12 }, mueve: (p, d) => (/^8/.test(d) ? [-8, 0] : /^10/.test(d) ? [0, 6] : null),
      },
      recibo: {
        f: T => { const R = T.grupo.filter(rect), re = T.grupo.find(cerrado), L = T.grupo.filter(recta2), n = R.length; return [...R.map((p, i) => T.placa(`vo${i}`, cuadro(...bordes(p)), 0.02 + i * 0.07, 0.02 + (i + 1) * 0.07, 'papel', { atras: 14 - i })), T.hilo('vl', puntas(L[0]).map(p => [p[0], p[1] + 14]), 't', { g: 3, h: n * 0.07 + 0.03, atras: 3 }), T.hilo('vm', puntas(L[0]).map(p => [p[0], p[1] + 24]), 't', { g: 1.4, op: 0.5, h: n * 0.07 + 0.03, atras: 3 }), T.placa('re', re.L[0].pts, 0.02, 0.07, 'papel', { atras: 9 }), raya(T, L[1], 0.09, { atras: 5 })]; },
        ve: { suelo: 'madera', vuelca: 0.76, h: 0.12 },
      },
    },
    'alg-absoluto': {
      termometro: { f: T => [T.placa('mu', cuadro(T.B[0] + 2, T.B[1] + 1, T.B[2] - 2, T.B[3]), -0.5, -0.3, 'pared', { atras: 20 }), ...termometros(T)], ve: { pie: true, vuelca: 0.1, lados: 26 } },
      // La avenida con su paradero: los dos micros van a la misma distancia, uno a cada lado.
      paradero: {
        f: T => {
          const R = T.grupo.filter(rect), pi = bordes(R[0]), se = bordes(R[1]), mi = T.grupo.filter(p => cerrado(p) && p.guion).map(p => T.caja(p.L[0].pts)), y = pi[1], out = [T.placa('pi', cuadro(pi[0], y, pi[2], y + 5), -1.7, 1.4, 'pista', { atras: 18 }), T.placa('ve', cuadro(pi[0], y - 3, pi[2], y + 5), -2.5, -1.7, 'losa', { atras: 19 })];
          for (let x = pi[0] + 12; x < pi[2] - 14; x += 26) out.push(T.placa(`ln${Math.round(x)}`, cuadro(x, y - 0.6, x + 13, y), 0.55, 0.7, 'tiza', { atras: 15, sinFilo: true }));
          mi.forEach((b, i) => out.push(...T.pon(`mi${i}`, (b[0] + b[2]) / 2, y, T.O.combi('c', [0, 0, 0], 62 * T.U), [1, 0], -0.4).map(c => Object.assign(c, { atras: (c.atras || 0) + 4 }))));
          out.push(T.vara('ps', [160, y], [160, se[3]], 0.08, 't', 'hierro', -0.1, { atras: 6 }), T.placa('se', cuadro(se[0] - 13, se[1] - 2, se[2] + 13, se[3] + 2), -0.16, -0.02, 'cartulina', { atras: 4 }), ...marco(T, 'sm', [se[0] - 13, se[1] - 2, se[2] + 13, se[3] + 2], 2, -0.18, 0.02, undefined, { c: 'i', atras: 3 }));
          T.grupo.filter(p => recta2(p) && tinta(p.raya) === 'i').forEach(p => { const [a, b] = puntas(p); out.push(T.hilo(T.clave(p, 'co'), [[a[0], a[1] - 30], [b[0], b[1] - 30]], 'i', { g: 3.4, h: 1.42, atras: 1 })); });
          return out;
        },
        ve: { pie: true, vuelca: 0.2 }, mueve: (p, d) => (/ m$/.test(d) && p.y > 170 ? [0, 5] : null),
      },
      balanza: { f: peso, ve: { pie: true, vuelca: 0.16 } },
      loseta: {
        f: T => { const [pi, ...l] = T.grupo.filter(rect); return [T.placa('ca', cuadro(...bordes(pi)), 0.01, 0.05, 'mojada', { atras: 14 }), ...l.flatMap((p, i) => { const b = bordes(p), m = p.w > 2; return [T.placa(`lo${i}`, cuadro(...b), 0.05, m ? 0.26 : 0.2, m ? 'losa' : 'piedra', { atras: 8 }), ...(m ? [T.hilo(`lb${i}`, [...cuadro(...b), [b[0], b[1]]], 't', { g: 3, h: 0.28, atras: 5 })] : [])]; }), ...T.grupo.filter(p => !rect(p)).flatMap(p => T.trazo(p))]; },
        ve: { suelo: 'tabla', vuelca: 0.76, h: 0.28 },
      },
      terreno: {
        f: T => { const c = T.grupo.find(p => cerrado(p) && p.guion), b = T.caja(c.L[0].pts), es = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; return [T.placa('te', c.L[0].pts, 0.01, 0.05, 'barro', { atras: 12 }), ...es.flatMap((p, i) => [T.M.vara(`es${i}`, T.F(p[0], p[1], 0), T.F(p[0], p[1], 0.6), 0.08, undefined, { m: 'madera', atras: 3 }), T.hilo(`cu${i}`, [p, es[(i + 1) % 4]], 't', { m: 'tiza', g: 2.6, h: 0.44, atras: 2 })]), ...T.pon('ca', 46, 136, T.O.casa('c', [0, 0, 0], 1.3), null, 0), ...T.grupo.filter(p => !rect(p) && !cerrado(p)).flatMap(p => T.trazo(p))]; },
        ve: { suelo: 'pasto', vuelca: 0.7, h: 0.2 },
      },
      // La varilla parada: su sombra es la tira oscura que llega a la circunferencia de tiza.
      sombras: {
        f: T => { const g = T.grupo, C = g.filter(p => p.t === 'circulo'), aro = C.reduce((a, b) => (b.r > a.r ? b : a)), so = g.filter(p => recta2(p) && p.w >= 4.5); return [T.hilo('ar', [...T.circulo(aro.x, aro.y, aro.r, aro.r, 60), T.circulo(aro.x, aro.y, aro.r, aro.r, 60)[0]], 't', { m: 'tiza', g: 4, h: 0.05, atras: 10 }), ...so.map((p, i) => T.cinta(`so${i}`, puntas(p), 7, 0.02, 0.045, 'noche', { atras: 8, op: 0.8, sinFilo: true })).flat(), ...C.filter(p => p.r < 5).map((p, i) => T.M.esfera(`pi${i}`, T.F(p.x, p.y, 0.1), 0.14, undefined, { m: 'piedra', atras: 4 })), T.M.vara('va', T.F(aro.x, aro.y, 0), T.F(aro.x, aro.y, 1.7), 0.09, undefined, { m: 'madera', atras: 1 }), ...g.filter(p => p.t === 'trazo' && !so.includes(p)).flatMap(p => T.trazo(p))]; },
        ve: { suelo: 'losa', vuelca: 0.74, h: 0.1 },
      },
    },
    'alg-sistema': {
      // Cada cosa de la boleta está ahí, parada en su renglón.
      boletas: {
        f: T => { const g = T.P.geometria(T.d), out = T.grupo.filter(p => cerrado(p) && T.caja(p.L[0].pts)[2] - T.caja(p.L[0].pts)[0] > 100).map((p, i) => T.placa(`bo${i}`, [...p.L[0].pts.slice(3), ...p.L[0].pts.slice(0, 3)], 0.02, 0.07, 'papel', { atras: 12 })); T.grupo.filter(p => recta2(p) && p.guion).forEach(p => out.push(raya(T, p, 0.09, { op: 0.7, atras: 9 })));
          g.cajas.forEach((c, i) => c.lineas.forEach((l, j) => { const x = c.x0 + 42, y = 78 + j * 26 - 1, k = `c${i}${j}`, co = color(l.color);
            if (l.cosa === 'jugo') out.push(T.M.globo(`${k}j`, T.F(x, y, 0.14), T.F(x, y, 0.4), 0.13, 0.16, co, { atras: 3 }), T.M.vara(`${k}p`, T.F(x + 1, y, 0.45), T.F(x + 5, y, 0.95), 0.035, undefined, { m: 'tiza', atras: 2 }));
            else if (l.cosa === 'sándwich') out.push(disco(T, `${k}b`, x, y - 4, 8, 0.08, 0.17, 'madera', { atras: 5 }), disco(T, `${k}r`, x, y - 4, 8.6, 0.17, 0.24, undefined, { c: co, atras: 4 }), disco(T, `${k}t`, x, y - 4, 7.6, 0.24, 0.38, 'queso', { atras: 3 }));
            else if (l.cosa === 'adulto' || l.cosa === 'niño') out.push(...ficha(T, k, x, y, l.cosa === 'adulto' ? 0.8 : 0.55, l.color)); })); return out; },
        ve: { suelo: 'madera', vuelca: 0.74, h: 0.12 },
      },
      pizarra: {
        f: T => { const R = T.grupo.filter(rect), b = bordes(R[0]), y = 197; return [piso(T, y, 'losa', 0.9), T.vara('pa', [70, 60], [56, y], 0.08, 't', 'madera', -0.6, { atras: 16 }), T.vara('pb', [250, 60], [264, y], 0.08, 't', 'madera', -0.6, { atras: 16 }), T.placa('pz', cuadro(b[0] + 3, b[1] + 3, b[2] - 3, b[3] - 3), -0.2, -0.08, 'papel', { atras: 12 }), ...marco(T, 'mz', [b[0] + 4, b[1] + 4, b[2] - 4, b[3] - 4], 6, -0.24, 0.02, 'madera', { atras: 10 }), T.placa('bj', cuadro(b[0] + 60, b[3] - 2, b[2] - 10, b[3] + 2), -0.1, 0.22, 'madera', { atras: 6 }), T.vara('pl', [262, 175], [286, 175], 0.09, 'i', null, 0.12, { atras: 2 })]; },
        ve: { pie: true, vuelca: 0.12 },
      },
      cuaderno: {
        f: T => { const b = bordes(T.grupo.find(rect)), ar = T.grupo.filter(p => p.t === 'circulo'); return [T.placa('ta', cuadro(b[0] - 1, b[1] - 3, b[2] + 4, b[3] + 4), 0, 0.06, 'teja', { atras: 18 }), T.placa('ho', cuadro(b[0] + 2, b[1], b[2], b[3]), 0.06, 0.14, 'papel', { atras: 16 }), ...ar.map((p, i) => T.M.linea(`ar${i}`, [[p.x + 3, p.y, 0.15], [p.x - 2, p.y - 1, 0.32], [p.x - 9, p.y, 0.26], [p.x - 10, p.y, 0.05]].map(z => T.F(...z)), undefined, { m: 'hierro', g: 3, halo: 0, atras: 4 })),
          ...T.grupo.filter(recta2).map(p => { const v = Math.abs(puntas(p)[0][0] - puntas(p)[1][0]) < 1; return T.hilo(T.clave(p, 're'), puntas(p), v ? 'r' : 't', { ...(v ? null : { m: 'sulfato' }), g: v ? 1.2 : 1, op: 0.55, h: 0.145, atras: 15 }); })]; },
        ve: { suelo: 'madera', vuelca: 0.8, h: 0.17 }, mueve: () => [0, -6],
      },
      alcancia: {
        f: T => { const C = T.grupo.filter(p => p.t === 'circulo' && p.relleno), t = bordes(T.grupo.find(rect)); return [T.placa('ta', cuadro(...t), 0.02, 0.07, 'cartulina', { atras: 12 }), ...C.flatMap((p, i) => { const c = color(tinta(p.raya)); return [disco(T, `mo${i}`, p.x, p.y, p.r, 0.02, 0.16, i === 1 ? 'bronce' : 'acero', { atras: 9 }), disco(T, `mi${i}`, p.x, p.y, p.r - 4, 0.16, 0.18, i === 2 ? 'bronce' : 'acero', { atras: 8 }), T.hilo(`mb${i}`, [...T.circulo(p.x, p.y, p.r - 1.6, p.r - 1.6, 40), T.circulo(p.x, p.y, p.r - 1.6, p.r - 1.6, 40)[0]], c, { g: 3.4, h: 0.19, atras: 5 })]; })]; },
        ve: { suelo: 'madera', vuelca: 0.76, h: 0.22 },
      },
      corral: {
        f: T => { const g = T.P.geometria(T.d, T.q.estado || {}), b = [g.x0, g.y0, g.x0 + g.w, g.y0 + g.h], q = cuadro(...b), po = T.grupo.filter(p => p.t === 'circulo'), cota = T.grupo.filter(p => p.t === 'trazo' && /^[oi]$/.test(tinta(p.raya) || '')); return [T.placa('ti', q, 0.01, 0.05, 'barro', { atras: 14 }), ...[0.16, 0.32, 0.48].map((h, i) => T.hilo(`ml${i}`, [...q, q[0]], 't', { m: 'acero', g: 1.8, h, atras: 5 })), ...po.map((p, i) => T.M.vara(`po${i}`, T.F(p.x, p.y, 0), T.F(p.x, p.y, 0.58), 0.065, undefined, { m: 'madera', atras: 3 })), ...cota.flatMap(p => T.trazo(p))]; },
        ve: { suelo: 'pasto', vuelca: 0.7, h: 0.16 }, mueve: (p, d) => (/^y/.test(d) ? [6, 0] : null),
      },
    },
    'alg-cenefa': { cenefa: { f: cenefa, ve: { suelo: 'piedra', vuelca: 0.8, h: 0.22 } } },
    'alg-caja': { caja: { f: carton, ve: { pie: true, vuelca: 0.34 }, mueve: (p, d, L, q) => (/^largo/.test(d) ? [0, 6] : /^volumen/.test(d) ? [0, tapa(q) - p.y] : null) } },
  };
  return DE;
});
