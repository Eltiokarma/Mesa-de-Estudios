/* «Dos que se contradicen», para que Faro lo haga en su pizarra: verdades y mentiras por el camino corto. Si uno niega exactamente lo que dice el otro, entre los dos hay una sola verdad (docs/pizarra-viva.md). Va con subtítulos.
   Qué letrero dice la verdad no está escrito a mano: sale de `dicen`, según dónde esté el premio. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz, n ? require('./guion-letreros.js') : (root.GUION_PIZARRA || {}).letreros); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).letreros = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz, grabado) {
'use strict';
const { texto, trazo, franja, gente, ESCRIBE, DIBUJA, SIEMBRA, BORRA, TOCA, MUEVE, CUENTA, ELIGE, CAMARA, NS } = K, C = { centro: 1 }, AL = 7.3, M = 150, H2 = 300, X = [27, 75, 123], YC = 28;
/** Las cajas: 0 roja, 1 azul, 2 verde. Los amigos: 0 Ana, 1 Beto, 2 Caro. Cada función dice si lo que se afirma es verdad cuando el premio (o el culpable) es d. `sueltos`: dos que chocan sin negarse. */
const dicen = [d => d === 0, d => d !== 1, d => d !== 0], dicen2 = [d => d === 1, d => d !== 1, d => d !== 2], sueltos = [d => d === 0, d => d === 1];
const caja = (c, y = YC) => [[[c - 17, y + 17], [c - 17, y], [c + 17, y], [c + 17, y + 17]], [[c - 20, y + 17], [c + 20, y + 17], [c + 20, y + 22.5], [c - 20, y + 22.5], [c - 20, y + 17]]], bien = (a, b) => [[[a - 3.8, b + 3.4], [a - .8, b], [a + 4.4, b + 7.6]]], mal = (a, b) => [[[a - 3.4, b + 7], [a + 3.4, b]], [[a + 3.4, b + 7], [a - 3.4, b]]];
/** El premio: dorado donde está de verdad, gris donde solo se supone. */
const estrella = m => `<path d="${Array.from({ length: 10 }, (_, i) => { const g = Math.PI * (i / 5 - .5), r = i % 2 ? 3 : 6.6; return `${i ? 'L' : 'M'}${(r * Math.cos(g)).toFixed(2)} ${(r * Math.sin(g)).toFixed(2)}`; }).join('')}Z" ${m} stroke-linejoin="round"/>`, FORMAS = { o: estrella('fill="var(--lapiz)" stroke="var(--trazo)" stroke-width=".7"'), g: estrella('fill="var(--metal)" stroke="var(--metal2)" stroke-width=".9"') };
const persona = o => `<g transform="translate(-1.5 0) scale(.36)">${gente(Object.assign({ m1: [12, -32], m2: [-6, -32], feliz: .5 }, o))}</g>`, ELLOS = { ana: persona({ ropa: 'var(--rosa)', ropa2: 'var(--rosa2)', gorra: 'var(--toldo2)', trenza: 1 }), beto: persona({ ropa: 'var(--beto)', ropa2: 'var(--beto2)', gorra: 'var(--gorra)' }), caro: persona({ ropa: 'var(--manga)', ropa2: 'var(--puno)', sombrero: 'var(--paja)', trenza: 1 }) }, QUIEN = ['ana', 'beto', 'caro'];
const puente = (a, b, y, h) => { const l = Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [a + (b - a) * u, y + h * Math.sin(Math.PI * u)]; }); return [l, [[a - 2.4, y], [a + 2.4, y]], [[b - 2.4, y], [b + 2.4, y]]]; };
/** Dónde va el premio. p: en qué caja · s: cuánto ha salido de ella, y se va de canto · h: cuánto le falta para caer · gris: si solo se supone. */
const premio = V => [X[V.p] - 23 * V.s, YC + 9 + V.h + 6 * Math.sin(Math.PI * V.s), V.gris ? 'g' : 'o', 1 - V.s];
const YM = 16, YT = 58, P = {
  cajas: trazo(caja(X[0]), 'v', 1.6), cajas1: trazo(caja(X[1]), 'e', 1.6), cajas2: trazo(caja(X[2]), 'i', 1.6), regla: texto('Solo un letrero dice la verdad.', 75, 80, 't', AL, C),
  l0: texto('Está aquí.', X[0], 58.5, 'v', AL, C), l1: texto('No está', X[1], 66.5, 'e', AL, C), l1b: texto('aquí.', X[1], 56.8, 'e', AL, C), l2: texto('No está en', X[2], 66.5, 'i', AL, C), l2b: texto('la roja.', X[2], 56.8, 'i', AL, C),
  premio: { tipo: 'granos', n: 1, q: 9, tinta: 'o', formas: FORMAS, en: (i, V) => premio(V) },
  una: texto('una verdad', 75, 1.6, 'o', AL, C), lazo: trazo(puente(X[0], X[2], 24, -12.4), 'o', 1.5, { encima: 1 }),
  // Cuándo sirve: la condición, y dos letreros que chocan sin negarse.
  z0: texto('Sirve solo si uno niega', M + 75, 80, 't', AL, C), z1: texto('[o:exactamente] lo que dice el otro.', M + 75, 69.6, 't', AL, C), s0: texto('Está en la [v:roja].', M + 39, 52, 't', AL, C), s1: texto('Está en la [e:azul].', M + 111, 52, 't', AL, C), ms0: trazo(mal(M + 39, 38), 'v', 1.8), ms1: trazo(mal(M + 111, 38), 'v', 1.8), cajaV: trazo(caja(M + 75, 7), 'i', 1.6), premio2: { tipo: 'granos', n: 1, q: 9, tinta: 'o', formas: FORMAS, en: () => [M + 75, 16, 'g'] },
  regla2: texto('Solo uno dice la verdad.', H2 + 75, 80, 't', AL, C), ellos: { tipo: 'granos', n: 3, q: 27, tinta: 't', formas: ELLOS, en: i => [H2 + X[i], 13, QUIEN[i]] }, n0: texto('Ana', H2 + X[0], 2.6, 't', AL, C), n1: texto('Beto', H2 + X[1], 2.6, 't', AL, C), n2: texto('Caro', H2 + X[2], 2.6, 't', AL, C),
  d0: texto('Fue Beto.', H2 + X[0], 47, 'v', AL, C), d1: texto('No fui yo.', H2 + X[1], 47, 'e', AL, C), d2: texto('Yo no fui.', H2 + X[2], 47, 'i', AL, C), lazo2: trazo(puente(H2 + X[0], H2 + X[1], YT, 6), 'o', 1.5), una2: texto('una verdad', H2 + 51, 67, 'o', AL, C), m2: trazo(mal(H2 + X[2], YT), 'v', 1.8), aro: trazo([Array.from({ length: 31 }, (_, i) => { const g = i / 30 * 2 * Math.PI + 1.6; return [H2 + X[2] + 13 * Math.cos(g), 27.6 + 16.8 * Math.sin(g)]; })], 'o', 1.6, { encima: 1 }),
};
for (const i of [0, 1, 2]) { if (i !== 1) P['si' + i] = trazo(bien(X[i], YM), 'i', 1.8); P['no' + i] = trazo(mal(X[i], YM), 'v', 1.8); }
/** Lo que enciende al señalarlo, por detrás. Se apaga apenas empieza otra cosa (`g` y `k` los pone «cuenta»). */
const fondo = k => franja(P, k).de, luz = (g, l, grueso) => trazo(V => (V.g === g ? l.slice(0, V.k).flat() : []), 'lapiz', grueso, { velo: .5 });
const piezas = Object.assign({ luz1: luz('letreros', [fondo('l0'), [...fondo('l2'), ...fondo('l2b')]], 9.7), luz2: luz('par', [P.lazo2.de.slice(0, 1), P.m2.de], 6) }, P);
/** Las marcas de cada letrero si el premio está en d, y solo las de los dos que se niegan. */
const marcas = d => [0, 1, 2].map(i => (dicen[i](d) ? 'si' : 'no') + i), par = d => marcas(d).filter(k => k.slice(-1) !== '1');
const zona = x => ({ pc: [x + 2, -.5, x + 148, 88], cel: [x + 2, -20, x + 148, 89] }), VISTA = zona(0), MEDIO = zona(M), OTRA = zona(H2);
const def = { quien: 'faro', mira: VISTA, w: 452, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { p: 0, s: 0, h: 0, gris: 1, g: '', k: 0, z: 0 }, hay: [], piezas }, L = { rapidez: 1.4 }, YA = { rapidez: 2.2 }, ENCIENDE = (que, p, g, en, desde) => CUENTA(que, 'z', p, en, { cada: .6, g, desde }), LETREROS = [[X[0], 62], [X[2], 66]], PAR = [[H2 + 51, 63], [H2 + X[2], YT + 3.5]];
const frases = {
  a1: [DIBUJA('cajas', 'la roja', undefined, YA), DIBUJA('cajas1', 'la azul', undefined, YA), DIBUJA('cajas2', 'la verde', undefined, YA)],
  a2: [ESCRIBE('l0', 'está', undefined, YA)],
  a2b: [ESCRIBE('l1', 'no', undefined, YA), ESCRIBE('l1b', 'aquí', undefined, YA)],
  a2c: [ESCRIBE('l2', 'no', undefined, YA), ESCRIBE('l2b', 'la caja', undefined, YA)],
  a3: [ESCRIBE('regla', 'solo', undefined, L)],
  a4: [],
  aq: [ENCIENDE('luz1', LETREROS.slice(0, 1), 'letreros', 'rojo'), ENCIENDE('luz1', LETREROS, 'letreros', 'verde', 1)],
  rnin: [], runo: [], rdos: [], rns: [],
  d2: [SIEMBRA('premio', 'está'), DIBUJA(par(0)[0], 'acierta'), DIBUJA(par(0)[1]), MUEVE({ s: 1 }, premio, 'si no', .6, { luego: { premio: 0 } }), BORRA(par(0), undefined, { rapidez: 2.6, ancho: 13 }), DIBUJA(par(2)[1], 'acierta#2'), DIBUJA(par(2)[0])],
  d2b: [BORRA(par(2), 0, { rapidez: 1.8, ancho: 13, luego: { p: 1, s: 0, h: 8, gris: 0 } }), DIBUJA('lazo', 'niega'), ELIGE([X[0], 62], [X[2], 66], null, null, 'uno acierta', { dura: 2 })],
  d2c: [ESCRIBE('una', 'única', undefined, L)],
  dq: [], smie: [], sver: [], sfal: [], sns: [],
  d3: [DIBUJA('no1', 'miente'), TOCA([X[1], 64], 'lo que dice', .8)],
  d3b: [SIEMBRA('premio', 'el premio'), MUEVE({ h: 0 }, premio, 'está ahí', .5)],
  c2: [BORRA(['lazo', 'una'], 0, { rapidez: 1.8, ancho: 13 }), DIBUJA(marcas(1)[0], 'el rojo'), DIBUJA(marcas(1)[2], 'acierta')],
  d4: [CAMARA(MEDIO, 0, 1.2), ESCRIBE('z0', 'sirve', undefined, L), ESCRIBE('z1', 'exactamente', undefined, L)],
  d4b: [ESCRIBE('s0', 'está', undefined, YA), ESCRIBE('s1', 'está#2', undefined, YA), DIBUJA('ms0', 'mienten'), DIBUJA('ms1'), DIBUJA('cajaV', 'la verde', undefined, YA), SIEMBRA('premio2')],
  e1: [CAMARA(OTRA, 0, 1.2), SIEMBRA('ellos', 'tres'), ESCRIBE('regla2', 'solo uno', undefined, L)],
  e2: [0, 1, 2].flatMap(i => [ESCRIBE('n' + i, ['ana', 'beto dice', 'caro'][i], undefined, YA), ESCRIBE('d' + i, ['fue', 'no', 'yo#2'][i], undefined, YA)]),
  eq: [], tana: [], tbet: [], tcar: [], tns: [],
  f1: [ELIGE([H2 + X[0], 50], [H2 + X[1], 50], null, null, 'dice', { dura: 1.6 }), DIBUJA('lazo2', 'niega'), ESCRIBE('una2', 'única', undefined, L)],
  f2: [DIBUJA('m2', 'miente'), DIBUJA('aro', 'fue caro')],
  f3: [ENCIENDE('luz2', PAR.slice(0, 1), 'par', 'dos')],
  f4: [ENCIENDE('luz2', PAR, 'par', 'los demás', 1)],
};
const UN = { pausa: 1 }, DOS_S = { pausa: 2 };
const guion = SinVoz.frases([
  ['a1', 0, 'calma', 'Soy Faro. En una de estas cajas hay un premio: la roja, la azul o la verde.', UN],
  ['a2', 0, 'curioso', 'Cada una tiene un letrero. El rojo dice: «El premio está aquí».', UN],
  ['a2b', 0, 'curioso', 'El azul dice: «El premio no está aquí».', UN],
  ['a2c', 0, 'curioso', 'Y el verde dice: «El premio no está en la caja roja».', UN],
  ['a3', 0, 'explica', 'Hay una condición: solo uno de los tres letreros dice la verdad.', UN],
  ['a4', 0, 'complice', 'Podría probar caja por caja. Pero es más rápido buscar dos letreros que se nieguen uno al otro.', UN],
  ['aq', 0, 'escucha', 'El rojo dice que está en la roja, y el verde, que no. ¿Cuántos de esos dos aciertan?'],
  ['runo', 0, 'alegria', 'Uno. Mira por qué no pueden fallar los dos.'], ['rnin', 0, 'piensa', 'Si el rojo miente, el premio no está en la roja, y eso es lo que dice el verde.'], ['rdos', 0, 'piensa', 'No aciertan los dos: uno dice que está en la roja y el otro dice que no.'], ['rns', 0, 'calma', 'Supón que está en la roja: ¿cuál acierta? Después supón que no está.'],
  ['d2', 1, 'explica', 'Si el premio está en la roja, acierta el rojo. Si no está ahí, acierta el verde.', UN],
  ['d2b', 1, 'piensa', 'Uno niega justo lo que dice el otro. Pase lo que pase, uno acierta y el otro miente.', DOS_S],
  ['d2c', 1, 'explica', 'Todavía no sé cuál de los dos acierta, pero uno de ellos ya tiene la única verdad.', UN],
  ['dq', 1, 'escucha', 'Entonces, ¿qué apuestas: el letrero azul dice la verdad o miente?'],
  ['smie', 1, 'alegria', 'Miente, porque la única verdad ya la tiene otro letrero.'], ['sver', 1, 'piensa', 'Si el azul también acertara, habría dos verdades, y solo puede haber una.'], ['sfal', 1, 'piensa', 'No sabes si acierta el rojo o el verde, pero sabes que uno de ellos sí.'], ['sns', 1, 'calma', 'Cuenta las verdades: entre el rojo y el verde ya hay una.'],
  ['d3', 1, 'explica', 'El azul miente. Y lo que dice es que el premio no está en su caja.', UN],
  ['d3b', 1, 'alegria', 'Si eso es mentira, el premio sí está ahí, en la caja azul.', DOS_S],
  ['c2', 1, 'explica', 'La cuenta cierra: si está en la azul, el rojo y el azul mienten, y solo acierta el verde.', UN],
  ['d4', 2, 'duda', 'Cuidado: esto sirve solo si uno niega exactamente lo que dice el otro.', UN],
  ['d4b', 2, 'piensa', 'Si uno dice «está en la roja» y otro «está en la azul», los dos mienten cuando está en la verde.', UN],
  ['e1', 3, 'explica', 'Guardo las cajas. Uno de tres amigos rompió una maceta, y solo uno dice la verdad.', UN],
  ['e2', 3, 'curioso', 'Ana dice: «Fue Beto». Beto dice: «No fui yo». Y Caro dice: «Yo no fui».', DOS_S],
  ['eq', 3, 'escucha', '¿Qué apuestas? ¿Quién rompió la maceta: Ana, Beto o Caro?'],
  ['tcar', 3, 'alegria', 'Fue Caro. Mira qué par lo descubre.'], ['tana', 3, 'piensa', 'Si fue Ana, aciertan Beto y Caro. Serían dos verdades, y solo hay una.'], ['tbet', 3, 'piensa', 'Si fue Beto, aciertan Ana y Caro. Serían dos verdades, y solo hay una.'], ['tns', 3, 'calma', 'Busca a dos amigos que se nieguen exactamente.'],
  ['f1', 3, 'explica', 'Ana dice que fue Beto, y Beto lo niega. Uno de los dos tiene la única verdad.', UN],
  ['f2', 3, 'alegria', 'Entonces Caro miente cuando dice que no fue. Fue Caro.', UN],
  ['f3', 3, 'piensa', 'Entre dos que se niegan exactamente siempre hay una verdad, y aquí era la única.', UN],
  ['f4', 3, 'complice', 'Cuando haya una sola verdad, busca primero ese par: todos los demás mienten.'],
], grabado);
const o = (c, t) => `<b class="${c}">${t}</b>`, dice = id => guion.find(f => f.id === id).sub;
const pasos = { partes: ['Los tres letreros', 'La única verdad', 'Cuándo sirve', 'Te toca'], ini: ['a1', 'd2', 'd4', 'e1'], cierre: 'Si uno niega exactamente lo que dice el otro, uno acierta y el otro miente. Si solo hay una verdad, los demás mienten.',
  enunciado: `Hay un premio en una de tres cajas. La ${o('v', 'roja')} dice: “Está aquí”. La ${o('e', 'azul')}: “No está aquí”. La ${o('i', 'verde')}: “No está en la roja”. Solo un letrero dice la verdad; los demás mienten, es decir, lo que dicen es falso. ¿Dónde está el premio?`,
  pasos: [{ d: ['a1', 'a2', 'a2b', 'a2c', 'a3', 'a4', 'aq'] }, { op: 'r', preg: dice('aq'), ops: [['nin', 'Ninguno'], ['uno', 'Uno'], ['dos', 'Los dos'], NS], ok: 'uno', luego: ['d2', 'd2b', 'd2c', 'dq'] },
    { op: 's', preg: dice('dq'), ops: [['ver', 'Dice la verdad'], ['mie', 'Miente'], ['fal', 'Falta un dato para saberlo'], NS], ok: 'mie', luego: ['d3', 'd3b', 'c2', 'd4', 'd4b'] },
    { btn: 'Probar con otro caso' }, { d: ['e1', 'e2', 'eq'] }, { op: 't', preg: dice('eq'), ops: [['ana', 'Ana'], ['bet', 'Beto'], ['car', 'Caro'], NS], ok: 'car', luego: ['f1', 'f2', 'f3', 'f4'] }] };
return { id: 'letreros', nombre: 'Dos que se contradicen', corto: 'Los letreros', tema: 'Verdades y mentiras', quien: { id: 'faro', nombre: 'Faro' }, sinVoz: true, guion, def, frases, pasos, geo: { dicen, dicen2, sueltos, marcas, par } };
});
