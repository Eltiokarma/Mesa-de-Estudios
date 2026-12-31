/* Alba, candidata para Biología: vicuña. Cuello largo y fino, pechera blanca de lana, orejas en lanza. Casaca de salud turquesa y estetoscopio. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla, quita, ladrillo } = C;
const PELO = 'c99159', PELO2 = 'dcab74', BLANCO = 'fff4e2', NARIZ = '4a3531', CASACA = '3f9a9a', CASACA2 = '2f7c7e', CASCO = '4d3d38';
const m = { cadera: .42, cintura: .56, cuello: .85, cuelloZ: 0, quijada: [0, 1.235, .1], ingle: .066, tobillo: .05, pie: .07,
  hombro: [.112, .79, 0], codo: [.186, .655, -.01], mano: [.24, .52, .035], rMano: .054, oreja: [.07, 1.385, -.02], oreja2: [.09, 1.46, -.02], ceja: [.07, 1.368, .11],
  ojo: { c: [.078, 1.298, .092], g: [3, 34], r: [.041, .049, .03], iris: 52, pupila: 40, ab: .9 }, cola: [[0, .43, -.12], [0, .4, -.18], [0, .36, -.22]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.04, elipsoide([0, 1.3, .0], [.125, .108, .125]), elipsoide([0, 1.262, .06], [.092, .078, .1])), hocico = funde(.024, elipsoide([.026, 1.236, .15], [.044, .038, .05]), elipsoide([-.026, 1.236, .15], [.044, .038, .05]), elipsoide([0, 1.212, .135], [.042, .028, .045]));
const oreja = s => C.punta([s * .068, 1.37, -.02], [s * .118, 1.545, -.025], .04, 1.9), or = { '-1': oreja(-1), 1: oreja(1) };
const cuello = funde(.03, capsula([0, .8, 0], [0, 1.03, .0], .088, .066), capsula([0, 1.03, 0], [0, 1.23, .0], .066, .07));
const torso = torno([[.116, .4], [.142, .42], [.148, .5], [.14, .61], [.12, .73], [.07, .81]], [0, 0, 0], 1, .88, .02);
const enCuello = pieza((x, y) => { const a = 1 / (1 + Math.exp((.95 - y) / .05)); return { pecho: 1 - a, cabeza: a }; }, cuello, .02);
module.exports = { nombre: 'Alba', alto: 1.52, anchoTotal: .48, m, J, suela: .05,
  ojos: m.ojo, boca: { c: [0, 1.225, .08], r: [.07, .04, .112], w: .52, y: -.2, curva: .4, omega: .3, h: .85, g: .13 }, pielBoca: ['cabeza'],
  colorOjos: { blanco: 'fffaf0', pupila: '2b1d18', iris: '5b3a26', parpado: 'dcab74', filo: '2b1d18' },
  caracter: { paso: .42, largo: .34, alza: .07, cola: 6, brio: .95, mece: .7, vaiven: .7, braceo: .8 }, dedo: [.72, 1.08],
  gestos: { propio: [[0, { aDx: -.12, aDy: -.05, aDz: .8, dD: 1, hi: 4 }], [.5, { aDx: .1, aDy: -.3 }], [.9, { aDx: .3, aDy: -.1 }], [1.5, { dD: 0, aDx: .3, aDy: -.3, aDz: .7, hi: 0 }], [2.2, { aDx: null, aDy: null, aDz: null }]] },
  reposo: { son: .5, oIr: -4, oDr: 8, cx: .008, cl: -1.6, pl: 2.4, hl: 4, aDx: .32, aIx: -.1, aIy: -.6, aIz: .52, rI: -30, eI: 20 },
  grupos: [
    { n: 'cabeza', color: C.tono(PELO, PELO2, (x, y, z) => (y - 1.0) * 1.4 + z * 2), brillo: 1.7, piezas: [pieza('cabeza', craneo), pieza('cabeza', hocico, .02), enCuello, ...dos((l, s) => [pieza((x, y) => { const a = 1 / (1 + Math.exp((1.45 - y) / .015)); return { ['ore' + l]: 1 - a, ['or2' + l]: a }; }, or[s], .02)]), ...[[0, 1.4, .02, .05], [.04, 1.392, .0, .038], [-.04, 1.392, .0, .038], [0, 1.395, .06, .034]].map(([x, y, z, r]) => pieza('cabeza', esfera([x, y, z], r), .012))],
      marcas: [{ color: BLANCO, brillo: 1.6, d: C.delante(funde(.02, elipsoide([0, 1.215, .17], [.075, .05, .07]), capsula([0, .85, .1], [0, 1.2, .1], .075, .045)), .0) }, ...[-1, 1].map(s => ({ color: 'f0cda0', brillo: 1.3, d: C.delante(capsula([s * .078, 1.4, .0], [s * .108, 1.5, .0], .022, .008), -.004) }))] },
    { n: 'nariz', color: NARIZ, brillo: .5, peso: 3, sinSombra: true, paso: .005, piezas: [pieza('cabeza', funde(.01, elipsoide([0, 1.262, .194], [.028, .013, .012]), elipsoide([0, 1.248, .194], [.012, .014, .01])))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '7a4e2c', .0088, .03)]),
    { n: 'casaca', color: C.tono(CASACA2, CASACA, (x, y) => (y - .4) / .25), brillo: 1.15, recorte: libre((x, y, z) => (z > .02 ? Math.min(y - .69 - Math.abs(x) * 1.7, 9) : -1)), filo: .012, piezas: [C.tronco(m, infla(torno([[.13, .375], [.154, .39], [.154, .5], [.142, .61], [.122, .73], [.075, .815]], [0, 0, 0], 1, .88, .02), .006))], marcas: [{ color: 'c6e6e0', d: (x, y, z) => Math.max(y - .69 - Math.abs(x) * 1.7 + .022 > 0 ? -1 : 1, .02 - z) }, { color: CASACA2, d: (x, y) => y - .392 }] },
    { n: 'pecho', color: BLANCO, brillo: 1.9, piezas: [pieza('pecho', infla(torso, -.004)), pieza('pecho', elipsoide([0, .8, .06], [.085, .09, .075]), .03)] },
    ...dos((l, s) => C.brazo(m, l, s, { r: [.06, .055, .052], color: CASACA, brillo: 1.15, puno: CASACA2, piel: PELO, vuelta: true, fin: -.09, junta: 0, rp: .04 })),
    // Lo suyo: el estetoscopio, colgado del cuello.
    { n: 'tubo', color: '3b3f4a', brillo: .5, peso: 1.5, paso: .0065, piezas: [pieza('pecho', tubo(curva([[-.095, .83, -.03, .0095], [-.1, .8, .07, .0095], [-.06, .7, .152, .0095], [0, .645, .168, .0095], [.06, .7, .152, .0095], [.1, .8, .07, .0095], [.095, .83, -.03, .0095]], 6))), pieza('pecho', tubo(curva([[0, .645, .168, .0095], [.012, .6, .168, .0095], [.022, .565, .166, .0095]], 4)))] },
    { n: 'campana', color: 'cfd5dc', brillo: .7, peso: 1.8, paso: .006, piezas: [pieza('pecho', gira(elipsoide([.024, .545, .168], [.028, .028, .013]), [.024, .545, .168], [-6, 0, 0]))] },
    ...dos((l, s) => [C.mano(m, l, s, m.rMano, C.tono(PELO, CASCO, (x, y) => (.5 - y) / .06))]),
    ...dos((l, s) => C.pierna(m, l, s, .064, .04, C.tono(BLANCO, PELO, (x, y) => (y - .16) / .1), CASCO, { pie: [.05, .05, .076], z: .02 })),
    { n: 'cola', color: PELO2, brillo: 1.8, piezas: [pieza('col1', capsula([0, .44, -.12], [0, .38, -.2], .045, .035))] },
  ],
};
