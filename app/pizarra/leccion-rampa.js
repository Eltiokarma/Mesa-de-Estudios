/* «El cajón en la rampa», para que Tilo lo haga en la pizarra. Aquí solo hay datos: qué hay en el dibujo y qué hace en cada frase.
   Las frases, la voz y los números son los del ejercicio ya grabado; los números se comprueban contra el motor (leccion-rampa.test.js). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).rampa = api; })(typeof self !== 'undefined' ? self : this, function (K) {
'use strict';
const { suma, flecha, rayitas, cortes, arco, texto, trazo, franja, T, p, ESCRIBE, DIBUJA, BORRA, RESALTA, TOCA, CAMARA, NS } = K;
const W = 236, H = 90, PISO = 12;
// ---------- La rampa: 5 partes de 18 cm; un metro son 22 cm; un newton, 0,155 cm. El cajón va a media rampa, para que sus flechas y sus nombres tengan sitio ----------
const LR = 90, S0 = 39, M = 22, N = .155, A0 = 36.87, PX = 14, TX = PX + LR * .8, CEN = [PX + LR * .4, PISO + LR * .3], PESO = 200;
const eje = V => { const a = V.ang * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
/** El punto que está a s centímetros de la punta de arriba, y a `alto` por encima de la tabla. Se vence por el medio, como un sube y baja. */
const en = (V, s, alto = 0) => { const [c, z] = eje(V); return [CEN[0] + (LR / 2 - s) * c - alto * z, CEN[1] + (LR / 2 - s) * z + alto * c]; };
const caja = V => en(V, S0 + V.x * M, 6.2);
const peso = () => [0, -PESO * N], jala = V => { const [c, z] = eje(V), f = PESO * z * N; return [-c * f, -z * f]; }, aprieta = V => { const [c, z] = eje(V), f = PESO * c * N; return [z * f, -c * f]; };
// Los colores: h el peso · o lo que jala · n lo que aprieta · i el rozamiento · e la energía de movimiento · v la rapidez.

// ---------- Los recortes de papel: el camión, Beto y el cajón. En centímetros, con y hacia abajo desde su base ----------
const CUB = 54;                                 // la tolva queda a la altura de la punta de la rampa
const rueda = x => `<circle cx="${x}" cy="-9" r="9" fill="var(--rueda)" stroke="${T}" stroke-width=".6"/><circle cx="${x}" cy="-9" r="3.8" fill="var(--metal)" stroke="${T}" stroke-width=".4"/>`;
const camion = `<g transform="translate(-33 0)">${p('M0 -54H45V-12H0Z', 'var(--puesto)')}${p('M0 -54H45V-49.500H0Z', 'var(--metal2)')}${[24, 31, 38, 44].map(x => p(`M${x} -54V-66`, 'none', 1.4)).join('')}${p('M22.5 -67H45V-63H22.500ZM22.5 -60H45V-56.500H22.500Z', 'var(--papa)', .5)}${p('M45 -12V-59Q45 -64 50 -64H56Q59 -64 60.4 -60L64 -42Q66 -40 66 -36V-12Z', 'var(--toldo2)')}${p('M49.5 -59H55.600Q56.6 -59 57 -58L60 -43H49.500Z', 'var(--brillo)', .45)}${p('M49.5 -38V-16M52.5 -34H55.5', 'none', .5)}${p('M62 -25H66V-20H62Z', 'var(--luz)', .4)}${p('M-1 -12H67V-8.500H-1Z', 'var(--metal2)', .5)}${rueda(17)}${rueda(54)}</g>`;
const cajon = `${p('M-6.2 -12.400H6.200V0H-6.200Z', 'var(--costal2)', .7)}<path d="M-6.2 -8.300H6.200M-6.2 -4.100H6.200M-3.8 -12.400V0M3.8 -12.400V0" stroke="${T}" stroke-width=".42" opacity=".6"/>`;
const beto = (() => { const PI = 'var(--piel)', via = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; return `<g transform="scale(-.36 .36)">${via('M2 -56L-8 -46L11 -31', 'var(--beto2)', 6)}<circle cx="11" cy="-31" r="3.4" fill="${PI}"/>${via('M0 -33L-3 -18L-5 -3', 'var(--pant2)', 7.5)}${via('M0 -33L4 -18L5 -3', 'var(--pant)', 7.5)}<path d="M-9 0q0 -5 5 -5q7 1 8 5zM1 0q0 -5 5 -5q7 1 8 5z" fill="var(--zapato)"/>${p('M-4 -56Q4 -61 11 -55L8 -30Q0 -27 -8 -30Z', 'var(--beto)', 1.5)}${via('M5 -55L6.5 -62', PI, 6)}<circle cx="7.5" cy="-69" r="8.6" fill="${PI}" stroke="${T}" stroke-width="1.3"/><path d="M-1 -68A8.6 8.6 0 0 1 13 -75Q5 -73 3.5 -66Z" fill="var(--pelo)"/>${p('M-1 -72a8.7 8.7 0 0 1 17 -1h5q1 2 -1 2.500z', 'var(--gorra)', 1)}<circle cx="12" cy="-69" r="1.3" fill="${T}"/>${via('M10.5 -64.500q2 2.4 4 .2', T, 1.1)}${via('M4 -55L14 -43L24 -36', 'var(--beto)', 6.6)}<circle cx="24" cy="-36" r="3.4" fill="${PI}"/></g>`; })();

