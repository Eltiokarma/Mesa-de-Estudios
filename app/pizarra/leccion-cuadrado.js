/* «El cuadrado más grande que entra justo», para que Luma lo haga en su pizarra: por qué restar una y otra vez da el máximo común divisor (docs/pizarra-viva.md). Va con subtítulos. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).cuadrado = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz) {
'use strict';
const { texto, trazo, franja, ESCRIBE, DIBUJA, BORRA, RESALTA, TOCA, CUENTA, ENFRENTA, CAMARA, NS } = K;
// ---------- La cartulina, en centímetros de cartulina: u crece a la derecha y v hacia arriba ----------
const hoja = (x, y, e) => ({ x: u => x + e * u, y: v => y + e * v, p: (u, v) => [x + e * u, y + e * v], e }), A = hoja(40, 13, 4.5), H2 = 150, B = hoja(H2 + 29.7, 14, 4.3);
const caja = (h, u, v, a, b = a) => [[h.p(u, v), h.p(u + a, v), h.p(u + a, v + b), h.p(u, v + b), h.p(u, v)]], pinta = (h, u, v, a, b = a) => [[h.p(u, v + b / 2), h.p(u + a, v + b / 2)]];
/** Tarjetas iguales, en el orden en que se cuentan: [u, v] de su esquina. */
const centro = (h, l, a) => l.map(([u, v]) => h.p(u + a / 2, v + a / 2));
const AL = 8, C4 = [[0, 0], [0, 4], [0, 8]], C6 = [[12, 0], [12, 6], [0, 0], [6, 0], [0, 6], [6, 6]], D4 = [[12, 0], [16, 0]];
const de4 = V => { const l = []; for (let i = 0; i < Math.max(V.kb, V.ka ? 1 : 0); i++) for (let j = 0; j < V.ka; j++) l.push([4 * i, 4 * j]); return l; }, de6 = V => C6.slice(0, V.k6), dD = V => D4.slice(0, V.kd), velo = (tinta, a, de, h, f = .3) => trazo(V => de(V).flatMap(([u, v]) => pinta(h, u, v, a)), tinta, a * h.e, { velo: f }), orilla = (tinta, a, de, h) => trazo(V => de(V).flatMap(([u, v]) => caja(h, u, v, a)), tinta, 1.2, { encima: 1 });
/** Lo que todavía no tapa ninguna tarjeta de la lista: la tira, que son las dos primeras, y el cuadrado de 12. */
const falta = (desde, hasta) => V => C6.slice(desde, hasta).filter((_, i) => i + desde >= V.k6);
/** El cuadrado de 12 va marcado y sin cortar: a rayitas, un poco adentro del borde. Cada tarjeta que se pone encima tapa las suyas. */
const RAYAS = [[[.4, 11.6], [12, 11.6]], [[12, 11.6], [12, .4]], [[12, .4], [.4, .4]], [[.4, .4], [.4, 11.6]]].flatMap(([a, b]) => K.rayitas(a, b, 8)), sinTapar = V => RAYAS.filter(([a, b]) => { const u = (a[0] + b[0]) / 2, v = (a[1] + b[1]) / 2; return !de6(V).some(([x, y]) => u >= x && u <= x + 6 && v >= y && v <= y + 6); });
/** Tarjetas sin medida: solo para ver que terminan justo en el borde del cuadrado de 12. */
const GRIS = 3, rejilla = Array.from({ length: 12 / GRIS - 1 }, (_, i) => GRIS * (i + 1));
/** Cuántas van, siempre con lo que se cuenta: un número suelto dentro de un cuadrado parece la medida de su lado. */
const van = (k, x) => texto(V => `${V[k] || 1} tarjeta${V[k] > 1 ? 's' : ''}`, x, 81.4, 'o', AL);
/** Lo que enciende al señalarlo. Se apaga apenas empieza otra cosa (`g` y `k` los pone «cuenta»). */
const luz = de => trazo(V => de(V) || [], 'lapiz', 5.4, { velo: .75 });
const P = {
  luzA: luz(V => V.g === 'lado' && [[A.p(0, 0), A.p(12, 0)]]), luzB: luz(V => (V.g === 'todo' ? caja(B, 0, 0, 20, 12) : V.g === 'sobra' ? [...caja(B, 12, 0, 8, 12), ...(V.k > 1 ? caja(B, 12, 0, 8, 4) : [])] : null)),
  p4: velo('e', 4, de4, A), q12: velo('e', 6, falta(2), A, .22), tira: velo('o', 6, falta(0, 2), A, .16), p6: velo('o', 6, de6, A), sobra: trazo(pinta(A, 16, 0, 2, 12), 'v', 12 * A.e, { velo: .24 }),
  b12: trazo(pinta(B, 0, 0, 12), 'e', 12 * B.e, { velo: .22 }), b8: trazo(pinta(B, 12, 4, 8), 'i', 8 * B.e, { velo: .26 }), resto: velo('o', 4, V => D4.slice(V.kd), B, .16), p4b: velo('o', 4, dD, B),
  r1: trazo(caja(A, 0, 0, 18, 12), 't', 1.5), l1: texto('18 cm', A.x(9), 70.2, 't', AL, { centro: 1 }), l2: texto('12 cm', 11.5, 36, 't', AL),
  l4: trazo([[A.p(0, 0), A.p(4, 0)]], 'e', 2.4, { encima: 1 }), m4: texto('4 cm', A.x(2), 2.4, 'e', AL, { centro: 1 }), o4: orilla('e', 4, de4, A), n4: texto(V => (V.kb ? `${V.kb} a lo largo` : `${V.ka || 1} a lo alto`), 80, 81.4, 'e', AL), ns: texto('sobran 2 cm', A.x(18), 2.4, 'v', AL),
  c12: trazo(V => sinTapar(V).map(l => l.map(q => A.p(...q))), 'e', 1.5, { encima: 1 }), m12: texto('12 cm', A.x(6), 2.4, 'e', AL, { centro: 1 }), m6: texto('6 cm', A.x(15), 2.4, 'o', AL, { centro: 1 }), gris: trazo([...rejilla.map(u => [A.p(u, 12), A.p(u, 0)]), ...rejilla.map(v => [A.p(0, v), A.p(12, v)])], 'metal2', 1, { encima: 1 }), corte: trazo([[A.p(12, 12), A.p(12, 0)]], 'e', 3, { encima: 1 }),
  o6: orilla('o', 6, de6, A), n6: van('k6', 80), resta: texto('18 − 12 = [o:6]', 12, 81.4, 't', AL), ancho: trazo([[A.p(12, 0), A.p(18, 0)]], 'o', 3, { encima: 1 }), mcd: texto('MCD(18, 12) = [o:6]', 80, 81.4, 't', AL),
  r2: trazo(caja(B, 0, 0, 20, 12), 't', 1.5), t1: texto('20 cm', B.x(10), 68.8, 't', AL, { centro: 1 }), t2: texto('12 cm', H2 + 2.4, 35.8, 't', AL), c12b: trazo(caja(B, 0, 0, 12), 'e', 1.5, { encima: 1 }), m8: texto('8 cm', B.x(16), 2.4, 'i', AL, { centro: 1 }), alto: trazo([[B.p(20.9, 12), B.p(20.9, 0)], [B.p(20.5, 12), B.p(21.3, 12)], [B.p(20.5, 0), B.p(21.3, 0)]], 't', 1), t3: texto('12 cm', B.x(21.7), B.y(8) - 4, 't', AL),
  c8: trazo(caja(B, 12, 4, 8), 'i', 1.5, { encima: 1 }), resta2: texto('12 − 8 = [o:4]', B.x(21.7), B.y(2) - 4, 't', AL), o4b: orilla('o', 4, dD, B), n4b: van('kd', H2 + 40),
  red: trazo([4, 8, 16].map(u => [B.p(u, 0), B.p(u, 12)]).concat([4, 8].map(v => [B.p(0, v), B.p(20, v)])), 'o', 1.2, { encima: 1 }), mcd2: texto('MCD(20, 12) = [o:4]', H2 + 40, 81.4, 't', AL),
};
P.ns.x = A.x(18) - K.ancho('sobran 2 cm', AL) + 1;
const piezas = Object.assign({ f6: franja(P, 'm6'), fm: franja(P, 'mcd', undefined, undefined, 'o'), fm2: franja(P, 'mcd2', undefined, undefined, 'o') }, P);
const UNA = { pc: [4, 0, 150, 90], cel: [4, -20, 150, 90] }, DOS = { pc: [H2 + 2.4, 0, H2 + 164.6, 90], cel: [H2 + 2.4, -20, H2 + 164.6, 90] };
const def = { quien: 'luma', mira: UNA, w: 320, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { ka: 0, kb: 0, k6: 0, kd: 0, g: '', k: 0, z: 0 }, hay: ['p4', 'o4', 'p6', 'o6', 'p4b', 'o4b'], piezas }, L = { rapidez: 1.2 };
const base4 = [0, 4, 8, 12].map(u => A.p(u + 2, 2)), LARGO = [A.x(9), 73.4], ALTO = [23, 40], ENCIENDE = (que, p, g, en) => CUENTA(que, 'z', p, en, { cada: .7, g });
const frases = {
  a2: [DIBUJA('r1', 'cartulina')],
  a1: [ESCRIBE('l1', '18 cm', undefined, L), ESCRIBE('l2', '12 cm', undefined, L)],
  a0: [],
  a3: [DIBUJA('l4', 'lado'), ESCRIBE('m4', '4 cm', undefined, L), CUENTA('n4', 'ka', centro(A, C4, 4), 'entran', { cada: .62, g: 'x' })],
  a4: [CUENTA('n4', 'kb', base4, 'entran', { cada: .42, g: 'x' }), RESALTA('sobra', 'sobran', L), ESCRIBE('ns', undefined, undefined, { rapidez: 1.5 })],
  aq: [], qmenor: [], quno: [], qdos: [], qns: [],
  b0: [BORRA(['p4', 'o4', 'l4', 'm4', 'n4', 'sobra', 'ns'], 'mejor', { ancho: 15, rapidez: 1.2, luego: { ka: 0, kb: 0 } })],
  b1: [DIBUJA('c12', 'cuadrado', undefined, L), ESCRIBE('m12', '12 cm', undefined, L), TOCA(ALTO, 'alto', .6)],
  b1b: [RESALTA('q12', 'llena', L), ENCIENDE('luzA', [A.p(6, 0)], 'lado', 'exacto')],
  b2: [ESCRIBE('m6', '6 cm'), ESCRIBE('resta', '18')],
  b2b: [DIBUJA('gris', 'lado', undefined, { rapidez: 1.9 }), DIBUJA('corte', 'ninguna')],
  b2c: [RESALTA('tira', 'tira')],
  b3: [BORRA(['gris', 'corte'], 0, { ancho: 15, rapidez: 1.4 }), CUENTA('n6', 'k6', centro(A, C6.slice(0, 2), 6), 'entran', { cada: .7, g: 'x' })],
  b4: [CUENTA('n6', 'k6', centro(A, C6, 6), 'entran', { cada: .62, g: 'x', desde: 2 })],
  b5: [ENFRENTA(LARGO, ALTO, 0, '3 veces', { dura: 2.2 })],
  bq: [], smitad: [], stira: [], sdiv: [], sns: [],
  c1: [TOCA([34, 80.4], 'sobra', .8)],
  c2: [DIBUJA('ancho', 'cabe'), RESALTA('f6')],
  c3: [BORRA('n6', 0, { rapidez: 1.6 }), ESCRIBE('mcd', 'se llama'), RESALTA('fm')],
  d1: [CAMARA(DOS, 0, 1.5), DIBUJA('r2', 'con otra', undefined, { rapidez: 1.8 }), ESCRIBE('t1', '20 cm', undefined, L), ESCRIBE('t2', '12 cm', undefined, L)],
  d2: [DIBUJA('c12b', 'cuadrado', undefined, L), RESALTA('b12', undefined, L), ESCRIBE('m8', '8 cm')],
  dq: [DIBUJA('alto', 'tira'), ESCRIBE('t3', '12 cm', undefined, L)],
  t8: [], t4: [], t2: [], tns: [],
  e1: [DIBUJA('c8', 'cuadrado', undefined, L), RESALTA('b8', undefined, L), RESALTA('resto', 'sobran', L), ESCRIBE('resta2', '12')],
  e2: [CUENTA('n4b', 'kd', centro(B, D4, 4), 'dos', { cada: .7, g: 'x' })],
  e4: [BORRA('n4b', 0, { rapidez: 1.6 }), DIBUJA('red', 'cubren', undefined, { rapidez: 2 }), ENFRENTA([B.x(10), 72.4], [H2 + 14, 39.4], 0, '5 veces', { dura: 2.2 })],
  e3: [TOCA(B.p(16, 2), 'último', .7), ESCRIBE('mcd2', 'máximo'), RESALTA('fm2')],
  e5: [ENCIENDE('luzB', [B.p(6, 6)], 'todo', 'todo'), ENCIENDE('luzB', [B.p(16, 8), B.p(16, 2)], 'sobra', 'lo que')],
  e6: [], e7: [],
};
const UN = { pausa: 1 }, DOS_S = { pausa: 2 };
const guion = SinVoz.frases([
  ['a2', 0, 'calma', 'Soy Luma. Con esta cartulina haré tarjetas de repaso, cuadradas y todas iguales.'],
  ['a1', 0, 'explica', 'Mide 18 cm de largo y 12 cm de alto, y no quiero que sobre ningún pedazo.', UN],
  ['a0', 0, 'curioso', 'Las quiero lo más grandes que se pueda. ¿Cuánto debe medir el lado?', UN],
  ['a3', 0, 'explica', 'Pruebo con un lado de 4 cm. A lo alto entran tres tarjetas, justas.'],
  ['a4', 0, 'curioso', 'Pero a lo largo entran cuatro y sobran 2 cm. El lado de 4 cm no sirve.', UN],
  ['aq', 0, 'escucha', 'Entonces, ¿qué debe cumplir el lado para que no sobre nada?'],
  ['qdos', 0, 'alegria', 'Dividir a los dos: debe entrar un número exacto de veces en 18, y también en 12.'], ['qmenor', 0, 'piensa', 'El 4 es menor que 12, y con él sobraron 2 cm.'], ['quno', 0, 'piensa', 'El 4 divide a 12, y aun así sobró un pedazo a lo largo.'], ['qns', 0, 'calma', 'Mira los dos lados de la cartulina: en ninguno puede sobrar.'],
  ['b0', 1, 'complice', 'Yo seguiría probando lado por lado. Mejor quito un pedazo que seguro se llena y miro qué sobra.'],
  ['b1', 1, 'explica', 'Marco, sin cortar, el cuadrado más grande que entra: 12 cm de lado, como el alto.', UN],
  ['b1b', 1, 'piensa', 'Ese cuadrado seguro se llena, porque el lado de mi tarjeta entra exacto en 12.', UN],
  ['b2', 1, 'explica', 'Lo quito de la cuenta, y al costado queda una tira de 6 cm de ancho, porque 18 − 12 = 6.', UN],
  ['b2b', 1, 'piensa', 'Como el lado entra exacto en 12, ninguna tarjeta del cuadrado pasa a medias a la tira.', UN],
  ['b2c', 1, 'explica', 'Por eso, la tira también tiene que llenarse con tarjetas enteras.', DOS_S],
  ['b3', 1, 'curioso', 'La tira mide 6 cm por 12 cm: ahí entran justas dos tarjetas de 6 cm.'],
  ['b4', 1, 'explica', '¿Y en el cuadrado de 12 cm? También: entran otras cuatro tarjetas de 6 cm.'],
  ['b5', 1, 'alegria', 'La cuenta coincide: 3 veces 6 son 18, y 2 veces 6 son 12. El lado de 6 cm sirve.', UN],
  ['bq', 1, 'escucha', 'Pero ¿cómo sé que no hay una tarjeta más grande que también sirva?'],
  ['stira', 1, 'alegria', 'No entraría: la tira se llena con tarjetas enteras, y solo tiene 6 cm de ancho.'], ['smitad', 1, 'piensa', 'El 9 es la mitad de 18 y no sirve: en los 12 cm de alto entra una vez y sobran 3.'], ['sdiv', 1, 'piensa', 'Con eso sabes que el 6 sirve, pero no que sea el más grande.'], ['sns', 1, 'calma', 'Las tarjetas tienen que llenar la tira. ¿Qué tan ancha es?'],
  ['c1', 2, 'explica', 'El lado que entra exacto en 18 y en 12 también entra exacto en lo que sobra: 6.', UN],
  ['c2', 2, 'explica', 'Y un lado de más de 6 cm no cabe ahí. Por eso la tarjeta más grande es de 6 cm.', UN],
  ['c3', 2, 'complice', 'El 6 es el mayor que divide a 18 y a 12. Se llama máximo común divisor.', UN],
  ['d1', 3, 'explica', 'Falta tu turno, con otra cartulina: mide 20 cm de largo y 12 cm de alto.', UN],
  ['d2', 3, 'explica', 'Quito el cuadrado de 12 cm, y al costado queda una tira de 8 cm de ancho.', UN],
  ['dq', 3, 'escucha', 'La tira mide 12 cm de alto. Repite el paso: ¿qué lado tiene la tarjeta más grande?'],
  ['t4', 3, 'alegria', 'El lado mide 4 cm. Mira de dónde sale.'], ['t8', 3, 'piensa', 'El de 8 entra en el ancho de la tira, pero en los 12 cm de alto sobran 4.'], ['t2', 3, 'piensa', 'El 2 divide a 20 y a 12, pero hay uno más grande.'], ['tns', 3, 'calma', 'Haz lo mismo en la tira: quita el cuadrado más grande y mira qué queda.'],
  ['e1', 3, 'explica', 'En la tira entra un cuadrado de 8 cm. Del alto sobran 4 cm, porque 12 − 8 = 4.', UN],
  ['e2', 3, 'curioso', 'En ese pedazo, de 8 cm por 4 cm, entran justas dos tarjetas de 4 cm, y ya no sobra nada.', UN],
  ['e4', 3, 'alegria', 'La cuenta coincide, y cubren todo: 5 veces 4 son 20, y 3 veces 4 son 12.', UN],
  ['e3', 3, 'explica', 'Una más grande no cabe en el último pedazo: el máximo común divisor es 4.', UN],
  ['e5', 3, 'piensa', 'Funciona porque el lado que entra exacto en todo también entra exacto en lo que sobra.', UN],
  ['e6', 3, 'complice', 'Quita el cuadrado más grande, y repite con lo que sobra hasta que no quede nada.', UN],
  ['e7', 3, 'complice', 'El lado del último cuadrado es el máximo común divisor.'],
]);
const o = (c, t) => `<b class="${c}">${t}</b>`, dice = id => guion.find(f => f.id === id).sub;
const pasos = { partes: ['La cartulina', 'Quitar cuadrados', 'Por qué el 6', 'Te toca'], ini: ['a2', 'b0', 'c1', 'd1'], cierre: 'Quita el cuadrado más grande una y otra vez: el lado del último que entra justo es el máximo común divisor.',
  enunciado: `Luma hará tarjetas cuadradas, todas iguales, con una cartulina de ${o('t', '18 cm por 12 cm')}, sin que sobre nada. ¿Cuánto mide ${o('o', 'el lado más grande')} que puede usar?`,
  pasos: [{ d: ['a2', 'a1', 'a0', 'a3', 'a4', 'aq'] }, { op: 'q', preg: dice('aq'), ops: [['menor', 'Ser menor que 12'], ['uno', 'Dividir solo a 12'], ['dos', 'Dividir a 18 y a 12'], NS], ok: 'dos', luego: ['b0', 'b1', 'b1b', 'b2', 'b2b', 'b2c', 'b3', 'b4', 'b5', 'bq'] },
    { op: 's', preg: dice('bq'), ops: [['mitad', 'Porque 6 es la mitad de 12'], ['tira', 'Porque no entraría en la tira'], ['div', 'Porque 6 divide a 18 y a 12'], NS], ok: 'tira', luego: ['c1', 'c2', 'c3'] },
    { btn: 'Probar con otra cartulina' }, { d: ['d1', 'd2', 'dq'] }, { op: 't', preg: dice('dq'), ops: [['8', '8 cm'], ['4', '4 cm'], ['2', '2 cm'], NS], ok: '4', luego: ['e1', 'e2', 'e4', 'e3', 'e5', 'e6', 'e7'] }] };
return { id: 'cuadrado', nombre: 'El cuadrado más grande que entra justo', corto: 'El cuadrado', tema: 'Máximo común divisor', quien: { id: 'luma', nombre: 'Luma' }, sinVoz: true, guion, def, frases, pasos, geo: { A, B, C4, C6, D4, GRIS } };
});
