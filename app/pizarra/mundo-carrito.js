/* El mercado de Rosa en la pizarra: el piso, el carrito, las fuerzas y la energía en cuadraditos de 10 J. Lo usan las dos lecciones de Rosa; los números salen del motor. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra); if (n) module.exports = api; else root.MundoCarrito = api; })(typeof self !== 'undefined' ? self : this, function (K) {
'use strict';
const { flecha, trazo, texto, cota, p, T, gente, via } = K, E = .34, PISO = 22, M = 14, X0 = 34, Q = 3.2, CX = 152, CA = 4.6;
/** Por dónde va la punta de adelante del carrito cuando ya avanzó x metros. */
const X = x => X0 + M * x, num = x => String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−');
const saco = (x, y, c, alto) => p(`M${x - 9.5} ${y}q-2.5 ${-alto * .6} 1 ${-alto}q8 -4 17 0q3.5 ${alto * .4} 1 ${alto}z`, c, 1.4) + p(`M${x - 8.5} ${y - alto + .5}q3 -5 5.5 -4q3 -3.5 6 -.5q3.5 -.5 5.5 4.5z`, 'var(--papa)', 1.1) + `<path d="M${x - 4} ${y - alto * .55}h8" stroke="${T}" stroke-width=".9" opacity=".5"/>`;
const rueda = x => `<circle cx="${x}" cy="-5.5" r="5.5" fill="var(--rueda)" stroke="${T}" stroke-width="1.2"/><circle cx="${x}" cy="-5.5" r="2" fill="var(--metal)"/>`;
const carro = doble => `<g transform="scale(${E})">${via([[-39, -13], [-45, -38], [-48, -38]], 'var(--metal2)', 3)}${saco(-30, -14, 'var(--costal2)', 20)}${saco(-11, -14, 'var(--costal)', 20)}${doble ? saco(-30, -36, 'var(--costal)', 17) + saco(-11, -36, 'var(--costal2)', 17) : ''}<rect x="-41" y="-14.5" width="41" height="4.5" rx="1.5" fill="var(--metal)" stroke="${T}" stroke-width="1.4"/>${rueda(-32)}${rueda(-9)}</g>`;
const ROSA = `<g transform="scale(${E})">${gente({ inc: 8, m1: [25, -38], m2: [24, -38], ropa: 'var(--rosa)', ropa2: 'var(--rosa2)', mandil: 'var(--mandil)', trenza: 1, sombrero: 'var(--paja)' })}</g>`, BETO = `<g transform="scale(${-E} ${E})">${gente({ inc: 2, m1: [18, -33], m2: [10, -31], ropa: 'var(--beto)', ropa2: 'var(--beto2)', gorra: 'var(--gorra)', feliz: .8 })}</g>`;