// ---------- La energía en cuadraditos de 10 J ----------
const Q = 3.8, pila = (V, i) => { const c = caja(V); return [c[0] + (i % 4 - 1.5) * Q, c[1] + 9.4 + Math.floor(i / 4) * Q]; };
const alPiso = (k, j) => { const c = en({ ang: A0 }, S0 + (k - .5) * M, -7); return [c[0] + (j % 2 - .5) * Q, c[1] + (.5 - (j >> 1)) * Q]; };
/** De 12, los 4 de arriba se los lleva el rozamiento (q) y los otros 8 se vuelven energía cinética (z). */
const reparte = (k, base) => (i, V) => { const q = V['q' + k], z = V['z' + k]; if (i >= 8) { const a = pila(V, base + i), b = alPiso(k, i - 8), u = Math.min(1, q); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * 2, u > .08 ? 'i' : 'o']; } return [...pila(V, base + i), z * 8 > i ? 'e' : 'o']; };

// ---------- La cuenta, a la derecha: letra chica, porque la cámara se acerca a leerla ----------
const CX = 150, CA = 4.6, REN = [79, 67, 53, 40, 26, 13], TAB = [0, 67, 56, 42, 27, 12], ren = (t, y, tinta, mas) => texto(t, CX, y, tinta, CA, mas), ancho = (t, k = CA) => K.ancho(t, k);
const FR = 'frena: 0,25 × 160 N =', xf = CX + ancho(FR), VQ = 'v =', xv = CX + ancho(VQ, 6.4);
// Los tres casos del final: plano, de bajada y de subida.
const caso = (y, g) => { const z = Math.sin(g * Math.PI / 180), c = Math.cos(g * Math.PI / 180), a = [CX, y], b = [CX + 24 * c, y + 24 * z], m = [a[0] + 12 * c - 3 * z, a[1] + 12 * z + 3 * c], e = (u, v) => [m[0] + u * c - v * z, m[1] + u * z + v * c]; return [[a, b], [e(-3, -3), e(3, -3), e(3, 3), e(-3, 3), e(-3, -3)]]; };
const pesito = (y, g) => { const z = Math.sin(g * Math.PI / 180), c = Math.cos(g * Math.PI / 180); return flecha([CX + 12 * c - 3 * z, y + 12 * z + 3 * c], 0, -10, 3); };
const Y3 = [60, 38, 17];

