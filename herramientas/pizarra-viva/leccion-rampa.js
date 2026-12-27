/* «El cajón en la rampa», para que Tilo lo haga en la pizarra. Aquí solo hay datos: qué hay en el dibujo y qué hace en cada frase.
   Las frases, la voz y los números son los del ejercicio ya grabado; los números se comprueban contra el motor (leccion-rampa.test.js). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../nucleo/letra-de-mano.js') : root.LetraDeMano); if (n) module.exports = api; else root.LeccionRampa = api; })(typeof self !== 'undefined' ? self : this, function (Letra) {
'use strict';
const W = 236, H = 90, PISO = 15;
// ---------- La rampa: 5 partes de 14,2 cm; un metro son 26 cm; un newton, 0,155 cm ----------
const LR = 71, S0 = 13, M = 26, N = .155, A0 = 36.87, CEN = [46.4, PISO + LR / 2 * .6], PESO = 200;
const eje = V => { const a = V.ang * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
/** El punto que está a s centímetros de la punta de arriba, y a `alto` por encima de la tabla. Se vence por el medio, como un sube y baja. */
const en = (V, s, alto = 0) => { const [c, z] = eje(V); return [CEN[0] + (LR / 2 - s) * c - alto * z, CEN[1] + (LR / 2 - s) * z + alto * c]; };
const caja = V => en(V, S0 + V.x * M, 5.6), suma = (p, dx, dy) => [p[0] + dx, p[1] + dy];
const flecha = (p, dx, dy, pu = 4.2) => { const l = Math.hypot(dx, dy); if (l < 1.5) return [[p, suma(p, dx || .01, dy)]]; const u = [dx / l, dy / l], q = suma(p, dx, dy), k = Math.min(pu, l * .6), a = (s) => [q[0] - u[0] * k - s * u[1] * k * .62, q[1] - u[1] * k + s * u[0] * k * .62]; return [[p, q], [a(1), q, a(-1)]]; };
const rayitas = (a, b, k = 7) => { const r = []; for (let i = 0; i < k; i++) r.push([[a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k], [a[0] + (b[0] - a[0]) * (i + .5) / k, a[1] + (b[1] - a[1]) * (i + .5) / k]]); return r; };
const cortes = (a, b, k, w = 2.6) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), r = []; for (let i = 1; i < k; i++) { const q = [a[0] + d[0] * i / k, a[1] + d[1] * i / k]; r.push([[q[0] - d[1] / l * w, q[1] + d[0] / l * w], [q[0] + d[1] / l * w, q[1] - d[0] / l * w]]); } return r; };
const arco = (c, r, a, b, k = 12) => [Array.from({ length: k + 1 }, (_, i) => { const g = (a + (b - a) * i / k) * Math.PI / 180; return [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)]; })];
const peso = () => [0, -PESO * N], jala = V => { const [c, z] = eje(V), f = PESO * z * N; return [-c * f, -z * f]; }, aprieta = V => { const [c, z] = eje(V), f = PESO * c * N; return [z * f, -c * f]; };
const texto = (t, x, y, tinta, alto = 6, mas) => Object.assign({ tipo: 'texto', t, x, y, tinta, alto }, mas), trazo = (de, tinta, g, mas) => Object.assign({ tipo: 'trazo', de, tinta, g }, mas);

