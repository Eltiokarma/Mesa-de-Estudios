/* «El carrito sin motor»: la teoría de «Conservación de la energía mecánica» contada por Tilo. Qué pasa en cada frase, qué pregunta y qué queda escrito.
   Las palabras están en guion-energia.js; los metros y los segundos salen de pista.js, no se escriben a mano. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./guion-energia.js') : root.GuionEnergia, n ? require('./pista.js') : root.Pista, n ? require('./guion-energia-voz.js') : (root.TIEMPOS_VOZ || {}).energia, n ? require('./viaje.js') : root.Viaje); if (n) module.exports = api; else root.LeccionEnergia = api; })(typeof self !== 'undefined' ? self : this, function (G, P, Voz, V) {
'use strict';
const R = P.PARQUE, grande = P.suelta(R, R.salida), s15 = R.busca(15, R.salida), media = R.busca(10, R.salida), chico = P.suelta(R, media), curvas = P.suelta(P.CURVAS, 0), gota = P.cae(20);
// Los momentos del viaje, en segundos desde que lo sueltan.
const T = { quince: grande.cuando(s15), valle: grande.cuando(R.valle), cima: grande.cuando(R.cresta), fin: grande.fin, media: chico.fin, valleMedia: chico.cuando(R.valle), gota: gota.fin, curvas: curvas.fin };
/** Desde dónde se puede soltar en «Prueba tú», y qué contesta Tilo. */
const ALTURAS = [5, 10, 15, 18, 20], sale = h => (h === 20 ? R.salida : R.busca(h, R.salida)), responde = h => (h < R.loma ? 'jn' : h === R.loma ? 'jl' : 'js');
const inicio = { mundo: V.quieta('aula'), camara: V.quieta('aula'), tilo: V.quieta('aula'), maqueta: 0, luz: 1, modo: 'motor', sm: 2, h: 20, t: 0, techo: 0, barra: 0, dos: 0, rPot: 0, rCin: 0, rVel: 0, rCota: 0, rLoma: 0, rMec: 0, hielo: 0, tg: 0, tc: 0, bDos: 0, rG: 0, rC: 0, rBajan: 0, rElige: 0, cara: 'calma', mira: 'alumno', senala: null };
const corre = (k, a, b, o = {}) => Object.assign({ dura: (b - a) / (o.ritmo || 1), lineal: 1, pon: { [k]: b } }, o.en === undefined ? {} : { en: o.en }, o.mas ? { mas: o.mas } : {});
/** Tilo flota hasta el lado de una cosa y la acompaña si se mueve (nucleo/paseo.js). Con qué lado, tamaño y altura, en `l`. */
const junto = (punto, en, dura, l, mas) => Object.assign({ en, tilo: `junto:${punto}:${l}`, dura }, mas ? { mas } : {});
const AIRE = { a4: .8, b5: .7, c2: .6, c3: .9, c5: .7, c6: .8, c7: .8, c8: 1, c9: .9, c10: .9, c11: 1, d3: 1, d4: .9, e3: .6, e5: .6, e6: .8, e7: 1, f1: .8, f2: .9, f3: .7 };
const HACE = {
  a1: [{ en: 0, mira: 'alumno', gesto: 'saluda', lado: 'I' }],
  a2: [{ en: .1, gesto: 'proyecta', lado: 'I' }, { en: .25, pon: { maqueta: 1, luz: .62 }, dura: 1.1 }, { en: .3, camara: 'maqueta', dura: 1.8 }, junto('carro', 1.3, 1.5, 'lado=arriba:al=.36'), { en: 'motor', senala: 'carro', mira: 'carro', pon: { sm: R.salida }, dura: 2.6 }, { en: 'suelta', senala: null }],
  a3: [{ en: 0, pon: { modo: 'viaje', h: 20, t: 0 }, dura: 0 }, { en: 0, mira: 'alumno', gesto: 'abre' }, junto('medio', .1, 1.5, 'lado=arriba:al=.4'), { en: 'Y', mira: 'carro' }, corre('t', 0, T.fin, { en: 'aun', ritmo: 1.7 })],
  a4: [{ en: 0, mira: 'alumno' }, { en: 'que', senala: ['carro', 'loma'], mira: 'loma' }, { en: 'motor', mas: .3, senala: null, mira: 'alumno', gesto: 'abre' }],
  b1: [{ en: 0, pon: { t: 0, h: 10 }, dura: 0 }, junto('valle', .05, 1.3, 'lado=arriba:al=.4'), { en: 'Dejo', senala: 'carro', mira: 'carro' }, { en: 'media', pon: { techo: 1 }, dura: .8 }, { en: 'metros', senala: ['carro', 'suelo'] }, { en: 'fin', mas: .1, senala: null }],
  b2: [corre('t', 0, T.valleMedia, { en: 'Al', ritmo: .92 })],
  b3: [corre('t', T.valleMedia, T.media, { en: .2, ritmo: .8 })],
  b4: [{ en: 0, senala: 'carro', mira: 'carro' }, { en: 'altura', senala: ['salida', 'carro'] }, { en: 'regresa', senala: null }, corre('t', T.media, 2 * T.media, { en: 'regresa', ritmo: 2.2 })],
  b5: [{ en: 0, tilo: 'aula', dura: 1.4 }, { en: 0, mira: 'alumno', gesto: 'abre' }],
  b6: [{ en: 0, mira: 'alumno', gesto: 'abre' }, { en: .1, pon: { t: 0, h: 5 }, dura: 0 }, { en: 'soltarlo', senala: 'carro', mira: 'carro' }, { en: 'pase', mira: 'loma', senala: ['carro', 'loma'], pon: { rLoma: 1 } }, { en: 'fin', senala: null, mira: 'alumno' }],
  jn: [{ en: 0, mira: 'carro' }, { en: 'loma', senala: 'loma', mira: 'loma' }, { en: 'fin', senala: null, mira: 'alumno' }],
  jl: [{ en: 0, senala: 'carro', mira: 'carro' }, { en: 'fin', senala: null, mira: 'alumno' }],
  js: [{ en: 0, mira: 'alumno', gesto: 'asiente' }],
  c1: [{ en: 0, pon: { t: 0, h: 20, modo: 'viaje', techo: 0, rLoma: 0, rElige: 0 }, dura: .3 }, { en: 0, mira: 'alumno', gesto: 'llama', lado: 'I' }, { en: 'Sube', tilo: 'carro', dura: 1.7 }, { en: 'Sube', mas: .4, camara: 'cima', dura: 2.6 }, { en: 'Sube', mas: 1.6, mundo: 'parque', dura: 1.7, modo: 'crece' }],
  c2: [{ en: 0, mira: 'camara' }, { en: 'llama', mas: .5, pon: { rCota: 1 } }, { en: 'llama', camara: 'alto', dura: 1.8 }],
  c3: [{ en: 0, pon: { barra: 1 }, dura: 1.3 }, junto('barra', .1, 1.5, 'lado=D:al=.42'), { en: 'toda', senala: ['tope', 'base'], mira: 'barra' }, { en: 'cuatro', pon: { rPot: 1 } }, { en: 'cada', senala: null, mira: 'alumno', gesto: 'abre' }],
  c4: [{ en: 0, tilo: 'carro', dura: .7 }, { en: 0, pon: { rPot: 0, rCota: 0, barra: 0 }, dura: .3 }, { en: .15, camara: 'frente', dura: 1.1 }, corre('t', 0, T.quince, { en: .9 })],
  c5: [{ en: 0, pon: { hielo: 1 }, dura: .35 }, { en: .05, camara: 'quince', dura: 1.5 }, { en: .7, pon: { barra: 1 }, dura: .9 }, junto('barra', .3, 1.5, 'lado=D:al=.42'), { en: '15', pon: { rCota: 1 } }, { en: 'Mira', pon: { dos: 1 } }, { en: 'repartio', senala: ['bPot', 'bCin'], mira: 'barra' }, { en: 'fin', senala: null }],
  c6: [{ en: 0, senala: 'carro', mira: 'carro' }, junto('bPot', '20', 1.4, 'lado=D:al=.42'), { en: 'potencial', senala: 'bPot', mira: 'bPot' }, { en: 'tres', pon: { rPot: 1 } }, { en: 'fin', senala: null, mira: 'alumno' }],
  c7: [junto('bCin', 'parte', 1.4, 'lado=D:al=.42:alto=-.12'), { en: 'perdio', senala: 'bCin', mira: 'bCin' }, { en: 'movimiento', senala: ['carro', 'bCin'], mira: 'alumno' }, { en: 'fin', mas: .1, senala: null }],
  c8: [{ en: 0, mira: 'bCin' }, { en: 'cinetica', pon: { rCin: 1 }, senala: 'bCin' }, { en: 'Con', mira: 'alumno', senala: null }, { en: 'rapidez', senala: ['carro', 'bCin'], mira: 'carro' }, { en: '10', mas: -.3, pon: { rVel: 1, rCota: 0 } }, { en: 'cuenta', senala: null, mira: 'alumno', gesto: 'abre' }],
  c9: [{ en: 0, tilo: 'carro', dura: .6 }, { en: .1, pon: { hielo: 0, rPot: 0, rVel: 0 }, dura: .3 }, { en: .2, camara: 'valle', dura: 1.9 }, corre('t', T.quince, T.valle, { en: .7, ritmo: .8 }), { en: 'Es', pon: { hielo: 1, rVel: 1, rCin: 1 }, dura: .3 }],
  c10: [junto('barra', 0, 1.3, 'lado=D:al=.42'), { en: 0, pon: { rVel: 0 }, dura: .3 }, { en: 'pierde', pon: { t: T.quince }, dura: 1.5 }, { en: 'pierde', pon: { rPot: 1 } }, { en: 'gana', pon: { t: T.valle }, dura: 1.3 }, { en: 'pierde', senala: ['bPot', 'bCin'], mira: 'barra' }, { en: 'fin', mas: .1, senala: null, mira: 'alumno' }],
  c11: [{ en: 0, senala: ['tope', 'base'], mira: 'barra', pon: { rCin: 0, rPot: 0 }, dura: .3 }, { en: 'mecanica', pon: { rMec: 1 } }, { en: 'Sin', senala: null, mira: 'alumno', gesto: 'abre' }, { en: 'suma', senala: ['tope', 'base'] }, { en: 'fin', mas: .1, senala: null }],
  d1: [{ en: 0, camara: 'loma', dura: 1.9 }, { en: 0, tilo: 'disco', dura: 1.6 }, { en: 0, pon: { rMec: 0 }, dura: .3 }, { en: 'loma', senala: 'loma', mira: 'loma' }, { en: '15', senala: ['loma', 'pieLoma'], pon: { rLoma: 1 } }, { en: 'fin', senala: null, mira: 'alumno' }],
  d2: [{ en: 0, mira: 'alumno', gesto: 'espera', lado: 'I' }],
  da: [{ en: 0, mira: 'alumno', gesto: 'abre' }], db: [{ en: 0, mira: 'alumno', gesto: 'asiente' }], dc: [{ en: 0, mira: 'alumno', gesto: 'abre' }], dn: [{ en: 0, mira: 'alumno', gesto: 'abre' }],
  d3: [{ en: 0, pon: { hielo: 0 }, dura: .3 }, junto('barra', .1, 1.9, 'lado=D:al=.4'), corre('t', T.valle, T.cima, { en: .2, ritmo: .82 }), { en: 'cima', mira: 'carro' }, { en: '15', senala: 'carro', mira: 'carro' }, { en: 'altura', pon: { rLoma: 0, rCota: 1 } }, { en: 'queda', mas: .5, pon: { hielo: 1 }, dura: .3 }, { en: 'tres', pon: { rPot: 1 }, senala: 'bPot', mira: 'bPot' }, { en: 'una', pon: { rCin: 1 }, senala: ['bPot', 'bCin'], mira: 'bCin' }, { en: 'fin', senala: null }],
  d4: [{ en: 0, mira: 'alumno', gesto: 'asiente' }, { en: 'vamos', pon: { rVel: 1, rCota: 0 }, senala: 'carro', mira: 'carro' }, { en: 'igual', senala: null, mira: 'alumno', gesto: 'abre' }],
  e1: [{ en: 0, gesto: 'barre', lado: 'I', mira: 'alumno' }, { en: .15, mundo: 'cascada', dura: 1.5, modo: 'puerta' }, { en: .1, pon: { hielo: 0, rPot: 0, rCin: 0, rVel: 0 }, dura: .3 }, { en: .16, camara: 'cascada', dura: 0 }, { en: .16, tilo: 'roca', dura: 0 }, { en: 'cascada', mas: -.4, senala: 'agua', mira: 'agua' }, { en: 'baja', senala: ['alta', 'poza'] }, { en: 'fin', senala: null }],
  e2: [junto('curvas', 0, 1.7, 'lado=D:al=.38'), { en: 'pista', senala: 'curvas', mira: 'curvas' }, { en: 'tambien', senala: ['alta', 'altaC'], pon: { rBajan: 1 } }, { en: 'fin', senala: null, mira: 'alumno' }],
  e3: [junto('entre', 0, 1.7, 'lado=arriba:al=.34'), { en: 'gota', senala: 'gota', mira: 'gota' }, { en: 'carrito', senala: ['gota', 'carroC'], mira: 'carroC' }, { en: 'Supon', senala: null, mira: 'alumno', gesto: 'abre' }, { en: 'Supon', pon: { bDos: 1, rBajan: 0 }, dura: 1 }, { en: 'nada', tilo: 'disco', dura: .9, hasta: 'fin' }],
  e4: [{ en: 0, mira: 'alumno', gesto: 'espera', lado: 'I' }],
  ea: [{ en: 0, mira: 'alumno', gesto: 'abre' }], eb: [{ en: 0, mira: 'alumno', gesto: 'abre' }], ec: [{ en: 0, mira: 'alumno', gesto: 'asiente' }], en: [{ en: 0, mira: 'alumno', gesto: 'abre' }],
  e5: [{ en: .15, mira: 'gota' }, { en: .3, dura: T.gota * 1.15, lineal: 1, pon: { tg: T.gota, tc: T.gota } }, { en: .3, senala: ['gota', 'carroC'] }, { en: 'Llega#2', pon: { hielo: 1 }, dura: .3 }, { en: 'Llega#2', senala: 'gota', pon: { rG: 1 } }, { en: 'fin', senala: null }],
  e6: [{ en: 0, pon: { hielo: 0 }, dura: .2 }, { en: 0, mira: 'carroC' }, junto('bCarro', 0, 1.6, 'lado=D:al=.4'), corre('tc', T.gota, T.curvas, { en: .1, ritmo: 1.8 }), { en: 'tambien', senala: 'carroC' }, { en: '20', senala: ['carroC', 'gota'], pon: { rC: 1 } }, { en: 'fin', mas: .1, senala: null }],
  e7: [{ en: 0, mira: 'alumno', gesto: 'abre' }, { en: 'partieron', senala: ['alta', 'altaC'] }, { en: 'bajaron', pon: { rBajan: 1 } }, { en: 'metros', senala: null }, { en: 'Si', mira: 'alumno', gesto: 'propio' }],
  f1: [{ en: 0, mundo: 'aula', dura: 1.4, modo: 'puerta' }, { en: 0, pon: { bDos: 0, rG: 0, rC: 0, rBajan: 0 }, dura: 0 }, { en: .02, camara: 'maqueta', dura: 0 }, { en: .02, tilo: 'aula', dura: 0 }, { en: .02, pon: { t: 0, h: 20, barra: 0, dos: 0, modo: 'viaje', techo: 0 }, dura: 0 }, { en: 'carrito', mas: .5, senala: 'carro', mira: 'carro' }, { en: 'subir', senala: 'loma', mira: 'loma' }, { en: 'motor', senala: null, mira: 'alumno', gesto: 'abre' }],
  f2: [junto('medio', 0, 1.5, 'lado=arriba:al=.4'), { en: 0, mira: 'alumno' }, { en: 'salida', senala: 'salida', mira: 'carro' }, { en: 'alto', senala: ['salida', 'suelo'] }, { en: 'fin', senala: null, mira: 'alumno' }],
  f3: [{ en: 0, mira: 'carro' }, corre('t', 0, T.valle, { en: .1, ritmo: 1.5 }), { en: .1, senala: 'carro' }, corre('t', T.valle, T.cima, { en: 'subir', mas: -.3, ritmo: 1.1 }), { en: 'altura', senala: ['salida', 'carro'] }, { en: 'fin', senala: null, mira: 'alumno' }],
  f4: [corre('t', T.cima, T.fin, { en: .1, ritmo: 1.2 }), { en: 0, mira: 'alumno', gesto: 'abre' }, { en: 'mira', tilo: 'aula', dura: 1.5 }, { en: 'rapidez', gesto: 'celebra' }],
};
/** La voz de Tilo, ya grabada: los segundos de cada palabra y la boca. `aire`: lo que calla después, cuando la idea lo pide. */
const frases = Object.fromEntries(G.FRASES.map(([id, p, cara, sub]) => [id, Object.assign({ id, p, cara, sub }, Voz[id], AIRE[id] ? { aire: AIRE[id] } : {})])), CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', escucha: 'E3', duda: 'E5' };
const PASOS = [
  { d: ['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6'] },
  { juega: 'altura', preg: '¿Desde qué altura lo sueltas para que pase la loma?' },
  { d: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'd1', 'd2'] },
  { id: 'loma', preg: 'La loma mide 15 metros. ¿Con qué rapidez pasaremos por la cima?', ok: 'b', ops: [['a', 'Menos de 10 m/s'], ['b', '10 m/s'], ['c', 'Más de 10 m/s'], ['n', 'No sé']], va: { a: 'da', b: 'db', c: 'dc', n: 'dn' } },
  { d: ['d3', 'd4', 'e1', 'e2', 'e3', 'e4'] },
  { id: 'llegar', preg: '¿Cuál tendrá más rapidez en el momento de llegar abajo?', ok: 'c', ops: [['a', 'La gota, que cae derecho'], ['b', 'El carrito, que recorre más'], ['c', 'Los dos, la misma'], ['n', 'No sé']], va: { a: 'ea', b: 'eb', c: 'ec', n: 'en' } },
  { d: ['e5', 'e6', 'e7', 'f1', 'f2', 'f3', 'f4'] },
];
/** Por dónde empieza cada parte, para volver a ella. */
const INICIA = ['a1', 'b1', 'c1', 'd1', 'e1', 'f1'];
/** Lo que la lección guarda sola. No se dicta ni se copia (docs/formas-de-explicar.md). */
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['Energía mecánica', 'E<sub>M</sub> = E<sub>C</sub> + E<sub>PG</sub>'], ['Si parte quieto y nada frena', 'v² = 2 · g · (metros que bajó)'], ['A 15 m, si salió de 20 m', 'E<sub>PG</sub> es 3/4 del total y E<sub>C</sub> es 1/4'], ['Bajó 5 m', 'v² = 2 · 10 · 5 = 100, así que v = 10 m/s'], ['Bajó 20 m', 'v² = 2 · 10 · 20 = 400, así que v = 20 m/s']], vale: 'Vale si solo actúan el peso y la pista, y nada frena. Aquí g = 10 m/s². Ojo: con cuatro veces la bajada, la rapidez es solo el doble.' };
return { id: 'energia', conVoz: 1, pasea: 1, juegaDesde: { rElige: 0, rLoma: 1, h: 20, t: T.cima }, unidad: 'fisica.trabajo-y-energia', idea: 'conservacion-energia', titulo: 'El carrito sin motor', tema: 'Conservación de la energía mecánica', quien: 'tilo', partes: G.PARTES, enunciado: 'Un motor sube el carrito de una montaña rusa hasta <b>20 metros</b> de altura y ahí lo suelta. El carrito baja hasta el suelo y después sube una loma de <b>15 metros</b>. ¿Qué lo hace subir, si ya no hay motor?', frases, HACE, CARA, PASOS, INICIA, DESCUBRISTE, inicio, T, R, ALTURAS, sale, responde, grande, curvas, gota, alturaDe: h => P.suelta(R, sale(h), h === R.loma ? { hasta: R.cresta } : {}) };
});
