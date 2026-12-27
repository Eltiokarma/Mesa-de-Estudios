/* «Las monedas de Nico», para que Tilo lo haga en la pizarra: dos precios mezclados, suponer y corregir, y la misma idea con letras (docs/pizarra-viva.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).nico = api; })(typeof self !== 'undefined' ? self : this, function (K) {
'use strict';
const { texto, trazo, partes, franja, gente, p, via, T, ESCRIBE, DIBUJA, SIEMBRA, BORRA, RESALTA, TOCA, RECORRE, MUEVE, CAMARA, NS } = K;
const C = { n: 20, a: 1, e: .5, total: 14 }, O = { n: 10, nino: 3, adu: 5, total: 38 }, PISO = 22, CX = 152, CA = 4.4;
const ren = (t, y, tinta = 't', mas) => texto(t, CX, y, tinta, CA, mas), entre = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- La combi por dentro: veinte asientos, en culebra, para que la mano pase de uno al siguiente ----------
const SX = i => 27 + 9.7 * (i < 10 ? i : 19 - i), SY = i => (i < 10 ? 57 : 38), silla = i => `<path d="M${SX(i) - 3.6} ${-(SY(i) - PISO) + 5.6}v-8.500q0 -2 2 -2h3.200q2 0 2 2v8.500z" fill="var(--puesto)" stroke="${T}" stroke-width=".45"/>`;
const rueda = x => `<circle cx="${x}" cy="-3.6" r="4.6" fill="var(--rueda)" stroke="${T}" stroke-width=".6"/><circle cx="${x}" cy="-3.6" r="1.7" fill="var(--metal)"/>`;
const COMBI = p('M17 -44q0 -4.5 4.5 -4.500h98q6 0 7.5 6l3.5 18v13q0 4 -4 4h-105q-4.5 0 -4.5 -4.500z', 'var(--toldo2)', .9) + p('M20.5 -43.500q0 -2 2 -2h95q3 0 4 3.500l3 15.500v14.500q0 2 -2 2h-100q-2 0 -2 -2z', 'var(--papel)', .5) + `<path d="M21 -24.500H124" stroke="var(--metal)" stroke-width=".7"/>` + Array.from({ length: 20 }, (_, i) => silla(i)).join('') + rueda(36) + rueda(108);
const moneda = (x, y, r, t) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${t === '1' ? 'var(--luz)' : 'var(--metal)'}" stroke="${T}" stroke-width=".5"/>` + (t === '1' ? `<path d="M${x - .8} ${y - .9}l.9 -.8v3.4" fill="none" stroke="${T}" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${x - .9} ${y}h1.8" stroke="${T}" stroke-width=".5"/>`);
const cara = (r, y) => `<circle cy="${y}" r="${r}" fill="var(--piel)" stroke="${T}" stroke-width=".45"/><circle cx="-1" cy="${y + .4}" r=".4" fill="${T}"/><circle cx="1" cy="${y + .4}" r=".4" fill="${T}"/>`;
/** Tres formas: sin saber, adulto con su sol y escolar, más chico, con mochila y su medio sol. */
const GENTE = {
  m: p('M-3.7 5.600q0 -5.2 3.7 -5.200t3.7 5.200z', 'var(--metal)', .45) + `<circle cy="-2.4" r="3" fill="var(--metal)" stroke="${T}" stroke-width=".45"/><path d="M-1 -3.200q0 -1.2 1 -1.200t1 1.100q0 .7 -1 1.200v.5M0 -.7v.05" fill="none" stroke="${T}" stroke-width=".55" stroke-linecap="round"/>`,
  o: p('M-4.2 5.600q0 -5.4 4.2 -5.400t4.2 5.400z', 'var(--o)', .45) + cara(3.1, -2.8) + p('M-3.2 -2.900q-.3 -3.4 3.2 -3.400t3.2 3.400q-1 -1.7 -3.2 -1.700t-3.2 1.700z', 'var(--pelo)', .3) + moneda(0, 4.4, 2.2, '1'),
  e: p('M-4 5.600v-3.500h1.300v3.500zM2.7 5.600v-3.500h1.300v3.500z', 'var(--h)', .3) + p('M-3.1 5.600q0 -4 3.1 -4t3.1 4z', 'var(--e)', .45) + cara(2.5, -.8) + p('M-2.6 -1q-.2 -2.7 2.6 -2.700t2.6 2.700q-.4 -1.1 -1.3 -1.100h-2.600q-.9 0 -1.3 1.100z', 'var(--pelo)', .3) + moneda(0, 4.6, 1.6, ','),
};
const vira = u => [u >= .5, Math.max(.06, Math.abs(1 - 2 * u))], sentado = (i, V) => { const [a, k] = vira(entre(V.tipo - i, 0, 1)), [b, q] = vira(entre(V.cam - i, 0, 1)); return [SX(i) + (V.ent || 0), SY(i), b ? 'e' : a ? 'o' : 'm', V.cam > i ? q : k]; };
const enAsiento = V => { const i = entre(V.cam > 0 || V.tipo >= 20 ? V.cam : V.tipo, .5, 19.99) - .5, a = Math.floor(i), b = Math.min(19, a + 1), u = i - a; return [SX(a) + (SX(b) - SX(a)) * u + 3, SY(a) + (SY(b) - SY(a)) * u - 2]; };