// ---------- Los recortes de papel: el camión, Beto y el cajón. En centímetros, con y hacia abajo desde su base ----------
const T = 'var(--trazo)', p = (d, f, w = .55, m = '') => `<path d="${d}" fill="${f}" stroke="${T}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${m}/>`;
const CUB = 42.6;                               // la tolva queda a la altura de la punta de la rampa
const rueda = x => `<circle cx="${x}" cy="-9" r="9" fill="var(--rueda)" stroke="${T}" stroke-width=".6"/><circle cx="${x}" cy="-9" r="3.8" fill="var(--metal)" stroke="${T}" stroke-width=".4"/>`;
const camion = `<g transform="translate(-33 0)">${p('M0 -42.6H46V-12H0Z', 'var(--puesto)')}${p('M0 -42.6H46V-38.8H0Z', 'var(--metal2)')}${[22, 30, 38, 45].map(x => p(`M${x} -42.6V-64`, 'none', 1.5)).join('')}${p('M20.5 -64.500H46V-60H20.500ZM20.5 -55.500H46V-51H20.500Z', 'var(--papa)', .5)}${p('M46 -12V-58Q46 -62 50 -62H56Q59 -62 60.4 -58L64 -40Q66 -38 66 -34V-12Z', 'var(--toldo2)')}${p('M50 -57H55.600Q56.6 -57 57 -56L60 -41H50Z', 'var(--brillo)', .45)}${p('M50 -36V-16M53 -32H56', 'none', .5)}${p('M62 -24H66V-19H62Z', 'var(--luz)', .4)}${p('M-1 -12H67V-8.500H-1Z', 'var(--metal2)', .5)}${rueda(17)}${rueda(55)}</g>`;
const cajon = `${p('M-5.6 -11.200H5.600V0H-5.600Z', 'var(--costal2)', .7)}<path d="M-5.6 -7.500H5.600M-5.6 -3.700H5.600M-3.4 -11.200V0M3.4 -11.200V0" stroke="${T}" stroke-width=".42" opacity=".6"/>`;
const beto = (() => { const PI = 'var(--piel)', via = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; return `<g transform="scale(-.36 .36)">${via('M2 -56L-8 -46L11 -31', 'var(--beto2)', 6)}<circle cx="11" cy="-31" r="3.4" fill="${PI}"/>${via('M0 -33L-3 -18L-5 -3', 'var(--pant2)', 7.5)}${via('M0 -33L4 -18L5 -3', 'var(--pant)', 7.5)}<path d="M-9 0q0 -5 5 -5q7 1 8 5zM1 0q0 -5 5 -5q7 1 8 5z" fill="var(--zapato)"/>${p('M-4 -56Q4 -61 11 -55L8 -30Q0 -27 -8 -30Z', 'var(--beto)', 1.5)}${via('M5 -55L6.5 -62', PI, 6)}<circle cx="7.5" cy="-69" r="8.6" fill="${PI}" stroke="${T}" stroke-width="1.3"/><path d="M-1 -68A8.6 8.6 0 0 1 13 -75Q5 -73 3.5 -66Z" fill="var(--pelo)"/>${p('M-1 -72a8.7 8.7 0 0 1 17 -1h5q1 2 -1 2.500z', 'var(--gorra)', 1)}<circle cx="12" cy="-69" r="1.3" fill="${T}"/>${via('M10.5 -64.500q2 2.4 4 .2', T, 1.1)}${via('M4 -55L14 -43L24 -36', 'var(--beto)', 6.6)}<circle cx="24" cy="-36" r="3.4" fill="${PI}"/></g>`; })();

// ---------- La energía en cuadraditos de 10 J ----------
const Q = 3.8, pila = (V, i) => { const c = caja(V); return [c[0] + (i % 4 - 1.5) * Q, c[1] + 8.4 + Math.floor(i / 4) * Q]; };
const alPiso = (k, j) => { const c = en({ ang: A0 }, S0 + (k - .5) * M, -7); return [c[0] + (j % 2 - .5) * Q, c[1] + (.5 - (j >> 1)) * Q]; };
/** De 12, los 4 de arriba se los lleva el rozamiento (q) y los otros 8 se vuelven energía cinética (z). */
const reparte = (k, base) => (i, V) => { const q = V['q' + k], z = V['z' + k]; if (i >= 8) { const a = pila(V, base + i), b = alPiso(k, i - 8), u = Math.min(1, q); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * 2, u > .08 ? 'i' : 'o']; } return [...pila(V, base + i), z * 8 > i ? 'e' : 'o']; };

