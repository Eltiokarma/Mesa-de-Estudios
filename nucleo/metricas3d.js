/*
 * Escenas 3D de Relaciones métricas (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «Cinco lugares
 * con triángulos» (geometria.relaciones-metricas) en lo que dibuja la pieza «geo-metricas-3d» y en lo que miden su
 * lectura y sus retos (regla 1). Sin DOM: en el navegador es window.Metricas3D y en Node, require('./metricas3d.js').
 *
 *   escena({ caso, m, n, t }) → { datos, caso, … }   m y n: los dos tramos que se eligen (metros); t de 0 a 1
 *     'pozas'   catetos c = AB = m y a = BC = n: el agua de las dos pozas cuadradas llena la de la hipotenusa (b² = c² + a²)
 *     'techo'   proyecciones AH = m y HC = n: el pendolón mide h, con h² = m · n
 *     'cuarto'  piso de m por n y pared de 3 m: dos Pitágoras seguidos dan la diagonal del cuarto
 *     'faro'    un mundo en miniatura: faro PA = m y diámetro AB = n; la vista que roza el mar mide PT, con PT² = PA · PB
 *     'bola'    dos varillas que se cruzan en P dentro de una bola de vidrio: PA · PB = PC · PD, en cualquier dirección
 *
 * Coordenadas en metros: x a la derecha, y hacia arriba, z hacia el que mira. `datos` trae cuerpos simples:
 *   cajas { en, tam, mat, giro (grados, eje y), giroZ, arriba (vector), op, tapa (normal: se esconde si la cámara está de ese lado) }
 *   cilindros { en, r, r2 (radio de arriba), alto, mat, arriba, op }   bolas { en, r, mat, op }   aros { en, r, grosor, mat }
 *   prisma { puntos: [[x, z]…], y, alto, mat }   lineas { id, de, a, color | mat, grosor, sobre }   rotulos { en, texto, color }
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Metricas3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['pozas', 'techo', 'cuarto', 'faro', 'bola'];
  const ALTO_CUARTO = 3;
  // Los tramos que se eligen: de 1 a 8 m. Con 8 como tope no salen las medidas de las predicciones (4 y 9; 4 y 12).
  const TRAMO = { min: 1, max: 8 };
  const f = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace('-', '−').replace('.', ',');
  const ig = x => (Math.abs(Math.round(x * 100) / 100 - x) < 1e-9 ? ' = ' : ' ≈ ');
  const med = (nombre, x) => `${nombre}${ig(x)}${f(x)} m`;
  const mez = (p, q, s) => p.map((x, i) => x + (q[i] - x) * s);
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const suave = x => { const s = lim(x, 0, 1); return s * s * (3 - 2 * s); };
  const rot = (en, texto, color) => ({ en, texto, color: color || null });
  const lin = (id, de, a, color, grosor, extra) => Object.assign({ id, de, a, color: color || null, grosor: grosor || 1, sobre: true }, extra || {});
  const palo = (id, de, a, mat, grosor) => ({ id, de, a, mat, grosor: grosor || 1, sobre: false });

  // ---------- 1. Tres pozas cuadradas alrededor de un jardín con esquina recta ----------
  function pozas(m, n, t) {
    const b = Math.hypot(m, n), hondo = 0.17 * b, g = 0.018 * b, nivel = suave((t - 0.12) / 0.7);
    const cajas = [], cilindros = [], bolas = [];
    // Cada poza: fondo, cuatro muros y el agua. `lleno` va de 0 (vacía) a 1 (hasta el borde).
    const poza = (cx, cz, lado, giro, lleno) => {
      const a = giro * Math.PI / 180, en = (x, y, z) => [cx + x * Math.cos(a) + z * Math.sin(a), y, cz - x * Math.sin(a) + z * Math.cos(a)];
      cajas.push({ en: en(0, g / 2, 0), tam: [lado, g, lado], giro, mat: 'losa' });
      for (const s of [-1, 1]) {
        cajas.push({ en: en(s * (lado / 2 - g / 2), hondo / 2, 0), tam: [g, hondo, lado], giro, mat: 'muro' });
        cajas.push({ en: en(0, hondo / 2, s * (lado / 2 - g / 2)), tam: [lado, hondo, g], giro, mat: 'muro' });
      }
      const alto = Math.max(1e-3, (hondo * 0.94 - g) * lleno);
      cajas.push({ en: en(0, g + alto / 2, 0), tam: [lado - 2 * g, alto, lado - 2 * g], giro, mat: 'agua', op: 0.82, agua: lleno });
    };
    const cb = [(m + n) / 2, -(m + n) / 2];
    poza(m / 2, m / 2, m, 0, 1 - nivel); poza(-n / 2, -n / 2, n, 0, 1 - nivel); poza(cb[0], cb[1], b, -Math.atan2(n, m) * 180 / Math.PI, nivel);
    const cen = [(m + n + (m - n)) / 4, -(m + n) / 4];
    const R = 1.12 * b;
    cilindros.push({ en: [cen[0], -0.03 * b, cen[1]], r: R * 1.12, r2: R * 1.12, alto: 0.05 * b, mat: 'pasto' });
    // Un arbusto en el jardín del medio: su esquina B es recta.
    const r = Math.min(m, n) * 0.17;
    cilindros.push({ en: [m * 0.27, hondo * 0.5 + r * 0.2, -n * 0.27], r: r * 0.16, r2: r * 0.12, alto: hondo, mat: 'tronco' });
    bolas.push({ en: [m * 0.27, hondo + r * 0.8, -n * 0.27], r, mat: 'hoja' });
    const y = hondo * 1.03, A = [m, y, 0], B = [0, y, 0], C = [0, y, -n], e = 0.13 * Math.min(m, n);
    return {
      cajas, cilindros, bolas, prisma: { puntos: [[0, 0], [m, 0], [0, -n]], y: 0, alto: hondo * 0.55, mat: 'tierra' },
      lineas: [lin('c', A, B, 'c-o', 1.5), lin('a', B, C, 'c-i', 1.5), lin('b', A, C, null, 1.5),
        lin('r1', [e, y, 0], [e, y, -e], 'c-h', 0.6), lin('r2', [e, y, -e], [0, y, -e], 'c-h', 0.6)],
      rotulos: [rot([m / 2, y, m * 0.55], `c² = ${f(m * m)}`, 'c-o'), rot([-n * 0.55, y, -n / 2], `a² = ${f(n * n)}`, 'c-i'), rot([cb[0], y, cb[1]], `b² = ${f(b * b)}`)],
      centro: [cen[0], 0, cen[1]], radio: R, vista: { giro: -18, inclinacion: 48 },
      b, nivel, volumenes: [m * m * (1 - nivel), n * n * (1 - nivel), b * b * nivel],
      alt: `Tres pozas cuadradas de igual hondura sobre los lados de un jardín con esquina recta. Las de ${f(m)} m y ${f(n)} m de lado se vacían en la tercera y la llenan justo: ${f(m * m)} + ${f(n * n)} = ${f(b * b)}. Su lado: ${med('b', b)}.`,
    };
  }

  // ---------- 2. El techo con cumbrera en ángulo recto ----------
  function techo(m, n, t) {
    const h = Math.sqrt(m * n), s = m + n, w = 0.3 * s, L = 0.62 * s, zf = L / 2;
    const A = z => [-m, w, z], B = z => [0, w + h, z], C = z => [n, w, z], H = z => [0, w, z], cx = (n - m) / 2, cy = (w + h) / 2;
    const c = Math.hypot(m, h), a = Math.hypot(n, h), g = 0.02 * s, gr = v => v * 180 / Math.PI;
    const cajas = [
      { en: [cx, w / 2, -zf + g], tam: [s * 0.94, w, g], mat: 'pared', tapa: [0, 0, -1] },
      { en: [-m + s * 0.03, w / 2, 0], tam: [g, w, L * 0.96], mat: 'pared', tapa: [-1, 0, 0] }, { en: [n - s * 0.03, w / 2, 0], tam: [g, w, L * 0.96], mat: 'pared', tapa: [1, 0, 0] },
      { en: [-m + s * 0.17, w / 2, zf - g], tam: [s * 0.28, w, g], mat: 'pared', tapa: [0, 0, 1] }, { en: [n - s * 0.17, w / 2, zf - g], tam: [s * 0.28, w, g], mat: 'pared', tapa: [0, 0, 1] },
      { en: [cx, w * 0.42, zf - g * 1.4], tam: [s * 0.16, w * 0.84, g], mat: 'puerta', tapa: [0, 0, 1] },
      // Las dos aguas del techo: planchas traslúcidas, para que se vea la madera que las sostiene.
      { en: [-m / 2 - g * h / c, w + h / 2 + g * m / c, -g], tam: [c, g * 0.8, L * 0.94], giroZ: gr(Math.atan2(h, m)), mat: 'teja', op: 0.45 },
      { en: [n / 2 + g * h / a, w + h / 2 + g * n / a, -g], tam: [a, g * 0.8, L * 0.94], giroZ: -gr(Math.atan2(h, n)), mat: 'teja', op: 0.45 },
    ];
    const lineas = [], e = 0.05 * s;
    for (const [i, z] of [zf, 0, -zf].entries()) {
      lineas.push(palo(`ab${i}`, A(z), B(z), 'madera', 1.5), palo(`bc${i}`, B(z), C(z), 'madera', 1.5));
      if (i) lineas.push(palo(`ac${i}`, A(z), C(z), 'madera', 1.3), palo(`bh${i}`, B(z), H(z), 'madera', 1.1));
    }
    const ub = [-m / c, -h / c], vb = [n / a, -h / a], P = (u, v) => [ub[0] * u + vb[0] * v, w + h + ub[1] * u + vb[1] * v, zf];
    lineas.push(lin('m', A(zf), H(zf), 'c-o', 1.7), lin('n', H(zf), C(zf), 'c-i', 1.7), lin('h', B(zf), H(zf), null, 1.5),
      lin('r1', P(e, 0), P(e, e), 'c-h', 0.6), lin('r2', P(e, e), P(0, e), 'c-h', 0.6), lin('r3', [e, w, zf], [e, w + e, zf], 'c-h', 0.6), lin('r4', [e, w + e, zf], [0, w + e, zf], 'c-h', 0.6));
    const baja = suave((t - 0.1) / 0.7), rp = 0.022 * s, xa = n + s * 0.2;
    return {
      cajas, lineas, bolas: [{ en: mez(B(zf + rp), H(zf + rp), baja), r: rp, mat: 'plomo' }, { en: [xa, w * 1.05, -zf * 0.6], r: s * 0.12, mat: 'hoja' }, { en: [xa - s * 0.05, w * 1.45, -zf * 0.7], r: s * 0.09, mat: 'hoja' }],
      cilindros: [{ en: [cx, -0.015 * s, 0], r: s * 0.82, r2: s * 0.82, alto: 0.03 * s, mat: 'pasto' }, { en: [xa, w * 0.4, -zf * 0.6], r: s * 0.022, r2: s * 0.018, alto: w * 0.8, mat: 'tronco' }],
      rotulos: [rot([-m / 2, w - 0.045 * s, zf], `m = ${f(m)} m`, 'c-o'), rot([n / 2, w - 0.045 * s, zf], `n = ${f(n)} m`, 'c-i'), rot([0, w + h * 0.55, zf], med('h', h))],
      centro: [cx, cy, 0], radio: s * 0.74, vista: { giro: -24, inclinacion: 13 }, h,
      alt: `Un techo de dos aguas con ángulo recto en la cumbrera. El pendolón parte el tirante en ${f(m)} m y ${f(n)} m, y mide ${med('h', h)}: h² = ${f(m)} · ${f(n)} = ${f(m * n)}.`,
    };
  }

  // ---------- 3. El cuarto y su diagonal ----------
  function cuarto(m, n, t) {
    const H = ALTO_CUARTO, p = Math.hypot(m, n), d = Math.hypot(p, H), g = 0.05, x0 = -m / 2, z0 = n / 2;
    // Ancho m a lo largo de x; largo n hacia el fondo. El hilo va de la esquina E (piso, adelante) a la opuesta del techo.
    const E = [x0, 0.02, z0], F = [x0 + m, 0.02, z0], G = [x0 + m, 0.02, z0 - n], T = [x0 + m, H, z0 - n];
    const s1 = suave((t - 0.05) / 0.3), s2 = suave((t - 0.42) / 0.38), cama = [Math.min(1, m * 0.42), 0.35, Math.min(1.9, n * 0.6)];
    const cajas = [{ en: [0, -g, 0], tam: [m + 2 * g, 2 * g, n + 2 * g], mat: 'parquet' },
      { en: [0, H / 2, -n / 2 - g], tam: [m, H, g], mat: 'pared', tapa: [0, 0, -1] }, { en: [0, H / 2, n / 2 + g], tam: [m, H, g], mat: 'pared', tapa: [0, 0, 1] },
      { en: [-m / 2 - g, H / 2, 0], tam: [g, H, n], mat: 'pared', tapa: [-1, 0, 0] }, { en: [m / 2 + g, H / 2, 0], tam: [g, H, n], mat: 'pared', tapa: [1, 0, 0] },
      { en: [-m / 2 + cama[0] / 2 + 0.05, 0.2, -n / 2 + cama[2] / 2 + 0.05], tam: cama, mat: 'tronco' },
      { en: [-m / 2 + cama[0] / 2 + 0.05, 0.43, -n / 2 + cama[2] / 2 + 0.05], tam: [cama[0] * 0.96, 0.14, cama[2] * 0.96], mat: 'manta' },
      { en: [-m / 2 + cama[0] / 2 + 0.05, 0.55, -n / 2 + 0.28], tam: [cama[0] * 0.7, 0.13, 0.32], mat: 'almohada' },
      { en: [-m / 2 - g * 0.4, 1.7, 0], tam: [g, 1, Math.min(1.2, n * 0.4)], mat: 'cielo', tapa: [-1, 0, 0] },
      { en: [m * 0.1, 1.75, -n / 2 - g * 0.4], tam: [Math.min(0.9, m * 0.3), 0.6, g], mat: 'cuadro', tapa: [0, 0, -1] }];
    const esq = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b], i) => palo(`e${i}`, [a * m / 2, 0, b * n / 2], [a * m / 2, H, b * n / 2], 'arista', 0.5));
    const techo_ = [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]].map(([a, b], i) => palo(`t${i}`, [a[0] * m / 2, H, a[1] * n / 2], [b[0] * m / 2, H, b[1] * n / 2], 'arista', 0.5));
    return {
      cajas, cilindros: [], bolas: [{ en: s2 > 0 ? mez(E, T, s2) : mez(E, G, s1), r: 0.022 * d, mat: 'plomo' }],
      lineas: esq.concat(techo_, [lin('m', E, F, 'c-o', 1.6), lin('n', F, G, 'c-i', 1.6), lin('H', G, T, 'c-gris', 1.4), lin('p', E, mez(E, G, s1), 'c-gris', 1.2), lin('d', E, mez(E, T, s2), null, 1.8)]),
      rotulos: [rot([0, 0, z0 + 0.03 * d], `${f(m)} m`, 'c-o'), rot([m / 2 + 0.03 * d, 0, 0], `${f(n)} m`, 'c-i'), rot([m / 2, H / 2, -n / 2], `${H} m`), rot(mez(E, T, 0.55), med('d', d))],
      centro: [0, H / 2, 0], radio: d / 2 + 0.35, vista: { giro: -32, inclinacion: 24 }, p, d,
      alt: `Un cuarto de ${f(m)} m por ${f(n)} m y ${H} m de alto. En el piso, la diagonal al cuadrado es ${f(m * m)} + ${f(n * n)} = ${f(p * p)}; con la pared, d² = ${f(p * p)} + 9 = ${f(d * d)}: ${med('d', d)}.`,
    };
  }

  // ---------- 4. El faro en un mundo en miniatura ----------
  function faro(m, n, t) {
    const r = n / 2, PB = m + n, PT = Math.sqrt(m * PB), O = [0, -r, 0], co = r / (r + m), se = Math.sqrt(1 - co * co), fi = 2 * Math.PI * t - 0.6;
    const u = [se * Math.cos(fi), co, se * Math.sin(fi)], T = [r * u[0], -r + r * u[1], r * u[2]], P = [0, m, 0], s = m + n, a = Math.min(0.13 * m, 0.16 * r), x = 0.012 * s;
    const cilindros = [], q = Math.min(0.05 * s, 0.22 * r), fr = 5;
    for (let i = 0; i < fr; i++) { const r1 = a * (1.25 - 0.1 * i), alto = m * 0.88 / fr; cilindros.push({ en: [0, alto * (i + 0.5), 0], r: r1, r2: r1 - 0.1 * a, alto, mat: i % 2 ? 'franja' : 'cal' }); }
    cilindros.push({ en: [0, m * 0.89, 0], r: a, r2: a, alto: m * 0.02, mat: 'franja' }, { en: [0, m * 0.95, 0], r: a * 0.6, r2: a * 0.6, alto: m * 0.1, mat: 'luz' }, { en: [0, m + a * 0.35, 0], r: a * 0.85, r2: 0, alto: a * 0.7, mat: 'franja' });
    const en = k => T.map((v, i) => v + u[i] * k);
    // La isla del faro y el barco en T, derecho sobre el mar curvo.
    cilindros.push({ en: en(q * 0.18), r: q * 0.3, r2: q * 0.6, alto: q * 0.36, mat: 'franja', arriba: u }, { en: en(q * 0.85), r: q * 0.5, r2: 0, alto: q * 0.95, mat: 'cal', arriba: u });
    return {
      cajas: [], cilindros, bolas: [{ en: O, r, mat: 'mar', planeta: true }, { en: [0, -r * 0.115, 0], r: r * 0.16, mat: 'pasto' }], aros: [{ en: [0, T[1], 0], r: r * se, grosor: 0.006 * s, mat: 'espuma' }],
      lineas: [lin('PA', [-x, m, 0], [-x, 0, 0], 'c-o', 1.7), lin('PB', [x, m, 0], [x, -n, 0], 'c-i', 1.2), lin('PT', P, T, null, 1.4), lin('OT', O, T, 'c-gris', 0.6)],
      rotulos: [rot([-0.05 * s, m * 0.5, 0], `PA = ${f(m)} m`, 'c-o'), rot([x, -n - 0.08 * s, 0], `PB = ${f(PB)} m`, 'c-i'), rot(mez(P, T, 0.62), med('PT', PT))],
      centro: [0, (m - n) / 2, 0], radio: s / 2 * 1.12, vista: { giro: -12, inclinacion: 16 }, PT, PB, T, P, O, r,
      alt: `Un faro de ${f(m)} m en un mundo en miniatura de ${f(n)} m de diámetro. Desde arriba, la vista roza el mar en T: PT² = PA · PB = ${f(m)} · ${f(PB)} = ${f(m * PB)}, así que ${med('PT', PT)} en todas las direcciones.`,
    };
  }

  // ---------- 5. La bola de vidrio y dos varillas ----------
  function bola(m, n, t) {
    const R = (m + n) / 2, ox = (n - m) / 2, w = 2 * Math.PI * t, fi = Math.PI / 2 + 0.95 * Math.sin(w) + 0.25;
    const be = 0.6 + 0.9 * Math.sin(w + 1), u = [Math.cos(fi), Math.sin(fi) * Math.cos(be), Math.sin(fi) * Math.sin(be)];
    const q = u[0] * ox, k = Math.sqrt(q * q + m * n), PC = q + k, PD = k - q, C = u.map(v => v * PC), D = u.map(v => -v * PD), O = [ox, 0, 0], y = -R;
    return {
      cajas: [{ en: [ox, y - 0.32 * R, 0], tam: [3 * R, 0.1 * R, 1.9 * R], mat: 'parquet' }, { en: [ox - 1.12 * R, y - 0.21 * R, -0.45 * R], tam: [0.5 * R, 0.12 * R, 0.7 * R], mat: 'manta' }, { en: [ox - 1.12 * R, y - 0.1 * R, -0.45 * R], tam: [0.42 * R, 0.1 * R, 0.62 * R], mat: 'cuadro', giro: 12 }],
      cilindros: [{ en: [ox, y - 0.13 * R, 0], r: 0.5 * R, r2: 0.36 * R, alto: 0.28 * R, mat: 'tronco' }],
      bolas: [{ en: O, r: R, mat: 'vidrio', op: 0.2 }, { en: [0, 0, 0], r: 0.045 * R, mat: 'plomo' }].concat([[-m, 0, 0], [n, 0, 0], C, D].map(en => ({ en, r: 0.035 * R, mat: 'acero' }))),
      aros: [{ en: O, r: R, grosor: 0.008 * R, mat: 'acero' }],
      lineas: [lin('PA', [0, 0, 0], [-m, 0, 0], 'c-o', 1.6), lin('PB', [0, 0, 0], [n, 0, 0], 'c-i', 1.6), lin('PC', [0, 0, 0], C, null, 1.4), lin('PD', [0, 0, 0], D, 'c-gris', 1.4)],
      rotulos: [rot([-m * 0.75, 0, 0], `PA = ${f(m)}`, 'c-o'), rot([n * 0.75, 0, 0], `PB = ${f(n)}`, 'c-i'), rot(C.map(v => v * 1.14), `PC${ig(PC)}${f(PC)}`), rot(D.map(v => v * 1.14), `PD${ig(PD)}${f(PD)}`)],
      centro: [ox, -0.14 * R, 0], radio: 1.3 * R, vista: { giro: -22, inclinacion: 18 }, PC, PD, C, D, O, R,
      alt: `Una bola de vidrio con dos varillas que se cruzan en P. En una, ${f(m)} · ${f(n)} = ${f(m * n)}; en la otra, que gira, PC${ig(PC)}${f(PC)} m y PD${ig(PD)}${f(PD)} m: el producto también es ${f(m * n)}.`,
    };
  }

  const DE = { pozas, techo, cuarto, faro, bola };
  function escena(v) {
    const caso = CASOS.includes(v.caso) ? v.caso : CASOS[0], m = v.m, n = v.n, t = v.t || 0, r = DE[caso](m, n, t);
    const { cajas, cilindros, bolas, aros, prisma, lineas, rotulos, centro, radio, vista, alt } = r;
    const datos = { escena: `metricas-${caso}`, caso, m, n, cajas, cilindros, bolas, aros: aros || [], prisma: prisma || null, lineas, rotulos, centro, escala: 2.2 / radio, vista, alt };
    return Object.assign({}, r, { caso, m, n, t, datos });
  }
  return { escena, CASOS, ALTO_CUARTO, TRAMO };
});
