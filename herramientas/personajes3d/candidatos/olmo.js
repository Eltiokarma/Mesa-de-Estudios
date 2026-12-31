/* Olmo, candidato para Biología: oso de anteojos. El más grande del grupo, negro, con los anteojos claros en la cara. Chaleco de lana guinda y bolsa de semillas. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla, quita, ladrillo } = C;
const PELO = '3a2f33', PELO2 = '56474a', CLARO = 'f1dcb0', GUINDA = '8f3a55', GUINDA2 = '6f2a41', NARIZ = '1f1a1c', TELA = 'd9b877';
const m = { cadera: .38, cintura: .55, cuello: .845, cuelloZ: 0, quijada: [0, 1.0, .08], ingle: .1, tobillo: .055, pie: .108,
  hombro: [.182, .79, 0], codo: [.288, .635, -.01], mano: [.352, .475, .04], rMano: .078, oreja: [.17, 1.23, -.03], ceja: [.086, 1.212, .17],
  ojo: { c: [.082, 1.128, .162], g: [4, 20], r: [.041, .048, .031], iris: 46, pupila: 34, ab: .92 }, cola: [[0, .36, -.18], [0, .35, -.21], [0, .34, -.23]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.06, elipsoide([0, 1.115, -.005], [.205, .168, .178]), elipsoide([.1, 1.05, .03], [.1, .09, .11]), elipsoide([-.1, 1.05, .03], [.1, .09, .11])), hocico = funde(.03, elipsoide([0, 1.045, .175], [.082, .062, .068]), elipsoide([0, 1.015, .15], [.075, .045, .06]));
const torso = torno([[.175, .29], [.21, .32], [.222, .43], [.21, .58], [.18, .71], [.1, .8]], [0, 0, 0], 1, .88, .02);
module.exports = { nombre: 'Olmo', alto: 1.31, anchoTotal: .74, m, J, suela: .055,
  ojos: m.ojo, boca: { c: [0, 1.035, .11], r: [.085, .055, .12], w: .66, y: -.42, curva: .34, omega: .3, h: .8, g: .13 }, pielBoca: ['cabeza'],
  colorOjos: { blanco: 'fff8ea', pupila: '1c1618', iris: '7b4a2a', parpado: 'cdb383', filo: '1c1618' },
  caracter: { paso: .52, largo: .3, alza: .055, cola: 0, brio: .85, mece: 1.6, vaiven: .8, braceo: .8 }, dedo: [.72, 1.05],
  gestos: { propio: [[0, { aIx: -.1, aIy: -.4, aIz: .7, rI: -80, hi: 7 }], [.4, { aDx: .1, aDy: -.2, aDz: .74 }], [.9, { aDy: .1, hi: 0 }], [1.5, { aDx: .4, aDy: .3, hi: -5 }], [2.3, { hi: 0, rI: null, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]] },
  reposo: { son: .5, cx: .01, cl: -1.6, pl: 2, hl: -4, hi: 2, aDx: .5, aDy: -.84, aDz: .16, aIx: -.46, aIy: -.86, aIz: .16 },
  grupos: [
    { n: 'cabeza', color: C.tono(PELO, PELO2, (x, y, z) => (y - 1.1) * 4 - Math.abs(x)), brillo: 1.6, piezas: [pieza('cabeza', craneo), pieza('cabeza', hocico, .02), ...dos((l, s) => [pieza('ore' + l, elipsoide([s * .172, 1.262, -.03], [.062, .062, .032]), .018)]), pieza('pecho', capsula([0, .78, 0], [0, .92, 0], .13, .135), .04)],
      marcas: [{ color: CLARO, brillo: 1.5, d: C.delante(funde(.025, elipsoide([0, 1.035, .18], [.1, .072, .12]), elipsoide([0, .95, .13], [.075, .08, .1])), .04) }, ...[-1, 1].map(s => ({ color: CLARO, brillo: 1.5, d: (x, y, z) => { const a = (x * s - .088) / 1.0, b = (y - 1.128), r = Math.hypot(a, b * .92); return Math.max(Math.abs(r - .068) - .0195, .05 - z, -(b + .068 + Math.max(0, a) * .6)); } })), ...[-1, 1].map(s => ({ color: '8a6a62', brillo: 1.3, d: C.delante(elipsoide([s * .174, 1.262, .0], [.036, .036, .05]), -.012) }))] },
    { n: 'nariz', color: NARIZ, brillo: .55, peso: 2.5, sinSombra: true, piezas: [pieza('cabeza', elipsoide([0, 1.08, .238], [.036, .024, .02]))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '8f7a70', .011, .036)]),
    { n: 'cuerpo', color: PELO, brillo: 1.6, blando: .03, piezas: [C.tronco(m, torso)], marcas: [{ color: CLARO, brillo: 1.5, d: C.delante(elipsoide([0, .74, .14], [.09, .1, .14]), .02) }] },
    ...dos((l, s) => C.brazo(m, l, s, { r: [.084, .074, .07], color: C.tono(PELO, PELO2, (x, y) => (y - .6) / .2), brillo: 1.6, fin: -.012, junta: 0 })),
    { n: 'chaleco', color: C.tono(GUINDA2, GUINDA, (x, y) => (y - .34) / .2), brillo: 1.85, blando: .025, recorte: libre((x, y, z) => Math.max(z > .01 ? .01 + Math.max(0, y - .5) * .34 - Math.abs(x) : -1, .33 - y, y - .775)), filo: .016, piezas: [C.tronco(m, infla(torso, .022)), ...dos((l, s) => [pieza('pecho', elipsoide([s * .165, .79, 0], [.062, .04, .076]), .03)])],
      marcas: [{ color: TELA, brillo: 1.8, d: (x, y, z) => Math.max(Math.abs(x) - (.03 + Math.max(0, y - .5) * .34), -z) }, { color: GUINDA2, brillo: 1.8, d: (x, y) => y - .368 }, { color: 'd98a9c', brillo: 1.8, d: (x, y) => Math.abs(y - .52 - .018 * Math.sin(Math.atan2(x, .2) * 26)) - .008 }] },
    // Lo suyo: la bolsa de semillas que va sembrando.
    { n: 'bolsa', color: TELA, brillo: 1.4, piezas: [pieza('cadera', elipsoide([.215, .36, .05], [.05, .07, .062])), pieza('cadera', capsula([.2, .42, .05], [.196, .45, .05], .026, .034), .012)], marcas: [{ color: GUINDA2, d: (x, y) => Math.abs(y - .418) - .008 }] },
    ...dos((l, s) => [C.mano(m, l, s, m.rMano, C.tono(PELO, PELO2, (x, y, z) => z * 6))]),
    ...dos((l, s) => C.pierna(m, l, s, .108, .08, PELO, PELO2, { pie: [.09, .058, .13], z: .036 })),
    { n: 'cola', color: PELO, brillo: 1.7, piezas: [pieza('col1', esfera([0, .37, -.2], .05))] },
  ],
};
