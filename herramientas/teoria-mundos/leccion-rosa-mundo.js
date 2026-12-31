/* «El carrito de Rosa», fuera de la pizarra: las mismas 60 frases que Tilo ya tiene grabadas (app/pizarra/guion-tilo.js), con todo su contenido.
   Lo que ocurre se ve en el mercado; la pizarra queda para las tres cuentas y el alumno mueve la rapidez con su mano (docs/formas-de-explicar.md).
   `FORMA` dice con qué se explica cada frase, y `leccion-rosa-mundo.test.js` cuida que no falte ninguna. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports; let G = root.GUION_PIZARRA; if (n && !G) { const w = global.window; global.window = {}; require('../../app/pizarra/guion-tilo.js'); G = global.window.GUION_PIZARRA; global.window = w; } const api = fabrica(G.rosa, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('./viaje.js') : root.Viaje); if (n) module.exports = api; else root.LeccionRosaMundo = api; })(typeof self !== 'undefined' ? self : globalThis, function (GUION, K, V) {
'use strict';
const D = { m: 20, F: 50, mu: .1, d: 3, f: 20, D: 4, P: 200 }, num = x => String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−'), { texto, trazo, rayitas } = K;

// ---------- Lo que se escribe ----------
const BX = 66, Q = 6.1, fila = (n, y, tinta, de, orig) => ({ tipo: 'granos', n, q: Q - .7, tinta, vuela: orig, en: i => [BX + (de + i + .5) * Q, y + 2.6] }), F1 = 38, F2 = 23, F3 = 8, R = 116;
const tacha = (t, y) => { const x = 122 + K.ancho(t, 6.4) - .32 * 6.4 - 2.4; return trazo([[[x - 3.4, y - 1.6], [x + 3.4, y + 7.6]]], 'h', 1); };
const piezas = {
  // Primera cuenta: quién puso, quién quitó, cuánto queda. Cada cuadradito es el cubo que se vio.
  l1: texto('Rosa puso', 8, F1, 'o', 6), b1: fila(15, F1, 'o', 0, [30, 74]), n1: texto('150 J', 166, F1 - .6, 'o', 7.4), l2: texto('el roce quitó', 8, F2, 'i', 6), b2: fila(6, F2, 'i', 9, [52, 61]), n2: texto('60 J', 166, F2 - .6, 'i', 7.4), l3: texto('queda', 8, F3, 'e', 6), b3: fila(9, F3, 'e', 0, [80, 84]), n3: texto('90 J', 166, F3 - .6, 'e', 7.4),
  tr: texto('trabajo', R, 101, 't', 5.6), t1: texto('de Rosa', R, 89, 'o', 5.6), v1: texto('150 J', 192, 89, 'o', 6.4, { fin: 1 }), t2: texto('del roce', R, 77, 'i', 5.6), v2: texto('−60 J', 192, 77, 'i', 6.4, { fin: 1 }), ra: trazo([[[R, 71], [193, 71]]], 't', .7), t3: texto('neto', R, 60, 'e', 5.6), v3: texto('90 J', 192, 60, 'e', 6.4, { fin: 1 }),
  // Segunda cuenta: de la energía a la rapidez.
  f1: texto('masa ÷ 2', R, 97, 't', 6.4), f2: texto('× [v:rapidez]', R, 84, 't', 6.4), f3: texto('× [v:rapidez]', R, 71, 't', 6.4), di: texto('20 kg ÷ 2 = 10', 8, 40, 't', 6.2), p1: texto('10 × [v:1] × [v:1] = [e:10 J]', 8, 25, 't', 6.2), me: texto('hacen falta [e:90 J]', 8, 10, 't', 6.2),
  s1: texto('[e:90] ÷ 10 = 9', 104, 40, 't', 6.8), s2: texto('[v:v] × [v:v] = 9', 104, 25, 't', 6.8), s3: texto('[v:v] = [v:3 m/s]', 104, 8, 't', 7.6), cu: { tipo: 'granos', n: 9, q: 7.2, tinta: 'e', en: i => [160 + (i % 3) * 8, 21 + Math.floor(i / 3) * 8] },
  // El desvío: de dónde sale la fórmula.
  ej: trazo([[[20, 104], [20, 58], [92, 58]]], 't', .9), ev: texto('v', 11, 98, 'v', 6), et: texto('t', 94, 55, 't', 6), su: trazo([[[20, 58], [84, 98]]], 'v', 1.3), md: trazo(rayitas([20, 78], [84, 78], 8), 'v', .8), v2m: texto('v ÷ 2', 87, 76, 'v', 5.6),
  o2: texto('d = [v:v ÷ 2] × t', 122, 94, 't', 6.4), o3: texto('F = m × [v:v] ÷ t', 122, 78, 't', 6.4), x1: tacha('d = v ÷ 2 × t', 94), x2: tacha('F = m × v ÷ t', 78), o4: texto('F × d = m ÷ 2 × [v:v] × [v:v]', 26, 32, 't', 9),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { todo: [0, 0, 210, 120], izq: [6, 55, 106, 114] }, puntos: { dibujo: [56, 84], cuenta: [150, 82], filas: [112, 26], menos: [168, 79], neto: [170, 63], formula: [150, 86] } };

// ---------- Cómo empieza ----------
const inicio = Object.assign({ mundo: V.quieta('salon'), camara: V.quieta('tabla'), tilo: V.quieta('tabla'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'mercado', toma: 'dibujo', marco: 'todo' }, w_dib: 0,
  x: 0, gira: 0, ent: 0, beto: 1, suelta: 0, sola: 0, agarra: 0, cubos: 1, piso: 1, g1: 0, g2: 0, g3: 0, q1: 0, q2: 0, q3: 0, z1: 0, z2: 0, z3: 0, f1: 0, f2: 0, f3: 0, f4: 0, liso15: 0, z15: 0, vv: 0, l: 1, F: 0, R: 0, P: 0, N: 0, dec: 0, rF: 0, rR: 0, rP: 0, rN: 0, rM: 0, rD: 0, cota: 0, c0: 0, c1: 3, r1: 0, r2: 0, r1q: 0, r2q: 0, r3q: 0, w1: 0, w2: 0, w3: 0, w4: 0, rE: 0, rQ: 0, ej: 0, rK: 0, rV0: 0, rV: 0, vel: 3, r0: 0, tibio: 0, losa: 0, losa0: 0, rL: 0, liso: 0, vit: 0, m0: 0, m1: 0, m2: 0, p1: 0, p2: 0, p3: 0, p4: 0, seg: 0 }, Object.fromEntries(Object.keys(piezas).map(k => ['w_' + k, 0])));
const LETRAS = Object.keys(inicio).filter(k => /^(r[A-Z0-9]|r\dq|p\d|w\d)/.test(k)), cero = (l, mas) => Object.assign(Object.fromEntries(l.map(k => [k, 0])), mas), calla = (en = 0, mas) => ({ en, dura: .25, pon: cero(LETRAS, mas) });
/** El camino andado: cubos y carrito como quedan después de soltarlo. */
const SUELTO = { x: 3, suelta: 1, sola: 0, cubos: 1, piso: 1, vv: 0, liso15: 0, z15: 0, liso: 0, g1: 1, g2: 1, g3: 1, q1: 1, q2: 1, q3: 1, z1: 1, z2: 1, z3: 1, f1: 0, f2: 0, f3: 0, f4: 0, beto: 1, agarra: 0 };

