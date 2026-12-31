/* «Dos que se contradicen», para que Faro lo haga en su pizarra: verdades y mentiras, probando caso por caso y después por el camino corto (docs/pizarra-viva.md). Va con subtítulos.
   Qué letrero dice la verdad no está escrito a mano: sale de `dicen`, según dónde esté el premio. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).letreros = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz) {
'use strict';
const { texto, trazo, arco, gente, ESCRIBE, DIBUJA, SIEMBRA, BORRA, TOCA, MUEVE, ELIGE, CAMARA, NS } = K, C = { centro: 1 }, AL = 7.3, H2 = 150, X = [27, 75, 123], YC = 28, TINTA = ['v', 'e', 'i'];
/** Las cajas: 0 roja, 1 azul, 2 verde. Los amigos: 0 Ana, 1 Beto, 2 Caro. Cada función dice si lo que se afirma es verdad cuando el premio (o el culpable) es d. */
const dicen = [d => d === 0, d => d !== 1, d => d !== 0], dicen2 = [d => d === 1, d => d !== 1, d => d !== 2];
const caja = c => [[[c - 17, YC + 17], [c - 17, YC], [c + 17, YC], [c + 17, YC + 17]], [[c - 20, YC + 17], [c + 20, YC + 17], [c + 20, YC + 22.5], [c - 20, YC + 22.5], [c - 20, YC + 17]]], bien = (a, b) => [[[a - 3.8, b + 3.4], [a - .8, b], [a + 4.4, b + 7.6]]], mal = (a, b) => [[[a - 3.4, b + 7], [a + 3.4, b]], [[a + 3.4, b + 7], [a - 3.4, b]]];
const estrella = `<path d="${Array.from({ length: 10 }, (_, i) => { const g = Math.PI * (i / 5 - .5), r = i % 2 ? 3 : 6.6; return `${i ? 'L' : 'M'}${(r * Math.cos(g)).toFixed(2)} ${(r * Math.sin(g)).toFixed(2)}`; }).join('')}Z" fill="var(--lapiz)" stroke="var(--trazo)" stroke-width=".7" stroke-linejoin="round"/>`;
const persona = o => `<g transform="translate(-1.5 0) scale(.4)">${gente(Object.assign({ m1: [12, -32], m2: [-6, -32], feliz: .5 }, o))}</g>`, ELLOS = { ana: persona({ ropa: 'var(--rosa)', ropa2: 'var(--rosa2)', gorra: 'var(--toldo2)', trenza: 1 }), beto: persona({ ropa: 'var(--beto)', ropa2: 'var(--beto2)', gorra: 'var(--gorra)' }), caro: persona({ ropa: 'var(--manga)', ropa2: 'var(--puno)', sombrero: 'var(--paja)', trenza: 1 }) }, QUIEN = ['ana', 'beto', 'caro'];
const puente = (a, b, y, h) => { const l = Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [a + (b - a) * u, y + h * Math.sin(Math.PI * u)]; }); return [l, [[a - 2.4, y], [a + 2.4, y]], [[b - 2.4, y], [b + 2.4, y]]]; };
const YM = 16, P = {
  cajas: trazo([...caja(X[0])], 'v', 1.6), cajas1: trazo(caja(X[1]), 'e', 1.6), cajas2: trazo(caja(X[2]), 'i', 1.6), regla: texto('Solo un letrero dice la verdad.', 75, 80, 't', AL, C),
  l0: texto('Está aquí.', X[0], 58.5, 'v', AL, C), l1: texto('No está', X[1], 66.5, 'e', AL, C), l1b: texto('aquí.', X[1], 56.8, 'e', AL, C), l2: texto('No está en', X[2], 66.5, 'i', AL, C), l2b: texto('la roja.', X[2], 56.8, 'i', AL, C),
  premio: { tipo: 'granos', n: 1, q: 9, tinta: 'o', formas: { o: estrella }, en: (i, V) => [X[0] + (X[1] - X[0]) * V.p, YC + 9 + 5 * Math.sin(Math.PI * V.p) * (V.p % 1 ? 1 : 0), 'o'] },
  x0: trazo(mal(X[0], YC - 1).map(t => t.map(([a, b]) => [X[0] + (a - X[0]) * 6.4, YC + (b - YC + 1) * 3.4])), 't', 1.8, { encima: 1 }), x2: trazo(mal(X[2], YC - 1).map(t => t.map(([a, b]) => [X[2] + (a - X[2]) * 6.4, YC + (b - YC + 1) * 3.4])), 't', 1.8, { encima: 1 }),
  dos: texto('dos verdades', 75, 1.6, 'v', AL, C), una: texto('una verdad', 75, 1.6, 'i', AL, C), lazo: trazo(puente(X[0], X[2], 24, -12.4), 'o', 1.5, { encima: 1 }),
  ellos: { tipo: 'granos', n: 3, q: 30, tinta: 't', formas: ELLOS, en: i => [H2 + X[i], 14, QUIEN[i]] }, n0: texto('Ana', H2 + X[0], 2.6, 't', AL, C), n1: texto('Beto', H2 + X[1], 2.6, 't', AL, C), n2: texto('Caro', H2 + X[2], 2.6, 't', AL, C),
  d0: texto('Fue Beto.', H2 + X[0], 53, 'v', AL, C), d1: texto('No fui yo.', H2 + X[1], 53, 'e', AL, C), d2: texto('Yo no fui.', H2 + X[2], 53, 'i', AL, C), lazo2: trazo(puente(H2 + X[0], H2 + X[1], 64, 10), 'o', 1.5), una2: texto('una verdad', H2 + 51, 77.5, 'i', AL, C), m2: trazo(mal(H2 + X[2], 64), 'v', 1.8), aro: trazo([Array.from({ length: 31 }, (_, i) => { const g = i / 30 * 2 * Math.PI + 1.6; return [H2 + X[2] + 14 * Math.cos(g), 30.5 + 18.4 * Math.sin(g)]; })], 'o', 1.6, { encima: 1 }),
};
for (let i = 0; i < 3; i++) { P['si' + i] = trazo(bien(X[i], YM), 'i', 1.8); P['no' + i] = trazo(mal(X[i], YM), 'v', 1.8); }
/** Las marcas de cada letrero si el premio está en d. */
const marcas = d => [0, 1, 2].map(i => (dicen[i](d) ? 'si' : 'no') + i), VISTA = { pc: [2, -.5, 148, 88], cel: [2, -20, 148, 89] }, OTRA = { pc: [H2 + 2, 0, H2 + 148, 88], cel: [H2 + 2, -20, H2 + 148, 89] };
const def = { quien: 'faro', mira: VISTA, w: 302, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { p: 0 }, hay: [], piezas: P }, L = { rapidez: 1.4 }, en = i => [X[i], YC + 9], caj = V => [X[0] + (X[1] - X[0]) * V.p, YC + 11];
const frases = {
  a1: [DIBUJA('cajas', 'roja', undefined, L), DIBUJA('cajas1', undefined, undefined, L), DIBUJA('cajas2', undefined, undefined, L)],
  a2: [ESCRIBE('l0', 0, undefined, L), ESCRIBE('l1', undefined, undefined, L), ESCRIBE('l1b', undefined, undefined, L), ESCRIBE('l2', undefined, undefined, L), ESCRIBE('l2b', undefined, undefined, L)],
  a3: [ESCRIBE('regla', 'solo', undefined, L)],
  b1: [SIEMBRA('premio', 'roja')],
  b2: marcas(0).map((k, i) => DIBUJA(k, ['la roja', 'la azul'][i])),
  b3: [ESCRIBE('dos', 'dos'), ELIGE(en(0), en(1), 'a', 'x0', 'descarto')],
  c0: [BORRA([...marcas(0), 'dos'], 0, { rapidez: 1.8, ancho: 13 }), MUEVE({ p: 2 }, caj, 'verde', 1.3)],
  quno: [], qdos: [], qtre: [], qns: [],
  c1: [...marcas(2).map((k, i) => DIBUJA(k, i ? undefined : 0)), ELIGE(en(1), en(2), 'b', 'x2', 'descarto')],
  c2: [BORRA(marcas(2), 0, { rapidez: 1.8, ancho: 13 }), MUEVE({ p: 1 }, caj, 'azul', 1), ...marcas(1).map(k => DIBUJA(k))],
  d1: [BORRA(marcas(1), 0, { rapidez: 1.8, ancho: 13 }), ELIGE([X[0], 62], [X[2], 62], null, null, 'compara', { dura: 2 })],
  rnin: [], runo: [], rdos: [], rns: [],
  d2: [DIBUJA('lazo', 'verdad'), ESCRIBE('una')],
  d3: [DIBUJA('no1', 'miente'), TOCA([X[1], YC + 10], 'ahí está', .8)],
  e1: [CAMARA(OTRA, 0, 1), SIEMBRA('ellos'), ESCRIBE('n0', undefined, undefined, L), ESCRIBE('n1', undefined, undefined, L), ESCRIBE('n2', undefined, undefined, L)],
  e2: [ESCRIBE('d0', 'Ana', undefined, L), ESCRIBE('d1', 'Beto', undefined, L), ESCRIBE('d2', 'Caro', undefined, L)],
  tana: [], tbet: [], tcar: [], tns: [],
  f1: [ELIGE([H2 + X[0], 56], [H2 + X[1], 56], null, null, 'contradicen', { dura: 1.6 }), DIBUJA('lazo2'), ESCRIBE('una2')],
  f2: [DIBUJA('m2', 'miente'), DIBUJA('aro', 'fue Caro')],
};
const guion = SinVoz.frases([
  ['a1', 0, 'explica', 'Hay un premio en una de estas cajas: la roja, la azul o la verde.'],
  ['a2', 0, 'curioso', 'Cada una tiene su letrero. Léelos con calma.'],
  ['a3', 0, 'explica', 'Y hay una condición: solo un letrero dice la verdad.'],
  ['b1', 0, 'explica', 'Pruebo un camino: supongo que el premio está en la roja.'],
  ['b2', 0, 'explica', 'Entonces la roja dice la verdad, y la azul también. La verde miente.'],
  ['b3', 0, 'uy', 'Son dos verdades, y solo puede haber una. Descarto este camino.'],
  ['c0', 1, 'curioso', 'Pruebo otro: ahora supongo que está en la verde.'],
  ['quno', 1, 'piensa', 'La verde dice la verdad. Lee también el letrero de la azul.'], ['qtre', 1, 'piensa', 'La roja dice que está ahí, y en este caso no está.'], ['qdos', 1, 'alegria', 'Exacto: el de la azul y el de la verde.'], ['qns', 1, 'calma', 'Lee cada letrero y mira si dice lo que está pasando.'],
  ['c1', 1, 'uy', 'Otra vez salen dos verdades, así que también lo descarto.'],
  ['c2', 1, 'alegria', 'Queda la azul: ahí solo la verde dice la verdad, y se cumple la condición.'],
  ['d1', 2, 'complice', 'Hay otro camino, más corto. Compara el letrero de la roja con el de la verde.'],
  ['rnin', 2, 'piensa', 'Si la roja miente, el premio no está ahí, y eso dice la verde.'], ['rdos', 2, 'piensa', 'Una dice que está en la roja y la otra dice que no. No aciertan las dos.'], ['runo', 2, 'alegria', 'Exacto: se contradicen, así que una acierta y la otra no.'], ['rns', 2, 'calma', 'La roja dice que está ahí. ¿Qué dice la verde de la roja?'],
  ['d2', 2, 'explica', 'La única verdad está en una de esas dos cajas.'],
  ['d3', 2, 'alegria', 'Entonces la azul miente: dice que no está ahí, y ahí está.'],
  ['e1', 3, 'explica', 'Te toca a ti: uno de los tres rompió una maceta, y solo uno dice la verdad.'],
  ['e2', 3, 'curioso', 'Esto dicen Ana, Beto y Caro.'],
  ['tana', 3, 'piensa', 'Si fue Ana, dicen la verdad Beto y Caro. Serían dos.'], ['tbet', 3, 'piensa', 'Si fue Beto, dicen la verdad Ana y Caro. Serían dos.'], ['tcar', 3, 'alegria', 'Exacto. Mira el camino corto.'], ['tns', 3, 'calma', 'Busca a dos que se contradigan.'],
  ['f1', 3, 'explica', 'Ana y Beto se contradicen: la única verdad es de uno de ellos.'],
  ['f2', 3, 'explica', 'Entonces Caro miente cuando dice que no fue. Fue Caro.'],
]);
const o = (c, t) => `<b class="${c}">${t}</b>`;
const pasos = { partes: ['Un camino', 'Los otros dos', 'El camino corto', 'Te toca'], ini: ['a1', 'c0', 'd1', 'e1'], cierre: 'Si dos se contradicen, uno dice la verdad y el otro miente. Búscalos antes de probar caso por caso.',
  enunciado: `Tres cajas, ${o('v', 'roja')}, ${o('e', 'azul')} y ${o('i', 'verde')}, tienen un letrero cada una, y solo uno dice la verdad. ¿Dónde está el premio?`,
  pasos: [{ d: ['a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'c0'] }, { op: 'q', preg: 'Si el premio está en la caja verde, ¿cuántos letreros dicen la verdad?', ops: [['uno', 'Uno'], ['dos', 'Dos'], ['tre', 'Tres'], NS], ok: 'dos', luego: ['c1', 'c2', 'd1'] },
    { op: 'r', preg: 'Entre el letrero de la roja y el de la verde, ¿cuántos dicen la verdad?', ops: [['nin', 'Ninguno'], ['uno', 'Uno'], ['dos', 'Los dos'], NS], ok: 'uno', luego: ['d2', 'd3'] },
    { btn: 'Probar con otro caso' }, { d: ['e1', 'e2'] }, { op: 't', preg: '¿Quién rompió la maceta?', ops: [['ana', 'Ana'], ['bet', 'Beto'], ['car', 'Caro'], NS], ok: 'car', luego: ['f1', 'f2'] }] };
return { id: 'letreros', nombre: 'Dos que se contradicen', corto: 'Los letreros', tema: 'Verdades y mentiras', quien: { id: 'faro', nombre: 'Faro' }, sinVoz: true, guion, def, frases, pasos, geo: { dicen, dicen2, marcas } };
});
