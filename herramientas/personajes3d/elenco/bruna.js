/* Bruna, castora de Química: maciza y ancha de hombros. Cara ancha, dos incisivos, mandil verde botella, cola de paleta. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, tornoLiso, toro, dos, libre, corta, infla, ladrillo } = C;
const PELO = '93592f', HOCICO = 'e8caa4', NARIZ = '3a2420', DIENTE = 'fffaf0', COLA = '6b4a38', COLA2 = '4d3428', VERDE = '2f7350', VERDE2 = '24593e', CAMISA = 'f2ead8';
const m = { cadera: .33, cintura: .47, cuello: .7, cuelloZ: 0, quijada: [0, .84, .07], ingle: .084, tobillo: .05, pie: .092,
  hombro: [.148, .655, 0], codo: [.232, .53, -.01], mano: [.292, .405, .035], rMano: .062, oreja: [.142, 1.02, -.02], ceja: [.08, 1.022, .155],
  ojo: { c: [.078, .945, .146], g: [4, 20], r: [.042, .049, .032], iris: 47, pupila: 34, fino: 28, ab: .92 }, cola: [[0, .27, -.14], [0, .2, -.27], [0, .19, -.38]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const B = C.brazalete(m, { r: .046, t: -.036, h: .018, color: '5f3a25', brillo: .2, borde: '7d4e31', engaste: 'e8c36a', piedra: .0165 });      // cuero ancho con remache: es de trabajo
const craneo = funde(.06, elipsoide([0, .93, 0], [.19, .155, .165]), elipsoide([.095, .87, .035], [.1, .085, .105]), elipsoide([-.095, .87, .035], [.1, .085, .105]));
const hocico = funde(.03, elipsoide([.046, .87, .15], [.07, .055, .06]), elipsoide([-.046, .87, .15], [.07, .055, .06]), elipsoide([0, .835, .13], [.07, .042, .055]));
const torso = tornoLiso([[.14, .25], [.162, .275], [.174, .38], [.17, .5], [.145, .61], [.08, .675]], [0, 0, 0], 1, .86, .02), faldon = tornoLiso([[.15, .222], [.172, .238], [.178, .36], [.171, .5], [.145, .61], [.08, .675]], [0, 0, 0], 1, .86, .02);
module.exports = { nombre: 'Bruna', alto: 1.12, anchoTotal: .6, m, J, suela: .05, tope: [2.5, 1.7, 1.5, 1.5],
  ojos: m.ojo, boca: { c: [0, .862, .1], r: [.11, .056, .1], w: .62, y: -.3, curva: .36, omega: .22, h: .75, g: .12 }, pielBoca: ['cabeza'],
  colorOjos: { blanco: 'fff8ea', pupila: '2a1a18', iris: '8a4f25', parpado: '8a522b', filo: '2b1712' },
  brazalete: B.sitio, caracter: { paso: .42, largo: .27, alza: .05, cola: 3, brio: 1.08, mece: 1.25, vaiven: .9 }, dedo: [.7, 1.05],
  gestos: {
    // Saludo resuelto y corto. Su gesto: cuenta hasta tres y enfrenta las palmas: antes y después.
    saluda: [[0, { est: -.02, hi: 3 }], [.12, { est: .02, hi: -4, aDx: .56, aDy: .5, aDz: .36, hl: 5, pl: 3, eD: 10 }], [.34, { fD: 18 }], [.52, { fD: -18 }], [.72, { fD: 0 }], [1, { hi: 0, hl: 0, pl: 0, est: 0, aDx: null, aDy: null, aDz: null, eD: null }]],
    celebra: [[0, { cy: -.026, pi: 5, hi: 5 }], [.14, { cy: .01, pi: -5, hi: -5, aDx: .12, aDy: -.72, aDz: .2, eD: 74, rD: -50 }], [.36, { hi: 8, cy: 0 }], [.54, { hi: -2 }], [.7, { hi: 0 }], [1.4, { pi: 0, eD: null, rD: null, aDx: null, aDy: null, aDz: null }]],
    propio: [[0, { aDx: .34, aDy: -.05, aDz: .72, dD: 1, hi: 4, hg: 6 }], [.36, { aDy: .1 }], [.5, { aDy: -.1, aDx: .42 }], [.72, { aDy: .1 }], [.86, { aDy: -.1, aDx: .5 }], [1.08, { aDy: .1 }], [1.5, { dD: 0, hg: 0, aDx: .22, aDy: -.25, aDz: .78, aIx: -.22, aIy: -.25, aIz: .78, rD: 80, rI: -80 }], [2.2, { hi: 0, rD: null, rI: null, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
  },
  reposo: { son: .5, cx: -.014, cl: 2.4, pl: -3, hl: 4, aIx: -.12, aIy: -.72, aIz: .2, eI: 74, rI: 50, aDx: .42, aDy: -.88, aDz: .16 },
  grupos: [
    ...B.grupos,
    { n: 'cabeza', peso: 1.5, lejos: 1, linea: 24, paso: .0078, color: C.tono(PELO, 'b57442', (x, y, z) => .5 + (y - .95) * 3.2 - Math.abs(x) * 2.4), brillo: 1.6, piezas: [pieza('cabeza', craneo), pieza('cabeza', hocico, .012), ...dos((l, s) => [pieza('ore' + l, elipsoide([s * .15, 1.06, -.02], [.05, .052, .028]), .015), pieza('cabeza', elipsoide([s * .135, .868, .02], [.072, .06, .08]), .05)]), pieza('cabeza', capsula([0, 1.07, .02], [.012, 1.115, .03], .03, .006), .03), pieza('pecho', capsula([0, .64, 0], [0, .78, 0], .095, .1), .04)],
      marcas: [{ color: HOCICO, d: C.delante(funde(.04, elipsoide([.054, .87, .16], [.078, .062, .11]), elipsoide([-.054, .87, .16], [.078, .062, .11]), elipsoide([0, .82, .14], [.085, .05, .1])), .03) }, ...[-1, 1].map(s => ({ color: 'd69c78', brillo: 1.3, d: C.delante(elipsoide([s * .152, 1.062, .01], [.029, .031, .05]), -.012) }))] },
    { n: 'nariz', color: NARIZ, brillo: .5, peso: 2.5, sinSombra: true, piezas: [pieza('cabeza', elipsoide([0, .92, .203], [.036, .022, .019]))] },
    { n: 'dientes', color: DIENTE, brillo: .3, peso: 3, sinSombra: true, paso: .004, piezas: [pieza('cabeza', ladrillo([-.0145, .82, .196], [.0135, .027, .007], .004)), pieza('cabeza', ladrillo([.0145, .82, .196], [.0135, .027, .007], .004))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '4e2c18', .0105, .034)]),
    { n: 'camisa', color: CAMISA, brillo: 1.5, piezas: [C.tronco(m, torso)] },
    // Las mangas van arremangadas: es la que trabaja con las manos.
    // Del puño a los dedos es una sola piel.
    ...dos((l, s) => { const piel = C.tono(PELO, COLA2, (x, y) => (.42 - y) / .08), [manga, puno, ante] = C.brazo(m, l, s, { r: [.066, .06, .056], color: CAMISA, puno: 'dccfb2', piel, vuelta: true, fin: -.1, junta: 0, rp: .047 }); return [manga, puno, C.conMano(ante, C.mano(m, l, s, m.rMano, piel))]; }),
    { n: 'cuello', color: 'dccfb2', brillo: 1.4, piezas: [pieza('pecho', gira(toro([0, .69, .004], .1, .026, [1, 1, 1]), [0, .69, 0], [8, 0, 0]))] },
    { n: 'mandil', color: C.tono(VERDE2, VERDE, (x, y) => (y - .22) / .2), brillo: 1.2, marcas: [{ color: '8fb79a', d: (x, y) => Math.max(Math.abs(y - .252) - .006, -9) }, { color: '8fb79a', d: (x, y, z) => Math.max(Math.abs(y - .594) - .005, Math.abs(x) - .11, .03 - z) }], piezas: [C.tronco(m, corta(infla(faldon, .014), libre((x, y, z) => Math.max(C.smin(y - .468, Math.max(Math.abs(x) - .1 + Math.max(0, y - .5) * .12, y - .608), .02), .03 - z - Math.max(0, .47 - y) * .2)), .01))] },
    ...dos((l, s) => [{ n: 'tirante' + l, color: VERDE, piezas: [pieza('pecho', calco(torso, { bb: [[-.2, .5, -.2], [.2, .72, .2]], d: (x, y, z) => Math.max(Math.abs(x * s - .082) - .019, .56 - y) }, .012, .006))] }, { n: 'boton' + l, color: 'e8c36a', brillo: .5, peso: 2, cerca: true, sinSombra: true, paso: .005, piezas: [pieza('pecho', elipsoide([s * .08, .583, .137], [.013, .013, .008]))] }]),
    { n: 'bolsillo', color: VERDE2, brillo: 1.2, marcas: [{ color: '8fb79a', d: (x, y) => .398 - y }], piezas: [pieza('cadera', calco(infla(faldon, .014), { bb: [[-.09, .3, .05], [.09, .42, .3]], d: (x, y, z) => Math.max(Math.abs(x) - .078, .312 - y, y - .41, -z) }, .013, .012))] },
    // Lo suyo: dos tubos de ensayo en el bolsillo.
    ...[[-.034, 'e39a3c', 7, .03], [.012, '3f8fa8', -5, .016]].map(([x, c, g, a], i) => ({ n: 'tubo' + i, color: 'e4eeec', brillo: .7, peso: 3, paso: .0042, marcas: [{ color: c, brillo: .5, d: (X, y) => y - .415 - a }], piezas: [pieza('cadera', gira(C.funde(.004, capsula([x, .37, .17], [x, .478, .176], .0165, .0165), toro([x, .485, .176], .014, .006)), [x, .37, .17], [0, 0, g]))] })),
    ...dos((l, s) => C.pierna(m, l, s, .084, .05, PELO, '56606a', { pie: [.07, .052, .108], z: .03, bota: { alto: .058, suela: 'd9cdb6' } })),
    { n: 'cola', peso: .75, color: COLA, brillo: .12, piezas: [pieza('col1', capsula([0, .27, -.13], [0, .19, -.25], .052, .045)), pieza('col2', elipsoide([0, .17, -.37], [.125, .026, .18]), .05)], marcas: [{ color: COLA2, cerca: true, d: (x, y, z) => Math.max(Math.min(...[-.12, -.06, 0, .06, .12].map(k => Math.min(Math.abs(z + .37 + k - x * .6), Math.abs(z + .37 + k + x * .6)))) - .0045, z + .24) }] },
  ],
};
