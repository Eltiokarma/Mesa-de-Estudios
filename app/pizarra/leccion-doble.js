/* «Rosa, con el doble», para que Tilo lo haga en la pizarra: el mismo mercado con 40 kg, 60 N y 4 m (docs/pizarra-viva.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./mundo-carrito.js') : root.MundoCarrito); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).doble = api; })(typeof self !== 'undefined' ? self : this, function (K, C) {
'use strict';
const { texto, trazo, cota, partes, franja, ESCRIBE, DIBUJA, BORRA, RESALTA, TOCA, RECORRE, MUEVE, CAMARA, NS } = K, { X, PISO, CX, CA } = C;
const D = { m: 40, F: 60, mu: .1, d: 4, f: 40, n: .055, doble: 1 }, W = C.mundo(D), BX = 14, A1 = { rapidez: 1.4 }, A2 = { rapidez: 1.8 }, ren = (t, y, tinta, mas) => texto(t, CX, y, tinta, CA, mas);
const xa = CX + K.ancho('ahora: v =', 5.7), intento = v => `20 × [v:${v}] × [v:${v}] = [e:${20 * v * v} J]`, xf = 55 + K.ancho('0,1 × 400 N =', 4.4), pi = X(4) - 1;
const P = Object.assign({}, W.piezas, {
  kg: texto('40 kg', V => W.x(V) - 11, PISO + 23.6, 't', 5.7), dos: texto('= 2 × 20 kg', V => W.x(V) + 8.5, PISO + 23.6, 't', 5.7), cota4: trazo(cota(X(0), X(4), 13), 't', .9), t4m: texto('4 m', X(2) - 4, 5.4, 't', 5),
  antes: texto('antes: [v:v = 3 m/s]', CX, 81, 't', 5.7), ...partes('ah', 'ahora: [v:v =]', [], CX, 71, 't', 5.7), q: texto('?', xa, 71, 'v', 5.7), v2: texto('2 m/s', xa, 71, 'v', 5.7), pm: texto('¿más?', xa + 6, 71, 't', 5.7), pl: texto('¿menos?', xa + 6, 71, 't', 5.7), pi: texto('¿igual?', xa + 6, 71, 't', 5.7),
  apr: texto('aprieta: [n:400 N]', 55, 50, 't', 4.4), coe: texto('coeficiente: 0,1', 55, 42, 't', 4.4), fro: texto('0,1 × [n:400 N] =', 55, 34, 't', 4.4), fq: texto('?', xf, 34, 'i', 4.4), f40: texto('40 N', xf, 34, 'i', 4.4), f20: texto('20', xf, 34, 't', 4.4), f4: texto('4', xf, 34, 't', 4.4), tacha: trazo([[[xf - 1, 34.6], [xf + 6.5, 38]]], 'h', .9, { encima: 1 }), f40b: texto('40 N', xf + 8, 34, 'i', 4.4),
  ...partes('ho', 'ahora: [o:60 J] − [i:40 J] = [e:20 J]', [6, 9, 13], BX, 67.4, 't', 4.4), an: texto('antes: [o:50 J] − [i:20 J] = [e:30 J]', BX, 75.6, 't', 4.4),
  jq: texto('?', pi, PISO + 19, 'h', 7), p80: texto('¿80 J?', pi, PISO + 27, 't', 4.5), p240: texto('¿240?', pi, PISO + 27, 't', 4.5), p160: texto('¿160?', pi, PISO + 27, 't', 4.5), tachaP: trazo([[[pi - 1, PISO + 26.5], [pi + 13, PISO + 32]]], 'h', 1, { encima: 1 }),
  t1: ren('Rosa', 61, 'o'), n1: ren('240 J', 61, 'o', { x: CX + 42, fin: 1 }), t2: ren('frena', 51, 'i'), n2: ren('−160 J', 51, 'i', { x: CX + 42, fin: 1 }), raya: trazo([[[CX, 47], [CX + 43, 47]]], 't', .7), t3: ren('neto', 39.5, 'e'), n3: ren('80 J', 39.5, 'e', { x: CX + 42, fin: 1 }),
  ...partes('fo', '20 × [v:v] × [v:v] = [e:80 J]', [2, 4, 6], CX, 26, 't', 5), mitad: texto('40 kg ÷ 2', CX, 19.4, 't', 3.9), cuad: C.cuadrado, meta: texto('meta: [e:80 J]', C.GX - 1, 26.5, 't', 3.8), ...Object.fromEntries([1, 2, 3, 4, 5].map(v => ['i' + v, ren(intento(v), 11, 't')])),
  ...partes('s', '[e:80] ÷ 20 = 4', [], CX, 11, 't', CA), ...partes('w', '[v:v] × [v:v] = 4 = [v:2 × 2]', [5], CX, 2.4, 't', CA),
  c1: texto('más masa que mover', BX, 59.4, 't', 4.4), c2: texto('aprieta más', BX, 51.8, 'n', 4.4), c3: texto('frena más', BX, 44.2, 'i', 4.4),
});
const INI = { pc: [0, 4, 150, 70], cel: [0, -16, 150, 76] }, DIST = { pc: [0, 0, 112, 64], cel: [8, -12, 102, 78] }, CERCA = { pc: [0, 2, 88, 53], cel: [3, -17, 85, 65] }, COEF = { pc: [3, 2, 109, 60], cel: [28, 0, 110, 80] }, BLOQ = { pc: [6, 6, 104, 82], cel: [15, -4, 97, 78] }, CARRO = { pc: [6, 6, 92, 58], cel: [15, -4, 97, 78] }, SIGUE = { pc: [16, 6, 112, 60], cel: [29, -9, 110, 72] }, ANCHO = { pc: [0, 6, 146, 86], cel: [2, 0, 146, 92] }, RAP = { pc: [146, 32, 226, 94], cel: [148, 34, 222, 94] }, CTA1 = { pc: [150, 34, 214, 90], cel: [150, 26, 214, 90] }, CTA2 = { pc: [150, 0, 226, 57], cel: [150, -2, 226, 58] };
const piezas = Object.assign({ f20j: franja(P, 'ho_3', undefined, undefined, 'e'), f80: franja(P, 'n3'), fi: franja(P, 'i2', 6, 9, 'e'), fv: franja(P, 'v2'), ff: franja(P, 'f40'), ffb: franja(P, 'f40b') }, P);
const def = { mira: INI, w: 236, h: 90, magia: true, sitios: [[146, 128], [999, 246]], inicio: Object.assign({}, W.V0, { ent: 240 }), hay: ['rosa', 'carro', 'cuad'], piezas };
delete piezas.beto;

const intentos = S => [1, 2, 3, 4, 5].filter(v => S.u['i' + v] > 0).map(v => 'i' + v), prueba = v => S => [...(intentos(S).length ? [BORRA(intentos(S), 0, A2)] : []), MUEVE({ l: v }, C.esquina, undefined, .7), ESCRIBE('i' + v, undefined, undefined, A1)];
const hay = (S, ...l) => l.filter(k => S.u[k] > 0), corrige = (k, w1, w2, w3) => [BORRA(['fq'], 0), ESCRIBE(k, w1), DIBUJA('tacha', w2), ESCRIBE('f40b', w3), RESALTA('ffb'), ESCRIBE('nroz')], bien = w => [BORRA(['fq'], 0), ESCRIBE('f40', w), RESALTA('ff'), ESCRIBE('nroz')], dice = k => [BORRA(['jq'], 0), ESCRIBE(k)];
const frases = {
  g1: [MUEVE({ ent: 0 }, W.llega, 0, 1.6), DIBUJA('piso', undefined, undefined, { rapidez: 1.5 }), CAMARA({ pc: INI.pc, cel: [0, -12, 108, 84] }), ESCRIBE('kg', 'cuarenta', 'kilogramos'), ESCRIBE('dos', 'el doble')],
  g2: [CAMARA(DIST, 0), DIBUJA('F', 'más fuerte'), ESCRIBE('nF', 'sesenta', 'niutons'), DIBUJA('cota4', 'más lejos'), ESCRIBE('t4m', 'cuatro')],
  g3: [CAMARA(RAP, 0), ESCRIBE('antes', 'la otra', 'segundo'), ESCRIBE('ah_0', 'ahora'), ESCRIBE('q')],
  gmas: [ESCRIBE('pm', 'más fuerza')], gigual: [ESCRIBE('pi', 0)], glento: [ESCRIBE('pl', 0)], gns: [],
  h1: [CAMARA(CERCA, 0), BORRA(['cota4', 't4m', 'kg', 'dos'], undefined, { rapidez: 1.8, ancho: 12 }), DIBUJA('peso', 'aprieta', 'piso'), ESCRIBE('nm', undefined, undefined, A2), ESCRIBE('np', 'cuatrocientos', undefined, A1), TOCA([X(0) - 3, PISO + 2], 'son los', .6), CAMARA(COEF), ESCRIBE('apr', undefined, undefined, A2), ESCRIBE('coe', 'el coeficiente', 'uno')],
  h2: [DIBUJA('roz', 0), ESCRIBE('frena', 'frena'), ESCRIBE('fro', undefined, undefined, A1), ESCRIBE('fq')],
  h40: bien('la décima'), h20: corrige('f20', 0, 'si aprieta', 'cuarenta'), h4: corrige('f4', 0, 'no es', 'cuarenta'), hns: bien('cuarenta'),
  '~limpia': S => [BORRA(hay(S, 'apr', 'coe', 'fro', 'f40', 'f20', 'f4', 'tacha', 'f40b', 'ff', 'ffb'), 0, { rapidez: 2 }), CAMARA(CERCA), BORRA(hay(S, 'peso', 'nm', 'np'), undefined, { rapidez: 2 }), DIBUJA('metros', undefined, undefined, A1)],
  i1: [CAMARA(CARRO, 0), ...W.avanza(1, { mueve: 'un metro', entran: 'rosa', van: 'el rozamiento', lleva: 'quedan', dura: .8 })],
  i2: [CAMARA(BLOQ, 0), ESCRIBE('an', 'la otra', undefined, A2), ...[0, 1, 2, 3].map(i => ESCRIBE('ho_' + i, i ? undefined : 'ahora', undefined, A2)), RESALTA('f20j', 'y queda')],
  i3: [CAMARA(SIGUE, 0), RECORRE([[X(1) + 2, PISO + 3], [X(4) + 1, PISO + 3]], 0, 'metros'), ESCRIBE('jq', 'cuánta')],
  i80: dice('p80'), i240: dice('p240'), i160: dice('p160'), ins: [],
  i4: S => [...W.avanza(2, { junto: 1, mueve: 0, lleva: 'cuarenta', dura: .8 }), ...W.avanza(3, { junto: 1, mueve: 'tres', lleva: 'sesenta', dura: .8 }), ...W.avanza(4, { junto: 1, mueve: 'cuatro', lleva: 'ochenta', dura: .8 }).flatMap(a => (a.que === 'j4' && S.u.jq > 0 ? [BORRA(['jq']), a] : [a])), ...(hay(S, 'p240', 'p160').length ? [DIBUJA('tachaP')] : [])],
  i5: [CAMARA(CTA1, 0), ESCRIBE('t1', 0, undefined, A2), ESCRIBE('n1', 'doscientos', undefined, A1), ESCRIBE('t2', 'el rozamiento', undefined, A2), ESCRIBE('n2', 'ciento', undefined, A1), DIBUJA('raya', undefined, undefined, A1), ESCRIBE('t3', 'el trabajo', undefined, A1), ESCRIBE('n3', 'ochenta', undefined, A1), RESALTA('f80')],
  j1: [CAMARA(CTA2, 0), ESCRIBE('mitad', 'la mitad', 'masa'), ESCRIBE('fo_0', 'veinte'), ESCRIBE('fo_1', 'por la', 'rapidez#2'), ESCRIBE('fo_2', 'y otra', 'rapidez#3'), ESCRIBE('fo_3', 'ochenta'), ESCRIBE('meta', undefined, undefined, A2)],
  j2: [ESCRIBE('i1', 0, undefined, A1), MUEVE({ l: 1 }, C.esquina, undefined, .5)],
  jt1: prueba(1), jt3: prueba(3), jt4: prueba(4), jt5: prueba(5),
  j3: S => [...prueba(2)(S), RESALTA('fi'), BORRA(['i2', 'fi'], undefined, A2), ESCRIBE('s_0', 'ochenta', undefined, A1), ESCRIBE('w_0', 'dos', undefined, A1), ESCRIBE('w_1', undefined, undefined, A1)],
  '~sale': S => [CAMARA(ANCHO, 0), BORRA(hay(S, 'g1', 'g2', 'g3', 'g4', 'j4', 'p80', 'p240', 'p160', 'tachaP'), 0, { ancho: 16, rapidez: 2.2 }), BORRA(hay(S, 'r1', 'r2', 'r3', 'r4', 'F', 'nF', 'roz', 'frena', 'nroz'), undefined, { ancho: 15, rapidez: 2.2 }), MUEVE({ x: 0 }, W.toma, undefined, 1.3), { haz: 'corre', V: t => ({ x: Math.min(4, .25 * t * t) }), dura: 4, agarra: W.toma }],
  j4: S => [CAMARA(RAP, 0), BORRA(hay(S, 'q', 'pm', 'pl', 'pi'), 0, A1), ESCRIBE('v2', 'más lento'), RESALTA('fv')],
  j5: [CAMARA(BLOQ, 0), ESCRIBE('c1', 0, undefined, A2), ESCRIBE('c2', 'aprieta', undefined, A2), ESCRIBE('c3', 'el rozamiento', undefined, A2)],
  j6: [TOCA([X(4) + 3, PISO + 7], 'el empujón', .8), TOCA([BX + 22, 57.6], 'cuánta', .7), TOCA([BX + 14, 42.6], 'cuánto', .7), CAMARA({ pc: 'todo', cel: BLOQ.cel }, ['fin', -.6], 1.4)],
};
const o = (c, t) => `<b class="${c}">${t}</b>`;
const pasos = { partes: ['La situación', 'El rozamiento', 'Metro a metro', 'La rapidez', '¿Por qué salió más lento?'], ini: ['g1', 'h1', 'i1', 'j1', 'j4'], cierre: 'Más masa: más energía por cada m/s, y más rozamiento.',
  enunciado: `En el mismo piso, el carrito de Rosa tiene ahora <b>40 kg</b>. Ella lo empuja desde el reposo con ${o('o', '60 N')} horizontales a lo largo de <b>4 m</b>. El coeficiente de rozamiento sigue en ${o('i', '0,1')}. ¿Con qué rapidez lo suelta? (g = 10 m/s²)`,
  pasos: [{ d: ['g1', 'g2', 'g3'] }, { op: 'g', preg: 'Antes salió a 3 m/s. ¿Y ahora?', ops: [['mas', 'Más rápido'], ['lento', 'Más lento'], ['igual', 'Igual'], NS], luego: ['h1', 'h2'] },
    { op: 'h', preg: '¿Con cuánto frena ahora el rozamiento?', ops: [['20', '20 N'], ['40', '40 N'], ['4', '4 N'], NS], ok: '40', luego: ['~limpia', 'i1', 'i2', 'i3'] },
    { op: 'i', preg: '¿Con cuánta energía lo suelta?', ops: [['240', '240 J'], ['160', '160 J'], ['80', '80 J'], NS], ok: '80', antes: ['i4'], luego: ['i5'] },
    { btn: 'Ahora, la rapidez' }, { d: ['j1', 'j2'] }, { busca: 2, t: 'jt', max: 5, preg: '¿Con qué rapidez lleva 80 J?', luego: ['j3', '~sale', 'j4', 'j5', 'j6'] }] };
return { id: 'doble', nombre: 'Rosa, con el doble', corto: 'El doble', tema: 'Trabajo y energía', voz: 'voz2.js', def, frases, pasos, datos: D, mundo: W };
});
