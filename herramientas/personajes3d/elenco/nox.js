/* Nox, cuervo de Álgebra: el más alto y delgado. Pico largo, cresta de tres plumas, impermeable mostaza en campana, patas finas. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, tornoLiso, toro, dos, libre, corta, infla, quita, ladrillo } = C;
const PLUMA = '363a43', PICO = '8b9099', DISCO = 'efe8da', MOSTAZA = 'cda03a', MOSTAZA2 = 'a97f22', PATA = '7a7f88';
const m = { cadera: .46, cintura: .62, cuello: .955, cuelloZ: 0, quijada: [0, 1.075, .1], ingle: .062, tobillo: .05, pie: .07,
  hombro: [.1, .895, 0], codo: [.172, .735, -.02], mano: [.225, .575, .03], rMano: .056, oreja: [0, 1.3, -.02], oreja2: [0, 1.36, -.05], ceja: [.07, 1.244, .13],
  ojo: { c: [.065, 1.158, .121], g: [2, 27], r: [.041, .047, .03], iris: 46, pupila: 31, fino: 28, ab: .96 }, cola: [[0, .44, -.12], [0, .36, -.24], [0, .3, -.32]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const B = C.brazalete(m, { r: .058, t: -.02, h: .0062, color: 'd3d8e0', brillo: .7, piedra: .0155 });      // un solo aro delgado
const craneo = funde(.05, elipsoide([0, 1.15, 0], [.156, .15, .15]), capsula([0, 1.12, .1], [0, 1.115, .15], .062, .045)), abrigo = tornoLiso([[.17, .3], [.186, .31], [.168, .45], [.14, .62], [.118, .78], [.095, .89], [.06, .94]], [0, 0, 0], 1, .88, .016);
const cresta = (g, y, L, r) => { const a = [0, 1.27, -.01 - g * .03], b = [0, 1.27 + L * Math.cos(g), -.01 - g * .03 - L * Math.sin(g)]; return capsula(a, b, r, .007); };
module.exports = { nombre: 'Nox', alto: 1.4, anchoTotal: .46, m, J, suela: .05, tope: [2.5, 1.7, 1.5, 1.5],
  ojos: m.ojo, boca: { c: [0, 1.1, .1], r: [.05, .05, .1], w: 0, y: 0, curva: 0, h: 0, g: .1 },
  colorOjos: { blanco: 'fdf6e6', pupila: '20202a', iris: '5c7f9c', parpado: 'd8cfbe', filo: '1b1c22' },
  brazalete: B.sitio, caracter: { lleva: 'ID', paso: .5, largo: .34, alza: .06, cola: 3, brio: .9, mece: .6, vaiven: .5, braceo: .45, punta: 6 }, dedo: [.85, 1.12],
  gestos: {
    // Saludo breve: el ala apenas se abre. Su gesto: un arco corto entre dos formas equivalentes, y encuadra la condición con las dos alas.
    saluda: [[0, { hi: 5 }], [.2, { hi: -2, aDx: .66, aDy: -.12, aDz: .5, rD: 40, hl: -5 }], [.85, { hi: 0, hl: 0, rD: null, aDx: null, aDy: null, aDz: null }]],
    celebra: [[0, { hi: 8, pi: 4 }], [.2, { hi: -4, pi: -2, aDx: .3, aDy: -.1, aDz: .66, dD: 1, est: .015 }], [.45, { hi: 5, est: 0 }], [.62, { hi: 0 }], [1.2, { pi: 0, dD: null, aDx: null, aDy: null, aDz: null }]],
    hito: [[0, { cy: -.03, pi: 8, hi: 8, est: -.05 }], [.2, { cy: .01, pi: -5, hi: -8, est: .06, aDx: .86, aDy: .12, aDz: .3, aIx: -.86, aIy: .12, aIz: .3 }], [.42, { aDy: .3, aIy: .3 }], [.6, { aDy: .12, aIy: .12, est: 0 }], [1.4, { cy: 0, pi: 0, hi: 0, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
    propio: [[0, { aDx: -.2, aDy: -.1, aDz: .82, dD: 1, hg: -14 }], [.4, { aDx: 0, aDy: .22 }], [.58, { aDx: .3, aDy: .34, hg: 0 }], [.76, { aDx: .58, aDy: .18 }], [.92, { aDx: .72, aDy: -.12, hg: 14 }], [1.5, { dD: 0, hg: 0, aDx: .34, aDy: -.05, aDz: .8, aIx: -.34, aIy: -.05, aIz: .8, rD: -60, rI: 60 }], [2.2, { rD: null, rI: null, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
  },
  reposo: { son: 0, cl: 0, pi: -2, hi: 3, hl: 3, aDx: -.13, aDy: -.84, aDz: -.4, aIx: .13, aIy: -.84, aIz: -.4, eD: 30, eI: 30 },
  grupos: [
    ...B.grupos,
    { n: 'cabeza', peso: 1.5, lejos: 1, linea: 24, paso: .0078, color: C.tono(PLUMA, '55627a', (x, y, z) => (y - 1.14) * 4 - z * 1.2), brillo: 1.25, piezas: [pieza('cabeza', craneo), pieza('pecho', capsula([0, .9, 0], [0, .97, 0], .082, .082), .02), pieza('cabeza', capsula([0, 1.0, 0], [0, 1.08, 0], .082, .09), .03),
      ...[['cabeza', 0, .15, .034], ['oreI', -.6, .12, .028], ['oreD', .55, .125, .028]].map(([h, g, L, r]) => pieza(h, tubo(curva([[Math.sin(g) * .05, 1.265, .02, r], [Math.sin(g) * .1, 1.265 + L * .6, .0, r * .8], [Math.sin(g) * .17, 1.265 + L * (1 - Math.abs(g) * .25), -.06, .005]], 4)), .012))],
      marcas: [-1, 1].map(s => ({ color: DISCO, brillo: 1.2, d: C.delante(elipsoide([s * .07, 1.16, .13], [.062, .069, .1]), .03) })) },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, 'c3c7d1', .0095, .032)]),
    { n: 'pico', color: PICO, brillo: .45, peso: 1.4, marcas: [{ color: '5d626d', brillo: .5, d: (x, y, z) => .272 - z }], piezas: [pieza('cabeza', quita(tubo(curva([[0, 1.118, .1, .058], [0, 1.124, .19, .05], [0, 1.107, .28, .032], [0, 1.066, .345, .009]], 5)), libre((x, y, z) => y - (1.102 - (z - .12) * .12)), .004))] },
    { n: 'picoBajo', color: '767b85', brillo: .35, peso: 1.4, piezas: [pieza('quijada', corta(tubo(curva([[0, 1.1, .1, .046], [0, 1.094, .18, .035], [0, 1.077, .285, .011]], 5)), libre((x, y, z) => y - (1.099 - (z - .12) * .12)), .004))] },
    // Impermeable en campana, con caída en ondas desde el pecho.
    { n: 'abrigo', color: C.tono('b98d2b', MOSTAZA, (x, y) => (y - .32) / .28), brillo: .1, marcas: [{ color: MOSTAZA2, d: (x, y) => y - .338 }, { color: MOSTAZA2, d: (x, y, z) => Math.max(Math.abs(x - .012) - .0045, .03 - z) }], piezas: [C.tronco(m, { bb: [[-.24, .26, -.22], [.24, 1, .22]], d: (x, y, z) => { const k = Math.max(0, Math.min(1, (.68 - y) / .34)), a = Math.atan2(x, z); return abrigo.d(x, y, z) - k * k * .011 * Math.cos(a * 7); } })] },
    ...[.5, .62, .74].map((y, i) => ({ n: 'boton' + i, color: '5a4322', brillo: .45, peso: 2, cerca: true, sinSombra: true, paso: .005, piezas: [pieza(y > .62 ? 'pecho' : 'cadera', capsula([.022, y, .156 - i * .014], [.054, y, .15 - i * .014], .0095, .0095))] })),
    { n: 'capucha', color: MOSTAZA2, brillo: .1, piezas: [pieza('pecho', gira(toro([0, .945, -.012], .088, .036, [1.05, 1, 1.05]), [0, .945, 0], [14, 0, 0])), pieza('pecho', elipsoide([0, .915, -.105], [.1, .085, .055]), .04)] },
    ...dos((l, s) => [...C.brazo(m, l, s, { r: [.054, .054, .058], color: MOSTAZA, brillo: .1, puno: MOSTAZA2, rp: .058, junta: 1 }), C.ala(m, l, s, m.rMano, PLUMA)]),
    // Lo suyo: el morral de los cuadernos, cruzado al pecho.
    { n: 'tirante', paso: .006, color: '5b4636', brillo: .15, piezas: [C.tronco(m, calco(infla(abrigo, .006), { bb: [[-.2, .5, -.2], [.2, .94, .2]], d: (x, y, z) => Math.max(Math.abs((x + .13) * .78 - (y - .55) * .62) * 1 - .016, .53 - y, y - .925) }, .009, .005))] },
    { n: 'morral', color: '7a5c42', brillo: .15, marcas: [{ color: '5b4636', brillo: .15, d: (x, y, z) => .462 - y + Math.abs(z - .01) * .28 }], piezas: [pieza('cadera', gira(ladrillo([-.2, .455, .015], [.034, .072, .092], .02), [-.2, .5, 0], [0, 6, -7]))] },
    { n: 'hojas', color: 'f3ead6', peso: 1.4, cerca: true, piezas: [pieza('cadera', gira(ladrillo([-.198, .52, .02], [.013, .03, .068], .004), [-.2, .5, 0], [6, 6, -7]))] },
    ...dos((l, s) => C.pata(m, l, s, .021, PATA, { muslo: .042, largo: .11 })),
    { n: 'cola', color: PLUMA, brillo: 1.25, piezas: [-1, 0, 1].map(k => pieza(k ? 'col1' : 'col2', gira(elipsoide([k * .04, .355, -.23], [.034, .016, .16]), [0, .42, -.12], [-32, k * 9, 0]), .008)) },
  ],
};
