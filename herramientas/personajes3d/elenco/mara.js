/* Mara, coneja de Trigonometría: chica de cuerpo, orejas largas que hacen su silueta. Suéter oliva en pera, pies largos, cola de pompón. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, tornoLiso, toro, dos, libre, corta, infla } = C;
const PELO = 'efd8ca', BLUSH = 'e6a39f', HOCICO = 'fffaf3', NARIZ = 'c0737e', OLIVA = '7f8a52', OLIVA2 = '687340', PUNTO = 'c3ca92';
const LANA = C.tono('727d47', '8f9b60', (x, y) => (y - .3) / .3);
const m = { cadera: .32, cintura: .45, cuello: .665, cuelloZ: 0, quijada: [0, .79, .06], ingle: .068, tobillo: .05, pie: .074,
  hombro: [.105, .615, 0], codo: [.18, .5, -.01], mano: [.234, .385, .035], rMano: .054, oreja: [.062, 1.0, -.01], oreja2: [.09, 1.17, -.015], ceja: [.074, .98, .14],
  ojo: { c: [.073, .893, .13], g: [2, 25], r: [.043, .053, .033], iris: 54, pupila: 40, fino: 28, ab: .95 }, cola: [[0, .32, -.13], [0, .32, -.17], [0, .32, -.2]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const B = C.brazalete(m, { r: .0565, t: -.022, h: .0075, color: 'dc9b7e', brillo: .6, engaste: 'fbeadf', piedra: .0135 });      // aro de cobre con la piedra en media luna clara
const craneo = funde(.05, elipsoide([0, .885, 0], [.165, .15, .15]), elipsoide([.07, .83, .045], [.08, .068, .085]), elipsoide([-.07, .83, .045], [.08, .068, .085]));
const hocico = funde(.024, elipsoide([.03, .83, .137], [.042, .034, .038]), elipsoide([-.03, .83, .137], [.042, .034, .038]), elipsoide([0, .805, .115], [.036, .028, .036]));
const eje = s => curva([[s * .055, .98, -.01, .036], [s * .076, 1.08, -.012, .05], [s * .094, 1.2, -.016, .052], [s * .112, 1.32, -.022, .036], [s * .12, 1.385, -.026, .014]], 5), plano = (f, k) => ({ bb: f.bb, d: (x, y, z) => f.d(x, y, -.015 + (z + .015) * k) / k * 1.5 });
const torso = tornoLiso([[.13, .27], [.152, .29], [.156, .37], [.138, .47], [.108, .57], [.068, .635]], [0, 0, 0], 1, .9, .02);
const parte = f => (x, y, z) => { const a = 1 / (1 + Math.exp((1.17 - y) / .02)); return { ['ore' + f]: 1 - a, ['or2' + f]: a }; };
const zig = (y0, a, b) => ({ bb: [[-.2, y0 - .05, 0], [.2, y0 + .05, .3]], d: (x, y, z) => Math.max(Math.abs(y - y0 - (Math.abs(((Math.atan2(x, z) / .5 % 1) + 1) % 1 - .5) - .25) * a) - b, -z + .02) });
module.exports = { nombre: 'Mara', alto: 1.36, anchoTotal: .46, m, J, suela: .05, tope: [2.5, 1.7, 1.5, 1.5],
  ojos: m.ojo, boca: { c: [0, .822, .09], r: [.066, .036, .083], w: .55, y: -.25, curva: .4, omega: .34, h: .95, g: .15 }, pielBoca: ['cabeza'],
  colorOjos: { blanco: 'fffaf0', pupila: '3a2226', iris: '8c4a4e', parpado: 'e9c9bc', filo: '4b2830' },
  brazalete: B.sitio, caracter: { paso: .4, largo: .27, alza: .06, cola: 0, brio: 1, mece: .8, vaiven: .8 }, dedo: [.72, 1.08],
  gestos: {
    // Las orejas también saludan. Su gesto: traza un arco en el sentido elegido y proyecta: una mano horizontal, la otra vertical.
    saluda: [[0, { oIr: 10, oDr: 10, hi: 3 }], [.16, { hi: -2, aDx: .46, aDy: .5, aDz: .36, hl: 7, oIr: -2, oDr: 6, oDa: 14, eD: 10 }], [.42, { fD: 14 }], [.64, { fD: -14 }], [.86, { fD: 0 }], [1.2, { hi: 0, hl: 0, oIr: 0, oDr: 0, oDa: 0, aDx: null, aDy: null, aDz: null, eD: null }]],
    celebra: [[0, { cy: -.022, pi: 5, aDx: .1, aDy: -.2, aDz: .66, aIx: -.1, aIy: -.2, aIz: .66, oIa: 14, oDa: 14 }], [.14, { cy: .012, pi: -3, hi: -4, aDx: -.2, aIx: .2, oIa: -6, oDa: -6 }], [.28, { aDx: .08, aIx: -.08, cy: 0 }], [.42, { aDx: -.2, aIx: .2 }], [.56, { aDx: .06, aIx: -.06 }], [.7, { aDx: -.2, aIx: .2, hi: 0 }], [1.3, { pi: 0, oIa: 0, oDa: 0, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
    propio: [[0, { aDx: .74, aDy: -.2, aDz: .5, dD: 1, hg: 14, oDa: 12 }], [.4, { aDx: .66, aDy: .16 }], [.58, { aDx: .46, aDy: .44, hi: -6 }], [.78, { aDx: .18, aDy: .52, hg: 4 }], [1.3, { hi: 0, dD: 0, aDx: .2, aDy: -.3, aDz: .8, rD: 90, aIx: -.12, aIy: .06, aIz: .74, rI: 0, hg: -2 }], [2.2, { rD: null, oDa: 0, hg: 0, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
  },
  reposo: { son: .5, oIr: 4, oDr: 10, oDa: 16, op: 6, cx: -.006, pl: 0, hl: 5, hi: 2, aDx: -.23, aDy: -.68, aDz: .62, aIx: .2, aIy: -.72, aIz: .6, rD: 30, rI: -30, eD: 16, eI: 16 },
  grupos: [
    ...B.grupos,
    { n: 'cabeza', peso: 1.5, lejos: 1, linea: 24, paso: .0078, color: C.tono('e6cbbb', 'fbeadf', (x, y, z) => .35 + z * 4 - Math.max(0, y - 1.05) * 1.2), brillo: 1.6, piezas: [pieza('cabeza', craneo), pieza('cabeza', hocico, .012), pieza('cabeza', capsula([0, 1.02, .03], [.014, 1.075, .045], .034, .007), .03), ...dos((l, s) => [pieza(parte(l), plano(tubo(eje(s)), 1.9), .025), pieza('cabeza', elipsoide([s * .11, .835, .035], [.062, .052, .07]), .04)]), pieza('pecho', capsula([0, .6, 0], [0, .74, 0], .078, .082), .04)],
      marcas: [...[-1, 1].map(s => ({ color: C.tono(BLUSH, 'f0bdb4', (x, y) => (y - 1.05) / .25), brillo: 1.3, d: C.delante({ d: tubo(eje(s).slice(2, 19).map(p => [p[0], p[1], .0, p[3] * .62])).d }, .0) })), { color: HOCICO, brillo: 1.5, d: C.delante(funde(.03, elipsoide([.038, .83, .16], [.056, .044, .08]), elipsoide([-.038, .83, .16], [.056, .044, .08]), elipsoide([0, .79, .13], [.06, .04, .08])), .05) }] },
    { n: 'nariz', color: NARIZ, brillo: .4, peso: 3, sinSombra: true, paso: .005, piezas: [pieza('cabeza', elipsoide([0, .86, .174], [.02, .0135, .012]))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '8b564e', .0095, .032)]),
    // Suéter grande y ancho: cae sobre la cadera y se junta en el puño.
    { n: 'sueter', color: LANA, brillo: 1.9, piezas: [C.tronco(m, tornoLiso([[.13, .272], [.158, .285], [.166, .33], [.156, .4], [.138, .48], [.11, .575], [.068, .64]], [0, 0, 0], 1, .9, .02))], marcas: [{ color: PUNTO, brillo: 1.9, d: zig(.505, .1, .0095).d }, ...C.raya((x, y) => y - .43, .006, PUNTO, LANA, { brillo: 1.9 }), ...C.raya((x, y) => y - .408, .004, PUNTO, LANA, { brillo: 1.9, cerca: true })] },
    { n: 'ruedo', color: OLIVA2, brillo: 1.8, piezas: [pieza('cadera', tornoLiso([[.128, .25], [.148, .26], [.15, .284], [.145, .3]], [0, 0, 0], 1, .9, .018))] },
    { n: 'cuelloAlto', color: OLIVA2, brillo: 1.8, piezas: [pieza('pecho', toro([0, .655, 0], .08, .029, [1, 1.05, 1])), pieza('pecho', toro([0, .69, 0], .073, .024, [1, 1, 1]), .008)] },
    ...dos((l, s) => [...C.brazo(m, l, s, { r: [.054, .054, .056], color: C.tono('727d47', '8f9b60', (x, y) => (y - .38) / .2), brillo: 1.9, puno: OLIVA2, rp: .046, junta: 1.12 }), C.mano(m, l, s, m.rMano, C.tono(PELO, 'fbeadf', (x, y, z) => z * 9))]),
    // Lo suyo: el transportador, colgado de la cintura.
    ...[{ n: 'transportador', color: '9cc4c4', brillo: .5, peso: 2.4, paso: .0042, piezas: [pieza('cadera', gira({ bb: [[.145, .18, -.1], [.19, .31, .1]], d: (x, y, z) => { const r = Math.hypot(y - .275, z), a = Math.max(r - .083, y - .283), b = Math.max(r - .046, y - .262); return C.smax(C.smax(a, -b, .006), Math.abs(x - .168) - .0075, .007) - .002; } }, [.168, .3, 0], [0, -12, 4]))], marcas: [-60, -30, 0, 30, 60].map(g => ({ color: '3c5c60', cerca: true, brillo: 0, d: (x, y, z) => { const r = Math.hypot(y - .275, z), a = Math.atan2(z, .275 - y) - g * C.G; return Math.max(Math.abs(a * r) - .0028, .064 - r); } })) },
    { n: 'cordon', color: OLIVA2, cerca: true, piezas: [pieza('cadera', capsula([.146, .33, .0], [.166, .278, .0], .006, .006))] }].map(g => C.mueve(g, [0, 0, 0], [0, -48, 0])),
    ...dos((l, s) => C.pierna(m, l, s, .074, .048, PELO, C.tono(PELO, 'fbeadf', (x, y, z) => z * 7), { pie: [.06, .046, .132], z: .055 })),
    { n: 'cola', color: HOCICO, brillo: 1.9, piezas: [pieza('col1', esfera([0, .33, -.17], .056)), pieza('col1', esfera([.018, .358, -.198], .036), .012), pieza('col1', esfera([-.02, .33, -.21], .036), .012)] },
  ],
};
