/* «El cajón en la rampa», fuera de la pizarra: las 39 frases que Tilo ya tiene grabadas, en el patio donde descarga el camión.
   Las flechas del peso se quedan en el cajón; una copia arma un triángulo en una lámina, que voltea despacio y queda con la forma de la rampa. Dos pizarras: las partes del peso y la rapidez.
   El alumno aplana la rampa con su mano y ve crecer la parte que aprieta (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports; let G = root.GUION_PIZARRA; if (n && !G) { const w = global.window; global.window = {}; delete require.cache[require.resolve('../../app/pizarra/guion-tilo.js')]; require('../../app/pizarra/guion-tilo.js'); G = global.window.GUION_PIZARRA; global.window = w; } const api = fabrica(G.rampa, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('./viaje.js') : root.Viaje, n ? require('./acciones.js') : root.AccionesMundo); if (n) module.exports = api; else root.LeccionRampaMundo = api; })(typeof self !== 'undefined' ? self : this, function (GUION, K, V, A) {
'use strict';
// J: lo que el peso jala cuesta abajo, por metro también son los joules que da. f: 0,25 × 160.
const D = { m: 20, P: 200, ang: 36.87, mu: .25, d: 2, J: 120, A: 160, f: 40 }, num = x => String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−').replace('36,87', '37'), { texto } = K;

// ---------- Lo que se escribe ----------
const R = 116, piezas = {
  // Primera cuenta: qué parte del peso jala y qué parte aprieta.
  a1: texto('[o:3] ÷ [h:5] = 0,6', R, 100, 't', 6.4), a2: texto('sen 37° ≈ 0,6', R, 88, 't', 6.4), a3: texto('jala: 0,6 × [h:200 N] = [o:120 N]', 8, 40, 't', 7.4),
  b1: texto('[n:4] ÷ [h:5] = 0,8', R, 74, 't', 6.4), b2: texto('cos 37° ≈ 0,8', R, 62, 't', 6.4), b3: texto('aprieta: 0,8 × [h:200 N] = [n:160 N]', 8, 24, 't', 7.4), ex: texto('valores de examen, aproximados', 8, 8, 't', 5.6),
  // Segunda cuenta: de la energía a la rapidez.
  m1: texto('20 kg ÷ 2 = 10', R, 100, 't', 6.4), m2: texto('10 × [v:rapidez]', R, 86, 't', 6.4), m3: texto('× [v:rapidez]', 128, 74, 't', 6.4), m4: texto('= [e:160 J]', 128, 61, 't', 7.4),
  s1: texto('[e:160] ÷ 10 = 16', 8, 40, 't', 7.4), cu: { tipo: 'granos', n: 16, q: 7, tinta: 'e', en: i => [92 + (i % 4) * 8, 11 + Math.floor(i / 4) * 8] }, s2: texto('[v:4 × 4] = 16', 8, 24, 't', 7.4), s3: texto('[v:v] = [v:4 m/s]', 136, 18, 't', 9),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { todo: [0, 0, 210, 120], izq: [6, 54, 108, 114] }, puntos: { dibujo: [56, 84] } };

// ---------- Cómo empieza ----------
const inicio = Object.assign({ mundo: V.quieta('patio'), camara: V.quieta('llegada'), tilo: V.quieta('disco'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'patio', toma: 'ficha', marco: 'izq' }, w_dib: 0,
  x: 0, ang: D.ang, cam: 5.2, ram: 0, sub: 0, beto: 1, b: 0, atras: 0, fan: 0, fx: 0, cota: 0, baja: 0, cubos: 1, g1: 0, g2: 0, q1: 0, q2: 0, z1: 0, z2: 0, P: 0, J: 0, A: 0, R: 0, N: 0, E: 0, cua: 0, rec: 0, a1: 0, a2: 0, c5: 0, s3: 0, s4: 0, tri: 0, tr2: 0, rCo: 0, n3: 0, n4: 0, n5: 0, c9: 0, c16: 0, c25: 0, vit: 0, pv: 0, rv: 0, alt: 0, k1: 0, k2: 0, k3: 0, vel: 4, ej: 0,
  rA: 0, rM: 0, rQ0: 0, rV0: 0, rP: 0, rJ: 0, rAp: 0, rB: 0, rR: 0, rO: 0, r5: 0, rS: 0, r7: 0, r25: 0, rQ: 0, r1q: 0, r2q: 0, rE: 0, rX1: 0, rX2: 0, rX3: 0, rN: 0, rV: 0, rT: 0, rU: 0, rC: 0, rG: 0 }, Object.fromEntries(Object.keys(piezas).map(k => ['w_' + k, 0])));
const { pon, ya, escribe, mira, senala, suelta, calla, cero, entra, vuelve, mudas } = A(piezas, inicio, 'patio'), cam = (camara, en = 0, dura = 1.3) => ({ en, camara, dura });
const FUERZAS = { P: 1, J: 1, A: 1 }, NADA = cero(['P', 'J', 'A', 'R', 'N', 'E', 'cua', 'rec', 'a1', 'a2', 'c5', 's3', 's4', 'n3', 'n4', 'n5', 'c9', 'c16', 'c25', 'cota', 'baja']);

// ---------- Las acciones ----------
/** De la respuesta de cada uno al mismo hecho: la cuarta parte de lo que aprieta. */
const cuarta = (parte, cuarenta) => [mira('alumno'), senala('fA', parte), pon({ cua: 1 }, parte, .6), pon({ R: 1 }, cuarenta, .4, { mas: -.6 }), ya({ rR: 2 }, cuarenta), senala('fR', cuarenta), suelta()];
const responde = (...l) => [mira('alumno'), ...l, escribe('s3', undefined, .7), suelta()];
const HACE = {
  k1: [pon({ cam: 0 }, 0, 1.6, { curva: z => 1 - (1 - z) * (1 - z) }), mira('camion'), pon({ ram: 1 }, 'rampa', .7), senala('rampa', 'rampa'), pon({ a1: 1 }, 'inclinada', .6), pon({ rA: 1 }, 'treinta', .4), suelta()],
  k2: [calla(0, { a1: 0 }), pon({ sub: 1 }, 0, 1), pon({ rM: 1 }, 'veinte', .4), senala('cajon', 'veinte'), pon({ atras: 1 }, 'suelta', 1, { mas: .3 }), cam('rampa', 'arriba', 1.2), pon({ rM: 0 }, 'suelta', .3), pon({ rQ0: 1 }, 'arriba', .4), pon({ fan: 1 }, 'resbala', .2), pon({ fx: 2 }, 'resbala', 1, { mas: .1, curva: z => z * z }), pon({ cota: 1 }, 'dos', .6), senala('abajo', 'dos'), suelta()],
  k3: [pon({ rQ0: 0 }, 0, .3), pon({ rV0: 1 }, 'rapidez', .4), senala('abajo', 'rapidez'), suelta()],
  l1: [calla(0, { cota: 0, fan: 0 }), mira('alumno', 0, 'abre'), senala('cajon', 'empuja'), suelta('quien'), cam('fuerza', 'entonces', 1.4), pon({ P: 1 }, 'peso', .5), senala('fP', 'peso'), suelta()],
  l2: [cam('rampa', 0, 1.2), senala('piso', 'plano'), ya({ fx: 0 }), suelta('carrito'), pon({ fan: 1 }, 'aqui', .2), pon({ fx: 2 }, 'cajon', .8, { curva: z => z * z }), pon({ baja: 1 }, 'si', .5), senala('abajo', 'cajon'), suelta()],
  l3: [pon({ fan: 0, baja: 0 }, 0, .4), cam('fuerza', 0, 1.3), senala('cajon', 'cajon'), ya({ rP: 3 }, 'doscientos'), senala('fP', 'doscientos'), senala('rampa', 'rampa'), pon({ a1: 1 }, 'inclinada', .5), pon({ J: 1 }, 'parte', .7), pon({ rJ: 1 }, 'jala', .3), senala('fJ', 'parte'), pon({ A: 1 }, 'otra', .7), pon({ rAp: 1 }, 'aprieta', .3), senala('fA', 'otra'), suelta()],
  l3b: [senala('fJ', 'jala'), senala('fA', 'aprieta'), calla('corta', { P: 0, J: 0, A: 0 }), cam('rampa', 'corta', 1.3), pon({ c5: 1 }, 'cinco', .9, { lineal: 1 }), pon({ r5: 1 }, 'partes', .4), senala('rampa', 'cinco'), pon({ rA: 1 }, 'treinta', .3), pon({ rS: 1 }, 'sube', .2), pon({ s3: 1, r5: 0 }, 'sube', .8, { lineal: 1 }), senala('r3', 'sube'), pon({ s4: 1 }, 'avanza', .8, { lineal: 1, mas: -.1 }), senala('r4', 'avanza'), suelta()],
  l3c: [calla(0, { c5: 0, s3: 0, s4: 0, a1: 0 }), cam('fuerza', 0, 1.1), pon(FUERZAS, 0, .5), pon({ rAp: 1 }, 'aprieta', .3), senala('fA', 'aprieta'), pon({ rec: 1 }, 'angulo', .5), pon({ a2: 1 }, 'aparta', .7), senala('fP', 'peso'), pon({ rB: 1 }, 'treinta', .4), suelta()],
  l3d: [calla(0, { rec: 0, a2: 0 }), cam('triangulo', 0, 1.2), pon({ c5: 1 }, 0, .6), pon({ tri: 1 }, 'flechas', 1, { mas: -.1 }), senala('tri', 'triangulo'), pon({ tr2: 1 }, 'triangulo', 2.7, { mas: .25, lineal: 1 }), pon({ rCo: 1 }, 'rampa', .4), senala('rampa', 'rampa', 'abre'), pon({ n5: 1, rCo: 0 }, 'cinco', .3), pon({ n3: 1 }, 'tres', .3), pon({ n4: 1 }, 'cuatro', .3), senala('tri', 'peso'), suelta()],
  l5c: [mira('alumno'), cam('cuadrados', 0, 1.6), pon({ r7: 1 }, 'siete', .4), suelta('mal', 'abre'), pon({ r7: 0 }, 'no', .3), senala('tri', 'flechas'), pon({ c9: 1 }, 'nueve', 1, { mas: -.7, lineal: 1 }), senala('q9', 'nueve'), pon({ c16: 1 }, 'dieciseis', .8, { mas: -.2, lineal: 1 }), senala('q16', 'dieciseis'), pon({ c25: 1 }, 'veinticinco', 1.1, { lineal: 1 }), senala('q25', 'veinticinco'), pon({ r25: 1 }, 'cinco#2', .4), suelta()],
  l4: [...vuelve('ficha', 'izq', 0, 1.2), calla(0, { c9: 0, c16: 0, c25: 0 }), escribe('a1', .5, 'seis'), escribe('a2', 'seno', 'grados'), escribe('a3', 'jala', 'niutons'), suelta()],
  l5: [escribe('b1', 0, 'ocho'), escribe('b2', 'coseno', .7), escribe('b3', 'aprieta', 'niutons'), suelta()], l5b: [mira('alumno'), escribe('ex', 'aproximados', 1.6), suelta()],
  '~rampa': [ya(Object.assign({}, NADA, FUERZAS, { tri: 0, tr2: 0, rP: 2, rJ: 2, rAp: 2 }), .02), ...entra('fuerza', 'izq', 0, 1.4)],
  l5d: [mira('alumno', 0, 'abre'), cam('plana', 'aplanamos', 1.2), senala('punta', 'rampa'), senala('fA', 'parte'), suelta('fin', 'espera')],
  smas: [mira('fA'), mira('punta', 'fin')], smenos: [senala('fJ', 'parte'), senala('fA', 'ahora'), suelta(), mira('punta', 'fin')], sigual: [senala('fP', 'peso'), senala('fA', 'parte'), suelta(), mira('punta', 'fin')], sns: [senala('punta', 'aplanarla'), suelta(), mira('punta', 'fin')],
  '~g37': [pon({ ang: D.ang }, 0, .9), senala('punta', 0), suelta()], '~g25': [pon({ ang: 25 }, 0, .9), senala('punta', 0), suelta()], '~g12': [pon({ ang: 12 }, 0, .9), senala('punta', 0), suelta()],
  l6: [pon({ ang: 0 }, 0, 2), senala('punta', 0), mira('fJ', 'nada'), pon({ rJ: 0 }, 'nada', .3), senala('fA', 'aprieta'), suelta()],
  l7: [mira('alumno', 0, 'asiente'), senala('piso', 'piso'), pon({ ang: D.ang }, 'volvamos', 1.5), senala('punta', 'volvamos'), pon({ rJ: 2 }, 'grados', .3), senala('fP', 'peso'), senala('fA', 'aprieta'), suelta()],
  l8: [cam('fuerza', 0, 1.2), pon({ rO: 1 }, 'cero', .4), senala('rampa', 'coeficiente'), suelta('parte'), pon({ R: .6, rR: 1 }, 'frena', .5), senala('fR', 'frena'), suelta('fin', 'espera')],
  l40: cuarta('cuarta', 'cuarenta#2'), l50: cuarta('cuarta#2', 'cuarenta'), l30: cuarta('cuarta#2', 'cuarenta'), lns: cuarta('cuarta', 'cuarenta'),
  m1: [calla(0, NADA), cam('sigue', 0, 1.1), pon({ x: 1 }, 'metro', 1.1), mira('cajon', 'metro'), pon({ g1: 1 }, 'ciento', .9, { mas: -.3, lineal: 1 }), pon({ rQ: 1 }, 'ciento', .4), senala('cubos', 'da'), pon({ q1: 1 }, 'quita', .7), pon({ r1q: 1 }, 'cuarenta', .3), senala('sueltos', 'quita'), ya({ ej: 80 }, 'quedan'), pon({ z1: 1, rE: 1, rQ: 0 }, 'quedan', .5), senala('cubos', 'quedan'), suelta()],
  m2: [pon({ r1q: 0, rE: 0 }, 0, .25), pon({ x: 2 }, 0, 1), pon({ g2: 1 }, 'ya', .8, { lineal: 1 }), senala('cubos', 'ya'), pon({ q2: 1 }, 'cuanto', .7), pon({ r2q: 1 }, 'cuanto', .3, { mas: .6 }), senala('sueltos2', 'cuanto'), pon({ z2: 1 }, 'lleva', .6, { mas: .5 }), ya({ ej: 160 }, 'ciento'), pon({ rE: 1 }, 'ciento', .3), senala('cubos', 'lleva'), suelta()],
  m3: [pon({ r2q: 0 }, 0, .3), pon({ rX1: 1 }, 'puso', .4), senala('cubos', 'peso'), pon({ rX2: 1 }, 'llevo', .4), senala('sueltos2', 'rozamiento'), pon({ rX3: 1, rE: 0 }, 'trabajo', .4), senala('cubos', 'neto'), suelta()],
  m4: [calla(0, { cubos: .001 }), cam('fuerza', 0, 1.3), pon({ R: 1 }, 'rozamiento', .5), pon({ rR: 1 }, 'rozamiento', .3), senala('fR', 'rozamiento'), pon({ N: 1 }, 'otra', .7), pon({ rN: 1 }, 'normal', .3), senala('fN', 'otra'), pon({ rec: 2 }, 'angulo', .5), ya({ rN: 2 }, 'cero'), suelta()],
  n1: [calla(0, { R: 0, N: 0, rec: 0, cubos: 1 }), ...vuelve('fichaC', 'izq', 0, 1.1), escribe('m1', .6, 'diez'), escribe('m2', 'por', 'rapidez'), escribe('m3', 'otra', 'rapidez#2'), escribe('m4', 'da', 'sesenta'), suelta('fin', 'espera')],
  n4: [mira('alumno', 0, 'celebra'), escribe('s1', 'ciento', 'dieciseis'), escribe('cu', 'cuatro', .6), escribe('s2', undefined, .5), escribe('s3', undefined, .5), suelta()], n16: responde(escribe('s1', 'dieciseis', 'misma'), escribe('cu', 'numero', 1), escribe('s2', 'mismo', .7)), n49: responde(escribe('s1', 'con#2', 'ciento'), escribe('cu', undefined, .3), escribe('s2', undefined, .4)), nns: responde(escribe('s1', 'ciento', 'dieciseis'), escribe('cu', 'cuatro', .8), escribe('s2', undefined, .7)),
  '~baja': [ya({ x: 0, cubos: .001 }, .02), ...entra('abajo', 'izq', 0, 1.4), mira('cajon', 1.3), pon({ x: 2 }, 2, 1, { curva: z => z * z }), pon({ rV: 1 }, 2.9, .3)],
  p1: [mira('alumno', 0, 'asiente'), senala('cajon', 'cuatro'), pon({ rT: 1 }, 'carrito', .4), pon({ b: 1 }, 'beto', 1.9), senala('beto', 'bajo'), suelta()],
  p2: [calla(0), cam('sigue', 'si', 1.2), pon({ E: 1 }, 'subirlo', .4), pon({ x: 1 }, 'subirlo', 1.8), senala('cajon', 'subirlo'), pon({ P: 1 }, 'peso', .4), ya({ rU: 1 }, 'quitaria'), senala('fP', 'peso'), pon({ R: 0 }, 'rozamiento', .1), ya({ rU: 2 }, 'otros'), suelta()],
  p3: [calla(0, { P: 0, E: 0 }), cam('casos', 0, 1), pon({ vit: 1 }, 0, .6), pon({ pv: 1 }, 'peso', .5), pon({ rC: 1 }, 'tres', .3), ya({ k1: 1 }, 'hace'), senala('k0', 'plano'), ya({ k2: 1 }, 'da'), senala('k1', 'bajada'), ya({ k3: 1 }, 'quita'), senala('k2', 'subida'), suelta()],
  p3b: [cam('subida', 0, 1.2), pon({ rC: 0 }, 0, .3), senala('k2', 0), pon({ alt: 1 }, 'guardada', 1), senala('alto', 'guardada'), pon({ rG: 1 }, 'energia', .5), suelta()],
  p4: [calla(0), cam('casos', 0, 1.2), pon({ pv: 0, alt: 0 }, 'tres', .4), pon({ rv: 1 }, 'coeficiente', .6), senala('k1', 'coeficiente'), senala('k2', 'resbalar'), suelta('fin', 'celebra')],
};
const FORMA = { P: ['l4', 'l5', 'l5b', 'n1', 'n4', 'n16', 'n49', 'nns'], V: ['p3', 'p3b', 'p4'], A: ['l6'], Q: ['l5d', 'smas', 'smenos', 'sigual', 'sns', 'l8', 'l40', 'l50', 'l30', 'lns'], M: ['k1', 'k2', 'k3', 'l1', 'l2', 'l3', 'l3b', 'l3c', 'l3d', 'l5c', 'l7', 'm1', 'm2', 'm3', 'm4', 'p1', 'p2'] };
const parte = g => [Math.round(D.P * Math.sin(g * Math.PI / 180)), Math.round(D.P * Math.cos(g * Math.PI / 180))], dice = (g, v) => `Con ${v}°, jala con ${parte(g)[0]} N y aprieta con ${parte(g)[1]} N.`;
const frases = Object.assign(Object.fromEntries(GUION.map(f => [f.id, f])), mudas({ '~rampa': [1.5, 1], '~g37': [2.6, 1, dice(D.ang, 37)], '~g25': [2.6, 1, dice(25, 25)], '~g12': [2.6, 1, dice(12, 12)], '~baja': [3.6, 4] })), CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', escucha: 'E3', duda: 'E5' };
const PASOS = [
  { d: ['k1', 'k2', 'k3', 'l1', 'l2', 'l3', 'l3b', 'l3c', 'l3d', 'l5c', 'l4', 'l5', 'l5b', '~rampa', 'l5d'] },
  { id: 's', preg: 'Si aplanamos la rampa, ¿qué pasa con la parte que aprieta?', ok: 'mas', ops: [['menos', 'Se achica'], ['mas', 'Crece'], ['igual', 'Sigue igual'], ['ns', 'No sé']], va: { menos: 'smenos', mas: 'smas', igual: 'sigual', ns: 'sns' } },
  { busca: 0, fijo: 1, id: 'g', preg: 'Aplánala tú, hasta que aprieten los 200 N completos.', van: [37, 25, 12, 0], dice: { 37: '~g37', 25: '~g25', 12: '~g12', 0: 'l6' }, unidad: '°', dejo: 'hasta dejarla plana' }, { d: ['l7', 'l8'] },
  { id: 'f', preg: '¿Con cuánto frena el rozamiento?', ok: '40', ops: [['50', '50 N'], ['30', '30 N'], ['40', '40 N'], ['ns', 'No sé']], va: { 50: 'l50', 30: 'l30', 40: 'l40', ns: 'lns' } },
  { d: ['m1', 'm2', 'm3', 'm4'] }, { btn: 'Ahora, la rapidez' }, { d: ['n1'] },
  { id: 'v', preg: '¿Con qué rapidez llega abajo?', ok: '4', ops: [['4', '4 m/s'], ['16', '16 m/s'], ['49', '4,9 m/s'], ['ns', 'No sé']], va: { 4: 'n4', 16: 'n16', 49: 'n49', ns: 'nns' } },
  { d: ['~baja', 'p1', 'p2', 'p3', 'p3b', 'p4'] },
  { propio: 'por', preg: 'Explícaselo a alguien con tus palabras: nadie empuja el cajón. ¿De dónde sale su energía, y a dónde se va una parte?', luego: 'Tilo lo diría así: «Se la da el peso, porque el cajón baja. Una parte del peso jala cuesta abajo: 120 J en cada metro. La otra aprieta la rampa, y por eso hay rozamiento, que le quita 40. En 2 metros le quedan 160 J y llega a 4 m/s».' },
];
const INICIA = ['k1', 'l1', 'm1', 'n1', '~baja'];
const CASA = { titulo: 'Pruébalo en tu mesa', pasos: ['Apoya un libro grande sobre otros, como una rampa, y pon encima una goma de borrar.', 'Levanta de a pocos un lado. Antes de cada vez, apuesta: ¿ya resbala?', 'Cuando resbale, detente. Ahí, lo que jala le ganó al rozamiento. Prueba con una moneda: ¿resbala antes o después?'] };
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['El peso, 200 N, hace dos cosas', 'jala con 120 N y aprieta con 160 N: 3, 4 y 5, como la rampa'], ['Si la rampa se aplana', 'jala menos y aprieta más, hasta los 200 N'], ['El rozamiento', 'la cuarta parte de 160 N: 40 N'], ['En 2 metros', '240 − 80 = 160 J, el trabajo neto'], ['Su rapidez', '160 = 10 × v × v, así que v = 4 m/s'], ['La normal', 'va en ángulo recto con el camino: su trabajo es 0'], ['De subida', 'el peso quita, y queda guardado como energía potencial']], vale: 'Vale con el cajón que parte quieto, sen 37° ≈ 0,6, cos 37° ≈ 0,8 y g = 10 m/s².' };
async function mundos(T3, op, root) { const L = api; return { patio: root.MundoPatio.abrir(T3, L, root.Gente3D), salon: await root.MundoPizarra.abrir(T3, L, op) }; }
const api = { id: 'rampa', unidad: 'fisica.trabajo-y-energia', titulo: 'El cajón en la rampa', tema: 'Trabajo y energía', quien: 'tilo', partes: ['La situación', 'Las fuerzas', 'Metro a metro', 'La rapidez', '¿Y de subida?'], enunciado: 'Un cajón de <b>20 kg</b> parte del reposo y resbala <b>2 m</b> por una rampa inclinada <b>37°</b>. El coeficiente de rozamiento entre el cajón y la rampa es <b>0,25</b>. ¿Con qué rapidez llega abajo? <span class="chico">(g = 10 m/s²; sen 37° ≈ 0,6; cos 37° ≈ 0,8)</span>', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, PIZARRA, inicio, D, num, valor: () => ({}), mundos, conVoz: 1, respaldo: 'rampa' };
return api;
});
