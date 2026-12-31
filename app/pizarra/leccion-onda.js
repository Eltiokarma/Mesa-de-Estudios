/* «La altura del punto que gira», para que Mara la haga en su pizarra: el seno de 150° es el de 30°, porque el seno es una altura (docs/pizarra-viva.md). Va con subtítulos.
   Una rueda de Chicago se queda en su círculo y una cabina, en un punto. El radio gira de verdad: el ángulo escrito, la altura y las dos fotos salen todos de la misma variable. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).onda = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz) {
'use strict';
const { texto, trazo, arco, ESCRIBE, DIBUJA, BORRA, TOCA, RECORRE, GIRA, NS } = K, G = Math.PI / 180, cos = g => Math.cos(g * G), sen = g => Math.sin(g * G);
const O = [48, 46], R = 30, PISO = 8, X = 82.5, AL = 7.6;      // el centro de la rueda, su radio, el piso, y dónde empiezan los renglones
const en = (r, g) => [O[0] + r * cos(g), O[1] + r * sen(g)], P1 = V => en(R, V.th);
/** Un valor como se escribe en el curso: con coma y dos decimales como mucho. */
const num = x => (Math.round(x * 100) / 100).toFixed(2).replace(/\.?0+$/, '').replace('.', ',').replace('-', '−');
const rayas = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 4.4)); return Array.from({ length: n }, (_, i) => [i / n, (i + .55) / n].map(u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])); };
const baja = q => (Math.abs(q[1] - O[1]) < .4 ? [] : [[q, [q[0], O[1]]]]), punto = (de, tinta) => trazo(V => arco(de(V), 1.5, 90, 450, 14), tinta, 2.6);
/** Una cabina colgada del borde. */
const cabina = (g, w = 6.4, h = 7.2) => { const [x, y] = en(R, g); return [[[x, y], [x - w / 2, y - 2.2], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y - 2.2], [x, y]]]; };
/** La marca de una foto: una camarita junto al punto, por fuera de la rueda. */
const camarita = g => { const [x, y] = en(R + 7.6, g); return [[[x - 3.6, y - 2.6], [x - 3.6, y + 2], [x - 1.4, y + 2], [x - .8, y + 3.2], [x + .8, y + 3.2], [x + 1.4, y + 2], [x + 3.6, y + 2], [x + 3.6, y - 2.6], [x - 3.6, y - 2.6]], ...arco([x, y - .3], 1.3, 90, 450, 12)]; };
/** Todo lo que lleva una pareja de fotos: a y su reflejo, 180 − a. */
const pareja = (k, a) => { const b = 180 - a, s = Math.round(sen(a) * 1e4) === Math.round(sen(a) * 100) * 100 ? '=' : '≈', dy = O[1] + 2.6; return {
  ['arcA' + k]: trazo(arco(O, R, 0, a, 14), 'v', 3, { encima: 1 }), ['arcB' + k]: trazo(arco(O, R, 180, b, 14), 'v', 3, { encima: 1 }), ['nA' + k]: texto(`${a}°`, O[0] + R + 4, dy, 'v', AL), ['nB' + k]: texto(`${a}°`, 1.2, dy, 'v', AL),
  ['rad' + k]: trazo(rayas(O, en(R, a)), 't', 1, { encima: 1 }), ['pt' + k]: trazo(arco(en(R, a), 1, 90, 450, 12), 'e', 2.2), ['camA' + k]: trazo(camarita(a), 't', 1), ['camB' + k]: trazo(camarita(b), 't', 1), ['nivel' + k]: trazo(rayas(en(R, b), en(R, a)), 'o', 1.4, { encima: 1 }),
  ['sA' + k]: texto(`[o:sen] [v:${a}°] ${s} [o:${num(sen(a))}]`, X, 20.6, 't', AL), ['sB' + k]: texto(`[o:sen] [v:${b}°] ${s} [o:${num(sen(b))}]`, X, 8.2, 't', AL),
}; };
const P = {
  gira: trazo(V => (V.th > 2 ? arco(O, 5, 0, V.th, 24) : []), 'v', 10, { velo: .2 }),
  // La rueda de Chicago: lo que se va cuando queda solo el círculo
  rayos: trazo([0, 45, 90, 135].map(g => [en(R, g), en(R, g + 180)]), 'm', .8), patas: trazo([[[O[0] - 17, PISO], O, [O[0] + 17, PISO]]], 'm', 1.6), piso: trazo([[[8, PISO], [88, PISO]]], 'm', 1.4), cabinas: trazo([45, 90, 135, 180, 225, 270, 315].flatMap(g => cabina(g)), 'm', 1.1),
  eje: trazo([[[1.5, O[1]], [143, O[1]]]], 'm', .9), circ: trazo(arco(O, R, 0, 360, 60), 't', 1.4), ctr: trazo(arco(O, .7, 90, 450, 10), 't', 1.6),
  mia: trazo(cabina(0, 9, 9.6), 'e', 2.2), mara: texto('Mara', 86.5, 36.4, 'e', AL),
  radio: trazo(V => [[O, P1(V)]], 't', 2), flecha: trazo((() => { const l = arco(O, R + 6, 5, 27, 10)[0], [x, y] = l[10], a = 118 * G; return [l, [150, -150].map(d => [x + 4 * Math.cos(a + d * G), y + 4 * Math.sin(a + d * G)]).reduce((r, q, i) => (i ? [...r, [x, y], q] : [q]), [])]; })(), 'v', 1.6), ang: texto(V => `${Math.round(V.th)}°`, O[0] + 11, 35.4, 'v', AL, { centro: 1 }),
  ...pareja('1', 30), ...pareja('2', 50), foto1: texto('foto 1', 77.6, 71.4, 't', AL), foto2: texto('foto 2', .4, 71.4, 't', AL),
  pt180: trazo(arco(en(R, 180), 1, 90, 450, 12), 't', 2), n180: texto('180°', O[0] - R + 3, 35.4, 't', AL), espejo: trazo(rayas([O[0], O[1] - 1], [O[0], O[1] + R + 6]), 'n', 1.5, { encima: 1 }),
  alt: trazo(V => baja(P1(V)), 'o', 2.2, { encima: 1 }), alt1: trazo(baja(en(R, 30)), 'o', 2.2, { encima: 1 }), pos: texto('arriba: +', 107, O[1] + 2.6, 'o', AL), uno: texto('radio = 1', O[0], 24.9, 't', 7.2, { centro: 1 }), alto: texto('altura = seno', X, 33, 'o', AL), falta: texto('falta:', 90, 73, 'v', AL), resto: texto('180° − ángulo', 90, 61.4, 'v', AL),
  pto: punto(P1, 'e'),
};
const UNA = { pc: [3, 4, 147, 83.6], cel: [3, -24, 147, 86] };
const def = { quien: 'mara', mira: UNA, w: 152, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { th: 0 }, hay: ['gira'], piezas: P }, L = { rapidez: 1.4 }, LL = { rapidez: 1.9 };
const vuelta = (de, a, en, dura, mas) => GIRA({ th: a }, O, P1, en, dura, Object.assign({ desde: de, vuelta: a - de }, mas));
const frases = {
  a1: [DIBUJA('circ', 'En', undefined, LL), DIBUJA('ctr', undefined, undefined, LL), DIBUJA('rayos', undefined, undefined, LL), DIBUJA('patas', undefined, undefined, LL), DIBUJA('piso', undefined, undefined, LL), DIBUJA('cabinas', undefined, undefined, LL), DIBUJA('mia', undefined, undefined, L), ESCRIBE('mara', undefined, undefined, L)],
  a1b: [BORRA(['rayos', 'patas', 'piso', 'cabinas'], 'rueda', { rapidez: 1.4 }), BORRA(['mia', 'mara'], 'cabina'), DIBUJA('pto', 'punto')],
  a2: [DIBUJA('radio', 'extremo'), DIBUJA('eje', 'altura'), DIBUJA('flecha', 'giro')],
  a2b: [vuelta(0, 30, 'rueda', 1.6, { luego: { flecha: 0 } }), ESCRIBE('ang', '30°'), DIBUJA('camA1', 'primera', undefined, L), ESCRIBE('foto1', undefined, undefined, L)],
  aq: [], q60: [], q150: [], q210: [], qns: [],
  b1: [vuelta(30, 90, 'sube', 2), vuelta(90, 128, 'baja', 2)],
  b2: [vuelta(128, 150, 0, 1.4), DIBUJA('pt180', 'extremo'), ESCRIBE('n180', '180°')],
  b3: [DIBUJA('arcB1', 'faltan', undefined, L), ESCRIBE('nB1', '30°'), DIBUJA('rad1', 'mismos', undefined, L), DIBUJA('pt1', undefined, undefined, L), DIBUJA('arcA1', undefined, undefined, L), ESCRIBE('nA1', '30°#2')],
  b3b: [DIBUJA('espejo', 'lado'), DIBUJA('camB1', 'reflejo', undefined, L), ESCRIBE('foto2', undefined, undefined, L), DIBUJA('nivel1', 'alturas')],
  a3: [DIBUJA('alt', 'mido'), ESCRIBE('pos', 'centro'), ESCRIBE('uno', 'radio')],
  a4: [ESCRIBE('alto', 'altura'), TOCA([O[0] + 11, 34], 'ángulo', .7)],
  a5: [DIBUJA('alt1', 'altura'), TOCA([O[0], O[1] + R / 2], 'medio', .7), ESCRIBE('sA1', 'seno')],
  bq: [], rmed: [], rmen: [], rpro: [], rns: [],
  c1: [ESCRIBE('sB1', 0), RECORRE([en(R, 150), en(R, 30)], 'fotos')],
  d1: [BORRA(['arcA1', 'arcB1', 'nA1', 'nB1', 'rad1', 'pt1', 'camA1', 'camB1', 'nivel1', 'alt1', 'foto1', 'foto2'], 0, { rapidez: 2 }), BORRA(['sA1', 'sB1'], undefined, { rapidez: 1.6 }), vuelta(150, 50, undefined, 1.6), DIBUJA('camA2', undefined, undefined, L), ESCRIBE('sA2', 'altura', undefined, L)],
  dq: [], tmis: [], tneg: [], tmed: [], tns: [],
  e1: [vuelta(50, 130, 0, 1.5), DIBUJA('camB2', undefined, undefined, L), DIBUJA('arcB2', undefined, undefined, L), ESCRIBE('nB2', '50°', undefined, L), DIBUJA('rad2', 'reflejo', undefined, L), DIBUJA('pt2', undefined, undefined, L), DIBUJA('arcA2', undefined, undefined, L), ESCRIBE('nA2', '50°#2', undefined, L), DIBUJA('nivel2', undefined, undefined, L), ESCRIBE('sB2', 'Vale', undefined, L)],
  e2: [vuelta(130, 0, 0, 1.4), vuelta(0, 130, 'cabina', 3.4)],
  e3: [TOCA(en(R, 155), 'cuánto', .6), ESCRIBE('falta', 'falta', undefined, L), ESCRIBE('resto', undefined, undefined, L), TOCA(en(R, 50), 'mismo', .7)],
};
const guion = SinVoz.frases([
  ['a1', 0, 'calma', 'Soy Mara. En una rueda de Chicago quiero tomar dos fotos desde la misma altura.', { pausa: 1 }],
  ['a1b', 0, 'explica', 'En la pizarra, la rueda es un círculo, y mi cabina es un punto de su borde.', { pausa: 1 }],
  ['a2', 0, 'explica', 'Empiezo en el extremo derecho, a la altura del centro, y giro hacia arriba.', { pausa: 1 }],
  ['a2b', 0, 'curioso', 'Cuando la rueda ha girado 30°, tomo la primera foto.', { pausa: 1 }],
  ['aq', 0, 'escucha', '¿Cuánto habrá girado cuando vuelva a pasar por esa misma altura?'],
  ['q150', 0, 'alegria', 'Será a los 150°. Falta ver por qué justo ahí.'], ['q60', 0, 'piensa', 'A los 60° la cabina todavía sube: está más arriba que en la primera foto.'], ['q210', 0, 'piensa', 'A los 210° queda justo enfrente de la primera foto, pero debajo del centro.'], ['qns', 0, 'calma', 'Sigue la cabina: llega a lo más alto y después baja por la izquierda.'],
  ['b1', 1, 'explica', 'La cabina sube hasta los 90°, que es lo más alto, y después baja por la izquierda.', { pausa: 1 }],
  ['b2', 1, 'explica', 'En el extremo izquierdo habrá girado media vuelta: 180°.', { pausa: 1 }],
  ['b3', 1, 'piensa', 'A los 150° le faltan 30° para llegar ahí. Son los mismos 30° de la primera foto.', { pausa: 2 }],
  ['b3b', 1, 'explica', 'Un lado de la rueda es el reflejo del otro: por eso las dos alturas son iguales.', { pausa: 2 }],
  ['a3', 2, 'curioso', 'Esa altura tiene nombre. La mido desde el centro, y digo que el radio vale 1.', { pausa: 1 }],
  ['a4', 2, 'explica', 'Así, la altura de la cabina se llama seno del ángulo que giró.', { pausa: 1 }],
  ['a5', 2, 'explica', 'En la primera foto, la altura es medio radio: el seno de 30° es 0,5.', { pausa: 1 }],
  ['bq', 2, 'escucha', '¿Y cuánto vale el seno de 150°?'],
  ['rmed', 2, 'alegria', 'Vale 0,5: es la altura de la primera foto.'], ['rmen', 2, 'piensa', 'Volvamos al centro: el seno es negativo por debajo, y a los 150° la cabina está arriba.'], ['rpro', 2, 'piensa', 'El ángulo es cinco veces mayor, pero la altura no: la cabina ya viene bajando.'], ['rns', 2, 'calma', 'El seno es una altura. ¿Con qué foto comparamos la de los 150°?'],
  ['c1', 2, 'explica', 'También vale 0,5, porque el seno es la altura, y las dos fotos están igual de altas.', { pausa: 1 }],
  ['d1', 3, 'curioso', 'Otro par de fotos, y ahora ayudo menos. En la primera, a los 50°, la altura es 0,77.', { pausa: 1 }],
  ['dq', 3, 'escucha', 'Entonces, ¿cuánto vale el seno de 130°?'],
  ['tmis', 3, 'alegria', 'Vale 0,77: las dos fotos están a la misma altura.'], ['tneg', 3, 'piensa', 'Medida desde el centro, la altura es positiva: a los 130° la cabina sigue arriba.'], ['tmed', 3, 'piensa', '0,5 era la altura del primer par. ¿Cuánto le falta a 130° para la media vuelta?'], ['tns', 3, 'calma', 'Mira cuánto le falta a 130° para llegar a 180°.'],
  ['e1', 3, 'explica', 'De 130° a 180° faltan 50°: es el reflejo de la foto de los 50°. Vale 0,77.', { pausa: 1 }],
  ['e2', 3, 'piensa', 'El seno se repite porque es una altura: la cabina pasa por ella al subir y al bajar.', { pausa: 1 }],
  ['e3', 3, 'complice', 'Entre 90° y 180°, mira cuánto falta para 180°: ese ángulo tiene el mismo seno.'],
]);
const dice = id => guion.find(f => f.id === id).sub;
const pasos = { partes: ['Dos fotos desde la misma altura', 'El otro lado de la rueda', 'Esa altura es el seno', 'Te toca'], ini: ['a1', 'b1', 'a3', 'd1'], cierre: 'El seno es la altura del punto que gira. Dos ángulos que juntos dan 180° tienen el mismo seno.',
  enunciado: 'Mara toma una foto desde una rueda de Chicago cuando ha girado 30°. ¿Cuánto habrá girado cuando pase otra vez por esa altura? ¿Y qué tiene que ver eso con <b class="o">el seno</b>?',
  pasos: [{ d: ['a1', 'a1b', 'a2', 'a2b', 'aq'] }, { op: 'q', preg: dice('aq'), ops: [['60', '60°'], ['150', '150°'], ['210', '210°'], NS], ok: '150', luego: ['b1', 'b2', 'b3', 'b3b', 'a3', 'a4', 'a5', 'bq'] },
    { op: 'r', preg: dice('bq'), ops: [['men', '−0,5'], ['med', '0,5'], ['pro', '2,5'], NS], ok: 'med', luego: ['c1'] },
    { btn: 'Probar con otras dos fotos' }, { d: ['d1', 'dq'] }, { op: 't', preg: dice('dq'), ops: [['mis', '0,77'], ['neg', '−0,77'], ['med', '0,5'], NS], ok: 'mis', luego: ['e1', 'e2', 'e3'] }] };
return { id: 'onda', nombre: 'La altura del punto que gira', corto: 'La altura', tema: 'Seno de un ángulo', quien: { id: 'mara', nombre: 'Mara' }, sinVoz: true, guion, def, frases, pasos, geo: { O, R, P1, num } };
});