// ---------- La cuenta: seis renglones a la derecha ----------
const CX = 152, REN = [77, 63, 49.5, 36, 22.5, 9], ren = (t, i, tinta, mas) => texto(t, CX, REN[i], tinta, 6.4, mas), ancho = (t, k = 6.4) => Letra.escribe(t, { alto: k }).ancho + 3.2 * k / 10 + 1;
const FR = '0,25 × 160 =', xf = CX + ancho(FR), VQ = 'v =', xv = CX + ancho(VQ, 7.4);
// Los tres casos del final: plano, de bajada y de subida.
const caso = (y, g) => { const z = Math.sin(g * Math.PI / 180), c = Math.cos(g * Math.PI / 180), a = [CX, y], b = [CX + 24 * c, y + 24 * z], m = [a[0] + 12 * c - 3 * z, a[1] + 12 * z + 3 * c], e = (u, v) => [m[0] + u * c - v * z, m[1] + u * z + v * c]; return [[a, b], [e(-3, -3), e(3, -3), e(3, 3), e(-3, 3), e(-3, -3)]]; };
const pesito = (y, g) => { const z = Math.sin(g * Math.PI / 180), c = Math.cos(g * Math.PI / 180); return flecha([CX + 12 * c - 3 * z, y + 12 * z + 3 * c], 0, -10, 3); };
const Y3 = [60, 38, 17];

