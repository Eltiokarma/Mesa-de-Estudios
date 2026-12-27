/* Neri, nutria de Geometría: larga y flexible, de piernas cortas. Cabeza chata, máscara crema, chaleco terracota abierto, cola gruesa que toca el piso. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla, quita } = C;
const PELO = '826349', CREMA = 'f4e7cd', OSCURO = '5f4938', CHALECO = 'bd6140', CHALECO2 = 'a84e2d', NARIZ = '3a2a28';
const m = { cadera: .32, cintura: .52, cuello: .83, cuelloZ: .005, quijada: [0, .96, .07], ingle: .068, tobillo: .05, pie: .078,
  hombro: [.112, .765, 0], codo: [.19, .635, -.01], mano: [.245, .505, .035], rMano: .056, oreja: [.166, 1.04, -.01], ceja: [.076, 1.122, .142],
  ojo: { c: [.073, 1.054, .139], g: [6, 21], r: [.041, .048, .031], iris: 47, pupila: 34, ab: .94 }, cola: [[0, .3, -.1], [0, .15, -.24], [0, .06, -.42]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.05, elipsoide([0, 1.03, 0], [.182, .125, .158]), elipsoide([0, .985, .05], [.15, .085, .12]));
const hocico = funde(.026, elipsoide([.04, .985, .152], [.058, .043, .05]), elipsoide([-.04, .985, .152], [.058, .043, .05]), elipsoide([0, .955, .13], [.05, .033, .045]));
const cuello = capsula([0, .77, 0], [0, .92, 0], .105, .115), piel = funde(.04, craneo, cuello);
const torso = torno([[.1, .235], [.128, .27], [.14, .34], [.122, .46], [.108, .58], [.1, .7], [.066, .81]], [0, 0, 0], 1, .88, .02);
module.exports = { nombre: 'Neri', alto: 1.17, anchoTotal: .48, m, J, suela: .05,
  ojos: m.ojo, boca: { c: [0, .977, .1], r: [.09, .045, .1], w: .7, y: -.28, curva: .42, omega: .26, h: .85, g: .13 }, pielBoca: ['cabeza'],
  colorOjos: { blanco: 'fffaf0', pupila: '2a1f1c', iris: '7a5530', parpado: 'e3d3b5', filo: '3a2a22' },
  caracter: { paso: .38, largo: .27, alza: .055, cola: 9, brio: 1.15, mece: 1.1, vaiven: 1.25, braceo: 1.2 }, dedo: [.72, 1.08],
  gestos: {
    // Su gesto: gira una mano alrededor de un centro, traslada las dos con la misma separación y se aparta para que se vea.
    saluda: [[0, { cx: -.016, cl: -3, pl: 4, hl: 5 }], [.14, { cx: .014, cl: 3, pl: -5, hl: 9, aDx: .62, aDy: .5, aDz: .3, eD: 10, qg: 16 }], [.3, { fD: 22 }], [.46, { fD: -22 }], [.62, { fD: 22 }], [.78, { fD: -14, qg: -10 }], [1.1, { cx: 0, cl: 0, pl: 0, hl: 0, qg: 0, fD: null, eD: null, aDx: null, aDy: null, aDz: null }]],
    propio: [[0, { aDx: .3, aDy: .16, aDz: .76, hg: 5, cx: -.01 }], [.2, { aDx: .56, aDy: -.02 }], [.36, { aDx: .42, aDy: -.32 }], [.52, { aDx: .08, aDy: -.34 }], [.68, { aDx: -.04, aDy: -.04 }], [.84, { aDx: .2, aDy: .18 }], [1.05, { aDx: .06, aDy: -.2, aDz: .8, aIx: -.5, aIy: -.2, aIz: .8, rD: -40, rI: 40, pg: -14, hg: -6 }], [1.45, { aDx: .5, aIx: -.06, pg: 14, hg: 8, cx: .014 }], [2.1, { cx: 0, pg: 0, hg: 0, rD: null, rI: null, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
  },
  reposo: { son: .6, cx: .01, cl: -2.4, pl: 3.4, hl: -5, qa: -4, aDx: -.22, aDy: -.42, aDz: .58, aIx: .22, aIy: -.46, aIz: .58, rD: 30, rI: -30, fD: 14, fI: 14 },
  grupos: [
    { n: 'cabeza', color: C.tono('74563f', '9a7859', (x, y, z) => (y - .98) * 4 - Math.abs(x)), brillo: 1.6, piezas: [pieza('cabeza', craneo), pieza('cabeza', hocico, .014), pieza('cabeza', capsula([0, 1.14, .02], [-.016, 1.185, .03], .028, .006), .03), ...dos((l, s) => [pieza('ore' + l, elipsoide([s * .172, 1.066, -.015], [.032, .036, .022]), .012)]), pieza('pecho', capsula([0, .77, 0], [0, .92, 0], .1, .108), .04)],
      marcas: [{ color: CREMA, brillo: 1.4, d: C.delante(funde(.03, elipsoide([.068, 1.03, .16], [.088, .076, .16]), elipsoide([-.068, 1.03, .16], [.088, .076, .16]), elipsoide([0, .95, .13], [.13, .07, .16]), capsula([0, .76, .12], [0, .95, .14], .078, .09)), .02) }, { color: 'fffaf0', brillo: 1.3, d: C.delante(funde(.02, elipsoide([.046, .982, .19], [.062, .042, .07]), elipsoide([-.046, .982, .19], [.062, .042, .07])), .1) }, ...[-1, 1].map(s => ({ color: '5b4433', cerca: true, d: C.delante(elipsoide([s * .176, 1.066, .01], [.016, .02, .04]), -.012) }))] },
    { n: 'nariz', color: NARIZ, brillo: .5, peso: 2.5, sinSombra: true, piezas: [pieza('cabeza', elipsoide([0, 1.02, .196], [.039, .022, .019]))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '4a3527', .0095, .032)]),
    { n: 'cuerpo', color: PELO, brillo: 1.6, blando: .03, piezas: [C.tronco(m, torso)], marcas: [{ color: CREMA, brillo: 1.5, d: C.delante(funde(.05, elipsoide([0, .4, .12], [.09, .15, .2]), elipsoide([0, .66, .12], [.08, .24, .2])), .0) }] },
    ...dos((l, s) => C.brazo(m, l, s, { r: [.05, .044, .04], color: C.tono(PELO, OSCURO, (x, y) => (.6 - y) / .12), brillo: 1.6, fin: -.012, junta: 0 })),
    // Chaleco abierto con vuelta clara, más grueso que el pelo.
    { n: 'chaleco', color: CHALECO, brillo: 1.35, blando: .025, recorte: libre((x, y, z) => Math.max(z > .01 ? .056 + (y > .6 ? (y - .6) * .12 : 0) + Math.max(0, .5 - y) * .3 - Math.abs(x) : -1, .4 - y, y - .79)), filo: .016, piezas: [C.tronco(m, infla(torso, .02)), ...dos((l, s) => [pieza('pecho', elipsoide([s * .106, .77, 0], [.05, .036, .058]), .03)])],
      marcas: [{ color: 'e0b27c', brillo: 1.6, d: (x, y, z) => Math.max(Math.abs(x) - (.074 + (y > .6 ? (y - .6) * .12 : 0) + Math.max(0, .5 - y) * .3), -z) }, { color: CHALECO2, brillo: 1.35, d: (x, y) => y - .428 }] },
    // Lo suyo: la escuadra de madera, colgada al costado.
    ...[{ n: 'escuadra', color: 'dcae5e', brillo: .2, peso: 1.6, paso: .0065, piezas: [pieza('cadera', gira({ bb: [[.14, .2, -.12], [.2, .46, .15]], d: (x, y, z) => { const t = (a, b) => Math.max(-(b - .225), -(a + .085), (a + .085 + b - .225) * .707 - .155), e = t(z, y), i = Math.max(-(y - .252), -(z + .058), (z + .058 + y - .252) * .707 - .1); return Math.max(e, -i, Math.abs(x - .172) - .007) - .003; } }, [.172, .4, 0], [0, 0, 5]))], marcas: [.25, .28, .31, .34, .37].map(y0 => ({ color: '7a5426', cerca: true, brillo: 0, d: (x, y, z) => Math.max(Math.abs(y - y0) - .0028, z + .068) })) },
    { n: 'cordon', color: CHALECO2, cerca: true, piezas: [pieza('cadera', capsula([.136, .49, -.045], [.163, .425, -.066], .006, .006))] }].map(g => C.mueve(g, [0, 0, 0], [0, -42, 0])),
    ...dos((l, s) => [C.mano(m, l, s, m.rMano, OSCURO)]),
    ...dos((l, s) => C.pierna(m, l, s, .072, .052, C.tono(OSCURO, PELO, (x, y) => (y - .07) / .12), OSCURO, { pie: [.066, .046, .108], z: .032 })),
    { n: 'cola', color: C.tono(PELO, OSCURO, (x, y, z) => (-.2 - z) / .35), brillo: 1.6, blando: .04, piezas: [pieza((x, y, z) => { const a = 1 / (1 + Math.exp((z + .24) / .025)), b = 1 / (1 + Math.exp((z + .42) / .025)); return { col1: 1 - a, col2: a * (1 - b), col3: a * b }; }, tubo(curva([[0, .3, -.06, .085], [0, .2, -.17, .078], [0, .09, -.3, .06], [0, .048, -.46, .038], [0, .04, -.6, .015]], 5)))] },
  ],
  sueltas: nv => (nv > 1 ? [] : C.dos((l, s) => [[1.0, 10], [.978, -4]].map(([y, g]) => C.tira([0, .5, 1].map(t => [s * (.085 + .1 * t), y + Math.tan(g * C.G) * .1 * t - .012 * t * t, .182 - .05 * t]), .005, 'cabeza', '6b5442')))),
};
