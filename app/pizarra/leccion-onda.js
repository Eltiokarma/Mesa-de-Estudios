/* «La altura que dibuja una onda», para que Mara la haga en su pizarra: el seno es la altura del punto que gira (docs/pizarra-viva.md). Va con subtítulos.
   El radio gira de verdad: el ángulo, las dos proyecciones, los números y la onda salen todos de la misma variable. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz, n ? require('../../nucleo/letra-de-mano.js') : root.LetraDeMano); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).onda = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz, Letra) {
'use strict';
const { texto, trazo, arco, ESCRIBE, DIBUJA, RESALTA, TOCA, GIRA, PROYECTA, CAMARA, NS } = K, G = Math.PI / 180, cos = g => Math.cos(g * G), sen = g => Math.sin(g * G); void Letra;
const O = [40, 46], R = 32, H2 = 150, O2 = [H2 + 34, 46], R2 = 26, X0 = H2 + 71, POR = .185, H = H2 + 146;
const en = (o, r, g) => [o[0] + r * cos(g), o[1] + r * sen(g)], P1 = V => en(O, R, V.th), P2 = V => en(O2, R2, V.t), T2 = V => [X0 + POR * V.t, 46 + R2 * sen(V.t)];
/** El valor con dos decimales mientras se mueve, y como se escribe cuando se detiene. */
const num = (x, quieto) => { const r = (Math.round(x * 100) / 100 || 0).toFixed(2); return (quieto ? r.replace(/\.?0+$/, '') : r).replace('.', ',').replace('-', '−'); }, lee = (f, n) => V => { const g = V.th, q = Math.abs(g - Math.round(g / 30) * 30) < .01; return `${n} ${Math.round(g)}° = ${num(f(g), q)}`; };
const linea = (a, b) => (Math.hypot(b[0] - a[0], b[1] - a[1]) < .4 ? [] : [[a, b]]), punto = (de, tinta = 't', r = 1.3) => trazo(V => arco(de(V), r, 90, 450, 12), tinta, 1.8), rayas = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 4.4)); return l < 1.5 ? [] : Array.from({ length: n }, (_, i) => [i / n, (i + .55) / n].map(u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])); };
const onda = V => { const m = Math.max(V.t, V.tm), n = Math.ceil(m / 6); return n < 1 ? [] : [Array.from({ length: n + 1 }, (_, i) => T2({ t: m * i / n }))]; };
/** Hacia dónde va la letra P, para no caer sobre un eje. */
const alla = g => g + (g < 30 ? 14 * (1 - g / 30) : g < 90 ? -14 * (g - 30) / 60 : g < 150 ? -14 * (150 - g) / 60 : 0);
const P = {
  gira: trazo(V => V.th > 2 ? arco(O, 5, 0, V.th, 16) : [], 'v', 10, { velo: .2 }), gir2: trazo(V => V.t > 2 ? arco(O2, 4, 0, V.t, 40) : [], 'v', 8, { velo: .2 }),
  ejes: trazo([[[3, 46], [77, 46]], [[40, 9], [40, 83]]], 'm', .9), circ: trazo(arco(O, R, 0, 360, 48), 't', 1.2), radio: trazo(V => [[O, P1(V)]], 't', 1.8), pto: punto(P1), nO: texto('O', 30.8, 36.2, 't', 7.2),
  nP: texto('P', V => O[0] + (R + 7) * cos(alla(V.th)), V => O[1] + (R + 7) * sen(alla(V.th)) - 3.4, 't', 7.2, { centro: 1 }), th: texto('θ', V => O[0] + 23 * cos(V.th / 2), V => O[1] + 23 * sen(V.th / 2) - 3.4, 'v', 7.2, { centro: 1 }),
  ala: trazo(V => linea(P1(V), [O[0], P1(V)[1]]), 'i', 1.8, { encima: 1 }), alto: trazo(V => linea(P1(V), [P1(V)[0], O[1]]), 'o', 1.8, { encima: 1 }),
  co: texto(lee(cos, 'cos'), 80, 40, 'i', 7.4), se: texto(lee(sen, 'sen'), 80, 56, 'o', 7.4),
  rad0: trazo(rayas(O, en(O, R, 30)), 't', 1, { encima: 1 }), pt0: punto(() => en(O, R, 30), 'o', 1), nivel: trazo(rayas(en(O, R, 30), en(O, R, 150)), 'o', 1, { encima: 1 }), a30: trazo([...arco(O, 19, 0, 30, 8), ...arco(O, 19, 150, 180, 8)], 'v', 1.3),
  // La hoja de al lado: la misma vuelta, y sus alturas una al costado de la otra
  ejes2: trazo([[[H2 + 5, 46], [H2 + 63, 46]], [[O2[0], 17], [O2[0], 75]]], 'm', .9), circ2: trazo(arco(O2, R2, 0, 360, 48), 't', 1.2), radio2: trazo(V => [[O2, P2(V)]], 't', 1.8), pto2: punto(P2),
  recta: trazo([[[X0, 46], [H, 46]], [[X0, 18], [X0, 74]], ...[90, 180, 270, 360].map(g => [[X0 + g * POR, 44.4], [X0 + g * POR, 47.6]])], 'm', .9), guias: trazo([180, 360].flatMap(g => rayas([X0 + g * POR, 43.6], [X0 + g * POR, 16.6])), 'm', .8, { encima: 1 }), ...Object.fromEntries([180, 360].map(g => ['n' + g, texto(g + '°', X0 + g * POR, 7.6, 'v', 7.2, { centro: 1 })])), u1: texto('1', X0 - 6, 68.4, 'o', 7.2), m1: texto('−1', X0 - 9.6, 16.6, 'o', 7.2),
  lleva: trazo(V => rayas(P2(V), T2(V)), 'o', 1, { encima: 1 }), onda: trazo(onda, 'o', 2, { encima: 1 }), pta: trazo(V => V.t > .5 ? arco(T2(V), 1.3, 90, 450, 12) : [], 'o', 1.8, { encima: 1 }),
  y: texto('y = [o:sen] [v:θ]', X0 + 20, 79.6, 't', 8), ala2: trazo(V => linea(P2(V), [O2[0], P2(V)[1]]), 'i', 1.8, { encima: 1 }), alto2: trazo(V => linea(P2(V), [P2(V)[0], O2[1]]), 'o', 1.8, { encima: 1 }), s210: texto('sen 210° = −0,5', H2 + 3.4, 5.6, 'o', 7.6),
};
const UNA = { pc: [2, 3, 148, 89], cel: [2, -20, 148, 90] }, DOS = { pc: [H2 + 2, 3, H2 + 148, 89], cel: [H2 + 2, -20, H2 + 148, 90] };
const def = { quien: 'mara', mira: UNA, w: 302, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { th: 0, t: 0, tm: 0 }, hay: ['gira', 'gir2', 'lleva', 'onda', 'pta'], piezas: P }, L = { rapidez: 1.4 };
const vuelta = (o, de, a, en, dura, mas) => GIRA(o === O ? { th: a } : Object.assign({ t: a }, mas), o, o === O ? P1 : P2, en, dura, { desde: de, vuelta: a - de });
const frases = {
  a1: [DIBUJA('ejes', 0, undefined, L), DIBUJA('circ', 'circunferencia'), ESCRIBE('nO', 'el origen'), DIBUJA('radio', undefined, undefined, L), DIBUJA('pto', undefined, undefined, L), ESCRIBE('nP', undefined, undefined, L)],
  a2: [vuelta(O, 0, 30, 'Giro', 1.5), ESCRIBE('th', 'θ')],
  a3: [PROYECTA(['ala', 'alto'], P1({ th: 30 }), [P1({ th: 30 })[0], O[1]], [O[0], P1({ th: 30 })[1]], 'Proyecto', { dura: 2 })],
  a4: [ESCRIBE('co', 'cos θ', undefined, L), ESCRIBE('se', 'sen θ', undefined, L)],
  qmen: [], qmed: [], quno: [], qns: [],
  b1: [vuelta(O, 30, 90, 'girando', 2)],
  b2: [vuelta(O, 90, 150, 'baja', 2)],
  b3: [DIBUJA('a30', '30°'), DIBUJA('rad0', undefined, undefined, L), DIBUJA('pt0', undefined, undefined, L), DIBUJA('nivel', 'misma')],
  b4: [TOCA([en(O, R, 150)[0] + 14, en(O, R, 150)[1]], 'coseno', .6), TOCA([97, 38], 'signo', .7)],
  c1: [CAMARA(DOS, 0, 1.4), DIBUJA('ejes2', undefined, undefined, L), DIBUJA('circ2', undefined, undefined, L), DIBUJA('radio2', undefined, undefined, L), DIBUJA('pto2', undefined, undefined, L), DIBUJA('recta', undefined, undefined, L), DIBUJA('guias', undefined, undefined, { rapidez: 2 }), ...[180, 360].map(g => ESCRIBE('n' + g, undefined, undefined, { rapidez: 1.7 })), ESCRIBE('u1', undefined, undefined, L), ESCRIBE('m1', undefined, undefined, L)],
  rrec: [], rond: [], rcir: [], rns: [],
  c2: [vuelta(O2, 0, 360, 'giro', 6.5, { tm: 360 })],
  c3: [TOCA([X0 + 90 * POR, 72], 'hasta', .5), TOCA([X0 + 180 * POR, 46], 'cero', .5), TOCA([X0 + 270 * POR, 20], 'llega', .5)],
  c4: [ESCRIBE('y', 'función')],
  d1: [vuelta(O2, 360, 210, 'detengo', 2.4)],
  tpos: [], tneg: [], tcos: [], tns: [],
  e1: [PROYECTA(['ala2', 'alto2'], P2({ t: 210 }), [P2({ t: 210 })[0], O2[1]], [O2[0], P2({ t: 210 })[1]], 'Proyecto', { dura: 2 })],
  e2: [TOCA(T2({ t: 210 }), 'altura', .6), ESCRIBE('s210', 'sen')],
}; void RESALTA;
const guion = SinVoz.frases([
  ['a1', 0, 'explica', 'Trazo una circunferencia de radio 1. Su centro es el origen, O.'],
  ['a2', 0, 'explica', 'Giro el radio en sentido contrario al reloj, y ese giro es el ángulo θ.'],
  ['a3', 0, 'curioso', 'Proyecto P sobre los dos ejes: una línea va de costado y la otra baja.'],
  ['a4', 0, 'explica', 'La de costado mide cos θ, y la que baja mide sen θ.'],
  ['qmen', 1, 'piensa', 'Sería −0,5 si P estuviera debajo del eje, y a 150° sigue arriba.'], ['quno', 1, 'piensa', 'La altura llega a 1 en los 90°, y después baja.'], ['qmed', 1, 'alegria', 'Exacto: P vuelve a la misma altura. Mira por qué.'], ['qns', 1, 'calma', 'Fíjate solo en la altura de P mientras gira.'],
  ['b1', 1, 'explica', 'Sigo girando: a los 90°, la altura mide 1, lo mismo que el radio.'],
  ['b2', 1, 'explica', 'Después baja, y a los 150° vuelve a medir 0,5.'],
  ['b3', 1, 'curioso', 'Faltan 30° para la media vuelta, y por eso P queda a la misma altura.'],
  ['b4', 1, 'explica', 'El coseno sí cambió de signo, porque P pasó a la izquierda del origen.'],
  ['c1', 2, 'explica', 'Ahora pongo los ángulos en una línea recta, de 0° a 360°.'],
  ['rrec', 2, 'piensa', 'Para eso, la altura tendría que subir siempre, y en los 90° empieza a bajar.'], ['rcir', 2, 'piensa', 'La circunferencia es el camino de P. Aquí anoto su altura en cada ángulo.'], ['rond', 2, 'alegria', 'Sí: la altura sube, baja y regresa a donde empezó.'], ['rns', 2, 'calma', 'Recuerda qué hizo la altura entre 0°, 90° y 150°.'],
  ['c2', 2, 'explica', 'Mientras giro el radio, llevo cada altura sobre su ángulo.'],
  ['c3', 2, 'explica', 'Sube hasta 1, baja, pasa por cero y llega a −1.'],
  ['c4', 2, 'alegria', 'Esta es la función seno: una vuelta del radio dibuja una onda completa.'],
  ['d1', 3, 'explica', 'Te toca a ti: detengo el radio en 210°.'],
  ['tpos', 3, 'piensa', 'La medida está bien, pero P quedó debajo del eje.'], ['tcos', 3, 'piensa', 'Esa es la línea de costado, o sea, el coseno de 210°.'], ['tneg', 3, 'alegria', 'Exacto: mide lo mismo que a 30°, pero hacia abajo.'], ['tns', 3, 'calma', 'Mira cuánto pasó el radio de la media vuelta.'],
  ['e1', 3, 'explica', 'El radio pasó 30° de la media vuelta. Proyecto P sobre los ejes.'],
  ['e2', 3, 'explica', 'La altura mide 0,5 y va hacia abajo: sen 210° = −0,5.'],
]);
const o = (c, t) => `<b class="${c}">${t}</b>`;
const pasos = { partes: ['El radio que gira', 'La misma altura', 'La onda', 'Te toca'], ini: ['a1', 'b1', 'c1', 'd1'], cierre: 'El seno es la altura del punto que gira: la medida sale del ángulo, y el signo, de estar arriba o abajo.',
  enunciado: `Un punto P da la vuelta en una circunferencia de radio 1. ¿Qué miden ${o('o', 'el seno')} y ${o('i', 'el coseno')} de su ángulo?`,
  pasos: [{ d: ['a1', 'a2', 'a3', 'a4'] }, { op: 'q', preg: 'Si Mara sigue girando el radio hasta 150°, ¿cuánto vale sen 150°?', ops: [['men', '−0,5'], ['med', '0,5'], ['uno', '1'], NS], ok: 'med', luego: ['b1', 'b2', 'b3', 'b4'] },
    { btn: 'Ver la vuelta completa' }, { d: ['c1'] }, { op: 'r', preg: 'Si el radio da una vuelta y anotas la altura en cada ángulo, ¿qué dibujo sale?', ops: [['rec', 'Una recta que sube'], ['ond', 'Una curva que sube y baja'], ['cir', 'Otra circunferencia'], NS], ok: 'ond', luego: ['c2', 'c3', 'c4', 'd1'] },
    { op: 't', preg: '¿Cuánto vale sen 210°?', ops: [['pos', '0,5'], ['neg', '−0,5'], ['cos', '−0,87'], NS], ok: 'neg', luego: ['e1', 'e2'] }] };
return { id: 'onda', nombre: 'La altura que dibuja una onda', corto: 'La onda', tema: 'Seno y coseno', quien: { id: 'mara', nombre: 'Mara' }, sinVoz: true, guion, def, frases, pasos, geo: { O, R, O2, R2, P1, P2, T2, num } };
});
