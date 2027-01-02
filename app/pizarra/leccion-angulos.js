/* «Los tres ángulos, en una recta», para que Neri lo haga en su pizarra: por qué suman 180° en cualquier triángulo (docs/pizarra-viva.md). Va con subtítulos.
   No se mide: se gira una copia media vuelta sobre la mitad de un lado; con eso la esquina llega a la punta, y su base queda acostada, paralela a la de abajo. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz, n ? require('./guion-angulos.js') : (root.GUION_PIZARRA || {}).angulos); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).angulos = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz, grabado) {
'use strict';
const { texto, trazo, arco, ESCRIBE, DIBUJA, BORRA, RESALTA, TOCA, MUEVE, GIRA, CAMARA, RECORRE, NS } = K, G = Math.PI / 180, tan = g => Math.tan(g * G);
const medio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], rot = (p, c, g) => { const k = Math.cos(g * G), s = Math.sin(g * G), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; }, dir = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / G;
/** Un triángulo sobre su base, con los ángulos de abajo en grados. */
const conAngulos = (A, base, a, b) => { const h = base / (1 / tan(a) + 1 / tan(b)); return [A[0] + h / tan(a), A[1] + h]; };
const A = [51, 22], B = [119, 22], C0 = conAngulos(A, 68, 60, 45), BAJA = [C0[0], 50], CHATO = conAngulos(A, 68, 20, 30), C = V => [V.cx, V.cy], RS = 13;
const ang = V => { const a = Math.round(dir(A, C(V))), b = Math.round(180 - dir(B, C(V))); return [a, b, 180 - a - b]; };
/** El sector de un ángulo, pintado con el plumón grueso. */
const sector = (de, tinta, r = RS) => trazo(V => { const q = de(V); return q ? arco(q[0], r / 2, q[1], q[2], 14) : []; }, tinta, r, { velo: .34 }), punto = (de, r = 1.1) => trazo(V => arco(de(V), r, 90, 450, 12), 't', 1.5);
// Cada copia: s la separa un momento del triángulo, para que se vea que es otra; g la gira sobre la mitad de su lado.
const MA = V => medio(A, C(V)), MB = V => medio(B, C(V)), IZQ = [-22, 9], DER = [22, 9], sale = (p, d, s) => [p[0] + d[0] * s, p[1] + d[1] * s], copia = (M, g, s, d) => V => { if (!V[g] && !V[s]) return []; const m = M(V); return [[A, B, C(V), A].map(p => sale(rot(p, m, V[g]), d, V[s]))]; };
/** Una letra dentro de su ángulo, a media abertura. */
const letra = (t, tinta, de, r = 23) => texto(t, V => { const [p, g, k = r] = de(V); return p[0] + k * Math.cos(g * G); }, V => { const [p, g, k = r] = de(V); return p[1] + k * Math.sin(g * G) - 3.6; }, tinta, 7.6, { centro: 1 });
const flechita = (x, y, d = 1) => [[[x - 2.4 * d, y + 2.6], [x + 1.2 * d, y], [x - 2.4 * d, y - 2.6]]], luz = (de, tinta) => trazo(de, tinta, 4.6, { velo: .3 });
// Al final, la media vuelta aparte: lo que ocupan los dos de abajo y lo que le queda a la punta.
const O = [85, 79.5], RM = 27.5, MR = 15.6, pedazo = (a, b, tinta) => sector(() => [O, 180 + a, 180 + b], tinta, RM), en = (g, r) => [O[0] + r * Math.cos((180 + g) * G), O[1] + r * Math.sin((180 + g) * G) - 3.4];
const P = {
  sA: sector(V => [A, 0, dir(A, C(V))], 'o'), sB: sector(V => [B, dir(B, C(V)), 180], 'e'), sC: sector(V => [C(V), 180 + dir(A, C(V)), 180 + dir(B, C(V))], 'i'),
  kA: sector(V => V.g1 || V.s1 ? [sale(rot(A, MA(V), V.g1), IZQ, V.s1), V.g1, V.g1 + dir(A, C(V))] : null, 'o'), kB: sector(V => V.g2 || V.s2 ? [sale(rot(B, MB(V), V.g2), DER, V.s2), V.g2 + dir(B, C(V)), V.g2 + 180] : null, 'e'),
  l1: luz(V => [[A, C(V)]], 'n'), l2: luz(V => [[B, C(V)]], 'n'), rb: luz([[A, B]], 'v'), r1: luz(V => [[[V.cx - 68, V.cy], C(V)]], 'v'), r2: luz(V => [[C(V), [V.cx + 68, V.cy]]], 'v'),
  c1: trazo(copia(MA, 'g1', 's1', IZQ), 'm', 1.1), c2: trazo(copia(MB, 'g2', 's2', DER), 'm', 1.1), tri: trazo(V => [[A, B, C(V), A]], 't', 1.4), m1: punto(MA), m2: punto(MB), recta: trazo(V => [[[V.cx - 71, V.cy], [V.cx + 71, V.cy]]], 't', 2.2, { encima: 1 }),
  eA: texto('esquina', A[0], 10, 't', 7.6, { centro: 1 }), eB: texto('esquina', B[0], 10, 't', 7.6, { centro: 1 }), eC: texto('punta', V => V.cx, V => V.cy + 5, 't', 7.6, { centro: 1 }),
  nA: letra('A', 'o', V => [A, dir(A, C(V)) / 2], 19), nB: letra('B', 'e', V => [B, 90 + dir(B, C(V)) / 2]), nC: letra('C', 'i', V => [C(V), 180 + (dir(A, C(V)) + dir(B, C(V))) / 2, V.lc]), tA: letra('A', 'o', V => [C(V), 180 + dir(A, C(V)) / 2]), tB: letra('B', 'e', V => [C(V), 270 + dir(B, C(V)) / 2], 25),
  // Las puntas marcan paralelas, así que las tres miran al mismo lado.
  pb: trazo(flechita(85, 22), 'v', 1.3, { encima: 1 }), p1: trazo(V => flechita(V.cx - 34, V.cy), 'v', 1.3, { encima: 1 }), p2: trazo(V => flechita(V.cx + 34, V.cy), 'v', 1.3, { encima: 1 }), q1: texto('paralela', 5.5, 79.5, 'v', 7.2), q2: texto('a la base', 5.5, 70.2, 'v', 7.2),
  vuelta: trazo(V => [...arco(C(V), MR, 180, 360, 28), [[V.cx + MR - 2.6, V.cy - 3.6], [V.cx + MR, V.cy - .6], [V.cx + MR + 2.4, V.cy - 3.8]]], 'v', 1.4), suma: texto('[o:A] + [e:B] + [i:C] = 180°', 101, 80, 't', 8.4, { centro: 1 }),
  a20: texto('20°', 45, 9, 'o', 8.6, { centro: 1 }), a30: texto('30°', 125, 9, 'e', 8.6, { centro: 1 }), falta: texto('?', CHATO[0], CHATO[1] + 3.6, 'i', 9.6, { centro: 1 }), sale: texto('130°', CHATO[0], CHATO[1] + 3.6, 'i', 8.6, { centro: 1 }),
  d20: pedazo(0, 20, 'o'), d30: pedazo(20, 50, 'e'), d130: pedazo(50, 180, 'i'), media: trazo([[[O[0] - RM - 3, O[1]], [O[0] + RM + 3, O[1]]], ...arco(O, RM, 180, 360, 36)], 't', 1.4), n50: texto('50°', ...en(26, 15.6), 't', 7.2, { centro: 1 }), n130: texto('130°', ...en(115, 15), 'i', 8, { centro: 1 }),
};
const TODO = { pc: [4, 2, 148, 90], cel: [4, -20, 148, 90] }, CERCA = { pc: [26, 3, 144, 77], cel: [33, -24, 138, 82] };
const def = { quien: 'neri', mira: CERCA, w: 236, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { cx: BAJA[0], cy: BAJA[1], lc: 15.5, s1: 0, s2: 0, g1: 0, g2: 0 }, hay: ['kA', 'kB', 'c1', 'c2'], piezas: P };
const JUNTAS = { dos: 1 }, punta = V => [V.cx, V.cy], CASA = { cx: C0[0], cy: C0[1], lc: 23 }, R = { rapidez: 1.5 }, RR = { rapidez: 2.2 };
const frases = {
  a1: [DIBUJA('tri', 'dibujo', undefined, RR), ESCRIBE('eA', 'dos', undefined, RR), ESCRIBE('eB', undefined, undefined, RR), ESCRIBE('eC', 'punta', undefined, RR)],
  a2: [RESALTA('sA', 'cada'), RESALTA('sB'), RESALTA('sC'), ESCRIBE('nA', 'abren'), ESCRIBE('nB'), ESCRIBE('nC')],
  a2b: [], aq: [], qsube: [], qbaja: [], qigual: [], qns: [],
  b0: [MUEVE(CASA, punta, 'estirar', 3.6, JUNTAS)],
  b0b: [CAMARA(TODO, 'busco')],
  b1: [MUEVE({ s1: 1 }, V => sale(MA(V), IZQ, V.s1), 'copia', .7), MUEVE({ s1: 0 }, V => sale(MA(V), IZQ, V.s1), undefined, .6), DIBUJA('m1', 'mitad'), GIRA({ g1: 180 }, MA(CASA), V => rot(A, MA(V), V.g1), 'giro', 2.2, { que: ['c1', 'kA'] })],
  b2: [RECORRE([A, MA(CASA), C0], 'extremos'), ESCRIBE('tA', 'llega')],
  b3: [RESALTA('r1', 'base'), DIBUJA('pb'), DIBUJA('p1', 'acostada'), RESALTA('rb', 'otra'), ESCRIBE('q1', 'paralela', undefined, R), ESCRIBE('q2', undefined, undefined, R)],
  b4: [MUEVE({ s2: 1 }, V => sale(MB(V), DER, V.s2), 'copia', .6), MUEVE({ s2: 0 }, V => sale(MB(V), DER, V.s2), undefined, .5), DIBUJA('m2'), GIRA({ g2: -180 }, MB(CASA), V => rot(B, MB(V), V.g2), 'lo mismo', 2, { vuelta: -180, que: ['c2', 'kB'] }), ESCRIBE('tB', 'llega')],
  b4b: [RESALTA('l1', 'comparte'), RESALTA('l2', 'lado')],
  b5: [BORRA(['l1', 'l2'], 0, { rapidez: 1.8, ancho: 20 }), TOCA([C0[0] - 34, C0[1] - 3], 'dos', .5), RESALTA('r2', 'acostadas'), DIBUJA('p2')],
  b5b: [TOCA([C0[0], C0[1] - 2], 'punto', .5), DIBUJA('recta', 'forman', undefined, { lento: 3 })],
  bq: [], s90: [], s180: [], s360: [], sns: [],
  c1: [DIBUJA('vuelta', 'extremo', 'vuelta', { lento: 4 }), ESCRIBE('suma', '180°')],
  c2: [MUEVE({ cx: 82, cy: 55 }, punta, 'adonde', 1.6, JUNTAS), MUEVE({ cx: 72, cy: 65 }, punta, 'suma', 1.6, JUNTAS)],
  d1: [BORRA(['suma', 'vuelta', 'recta', 'q1', 'q2', 'pb', 'p1', 'p2', 'rb', 'r1', 'r2', 'c1', 'c2', 'kA', 'kB', 'tA', 'tB', 'm1', 'm2', 'nA', 'nB', 'nC', 'eA', 'eB', 'eC'], 0, { rapidez: 1.9, ancho: 34 }), MUEVE({ cx: CHATO[0], cy: CHATO[1] }, punta, 'chato', 1.1, JUNTAS), ESCRIBE('a20', '20°', undefined, R), ESCRIBE('a30', '30°', undefined, R), ESCRIBE('falta')],
  dq: [], t50: [], t130: [], t180: [], tns: [],
  e1: [DIBUJA('media', 0, undefined, R), RESALTA('d20', 'ocupan'), RESALTA('d30'), ESCRIBE('n50', '50°'), RESALTA('d130', 'llena'), ESCRIBE('n130', '130°')],
  e2: [RECORRE(arco(O, RM - 3, 180, 360, 12)[0], 'juntos')],
  e3: [TOCA([45, 7], 'dos', .5), TOCA([125, 7], undefined, .5), BORRA('falta', '180°'), ESCRIBE('sale', 'sale')],
};
const S1 = { pausa: 1 }, S2 = { pausa: 2 };
const guion = SinVoz.frases([
  ['a1', 0, 'calma', 'Soy Neri. Dibujo un triángulo con dos esquinas abajo y una punta arriba.', S1],
  ['a2', 0, 'explica', 'En cada una hay un ángulo: lo que se abren los dos lados que se juntan ahí.', S1],
  ['a2b', 0, 'curioso', 'Si supiera cuánto suman los tres, con dos hallaría el tercero sin medirlo.', S1],
  ['aq', 0, 'escucha', 'Antes de moverla, dime: si estiro la punta hacia arriba, ¿qué pasa con la suma de los tres ángulos?'],
  ['qigual', 0, 'alegria', 'No cambia. Falta saber por qué, y cuánto suman.'], ['qsube', 0, 'piensa', 'El triángulo crece, y parece que la suma también. Mira los ángulos uno por uno.'], ['qbaja', 0, 'piensa', 'La punta se cierra, es verdad. Fíjate en lo que hacen los otros dos.'], ['qns', 0, 'calma', 'Estíralo conmigo y mira qué le pasa a cada ángulo.'],
  ['b0', 0, 'explica', 'Al estirar, la punta se cierra, pero las dos esquinas de abajo se abren.', S1],
  ['b0b', 0, 'piensa', '¿Se compensan justo? A ojo diría que sí, pero busco la razón: junto los tres ángulos en la punta.', S1],
  ['b1', 1, 'explica', 'Clavo una copia del triángulo a mitad del lado izquierdo y la giro media vuelta: sus ángulos no cambian.', S1],
  ['b2', 1, 'curioso', 'Al girar ahí, los extremos del lado cambian de sitio: la esquina izquierda de la copia llega a la punta.', S1],
  ['b3', 1, 'piensa', 'La base de la copia, con media vuelta, queda acostada otra vez: es paralela a la de abajo.', S2],
  ['b4', 1, 'explica', 'Con otra copia hago lo mismo por el lado derecho, y la otra esquina también llega a la punta.', S1],
  ['b4b', 1, 'explica', 'Los tres ángulos quedan pegados, porque cada copia comparte un lado con el triángulo.', S1],
  ['b5', 1, 'curioso', 'Y por la punta pasan ahora dos bases acostadas, una hacia cada lado.', S1],
  ['b5b', 1, 'piensa', 'Por un punto pasa una sola línea acostada: las dos bases forman una recta.', S2],
  ['bq', 1, 'escucha', 'Los tres ángulos llenan un lado de esa recta, sin huecos. ¿Cuánto suman?'],
  ['s180', 1, 'alegria', '180°: es lo que hay de un lado de una recta.'], ['s90', 1, 'piensa', '90° es lo que abre la esquina de un cuaderno, y una recta se abre más.'], ['s360', 1, 'piensa', '360° es la vuelta completa, y aquí se llena un solo lado de la recta.'], ['sns', 1, 'calma', 'Imagina que giras de un extremo de la recta al otro. ¿Cuánto giraste?'],
  ['c1', 2, 'explica', 'De un extremo de la recta al otro hay media vuelta: 180°. Eso suman los tres.', S1],
  ['c2', 2, 'alegria', 'Muevo la punta adonde quiera: los ángulos cambian, pero la suma no, porque la recta sigue ahí.', S1],
  ['d1', 3, 'curioso', 'Falta un triángulo muy chato: abajo, un ángulo mide 20° y el otro mide 30°.', S1],
  ['dq', 3, 'escucha', 'Sin medirla, dime: ¿de cuántos grados es la punta?'],
  ['t130', 3, 'alegria', '130°. Mira cómo se completa la media vuelta.'], ['t50', 3, 'piensa', '50° suman los dos de abajo. Busca cuánto les falta para llegar a 180°.'], ['t180', 3, 'piensa', '180° suman los tres juntos, y los dos de abajo ya ocupan una parte.'], ['tns', 3, 'calma', 'Los tres llenan media vuelta. Quita la parte que ocupan los dos de abajo.'],
  ['e1', 3, 'explica', 'Los de abajo ocupan 50°, y la punta llena lo que falta hasta 180°: son 130°.', S1],
  ['e2', 3, 'piensa', 'Suman 180° en cualquier triángulo, porque juntos llenan media vuelta.', S1],
  ['e3', 3, 'complice', 'Si conoces dos ángulos, súmalos y resta el resultado de 180°: sale el tercero.'],
], grabado);
const o = (c, t) => `<b class="${c}">${t}</b>`, dice = id => guion.find(f => f.id === id).sub;
const pasos = { partes: ['El triángulo', 'Juntar los ángulos', 'La suma', 'Te toca'], ini: ['a1', 'b1', 'c1', 'd1'], cierre: 'Los tres ángulos de un triángulo suman 180°, porque juntos llenan media vuelta.',
  enunciado: `Un triángulo puede ser alto, chato o inclinado. ¿Cuánto suman sus ángulos ${o('o', 'A')}, ${o('e', 'B')} y ${o('i', 'C')}, y por qué?`,
  pasos: [{ d: ['a1', 'a2', 'a2b', 'aq'] }, { op: 'q', preg: dice('aq'), ops: [['sube', 'Aumenta'], ['baja', 'Disminuye'], ['igual', 'No cambia'], NS], ok: 'igual', luego: ['b0', 'b0b', 'b1', 'b2', 'b3', 'b4', 'b4b', 'b5', 'b5b', 'bq'] },
    { op: 's', preg: dice('bq'), ops: [['90', '90°'], ['180', '180°'], ['360', '360°'], NS], ok: '180', luego: ['c1', 'c2', 'd1', 'dq'] },
    { op: 't', preg: dice('dq'), ops: [['50', '50°'], ['130', '130°'], ['180', '180°'], NS], ok: '130', luego: ['e1', 'e2', 'e3'] }] };
return { id: 'angulos', nombre: 'Los tres ángulos, en una recta', corto: 'Los ángulos', tema: 'Triángulos', quien: { id: 'neri', nombre: 'Neri' }, sinVoz: true, guion, def, frases, pasos, geo: { A, B, C, MA, MB, rot, dir, ang, CASA } };
});
