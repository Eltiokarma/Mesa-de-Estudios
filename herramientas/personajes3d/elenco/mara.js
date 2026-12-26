/* Mara, coneja de Trigonometría: chica de cuerpo, orejas largas que hacen su silueta. Suéter oliva en pera, pies largos, cola de pompón. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla } = C;
const PELO = 'efd8ca', BLUSH = 'e6a39f', HOCICO = 'fffaf3', NARIZ = 'c0737e', OLIVA = '7f8a52', OLIVA2 = '687340', PUNTO = 'c3ca92';
const m = { cadera: .32, cintura: .45, cuello: .665, cuelloZ: 0, quijada: [0, .79, .06], ingle: .068, tobillo: .05, pie: .074,
  hombro: [.105, .615, 0], codo: [.18, .5, -.01], mano: [.234, .385, .035], rMano: .05, oreja: [.062, 1.0, -.01], oreja2: [.09, 1.17, -.015], ceja: [.069, .966, .145],
  ojo: { c: [.073, .893, .13], g: [2, 25], r: [.034, .042, .028], pupila: 52, ab: .95 }, cola: [[0, .32, -.13], [0, .32, -.17], [0, .32, -.2]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.05, elipsoide([0, .885, 0], [.165, .15, .15]), elipsoide([.07, .83, .045], [.08, .068, .085]), elipsoide([-.07, .83, .045], [.08, .068, .085]));
const hocico = funde(.024, elipsoide([.03, .83, .137], [.042, .034, .038]), elipsoide([-.03, .83, .137], [.042, .034, .038]), elipsoide([0, .805, .115], [.036, .028, .036]));
const eje = s => curva([[s * .055, .98, -.01, .036], [s * .076, 1.08, -.012, .05], [s * .094, 1.2, -.016, .052], [s * .112, 1.32, -.022, .036], [s * .12, 1.385, -.026, .014]], 5), plano = (f, k) => ({ bb: f.bb, d: (x, y, z) => f.d(x, y, -.015 + (z + .015) * k) / k * 1.5 });
const torso = torno([[.13, .27], [.152, .29], [.156, .37], [.138, .47], [.108, .57], [.068, .635]], [0, 0, 0], 1, .9, .02);
const parte = f => (x, y, z) => { const a = 1 / (1 + Math.exp((1.17 - y) / .02)); return { ['ore' + f]: 1 - a, ['or2' + f]: a }; };
const zig = (y0, a, b) => ({ bb: [[-.2, y0 - .05, 0], [.2, y0 + .05, .3]], d: (x, y, z) => Math.max(Math.abs(y - y0 - (Math.abs(((Math.atan2(x, z) / .5 % 1) + 1) % 1 - .5) - .25) * a) - b, -z + .02) });
module.exports = { nombre: 'Mara', alto: 1.36, anchoTotal: .46, m, J, suela: .05,
  ojos: m.ojo, boca: { c: [0, .822, .09], r: [.066, .036, .083], w: .55, y: -.25, curva: .4, omega: .34, h: .95, g: .15 }, pielBoca: ['cabeza', 'hocico'],
  colorOjos: { blanco: 'fffaf0', pupila: '3a2226', parpado: 'e9c9bc', filo: '4b2830' },
  caracter: { paso: .4, largo: .27, alza: .06, cola: 0, brio: 1, mece: .8, vaiven: .8 }, dedo: [.72, 1.08],
  gestos: {
    // Las orejas también saludan. Su gesto: traza un arco en el sentido elegido y proyecta: una mano horizontal, la otra vertical.
    saluda: [[0, { oIr: 10, oDr: 10, hi: 3 }], [.16, { hi: -2, aDx: .46, aDy: .5, aDz: .36, hl: 7, oIr: -2, oDr: 6, oDa: 14, eD: 10 }], [.42, { fD: 14 }], [.64, { fD: -14 }], [.86, { fD: 0 }], [1.2, { hi: 0, hl: 0, oIr: 0, oDr: 0, oDa: 0, aDx: .34, aDy: -.93, aDz: .12, eD: 0 }]],
    propio: [[0, { aDx: .74, aDy: -.2, aDz: .5, dD: 1, hg: 14, oDa: 12 }], [.4, { aDx: .66, aDy: .16 }], [.58, { aDx: .46, aDy: .44, hi: -6 }], [.78, { aDx: .18, aDy: .52, hg: 4 }], [1.3, { hi: 0, dD: 0, aDx: .2, aDy: -.3, aDz: .8, rD: 90, aIx: -.12, aIy: .06, aIz: .74, rI: 0, hg: -2 }], [2.2, { rD: 0, oDa: 0, hg: 0, aDx: .34, aDy: -.93, aDz: .12, aIx: -.34, aIy: -.93, aIz: .12 }]],
  },
  reposo: { son: .4, oIr: 2, oDr: 2 },
  grupos: [
    { n: 'cabeza', color: PELO, piezas: [pieza('cabeza', craneo), ...dos((l, s) => [pieza(parte(l), plano(tubo(eje(s)), 1.9), .025)]), pieza('pecho', capsula([0, .63, 0], [0, .75, 0], .08, .088), .04)] },
    ...dos((l, s) => [{ n: 'dentro' + l, color: BLUSH, peso: 1.6, piezas: [pieza(parte(l), calco(plano(tubo(eje(s)), 1.9), { bb: [[Math.min(s * .05, s * .14) - .02, 1.05, 0], [Math.max(s * .05, s * .14) + .02, 1.36, .05]], d: tubo(eje(s).slice(3, 18).map(p => [p[0], p[1], .02, p[3] * .55])).d }, .006))] }]),
    { n: 'hocico', color: HOCICO, piezas: [pieza('cabeza', hocico)] },
    { n: 'nariz', color: NARIZ, brillo: .3, peso: 3, sinSombra: true, piezas: [pieza('cabeza', elipsoide([0, .857, .17], [.0165, .011, .011]))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '8b564e', .0085, .03)]),
    { n: 'sueter', color: OLIVA, blando: C.axila(m), piezas: [C.tronco(m, torso), ...dos((l, s) => C.manga(m, l, s, .052, .046, .035))] },
    { n: 'ruedo', color: OLIVA2, piezas: [pieza('cadera', torno([[.138, .256], [.16, .268], [.162, .295], [.157, .31]], [0, 0, 0], 1, .9, .017))] },
    { n: 'cuelloAlto', color: OLIVA2, piezas: [pieza('pecho', toro([0, .655, 0], .078, .028, [1, 1.05, 1]))] },
    { n: 'punto', color: PUNTO, peso: 2.5, paso: .006, piezas: [pieza('pecho', calco(torso, zig(.52, .085, .0085), .006, .004))] },
    ...dos((l, s) => [C.puno(m, l, s, .052, OLIVA2), C.mano(m, l, s, m.rMano, PELO)]),
    ...dos((l, s) => C.pierna(m, l, s, .066, .044, PELO, PELO, { pie: [.055, .044, .125], z: .055 })),
    { n: 'cola', color: HOCICO, piezas: [pieza('col1', esfera([0, .33, -.165], .058))] },
  ],
};
