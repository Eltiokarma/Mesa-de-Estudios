/* Iris, lechuza de Razonamiento verbal: un huevo con dos esquinas arriba. Disco claro en corazón, capa carbón, pañuelo ocre, alas de tres plumas. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, tornoLiso, toro, dos, libre, corta, infla, ladrillo } = C;
const PLUMA = 'b1845c', PLUMA2 = '8f6644', DISCO = 'f8ecd9', PICO = 'dda94f', CARBON = '4a4753', CAPA = '6a6674', OCRE = 'd39f3b';
const m = { cadera: .31, cintura: .43, cuello: .635, cuelloZ: 0, quijada: [0, .765, .1], ingle: .072, tobillo: .045, pie: .08,
  hombro: [.14, .575, 0], codo: [.22, .455, -.01], mano: [.272, .335, .035], rMano: .058, oreja: [.12, .99, -.01], oreja2: [.15, 1.03, -.01], ceja: [.084, .938, .15],
  ojo: { c: [.075, .848, .126], g: [2, 22], r: [.05, .058, .034], pupila: 40, fino: 28, ab: .88 }, cola: [[0, .28, -.14], [0, .22, -.22], [0, .17, -.28]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const B = C.brazalete(m, { r: .058, t: -.02, h: .0125, color: 'd39f3b', brillo: 1.2, borde: 'f0c768', piedra: .0165 });      // cinta ancha, como su pañuelo
const craneo = funde(.06, elipsoide([0, .835, 0], [.185, .15, .152]), capsula([.1, .9, -.005], [.168, .995, -.01], .075, .018), capsula([-.1, .9, -.005], [-.168, .995, -.01], .075, .018));
const piel = funde(.05, craneo, capsula([0, .58, 0], [0, .68, 0], .125, .13));
const abrigo = tornoLiso([[.15, .2], [.172, .215], [.188, .32], [.186, .42], [.16, .53], [.09, .615]], [0, 0, 0], 1, .88, .018), capa = tornoLiso([[.2, .405], [.213, .415], [.2, .49], [.165, .56], [.09, .625]], [0, 0, 0], 1, .9, .012);
// Por los costados la capa es más corta: así el ruedo de plumas queda sobre el codo y no asoma por la manga.
const ruedo = (x, y) => { const t = Math.max(0, Math.min(1, (Math.abs(x) - .1) / .09)); return y - .088 * t * t * (3 - 2 * t) * Math.max(0, Math.min(1, (.6 - y) / .1)); };
module.exports = { nombre: 'Iris', alto: 1.01, anchoTotal: .54, m, J, suela: .045, tope: [2.5, 1.7, 1.5, 1.5],
  ojos: m.ojo, boca: { c: [0, .8, .1], r: [.05, .05, .1], w: 0, y: 0, curva: 0, h: 0, g: .1 },
  colorOjos: { blanco: 'e0a544', pupila: '241a1c', parpado: 'e6d3b6', filo: '4a3226' },
  brazalete: B.sitio, caracter: { lleva: 'I', paso: .48, largo: .22, alza: .045, cola: 3, brio: .88, mece: 1.2, vaiven: .5, braceo: .5 }, dedo: [.85, 1.12],
  gestos: {
    // Saluda inclinando la cabeza, con el ala al pecho. Su gesto: subraya una línea en el aire y enlaza dos párrafos con un arco.
    saluda: [[0, { pi: 3, hi: 4 }], [.22, { pi: 7, hi: 8, aDx: -.2, aDy: -.42, aDz: .62, rD: -20 }], [.85, { pi: 0, hi: -2, hl: 6 }], [1.25, { hi: 0, hl: 0, rD: null, aDx: null, aDy: null, aDz: null }]],
    celebra: [[0, { pi: 5, hi: 6 }], [.22, { pi: -2, hi: -4, aDx: -.16, aDy: -.4, aDz: .62, rD: -30, est: .015 }], [.5, { hi: 7, est: 0 }], [.72, { hi: 0 }], [1.4, { pi: 0, rD: null, aDx: null, aDy: null, aDz: null }]],
    hito: [[0, { cy: -.03, pi: 7, hi: 6, est: -.06 }], [.17, { cy: .02, pi: -5, hi: -8, est: .06, aDx: .74, aDy: .3, aDz: .42, aIx: -.74, aIy: .3, aIz: .42, rD: 0, rI: 0, eD: 10, eI: 10 }], [.6, { est: 0, cy: 0, pi: -2, hi: -3 }], [1.4, { pi: 0, hi: 0, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null, eD: null, eI: null }]],
    propio: [[0, { aDx: -.16, aDy: -.02, aDz: .82, dD: 1, hg: -12, hi: 2 }], [.45, { aDx: .6, aDz: .72, hg: 12 }], [1.1, { aDx: .4, aDy: .3, hg: 6, hi: -5 }], [1.3, { aDx: .62, aDy: .12 }], [1.48, { aDx: .56, aDy: -.32, hi: 7 }], [2.1, { dD: 0, hg: 0, hi: 0, aDx: null, aDy: null, aDz: null }]],
  },
  reposo: { son: 0, hl: 5, cx: -.006, pl: -1.5, aIx: .26, aIy: -.5, aIz: .62, eI: 20, aDx: .44, aDy: -.84, aDz: .14 },
  grupos: [
    ...B.grupos,
    { n: 'cabeza', peso: 1.5, lejos: 1, linea: 24, paso: .0078, color: C.tono('9c7049', 'c69a70', (x, y, z) => (y - .8) * 3.5 + z), brillo: 1.6, piezas: [pieza('cabeza', craneo), ...dos((l, s) => [pieza('ore' + l, tubo(curva([[s * .12, .95, .0, .045], [s * .168, 1.0, -.012, .028], [s * .2, 1.045, -.03, .005]], 4)), .03)]), pieza('pecho', capsula([0, .56, 0], [0, .68, 0], .12, .125), .05)],
      marcas: [{ color: '7d5636', d: C.delante(funde(.035, elipsoide([.074, .85, .14], [.1, .11, .14]), elipsoide([-.074, .85, .14], [.1, .11, .14]), elipsoide([0, .765, .13], [.092, .068, .14])), -.02) }, { color: DISCO, brillo: 1.5, d: C.delante(funde(.035, elipsoide([.072, .848, .14], [.088, .097, .14]), elipsoide([-.072, .848, .14], [.088, .097, .14]), elipsoide([0, .77, .13], [.08, .058, .14])), .0) }] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '6e4526', .0125, .042, .012)]),
    { n: 'pico', color: PICO, brillo: .5, peso: 2, sinSombra: true, piezas: [pieza('cabeza', tubo(curva([[0, .826, .135, .03], [0, .812, .178, .025], [0, .778, .19, .007]], 4)))] },
    { n: 'picoBajo', color: 'bd8a39', brillo: .3, peso: 2, sinSombra: true, cerca: true, piezas: [pieza('quijada', capsula([0, .79, .132], [0, .782, .16], .014, .007))] },
    { n: 'abrigo', color: CARBON, brillo: 1.4, piezas: [C.tronco(m, abrigo)], marcas: [{ color: '35323d', brillo: 1.3, d: (x, y) => y - .222 }] },
    // Capa en ondas, con ruedo de plumas claras.
    { n: 'capa', color: C.tono('5d5968', '7d7889', (x, y) => (y - .4) / .2), brillo: 1.6, marcas: [{ color: 'b9b1c0', brillo: 1.6, d: (x, y, z) => ruedo(x, y) - .425 - .013 * Math.cos(Math.atan2(x, z) * 11) }], piezas: [pieza('pecho', { bb: [[-.27, .36, -.25], [.27, .66, .25]], d: (x, y0, z) => { const y = ruedo(x, y0), k = Math.max(0, Math.min(1, (.56 - y) / .15)); return (capa.d(x, y, z) - k * .01 * Math.cos(Math.atan2(x, z) * 11 + Math.PI)) * .8; } })] },
    { n: 'panuelo', color: OCRE, brillo: 1.4, marcas: C.raya((x, y) => Math.abs(x) - (y - .458) * .72 + .017, .0045, 'f0cf8a', OCRE, { brillo: 1.4, solo: (x, y, z) => Math.max(.1 - z, y - .6) }), piezas: [pieza('pecho', gira(toro([0, .628, .002], .13, .03, [1, 1, .95]), [0, .625, 0], [9, 0, 0])), pieza('pecho', calco(infla(capa, .006), { bb: [[-.13, .45, 0], [.13, .64, .25]], d: (x, y, z) => Math.max(Math.abs(x) - (y - .458) * .72, y - .63, -z) }, .014, .01), .01)] },
    ...dos((l, s) => [...C.brazo(m, l, s, { r: [.068, .06, .062], color: CARBON, marcas: s => [{ color: '6e6a7a', brillo: 1.6, d: (x, y, z) => .505 - y + .006 * Math.cos(z * 90) }], brillo: 1.4, puno: '35323d', rp: .058, junta: 1 }), C.ala(m, l, s, m.rMano, C.tono(PLUMA2, 'b98c60', (x, y) => (y - .24) / .08))]),
    // Lo suyo: el libro que siempre lleva bajo el ala.
    (() => { const w = C.enBrazo(m, -1), c = w(.055), g = f => gira(f, c, [0, 0, 32]); return { n: 'libro', color: '8c3f3a', brillo: .2, brazo: 'I', peso: 1.5, piezas: [pieza('manI', g(ladrillo([c[0] + .034, c[1], c[2] + .012], [.024, .092, .07], .006)))], marcas: [{ color: 'f3ead6', brillo: 0, d: (() => { const q = g(ladrillo([c[0] + .034, c[1], c[2] + .022], [.0155, .12, .078], .002)); return q.d; })() }, { color: 'e0b45a', brillo: .4, cerca: true, d: g({ bb: [[-1, -1, -1], [1, 1, 1]], d: (x, y, z) => Math.max(Math.abs(Math.hypot(y - c[1], z - c[2] - .012) - .026) - .004, c[0] + .045 - x) }).d }] }; })(),
    ...dos((l, s) => C.pata(m, l, s, .025, PICO, { muslo: .048, largo: .105 })),
    { n: 'cola', color: PLUMA2, brillo: 1.4, piezas: [-1, 0, 1].map(k => pieza('col1', gira(elipsoide([k * .045, .215, -.21], [.038, .018, .125]), [0, .26, -.14], [-38, k * 10, 0]), .008)) },
  ],
};
