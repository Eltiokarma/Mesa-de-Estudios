/* Bruna, castora de Química: maciza y ancha de hombros. Cara ancha, dos incisivos, mandil verde botella, cola de paleta. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla, ladrillo } = C;
const PELO = '93592f', HOCICO = 'e8caa4', NARIZ = '3a2420', DIENTE = 'fffaf0', COLA = '6b4a38', COLA2 = '4d3428', VERDE = '2f7350', VERDE2 = '24593e', CAMISA = 'f2ead8';
const m = { cadera: .33, cintura: .47, cuello: .7, cuelloZ: 0, quijada: [0, .84, .07], ingle: .084, tobillo: .05, pie: .092,
  hombro: [.148, .655, 0], codo: [.232, .53, -.01], mano: [.292, .405, .035], rMano: .058, oreja: [.142, 1.02, -.02], ceja: [.074, 1.012, .155],
  ojo: { c: [.078, .945, .146], g: [4, 20], r: [.034, .04, .028], pupila: 41, ab: .9 }, cola: [[0, .27, -.14], [0, .2, -.27], [0, .19, -.38]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.06, elipsoide([0, .93, 0], [.19, .155, .165]), elipsoide([.095, .87, .035], [.1, .085, .105]), elipsoide([-.095, .87, .035], [.1, .085, .105]));
const hocico = funde(.03, elipsoide([.046, .87, .15], [.07, .055, .06]), elipsoide([-.046, .87, .15], [.07, .055, .06]), elipsoide([0, .835, .13], [.07, .042, .055]));
const torso = torno([[.14, .25], [.162, .275], [.174, .38], [.17, .5], [.145, .61], [.08, .675]], [0, 0, 0], 1, .86, .02), faldon = torno([[.15, .222], [.172, .238], [.178, .36], [.171, .5], [.145, .61], [.08, .675]], [0, 0, 0], 1, .86, .02);
module.exports = { nombre: 'Bruna', alto: 1.12, anchoTotal: .6, m, J, suela: .05,
  ojos: m.ojo, boca: { c: [0, .862, .1], r: [.11, .056, .1], w: .62, y: -.3, curva: .36, omega: .22, h: .75, g: .12 }, pielBoca: ['cabeza', 'hocico'],
  colorOjos: { blanco: 'fff8ea', pupila: '2a1a18', parpado: '8a522b', filo: '2b1712' },
  caracter: { paso: .42, largo: .27, alza: .05, cola: 3, brio: 1.08, mece: 1.25, vaiven: .9 }, dedo: [.7, 1.05],
  gestos: {
    // Saludo resuelto y corto. Su gesto: cuenta hasta tres y enfrenta las palmas: antes y después.
    saluda: [[0, { est: -.02, hi: 3 }], [.12, { est: .02, hi: -4, aDx: .56, aDy: .5, aDz: .36, hl: 5, pl: 3, eD: 10 }], [.34, { fD: 18 }], [.52, { fD: -18 }], [.72, { fD: 0 }], [1, { hi: 0, hl: 0, pl: 0, est: 0, aDx: .42, aDy: -.9, aDz: .12, eD: 0 }]],
    propio: [[0, { aDx: .34, aDy: -.05, aDz: .72, dD: 1, hi: 4, hg: 6 }], [.36, { aDy: .1 }], [.5, { aDy: -.1, aDx: .42 }], [.72, { aDy: .1 }], [.86, { aDy: -.1, aDx: .5 }], [1.08, { aDy: .1 }], [1.5, { dD: 0, hg: 0, aDx: .22, aDy: -.25, aDz: .78, aIx: -.22, aIy: -.25, aIz: .78, rD: 80, rI: -80 }], [2.2, { hi: 0, rD: 0, rI: 0, aDx: .42, aDy: -.9, aDz: .12, aIx: -.42, aIy: -.9, aIz: .12 }]],
  },
  reposo: { son: .42, aIx: -.42, aDx: .42, aIy: -.9, aDy: -.9 },
  grupos: [
    { n: 'cabeza', color: PELO, piezas: [pieza('cabeza', craneo), ...dos((l, s) => [pieza('ore' + l, elipsoide([s * .15, 1.055, -.02], [.047, .05, .026]), .02)]), pieza('pecho', capsula([0, .66, 0], [0, .78, 0], .11, .115), .04)] },
    ...dos((l, s) => [{ n: 'dentro' + l, color: 'c98f6a', piezas: [pieza('ore' + l, elipsoide([s * .151, 1.056, .002], [.028, .031, .012]))] }]),
    { n: 'hocico', color: HOCICO, piezas: [pieza('cabeza', hocico)] },
    { n: 'nariz', color: NARIZ, brillo: .4, peso: 2.5, sinSombra: true, piezas: [pieza('cabeza', elipsoide([0, .918, .2], [.034, .02, .018]))] },
    { n: 'dientes', color: DIENTE, brillo: .3, peso: 3, sinSombra: true, paso: .004, piezas: [pieza('cabeza', ladrillo([-.0135, .823, .194], [.0125, .024, .006], .004)), pieza('cabeza', ladrillo([.0135, .823, .194], [.0125, .024, .006], .004))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '4e2c18', .0095, .032)]),
    { n: 'camisa', color: CAMISA, blando: C.axila(m), piezas: [C.tronco(m, torso), ...dos((l, s) => C.manga(m, l, s, .066, .054, .04))] },
    ...dos((l, s) => [C.puno(m, l, s, .061, 'dccfb2')]),
    { n: 'cuello', color: 'dccfb2', piezas: [pieza('pecho', gira(toro([0, .685, .004], .102, .024, [1, 1, 1]), [0, .69, 0], [8, 0, 0]))] },
    { n: 'mandil', color: VERDE, piezas: [C.tronco(m, corta(infla(faldon, .012), libre((x, y, z) => Math.max(C.smin(y - .468, Math.max(Math.abs(x) - .098 + Math.max(0, y - .5) * .12, y - .606), .02), .045 - z - Math.max(0, .47 - y) * .35)), .008))] },
    ...dos((l, s) => [{ n: 'tirante' + l, color: VERDE, piezas: [pieza('pecho', calco(torso, { bb: [[-.2, .5, -.2], [.2, .72, .2]], d: (x, y, z) => Math.max(Math.abs(x * s - .082) - .017, .56 - y) }, .011, .006))] }]),
    { n: 'bolsillo', color: VERDE2, piezas: [pieza('cadera', calco(infla(faldon, .012), { bb: [[-.09, .3, .05], [.09, .42, .3]], d: (x, y, z) => Math.max(Math.abs(x) - .072, .315 - y, y - .4, -z) }, .006, .012))] },
    ...dos((l, s) => [C.mano(m, l, s, m.rMano, PELO)]),
    ...dos((l, s) => C.pierna(m, l, s, .08, .056, PELO, COLA, { pie: [.068, .048, .1], z: .03 })),
    { n: 'cola', color: COLA, piezas: [pieza('col1', capsula([0, .27, -.13], [0, .19, -.25], .052, .045)), pieza('col2', elipsoide([0, .17, -.37], [.115, .026, .17]), .05)] },
    ...[-1, 0, 1].map(k => ({ n: 'raya' + k, color: COLA2, cerca: true, piezas: [pieza('col2', calco(elipsoide([0, .17, -.37], [.115, .026, .17]), { bb: [[-.12, .17, -.56], [.12, .22, -.2]], d: (x, y, z) => Math.max(Math.abs(z + .37 + k * .07 - Math.abs(x) * .3) - .006, .165 - y) }, .004, .003))] })),
  ],
};
