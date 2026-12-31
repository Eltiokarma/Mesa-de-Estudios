/* «Los tres ángulos, en una recta», para que Neri lo haga en su pizarra: por qué suman 180° en cualquier triángulo (docs/pizarra-viva.md). Va con subtítulos.
   No se mide: se gira una copia media vuelta sobre la mitad de un lado, y con eso su ángulo llega a C y su borde queda paralelo a la base. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).angulos = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz) {
'use strict';
const { texto, trazo, arco, franja, ESCRIBE, DIBUJA, BORRA, RESALTA, TOCA, MUEVE, GIRA, CAMARA, NS } = K, G = Math.PI / 180, tan = g => Math.tan(g * G); void BORRA; void franja;
const medio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], rot = (p, c, g) => { const k = Math.cos(g * G), s = Math.sin(g * G), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; }, dir = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / G;
/** Un triángulo sobre su base, con los ángulos de abajo en grados. */
const conAngulos = (A, base, a, b) => { const h = base / (1 / tan(a) + 1 / tan(b)); return [A[0] + h / tan(a), A[1] + h]; };
const A = [51, 22], B = [119, 22], C0 = conAngulos(A, 68, 60, 45), C = V => [V.cx, V.cy], RS = 13;
const ang = V => { const a = Math.round(dir(A, C(V))), b = Math.round(180 - dir(B, C(V))); return [a, b, 180 - a - b]; };
/** El sector de un ángulo, pintado con el plumón grueso. */
const sector = (de, tinta, r = RS) => trazo(V => { const q = de(V); return q ? arco(q[0], r / 2, q[1], q[2], 14) : []; }, tinta, r, { velo: .34 }), punto = (de, r = 1.1) => trazo(V => arco(de(V), r, 90, 450, 12), 't', 1.5);
const MA = V => medio(A, C(V)), MB = V => medio(B, C(V)), copia = (M, g) => V => { const k = V[g]; if (!k) return []; const m = M(V); return [[A, B, C(V), A].map(p => rot(p, m, k))]; };
const junto = (V, g) => [21 * Math.cos(g * G), 21 * Math.sin(g * G)];
const flechita = (x, y, d = 1) => [[[x - 2.4 * d, y + 2.6], [x + 1.2 * d, y], [x - 2.4 * d, y - 2.6]]];
// La segunda figura, en la hoja de al lado: el ángulo de afuera
const H2 = 150, A2 = [H2 + 24, 27], B2 = [H2 + 84, 27], C2 = conAngulos(A2, 60, 50, 70), D2 = [H2 + 134, 27], M2 = medio(B2, C2);
const P = {
  sA: sector(V => [A, 0, dir(A, C(V))], 'o'), sB: sector(V => [B, dir(B, C(V)), 180], 'e'), sC: sector(V => [C(V), 180 + dir(A, C(V)), 180 + dir(B, C(V))], 'i'),
  kA: sector(V => V.g1 ? [rot(A, MA(V), V.g1), V.g1, V.g1 + dir(A, C(V))] : null, 'o'), kB: sector(V => V.g2 ? [rot(B, MB(V), V.g2), V.g2 + dir(B, C(V)), V.g2 + 180] : null, 'e'),
  c1: trazo(copia(MA, 'g1'), 'm', 1), c2: trazo(copia(MB, 'g2'), 'm', 1), tri: trazo(V => [[A, B, C(V), A]], 't', 1.4), m1: punto(MA), m2: punto(MB), recta: trazo(V => [[[V.cx - 70, V.cy], [V.cx + 70, V.cy]]], 't', 1.8, { encima: 1 }),
  nA: texto(V => `A = ${ang(V)[0]}°`, () => 14, 9.4, 'o', 7.4), nB: texto(V => `B = ${ang(V)[1]}°`, () => 106, 9.4, 'e', 7.4), nC: texto(V => `C = ${ang(V)[2]}°`, V => V.cx, V => V.cy + 4, 'i', 7.4, { centro: 1 }),
  tA: texto('A', V => V.cx + junto(V, 180 + dir(A, C(V)) / 2)[0], V => V.cy + junto(V, 180 + dir(A, C(V)) / 2)[1] - 3.6, 'o', 7.2, { centro: 1 }), tB: texto('B', V => V.cx + junto(V, 270 + dir(B, C(V)) / 2)[0], V => V.cy + junto(V, 270 + dir(B, C(V)) / 2)[1] - 3.6, 'e', 7.2, { centro: 1 }),
  pb: trazo(flechita(86, 22), 'v', 1.2, { encima: 1 }), p1: trazo(V => flechita(V.cx - 34, V.cy), 'v', 1.2, { encima: 1 }), p2: trazo(V => flechita(V.cx + 34, V.cy), 'v', 1.2, { encima: 1 }),
  suma: texto('[o:A] + [e:B] + [i:C] = 180°', 76, 80.6, 't', 8, { centro: 1 }),
  zA: sector(V => [[A2[0] + (B2[0] - A2[0]) * V.d, A2[1]], 0, 50], 'o', 15), zA0: sector(V => V.d > .03 ? [A2, 0, 50] : null, 'o', 15), zC: sector(V => [rot(C2, M2, V.g3), V.g3 + 230, V.g3 + 290], 'i', 15), zC0: sector(V => V.g3 ? [C2, 230, 290] : null, 'i', 15),
  tri2: trazo([[A2, B2, C2, A2]], 't', 1.4), larga: trazo([[B2, D2]], 't', 1.4), ax: trazo(arco(B2, 19, 0, 110, 20), 'v', 1.3), x: texto('x', B2[0] + 21, 43, 'v', 9), n50: texto('50°', A2[0] - 17, 13.6, 'o', 7.6), n60: texto('60°', C2[0], C2[1] + 4, 'i', 7.6, { centro: 1 }), m3: punto(() => M2),
  cta: texto('[v:x] = [o:50°] + [i:60°] = 110°', H2 + 62, 13.2, 't', 8),
};
P.zA0.velo = P.zC0.velo = .14;
const TODO = { pc: [4, 2, 148, 90], cel: [4, -20, 148, 90] }, OTRA = { pc: [H2 + 4, 6, H2 + 148, 92], cel: [H2 + 4, -18, H2 + 148, 92] };
const def = { quien: 'neri', mira: TODO, w: 302, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { cx: C0[0], cy: C0[1], g1: 0, g2: 0, g3: 0, d: 0 }, hay: ['kA', 'kB', 'c1', 'c2', 'zA0', 'zC0'], piezas: P };
const JUNTAS = { dos: 1 }, punta = V => [V.cx, V.cy], CASA = { cx: C0[0], cy: C0[1] }, R = { rapidez: 1.5 };
const frases = {
  a1: [DIBUJA('tri', 'triángulo'), RESALTA('sA', 'tres'), RESALTA('sB'), RESALTA('sC')],
  a2: [ESCRIBE('nA', 'A', undefined, R), ESCRIBE('nB', 'B', undefined, R), ESCRIBE('nC', 'C', undefined, R)],
  a3: [MUEVE({ cx: 104, cy: 54 }, punta, 'Traslado', 1.3, JUNTAS), MUEVE(CASA, punta, 'cambian', 1.2, JUNTAS)],
  qsube: [], qbaja: [], qigual: [], qns: [],
  b0: [MUEVE({ cy: 77 }, punta, 'estiro', 1.3, JUNTAS), MUEVE({ cy: C0[1] }, punta, 'abren', 1.1, JUNTAS)],
  b1: [DIBUJA('m1', 'mitad'), GIRA({ g1: 180 }, MA({ cx: C0[0], cy: C0[1] }), V => rot(A, MA(V), V.g1), 'giro', 2.2)],
  b2: [ESCRIBE('tA', 'A')],
  b3: [DIBUJA('p1', 'borde'), DIBUJA('pb', 'base')],
  b4: [DIBUJA('m2', 'otro'), GIRA({ g2: -180 }, MB({ cx: C0[0], cy: C0[1] }), V => rot(B, MB(V), V.g2), 'el ángulo', 2, { vuelta: -180 }), ESCRIBE('tB'), DIBUJA('p2')],
  b5: [TOCA([C0[0] - 34, C0[1] - 3], 'bordes', .4), TOCA([C0[0] + 34, C0[1] - 3], undefined, .4), DIBUJA('recta', 'una sola')],
  s90: [], s180: [], s360: [], sns: [],
  c1: [ESCRIBE('suma', 'A', undefined, { rapidez: 1.2 })],
  c2: [MUEVE({ cx: 83, cy: 50 }, punta, 'muevo', 1.4, JUNTAS), MUEVE({ cx: 73, cy: 64 }, punta, 'la recta', 1.4, JUNTAS)],
  d1: [CAMARA(OTRA, 0), DIBUJA('tri2', undefined, undefined, R), DIBUJA('larga', 'prolongo'), DIBUJA('ax', 'aparece'), ESCRIBE('x', 'x')],
  d2: [RESALTA('zA', 'conoces'), ESCRIBE('n50', '50°'), RESALTA('zC'), ESCRIBE('n60', '60°')],
  t70: [TOCA([B2[0] - 9, 34], 'adentro', .8)], t110: [], t130: [TOCA([B2[0] - 9, 34], 'vecino', .8)], tns: [],
  e1: [MUEVE({ d: 1 }, V => [A2[0] + 8 + (B2[0] - A2[0]) * V.d, A2[1] + 5], 'Traslado', 1.8, JUNTAS)],
  e2: [DIBUJA('m3', 0), GIRA({ g3: 180 }, M2, V => rot([C2[0], C2[1] - 7], M2, V.g3), 'Giro', 2.1)],
  e3: [ESCRIBE('cta', 'x', undefined, { rapidez: 1.2 })],
};
const guion = SinVoz.frases([
  ['a1', 0, 'explica', 'Dibujo un triángulo y marco sus tres ángulos.'],
  ['a2', 0, 'explica', 'Los llamo A, B y C, y anoto cuánto miden.'],
  ['a3', 0, 'curioso', 'Traslado la punta y los tres ángulos cambian.'],
  ['qsube', 1, 'piensa', 'Eso parece, porque el triángulo crece. Vamos a probarlo.'], ['qbaja', 1, 'piensa', 'Eso parece, porque la punta se cierra. Vamos a probarlo.'], ['qigual', 1, 'complice', 'Eso dicen los números. Ahora busquemos la razón.'], ['qns', 1, 'calma', 'Vamos a probarlo y después buscamos la razón.'],
  ['b0', 1, 'explica', 'Cuando estiro, el ángulo C se cierra, y A y B se abren.'],
  ['b1', 1, 'explica', 'Marco la mitad del lado AC y giro una copia media vuelta.'],
  ['b2', 1, 'curioso', 'La copia del ángulo A queda junto a C.'],
  ['b3', 1, 'explica', 'Después de media vuelta, este borde queda paralelo a la base.'],
  ['b4', 1, 'explica', 'Hago lo mismo en el otro lado, y el ángulo B también llega a C.'],
  ['b5', 1, 'explica', 'Los dos bordes pasan por C y son paralelos a la base: forman una sola recta.'],
  ['s90', 2, 'piensa', 'Un ángulo de 90° es un cuarto de vuelta, y una recta abre más.'], ['s360', 2, 'piensa', 'La vuelta completa mide 360°, y aquí estamos de un solo lado de la recta.'], ['s180', 2, 'alegria', 'Exacto: de un lado de la recta hay media vuelta.'], ['sns', 2, 'calma', 'Para ir de un extremo de la recta al otro, das media vuelta.'],
  ['c1', 2, 'explica', 'Media vuelta son 180°. Por eso, A + B + C = 180°.'],
  ['c2', 2, 'alegria', 'Ahora muevo la punta: los ángulos cambian y la recta sigue ahí.'],
  ['d1', 3, 'explica', 'Te toca a ti: prolongo la base y aparece un ángulo afuera, x.'],
  ['d2', 3, 'explica', 'De adentro conoces dos ángulos: 50° y 60°.'],
  ['t70', 3, 'piensa', 'El de 70° es el ángulo de adentro, el vecino de x.'], ['t130', 3, 'piensa', 'Le quitaste 50° a 180°, pero el vecino de x mide 70°.'], ['t110', 3, 'alegria', 'Exacto. Mira de dónde sale.'], ['tns', 3, 'calma', 'Usa las mismas dos ideas: trasladar y girar.'],
  ['e1', 3, 'explica', 'Traslado el ángulo de 50° por la base, y cae dentro de x.'],
  ['e2', 3, 'explica', 'Giro el de 60° media vuelta, y llena lo que faltaba.'],
  ['e3', 3, 'alegria', 'Entonces x = 50° + 60° = 110°, y no hizo falta medir.'],
]);
const o = (c, t) => `<b class="${c}">${t}</b>`;
const pasos = { partes: ['El triángulo', 'Juntar los ángulos', 'La suma', 'Te toca'], ini: ['a1', 'b0', 's180', 'd1'], cierre: 'Media vuelta junta los tres ángulos en una recta: siempre suman 180°.',
  enunciado: `Un triángulo puede ser alto, chato o inclinado. ¿Cuánto suman sus ángulos ${o('o', 'A')}, ${o('e', 'B')} y ${o('i', 'C')}, y por qué?`,
  pasos: [{ d: ['a1', 'a2', 'a3'] }, { op: 'q', preg: 'Si Neri estira la punta hacia arriba, ¿qué pasa con la suma de los tres ángulos?', ops: [['sube', 'Aumenta'], ['baja', 'Disminuye'], ['igual', 'No cambia'], NS], ok: 'igual', luego: ['b0', 'b1', 'b2', 'b3', 'b4', 'b5'] },
    { op: 's', preg: 'Los tres ángulos quedaron juntos sobre una recta. ¿Cuánto suman?', ops: [['90', '90°'], ['180', '180°'], ['360', '360°'], NS], ok: '180', luego: ['c1', 'c2'] },
    { btn: 'Ahora, el ángulo de afuera' }, { d: ['d1', 'd2'] }, { op: 't', preg: '¿Cuánto mide el ángulo de afuera, x?', ops: [['70', '70°'], ['130', '130°'], ['110', '110°'], NS], ok: '110', luego: ['e1', 'e2', 'e3'] }] };
pasos.ini[2] = 'c1';
return { id: 'angulos', nombre: 'Los tres ángulos, en una recta', corto: 'Los ángulos', tema: 'Triángulos', quien: { id: 'neri', nombre: 'Neri' }, sinVoz: true, guion, def, frases, pasos, geo: { A, B, C, MA, MB, rot, dir, ang, A2, B2, C2, M2 } };
});
