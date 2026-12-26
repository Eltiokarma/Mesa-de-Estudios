/* Luma, tortuga de Aritmética: baja y ancha, la más firme. Caparazón grande de placas, cabeza calva sobre cuello a la vista, cárdigan crema. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla, quita } = C;
const PIEL = '8f9a6c', CLARA = 'dfe0b4', CONCHA = '6a6439', PLACA = '938b4e', BORDE = 'a89a5c', CREMA = 'e9d9b8', CREMA2 = 'dcc69a', PETO = 'd6c98c';
const m = { cadera: .3, cintura: .42, cuello: .665, cuelloZ: .02, quijada: [0, .8, .08], ingle: .092, tobillo: .05, pie: .1,
  hombro: [.145, .585, .01], codo: [.232, .47, 0], mano: [.292, .355, .04], rMano: .058, oreja: [.14, .9, 0], ceja: [.062, .958, .13],
  ojo: { c: [.064, .885, .131], g: [6, 24], r: [.035, .041, .028], pupila: 39, ab: .88 }, cola: [[0, .24, -.16], [0, .2, -.25], [0, .17, -.31]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.05, elipsoide([0, .885, .015], [.158, .135, .15]), elipsoide([0, .82, .07], [.128, .078, .115]));
const piel = funde(.03, craneo, capsula([0, .7, .002], [0, .8, .015], .078, .08));
const domo = elipsoide([0, .46, -.115], [.265, .285, .2]), torso = torno([[.15, .2], [.176, .24], [.182, .36], [.165, .48], [.12, .58], [.07, .62]], [0, 0, .015], 1, .84, .02);
const placa = (x, y, r) => { const n = 6; return { bb: [[x - r, y - r, -.4], [x + r, y + r, 0]], d: (X, Y) => { let d = -9; for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n; d = Math.max(d, (X - x) * Math.sin(a) + (Y - y) * Math.cos(a)); } return d - r * .86; } }; };
const placas = [[0, .47, .088], ...[30, 90, 150, 210, 270, 330].map(a => [Math.sin(a * C.G) * .172, .47 + Math.cos(a * C.G) * .178, .078])];
module.exports = { nombre: 'Luma', alto: 1.03, anchoTotal: .6, m, J, suela: .05,
  ojos: m.ojo, boca: { c: [0, .82, .07], r: [.128, .078, .115], w: .6, y: -.12, curva: .4, omega: 0, h: .62, g: .11 }, pielBoca: ['cabeza', 'cara'],
  colorOjos: { blanco: 'fff8ea', pupila: '2c2320', parpado: '88935f', filo: '39401f' },
  caracter: { paso: .56, largo: .22, alza: .042, cola: 4, brio: .82, mece: 1.5, vaiven: .6, braceo: .7, ancho: 1 }, dedo: [.7, 1.05],
  gestos: {
    // Saluda despacio: primero asiente, la mano apenas pasa el hombro. Su gesto: recorre un grupo con el índice y junta las manos al comprobar.
    saluda: [[0, { hi: 6, pi: 3 }], [.24, { hi: -2, pi: 0, aDx: .62, aDy: .3, aDz: .42, fD: 10, hl: 4, eD: 10 }], [.62, { fD: -12 }], [.92, { fD: 8 }], [1.3, { hi: 0, hl: 0, fD: 0, aDx: .42, aDy: -.88, aDz: .12, eD: 0 }]],
    hito: [[0, { cy: -.03, pi: 7, hi: 6, est: -.06 }], [.17, { cy: .02, pi: -5, hi: -8, est: .06, aDx: .74, aDy: .3, aDz: .42, aIx: -.74, aIy: .3, aIz: .42, rD: 0, rI: 0, eD: 10, eI: 10 }], [.6, { est: 0, cy: 0, pi: -2, hi: -3 }], [1.4, { pi: 0, hi: 0, aDx: .42, aDy: -.88, aDz: .12, aIx: -.42, aIy: -.88, aIz: .12, eD: 0, eI: 0 }]],
    propio: [[0, { aDx: -.1, aDy: -.15, aDz: .84, dD: 1, hg: -12, hi: 6, pg: -6 }], [.4, { aDx: .12 }], [.62, { aDy: -.1 }], [.8, { aDx: .36, aDy: -.15, hg: 2 }], [1.02, { aDy: -.1 }], [1.2, { aDx: .62, hg: 14, pg: 6 }], [1.7, { dD: 0, aDx: .02, aDy: -.45, aDz: .66, aIx: -.02, aIy: -.45, aIz: .66, hg: 0, pg: 0, hi: 9 }], [1.95, { hi: 2 }], [2.5, { hi: 0, aDx: .42, aDy: -.88, aDz: .12, aIx: -.42, aIy: -.88, aIz: .12 }]],
  },
  reposo: { son: .34, aIx: -.42, aDx: .42, aIy: -.88, aDy: -.88 },
  grupos: [
    { n: 'cabeza', color: PIEL, piezas: [pieza('cabeza', craneo), pieza('pecho', capsula([0, .56, -.005], [0, .66, .0], .095, .082), .02), pieza('cabeza', capsula([0, .7, .002], [0, .8, .015], .078, .08), .03)] },
    { n: 'cara', color: CLARA, pesosDe: 'cabeza', piezas: [pieza('cabeza', calco(piel, funde(.03, elipsoide([0, .812, .17], [.115, .06, .12]), elipsoide([0, .77, .1], [.1, .06, .11])), .0035))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '55612f', .0085, .03), { n: 'nariz' + l, color: '6d7a48', peso: 2, cerca: true, sinSombra: true, paso: .004, piezas: [pieza('cabeza', esfera([s * .014, .845, .186], .0055))] }]),
    { n: 'concha', color: CONCHA, piezas: [pieza('pecho', domo)] },
    ...placas.map(([x, y, r], i) => ({ n: 'placa' + i, color: PLACA, peso: .8, piezas: [pieza('pecho', calco(domo, placa(x, y, r - .008), .009, .008))] })),
    { n: 'borde', color: BORDE, piezas: [pieza('pecho', gira(toro([0, .455, -.075], .252, .026, [1, 1.1, 1.085]), [0, .455, -.075], [90, 0, 0]))] },
    { n: 'peto', color: PETO, piezas: [C.tronco(m, infla(torso, -.004))] },
    { n: 'cardigan', color: CREMA, blando: C.axila(m), recorte: libre((x, y, z) => (z > .02 ? Math.max(0, 1) * ((.012 + Math.max(0, y - .36) * .36) - Math.abs(x)) : -1)), filo: .012, piezas: [C.tronco(m, infla(torso, .008)), ...dos((l, s) => C.manga(m, l, s, .066, .054, .035))] },
    ...dos((l, s) => [C.puno(m, l, s, .06, CREMA2)]),
    ...[.3, .37].map((y, i) => ({ n: 'boton' + i, color: 'a06a3c', peso: 2, cerca: true, sinSombra: true, paso: .005, piezas: [pieza('cadera', elipsoide([.036, y, .19 + i * .001], [.014, .014, .009]))] })),
    ...dos((l, s) => [C.mano(m, l, s, m.rMano, PIEL)]),
    ...dos((l, s) => C.pierna(m, l, s, .078, .062, PIEL, PIEL, { pie: [.076, .052, .1], z: .028 })),
    { n: 'cola', color: PIEL, piezas: [pieza('col1', capsula([0, .23, -.18], [0, .19, -.29], .04, .012))] },
  ],
};