const def = {
  w: W, h: H, magia: true, sitios: [[146, 118], [999, 246]],
  // cam: por dónde va el camión · sub: el cajón, de la tolva a la rampa · ang: la rampa · x: metros resbalados · b: Beto, de la tolva al suelo
  inicio: { cam: 150, sub: 0, ang: A0, x: 0, b: 0, q1: 0, z1: 0, q2: 0, z2: 0 },
  hay: ['camion', 'beto', 'cajon'],
  piezas: {
    camion: { tipo: 'imagen', w: 66, h: 67, svg: camion, en: V => [V.cam + 33, PISO, 0] },
    beto: { tipo: 'imagen', w: 14, h: 28, svg: beto, en: V => { const u = V.b, fuera = V.cam > 200, a = fuera ? [-46, PISO] : [V.cam + 11, PISO + CUB], b = [6.5, PISO]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(Math.PI * Math.min(1, u)) * (fuera ? 2 : 8), 0]; } },
    piso: trazo([[[2, PISO], [112, PISO]]], 't', .8),
    rampa: trazo(V => [[en(V, 0, -1.3), en(V, LR, -1.3)]], 'm', 2.5, { dice: 'La rampa' }),
    cajon: { tipo: 'imagen', w: 12.4, h: 12.4, svg: cajon, en: V => { const u = V.sub, a = [V.cam + 33, PISO + CUB], b = en(V, S0 + V.x * M, 0), g = Math.sin(Math.PI * Math.min(1, u)) * 7; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + g, V.ang * u]; } },
    arco: trazo(V => arco(en(V, LR), 12, 0, V.ang), 't', .7), t37: texto(V => `${Math.round(V.ang)}°`, V => en(V, LR)[0] + 18.2, V => en(V, LR)[1] + 1.9 - 12 * (1 - V.ang / A0), 't', 5.7),
    kg: texto('20 kg', 31, 75, 't', 5.7), v0: texto('[v:v = 0]', 31, 66, 'v', 5.7), cota: trazo(V => [[en(V, S0, 18), en(V, S0 + 2 * M, 18)], [en(V, S0, 16), en(V, S0, 20)], [en(V, S0 + 2 * M, 16), en(V, S0 + 2 * M, 20)]], 'o', .9), m2: texto('2 m', 6.5, 48, 'o', 5.7),
    poste: trazo(V => { const q = en(V, 0, -1.3); return [[[q[0], q[1] - 1.6], [q[0], PISO]]]; }, 'm', 1.6),
    // las fuerzas, todas a la misma escala
    peso: trazo(V => flecha(caja(V), ...peso()), 'h', 1.3), ngm: texto('20 kg × 10 =', V => caja(V)[0] - 7.6, 2.8, 'h', 5.4, { fin: 1 }), n200: texto('200 N', V => caja(V)[0] - 5.6, 2.8, 'h', 5.4),
    jala: trazo(V => flecha(caja(V), ...jala(V)), 'o', 1.3), tjala: texto('jala', 19.6, 44, 'o', 5.4), n120: texto('120 N', 14.4, 44, 'o', 5.4),
    aprieta: trazo(V => flecha(caja(V), ...aprieta(V)), 'n', 1.3), taprieta: texto('aprieta', 60.9, 18.7, 'n', 5.4), n160: texto('160 N', 61.4, 19, 'n', 5.4), n200b: texto('200 N', V => caja(V)[0] + 4.4, V => caja(V)[1] - 22.6, 'n', 5.4),
    // la rampa cortada en cinco
    c5: trazo(V => cortes(en(V, 0, -1.3), en(V, LR, -1.3), 5, 2.4), 't', .8), x5: texto('5', 17, 27, 't', 5.4), l3: trazo([[[TX + 3.4, PISO], [TX + 3.4, PISO + CUB]]], 'o', 1.2), x3: texto('sube 3', TX + 6, 36, 'o', 5.4), l4: trazo([[[TX + 3.4, PISO - 2.2], [PX, PISO - 2.2]]], 'n', 1.2), x4: texto('avanza 4', 38, 2.2, 'n', 5.4),
    // el triángulo de las flechas
    recto: trazo(V => { const s = S0; return [[en(V, s - 4, 0), en(V, s - 4, -4), en(V, s, -4)]]; }, 't', .7), a37: trazo(V => arco(caja(V), 16, -90, -90 + V.ang), 't', .7), g37: texto('37°', 54.6, 26.2, 't', 3.1),
    tri: trazo(V => { const c = caja(V), P = suma(c, ...peso()); return [...rayitas(suma(c, ...jala(V)), P), ...rayitas(suma(c, ...aprieta(V)), P, 5)]; }, 'h', .7),
    f5: trazo(V => cortes(caja(V), suma(caja(V), ...peso()), 5, 1.9), 'h', .7), y5: texto('5', 46, 26, 'h', 3.3), f3: trazo(V => cortes(caja(V), suma(caja(V), ...jala(V)), 3, 1.9), 'o', .7), y3: texto('3', 33.5, 45.5, 'o', 4.6), f4: trazo(V => cortes(caja(V), suma(caja(V), ...aprieta(V)), 4, 1.9), 'n', .7), y4: texto('4', 61.8, 37, 'n', 4.6),
    roz: trazo(V => { const [c, z] = eje(V); return flecha(en(V, S0 + V.x * M - 7.4, 3.4), c * 40 * N, z * 40 * N, 3.4); }, 'i', 1.4), n40: texto('40 N', 52.5, 63, 'i', 5.4),
    // la cuenta de las fuerzas
    v: texto(VQ, CX, REN[0], 'v', 6.4), vq: texto('?', xv, REN[0], 'v', 6.4), v4: texto('4 m/s', xv, REN[0], 'v', 6.4),
    s7: texto('[o:3] + [n:4] = 7', CX, REN[1], 't', 5.6), no7: trazo([[[CX + 21.5, REN[1] - 1], [CX + 28.5, REN[1] + 6.5]]], 'h', 1, { encima: 1 }), s25: texto('[o:9] + [n:16] = [h:25]', CX, REN[2], 't', 5.6), s55: texto('[h:5 × 5] = [h:25]', CX, REN[2] - 10, 't', 5.6),
    r1: ren('[o:3] ÷ [h:5] = [o:0,6]', REN[1], 't'), r1b: texto('≈ sen 37°', CX + 11.5, REN[1] - 6.6, 't', 4.4), r2: ren('[o:jala: 0,6] × [h:200 N] = [o:120 N]', REN[2], 't'),
    r3: ren('[n:4] ÷ [h:5] = [n:0,8]', REN[3], 't'), r3b: texto('≈ cos 37°', CX + 11.5, REN[3] - 6.6, 't', 4.4), r4: ren('[n:aprieta: 0,8] × [h:200 N] = [n:160 N]', REN[4], 't'),
    r5: ren('[i:frena: 0,25] × [n:160 N] =', REN[5], 't'), rq: texto('?', xf, REN[5], 'i', CA), r40: texto('40 N', xf, REN[5], 'i', CA), r50: texto('50', xf, REN[5], 't', CA), r30: texto('30', xf, REN[5], 't', CA), tacha: trazo([[[xf - 1, REN[5] + .6], [xf + 7, REN[5] + 4]]], 'h', .9, { encima: 1 }), r40b: texto('40 N', xf + 8.6, REN[5], 'i', CA),
    // la energía, metro a metro
    cua: { tipo: 'granos', n: 1, q: Q, tinta: 'e', en: () => [5, 80, 'e'] }, cual: texto('= 10 J de energía', 9.5, 77.6, 't', 5.3),
    g1: { tipo: 'granos', n: 12, q: Q, tinta: 'o', en: reparte(1, 0) }, g2: { tipo: 'granos', n: 12, q: Q, tinta: 'o', en: reparte(2, 8) },
    j40: texto('−40 J', 60.5, 28, 'i', 5.3), j40b: texto('−40 J', 42, 15.4, 'i', 5.3), j80: texto('80 J', V => caja(V)[0] + 11, V => caja(V)[1] + 14, 'e', 5.3), j160: texto('160 J', V => caja(V)[0] + 11, V => caja(V)[1] + 17, 'e', 5.3),
    e1: ren('peso', TAB[1], 'o'), e1n: ren('240 J', TAB[1], 'o', { x: CX + 38, fin: 1 }), e2: ren('frena', TAB[2], 'i'), e2n: ren('−80 J', TAB[2], 'i', { x: CX + 38, fin: 1 }), raya: trazo([[[CX, TAB[3] + 8.6], [CX + 39, TAB[3] + 8.6]]], 't', .7), e3: ren('neto', TAB[3], 'e'), e3n: ren('160 J', TAB[3], 'e', { x: CX + 38, fin: 1 }),
    nor: trazo(V => { const [c, z] = eje(V); return flecha(en(V, S0 + V.x * M, 0), -z * 160 * N, c * 160 * N); }, 'n', 1.3), nre: trazo(V => { const s = S0 + V.x * M; return [[en(V, s - 4, 0), en(V, s - 4, 4), en(V, s, 4)]]; }, 't', .7), n0: texto('normal: 0 J', 0, 47, 'n', 5.3),
    e4: ren('10 · [v:v] · [v:v] = [e:160]', TAB[4], 't', { letras: [0, 2] }), e4b: ren('10 · [v:v] · [v:v] = [e:160]', TAB[4], 't', { letras: [2, 4] }), e4c: ren('10 · [v:v] · [v:v] = [e:160]', TAB[4], 't', { letras: [4, 6] }), e4d: ren('10 · [v:v] · [v:v] = [e:160]', TAB[4], 't', { letras: [6, 10] }), n10: texto('20 kg ÷ 2', CX, TAB[4] - 6.6, 't', 4.4), e5: ren('[v:v] · [v:v] = 16', TAB[5], 't'), e6: ren('= [v:4 × 4]', TAB[5], 't', { x: CX + ancho('v · v = 16') }),
    // de subida, y los tres casos
    sube: trazo(V => { const a = en(V, S0 + 1.8 * M, 17), b = en(V, S0 + .7 * M, 17); return flecha(a, b[0] - a[0], b[1] - a[1]); }, 't', 1.2), pcm: texto('en cada metro', 3, 81.6, 't', 5.6), m120: texto('peso −120 J', 3, 73, 'o', 5.6), m40: texto('frena −40 J', 3, 64.4, 'i', 5.6),
    c1: trazo(caso(Y3[0], 0), 't', .9), w1: trazo(pesito(Y3[0], 0), 'h', 1.2), s1: texto('en lo plano', 184, Y3[0] + 8, 't', 4.4), k1: texto('0 J', 184, Y3[0], 'o', 5), c2: trazo(caso(Y3[1], 25), 't', .9), w2: trazo(pesito(Y3[1], 25), 'h', 1.2), s2: texto('de bajada', 184, Y3[1] + 3 + 8, 't', 4.4), k2: texto('+120 J', 184, Y3[1] + 3, 'o', 5), c3: trazo(caso(Y3[2], 25), 't', .9), w3: trazo(pesito(Y3[2], 25), 'h', 1.2), s3: texto('de subida', 184, Y3[2] + 3 + 8, 't', 4.4), k3: texto('−120 J', 184, Y3[2] + 3, 'o', 5),
    alto: trazo(rayitas([CX + 24.5, Y3[2]], [CX + 24.5, Y3[2] + 10], 4), 'e', .9), pot: texto('energía potencial', CX, 5, 'e', 4.6),
    roz3: trazo([...flecha([CX + 1, Y3[0] - 2.6], 9, 0, 2.6), ...flecha([CX + 1, Y3[1] - 2.6], 8.2, 3.8, 2.6), ...flecha([CX + 12, Y3[2] + 1.9], -8.2, -3.8, 2.6)], 'i', 1),
  },
};

