/* Iris, lechuza de Razonamiento verbal: un huevo con dos esquinas arriba. Disco claro en corazón, capa carbón, pañuelo ocre, alas de tres plumas. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla } = C;
const PLUMA = 'b1845c', PLUMA2 = '8f6644', DISCO = 'f8ecd9', PICO = 'dda94f', CARBON = '4a4753', CAPA = '6a6674', OCRE = 'd39f3b';
const m = { cadera: .31, cintura: .43, cuello: .635, cuelloZ: 0, quijada: [0, .765, .1], ingle: .072, tobillo: .045, pie: .08,
  hombro: [.14, .575, 0], codo: [.22, .455, -.01], mano: [.272, .335, .035], rMano: .053, oreja: [.12, .99, -.01], oreja2: [.15, 1.03, -.01], ceja: [.068, .918, .15],
  ojo: { c: [.073, .846, .131], g: [2, 22], r: [.037, .045, .028], pupila: 48, ab: .9 }, cola: [[0, .28, -.14], [0, .22, -.22], [0, .17, -.28]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.06, elipsoide([0, .835, 0], [.185, .15, .152]), capsula([.1, .9, -.005], [.168, .995, -.01], .075, .018), capsula([-.1, .9, -.005], [-.168, .995, -.01], .075, .018));
const piel = funde(.05, craneo, capsula([0, .58, 0], [0, .68, 0], .125, .13));
const abrigo = torno([[.15, .2], [.172, .215], [.188, .32], [.186, .42], [.16, .53], [.09, .615]], [0, 0, 0], 1, .88, .018), capa = torno([[.2, .405], [.213, .415], [.2, .49], [.165, .56], [.09, .625]], [0, 0, 0], 1, .9, .012);
module.exports = { nombre: 'Iris', alto: 1.01, anchoTotal: .54, m, J, suela: .045,
  ojos: m.ojo, boca: { c: [0, .8, .1], r: [.05, .05, .1], w: 0, y: 0, curva: 0, h: 0, g: .1 },
  colorOjos: { blanco: 'c98f3c', pupila: '241a1c', parpado: 'e6d3b6', filo: '4a3226' },
  caracter: { paso: .48, largo: .22, alza: .045, cola: 3, brio: .88, mece: 1.2, vaiven: .5, braceo: .5 }, dedo: [.85, 1.12],
  gestos: {
    // Saluda inclinando la cabeza, con el ala al pecho. Su gesto: subraya una línea en el aire y enlaza dos párrafos con un arco.
    saluda: [[0, { pi: 3, hi: 4 }], [.22, { pi: 7, hi: 8, aDx: -.2, aDy: -.42, aDz: .62, rD: -20 }], [.85, { pi: 0, hi: -2, hl: 6 }], [1.25, { hi: 0, hl: 0, rD: 0, aDx: .42, aDy: -.86, aDz: .12 }]],
    hito: [[0, { cy: -.03, pi: 7, hi: 6, est: -.06 }], [.17, { cy: .02, pi: -5, hi: -8, est: .06, aDx: .74, aDy: .3, aDz: .42, aIx: -.74, aIy: .3, aIz: .42, rD: 0, rI: 0, eD: 10, eI: 10 }], [.6, { est: 0, cy: 0, pi: -2, hi: -3 }], [1.4, { pi: 0, hi: 0, aDx: .42, aDy: -.88, aDz: .12, aIx: -.42, aIy: -.88, aIz: .12, eD: 0, eI: 0 }]],
    propio: [[0, { aDx: -.16, aDy: -.02, aDz: .82, dD: 1, hg: -12, hi: 2 }], [.45, { aDx: .6, aDz: .72, hg: 12 }], [1.1, { aDx: .4, aDy: .3, hg: 6, hi: -5 }], [1.3, { aDx: .62, aDy: .12 }], [1.48, { aDx: .56, aDy: -.32, hi: 7 }], [2.1, { dD: 0, hg: 0, hi: 0, aDx: .42, aDy: -.86, aDz: .12 }]],
  },
  reposo: { son: 0, aIx: -.42, aDx: .42, aIy: -.86, aDy: -.86 },
  grupos: [
    { n: 'cabeza', color: PLUMA, piezas: [pieza('cabeza', craneo), pieza('pecho', capsula([0, .58, 0], [0, .68, 0], .125, .13), .05)] },
    { n: 'disco', color: DISCO, pesosDe: 'cabeza', piezas: [pieza('cabeza', calco(piel, funde(.035, elipsoide([.07, .848, .14], [.082, .092, .1]), elipsoide([-.07, .848, .14], [.082, .092, .1]), elipsoide([0, .775, .13], [.08, .056, .1])), .004))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '7a4f30', .011, .036, .012)]),
    { n: 'pico', color: PICO, brillo: .3, peso: 2, sinSombra: true, piezas: [pieza('cabeza', tubo(curva([[0, .822, .135, .026], [0, .81, .172, .022], [0, .782, .186, .008]], 4)))] },
    { n: 'picoBajo', color: 'bd8a39', brillo: .2, peso: 2, sinSombra: true, cerca: true, piezas: [pieza('quijada', capsula([0, .783, .14], [0, .772, .168], .016, .007))] },
    { n: 'abrigo', color: CARBON, blando: C.axila(m), piezas: [C.tronco(m, abrigo), ...dos((l, s) => C.manga(m, l, s, .058, .058, .03))] },
    { n: 'capa', color: CAPA, blando: C.axila(m), piezas: [pieza('pecho', capa), ...dos((l, s) => [pieza('bra' + l, capsula([s * .13, .575, 0], [s * .185, .505, -.004], .066, .07), .05)])] },
    { n: 'panuelo', color: OCRE, piezas: [pieza('pecho', gira(toro([0, .628, .002], .13, .028, [1, 1, .95]), [0, .625, 0], [9, 0, 0])), pieza('pecho', calco(infla(capa, .003), { bb: [[-.13, .45, 0], [.13, .64, .25]], d: (x, y, z) => Math.max(Math.abs(x) - (y - .458) * .72, y - .63, -z) }, .009, .01), .01)] },
    ...dos((l, s) => [C.puno(m, l, s, .064, '3a3742', -.028, -.004), C.ala(m, l, s, m.rMano, PLUMA2)]),
    ...dos((l, s) => C.pata(m, l, s, .023, PICO, { muslo: .045, largo: .1 })),
    { n: 'cola', color: PLUMA2, piezas: [pieza('col1', gira(elipsoide([0, .22, -.2], [.075, .022, .12]), [0, .26, -.14], [-38, 0, 0]))] },
  ],
};