/** o: { m, F, d, f (cuánto frena), n (newton por centímetro), doble } — en cada metro entran F/10 cuadraditos y se van f/10. */
function mundo(o) {
  const ent = o.F / 10, sal = o.f / 10, neto = ent - sal, P = o.m * 10, N = o.n, alto = o.doble ? 18.5 : 12.4, x = V => X(V.x) + (V.ent || 0);
  const pila = (V, i) => [x(V) - 7 + (i % neto - (neto - 1) / 2) * Q, PISO + alto + 1.8 + Math.floor(i / neto) * Q], piso = (k, j) => { const c = Math.min(2, sal); return [X(k - .5) - 5 + (j % c - (c - 1) / 2) * Q, PISO - 2.8 - Math.floor(j / c) * Q]; };
  /** Los cuadraditos del metro k: los primeros se quedan en el carrito y los demás se los lleva el rozamiento, al piso. */
  const metro = k => (i, V) => { const q = Math.min(1, V['q' + k]), base = (k - 1) * neto; if (i >= neto) { const j = i - neto, a = [x(V) - 7 + (j % 3 - 1) * Q, PISO + alto + 1.8 + (k + Math.floor(j / 3)) * Q], b = piso(k, j); return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + Math.sin(Math.PI * q) * 3, q > .08 ? 'i' : 'o']; } return [...pila(V, base + i), V['z' + k] * neto > i ? 'e' : 'o']; };
  const bota = V => { const w = Math.abs(Math.sin(V.x * Math.PI * 2)); return w; }, quien = V => Math.min(V.x, o.d);
  const piezas = {
    piso: trazo([[[2, PISO], [144, PISO]]], 't', .8), metros: trazo(Array.from({ length: o.d + 1 }, (_, k) => [[X(k), PISO - 1.6], [X(k), PISO + 1.6]]), 't', .8),
    beto: { tipo: 'imagen', w: 12, h: 27, svg: BETO, en: V => [143 + (V.b || 0), PISO, 0] }, rosa: { tipo: 'imagen', w: 13, h: 27, svg: ROSA, en: V => [X(quien(V)) - 24 + (V.ent || 0), PISO + bota(V) * .7 * (V.x < o.d ? 1 : 0), 0] },
    carro: { tipo: 'imagen', w: 16, dx: -8, h: o.doble ? 20 : 13, svg: carro(o.doble), en: V => [x(V), PISO, 0] },
    // Las fuerzas, a la misma escala, pegadas al carrito
    F: trazo(V => flecha([x(V) + 1, PISO + 6], o.F * N, 0, 3), 'o', 1.2), nF: texto(`${num(o.F)} N`, V => x(V) + o.F * N + 3.4, PISO + 4.5, 'o', 4.7),
    roz: trazo(V => flecha([x(V) - 1, PISO - 2], -o.f * N, 0, 1.7), 'i', 1.1), frena: texto('frena', V => x(V) + 1.5, PISO - 7, 'i', 4.1), nroz: texto(`${num(o.f)} N`, V => x(V) + 15.5, PISO - 7, 'i', 4.1),
    peso: trazo(V => flecha([x(V) - 7, PISO + 7], 0, -P * N, 3.6), 'h', 1.2), nm: texto(`${num(o.m)} kg × 10`, V => x(V) - 9.4, 13.4, 'h', 4.1, { fin: 1 }), np: texto(`${num(P)} N`, V => x(V) - 11, 6, 'h', 4.4, { fin: 1 }),
    normal: trazo(V => flecha([x(V) - 10.5, PISO], 0, P * N, 3.6), 'n', 1.2), nn: texto(`normal: ${num(P)} N`, V => x(V) - 6, PISO + P * N - 3, 'n', 4.4),
  };
  for (let k = 1; k <= o.d; k++) { piezas['g' + k] = { tipo: 'granos', n: ent, q: Q, tinta: 'o', en: metro(k) }; piezas['r' + k] = texto(`−${num(o.f)} J`, X(k - .5) - 14, PISO - (sal > 2 ? 13.4 : 10), 'i', 4.05); piezas['j' + k] = texto(`${num(k * neto * 10)} J`, V => x(V) + 2.5, PISO + 19, 'e', 4.8); }
  const V0 = { ent: 0, b: 0, x: 0, l: 0 }; for (let k = 1; k <= o.d; k++) { V0['q' + k] = 0; V0['z' + k] = 0; }
  const toma = V => [x(V) + 1, PISO + 9], tomaBeto = V => [Math.min(141, 143 + V.b - 2), PISO + 17], arriba = k => V => { const q = pila(V, (k - 1) * neto); return [q[0] + neto * Q + 2 * Math.sin(V['z' + k] * 9), q[1] + V['z' + k] * 3]; };
  /** Un metro más, entero: avanza, entran unos, se van otros y lo que queda se vuelve energía de movimiento. Con «junto», todo en un solo empujón: para cuando ya se vio despacio. */
  const avanza = (k, a = {}) => a.junto ? [K.SIEMBRA('g' + k, a.mueve, undefined, { rapidez: 2.6 }), K.MUEVE({ x: k, ['q' + k]: 1, ['z' + k]: 1 }, toma, undefined, a.dura || 1), ...(k > 1 ? [K.BORRA(['j' + (k - 1)], undefined, { rapidez: 1.8 })] : []), K.ESCRIBE('j' + k, a.lleva, undefined, { rapidez: 1.6 }), K.ESCRIBE('r' + k, undefined, undefined, { rapidez: 2.4 })] : [K.MUEVE({ x: k }, toma, a.mueve, a.dura || 1), ...(k > 1 ? [K.BORRA(['j' + (k - 1)])] : []), K.SIEMBRA('g' + k, a.entran, undefined, { rapidez: 1.5 }), K.MUEVE({ ['q' + k]: 1 }, V => metro(k)(ent - 1, V), a.van, .75), K.ESCRIBE('r' + k, undefined, undefined, { rapidez: 1.8 }), K.MUEVE({ ['z' + k]: 1 }, arriba(k), undefined, .4), K.ESCRIBE('j' + k, a.lleva, undefined, { rapidez: 1.3 })];
  const llega = V => [Math.min(136, x(V) + 1), PISO + 9];      // cuando entra, lo jala desde el borde
  return { piezas, V0, llega, pila, piso, x, toma, tomaBeto, avanza, alto, neto, ent, sal, P };
}
/** Un cuadrado de l por l, hecho de cuadraditos: la rapidez por sí misma. Crece por la esquina. */
const LQ = 4.2, GX = 203, GY = 33, cuadrado = { tipo: 'granos', n: 25, q: LQ - .4, tinta: 'e', en: (i, V) => { const s = Math.floor(Math.sqrt(i)), j = i - s * s, [a, b] = j <= s ? [s, j] : [j - s - 1, s]; return s < V.l - .4 ? [GX + (a + .5) * LQ, GY + (b + .5) * LQ, 'e'] : null; } }, esquina = V => [GX + V.l * LQ, GY + V.l * LQ];
return { mundo, X, PISO, M, X0, CX, CA, Q, num, cuadrado, esquina, GX, GY, LQ };
});
