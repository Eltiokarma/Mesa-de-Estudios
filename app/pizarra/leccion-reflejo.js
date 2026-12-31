/* «Cuando el orden se da la vuelta», para que Nox lo haga en su pizarra: por qué cambia el signo de una desigualdad al multiplicar por un negativo (docs/pizarra-viva.md). Va con subtítulos.
   Multiplicar por −1 lleva cada número al otro lado del cero: el dibujo es ese viaje, y la regla sale de mirar quién quedó a la derecha. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).reflejo = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz) {
'use strict';
const { texto, trazo, arco, franja, ESCRIBE, DIBUJA, RESALTA, TOCA, MUEVE, ENLAZA, ENCUADRA, CAMARA, NS } = K;
const PASO = 11, H2 = 150, H3 = 300, Y1 = 38, Y2 = 26, x = (n, h = 0) => h + 75 + PASO * n, C = { centro: 1 }, AL = 7.4, GR = 8.6;
const recta = (h, y) => trazo([[[h + 5, y], [h + 145, y]], [[h + 141.6, y + 2.2], [h + 145, y], [h + 141.6, y - 2.2]], [[h + 75, y - 2.4], [h + 75, y + 2.4]]], 't', 1.2), punto = (n, h, y, tinta) => trazo(arco([x(n, h), y], 1.4, 90, 450, 12), tinta, 2.4, { encima: 1 }), hueco = (n, h, y) => trazo(arco([x(n, h), y], 2.3, 90, 450, 16), 'i', 1.3, { encima: 1 }), nro = (n, h, y, tinta = 't') => texto(String(n).replace('-', '−'), x(n, h) - (n < 0 ? 1.6 : 0), y - 12.4, tinta, AL, C);
/** El viaje de n a −n por encima del cero, hasta la parte u. */
const viaje = (n, alto, u) => { const g = Math.PI * u; return [75 + PASO * n * Math.cos(g), Y1 + alto * Math.sin(g)]; }, ALTO = { 2: 15, 5: 33 }, estela = n => V => { const m = Math.ceil(V.m * 24); return m < 1 ? [] : [Array.from({ length: m + 1 }, (_, i) => viaje(n, ALTO[n], V.m * i / m))]; }, viajero = n => V => (V.m > .01 ? arco(viaje(n, ALTO[n], V.m), 1.4, 90, 450, 12) : []);
const bien = (a, b) => [[[a - 3.6, b + 3.2], [a - .8, b], [a + 4, b + 7]]], mal = (a, b) => [[[a - 3, b + 6.4], [a + 3, b]], [[a + 3, b + 6.4], [a - 3, b]]];
const paso = (a, b, y, alto) => { const l = Array.from({ length: 17 }, (_, i) => { const u = i / 16; return [a + (b - a) * u, y + alto * Math.sin(Math.PI * u)]; }), g = Math.atan2(l[16][1] - l[14][1], l[16][0] - l[14][0]), p = s => [b - 3.8 * Math.cos(g + s * .55), y - 3.8 * Math.sin(g + s * .55)]; return [l, [p(1), l[16], p(-1)]]; };
const marco = (a, b, c, d) => [[[[a, b], [a, d], [c, d]]], [[[c, d], [c, b], [a, b]]]], M2 = marco(H2 + 95, 58, H2 + 132, 72.6), M3 = marco(H3 + 109, 58, H3 + 142, 72.6);
const P = {
  rayo2: trazo([[[x(-3, H2), Y2], [H2 + 141, Y2]]], 'i', 6.4, { velo: .3 }), rayo3: trazo([[[x(3, H3), Y2], [H3 + 141, Y2]]], 'i', 6.4, { velo: .3 }),
  recta: recta(0, Y1), n0: nro(0, 0, Y1), n2: nro(2, 0, Y1, 'o'), n5: nro(5, 0, Y1, 'e'), p2: punto(2, 0, Y1, 'o'), p5: punto(5, 0, Y1, 'e'), dif: texto('[o:2] < [e:5]', 118, 80, 't', GR, C),
  v2: trazo(estela(2), 'o', 1.2, { encima: 1 }), v5: trazo(estela(5), 'e', 1.2, { encima: 1 }), q2: trazo(viajero(2), 'o', 2.4, { encima: 1 }), q5: trazo(viajero(5), 'e', 2.4, { encima: 1 }),
  por: texto('× (−1)', 75, 80, 'v', AL, C), m2: nro(-2, 0, Y1, 'o'), m5: nro(-5, 0, Y1, 'e'), inv: texto('[o:−2] > [e:−5]', 32, 80, 't', GR, C),
  // −2x < 6
  f1: texto('−2x < 6', H2 + 32, 61, 't', GR, C), va: trazo(paso(H2 + 36, H2 + 108, 73.5, 9), 'v', 1.4), entre: texto('÷ (−2)', H2 + 72, 71.4, 'v', AL, C), f2: texto('x > −3', H2 + 113.4, 61, 'i', GR, C), mI: trazo(M2[0], 'i', 1.6), mD: trazo(M2[1], 'i', 1.6),
  recta2: recta(H2, Y2), z0: nro(0, H2, Y2), z3: nro(-3, H2, Y2, 'i'), z4: nro(-5, H2, Y2), h3: hueco(-3, H2, Y2), d0: punto(0, H2, Y2, 't'), d4: punto(-5, H2, Y2, 't'), c0: texto('−2 · 0 = 0', x(0, H2) + 9, 43.4, 't', AL, C), c4: texto('−2 · (−5) = 10', H2 + 30, 43.4, 't', AL, C), b0: trazo(bien(x(0, H2), 32), 'i', 1.6), b4: trazo(mal(x(-5, H2), 32), 'v', 1.6),
  // 4 − x < 1
  g1: texto('4 − x < 1', H3 + 23, 61, 't', GR, C), w1: trazo(paso(H3 + 27, H3 + 70, 72.6, 6), 't', 1.3), l1: texto('− 4', H3 + 48, 81, 't', AL, C), g2: texto('−x < −3', H3 + 76, 61, 't', GR, C), w2: trazo(paso(H3 + 80, H3 + 121, 74.4, 4), 'v', 1.4), l2: texto('× (−1)', H3 + 100, 82, 'v', AL, C), g3: texto('x > 3', H3 + 125.5, 61, 'i', GR, C), kI: trazo(M3[0], 'i', 1.6), kD: trazo(M3[1], 'i', 1.6),
  recta3: recta(H3, Y2), y0: nro(0, H3, Y2), y3: nro(3, H3, Y2, 'i'), y5: nro(5, H3, Y2), h3b: hueco(3, H3, Y2), d5: punto(5, H3, Y2, 't'), c5: texto('4 − 5 = −1', H3 + 124, 43.4, 't', AL, C), b5: trazo(bien(x(5, H3), 32), 'i', 1.6),
};
const piezas = Object.assign({ fs1: franja(P, 'dif', 1, 2, 'v'), fs2: franja(P, 'inv', 2, 3, 'v') }, P);
const hoja = h => ({ pc: [h + 2, 5, h + 148, 90], cel: [h + 2, -20, h + 148, 90] }), UNA = hoja(0), DOS = hoja(H2), TRES = hoja(H3), L = { rapidez: 1.3 };
const def = { quien: 'nox', mira: UNA, w: 452, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { m: 0 }, hay: ['v2', 'v5', 'q2', 'q5'], piezas };
const frases = {
  a1: [DIBUJA('recta', 0, undefined, L), ESCRIBE('n0', undefined, undefined, L), DIBUJA('p2'), ESCRIBE('n2'), DIBUJA('p5'), ESCRIBE('n5'), ESCRIBE('dif', '2')],
  qdos: [], qcin: [], qigu: [], qns: [],
  b1: [ESCRIBE('por', '−1'), MUEVE({ m: 1 }, V => viaje(5, ALTO[5], V.m), 'pase', 2.4), ESCRIBE('m2'), ESCRIBE('m5')],
  b2: [TOCA([x(5), Y1 + 3], 'el 5', .6), TOCA([x(-5), Y1 + 3], 'el −5', .6)],
  b3: [ESCRIBE('inv', '−2')],
  b4: [RESALTA('fs1', 'invierte'), RESALTA('fs2', 'signo')],
  c1: [CAMARA(DOS, 0, .9), ESCRIBE('f1', '−2x')],
  rmis: [], rmay: [], rtre: [], rns: [],
  c2: [ENLAZA('va', 'divido'), ESCRIBE('entre', '−2'), ESCRIBE('f2', 'x')],
  c3: [DIBUJA('recta2', 'recta', undefined, L), DIBUJA('h3'), ESCRIBE('z3'), RESALTA('rayo2'), ESCRIBE('z0')],
  c4: [DIBUJA('d0', 'el 0'), ESCRIBE('c0', '−2'), DIBUJA('b0', 'cumple')],
  c5: [DIBUJA('d4', 'el −5'), ESCRIBE('z4'), ESCRIBE('c4', '−2'), DIBUJA('b4')],
  c6: [ENCUADRA(['mI', 'mD'], [H2 + 113.5, 65], 'condición', { dura: 1.6 })],
  d1: [CAMARA(TRES, 0, .9), ESCRIBE('g1', '4')],
  tmen: [], tmay: [], tneg: [], tns: [],
  e1: [ENLAZA('w1', 'resto'), ESCRIBE('l1'), ESCRIBE('g2', '−x')],
  e2: [ENLAZA('w2', 'multiplico'), ESCRIBE('l2'), ESCRIBE('g3', 'x')],
  e3: [DIBUJA('recta3', 0, undefined, { rapidez: 1.6 }), DIBUJA('h3b', undefined, undefined, L), ESCRIBE('y3', undefined, undefined, L), RESALTA('rayo3', undefined, L), ESCRIBE('y0', undefined, undefined, L)],
  e4: [DIBUJA('d5', 'con 5'), ESCRIBE('y5'), ESCRIBE('c5', '4'), DIBUJA('b5', 'cumple')],
  e5: [ENCUADRA(['kI', 'kD'], [H3 + 125.5, 65], 'condición', { dura: 1.6 })],
};
const guion = SinVoz.frases([
  ['a1', 0, 'calma', 'En la recta, el mayor queda más a la derecha. Por eso, 2 < 5.'],
  ['qcin', 0, 'piensa', 'Sin el signo, 5 es mayor. Mira dónde cae el −5.'], ['qigu', 0, 'piensa', 'Caen en lugares distintos. Mira dónde queda cada uno.'], ['qdos', 0, 'alegria', 'Exacto. Mira por qué.'], ['qns', 0, 'calma', 'Vamos a verlo en la recta.'],
  ['b1', 1, 'explica', 'Multiplicar por −1 hace que cada número pase al otro lado del cero.'],
  ['b2', 1, 'curioso', 'La distancia no cambia: el 5 era el más lejano, y el −5 también lo es.'],
  ['b3', 1, 'explica', 'Pero ahora el más lejano queda a la izquierda: −2 > −5.'],
  ['b4', 1, 'explica', 'El orden se invierte, y el signo tiene que decirlo.'],
  ['c1', 2, 'calma', 'Con eso resuelvo una inecuación: −2x < 6.'],
  ['rmis', 2, 'piensa', 'Dividir entre un negativo también invierte el orden.'], ['rtre', 2, 'piensa', 'El signo está bien, pero 6 entre −2 es −3.'], ['rmay', 2, 'alegria', 'Creo lo mismo, y vamos a comprobarlo.'], ['rns', 2, 'calma', 'Recuerda qué les pasó al 2 y al 5.'],
  ['c2', 2, 'explica', 'Divido los dos lados entre −2, y el orden se invierte: x > −3.'],
  ['c3', 2, 'explica', 'En la recta, son los números a la derecha de −3, sin contar el −3.'],
  ['c4', 2, 'curioso', 'Compruebo con el 0: −2 por 0 es 0, y 0 es menor que 6. Cumple.'],
  ['c5', 2, 'explica', 'Pruebo el −5, que quedó afuera: −2 por −5 es 10, y no es menor que 6.'],
  ['c6', 2, 'calma', 'Esa es la condición: x tiene que ser mayor que −3.'],
  ['d1', 3, 'explica', 'Te toca a ti: 4 − x < 1.'],
  ['tmen', 3, 'piensa', 'Prueba con x = 0, que es menor que 3: queda 4 < 1, y eso es falso.'], ['tneg', 3, 'piensa', 'Prueba con x = 0, que es mayor que −3: queda 4 < 1, y eso es falso.'], ['tmay', 3, 'alegria', 'Exacto. Fíjate en qué paso cambia el orden.'], ['tns', 3, 'calma', 'Prueba con un número. Por ejemplo, ¿qué pasa si x = 5?'],
  ['e1', 3, 'explica', 'Resto 4 en los dos lados: −x < −3. Se trasladan juntos, y el orden sigue igual.'],
  ['e2', 3, 'explica', 'Multiplico por −1, y ahora sí se invierte: x > 3.'],
  ['e3', 3, 'explica', 'Son los números a la derecha del 3.'],
  ['e4', 3, 'curioso', 'Compruebo con 5: 4 − 5 es −1, y −1 es menor que 1. Cumple.'],
  ['e5', 3, 'calma', 'Esa es la condición: x tiene que ser mayor que 3.'],
]);
const o = (c, t) => `<b class="${c}">${t}</b>`;
const pasos = { partes: ['El orden', 'El otro lado del cero', 'La inecuación', 'Te toca'], ini: ['a1', 'b1', 'c1', 'd1'], cierre: 'El orden se invierte cuando multiplicas o divides los dos lados por un número negativo. Al sumar o restar, no.',
  enunciado: `Para resolver ${o('t', '−2x < 6')} divides entre −2, y el signo ${o('v', '<')} pasa a ser ${o('v', '>')}. ¿Por qué?`,
  pasos: [{ d: ['a1'] }, { op: 'q', preg: 'Si multiplicas 2 y 5 por −1, ¿cuál de los resultados es mayor?', ops: [['cin', '−5'], ['dos', '−2'], ['igu', 'Son iguales'], NS], ok: 'dos', luego: ['b1', 'b2', 'b3', 'b4', 'c1'] },
    { op: 'r', preg: 'Divide entre −2 los dos lados de −2x < 6. ¿Qué queda?', ops: [['mis', 'x < −3'], ['may', 'x > −3'], ['tre', 'x > 3'], NS], ok: 'may', luego: ['c2', 'c3', 'c4', 'c5', 'c6'] },
    { btn: 'Probar con otra inecuación' }, { d: ['d1'] }, { op: 't', preg: '¿Qué valores de x cumplen 4 − x < 1?', ops: [['men', 'x < 3'], ['neg', 'x > −3'], ['may', 'x > 3'], NS], ok: 'may', luego: ['e1', 'e2', 'e3', 'e4', 'e5'] }] };
return { id: 'reflejo', nombre: 'Cuando el orden se da la vuelta', corto: 'El orden', tema: 'Inecuaciones', quien: { id: 'nox', nombre: 'Nox' }, sinVoz: true, guion, def, frases, pasos, geo: { x, viaje, ALTO, Y1 } };
});