// ---------- Las acciones ----------
const pon = (o, en, dura = .5, mas) => Object.assign({ en, dura, pon: o }, mas), ya = (o, en = 0) => pon(o, en, 0), escribe = (id, en, hasta, mas) => Object.assign({ en, lineal: 1, pon: { ['w_' + id]: 1 }, senala: 'pluma', mira: 'pluma' }, hasta === undefined ? { dura: .6 } : typeof hasta === 'number' ? { dura: hasta } : { hasta }, mas), mira = (q, en = 0, gesto) => Object.assign({ en, mira: q }, gesto ? { gesto } : {}), senala = (q, en) => ({ en, senala: q, mira: q }), suelta = (en = 'fin', gesto) => Object.assign({ en, senala: null, mira: 'alumno' }, gesto ? { gesto } : {});
/** Por la pizarra hacia el mercado, o del mercado a la pizarra. */
const entra = (camara, marco, en = 0, dura = 1.7) => [{ en, camara, dura }, { en, tilo: 'disco', dura }, { en, mundo: 'mercado', modo: 'marco', marco, dura }], vuelve = (toma, marco, en = 0, dura = 1.6) => [ya(Object.assign(cero(Object.keys(piezas).map(k => 'w_' + k)), toma ? { estampa: { mundo: 'mercado', toma, marco }, w_dib: 1 } : { w_dib: 0 }), en), { en, camara: 'tabla', dura }, { en, tilo: 'tabla', dura }, { en, mundo: 'salon', modo: 'marco', marco, dura }];
/** Un metro más con todo lo que pasa en él. */
const metro = (k, mueve, entran, van, lleva) => [calla(0), pon({ x: k, losa: 0 }, mueve, 1.05), pon({ ['g' + k]: 1 }, entran, .75, { lineal: 1 }), { en: entran, senala: 'cubos', mira: 'cubos' }, pon({ ['q' + k]: 1 }, van, .75), pon({ [`r${k}q`]: 1 }, van, .4, { mas: .5 }), { en: van, mas: .1, senala: 'sueltosN', mira: 'sueltosN' }, ya({ ej: 30 * k }, lleva), pon({ ['z' + k]: 1, rE: 1 }, lleva, .45), { en: lleva, senala: 'cubos', mira: 'cubos' }];
const HACE = {
  a1: [{ en: 0, mira: 'alumno' }, escribe('dib', .1, undefined, { dura: 2.1, pon: { w_dib: .46 } })],
  a2: [escribe('dib', 0, 'papas', { pon: { w_dib: .74 } }), escribe('dib', 'beto', 'lado', {}), suelta()],
  a3: [...entra('pasillo', 'todo', 0, 1.9), ya({ c0: 0, c1: 3 }), pon({ cota: 1 }, 'tres', .8), senala('adelante', 'sigue'), suelta()],
  a4: [mira('alumno'), { en: 'pregunta', camara: 'carro', dura: 1.6 }, pon({ cota: 0 }, 0, .4), pon({ rV0: 1 }, 'rapidez'), senala('carro', 'rapidez'), suelta('manos')],
  b1: [calla(0), mira('carro', .2), senala('carro', 'quieto'), { en: 'empuja', senala: 'rosa', mira: 'rosa' }, { en: 'frena', senala: 'piso', mira: 'piso' }, suelta()],
  b2: [mira('rosa'), pon({ F: 1 }, 'empuja', .9), { en: 'horizontal', senala: 'fF', mira: 'fF' }, pon({ rF: 1 }, 'cincuenta'), suelta()],
  b3: [{ en: 0, camara: 'ruedas', dura: 1.7 }, pon({ rF: 0 }, 0, .3), senala('ruedas', 'partes'), pon({ R: 1 }, 'rozan', .8), pon({ rR: 1 }, 'frena'), suelta('depende', 'abre')],
  b4: [senala('piso', 'materiales'), { en: 'aprieta', camara: 'fuerzas', dura: 1.6 }, senala('sacos', 'aprieta'), pon({ rM: 1 }, 'veinte'), pon({ F: 0 }, 'aprieta', .4), pon({ P: 1, rM: 0 }, 'pesa', .7), pon({ rP: 2 }, 'doscientos', .4), senala('fP', 'pesa')],
  b5: [pon({ rM: 0 }, 0, .3), senala('fP', 'aprieta'), pon({ N: 1 }, 'sostiene', .8), senala('fN', 'sostiene'), pon({ rN: 1 }, 'doscientos'), suelta()],
  b6: [senala('fP', 'aprieta'), senala('fR', 'roza'), suelta('materiales', 'abre'), pon({ dec: 1, rP: 0 }, 'coeficiente', .8), senala('fN', 'coeficiente'), pon({ rD: 1, rR: 0, rN: 0 }, 'decima'), senala('fR', 'decima'), suelta()],
  c1: [calla(0, { P: 0, N: 0, dec: 0 }), { en: 0, camara: 'metro', dura: 1.6 }, pon({ F: 1 }, .4, .5), ya({ losa0: 0 }), pon({ losa: 1 }, 'lenta', .8), pon({ x: 1 }, 'avance', 1.5), mira('carro', 'avance')],
  c2: [senala('rosa', 'empujas'), { en: 'donde', senala: 'adelante', mira: 'adelante' }, { en: 'energia', senala: 'carro', mira: 'carro' }, pon({ r1: 1 }, 'un'), suelta('un', 'abre')],
  c2b: [pon({ r1: 0 }, 0, .3), senala('rosa', 'empuja'), pon({ g1: 1 }, 'un', 2, { lineal: 1 }), senala('cubos', 'pasa'), pon({ rQ: 1 }, 'cincuenta#2'), pon({ r2: 1 }, 'cincuenta#2'), suelta('trabajo', 'abre')],
  c3: [pon({ r2: 0, losa: 0 }, 0, .3), senala('fR', 'rozamiento'), pon({ q1: 1 }, 'quita', .9), pon({ r1q: 1 }, 'veinte#2'), senala('sueltos', 'quita'), suelta()],
  c4: [senala('cubos', 'energia'), pon({ z1: 1 }, 'movimiento', .7), ya({ ej: 30 }), pon({ rE: 1 }, 'treinta'), suelta()],
  c5: [{ en: 0, camara: 'tres', dura: 1.4 }, pon({ r1q: 0, rQ: 0 }, 0, .3), ya({ losa0: 1 }), pon({ losa: 2 }, 'dos', .8), senala('adelante', 'dos'), suelta('cuanta', 'espera')],
  q90: [mira('alumno', 0, 'asiente'), mira('carro', 'metro')], q150: [mira('alumno'), senala('rosa', 'rosa'), senala('piso', 'rozamiento'), suelta()], q60: [mira('alumno'), senala('piso', 'rozamiento'), suelta('contemos')], qns: [mira('alumno', 0, 'asiente')],
  c6: metro(2, 0, 'entran', 'van', 'lleva#2'), c7: [...metro(3, 0, 'entran', 'van', 'lleva'), pon({ suelta: 1, F: 0, R: 0 }, 'suelta', .4), suelta()],
  c8: [calla(0), ...vuelve('ficha', 'izq'), escribe('l1', 'rosa', 'puso'), escribe('b1', 'puso', 'cincuenta'), escribe('n1', 'cincuenta', .4), escribe('l2', 'rozamiento', 'llevo'), escribe('b2', 'llevo', 'sesenta'), escribe('n2', 'sesenta', .4), escribe('l3', 'carrito', 'se#2'), escribe('b3', 'queda', 'noventa'), escribe('n3', 'noventa', .4), suelta()],
  c10: [mira('alumno'), escribe('tr', .1, .5), escribe('t2', 'quita', .5), escribe('v2', 'trabajo', 'negativo'), senala('menos', 'negativo'), escribe('t1', 'dos', .45), escribe('v1', 'ciento', 'cincuenta'), senala('menos', 'menos'), escribe('ra', 'sesenta', .4), escribe('v3', 'noventa', 'yuls'), escribe('t3', 'trabajo#2', 'neto'), suelta()],
  c9: [...entra('tres', 'izq', 0, 1.4), senala('sueltos', 'sesenta'), pon({ piso: .25 }, 'desaparecieron', .8), pon({ tibio: 1 }, 'calentaron', 1.4), { en: 'poquito', camara: 'ruedas', dura: 1.3 }, senala('ruedas', 'ruedas'), senala('piso', 'piso'), suelta()],
  c11: [pon({ tibio: 0, piso: 1 }, 0, .4), { en: 0, camara: 'fuerzas', dura: 1.5 }, pon({ P: 1, cubos: 0 }, 'peso', .6), pon({ rP: 1 }, 'peso', .4, { mas: .3 }), pon({ N: 1 }, 'normal', .6), pon({ rN: 1 }, 'normal', .4, { mas: .3 }), senala('fP', 'vertical'), senala('carro', 'carrito'), pon({ r0: 1 }, 'cero', .4, { mas: -.6 }), suelta()],
  c12: [pon({ r0: 0, N: 0, rN: 0 }, 0, .4), senala('fP', 'peso'), senala('sacos', 'aprieta'), pon({ R: 1 }, 'sale', .7), pon({ rR: 1 }, 'rozamiento'), senala('fR', 'rozamiento'), pon({ cubos: 1 }, 'quita', .5), suelta()],
  d1: [calla(0, { P: 0, R: 0 }), { en: 0, camara: 'carro', dura: 1.5 }, ya({ ej: 90 }), senala('cubos', 'energia'), pon({ rE: 1 }, 'lleva'), pon({ rV0: 1, rE: 0 }, 'rapidez'), suelta('rapidez', 'abre')],
  d2: [calla(0, { cubos: 0 }), { en: 0, camara: 'tres', dura: 1.1 }, pon({ x: 0, suelta: 0, piso: 0 }, 0, .5), mira('carro', .2), pon({ x: 3, cubos: 1 }, 'ahora', 1.6, { curva: z => z * z }), pon({ suelta: 1 }, 'noventa', .3), senala('cubos', 'noventa'), suelta()],
  d3: [{ en: 0, camara: 'carro', dura: 1.3 }, ya({ ej: 90 }), pon({ rK: 1 }, 'cinetica'), senala('cubos', 'energia'), suelta('tiene', 'abre')],
  d3b: [calla(0), { en: 0, camara: 'vitrina', dura: 1.5 }, pon({ vit: 1 }, .1, .8), pon({ m0: 1 }, 'rapidez', .5), senala('v0', 'rapidez'), pon({ m1: 1 }, 'masa', .8), senala('v1', 'masa'), pon({ m2: 1 }, 'rapidez#2', 1.1), senala('v2', 'rapidez#2'), suelta()],
  d4: [...vuelve('fichaC', 'izq', 0, 1.3), pon({ m0: 0, m1: 0, m2: 0, vit: 0 }, 1.35, 0), escribe('f1', 1.35, 'masa'), escribe('f2', 'por', 'rapidez'), escribe('f3', 'otra', 'rapidez#2'), suelta()],
  d5: [escribe('di', 'veinte', 'diez'), suelta()], d6: [escribe('p1', 'diez', 'diez#2'), escribe('me', 'necesitamos', 'noventa'), suelta()],
  d7: [ya({ vv: 1, l: 1, vel: 1, ej: 10, x: 1.6, suelta: 1, sola: 1, beto: 0 }), ...entra('pista', 'izq', 0, 1.5), pon({ rV: 1 }, 'rapidez'), pon({ rE: 1 }, 'lleve'), senala('cubos', 'lleve'), suelta('fin', 'espera')],
  t1: [mira('cubos')], t2: [mira('cubos')], t4: [mira('cubos')], t5: [mira('cubos')], d8: [mira('alumno', 0, 'celebra'), senala('cubos', 'nueve'), pon({ rK: 1, rE: 0 }, 'noventa'), suelta()],
  d8b: [calla(0), ...vuelve('fichaC', 'izq', 0, 1.1), ya({ w_f1: 1, w_f2: 1, w_f3: 1, w_di: 1 }, .01), escribe('s1', 'noventa', 'nueve'), escribe('cu', 'numero', 1.1), escribe('s2', 'nueve#2', 1.3), escribe('s3', 'el', .7), suelta()],
  d9: [...entra('pista', 'izq', 0, 1.2), ya(Object.assign({}, SUELTO, { x: 0, sola: 1, beto: 0, piso: 0, seg: 0, vel: 3, gira: 0 })), pon({ rV: 1 }, 'tres'), pon({ seg: 1 }, 'avanzaria', .2), pon({ x: 6 }, 'avanzaria', 2, { lineal: 1 }), mira('carro', 'avanzaria'), suelta('trota', 'asiente')],
  o1: [calla(0), ...vuelve(null, 'todo', 0, 1.3), escribe('ej', 1.1, .8), escribe('ev', undefined, .2), escribe('et', undefined, .2), escribe('su', 'sube', 'pareja'), escribe('md', 'promedio', .6), escribe('v2m', 'mitad', .5), suelta()],
  o2: [escribe('o2', 0, 'tiempo')], o3: [escribe('o3', 'vale', 'tiempo'), suelta()], o4: [escribe('o4', 'multiplicar', 'distancia', { dura: 2.2, hasta: undefined }), escribe('x1', 'tiempo', .3), escribe('x2', undefined, .3), senala('fin4', 'quedan'), suelta()], '~vuelve': entra('pista', 'todo', 0, 1.3),
  e1: [calla(0, { seg: 0 }), pon(Object.assign({}, SUELTO, { cubos: 1, piso: .45 }), 0, .6), { en: 0, camara: 'tramo', dura: 1.4 }, senala('rosa', 'rosa'), suelta('nadie'), pon({ R: 1 }, 'rozamiento', .7), senala('fR', 'rozamiento'), pon({ rR: 2 }, 'veinte'), suelta()],
  e2: [pon({ rR: 0 }, 0, .3), ya({ c0: 3, c1: 7 }), pon({ cota: 1 }, 'esta', .8), senala('beto', 'beto'), suelta('le', 'espera')],
  rlento: [mira('alumno', 0, 'asiente')], rigual: [mira('alumno'), senala('piso', 'rozamiento'), suelta()], rantes: [mira('alumno'), mira('carro', 'miralo')], rns: [mira('alumno')],
  e3: [pon({ cota: 0 }, 0, .3), ya({ ej: 90 }), pon({ rE: 1 }, 'noventa', .3), senala('cubos', 'noventa'), ...[['un', 'quedan', 'setenta', 70], ['dos', undefined, 'cincuenta', 50], ['tres', undefined, 'treinta', 30], ['cuatro', undefined, 'diez', 10]].flatMap(([a, , b, n], i) => [pon({ rE: 0 }, a, .15), pon({ x: 4 + i }, a, .8), pon({ ['f' + (i + 1)]: 1, ['w' + (i + 1)]: 1 }, a, .7, { mas: .45 }), ya({ ej: n }, b), pon({ rE: 1 }, b, .25), { en: b, senala: 'cubos', mira: 'cubos' }]), pon({ R: 0 }, 'diez', .3)],
  e4: [mira('alumno', 0, 'abre'), ya({ vel: 1 }), pon({ rV: 1, w1: 0, w2: 0, w3: 0, w4: 0 }, 'un'), senala('carro', 'un'), suelta('como')],
  '~llega': [calla(0), pon({ x: 3, f1: 0, f2: 0, f3: 0, f4: 0, cubos: 0 }, 0, .55), pon({ cubos: 1 }, .55, .25), ya({ vel: 3 }, .56), pon({ rV: 1 }, .6, .2), mira('carro'), pon({ x: 7 }, 1, 2, { curva: z => 1.5 * z - .5 * z * z }), ...[.35, .76, 1.27, 2].map((t, i) => pon({ ['f' + (i + 1)]: 1 }, 1 + t - .25, .4)), pon({ rV: 0 }, 1.1, .2)],
  e5: [ya({ vel: 1 }), pon({ rV: 1 }, 'despacito', .3), senala('beto', 'beto'), pon({ agarra: 1 }, 'agarra', .5), pon({ rV: 0 }, 'agarra', .3), suelta('fin', 'asiente')],
  f1: [calla(0), mira('alumno', 0, 'abre'), { en: .2, camara: 'carro', dura: 1.6 }, pon({ x: 0, cubos: 0, agarra: 0, suelta: 0 }, .2, .8)],
  f2: [ya(cero(['g1', 'g2', 'g3', 'q1', 'q2', 'q3', 'z1', 'z2', 'z3', 'f1', 'f2', 'f3', 'f4'])), pon({ R: 1 }, 0, .3), pon({ liso: 1 }, 'liso', 1), pon({ rL: 1 }, 'coeficiente'), senala('piso', 'coeficiente'), pon({ P: 1, N: 1 }, 'aprieta', .5), senala('fP', 'aprieta'), pon({ R: 0 }, 'nada', .5), senala('ruedas', 'roza'), suelta()],
  f3: [calla(0, { P: 0, N: 0 }), { en: 0, camara: 'tres', dura: 1.2 }, pon({ cubos: 1 }, 0, 0), pon({ x: 3 }, .3, 2.6, { lineal: 1 }), pon({ liso15: 1 }, .4, 2.4, { lineal: 1 }), pon({ suelta: 1 }, 3, .3), ya({ ej: 150 }), pon({ rE: 1 }, 'quedan'), pon({ z15: 1 }, 'vuelve', .8), pon({ rE: 0, rK: 1 }, 'cinetica', .3), senala('cubos', 'todo'), suelta()],
  f4: [calla(0), pon({ liso: 0 }, 0, .5), ya(Object.assign({}, SUELTO, { q1: 0, q2: 0, q3: 0, ej: 90 }), .3), pon({ q1: 1, q2: 1, q3: 1 }, 'habia', .9), pon({ r1q: 1, r2q: 1, r3q: 1 }, 'rozamiento'), senala('sueltos', 'rozamiento'), pon({ rE: 1 }, 'restamos'), suelta()],
  f5: [calla(0, { rE: 0 }), mira('alumno', 0, 'abre'), pon({ p1: 1 }, 'energia'), senala('salida', 'energia'), pon({ p2: 1 }, 'da'), senala('rosa', 'da'), pon({ p3: 1 }, 'quita'), senala('sueltos', 'quita'), pon({ p4: 1 }, 'queda', .3), senala('cubos', 'queda'), suelta('fin', 'celebra')],
};
/** Con qué se explica cada frase: P pizarra · M mundo · V maqueta para comparar · A manos del alumno · Q pregunta. */
const FORMA = { P: ['a1', 'a2', 'c8', 'c10', 'd4', 'd5', 'd6', 'd8b', 'o1', 'o2', 'o3', 'o4'], V: ['d3b'], A: ['d7', 't1', 't2', 't4', 't5', 'd8'], Q: ['q90', 'q150', 'q60', 'qns', 'rlento', 'rigual', 'rantes', 'rns'], M: ['a3', 'a4', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'c1', 'c2', 'c2b', 'c3', 'c4', 'c5', 'c6', 'c7', 'c9', 'c11', 'c12', 'd1', 'd2', 'd3', 'd9', 'e1', 'e2', 'e3', 'e4', 'e5', 'f1', 'f2', 'f3', 'f4', 'f5'] };
const mudas = { '~vuelve': 1.3, '~llega': 3.1 }, frases = Object.assign(Object.fromEntries(GUION.map(f => [f.id, f])), Object.fromEntries(Object.entries(mudas).map(([id, dur]) => [id, { id, dur, sub: '', palabras: [], boca: '', mudo: 1, aire: .1, p: id === '~llega' ? 4 : 3, cara: 'calma' }]))), CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', escucha: 'E3', duda: 'E5' };
const PASOS = [
  { d: ['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'c1', 'c2', 'c2b', 'c3', 'c4', 'c5'] },
  { id: 'q', preg: '¿Con cuánta energía sale el carrito de sus manos?', ok: '90', ops: [['90', '90 J'], ['150', '150 J'], ['60', '60 J'], ['ns', 'No sé']], va: { 90: 'q90', 150: 'q150', 60: 'q60', ns: 'qns' } },
  { d: ['c6', 'c7', 'c8', 'c10', 'c9', 'c11', 'c12'] }, { btn: 'Ahora, la rapidez' }, { d: ['d1', 'd2', 'd3', 'd3b', 'd4', 'd5', 'd6', 'd7'] },
  { busca: 3, id: 'v', preg: '¿Con qué rapidez lleva 90 J?', van: [1, 2, 3, 4, 5], dice: { 1: 't1', 2: 't2', 3: 'd8', 4: 't4', 5: 't5' }, unidad: 'm/s' }, { d: ['d8b', 'd9'] },
  { btn: '¿Le llega a Beto?', aparte: ['¿De dónde sale esa fórmula?', ['o1', 'o2', 'o3', 'o4', '~vuelve']] }, { d: ['e1', 'e2'] },
  { id: 'r', preg: '¿Le llega el carrito a Beto?', ok: 'lento', ops: [['lento', 'Llega, y llega lento'], ['igual', 'Llega igual de rápido'], ['antes', 'Se para antes'], ['ns', 'No sé']], va: { lento: 'rlento', igual: 'rigual', antes: 'rantes', ns: 'rns' } },
  { d: ['e3', 'e4', '~llega', 'e5'] }, { btn: '¿Y si el piso fuera liso?' }, { d: ['f1', 'f2', 'f3', 'f4', 'f5'] },
  { propio: 'por', preg: 'Explícaselo a alguien con tus palabras: ¿por qué el carrito le llega lento a Beto, si salió rápido?', luego: 'Tilo lo diría así: «Salió con 90 J, y el rozamiento le quitó 20 en cada metro. En 4 metros le quitó 80. Le quedaron 10, y con 10 J va a 1 m/s».' },
];
const INICIA = ['a1', 'b1', 'c1', 'd1', 'e1', 'f1'];
/** El experimento es del alumno: ni Tilo le da la respuesta. */
const CASA = { titulo: 'Pruébalo en tu mesa', pasos: ['Pon un libro en la mesa y dale un empujón corto. Mira hasta dónde llega solo.', 'Antes de repetirlo sobre una toalla, apuesta: ¿llegará más lejos o menos?', 'Ahora pon otro libro encima y empuja igual. ¿Qué cambió?'] };
/** Lo que la lección guarda sola. No se dicta ni se copia. */
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['Rosa le dio', '50 N × 3 m = 150 J: trabajo es fuerza × distancia'], ['El rozamiento le quitó', '20 N × 3 m = 60 J'], ['Se quedó con', '150 − 60 = 90 J, su energía cinética'], ['Su rapidez', '90 = 10 × v × v, así que v = 3 m/s'], ['A Beto le llegó con', '90 − 4 × 20 = 10 J, a 1 m/s'], ['Con el piso liso', 'nada se pierde: 150 J']], vale: 'Vale con el piso plano, el empujón horizontal y g = 10 m/s².' };
/** Los lugares de esta lección. */
async function mundos(T3, op, root) { const L = api; return { salon: await root.MundoPizarra.abrir(T3, L, op), mercado: root.MundoMercado.abrir(T3, L, root.Gente3D) }; }
const api = { id: 'rosa', unidad: 'fisica.trabajo-y-energia', titulo: 'El carrito de Rosa', tema: 'Trabajo y energía', quien: 'tilo', partes: ['La situación', 'Las fuerzas', 'Metro a metro', 'La rapidez', '¿Le llega a Beto?', '¿Y si el piso es liso?'], enunciado: 'Rosa empuja un carrito de <b>20 kg</b>, que estaba quieto en un piso plano, con <b>50 N</b> horizontales a lo largo de <b>3 m</b>. El coeficiente de rozamiento es <b>0,1</b>. ¿Con qué rapidez lo suelta? <span class="chico">(g = 10 m/s²)</span>', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, PIZARRA, inicio, D, num, mundos, conVoz: 1, respaldo: 'rosa' };
return api;
});