const PIEZAS = def.piezas; def.piezas = Object.assign({ f1: franja(PIEZAS, 'r1b'), f2: franja(PIEZAS, 'r3b'), f120: Object.assign(franja(PIEZAS, 'r2', 14, 18), { tinta: 'o' }), f160: Object.assign(franja(PIEZAS, 'r4', 17, 21), { tinta: 'n' }), f40: franja(PIEZAS, 'r40'), f40b: franja(PIEZAS, 'r40b'), fe: franja(PIEZAS, 'e3n'), fv: franja(PIEZAS, 'v4') }, PIEZAS);

// ---------- A dónde se acerca la cámara. En celular la ventana es casi cuadrada, así que la parte es más angosta ----------
const TODO = 'todo', RAMPA = { pc: [0, -1, 152, 96], cel: [0, -21, 114, 94] }, PLANA = { pc: [0, -2, 116, 72], cel: [2, 0, 104, 80] }, CAJON = { pc: [4, -2, 116, 70], cel: [6, 0, 112, 84] }, FUERZA = { pc: [4, 0, 114, 68], cel: [18, 6, 78, 60] }, SUBE = { pc: [-6, 4, 118, 90], cel: [0, 0, 112, 90] }, ENERGIA = { pc: [-4, 6, 116, 88], cel: [0, 4, 104, 88] };
const CTA1 = { pc: [148, 22, 226, 88], cel: [147, 6, 233, 90] }, CTA2 = { pc: [148, 0, 228, 60], cel: [147, -22, 233, 62] }, FIN = { pc: [148, 17, 226, 88], cel: CTA1.cel }, CTA3 = { pc: CTA1.pc, cel: [147, -10, 233, 72] }, TODO1 = { pc: 'todo', cel: CTA1.cel }, AMBOS = { pc: [10, 4, 196, 84], cel: CTA1.cel }, CASOS = { pc: [146, 0, 216, 90], cel: [147, 2, 233, 82] }, SUBIDA = { pc: [146, -4, 214, 60], cel: [147, 0, 228, 64] };

