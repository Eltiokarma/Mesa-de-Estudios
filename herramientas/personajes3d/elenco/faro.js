/* Faro, zorro de Razonamiento matemático: cabeza en triángulo, orejas grandes de punta oscura y la cola más grande del grupo. Chaqueta pizarra, cuello alto crema. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla, quita } = C;
const PELO = 'c46f37', CREMA = 'f7e9cf', OSCURO = '46312f', CHAQ = '566b80', CHAQ2 = '445668', NARIZ = '2c2022';
const m = { cadera: .37, cintura: .52, cuello: .765, cuelloZ: 0, quijada: [0, .88, .08], ingle: .068, tobillo: .05, pie: .075,
  hombro: [.122, .715, 0], codo: [.202, .585, -.01], mano: [.26, .455, .035], rMano: .052, oreja: [.1, 1.08, -.01], oreja2: [.125, 1.18, -.01], ceja: [.068, 1.052, .14],
  ojo: { c: [.073, .985, .133], g: [8, 25], r: [.033, .038, .027], pupila: 41, ab: .92 }, cola: [[0, .37, -.1], [0, .33, -.27], [0, .46, -.45]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.05, elipsoide([0, .985, 0], [.168, .145, .15]), capsula([.08, .945, .02], [.185, .912, .0], .07, .016), capsula([-.08, .945, .02], [-.185, .912, .0], .07, .016), capsula([0, .94, .08], [0, .918, .225], .078, .03));
const oreja = s => C.punta([s * .096, 1.07, -.01], [s * .138, 1.275, -.015], .078, 2.1), or = { '-1': oreja(-1), 1: oreja(1) };
const torso = torno([[.12, .33], [.142, .35], [.147, .44], [.14, .56], [.12, .66], [.075, .735]], [0, 0, 0], 1, .87, .02);
const rabo = tubo(curva([[0, .37, -.06, .035], [0, .32, -.19, .06], [0, .33, -.34, .095], [0, .47, -.47, .112], [0, .66, -.52, .092], [0, .82, -.49, .05], [0, .9, -.45, .014]], 6)), pesoCola = (x, y, z) => { const a = 1 / (1 + Math.exp((z + .26) / .025)), b = 1 / (1 + Math.exp((.47 - y) / .03)); return { col1: 1 - a, col2: a * (1 - b), col3: a * b }; };
module.exports = { nombre: 'Faro', alto: 1.28, anchoTotal: .5, m, J, suela: .05,
  ojos: m.ojo, boca: { c: [0, .918, .1], r: [.07, .045, .13], w: .82, y: -.42, curva: .42, omega: .12, h: .75, g: .12 }, pielBoca: ['cabeza', 'mascara'],
  colorOjos: { blanco: 'fffaf0', pupila: '2c1d1a', parpado: 'b9652f', filo: '35201c' },
  caracter: { paso: .38, largo: .31, alza: .06, cola: 12, brio: 1.12, mece: .9, vaiven: 1.15 }, dedo: [.72, 1.08],
  gestos: {
    // Saludo abierto, con el cuerpo entero. Su gesto: dos palmas como dos caminos, descarta uno y cierra las manos.
    saluda: [[0, { cx: -.014, pl: 3, est: -.025, qg: 14 }], [.14, { cx: .012, pl: -4, hl: 9, est: .03, aDx: .72, aDy: .56, aDz: .2, fD: 16, eD: 14, qg: -14 }], [.36, { fD: -18, est: 0 }], [.54, { fD: 16 }], [.72, { fD: -10 }], [.95, { qg: 0, cx: 0, pl: 0, hl: 0, fD: 0, aDx: .36, aDy: -.93, aDz: .12, eD: 0 }]],
    propio: [[0, { aDx: .6, aDy: -.28, aDz: .6, aIx: -.6, aIy: -.28, aIz: .6, rD: 85, rI: -85, hl: 5 }], [.45, { hg: -16, aIy: -.14 }], [.85, { hg: 16, aIy: -.28, aDy: -.14 }], [1.3, { hg: -8, aIx: -.36, aIy: -.93, aIz: .12, rI: 0, aDy: -.28 }], [1.75, { hg: 0, hl: 0, hi: 6, rD: 30, rI: -30, aDx: -.1, aDy: -.4, aDz: .74, aIx: .1, aIy: -.4, aIz: .74 }], [2.4, { hi: 0, rD: 0, rI: 0, aDx: .36, aDy: -.93, aDz: .12, aIx: -.36, aIy: -.93, aIz: .12 }]],
  },
  reposo: { son: .55, qg: -12, aIx: -.36, aDx: .36 },
  grupos: [
    { n: 'cabeza', color: PELO, piezas: [pieza('cabeza', craneo), ...dos((l, s) => [pieza('ore' + l, corta(or[s], libre((x, y) => y - 1.2)), .03)])] },
    ...dos((l, s) => [{ n: 'puntaOreja' + l, color: OSCURO, paso: .006, peso: 1.8, piezas: [pieza('or2' + l, corta(infla(or[s], .0045), libre((x, y) => 1.185 - y), .004))] }, { n: 'dentro' + l, color: CREMA, peso: 1.6, paso: .006, piezas: [pieza('ore' + l, calco(or[s], { bb: [[s * .115 - .06, 1.08, 0], [s * .115 + .06, 1.24, .07]], d: capsula([s * .1, 1.105, .03], [s * .126, 1.215, .03], .046, .012).d }, .007))] }]),
    { n: 'mascara', color: CREMA, pesosDe: 'cabeza', piezas: [pieza('cabeza', calco(craneo, { bb: [[-.23, .8, -.03], [.23, .96, .29]], d: (x, y, z) => Math.max(y - (.932 - Math.max(0, z - .1) * .1 - Math.abs(Math.abs(x) - .09) * .12), .015 - z - Math.max(0, .9 - y)) }, .0035))] },
    { n: 'nariz', color: NARIZ, brillo: .45, peso: 3, sinSombra: true, piezas: [pieza('cabeza', elipsoide([0, .938, .25], [.024, .018, .016]))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '5b2f1c', .0088, .031)]),
    { n: 'cuelloAlto', color: CREMA, piezas: [pieza('pecho', capsula([0, .7, 0], [0, .775, 0], .09, .088)), pieza('pecho', toro([0, .8, .002], .076, .024), .01), pieza('pecho', calco(infla(torso, .002), { bb: [[-.09, .5, 0], [.09, .76, .2]], d: (x, y, z) => Math.max(Math.abs(x) - (y - .55) * .42, -z) }, .003), .005)] },
    { n: 'chaqueta', color: CHAQ, blando: C.axila(m), recorte: libre((x, y, z) => (z > .02 ? Math.max(.004, (y - .56) * .4) - Math.abs(x) : -1)), filo: .01, piezas: [C.tronco(m, infla(torso, .008)), ...dos((l, s) => C.manga(m, l, s, .058, .05, .035))] },
    { n: 'ruedo', color: CHAQ2, piezas: [pieza('cadera', torno([[.132, .32], [.157, .331], [.159, .355], [.154, .369]], [0, 0, 0], 1, .88, .017))] },
    ...dos((l, s) => [{ n: 'solapa' + l, color: CHAQ2, piezas: [pieza('pecho', calco(infla(torso, .008), { bb: [[-.12, .54, 0], [.12, .76, .2]], d: (x, y, z) => { const e = (y - .56) * .4; return Math.max(x * s - e - .034 * Math.min(1, (y - .55) * 9), e - .004 - x * s, -z, y - .73); } }, .009, .005))] }]),
    ...dos((l, s) => [C.puno(m, l, s, .055, CHAQ2), C.mano(m, l, s, m.rMano, OSCURO)]),
    ...dos((l, s) => C.pierna(m, l, s, .068, .042, PELO, OSCURO, { pie: [.058, .048, .094], z: .032 })),
    { n: 'cola', color: PELO, blando: .04, piezas: [pieza(pesoCola, corta(rabo, libre((x, y) => y - .715 + Math.abs(x) * .5)))] },
    { n: 'puntaCola', color: CREMA, blando: .04, piezas: [pieza('col3', corta(infla(rabo, .001), libre((x, y) => .7 - y - Math.abs(x) * .5)))] },
  ],
};