const def = {
  w: W, h: H, sitios: [[146, 118], [999, 246]],
  // cam: por dónde va el camión · sub: el cajón, de la tolva a la rampa · ang: la rampa · x: metros resbalados · b: Beto, de la tolva al suelo
  inicio: { cam: 147, sub: 0, ang: A0, x: 0, b: 0, q1: 0, z1: 0, q2: 0, z2: 0 },
  hay: ['camion', 'beto', 'cajon'],
  piezas: {
    camion: { tipo: 'imagen', w: 66, h: 65, svg: camion, en: V => [V.cam + 33, PISO, 0] },
    beto: { tipo: 'imagen', w: 14, h: 28, svg: beto, en: V => { const u = V.b, a = [V.cam + 10, PISO + CUB], b = [5.5, PISO]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(Math.PI * Math.min(1, u)) * 8, 0]; } },
    piso: trazo([[[2, PISO], [104, PISO]]], 't', .8),
    rampa: trazo(V => [[en(V, 0, -1.3), en(V, LR, -1.3)]], 'm', 2.5, { dice: 'La rampa' }),
    cajon: { tipo: 'imagen', w: 11.2, h: 11.2, svg: cajon, en: V => { const u = V.sub, a = [V.cam + 32, PISO + CUB], b = en(V, S0 + V.x * M, 0), g = Math.sin(Math.PI * Math.min(1, u)) * 9; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + g, V.ang * u]; } },
    arco: trazo(V => arco(en(V, LR), 9.5, 0, V.ang), 't', .7), t37: texto(V => `${Math.round(V.ang)}°`, V => en(V, LR)[0] + 11.2, V => en(V, LR)[1] + 1.8 - 9 * (1 - V.ang / A0), 't', 5.4),
    kg: texto('20 kg', 40, 72, 't', 6.4), cota: trazo(V => [[en(V, S0, 15), en(V, S0 + 2 * M, 15)], [en(V, S0, 13), en(V, S0, 17)], [en(V, S0 + 2 * M, 13), en(V, S0 + 2 * M, 17)]], 'o', .9), m2: texto('2 m', 22, 54, 'o', 6.4),
    // las fuerzas, todas a la misma escala
    peso: trazo(V => flecha(caja(V), ...peso()), 'h', 1.3), n200: texto('200 N', 41.5, 18, 'h', 5.6),
    jala: trazo(V => flecha(caja(V), ...jala(V)), 'o', 1.3), tjala: texto('jala', 31, 50, 'o', 6), n120: texto('120 N', 24, 50, 'o', 6),
    aprieta: trazo(V => flecha(caja(V), ...aprieta(V)), 'n', 1.3), taprieta: texto('aprieta', 79.5, 30.5, 'n', 5.6, { halo: 1 }), n160: texto('160 N', 80, 30.5, 'n', 6, { halo: 1 }), n200b: texto('200 N', 81, 9, 'n', 6, { halo: 1 }),
    // la rampa cortada en cinco
    c5: trazo(V => cortes(en(V, 0, -1.3), en(V, LR, -1.3), 5, 2.4), 't', .8), x5: texto('5', 26, 32, 't', 7), l3: trazo([[[75, PISO], [75, PISO + 42.6]]], 'o', 1.2), x3: texto('3', 77.6, 19, 'o', 7, { halo: 1 }), l4: trazo([[[75, PISO], [18, PISO]]], 'n', 1.5), x4: texto('4', 46, 4.5, 'n', 7),
    // el triángulo de las flechas
    recto: trazo(V => { const s = S0; return [[en(V, s - 4, 0), en(V, s - 4, -4), en(V, s, -4)]]; }, 't', .7), a37: trazo(V => arco(caja(V), 13, -90, -90 + V.ang), 't', .7), g37: texto('37°', 62.7, 31.3, 't', 4.8),
    tri: trazo(V => { const c = caja(V), P = suma(c, ...peso()); return [...rayitas(suma(c, ...jala(V)), P), ...rayitas(suma(c, ...aprieta(V)), P, 5)]; }, 'h', .7),
    f5: trazo(V => cortes(caja(V), suma(caja(V), ...peso()), 5, 1.9), 'h', .7), y5: texto('5', 54.5, 33, 'h', 6), f3: trazo(V => cortes(caja(V), suma(caja(V), ...jala(V)), 3, 1.9), 'o', .7), y3: texto('3', 49, 53, 'o', 6), f4: trazo(V => cortes(caja(V), suma(caja(V), ...aprieta(V)), 4, 1.9), 'n', .7), y4: texto('4', 77, 42, 'n', 6, { halo: 1 }),
    roz: trazo(V => { const [c, z] = eje(V); return flecha(en(V, S0 + V.x * M - 5.6, 2.2), c * 40 * N, z * 40 * N, 3.4); }, 'i', 1.4), n40: texto('40 N', 60, 68, 'i', 6),
    // la cuenta de las fuerzas
    v: texto(VQ, CX, REN[0], 'h', 7.4), vq: texto('?', xv, REN[0], 'h', 7.4), v4: texto('4 m/s', xv, REN[0], 'h', 7.4),
    s7: ren('3 + 4 = 7', 1, 't'), no7: trazo([[[CX + 25, REN[1] - 1], [CX + 33.5, REN[1] + 7.5]]], 'h', 1.1), s25: ren('9 + 16 = 25', 2, 't'), s55: ren('5 × 5 = 25', 3, 't'),
    r1: ren('3 ÷ 5 = 0,6 ≈ sen 37°', 1, 'o', { letras: [0, 7] }), r1b: ren('3 ÷ 5 = 0,6 ≈ sen 37°', 1, 'o', { letras: [7, 14] }), r2: ren('0,6 × 200 N = 120 N', 2, 'o'), r3: ren('4 ÷ 5 = 0,8 ≈ cos 37°', 3, 'n', { letras: [0, 7] }), r3b: ren('4 ÷ 5 = 0,8 ≈ cos 37°', 3, 'n', { letras: [7, 14] }), r4: ren('0,8 × 200 N = 160 N', 4, 'n'),
    r5: ren(FR, 5, 'i'), rq: texto('?', xf, REN[5], 'h', 6.4), r40: texto('40 N', xf, REN[5], 'i', 6.4), r50: texto('50', xf, REN[5], 't', 6.4), r30: texto('30', xf, REN[5], 't', 6.4), tacha: trazo([[[xf - 1, REN[5] + 1], [xf + 10, REN[5] + 5.5]]], 'h', 1.1), r40b: texto('40 N', xf + 12, REN[5], 'i', 6.4),
    // la energía, metro a metro
    cua: { tipo: 'granos', n: 1, q: Q, tinta: 'e', en: () => [5, 80, 'e'] }, cual: texto('= 10 J', 10, 77.3, 't', 5.8),
    g1: { tipo: 'granos', n: 12, q: Q, tinta: 'o', en: reparte(1, 0) }, g2: { tipo: 'granos', n: 12, q: Q, tinta: 'o', en: reparte(2, 8) },
    j80: texto('80 J', V => caja(V)[0] + 11, V => caja(V)[1] + 9, 'e', 6.4), j160: texto('160 J', V => caja(V)[0] + 11, V => caja(V)[1] + 13, 'e', 6.4),
    e1: ren('peso 240 J', 1, 'o'), e2: ren('rozamiento −80 J', 2, 'i'), raya: trazo([[[CX, REN[3] + 9.8], [CX + 62, REN[3] + 9.8]]], 't', .8), e3: ren('neto 160 J', 3, 'e'),
    nor: trazo(V => { const [c, z] = eje(V); return flecha(en(V, S0 + V.x * M, 0), -z * 160 * N, c * 160 * N); }, 'n', 1.3), nre: trazo(V => { const s = S0 + V.x * M; return [[en(V, s - 4, 0), en(V, s - 4, 4), en(V, s, 4)]]; }, 't', .7), n0: texto('normal: 0 J', 2, 47, 'n', 5.6),
    e4: ren('10 · v · v = 160', 4, 't', { letras: [0, 2] }), e4b: ren('10 · v · v = 160', 4, 't', { letras: [2, 4] }), e4c: ren('10 · v · v = 160', 4, 't', { letras: [4, 6] }), e4d: ren('10 · v · v = 160', 4, 't', { letras: [6, 10] }), e5: ren('v · v = 16', 5, 't'),
    // de subida, y los tres casos
    sube: trazo(V => { const a = en(V, S0 + 1.7 * M, 15), b = en(V, S0 + .7 * M, 15); return flecha(a, b[0] - a[0], b[1] - a[1]); }, 't', 1.2), m120: texto('peso −120 J', 3, 74, 'h', 6), m40: texto('rozamiento −40 J', 3, 63.5, 'i', 6),
    c1: trazo(caso(Y3[0], 0), 't', .9), w1: trazo(pesito(Y3[0], 0), 'h', 1.2), k1: texto('0 J', 192, Y3[0], 'h', 6), c2: trazo(caso(Y3[1], 25), 't', .9), w2: trazo(pesito(Y3[1], 25), 'h', 1.2), k2: texto('+120 J', 192, Y3[1] + 3, 'h', 6), c3: trazo(caso(Y3[2], 25), 't', .9), w3: trazo(pesito(Y3[2], 25), 'h', 1.2), k3: texto('−120 J', 192, Y3[2] + 3, 'h', 6),
    alto: trazo(rayitas([CX + 24.5, Y3[2]], [CX + 24.5, Y3[2] + 10], 4), 'e', .9), pot: texto('energía potencial', CX, 3.5, 'e', 5.6),
    roz3: trazo([...flecha([CX + 1, Y3[0] - 2.6], 9, 0, 2.6), ...flecha([CX + 1, Y3[1] - 2.6], 8.2, 3.8, 2.6), ...flecha([CX + 12, Y3[2] + 1.9], -8.2, -3.8, 2.6)], 'i', 1),
  },
};

