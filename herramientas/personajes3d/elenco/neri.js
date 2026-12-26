/* Neri, nutria de Geometría: larga y flexible, de piernas cortas. Cabeza chata, máscara crema, chaleco terracota abierto, cola gruesa que toca el piso. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla, quita } = C;
const PELO = '826349', CREMA = 'f4e7cd', OSCURO = '5f4938', CHALECO = 'bd6140', CHALECO2 = 'a84e2d', NARIZ = '3a2a28';
const m = { cadera: .32, cintura: .52, cuello: .83, cuelloZ: .005, quijada: [0, .96, .07], ingle: .068, tobillo: .05, pie: .078,
  hombro: [.112, .765, 0], codo: [.19, .635, -.01], mano: [.245, .505, .035], rMano: .051, oreja: [.166, 1.04, -.01], ceja: [.07, 1.112, .145],
  ojo: { c: [.073, 1.054, .139], g: [6, 21], r: [.033, .038, .027], pupila: 42, ab: .92 }, cola: [[0, .3, -.1], [0, .15, -.24], [0, .06, -.42]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.05, elipsoide([0, 1.03, 0], [.182, .125, .158]), elipsoide([0, .985, .05], [.15, .085, .12]));
const hocico = funde(.026, elipsoide([.04, .985, .152], [.058, .043, .05]), elipsoide([-.04, .985, .152], [.058, .043, .05]), elipsoide([0, .955, .13], [.05, .033, .045]));
const cuello = capsula([0, .77, 0], [0, .92, 0], .105, .115), piel = funde(.04, craneo, cuello);
const torso = torno([[.095, .235], [.12, .27], [.132, .37], [.126, .52], [.112, .68], [.07, .81]], [0, 0, 0], 1, .88, .02);
module.exports = { nombre: 'Neri', alto: 1.17, anchoTotal: .48, m, J, suela: .05,
  ojos: m.ojo, boca: { c: [0, .977, .1], r: [.09, .045, .1], w: .7, y: -.28, curva: .42, omega: .26, h: .85, g: .13 }, pielBoca: ['cabeza', 'hocico', 'mascara'],
  colorOjos: { blanco: 'fffaf0', pupila: '2a1f1c', parpado: 'e3d3b5', filo: '3a2a22' },
  caracter: { paso: .38, largo: .27, alza: .055, cola: 9, brio: 1.15, mece: 1.1, vaiven: 1.25, braceo: 1.2 }, dedo: [.72, 1.08],
  gestos: {
    // Su gesto: gira una mano alrededor de un centro, traslada las dos con la misma separación y se aparta para que se vea.
    propio: [[0, { aDx: .3, aDy: .16, aDz: .76, hg: 5, cx: -.01 }], [.2, { aDx: .56, aDy: -.02 }], [.36, { aDx: .42, aDy: -.32 }], [.52, { aDx: .08, aDy: -.34 }], [.68, { aDx: -.04, aDy: -.04 }], [.84, { aDx: .2, aDy: .18 }], [1.05, { aDx: .06, aDy: -.2, aDz: .8, aIx: -.5, aIy: -.2, aIz: .8, rD: -40, rI: 40, pg: -14, hg: -6 }], [1.45, { aDx: .5, aIx: -.06, pg: 14, hg: 8, cx: .014 }], [2.1, { cx: 0, pg: 0, hg: 0, rD: 0, rI: 0, aDx: .36, aDy: -.93, aDz: .12, aIx: -.36, aIy: -.93, aIz: .12 }]],
  },
  reposo: { son: .45, aIx: -.36, aDx: .36, qa: -4 },
  grupos: [
    { n: 'cabeza', color: PELO, piezas: [pieza('cabeza', craneo), ...dos((l, s) => [pieza('ore' + l, elipsoide([s * .172, 1.055, -.015], [.028, .032, .02]), .015)]), pieza('pecho', capsula([0, .77, 0], [0, .92, 0], .105, .115), .04)] },
    { n: 'mascara', color: CREMA, pesosDe: 'cabeza', piezas: [pieza('cabeza', calco(piel, funde(.03, elipsoide([.066, 1.028, .15], [.083, .078, .12]), elipsoide([-.066, 1.028, .15], [.083, .078, .12]), elipsoide([0, .95, .12], [.12, .06, .12])), .0035))] },
    { n: 'hocico', color: 'fbf2df', piezas: [pieza('cabeza', hocico)] },
    { n: 'nariz', color: NARIZ, brillo: .4, peso: 2.5, sinSombra: true, piezas: [pieza('cabeza', elipsoide([0, 1.018, .193], [.036, .019, .018]))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '4a3527', .0085, .031)]),
    { n: 'cuerpo', color: PELO, blando: C.axila(m), piezas: [C.tronco(m, torso), ...dos((l, s) => C.manga(m, l, s, .05, .036, .04))] },
    { n: 'barriga', color: CREMA, blando: .03, piezas: [C.tronco(m, calco(funde(.04, torso, capsula([0, .77, 0], [0, .92, 0], .105, .115)), funde(.05, elipsoide([0, .4, .12], [.085, .17, .1]), elipsoide([0, .66, .12], [.07, .24, .1])), .005))] },
    { n: 'chaleco', color: CHALECO, blando: .025, recorte: libre((x, y, z) => Math.max(z > .01 ? .05 + (y > .6 ? (y - .6) * .1 : 0) + Math.max(0, .42 - y) * .25 - Math.abs(x) : -1, .33 - y, y - .795)), filo: .014, piezas: [C.tronco(m, infla(torso, .015)), ...dos((l, s) => [pieza('pecho', esfera([s * .1, .755, 0], .058), .03)])] },
    ...dos((l, s) => [C.mano(m, l, s, m.rMano, OSCURO)]),
    ...dos((l, s) => C.pierna(m, l, s, .07, .048, PELO, OSCURO, { pie: [.062, .044, .1], z: .032 })),
    { n: 'cola', color: PELO, blando: .04, piezas: [pieza((x, y, z) => { const a = 1 / (1 + Math.exp((z + .24) / .025)), b = 1 / (1 + Math.exp((z + .42) / .025)); return { col1: 1 - a, col2: a * (1 - b), col3: a * b }; }, tubo(curva([[0, .3, -.06, .085], [0, .2, -.17, .075], [0, .09, -.3, .056], [0, .048, -.46, .036], [0, .04, -.6, .015]], 5)))] },
  ],
  sueltas: nv => (nv > 1 ? [] : C.dos((l, s) => [[1.0, 10], [.978, -4]].map(([y, g]) => C.tira([0, .5, 1].map(t => [s * (.085 + .1 * t), y + Math.tan(g * C.G) * .1 * t - .012 * t * t, .182 - .05 * t]), .005, 'cabeza', '6b5442')))),
};
