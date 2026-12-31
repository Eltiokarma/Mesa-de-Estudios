/* «Cuando el orden se da la vuelta», para que Nox lo haga en su pizarra: por qué cambia el signo de una desigualdad al multiplicar o dividir por un negativo (docs/pizarra-viva.md). Va con subtítulos.
   Multiplicar por −1 lleva cada número al otro lado del cero: el dibujo es ese viaje, y la regla sale de mirar quién quedó a la derecha. Dividir entre −2 son dos pasos: uno no cruza a nadie y el otro sí. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).reflejo = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz) {
'use strict';
const { texto, trazo, arco, franja, rayitas, ESCRIBE, DIBUJA, RESALTA, TOCA, MUEVE, ENLAZA, CAMARA, NS } = K;
const PASO = 11.6, H2 = 152, H3 = 304, Y1 = 35, Y2 = 21.6, x = (n, h = 0) => h + 75 + PASO * n, C = { centro: 1 }, AL = 8, GR = 9, SUELTO = { encima: 1 };
const recta = (h, y) => trazo([[[h + 5, y], [h + 145, y]], [[h + 141.6, y + 2.2], [h + 145, y], [h + 141.6, y - 2.2]], [[h + 75, y - 2.4], [h + 75, y + 2.4]]], 't', 1.3), punto = (n, h, y, tinta) => trazo(arco([x(n, h), y], 1.5, 90, 450, 12), tinta, 2.6, SUELTO), hueco = (n, h, y) => trazo(arco([x(n, h), y], 2.5, 90, 450, 16), 'i', 1.5, SUELTO), nro = (n, h, y, tinta = 't') => texto(String(n).replace('-', '−'), x(n, h) - (n < 0 ? 1.8 : 0), y - 13, tinta, AL, C);
/** El viaje de n a −n por encima del cero, hasta la parte u. */
const viaje = (n, alto, u, h = 0, y = Y1) => { const g = Math.PI * u; return [h + 75 + PASO * n * Math.cos(g), y + alto * Math.sin(g)]; }, ALTO = { 2: 13, 5: 29 }, estela = n => V => { const m = Math.ceil(V.m * 24); return m < 1 ? [] : [Array.from({ length: m + 1 }, (_, i) => viaje(n, ALTO[n], V.m * i / m))]; }, viajero = n => V => (V.m > .01 ? arco(viaje(n, ALTO[n], V.m), 1.5, 90, 450, 12) : []);
const bien = (a, b) => [[[a - 3.6, b + 3.2], [a - .8, b], [a + 4, b + 7]]], mal = (a, b) => [[[a - 3, b + 6.4], [a + 3, b]], [[a + 3, b + 6.4], [a - 3, b]]];
const paso = (a, b, y, alto) => { const l = Array.from({ length: 17 }, (_, i) => { const u = i / 16; return [a + (b - a) * u, y + alto * Math.sin(Math.PI * u)]; }), g = Math.atan2(l[16][1] - l[14][1], l[16][0] - l[14][0]), p = s => [b - 3.8 * Math.cos(g + s * .55), y - 3.8 * Math.sin(g + s * .55)]; return [l, [p(1), l[16], p(-1)]]; };
/** Los dos números de la recta de la inecuación: v es el valor antes de dividir; k, por cuánto va multiplicado; g, cuánto lleva de la vuelta al otro lado del cero. */
const suelto = v => V => viaje(v * V.k, 8 * Math.abs(v) / 3, V.g, H2, Y2), va = (v, tinta) => trazo(V => arco(suelto(v)(V), 1.5, 90, 450, 12), tinta, 2.6, SUELTO), cuanto = v => V => String(Math.round(v * V.k * 10) / 10).replace('.', ','), rotulo = (v, tinta) => texto(cuanto(v), V => x(v * V.k, H2), Y2 - 13, tinta, AL, C);
const fila = 56, FL = 66.9, RO = 74.8;       // el renglón de las inecuaciones, dónde nacen las flechas y sus rótulos
const P = {
  // La hoja de los dos números
  derecha: trazo([[[x(2) + 3, Y1], [146, Y1]]], 'i', 7, { velo: .32 }), f0: texto('−2x < 6', 4, 73, 'muted', GR), duda: texto('?', 43.4, 73, 'v', GR),
  recta: recta(0, Y1), n0: nro(0, 0, Y1), n2: nro(2, 0, Y1, 'o'), n5: nro(5, 0, Y1, 'e'), p2: punto(2, 0, Y1, 'o'), p5: punto(5, 0, Y1, 'e'), dif: texto('[o:2] < [e:5]', x(3.5), 7, 't', GR, C),
  espejo: trazo(rayitas([75, Y1 + 3.6], [75, 70.4], 8), 'n', 1.6, SUELTO), v2: trazo(estela(2), 'o', 1.3, SUELTO), v5: trazo(estela(5), 'e', 1.3, SUELTO), q2: trazo(viajero(2), 'o', 2.6, SUELTO), q5: trazo(viajero(5), 'e', 2.6, SUELTO),
  por: texto('× (−1)', 75, 73, 'n', AL, C), m2: nro(-2, 0, Y1, 'o'), m5: nro(-5, 0, Y1, 'e'), inv: texto('[o:−2] > [e:−5]', x(-3.5), 7, 't', GR, C), par1: texto('[e:−5] < [o:2]', 118.6, 74, 't', 7.2), par2: texto('[e:5] > [o:−2]', 118.6, 62.6, 't', 7.2),
  // −2x < 6, en dos pasos
  f1: texto('−2x < 6', H2 + 20.6, fila, 't', GR, C), w1: trazo(paso(H2 + 24, H2 + 70, FL, 4), 't', 1.5), l1: texto('÷ 2', H2 + 47, RO, 't', AL, C), f2: texto('−x < 3', H2 + 74, fila, 't', GR, C), w2: trazo(paso(H2 + 78, H2 + 124, FL, 4), 'n', 1.5), l2: texto('× (−1)', H2 + 101, RO, 'n', AL, C), f3: texto('x > −3', H2 + 128, fila, 'i', GR, C),
  rayo2: trazo([[[x(-3, H2), Y2], [H2 + 141, Y2]]], 'i', 7, { velo: .3 }), recta2: recta(H2, Y2), z0: nro(0, H2, Y2), s2: va(2, 'o'), s6: va(6, 'e'), r2: rotulo(2, 'o'), r6: rotulo(6, 'e'),
  z3: nro(-3, H2, Y2, 'i'), z5: nro(-5, H2, Y2), h3: hueco(-3, H2, Y2), d0: punto(0, H2, Y2, 't'), d5: punto(-5, H2, Y2, 't'), c0: texto('−2 · 0 = 0', x(0, H2) + 20, 41, 't', AL, C), c5: texto('−2 · (−5) = 10', H2 + 32, 41, 't', AL, C), b0: trazo(bien(x(0, H2), 27.6), 'i', 1.8), b5: trazo(mal(x(-5, H2), 27.6), 'v', 1.8),
  // −3x < 12, los mismos dos pasos
  g1: texto('−3x < 12', H3 + 22.4, fila, 't', GR, C), t1: trazo(paso(H3 + 26, H3 + 72, FL, 4), 't', 1.5), k1: texto('÷ 3', H3 + 49, RO, 't', AL, C), g2: texto('−x < 4', H3 + 77, fila, 't', GR, C), t2: trazo(paso(H3 + 81, H3 + 125, FL, 4), 'n', 1.5), k2: texto('× (−1)', H3 + 103, RO, 'n', AL, C), g3: texto('x > −4', H3 + 129, fila, 'i', GR, C),
  rayo3: trazo([[[x(-4, H3), Y2], [H3 + 141, Y2]]], 'i', 7, { velo: .3 }), recta3: recta(H3, Y2), y0: nro(0, H3, Y2), y4: nro(-4, H3, Y2, 'i'), h4: hueco(-4, H3, Y2),
};
const piezas = Object.assign({ fs0: franja(P, 'f0', 3, 4, 'v'), fs1: franja(P, 'dif', 1, 2, 'v'), fs2: franja(P, 'inv', 2, 3, 'v') }, P);
const hoja = h => ({ pc: [h + 3, 4, h + 147, 83.6], cel: [h + 3, -24, h + 147, 86] }), UNA = hoja(0), DOS = hoja(H2), TRES = hoja(H3), L = { rapidez: 1.4 };
const def = { quien: 'nox', mira: UNA, w: 456, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { m: 0, k: 1, g: 0 }, hay: ['v2', 'v5', 'q2', 'q5'], piezas };
/** El signo de un renglón, para tocarlo por debajo. */
const signo = k => { const l = piezas[k].de[0]; return [(l[0][0] + l[1][0]) / 2, l[0][1] - 5.4]; };
const frases = {
  a0: [ESCRIBE('f0', '−2x')],
  a0b: [RESALTA('fs0', 'signo'), ESCRIBE('duda', 'Por')],
  a1: [DIBUJA('recta', 'dejo', undefined, L), ESCRIBE('n0', undefined, undefined, L), DIBUJA('p2', '2', undefined, L), ESCRIBE('n2', undefined, undefined, L), DIBUJA('p5', '5', undefined, L), ESCRIBE('n5', undefined, undefined, L)],
  a1b: [RESALTA('derecha', 'derecha'), ESCRIBE('dif', '2')],
  aq: [], qdos: [], qcin: [], qigu: [], qns: [],
  b1: [ESCRIBE('por', '−1'), MUEVE({ m: 1 }, V => viaje(5, ALTO[5], V.m), 'pasa', 2.6, { luego: { derecha: 0 } }), ESCRIBE('m2'), ESCRIBE('m5')],
  b2: [DIBUJA('espejo', 'espejo'), ESCRIBE('par1', 'derecha', undefined, L), ESCRIBE('par2', 'izquierda', undefined, L)],
  b3: [TOCA([x(5), Y1 + 3], 'El', .6), TOCA([x(2), Y1 + 3], 'del', .6), TOCA([x(-5), Y1 + 3], '5#2', .6), TOCA([x(-2), Y1 + 3], 'del#2', .6)],
  b4: [RESALTA('fs1', 'signo'), ESCRIBE('inv', 'invierte'), RESALTA('fs2')],
  c1: [CAMARA(DOS, 0, .9), ESCRIBE('f1', '−2x'), DIBUJA('recta2', 'dos', undefined, L), ESCRIBE('z0', undefined, undefined, L)],
  c1b: [ENLAZA('w1', 'entre'), ESCRIBE('l1', '2'), DIBUJA('s2', 'números', undefined, L), ESCRIBE('r2', undefined, undefined, L), DIBUJA('s6', undefined, undefined, L), ESCRIBE('r6', undefined, undefined, L), MUEVE({ k: .5 }, V => [x(6 * V.k, H2), Y2], 'acercan', 1.8), ESCRIBE('f2', '−x')],
  cq: [], rmis: [], rmay: [], rtre: [], rns: [],
  c2: [MUEVE({ g: 1 }, V => suelto(6)(V), 'pasa', 1.7, { luego: { s2: 0, s6: 0, r2: 0, r6: 0 } }), DIBUJA('h3'), ESCRIBE('z3', undefined, undefined, L), ENLAZA('w2', 'orden'), ESCRIBE('l2', undefined, undefined, L), RESALTA('rayo2', 'cruce'), ESCRIBE('f3', 'x')],
  c4: [DIBUJA('d0', 'el 0'), ESCRIBE('c0', '−2'), DIBUJA('b0', 'Cumple')],
  c5: [DIBUJA('d5', 'El'), ESCRIBE('z5'), ESCRIBE('c5', 'Con'), DIBUJA('b5', 'no cumple')],
  dq: [CAMARA(TRES, 0, .9), ESCRIBE('g1', '−3x')],
  tmen: [], tmay: [], tpos: [], tns: [],
  e1: [ENLAZA('t1', 'dividir'), ESCRIBE('k1', '3'), ESCRIBE('g2', '−x'), DIBUJA('recta3', 'número', undefined, L), ESCRIBE('y0', undefined, undefined, L)],
  e2: [ENLAZA('t2', 'quitar'), ESCRIBE('k2'), DIBUJA('h4', 'cruza', undefined, L), ESCRIBE('y4', undefined, undefined, L), ESCRIBE('g3', 'x'), RESALTA('rayo3', undefined, L)],
  e5: [CAMARA(UNA, 0, .9), MUEVE({ m: 0 }, V => viaje(5, ALTO[5], V.m), undefined, .9), MUEVE({ m: 1 }, V => viaje(5, ALTO[5], V.m), 'reflejan', 2.4)],
  e6: [TOCA(signo('fs1'), 'negativo', .6), TOCA(signo('fs2'), 'invierte', .8)],
};
const guion = SinVoz.frases([
  ['a0', 0, 'calma', 'Soy Nox. Tengo que averiguar qué números cumplen esto: −2x < 6.', { pausa: 1 }],
  ['a0b', 0, 'curioso', 'Me dijeron que, al dividir entre −2, el signo < se da la vuelta. ¿Por qué?', { pausa: 1 }],
  ['a1', 0, 'explica', 'Para verlo dejo la x por ahora y uso dos números: el 2 y el 5.'],
  ['a1b', 0, 'explica', 'En la recta, el mayor está más a la derecha. Por eso, 2 < 5.', { pausa: 1 }],
  ['aq', 0, 'escucha', 'Los multiplico por −1 y salen −2 y −5. ¿Cuál de los dos es mayor?'],
  ['qdos', 0, 'alegria', 'El −2 es mayor. Lo raro es que antes el mayor era el otro.'], ['qcin', 0, 'piensa', 'Sin el signo menos, el 5 es mayor. Mira de qué lado del −2 cae el −5.'], ['qigu', 0, 'piensa', 'Caen en lugares distintos, así que uno queda a la derecha del otro.'], ['qns', 0, 'calma', 'Piensa en dos ciudades, a −2 °C y a −5 °C. ¿En cuál hace menos frío?'],
  ['b1', 1, 'explica', 'Multiplicar por −1 pasa cada número al otro lado del cero y conserva la distancia.', { pausa: 1 }],
  ['b2', 1, 'piensa', 'El cero es un espejo: lo que estaba más a la derecha queda más a la izquierda.', { pausa: 2 }],
  ['b3', 1, 'explica', 'El 5 estaba a la derecha del 2. Ahora el −5 está a la izquierda del −2.', { pausa: 1 }],
  ['b4', 1, 'explica', 'Los números se cruzaron, y por eso el signo se invierte: −2 > −5.', { pausa: 1 }],
  ['c1', 2, 'calma', 'Ya puedo resolver la mía, −2x < 6. Divido entre −2 en dos pasos.', { pausa: 1 }],
  ['c1b', 2, 'explica', 'Primero, entre 2. Los números se acercan al cero sin cruzarse: queda −x < 3.', { pausa: 2 }],
  ['cq', 2, 'escucha', 'Después multiplico por −1: se va el signo menos y todo pasa al otro lado del cero. ¿Qué queda?'],
  ['rmay', 2, 'alegria', 'x > −3: el 3 cambió de lado y el signo se invirtió.'], ['rmis', 2, 'piensa', 'El −3 está bien. Pero al pasar al otro lado del cero, los números se cruzan.'], ['rtre', 2, 'piensa', 'El signo está bien. Falta que el 3 también pase al otro lado del cero.'], ['rns', 2, 'calma', 'Acuérdate del 2 y el 5: pasaron al otro lado del cero y se cruzaron.'],
  ['c2', 2, 'explica', 'El 3 pasa a ser −3, y el orden se invierte porque hubo cruce: x > −3.', { pausa: 1 }],
  ['c4', 2, 'curioso', 'Ya lo veo, pero pruebo con el 0, que es mayor que −3: −2 por 0 es 0, y 0 < 6. Cumple.', { pausa: 1 }],
  ['c5', 2, 'explica', 'El −5 no es mayor que −3. Con él sale 10, que no es menor que 6: no cumple.', { pausa: 1 }],
  ['dq', 3, 'escucha', 'Prueba tú con otros números. Si −3x < 12, ¿qué valores puede tener x?'],
  ['tmay', 3, 'alegria', 'x > −4. ¿En cuál de los dos pasos no se conservó el orden?'], ['tmen', 3, 'piensa', 'Prueba con el 0: cumple, porque 0 < 12. Pero el 0 no es menor que −4.'], ['tpos', 3, 'piensa', 'Prueba con el 0: cumple, porque 0 < 12. Pero el 0 no es mayor que 4.'], ['tns', 3, 'calma', 'Hazlo en dos pasos: primero entre 3, y después quita el signo menos.'],
  ['e1', 3, 'explica', 'Al dividir entre 3 queda −x < 4. Ningún número cambió de lado, y el orden se conserva.', { pausa: 1 }],
  ['e2', 3, 'explica', 'Al quitar el signo menos, todo pasa al otro lado del cero y se cruza: x > −4.', { pausa: 1 }],
  ['e5', 3, 'piensa', 'El signo se da la vuelta porque los números se reflejan en el cero y se cruzan.', { pausa: 1 }],
  ['e6', 3, 'complice', 'Si divides entre un negativo, invierte el signo y comprueba con un número.'],
]);
const o = (c, t) => `<b class="${c}">${t}</b>`, dice = id => guion.find(f => f.id === id).sub;
const pasos = { partes: ['El orden en la recta', 'Un espejo en el cero', 'La inecuación', 'Te toca'], ini: ['a0', 'b1', 'c1', 'dq'], cierre: 'El orden se invierte cuando multiplicas o divides los dos lados por un número negativo, porque los números pasan al otro lado del cero.',
  enunciado: `Para resolver ${o('t', '−2x < 6')} divides entre −2, y el signo ${o('v', '<')} pasa a ser ${o('v', '>')}. ¿Por qué?`,
  pasos: [{ d: ['a0', 'a0b', 'a1', 'a1b', 'aq'] }, { op: 'q', preg: dice('aq'), ops: [['cin', '−5'], ['dos', '−2'], ['igu', 'Son iguales'], NS], ok: 'dos', luego: ['b1', 'b2', 'b3', 'b4', 'c1', 'c1b', 'cq'] },
    { op: 'r', preg: dice('cq'), ops: [['mis', 'x < −3'], ['may', 'x > −3'], ['tre', 'x > 3'], NS], ok: 'may', luego: ['c2', 'c4', 'c5'] },
    { btn: 'Probar con otra inecuación' }, { d: ['dq'] }, { op: 't', preg: dice('dq'), ops: [['men', 'x < −4'], ['may', 'x > −4'], ['pos', 'x > 4'], NS], ok: 'may', luego: ['e1', 'e2', 'e5', 'e6'] }] };
return { id: 'reflejo', nombre: 'Cuando el orden se da la vuelta', corto: 'El orden', tema: 'Inecuaciones', quien: { id: 'nox', nombre: 'Nox' }, sinVoz: true, guion, def, frases, pasos, geo: { x, viaje, ALTO, Y1, H2, Y2, suelto } };
});