// ---------- Lo que hace en cada frase. `en` y `hasta` son palabras que dice; si no van, sigue apenas termina lo anterior ----------
const empuja = V => [V.cam + 67, PISO + 34], tomaCajon = V => { const q = def.piezas.cajon.en(V); return V.sub < 1 && V.sub > 0 ? [q[0] + 4, q[1] + 10] : [q[0] + 3.5, q[1] + 9]; }, punta = V => en(V, .5, 1), tomaBeto = V => { const q = def.piezas.beto.en(V); return [q[0] + 2, q[1] + 17]; };
const ESCRIBE = (que, en, hasta, mas) => Object.assign({ haz: 'escribe', que }, en === undefined ? {} : { en }, hasta ? { hasta } : {}, mas), DIBUJA = (que, en, hasta, mas) => Object.assign(ESCRIBE(que, en, hasta, mas), { haz: 'dibuja' }), BORRA = (que, en, mas) => Object.assign({ haz: 'borra', que }, en === undefined ? {} : { en }, mas), TOCA = (p, en, dura, mas) => Object.assign({ haz: 'toca', p, en, dura }, mas);
const CUENTA1 = ['r1', 'r1b', 'r2', 'r3', 'r3b', 'r4', 'r5', 'r40', 'r50', 'r30', 'tacha', 'r40b'], CUENTA2 = ['e1', 'e2', 'raya', 'e3', 'e4', 'e4b', 'e4c', 'e4d', 'e5'], FUERZAS = ['arco', 't37', 'peso', 'n200', 'jala', 'aprieta', 'n160', 'n120', 'roz', 'n40'], TRIANGULO = ['c5', 'x5', 'l3', 'x3', 'l4', 'x4', 'recto', 'a37', 'g37', 'tri', 'f5', 'y5', 'f3', 'y3', 'f4', 'y4', 'tjala', 'taprieta'];
const N160 = [CX + 56, REN[4] - 1.6], friccion = [DIBUJA('roz'), ESCRIBE('n40')], corrige = (mal, w) => [BORRA(['rq'], 0), ESCRIBE(mal, w), DIBUJA('tacha', w === 'cincuenta' ? 'pero' : 'el rozamiento'), TOCA(N160, 'ciento sesenta', .7), ESCRIBE('r40b', 'cuarenta'), ...friccion];
const final = [BORRA(['vq'], 0), ESCRIBE('v4', undefined, undefined, { rapidez: 1.1 })];
const frases = {
  k1: [{ haz: 'mueve', V: { cam: 76 }, agarra: empuja, en: 0, dura: 1.9 }, DIBUJA('rampa', 'rampa', 'madera'), DIBUJA('piso', undefined, undefined, { rapidez: 1.3 }), DIBUJA('arco', 'inclinada'), ESCRIBE('t37', 'treinta')],
  k2: [{ haz: 'mueve', V: { sub: 1 }, agarra: tomaCajon, en: 0, dura: .9 }, ESCRIBE('kg', 'veinte', 'kilogramos'), DIBUJA('cota', 'resbala', 'solo'), ESCRIBE('m2', 'dos metros', 'dos metros')],
  k3: [ESCRIBE('v', 0), ESCRIBE('vq')],
  l1: [BORRA(['kg', 'cota', 'm2'], 0), DIBUJA('peso', 'el peso')],
  l2: [{ haz: 'recorre', camino: V => [en(V, S0, 9), en(V, S0 + 2 * M, 9)], en: 'aquí', hasta: 'baja' }],
  l3: [ESCRIBE('n200', 'doscientos', 'niutons'), { haz: 'recorre', camino: V => [en(V, 4, 7), en(V, LR - 6, 7)], en: 'la rampa', hasta: 'inclinada' }, DIBUJA('jala', 'una parte'), ESCRIBE('tjala', 'jala', 'abajo'), DIBUJA('aprieta', 'y otra'), ESCRIBE('taprieta', 'aprieta')],
  l3b: [DIBUJA('c5', 'cinco', 'iguales'), ESCRIBE('x5'), DIBUJA('l3', 'sube', 'tres'), ESCRIBE('x3'), DIBUJA('l4', 'avanza', 'cuatro'), ESCRIBE('x4')],
  l3c: [DIBUJA('recto', 'ángulo', 'recto'), DIBUJA('a37', 'por eso', 'peso'), ESCRIBE('g37', 'treinta')],
  l3d: [DIBUJA('tri', 'triángulo', 'rampa', { rapidez: 1.2 }), DIBUJA('f5', 'si el', 'mide'), ESCRIBE('y5', 'cinco'), DIBUJA('f3', 'la que jala', 'mide#2'), ESCRIBE('y3', 'tres'), DIBUJA('f4', 'y la que', 'aprieta'), ESCRIBE('y4', 'cuatro')],
  l5c: [ESCRIBE('s7', 0, 'siete'), DIBUJA('no7', 'no'), ESCRIBE('s25', 'nueve', 'veinticinco'), ESCRIBE('s55', 'que es', 'por cinco'), BORRA(['s7', 'no7', 's25', 's55'], ['fin', .5], { ancho: 13, rapidez: 1.6 })],
  l4: [ESCRIBE('r1', 0, 'seis'), ESCRIBE('r1b', 'el seno', 'grados'), ESCRIBE('r2', 'cero#2', 'niutons')],
  l5: [ESCRIBE('r3', 0, 'ocho'), ESCRIBE('r3b', 'el coseno', 'coseno'), ESCRIBE('r4', 'cero#2', 'niutons')],
  '~limpia': [BORRA(TRIANGULO, 0, { caja: [24, 3, 101, 57], ancho: 15, rapidez: 2 }), ESCRIBE('n120', undefined, undefined, { rapidez: 1.2 }), ESCRIBE('n160', undefined, undefined, { rapidez: 1.2 })],
  l5b: [TOCA([CX + 34, REN[1] + 2], 'valores', .9), TOCA([CX + 34, REN[3] + 2], 'aproximados', .9)],
  l5d: [TOCA(punta, 'la rampa', .8), TOCA([88, 29], 'la parte', .8)],
  smas: [BORRA(['n120', 'n160'], 0, { rapidez: 1.2 })], smenos: [BORRA(['n120', 'n160'], 0)], sigual: [BORRA(['n120', 'n160'], 0)], sns: [BORRA(['n120', 'n160'], 0, { rapidez: 1.2 })],
  l6: [{ haz: 'mueve', V: { ang: 0 }, agarra: punta, en: 0, hasta: 'grados', dura: 2.2 }, ESCRIBE('n200b', 'doscientos', 'niutons')],
  l7: [BORRA(['n200b'], 0), { haz: 'mueve', V: { ang: A0 }, agarra: punta, en: 'volvamos', dura: 1.7 }, ESCRIBE('n160', 'ciento', 'niutons')],
  l8: [ESCRIBE('r5', 'cero', 'parte'), ESCRIBE('rq', 'cuánto')],
  l40: [BORRA(['rq'], 0), ESCRIBE('r40', 'cuarenta'), TOCA(N160, 'ciento sesenta', .7), DIBUJA('roz', 'cuarta'), ESCRIBE('n40', 'cuarenta#2')],
  l50: corrige('r50', 'cincuenta'), l30: corrige('r30', 'treinta'),
  lns: [TOCA(N160, 'aprieta', .7), BORRA(['rq'], 'ciento'), ESCRIBE('r40', 'cuarenta', 'niutons'), ...friccion],
  '~energia': [BORRA(CUENTA1, 0, { ancho: 18, rapidez: 2.2, caja: [CX, 8, CX + 78, 70] }), BORRA([...FUERZAS], undefined, { ancho: 17, rapidez: 2.2, caja: [24, 18, 100, 74] }), { haz: 'siembra', que: 'cua' }, ESCRIBE('cual', undefined, undefined, { rapidez: 1.3 })],
  m1: [{ haz: 'mueve', V: { x: 1 }, agarra: tomaCajon, en: 0, dura: 1.150 }, { haz: 'siembra', que: 'g1', en: 'ciento', hasta: 'yuls' }, { haz: 'mueve', V: { q1: 1 }, agarra: V => def.piezas.g1.en(9, V), en: 'rozamiento', dura: 1.1 }, { haz: 'mueve', V: { z1: 1 }, agarra: V => { const q = pila(V, 0); return [q[0] + 5.5 + 4 * Math.sin(V.z1 * 9), q[1] + V.z1 * 4]; }, en: 'quedan', dura: .5 }, ESCRIBE('j80', 'ochenta')],
  m2: [{ haz: 'mueve', V: { x: 2 }, agarra: tomaCajon, en: 0, dura: 1.050 }, BORRA(['j80']), { haz: 'siembra', que: 'g2' }, { haz: 'mueve', V: { q2: 1 }, agarra: V => def.piezas.g2.en(9, V), dura: .9 }, { haz: 'mueve', V: { z2: 1 }, agarra: V => { const q = pila(V, 8); return [q[0] + 5.5 + 4 * Math.sin(V.z2 * 9), q[1] + V.z2 * 4]; }, dura: .45 }, ESCRIBE('j160', 'ciento')],
  m3: [ESCRIBE('e1', 'peso', 'cuarenta', { rapidez: 1.3 }), ESCRIBE('e2', 'rozamiento', 'ochenta', { rapidez: 1.3 }), DIBUJA('raya'), ESCRIBE('e3', 'neto', 'yuls', { rapidez: 1.2 })],
  m4: [DIBUJA('nor', 'la otra', 'normal'), DIBUJA('nre', 'ángulo', 'recto'), ESCRIBE('n0', 'su trabajo')],
  n1: [ESCRIBE('e4', 'diez'), ESCRIBE('e4b', 'por la', 'rapidez'), ESCRIBE('e4c', 'por la#2', 'rapidez#2'), ESCRIBE('e4d', 'da', 'sesenta')],
  n4: [ESCRIBE('e5', 'dieciséis', 'cuatro#2'), ...final], n16: [ESCRIBE('e5', 0, 'misma'), ...final], n49: [TOCA([CX + 30, REN[1] - 1], 'doscientos', .7), TOCA([CX + 30, REN[3] - 1], 'ciento', .6), ESCRIBE('e5', 'llega'), ...final], nns: [ESCRIBE('e5', 'dieciséis', 'cuatro#2'), ...final],
  '~sube': [BORRA(['cua', 'cual', 'g1', 'g2', 'j160', 'nor', 'nre', 'n0'], 0, { ancho: 17, rapidez: 2.2, caja: [2, 16, 66, 84] }), { haz: 'mueve', V: { x: 0 }, agarra: tomaCajon, dura: 1.3 }, { haz: 'corre', V: t => ({ x: Math.min(2, .5 * 4 * t * t) }), dura: 1, agarra: tomaCajon, luego: {} }],
  p1: [TOCA([xv + 12, REN[0] - 1.5], 'cuatro', .9), { haz: 'mueve', V: { b: 1 }, agarra: tomaBeto, en: 'beto', dura: 1.7 }],
  p2: [{ haz: 'mueve', V: { x: 1 }, agarra: V => { const q = en(V, S0 + V.x * M + 6, 6); return q; }, en: 'subirlo', dura: 1.8 }, DIBUJA('sube'), ESCRIBE('m120', 'el peso', 'yuls'), ESCRIBE('m40', 'el rozamiento', 'cuarenta')],
  '~casos': [BORRA(CUENTA2, 0, { ancho: 18, rapidez: 2.2, caja: [CX, 8, CX + 76, 70] })],
  p3: [DIBUJA('c1', 'el mismo'), DIBUJA('w1', 'peso'), ESCRIBE('k1', 'plano', 'trabajo'), DIBUJA('c2', 'de bajada'), DIBUJA('w2'), ESCRIBE('k2', undefined, undefined, { rapidez: 1.3 }), DIBUJA('c3', 'de subida'), DIBUJA('w3'), ESCRIBE('k3', undefined, undefined, { rapidez: 1.3 })],
  p3b: [DIBUJA('alto', 'guardada', 'altura'), ESCRIBE('pot', 'energía', 'potencial')],
  p4: [DIBUJA('roz3', 'al resbalar', 'rozamiento')],
};

return { def, frases, en, caja, PESO, A0 };
});