// ---------- Lo que hace en cada frase. `en` y `hasta` son palabras que dice; si no van, sigue apenas termina lo anterior ----------
const empuja = V => [V.cam + 67, PISO + 36], tomaCajon = V => { const q = def.piezas.cajon.en(V); return V.sub < 1 && V.sub > 0 ? [q[0] + 4, q[1] + 10] : [q[0] + 3.5, q[1] + 9]; }, punta = V => en(V, .5, 1), tomaBeto = V => { const q = def.piezas.beto.en(V); return [Math.max(3, q[0] + 2), q[1] + 17]; };
const CUENTA1 = ['f1', 'f2', 'f120', 'f160', 'f40', 'f40b', 'r1', 'r1b', 'r2', 'r3', 'r3b', 'r4', 'r5', 'r40', 'r50', 'r30', 'tacha', 'r40b'], CUENTA2 = ['fe', 'e1', 'e1n', 'e2', 'e2n', 'raya', 'e3', 'e3n', 'n10', 'e4', 'e4b', 'e4c', 'e4d', 'e5', 'e6'], FUERZAS = ['arco', 't37', 'peso', 'n200', 'jala', 'aprieta', 'n160', 'n120', 'roz', 'n40'], TRIANGULO = ['c5', 'x5', 'l3', 'x3', 'l4', 'x4', 'recto', 'a37', 'g37', 'tri', 'f5', 'y5', 'f3', 'y3', 'f4', 'y4', 'tjala', 'taprieta'];
const N160 = [CX + 62, REN[4] - 1.4], friccion = [CAMARA(CAJON), DIBUJA('roz'), ESCRIBE('n40')], corrige = (mal, w) => [BORRA(['rq'], 0), ESCRIBE(mal, w), DIBUJA('tacha', w === 'cincuenta' ? 'pero' : 'el rozamiento'), RESALTA('f160', 'ciento sesenta'), ESCRIBE('r40b', 'cuarenta'), RESALTA('f40b'), ...friccion];
const final = [CAMARA(FIN), BORRA(['vq']), ESCRIBE('v4', undefined, undefined, { rapidez: 1.1 }), RESALTA('fv')];
const frases = {
  k1: [{ haz: 'mueve', V: { cam: TX }, agarra: empuja, en: 0, dura: 1.9 }, DIBUJA('rampa', 'rampa', 'madera'), CAMARA(RAMPA, 'inclinada'), DIBUJA('piso', undefined, undefined, { rapidez: 1.3 }), DIBUJA('arco', 'inclinada'), ESCRIBE('t37', 'treinta')],
  k2: [{ haz: 'mueve', V: { sub: 1 }, agarra: tomaCajon, en: 0, dura: .9 }, ESCRIBE('kg', 'veinte', 'kilogramos'), ESCRIBE('v0', 'lo suelta', 'arriba'), DIBUJA('cota', 'resbala', 'solo'), ESCRIBE('m2', 'dos metros', 'dos metros')],
  k3: [CAMARA(TODO, 0), DIBUJA('poste', 0), { haz: 'corre', V: t => ({ cam: TX + 82 * t * t }), dura: 1.65, agarra: V => [V.cam + 40, PISO + 30], luego: { camion: 0 } }, CAMARA(TODO1), ESCRIBE('v'), ESCRIBE('vq')],
  l1: [CAMARA({ pc: 'todo', cel: CAJON.cel }, 0), BORRA(['kg', 'v0', 'cota', 'm2'], 0), CAMARA(CAJON, 'el peso'), DIBUJA('peso', 'el peso')],
  l2: [{ haz: 'recorre', camino: V => [en(V, S0, 9), en(V, S0 + 2 * M, 9)], en: 'aquí', hasta: 'baja' }],
  l3: [ESCRIBE('ngm', 'veinte', 'kilogramos'), ESCRIBE('n200', 'doscientos', 'niutons'), { haz: 'recorre', camino: V => [en(V, 4, 7), en(V, LR - 6, 7)], en: 'la rampa', hasta: 'inclinada' }, DIBUJA('jala', 'una parte'), ESCRIBE('tjala', 'jala', 'abajo'), DIBUJA('aprieta', 'y otra'), ESCRIBE('taprieta', 'aprieta')],
  l3b: [BORRA(['ngm', 'n200'], 0, { rapidez: 1.7 }), DIBUJA('c5', 'cinco', 'iguales'), ESCRIBE('x5'), DIBUJA('l3', 'con'), ESCRIBE('x3', 'sube', 'tres'), DIBUJA('l4', 'de esas'), ESCRIBE('x4', 'avanza', 'cuatro')],
  l3c: [CAMARA(FUERZA, 'aprieta'), DIBUJA('recto', 'ángulo', 'recto'), DIBUJA('a37', 'por eso', 'peso'), ESCRIBE('g37', 'treinta')],
  l3d: [DIBUJA('tri', 'triángulo', 'rampa', { rapidez: 1.2 }), DIBUJA('f5', 'si el', 'mide'), ESCRIBE('y5', 'cinco'), DIBUJA('f3', 'la que jala', 'mide#2'), ESCRIBE('y3', 'tres'), DIBUJA('f4', 'y la que', 'aprieta'), ESCRIBE('y4', 'cuatro')],
  l5c: [CAMARA(AMBOS, 0), ESCRIBE('s7', 0, 'siete'), DIBUJA('no7', 'no'), ESCRIBE('s25', 'nueve', 'veinticinco'), ESCRIBE('s55', 'que es', 'por cinco'), BORRA(['s7', 'no7', 's25', 's55'], ['fin', .5], { ancho: 13, rapidez: 1.6 })],
  l4: [CAMARA(CTA1, 0), ESCRIBE('r1', 0, 'seis'), ESCRIBE('r1b', 'el seno', 'grados'), ESCRIBE('r2', 'jala', 'niutons'), RESALTA('f120')],
  l5: [ESCRIBE('r3', 0, 'ocho'), ESCRIBE('r3b', 'el coseno', 'coseno'), CAMARA(CTA3), ESCRIBE('r4', 'aprieta', 'niutons'), RESALTA('f160')],
  l5b: [RESALTA('f1', 'valores'), RESALTA('f2', 'aproximados')],
  '~limpia': [CAMARA(CAJON), BORRA(TRIANGULO, 0, { ancho: 15, rapidez: 2 }), ESCRIBE('n200', undefined, undefined, { rapidez: 1.6 }), ESCRIBE('n120', undefined, undefined, { rapidez: 1.2 }), ESCRIBE('n160', undefined, undefined, { rapidez: 1.2 })],
  l5d: [TOCA(punta, 'la rampa', .8), TOCA([67, 18], 'la parte', .8)],
  smas: [BORRA(['n120', 'n160'], 0, { rapidez: 1.2 })], smenos: [BORRA(['n120', 'n160'], 0)], sigual: [BORRA(['n120', 'n160'], 0)], sns: [BORRA(['n120', 'n160'], 0, { rapidez: 1.2 })],
  l6: [CAMARA(PLANA, 0), { haz: 'mueve', V: { ang: 0 }, agarra: punta, en: 0, hasta: 'grados', dura: 2.2 }, ESCRIBE('n200b', 'doscientos', 'niutons')],
  l7: [BORRA(['n200b'], 0), { haz: 'mueve', V: { ang: A0 }, agarra: punta, en: 'volvamos', dura: 1.7 }, ESCRIBE('n160', 'ciento', 'niutons'), ESCRIBE('n120', undefined, undefined, { rapidez: 1.6 })],
  l8: [CAMARA(CTA2, 0), BORRA(['f160'], 0), ESCRIBE('r5', 'cero', 'parte'), ESCRIBE('rq', 'cuánto')],
  l40: [BORRA(['rq'], 0), ESCRIBE('r40', 'cuarenta'), RESALTA('f40'), RESALTA('f160', 'ciento sesenta'), ...friccion],
  l50: corrige('r50', 'cincuenta'), l30: corrige('r30', 'treinta'),
  lns: [TOCA(N160, 'aprieta', .7), BORRA(['rq'], 'ciento'), ESCRIBE('r40', 'cuarenta', 'niutons'), RESALTA('f40'), ...friccion],
  '~energia': [BORRA(FUERZAS, 0, { ancho: 17, rapidez: 2.2 }), CAMARA(TODO), BORRA(CUENTA1, undefined, { ancho: 18, rapidez: 2, caja: [CX - 1, 11, CX + 73, 74] }), CAMARA(ENERGIA), { haz: 'siembra', que: 'cua' }, ESCRIBE('cual', undefined, undefined, { rapidez: 1.7 })],
  m1: [{ haz: 'mueve', V: { x: 1 }, agarra: tomaCajon, en: 0, dura: 1.150 }, { haz: 'siembra', que: 'g1', en: 'ciento', hasta: 'yuls' }, { haz: 'mueve', V: { q1: 1 }, agarra: V => def.piezas.g1.en(9, V), en: 'rozamiento', dura: 1 }, ESCRIBE('j40', undefined, undefined, { rapidez: 1.8 }), { haz: 'mueve', V: { z1: 1 }, agarra: V => { const q = pila(V, 0); return [q[0] + 5.5 + 4 * Math.sin(V.z1 * 9), q[1] + V.z1 * 4]; }, en: 'quedan', dura: .5 }, ESCRIBE('j80', 'ochenta')],
  m2: [{ haz: 'mueve', V: { x: 2 }, agarra: tomaCajon, en: 0, dura: 1.050 }, BORRA(['j80']), { haz: 'siembra', que: 'g2', rapidez: 1.7 }, { haz: 'mueve', V: { q2: 1 }, agarra: V => def.piezas.g2.en(9, V), dura: .7 }, ESCRIBE('j40b', undefined, undefined, { rapidez: 1.8 }), { haz: 'mueve', V: { z2: 1 }, agarra: V => { const q = pila(V, 8); return [q[0] + 5.5 + 4 * Math.sin(V.z2 * 9), q[1] + V.z2 * 4]; }, dura: .45 }, ESCRIBE('j160', 'ciento')],
  m3: [CAMARA(CTA1, 0), ESCRIBE('e1', 0, 'peso', { rapidez: 1.8 }), ESCRIBE('e1n', 'doscientos', undefined, { rapidez: 1.4 }), ESCRIBE('e2', 'el rozamiento', undefined, { rapidez: 2 }), ESCRIBE('e2n', 'ochenta', undefined, { rapidez: 1.4 }), DIBUJA('raya', undefined, undefined, { rapidez: 1.5 }), ESCRIBE('e3', 'el trabajo', undefined, { rapidez: 1.8 }), ESCRIBE('e3n', 'ciento', undefined, { rapidez: 1.4 }), RESALTA('fe')],
  m4: [CAMARA(ENERGIA, 'la rampa'), DIBUJA('nor', 'la otra', 'normal'), DIBUJA('nre', 'ángulo', 'recto'), ESCRIBE('n0', 'su trabajo')],
  n1: [CAMARA(CTA2, 0), ESCRIBE('e4', 'diez'), ESCRIBE('e4b', 'por la', 'rapidez'), ESCRIBE('e4c', 'por la#2', 'rapidez#2'), ESCRIBE('e4d', 'da', 'sesenta'), ESCRIBE('n10')],
  n4: [ESCRIBE('e5', 'dieciséis'), ESCRIBE('e6', 'cuatro', 'cuatro#2'), ...final], n16: [ESCRIBE('e5', 0, 'misma'), ESCRIBE('e6', 'cuatro'), ...final], n49: [CAMARA(CTA1, 0), TOCA([CX + 33, TAB[1] - 1], 'doscientos', .7), TOCA([CX + 33, TAB[3] - 1], 'ciento', .6), CAMARA(CTA2, 'llega'), ESCRIBE('e5', 'llega'), ESCRIBE('e6'), ...final], nns: [ESCRIBE('e5', 'dieciséis'), ESCRIBE('e6', 'cuatro', 'cuatro#2'), ...final],
  '~sube': [CAMARA(TODO, 0), BORRA(['cua', 'cual', 'g1', 'g2', 'j40', 'j40b', 'j160', 'nor', 'nre', 'n0'], 0, { ancho: 17, rapidez: 2.2 }), { haz: 'mueve', V: { x: 0 }, agarra: tomaCajon, dura: 1.3 }, { haz: 'corre', V: t => ({ x: Math.min(2, .5 * 4 * t * t) }), dura: 1, agarra: tomaCajon, luego: {} }],
  p1: [TOCA([xv + 11, REN[0] - 1.5], 'cuatro', .9), { haz: 'mueve', V: { b: 1 }, agarra: tomaBeto, en: 'beto', dura: 1.7 }],
  p2: [CAMARA(SUBE, 'subirlo'), { haz: 'mueve', V: { x: 1 }, agarra: V => { const q = en(V, S0 + V.x * M + 6, 6); return q; }, en: 'subirlo', dura: 1.8 }, DIBUJA('sube'), ESCRIBE('pcm', 'en cada', undefined, { rapidez: 1.7 }), ESCRIBE('m120', 'el peso', undefined, { rapidez: 1.4 }), ESCRIBE('m40', 'el rozamiento', undefined, { rapidez: 1.4 })],
  '~casos': [CAMARA(TODO, 0), BORRA(CUENTA2, 0, { ancho: 18, rapidez: 1.5, caja: [CX - 1, 10, CX + 44, 73] }), CAMARA(CASOS), ...['c1', 'c2', 'c3'].map(k => DIBUJA(k, undefined, undefined, { rapidez: 1.5 }))],
  p3: [...['w1', 'w2', 'w3'].map((k, i) => DIBUJA(k, i ? undefined : 'el mismo', undefined, { rapidez: 2 })), ...[['s1', 'plano'], ['k1', 'trabajo'], ['s2', 'de bajada'], ['k2'], ['s3', 'de subida'], ['k3']].map(([k, w]) => ESCRIBE(k, w, undefined, { rapidez: 1.7 }))],
  p3b: [CAMARA(SUBIDA, 0), DIBUJA('alto', 'guardada', 'altura'), ESCRIBE('pot', 'energía', 'potencial')],
  p4: [CAMARA(CASOS, 0), DIBUJA('roz3', 'al resbalar', 'rozamiento'), CAMARA(TODO, ['fin', -.4], 1.4)],
};

