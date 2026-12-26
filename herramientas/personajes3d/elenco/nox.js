/* Nox, cuervo de Álgebra: el más alto y delgado. Pico largo, cresta de tres plumas, impermeable mostaza en campana, patas finas. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla, quita } = C;
const PLUMA = '363a43', PICO = '8b9099', DISCO = 'efe8da', MOSTAZA = 'cda03a', MOSTAZA2 = 'a97f22', PATA = '7a7f88';
const m = { cadera: .46, cintura: .62, cuello: .955, cuelloZ: 0, quijada: [0, 1.075, .1], ingle: .062, tobillo: .05, pie: .07,
  hombro: [.1, .895, 0], codo: [.172, .735, -.02], mano: [.225, .575, .03], rMano: .05, oreja: [0, 1.3, -.02], oreja2: [0, 1.36, -.05], ceja: [.064, 1.234, .13],
  ojo: { c: [.065, 1.158, .121], g: [2, 27], r: [.034, .04, .026], pupila: 41, ab: .97 }, cola: [[0, .44, -.12], [0, .36, -.24], [0, .3, -.32]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.05, elipsoide([0, 1.15, 0], [.156, .15, .15]), capsula([0, 1.12, .1], [0, 1.115, .15], .062, .045)), abrigo = torno([[.17, .3], [.186, .31], [.168, .45], [.14, .62], [.118, .78], [.095, .89], [.06, .94]], [0, 0, 0], 1, .88, .016);
const cresta = (g, y, L, r) => { const a = [0, 1.27, -.01 - g * .03], b = [0, 1.27 + L * Math.cos(g), -.01 - g * .03 - L * Math.sin(g)]; return capsula(a, b, r, .007); };
module.exports = { nombre: 'Nox', alto: 1.4, anchoTotal: .46, m, J, suela: .05,
  ojos: m.ojo, boca: { c: [0, 1.1, .1], r: [.05, .05, .1], w: 0, y: 0, curva: 0, h: 0, g: .1 },
  colorOjos: { blanco: 'fdf6e6', pupila: '20202a', parpado: 'd8cfbe', filo: '1b1c22' },
  caracter: { paso: .5, largo: .34, alza: .06, cola: 3, brio: .9, mece: .6, vaiven: .5, braceo: .45, punta: 6 }, dedo: [.85, 1.12],
  gestos: {
    // Saludo breve: el ala apenas se abre. Su gesto: un arco corto entre dos formas equivalentes, y encuadra la condición con las dos alas.
    saluda: [[0, { hi: 5 }], [.2, { hi: -2, aDx: .66, aDy: -.12, aDz: .5, rD: 40, hl: -5 }], [.85, { hi: 0, hl: 0, rD: 0, aDx: .3, aDy: -.95, aDz: .1 }]],
    propio: [[0, { aDx: -.2, aDy: -.1, aDz: .82, dD: 1, hg: -14 }], [.4, { aDx: 0, aDy: .22 }], [.58, { aDx: .3, aDy: .34, hg: 0 }], [.76, { aDx: .58, aDy: .18 }], [.92, { aDx: .72, aDy: -.12, hg: 14 }], [1.5, { dD: 0, hg: 0, aDx: .34, aDy: -.05, aDz: .8, aIx: -.34, aIy: -.05, aIz: .8, rD: -60, rI: 60 }], [2.2, { rD: 0, rI: 0, aDx: .3, aDy: -.95, aDz: .1, aIx: -.3, aIy: -.95, aIz: .1 }]],
  },
  reposo: { son: 0, aIx: -.3, aDx: .3, aIz: .1, aDz: .1 },
  grupos: [
    { n: 'cabeza', color: PLUMA, piezas: [pieza('cabeza', craneo), pieza('pecho', capsula([0, .9, 0], [0, .97, 0], .082, .082), .02), pieza('cabeza', capsula([0, 1.0, 0], [0, 1.08, 0], .082, .09), .03), pieza('oreI', capsula([-.03, 1.27, -.01], [-.075, 1.365, -.04], .028, .007), .02), pieza('oreD', capsula([.03, 1.27, -.01], [.085, 1.35, -.045], .026, .007), .02), pieza('cabeza', cresta(.12, 0, .125, .03), .02), pieza('cabeza', cresta(.9, 0, .1, .024), .02)] },
    ...dos((l, s) => [{ n: 'disco' + l, color: DISCO, pesosDe: 'cabeza', piezas: [pieza('cabeza', calco(craneo, elipsoide([s * .068, 1.158, .13], [.05, .056, .08]), .003))] }, C.ceja(m, l, s, craneo, 'c3c7d1', .0085, .03)]),
    { n: 'pico', color: PICO, brillo: .25, peso: 1.4, piezas: [pieza('cabeza', quita(tubo(curva([[0, 1.115, .1, .052], [0, 1.118, .19, .043], [0, 1.1, .27, .027], [0, 1.068, .325, .009]], 5)), libre((x, y, z) => y - (1.102 - (z - .12) * .12)), .004))] },
    { n: 'picoBajo', color: '767b85', brillo: .2, peso: 1.4, piezas: [pieza('quijada', corta(tubo(curva([[0, 1.1, .1, .042], [0, 1.094, .18, .032], [0, 1.077, .275, .011]], 5)), libre((x, y, z) => y - (1.099 - (z - .12) * .12)), .004))] },
    { n: 'abrigo', color: MOSTAZA, blando: C.axila(m), piezas: [C.tronco(m, abrigo), ...dos((l, s) => C.manga(m, l, s, .05, .056, .035))] },
    { n: 'ruedo', color: MOSTAZA2, piezas: [pieza('cadera', torno([[.174, .286], [.195, .298], [.192, .328], [.186, .345]], [0, 0, 0], 1, .88, .016))] },
    { n: 'cierre', color: MOSTAZA2, piezas: [C.tronco(m, calco(abrigo, { bb: [[-.012, .33, 0], [.012, .93, .3]], d: (x, y, z) => Math.max(Math.abs(x) - .0085, -z) }, .007))] },
    { n: 'capucha', color: MOSTAZA2, piezas: [pieza('pecho', gira(toro([0, .945, -.012], .088, .034, [1.05, 1, 1.05]), [0, .945, 0], [14, 0, 0])), pieza('pecho', elipsoide([0, .925, -.1], [.095, .07, .05]), .04)] },
    ...dos((l, s) => [C.puno(m, l, s, .064, MOSTAZA2, -.03, -.006), C.ala(m, l, s, m.rMano, PLUMA)]),
    ...dos((l, s) => C.pata(m, l, s, .02, PATA, { muslo: .04, largo: .105 })),
    { n: 'cola', color: PLUMA, piezas: [pieza('col1', gira(elipsoide([0, .37, -.2], [.06, .022, .15]), [0, .42, -.12], [-32, 0, 0])), pieza('col2', gira(elipsoide([0, .31, -.27], [.045, .016, .1]), [0, .36, -.24], [-32, 0, 0]), .02)] },
  ],
};