// ---------- El dinero: una barra de cuarenta medios soles sobre una regla. Cada cambio le quita uno a la punta ----------
const BX = 14, SOL = 5.2, BY = 8, medio = (i, V) => { const k = 39 - i, u = entre(V.baja - k, 0, 1), x = BX + (i + .5) * SOL / 2; return [x, BY - 7.2 * u + 3 * Math.sin(Math.PI * u), u > .1 ? 'h' : 'm']; };
const punta = V => { const q = medio(entre(Math.ceil(39.99 - V.baja), 0, 39), V); return [q[0], q[1]]; }, xs = s => BX + s * SOL;
const NICO = `<g transform="scale(.34)">${gente({ inc: 1, m1: [17, -44], m2: [10, -31], ropa: 'var(--gorra)', ropa2: 'var(--pant2)', gorra: 'var(--rosa)', feliz: .8 })}</g>`, DUENO = `<g transform="scale(-.34 .34)">${gente({ inc: 1, m1: [14, -34], m2: [10, -31], ropa: 'var(--beto)', ropa2: 'var(--beto2)', sombrero: 'var(--paja)', feliz: .5 })}</g>`;

// ---------- Con letras: las dos cuentas, con cada letra debajo de su igual ----------
const AX = 22, EX = 62, y1 = 74, y2 = 62, y3 = 47, y4 = 35, AL = 6.6, dx = t => K.ancho(`${t}e`, AL) - K.ancho('e', AL), mitad = dx('0,50 '), uno = dx('1');
// ---------- El circo: diez entradas ----------
const tik = (c, a, b) => p('M-8.5 -6h17v4.200a1.8 1.8 0 0 0 0 3.600v4.200h-17v-4.200a1.8 1.8 0 0 0 0 -3.600z', 'var(--papel)', .9).replace(`stroke="${T}"`, `stroke="${c}"`) + a + b, seno = (x, y, t, alto, c) => { const d = letras(t, alto), w = d.ancho; return `<path d="${d.l.map(l => 'M' + l.map(q => `${(x - w / 2 + q[0]).toFixed(2)} ${(y - q[1]).toFixed(2)}`).join('L')).join('')}" fill="none" stroke="${c}" stroke-width="${(alto * .13).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const letras = (t, alto) => K.letras(t, alto), TIK = { m: tik('var(--metal2)', '', seno(0, 2.4, '?', 5, 'var(--metal2)')), e: tik('var(--e)', seno(0, -.8, 'niño', 3.4, 'var(--e)'), seno(0, 4.4, '3', 4, T)), o: tik('var(--o)', seno(0, -.8, 'adulto', 3.4, 'var(--o)'), seno(0, 4.4, '5', 4, T)) };
const TX = i => 18 + 22 * (i < 5 ? i : 9 - i), TY = i => (i < 5 ? 63 : 47), entrada = (i, V) => { const [a, k] = vira(entre(V.ct - i, 0, 1)), [b, q] = vira(entre(V.cc - i, 0, 1)); return [TX(i), TY(i), b ? 'o' : a ? 'e' : 'm', V.cc > i ? q : k]; };
const enEntrada = V => { const i = entre(V.cc > 0 || V.ct >= 10 ? V.cc : V.ct, .5, 9.99) - .5, a = Math.floor(i), b = Math.min(9, a + 1), u = i - a; return [TX(a) + (TX(b) - TX(a)) * u + 6, TY(a) + (TY(b) - TY(a)) * u - 4]; };

const P = {
  piso: trazo([[[2, PISO], [144, PISO]]], 't', .8), combi: { tipo: 'imagen', w: 114, dx: 73, h: 50, svg: COMBI, en: V => [V.ent || 0, PISO, 0] }, gente: { tipo: 'granos', n: 20, q: 8, tinta: 'm', formas: GENTE, en: sentado },
  nico: { tipo: 'imagen', w: 12, h: 27, svg: NICO, en: V => [7 + (V.sal || 0), PISO, 0] }, dueno: { tipo: 'imagen', w: 12, h: 27, svg: DUENO, en: V => [139 + (V.due || 0) + (V.sal || 0), PISO, 0] },
  n20: texto('20 pasajeros', 4, 84, 't', 5.6), s14: texto('juntó S/ 14', 51, 84, 't', 5.6), preg: texto('¿escolares?', 98, 84, 'e', 5.6), son12: texto('12 escolares', 98, 84, 'e', 5.6), cada: texto('cada cambio: −S/ 0,50', 15, 74.65, 'h', 5.5), seis: texto('6 × 0,50 = 3', 88, 74.65, 'h', 5.5), ocho: texto('8 × 0,50 = 4', 88, 74.65, 'h', 5.5),
  barra: { tipo: 'granos', n: 40, q: SOL / 2 - .2, tinta: 'm', en: medio }, regla: trazo(Array.from({ length: 21 }, (_, k) => [[xs(k), BY + 2.2], [xs(k), BY + (k % 5 ? 3.4 : 4.5)]]), 't', .5), r10: texto('S/ 10', xs(10) - 6, 13.9, 't', 5.5), r20: texto('S/ 20', xs(20) - 6, 13.9, 't', 5.5), meta: trazo([[[xs(14), BY - 3], [xs(14), BY + 4.2]]], 't', 1), r14: texto('S/ 14', xs(14) - 5.7, 14.25, 't', 5.4), menos: texto('−6', xs(17) - 1, 13.9, 'h', 5.6),
  // los precios
  adu: { tipo: 'granos', n: 1, q: 9, tinta: 'o', formas: GENTE, en: () => [CX + 5, 81, 'o'] }, padu: texto('adulto: [o:S/ 1]', CX + 12, 78, 't', 5), esc: { tipo: 'granos', n: 1, q: 9, tinta: 'e', formas: GENTE, en: () => [CX + 5, 68, 'e'] }, pesc: texto('escolar: [e:S/ 0,50]', CX + 12, 65, 't', 5),
  paga: texto('paga con S/ 5', CX + 2, 52, 't', 4.6), vuelto: texto('vuelto: S/ 4,50', CX + 2, 43, 't', 4.6), cua: texto('× ¿?', CX + 53, 78, 'h', 5), cue: texto('× ¿?', CX + 59, 65, 'h', 5),
  // la suposición, en renglones
  ...partes('sup', 'supongo: 20 adultos → [o:S/ 20]', [17], CX, 54, 't', CA), jun: ren('juntó → S/ 14', 46), raya: trazo([[[CX, 42.5], [CX + 60, 42.5]]], 't', .7), sob: ren('sobran → [h:S/ 6]', 35, 't'), ...partes('div', '[h:6] ÷ [h:0,50] = [e:12 escolares]', [7], CX, 26, 't', CA),
  cu1: ren('12 × 0,50 = [e:6]', 17, 't'), cu2: ren('8 × 1 = [o:8]', 9, 't', { x: CX + 44, y: 17 }), cu3: ren('[e:6] + [o:8] = 14', 8, 't'), resta: texto('1 − 0,50 = [h:0,50]', CX + 36, 35, 't', 4.1), ade: ren('20 − 12 = [o:8 adultos]', -.4, 't'),
  // con letras
  la: texto('[o:a]: adultos', 13, 84, 't', 5), le: texto('[e:e]: escolares', 48, 84, 't', 5), a1: texto('[o:a] +', AX, y1, 't', AL), e1: texto('[e:e] = 20', EX, y1, 't', AL), per: texto('personas', EX + 34, y1, 't', 5.4), sol: texto('soles', EX + 34, y1, 'h', 5.4), c1a: texto('1', AX - uno, y1, 'h', AL, { encima: 1 }), c1e: texto('1', EX - uno, y1, 'h', AL, { encima: 1 }),
  a2: texto('[o:a] +', AX, y2, 't', AL), e2: texto('[e:0,50 e] = 14', EX - mitad, y2, 't', AL), so2: texto('soles', EX + 34, y2, 't', 5.4), c2a: texto('1', AX - uno, y2, 't', AL, { encima: 1 }), llave: trazo([[[13, y1 + 6], [10, y1 + 4], [10, y1 - 1], [7, y1 - 3.5], [10, y1 - 6], [10, y2 + 1], [13, y2 - 1]]], 'n', 1), sis: texto('sistema de ecuaciones', 24, 51.6, 'n', 5), to1: texto('20 × S/ 1', 94, 83.8, 'h', 5.4),
  men: texto('−', 8, y2 + 5, 't', 6), ray2: trazo([[[8, 57.5], [92, 57.5]]], 't', .8), t1: trazo([[[AX - 6, y1 - 1], [AX + 5, y1 + 6]]], 'h', 1, { encima: 1 }), t2: trazo([[[AX - 6, y2 - 1], [AX + 5, y2 + 6]]], 'h', 1, { encima: 1 }), es6: texto('= 6', EX + K.ancho('e', AL) + .8, y3, 't', AL), me: texto('[e:0,50 e]', EX - mitad, y3, 'e', AL), sol6: texto('20 − 14', EX + 34, y3, 't', 5.4), e12: texto('[e:e = 12]', EX, y4, 'e', AL), dice: texto('12 escolares', 18, 11, 'e', 5.6),
  // el circo
  tk: { tipo: 'granos', n: 10, q: 14, tinta: 'm', formas: TIK, en: entrada }, d10: texto('10 entradas', 8, 80, 't', 5.5), d38: texto('juntaron S/ 38', 62, 80, 't', 5.5), dn: texto('niño: [e:S/ 3]', 8, 31, 't', 5.5), da: texto('adulto: [o:S/ 5]', 62, 31, 't', 5.5), d30: texto('10 × 3 = [e:30]', 8, 21, 't', 5.5), f8: texto('faltan [h:S/ 8]', 62, 21, 't', 5.5), c8: texto('[h:8] ÷ 2 = [o:4 de adulto]', 8, 10.5, 't', 5.5), c4: texto('10 − 6 = [o:4 de adulto]', 8, 10.5, 't', 5.5),
};
const INI = { pc: [0, 6, 146, 92], cel: [0, -14, 146, 96] }, SABE = { pc: INI.pc, cel: [0, 8, 100, 92] }, FALTA = { pc: [2, 0, 142, 92], cel: [44, 8, 148, 92] }, BUS = { pc: [2, 0, 142, 92], cel: [0, 0, 139, 92] }, BARRA = { pc: BUS.pc, cel: [20, -31, 128, 77] }, PRE = { pc: [148, 34, 226, 92], cel: [150, 22, 224, 92] }, SUP = { pc: [148, 28, 226, 88], cel: [150, 16, 226, 90] }, DIV = { pc: [148, -2, 226, 60], cel: [150, -2, 226, 66] }, REPASO = { pc: [148, -2, 226, 86], cel: SUP.cel }, REPASO2 = { pc: REPASO.pc, cel: DIV.cel }, ALG = { pc: [0, 28, 128, 92], cel: [2, 24, 100, 94] }, ALGD = { pc: ALG.pc, cel: [16, 20, 124, 96] }, SON = { pc: [0, 6, 128, 92], cel: [2, 2, 98, 92] }, CIR = { pc: [4, 4, 124, 90], cel: [4, 6, 108, 90] }, A1 = { rapidez: 1.4 }, A2 = { rapidez: 1.8 };
const piezas = Object.assign({ fhue: trazo([[[xs(14), BY], [xs(20), BY]]], 'h', 4.4, { velo: .24 }), f12: franja(P, 'son12'), fsup: franja(P, 'sup_0'), fjun: franja(P, 'jun'), fsob: franja(P, 'sob', undefined, undefined, 'h'), fdiv: franja(P, 'div_1', undefined, undefined, 'e'), fesc: franja(P, 'pesc', undefined, undefined, 'e'), fe12: franja(P, 'e12'), fc8: franja(P, 'c8', 4, 13, 'o'), fc4: franja(P, 'c4', 5, 14, 'o') }, P);
const def = { mira: INI, w: 236, h: 90, magia: true, sitios: [[146, 128], [999, 246]], inicio: { ent: -128, due: 40, sal: 0, tipo: 0, cam: 0, baja: 0, ct: 0, cc: 0 }, hay: ['combi', 'nico', 'dueno'], piezas };

const hay = (S, ...l) => l.filter(k => S.u[k] > 0), cambia = (n, en, dura) => MUEVE({ cam: n, baja: n }, enAsiento, en, dura), falta = () => [MUEVE({ ct: 10 }, enEntrada, 'con diez', 1.2), ESCRIBE('d30', undefined, undefined, A1), ESCRIBE('f8', 'faltan', undefined, A1)], cuatro = [MUEVE({ cc: 4 }, enEntrada, 'cada cambio', 1.6), ESCRIBE('c8', 'para sumar'), RESALTA('fc8')];
const frases = {
  u1: [MUEVE({ ent: 0 }, V => [Math.max(4, 124 + V.ent), 48], 0, 1.8), DIBUJA('piso', undefined, undefined, { rapidez: 1.6 })],
  u2: [SIEMBRA('gente', 'veinte', undefined, { rapidez: 1.6 }), CAMARA(SABE), ESCRIBE('n20', undefined, undefined, A1), ESCRIBE('s14', 'catorce')],
  u3: [CAMARA(FALTA, 0), MUEVE({ due: 0 }, V => [Math.min(137, 137 + V.due), 40], 0, 1), ESCRIBE('preg', 'cuántos')],
  u4: [],
  v1: [CAMARA(PRE, 0), SIEMBRA('adu', 0), ESCRIBE('padu', 'un sol'), SIEMBRA('esc', 'el escolar'), ESCRIBE('pesc', 'cincuenta')],
  v1b: [ESCRIBE('paga', 'con cinco'), ESCRIBE('vuelto', 'y recibieron')],
  v2: [BORRA(['paga', 'vuelto'], 0, { rapidez: 1.6 }), ESCRIBE('cua', 'un sol'), ESCRIBE('cue', 'la mitad')],
  w1: [BORRA(['cua', 'cue'], 0, { rapidez: 1.6 }), CAMARA(BUS), MUEVE({ tipo: 20 }, enAsiento, 'los veinte', 2.4)],
  w2: [CAMARA(BARRA, 0), DIBUJA('regla', 'cuánto', undefined, { rapidez: 2.4 }), SIEMBRA('barra', 'veinte', undefined, { rapidez: 2 }), ESCRIBE('r20', 'veinte soles', undefined, A1), ESCRIBE('r10', undefined, undefined, A2)],
  w3: [DIBUJA('meta', 'catorce'), ESCRIBE('r14', undefined, undefined, A1), RESALTA('fhue', 'son seis'), ESCRIBE('menos')],
  w4: [CAMARA(SUP, 0), ESCRIBE('sup_0', 0, undefined, A1), ESCRIBE('sup_1', undefined, undefined, A1), ESCRIBE('jun', undefined, undefined, A1), DIBUJA('raya', undefined, undefined, A2), ESCRIBE('sob', undefined, undefined, A1), RESALTA('fesc', 'esos son')],
  x1: [CAMARA(BARRA, 0), MUEVE({ cam: 1 }, enAsiento, 'cambiemos', 1), TOCA([30, 80], 'siguen siendo', .6)],
  x2: [MUEVE({ baja: 1 }, punta, 'el total', .9), ESCRIBE('cada', 'cincuenta#2')],
  x3: [RECORRE([[xs(20), BY + 3], [xs(14), BY + 3]], 'de veinte', 'catorce')],
  x12: [], xns: [],
  x6: [cambia(6, 'con seis', 1.4), ESCRIBE('seis', 'el total')], x8: [cambia(8, 'con ocho', 1.7), ESCRIBE('ocho', 'el total')],
  x4: S => [...(hay(S, 'seis', 'ocho').length ? [BORRA(hay(S, 'seis', 'ocho'), 0, A2)] : []), cambia(0, 0, .6), cambia(2, 'con dos', .7), cambia(4, 'con cuatro', .8), cambia(6, 'con seis', .8), cambia(12, 'y así', 2.4)],
  x5: [CAMARA(FALTA, 0), BORRA(['preg'], 0), ESCRIBE('son12', 'son doce'), RESALTA('f12')],
  xa: [CAMARA(DIV, 0), ESCRIBE('div_0', 'cuántas', 'sol#2'), ESCRIBE('div_1', 'doce')],
  xb: [ESCRIBE('cu1', 'doce', undefined, A1), ESCRIBE('cu2', 'ocho adultos', undefined, A1), ESCRIBE('cu3', 'son catorce')],
  '~letras': S => [CAMARA(BUS, 0), BORRA(hay(S, 'n20', 's14', 'son12', 'f12', 'cada'), 0, { ancho: 14, rapidez: 2.4 }), BORRA(hay(S, 'barra', 'regla', 'r10', 'r20', 'r14', 'meta', 'fhue', 'menos'), undefined, { ancho: 17, rapidez: 2.4 }), MUEVE({ ent: -146 }, V => [Math.max(4, 124 + V.ent), 48], undefined, 1.4)],
  y1: [CAMARA(ALG, 0), ESCRIBE('la', 'una letra'), ESCRIBE('le', 'la otra')],
  y2: [ESCRIBE('a1', 'adultos'), ESCRIBE('e1', 'escolares'), CAMARA(ALGD), ESCRIBE('per', undefined, undefined, A1)],
  y3: [ESCRIBE('a2', 'un sol', undefined, A1), ESCRIBE('e2', 'medio sol'), ESCRIBE('so2', undefined, undefined, A2), CAMARA(ALG, 'las dos'), DIBUJA('llave', 'las dos'), ESCRIBE('sis', 'un sistema', undefined, A1)],
  y3b: [BORRA(['llave', 'sis'], 0, { rapidez: 1.6, ancho: 9 }), CAMARA(ALGD), BORRA(['per'], 'pasemos', { rapidez: 1.6 }), ESCRIBE('sol', undefined, undefined, A2), ESCRIBE('c1e', undefined, undefined, A2), ESCRIBE('c1a', undefined, undefined, A2), ESCRIBE('c2a', undefined, undefined, A2), ESCRIBE('to1', 'da veinte')],
  y4: [CAMARA(ALG, 0), ESCRIBE('men', 0, undefined, A2), DIBUJA('ray2', undefined, undefined, A2), DIBUJA('t1', 'se anulan'), DIBUJA('t2'), ESCRIBE('es6', 'es seis'), CAMARA(ALGD), ESCRIBE('sol6', undefined, undefined, A2)],
  y4b: [ESCRIBE('me', 'queda medio')],
  y5: [ESCRIBE('e12', 'son doce'), RESALTA('fe12')],
  z2: [CAMARA(SON, 0), ESCRIBE('dice', 'que llevó')],
  z1: [CAMARA(REPASO, 0), TOCA([CX + 32, 52], 'cuántos', .7), TOCA([CX + 27, 44], 'cuánto', .7), TOCA([CX + 34, 76], 'el precio', .8)],
  z1b: [RESALTA('fsup', 'supón'), RESALTA('fjun', 'compara'), RESALTA('fsob', 'cuánto sobra')],
  z1c: [CAMARA(REPASO2, 0), ESCRIBE('resta', 'resta', undefined, A1), RESALTA('fdiv', 'divide')],
  z1d: [ESCRIBE('ade', 'los demás')],
  '~circo': S => [CAMARA(BUS, 0), BORRA(hay(S, 'la', 'le', 'a1', 'e1', 'sol', 'c1a', 'c1e', 't1', 'to1'), 0, { ancho: 15, rapidez: 2.4 }), BORRA(hay(S, 'a2', 'e2', 'so2', 'c2a', 't2', 'men', 'ray2'), undefined, { ancho: 14, rapidez: 2.4 }), BORRA(hay(S, 'es6', 'me', 'sol6', 'e12', 'fe12', 'dice', 'piso'), undefined, { ancho: 17, rapidez: 2.4 }), MUEVE({ sal: -152 }, V => [Math.max(4, 137 + V.sal), 40], undefined, 1.4)],
  ci0: [CAMARA(CIR, 0), SIEMBRA('tk', 'se vendieron', undefined, A1), ESCRIBE('d10', undefined, undefined, A1), ESCRIBE('d38', 'treinta'), ESCRIBE('dn', 'la de niño', undefined, A1), ESCRIBE('da', 'la de adulto', undefined, A1)],
  ci4: [...falta(), ...cuatro], cins: [MUEVE({ ct: 10 }, enEntrada, 'las diez', 1.2), ESCRIBE('d30', undefined, undefined, A1), ESCRIBE('f8', 'faltan', undefined, A1), ...cuatro], ci8: [MUEVE({ ct: 10 }, enEntrada, 0, 1.2), ESCRIBE('d30', undefined, undefined, A1), ESCRIBE('f8', undefined, undefined, A1), ...cuatro],
  ci6: [MUEVE({ ct: 10 }, enEntrada, 0, 1.2), MUEVE({ cc: 4 }, enEntrada, 'el otro', 1.4), ESCRIBE('c4', 'las otras'), RESALTA('fc4')],
};
const o = (c, t) => `<b class="${c}">${t}</b>`;
const pasos = { partes: ['Lo que se sabe', 'Los dos precios', 'Suponer', 'Corregir', 'Con letras', 'Para otros problemas'], ini: ['u1', 'v1', 'w1', 'x1', 'y1', 'z2'], cierre: 'Dos tipos mezclados: supón que todos son de uno. Divide lo que sobra o falta entre la resta de los precios: salen los del otro tipo.',
  enunciado: `En su última vuelta, una combi llevó <b>20 pasajeros</b>. El adulto paga ${o('o', 'S/\u00a01')} y el escolar, ${o('e', 'S/\u00a00,50')}. El cobrador juntó <b>S/\u00a014</b>. ¿Cuántos escolares viajaron?`,
  pasos: [{ d: ['u1', 'u2', 'u3', 'u4', 'v1', 'v1b', 'v2', 'w1', 'w2', 'w3', 'w4', 'x1', 'x2', 'x3'] },
    { op: 'x', preg: '¿Cuántos cambios llevan el total de S/\u00a020 a S/\u00a014?', ops: [['6', '6'], ['8', '8'], ['12', '12'], NS], ok: '12', antes: ['x4'], luego: ['x5', 'xa', 'xb'] },
    { btn: '¿Y cómo se escribe eso?' }, { d: ['~letras', 'y1', 'y2', 'y3', 'y3b', 'y4', 'y4b', 'y5', 'z2', 'z1', 'z1b', 'z1c', 'z1d', '~circo', 'ci0'] },
    { op: 'ci', preg: '¿Cuántas entradas eran de adulto?', ops: [['4', '4'], ['6', '6'], ['8', '8'], NS], ok: '4', luego: [] }] };
return { id: 'nico', nombre: 'Las monedas de Nico', corto: 'La combi', tema: 'Matemática', voz: 'voz4.js', def, frases, pasos, datos: { combi: C, circo: O } };
});
