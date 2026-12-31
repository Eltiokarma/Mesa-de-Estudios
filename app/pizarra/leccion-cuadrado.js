/* «El cuadrado más grande que entra justo», para que Luma lo haga en su pizarra: por qué restar una y otra vez da el máximo común divisor (docs/pizarra-viva.md). Va con subtítulos. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).cuadrado = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz) {
'use strict';
const { texto, trazo, franja, ESCRIBE, DIBUJA, BORRA, RESALTA, TOCA, CUENTA, ENFRENTA, CAMARA, NS } = K;
// ---------- La cartulina, en centímetros de cartulina: u crece a la derecha y v hacia arriba ----------
const hoja = (x, y, e) => ({ x: u => x + e * u, y: v => y + e * v, p: (u, v) => [x + e * u, y + e * v], e }), A = hoja(35.5, 12, 4.7), H2 = 150, B = hoja(H2 + 28, 13, 4.5);
const caja = (h, u, v, a, b = a) => [[h.p(u, v), h.p(u + a, v), h.p(u + a, v + b), h.p(u, v + b), h.p(u, v)]], pinta = (h, u, v, a, b = a) => [[h.p(u, v + b / 2), h.p(u + a, v + b / 2)]];
/** Cuadrados iguales, en el orden en que se cuentan: [u, v] de su esquina. */
const centro = (h, l, a) => l.map(([u, v]) => h.p(u + a / 2, v + a / 2));
const AL = 7.4, C4 = [[0, 0], [0, 4], [0, 8]], C6 = [[12, 0], [12, 6], [0, 0], [6, 0], [0, 6], [6, 6]], D4 = [[12, 0], [16, 0]], TODO4 = Array.from({ length: 15 }, (_, i) => [4 * (i % 5), 4 * Math.floor(i / 5)]);
const de4 = V => { const l = []; for (let i = 0; i < Math.max(V.kb, V.ka ? 1 : 0); i++) for (let j = 0; j < V.ka; j++) l.push([4 * i, 4 * j]); return l; }, de6 = V => C6.slice(0, V.k6), falta = V => C6.slice(2).filter((_, i) => i + 2 >= V.k6), dD = V => D4.slice(0, V.kd), velo = (tinta, a, de, h, f = .3) => trazo(V => de(V).flatMap(([u, v]) => pinta(h, u, v, a)), tinta, a * h.e, { velo: f }), orilla = (tinta, a, de, h) => trazo(V => de(V).flatMap(([u, v]) => caja(h, u, v, a)), tinta, 1.2, { encima: 1 });
/** Cuántos van, siempre con lo que se cuenta: un número suelto dentro de un cuadrado parece la medida de su lado. */
const van = (k, x) => texto(V => `${V[k] || 1} cuadrado${V[k] > 1 ? 's' : ''}`, x, 80.6, 'o', AL);
const P = {
  p4: velo('e', 4, de4, A), q12: trazo(V => falta(V).flatMap(([u, v]) => pinta(A, u, v, 6)), 'e', 6 * A.e, { velo: .22 }), p6: velo('o', 6, de6, A), sobra: trazo(pinta(A, 16, 0, 2, 12), 'v', 12 * A.e, { velo: .24 }),
  b12: trazo(pinta(B, 0, 0, 12), 'e', 12 * B.e, { velo: .22 }), b8: trazo(pinta(B, 12, 4, 8), 'i', 8 * B.e, { velo: .26 }), p4b: velo('o', 4, dD, B),
  r1: trazo(caja(A, 0, 0, 18, 12), 't', 1.5), l1: texto('18 cm', A.x(9), 71.2, 't', AL, { centro: 1 }), l2: texto('12 cm', 8.5, 36.5, 't', AL),
  o4: orilla('e', 4, de4, A), n4: texto(V => (V.kb ? `${V.kb} a lo largo` : `${V.ka || 1} a lo alto`), 82, 80.6, 'e', AL), ns: texto('sobran 2 cm', A.x(18), 2, 'v', AL, { }),
  c12: trazo(caja(A, 0, 0, 12), 'e', 1.5, { encima: 1 }), m12: texto('12 cm', A.x(6), 2, 'e', AL, { centro: 1 }), m6: texto('6 cm', A.x(15), 2, 'o', AL, { centro: 1 }), o6: orilla('o', 6, de6, A), n6: van('k6', 82), resta: texto('18 − 12 = [o:6]', 8, 80.6, 't', AL), mcd: texto('MCD(18, 12) = [o:6]', 82, 80.6, 't', AL),
  r2: trazo(caja(B, 0, 0, 20, 12), 't', 1.5), t1: texto('20 cm', B.x(10), 69.8, 't', AL, { centro: 1 }), t2: texto('12 cm', H2 + 3, 36.5, 't', AL), c12b: trazo(caja(B, 0, 0, 12), 'e', 1.5, { encima: 1 }), m8: texto('8 cm', B.x(16), 2.6, 'i', AL, { centro: 1 }), c8: trazo(caja(B, 12, 4, 8), 'i', 1.5, { encima: 1 }), m4: texto('4 cm', B.x(20) + 3, B.y(2) - 3.7, 'o', AL), o4b: orilla('o', 4, dD, B), n4b: van('kd', H2 + 42),
  red: trazo([4, 8, 16].map(u => [B.p(u, 0), B.p(u, 12)]).concat([4, 8].map(v => [B.p(0, v), B.p(20, v)])), 'o', 1.2, { encima: 1 }), mcd2: texto('MCD(20, 12) = [o:4]', H2 + 42, 80.6, 't', AL),
};
P.ns.x = A.x(18) - K.ancho('sobran 2 cm', AL) + 1;
const piezas = Object.assign({ fm: franja(P, 'mcd', undefined, undefined, 'o'), fm2: franja(P, 'mcd2', undefined, undefined, 'o') }, P);
const UNA = { pc: [2, 0, 148, 89.5], cel: [2, -20, 148, 90] }, DOS = { pc: [H2 + 2, 0, H2 + 148, 89.5], cel: [H2 + 2, -20, H2 + 148, 90] };
const def = { quien: 'luma', mira: UNA, w: 302, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { ka: 0, kb: 0, k6: 0, kd: 0 }, hay: ['p4', 'o4', 'p6', 'o6', 'p4b', 'o4b'], piezas }, L = { rapidez: 1.2 };
const base4 = [0, 4, 8, 12].map(u => A.p(u + 2, 2));
const frases = {
  a1: [DIBUJA('r1', 'cartulina'), ESCRIBE('l1', '18 cm', undefined, L), ESCRIBE('l2', '12 cm', undefined, L)],
  a2: [],
  a3: [CUENTA('n4', 'ka', centro(A, C4, 4), 'entran', { cada: .62, g: 'x' })],
  a4: [CUENTA('n4', 'kb', base4, 'entran', { cada: .56, g: 'x' }), RESALTA('sobra', 'sobran'), ESCRIBE('ns')],
  qmenor: [], quno: [], qdos: [], qns: [],
  b1: [BORRA(['p4', 'o4', 'n4', 'sobra', 'ns'], 0, { ancho: 15, rapidez: 1.5, luego: { ka: 0, kb: 0 } }), DIBUJA('c12', undefined, undefined, L), RESALTA('q12', undefined, L), ESCRIBE('m12', undefined, undefined, L)],
  b2: [ESCRIBE('m6', '6 cm'), ESCRIBE('resta', '18')],
  b3: [CUENTA('n6', 'k6', centro(A, C6.slice(0, 2), 6), 'dos', { cada: .7, g: 'x' })],
  b4: [CUENTA('n6', 'k6', centro(A, C6, 6), 'entran', { cada: .62, g: 'x', desde: 2 })],
  b5: [ENFRENTA([A.x(9), 74], [18, 40], 0, 'compruebo', { dura: 2.2 })],
  smitad: [], stira: [], sdiv: [], sns: [],
  c1: [TOCA([28, 79], 'sobra', .8)],
  c2: [BORRA('n6', 0, { rapidez: 1.6 }), ESCRIBE('mcd', 'máximo'), RESALTA('fm')],
  d1: [CAMARA(DOS, 0, 1.8), DIBUJA('r2', undefined, undefined, L), ESCRIBE('t1', undefined, undefined, L), ESCRIBE('t2', undefined, undefined, L)],
  d2: [DIBUJA('c12b', 'cuadrado', undefined, L), RESALTA('b12', undefined, L), ESCRIBE('m8', '8 cm')],
  t8: [], t4: [], t2: [], tns: [],
  e1: [DIBUJA('c8', 'cuadrado', undefined, L), RESALTA('b8', undefined, L), ESCRIBE('m4', '4 cm')],
  e2: [CUENTA('n4b', 'kd', centro(B, D4, 4), 'dos', { cada: .7, g: 'x' })],
  e3: [BORRA('n4b', 0, { rapidez: 1.6 }), DIBUJA('red', 'tamaño'), ESCRIBE('mcd2', 'máximo'), RESALTA('fm2')],
  e4: [ENFRENTA([B.x(10), 73], [H2 + 12, 40], 0, 'compruebo', { dura: 2.2 })],
};
const guion = SinVoz.frases([
  ['a1', 0, 'calma', 'Esta cartulina mide 18 cm de largo y 12 cm de alto.'],
  ['a2', 0, 'explica', 'La cortaré en cuadrados iguales, lo más grandes posible y sin que sobre nada.'],
  ['a3', 0, 'explica', 'Pruebo con cuadrados de 4 cm. A lo alto entran tres, justos.'],
  ['a4', 0, 'curioso', 'A lo largo entran cuatro y sobran 2 cm.'],
  ['qmenor', 0, 'piensa', 'El 4 es menor que 12, y con él sobraron 2 cm.'], ['quno', 0, 'piensa', 'El 4 divide a 12, y aun así sobró un pedazo a lo largo.'], ['qdos', 0, 'alegria', 'Eso es: debe entrar un número exacto de veces en cada lado.'], ['qns', 0, 'calma', 'Mira los dos lados de la cartulina: en ninguno puede sobrar.'],
  ['b1', 1, 'explica', 'Empiezo de nuevo, con el cuadrado más grande que entra: el de 12 cm.'],
  ['b2', 1, 'explica', 'Queda una tira de 6 cm de ancho, porque 18 − 12 = 6.'],
  ['b3', 1, 'curioso', 'En la tira entran justos dos cuadrados de 6 cm.'],
  ['b4', 1, 'explica', 'Y donde estaba el de 12 entran otros cuatro del mismo tamaño.'],
  ['b5', 1, 'alegria', 'Compruebo: 3 veces 6 son 18, y 2 veces 6 son 12. No sobra nada.'],
  ['smitad', 2, 'piensa', 'El 9 es la mitad de 18 y no sirve, porque no divide a 12.'], ['sdiv', 2, 'piensa', 'Con eso sabes que el 6 sirve, pero no que sea el más grande.'], ['stira', 2, 'alegria', 'Exacto: la tira mide 6 cm de ancho, y nada mayor entra ahí.'], ['sns', 2, 'calma', 'Mira la tira que quedó: ¿qué tan ancha es?'],
  ['c1', 2, 'explica', 'Si un número divide a 18 y a 12, también divide a lo que sobra, que es 6.'],
  ['c2', 2, 'explica', 'Por eso ninguno pasa de 6: es el máximo común divisor de 18 y 12.'],
  ['d1', 3, 'explica', 'Te toca a ti, con otra cartulina: mide 20 cm por 12 cm.'],
  ['d2', 3, 'explica', 'Quito el cuadrado de 12 y queda una tira de 8 cm de ancho.'],
  ['t8', 3, 'piensa', 'El de 8 entra en la tira, pero 8 no divide a 12.'], ['t2', 3, 'piensa', 'El 2 divide a 20 y a 12, pero hay uno más grande.'], ['t4', 3, 'alegria', 'Exacto. Mira cómo aparece.'], ['tns', 3, 'calma', 'Haz lo mismo en la tira: quita el cuadrado más grande y mira qué queda.'],
  ['e1', 3, 'explica', 'En la tira entra un cuadrado de 8, y quedan 4 cm de alto.'],
  ['e2', 3, 'curioso', 'Ahí entran justos dos cuadrados de 4 cm.'],
  ['e3', 3, 'explica', 'Ese tamaño cubre todo: el máximo común divisor de 20 y 12 es 4.'],
  ['e4', 3, 'alegria', 'Compruebo: 5 veces 4 son 20, y 3 veces 4 son 12.'],
]);
const o = (c, t) => `<b class="${c}">${t}</b>`;
const pasos = { partes: ['La cartulina', 'Quitar cuadrados', 'Por qué el 6', 'Te toca'], ini: ['a1', 'b1', 'c1', 'd1'], cierre: 'Quita el cuadrado más grande una y otra vez: el lado del último que entra justo es el máximo común divisor.',
  enunciado: `Quieres cortar una cartulina de ${o('t', '18 cm por 12 cm')} en cuadrados iguales, sin que sobre nada. ¿Cuánto mide ${o('o', 'el lado más grande')} que puedes usar?`,
  pasos: [{ d: ['a1', 'a2', 'a3', 'a4'] }, { op: 'q', preg: '¿Qué debe cumplir el lado del cuadrado para que no sobre nada?', ops: [['menor', 'Ser menor que 12'], ['uno', 'Dividir solo a 12'], ['dos', 'Dividir a 18 y a 12'], NS], ok: 'dos', luego: ['b1', 'b2', 'b3', 'b4', 'b5'] },
    { op: 's', preg: '¿Cómo sabes que no hay un cuadrado más grande que sirva?', ops: [['mitad', 'Porque 6 es la mitad de 12'], ['tira', 'Porque no entraría en la tira'], ['div', 'Porque 6 divide a 18 y a 12'], NS], ok: 'tira', luego: ['c1', 'c2'] },
    { btn: 'Probar con otra cartulina' }, { d: ['d1', 'd2'] }, { op: 't', preg: '¿Cuánto mide el cuadrado más grande que cubre toda esta cartulina?', ops: [['8', '8 cm'], ['4', '4 cm'], ['2', '2 cm'], NS], ok: '4', luego: ['e1', 'e2', 'e3', 'e4'] }] };
return { id: 'cuadrado', nombre: 'El cuadrado más grande que entra justo', corto: 'El cuadrado', tema: 'Máximo común divisor', quien: { id: 'luma', nombre: 'Luma' }, sinVoz: true, guion, def, frases, pasos, geo: { A, B, C4, C6, D4 } };
});
