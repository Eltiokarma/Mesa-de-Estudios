/* Luma, tortuga de Aritmética: baja y ancha, la más firme. Caparazón grande de placas, cabeza calva sobre cuello a la vista, cárdigan crema. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, tornoLiso, toro, dos, libre, corta, infla, quita, ladrillo } = C;
const PIEL = '8f9a6c', CLARA = 'dfe0b4', CONCHA = '6a6439', PLACA = '938b4e', BORDE = 'a89a5c', CREMA = 'e9d9b8', CREMA2 = 'dcc69a', PETO = 'd6c98c';
const m = { cadera: .3, cintura: .42, cuello: .65, cuelloZ: .02, quijada: [0, .8, .08], ingle: .092, tobillo: .05, pie: .1,
  hombro: [.145, .585, .01], codo: [.232, .47, 0], mano: [.292, .355, .04], rMano: .061, oreja: [.14, .9, 0], ceja: [.068, .968, .128],
  ojo: { c: [.064, .885, .131], g: [6, 24], r: [.043, .05, .032], iris: 48, pupila: 33, fino: 28, ab: .86 }, cola: [[0, .24, -.16], [0, .2, -.25], [0, .17, -.31]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const B = C.brazalete(m, { r: .0585, t: -.024, cuentas: 20, h: .0105, color: 'c98a3c', brillo: .6, piedra: .0165 });      // cuentas de madera, como las de su ábaco
const craneo = funde(.05, elipsoide([0, .885, .015], [.158, .135, .15]), elipsoide([0, .82, .07], [.128, .078, .115]));
const piel = funde(.03, craneo, capsula([0, .7, .002], [0, .8, .015], .078, .08));
const lomo = elipsoide([0, .46, -.115], [.262, .282, .192]), torso = tornoLiso([[.15, .2], [.176, .24], [.182, .36], [.165, .48], [.12, .58], [.07, .62]], [0, 0, .015], 1, .84, .02);
const placa = (x, y, r) => { const n = 6; return { bb: [[x - r, y - r, -.4], [x + r, y + r, 0]], d: (X, Y) => { let d = -9; for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n; d = Math.max(d, (X - x) * Math.sin(a) + (Y - y) * Math.cos(a)); } return d - r * .86; } }; };
const placas = [[0, .47, .088], ...[30, 90, 150, 210, 270, 330].map(a => [Math.sin(a * C.G) * .172, .47 + Math.cos(a * C.G) * .178, .078])];
module.exports = { nombre: 'Luma', alto: 1.03, anchoTotal: .6, m, J, suela: .05, tope: [2.5, 1.7, 1.5, 1.5],
  ojos: m.ojo, boca: { c: [0, .82, .07], r: [.128, .078, .115], w: .6, y: -.12, curva: .4, omega: 0, h: .62, g: .11 }, pielBoca: ['cabeza'],
  colorOjos: { blanco: 'fff8ea', pupila: '2c2320', iris: '9a7430', parpado: '88935f', filo: '39401f' },
  brazalete: B.sitio, caracter: { paso: .56, largo: .22, alza: .042, cola: 4, brio: .82, mece: 1.5, vaiven: .6, braceo: .7, ancho: 1 }, dedo: [.7, 1.05],
  gestos: {
    // Saluda despacio: primero asiente, la mano apenas pasa el hombro. Su gesto: recorre un grupo con el índice y junta las manos al comprobar.
    saluda: [[0, { hi: 6, pi: 3 }], [.24, { hi: -2, pi: 0, aDx: .62, aDy: .3, aDz: .42, fD: 10, hl: 4, eD: 10 }], [.62, { fD: -12 }], [.92, { fD: 8 }], [1.3, { hi: 0, hl: 0, fD: null, aDx: null, aDy: null, aDz: null, eD: null }]],
    hito: [[0, { cy: -.03, pi: 7, hi: 6, est: -.06 }], [.17, { cy: .02, pi: -5, hi: -8, est: .06, aDx: .74, aDy: .3, aDz: .42, aIx: -.74, aIy: .3, aIz: .42, rD: 0, rI: 0, eD: 10, eI: 10 }], [.6, { est: 0, cy: 0, pi: -2, hi: -3 }], [1.4, { pi: 0, hi: 0, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null, eD: null, eI: null }]],
    propio: [[0, { aDx: -.1, aDy: -.15, aDz: .84, dD: 1, hg: -12, hi: 6, pg: -6 }], [.4, { aDx: .12 }], [.62, { aDy: -.1 }], [.8, { aDx: .36, aDy: -.15, hg: 2 }], [1.02, { aDy: -.1 }], [1.2, { aDx: .62, hg: 14, pg: 6 }], [1.7, { dD: 0, aDx: .02, aDy: -.45, aDz: .66, aIx: -.02, aIy: -.45, aIz: .66, hg: 0, pg: 0, hi: 9 }], [1.95, { hi: 2 }], [2.5, { hi: 0, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
  },
  reposo: { son: .5, cx: .008, cl: -1.2, pl: 1.6, hl: -2, aDx: -.3, aDy: -.68, aDz: .6, aIx: .3, aIy: -.68, aIz: .6, rD: 25, rI: -25, eD: 18, eI: 18 },
  grupos: [
    ...B.grupos,
    { n: 'cabeza', peso: 1.5, lejos: 1, linea: 24, paso: .0078, color: C.tono(PIEL, 'a9b67c', (x, y, z) => (y - .88) * 5 + z * 1.5), piezas: [pieza('cabeza', craneo), pieza('cabeza', elipsoide([0, .852, .165], [.052, .03, .034]), .03), pieza('pecho', capsula([0, .56, -.005], [0, .66, .0], .095, .078), .02), pieza('pecho', toro([0, .7, .004], .066, .016), .02), pieza('cabeza', capsula([0, .7, .002], [0, .8, .015], .074, .08), .025)],
      marcas: [{ color: CLARA, d: C.delante(funde(.04, elipsoide([0, .815, .16], [.13, .062, .15]), elipsoide([0, .78, .08], [.112, .062, .12])), -.01) }, ...[[-.1, .965, -.02, .02], [.04, .96, -.1, .03], [-.05, .95, -.11, .024]].map(([x, y, z, r]) => ({ color: '7c8a55', cerca: true, d: esfera([x, y, z], r * 1.15).d }))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '55612f', .0095, .032), { n: 'nariz' + l, color: '6d7a48', peso: 2, cerca: true, sinSombra: true, paso: .004, piezas: [pieza('cabeza', esfera([s * .015, .866, .198], .0058))] }]),
    // El caparazón: siete placas con bulto propio y surcos oscuros entre ellas.
    { n: 'concha', color: CONCHA, brillo: .22, piezas: [pieza('pecho', C.funde(.018, lomo, ...placas.map(([x, y, r]) => { const k = Math.sqrt(Math.max(.02, 1 - (x / .262) ** 2 - ((y - .46) / .282) ** 2)); return elipsoide([x * .97, .46 + (y - .46) * .97, -.115 - .192 * k * .93], [r * .82, r * .82, .03 + .02 * (1 - k)]); })))], marcas: placas.map(([x, y, r], i) => ({ color: i ? PLACA : 'a89f57', brillo: .22, d: placa(x, y, r - .007).d })).map(q => ({ ...q, d: (a, b, c) => Math.max(q.d(a, b, c), c + .13) })) },
    { n: 'borde', color: BORDE, brillo: .2, piezas: [pieza('pecho', gira(toro([0, .455, -.075], .252, .028, [1, 1.1, 1.085]), [0, .455, -.075], [90, 0, 0]))] },
    { n: 'peto', color: PETO, piezas: [C.tronco(m, infla(torso, -.014))], marcas: [.31, .39, .47].map(y0 => ({ color: 'b9ac6c', cerca: true, d: (x, y, z) => Math.max(Math.abs(y - y0) - .004, .05 - z) })) },
    { n: 'cardigan', color: CREMA, brillo: 1.8, recorte: libre((x, y, z) => (z > .02 ? (.012 + Math.max(0, y - .34) * .42) - Math.abs(x) : -1)), filo: .014, piezas: [C.tronco(m, infla(torso, .012))], marcas: [{ color: CREMA2, brillo: 1.7, d: (x, y, z) => Math.max(Math.abs(x) - (.04 + Math.max(0, y - .34) * .42), .03 - z) }, { color: CREMA2, brillo: 1.7, d: (x, y) => y - .222 }] },
    ...dos((l, s) => C.brazo(m, l, s, { r: [.062, .056, .054], color: CREMA, brillo: 1.8, puno: CREMA2 })),
    ...[.27, .335].map((y, i) => ({ n: 'boton' + i, color: 'a06a3c', brillo: .4, peso: 2, cerca: true, sinSombra: true, paso: .005, piezas: [pieza('cadera', elipsoide([.027, y, .192 + i * .0015], [.0135, .0135, .009]))] })),
    // Lo suyo: un ábaco chico, colgado de la cadera.
    ...[{ n: 'abaco', color: 'a06a3c', brillo: .15, peso: 1.3, piezas: [pieza('cadera', gira(C.quita(ladrillo([.206, .27, .03], [.012, .062, .072], .008), ladrillo([.206, .27, .03], [.05, .044, .054], .004), .004), [.19, .27, .03], [0, -8, -8])), pieza('cadera', capsula([.176, .36, .03], [.196, .325, .03], .006, .006))] },
    ...[[.29, 'c4583f', -.034], [.29, 'c4583f', -.006], [.25, '3f7f96', .03], [.25, '3f7f96', .002], [.25, '3f7f96', .058]].map(([y, c, z], i) => ({ n: 'cuenta' + i, color: c, brillo: .4, peso: 1.6, cerca: true, sinSombra: true, paso: .007, piezas: [pieza('cadera', gira(elipsoide([.207, y, .012 + z], [.013, .017, .0125]), [.19, .27, .03], [0, -8, -8]))] }))].map(g => C.mueve(g, [0, 0, 0], [0, -48, 0])),
    ...dos((l, s) => [C.mano(m, l, s, m.rMano, C.tono(PIEL, 'a9b67c', (x, y, z) => z * 8), { brillo: 0 })]),
    ...dos((l, s) => C.pierna(m, l, s, .08, .064, PIEL, PIEL, { pie: [.078, .054, .106], z: .028, brillo: 0 })),
    { n: 'cola', color: PIEL, piezas: [pieza('col1', capsula([0, .23, -.18], [0, .19, -.3], .042, .01))] },
  ],
};