const pasos = {
  partes: ['La situación', 'Las fuerzas', 'Metro a metro', 'La rapidez', '¿Y de subida?'], ini: ['k1', 'l1', '~energia', 'n1', 'p1'], cierre: 'En la rampa el peso sí hace trabajo, y aprieta menos que en lo plano.',
  enunciado: 'Un cajón de <b>20 kg</b> parte del reposo y resbala <b>2 m</b> por una rampa inclinada <b>37°</b>. El coeficiente de rozamiento entre el cajón y la rampa es <b class="i">0,25</b>. ¿Con qué rapidez llega abajo? (g = 10 m/s²; sen 37° ≈ 0,6; cos 37° ≈ 0,8)',
  pasos: [
    { d: ['k1', 'k2', 'k3', 'l1', 'l2', 'l3', 'l3b', 'l3c', 'l3d', 'l5c', 'l4', 'l5', 'l5b', '~limpia', 'l5d'] },
    { op: 's', preg: 'Si aplanamos la rampa, ¿qué pasa con la parte que aprieta?', ops: [['menos', 'Se achica'], ['mas', 'Crece'], ['igual', 'Sigue igual'], NS], ok: 'mas', luego: ['l6', 'l7', 'l8'] },
    { op: 'l', preg: '¿Con cuánto frena el rozamiento?', ops: [['50', '50 N'], ['30', '30 N'], ['40', '40 N'], NS], ok: '40', luego: ['~energia', 'm1', 'm2', 'm3', 'm4'] },
    { btn: 'Ahora, la rapidez' }, { d: ['n1'] },
    { op: 'n', preg: '¿Con qué rapidez llega abajo?', ops: [['4', '4 m/s'], ['16', '16 m/s'], ['49', '4,9 m/s'], NS], ok: '4', luego: ['~sube', 'p1', 'p2', '~casos', 'p3', 'p3b', 'p4'] }] };
return { id: 'rampa', nombre: 'El cajón en la rampa', corto: 'La rampa', tema: 'Trabajo y energía', voz: 'voz3.js', def, frases, pasos, en, caja, PESO, A0 };
});
