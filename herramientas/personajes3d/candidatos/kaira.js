/* Kaira, candidata para Biología: rana gigante del Titicaca. Cabeza ancha y chata, ojos encima, boca de lado a lado y la piel en pliegues, porque
   por ella respira. Por eso va con el pecho y los brazos al aire; de la cintura para abajo, pantalón de vadear con tirantes. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, libre, corta, infla, quita, ladrillo } = C;
const PIEL = '8c7a48', PIEL2 = 'a89557', MANCHA = '5f5434', CLARA = 'f0d69a', LAGO = '1f7f86', LAGO2 = '17636b', HEBILLA = 'e9b44c';
const m = { cadera: .31, cintura: .44, cuello: .685, cuelloZ: .01, quijada: [0, .8, .06], ingle: .088, tobillo: .05, pie: .1,
  hombro: [.142, .615, 0], codo: [.232, .49, -.005], mano: [.292, .365, .04], rMano: .062, oreja: [.16, .93, -.02], ceja: [.112, 1.022, .1],
  ojo: { c: [.112, .968, .078], g: [6, 17], r: [.047, .053, .036], iris: 50, pupila: 32, ab: .93 }, cola: [[0, .27, -.14], [0, .25, -.17], [0, .24, -.19]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.045, elipsoide([0, .87, -.005], [.192, .098, .155]), elipsoide([0, .82, .03], [.208, .07, .152]), elipsoide([.112, .97, .03], [.076, .08, .07]), elipsoide([-.112, .97, .03], [.076, .08, .07]));
// Los pliegues: rodetes flojos de piel, cada uno a su manera.
const rodete = (y, R, r, n, a, f) => ({ bb: [[-R - r - .03, y - r - .03, -R - r - .03], [R + r + .03, y + r + .03, R + r + .03]], d: (x, Y, z) => { const t = Math.atan2(x, z), o = 1 + a * Math.cos(t * n + f); return (Math.hypot(Math.hypot(x, z / .9) - R * o, (Y - y - .012 * Math.cos(t * n + f + 1)) * .82) - r * (.92 + .16 * Math.cos(t * n + f))) * .8; } });
const torso = torno([[.146, .24], [.176, .28], [.186, .37], [.168, .49], [.138, .59], [.09, .655]], [0, 0, 0], 1, .88, .02), pantalon = torno([[.15, .222], [.182, .245], [.192, .36], [.18, .47], [.158, .55], [.1, .64]], [0, 0, 0], 1, .88, .02);
const PUNTOS = [[-.13, .925, -.06, .04], [.02, .965, -.05, .034], [.15, .905, -.05, .036], [.03, .9, -.15, .042], [-.07, .87, -.15, .03], [.185, .85, .0, .026], [-.2, .84, .0, .026]];
// Lo que se ve de lejos: un pañuelo coral amarrado arriba, con el lazo entre los ojos. Con la pulsera de cuentas del lago mueve la pizarra.
const CORAL = 'ea6a50', CORAL2 = 'c94f3b', LUNAR = 'ffe9c9', B = C.brazalete(m, { r: .041, t: -.03, cuentas: 12, h: .0125, color: '2aa7a4', brillo: .7, piedra: .017 });
const ala = s => gira(quita(elipsoide([s * .074, 1.034, .012], [.078, .056, .03]), elipsoide([s * .088, 1.034, .046], [.05, .034, .02]), .006), [s * .012, 1.027, .012], [0, 0, s * 16]), cabo = s => gira(elipsoide([s * .03, .974, .054], [.021, .046, .013]), [0, 1.002, .044], [0, 0, s * 34]);
module.exports = { brazalete: B.sitio, nombre: 'Kaira', alto: 1.05, anchoTotal: .6, m, J, suela: .05,
  ojos: m.ojo, boca: { c: [0, .845, .03], r: [.186, .07, .14], w: .78, y: -.16, curva: .36, omega: 0, h: .66, g: .1 }, pielBoca: ['cabeza'],
  colorOjos: { blanco: 'fff6de', pupila: '241c18', iris: 'd08a2c', parpado: '9a8850', filo: '3a3018' },
  caracter: { paso: .4, largo: .25, alza: .07, cola: 0, brio: 1.05, mece: 1.2, vaiven: 1, braceo: .9 }, dedo: [.72, 1.08],
  gestos: {
    // Saluda con la mano abierta y rebota un poco. Su gesto: las manos forman una bolsa que se llena, se detiene y se vacía.
    saluda: [[0, { cy: -.03, pi: 4 }], [.16, { cy: .02, pi: -3, aDx: .66, aDy: .52, aDz: .3, hl: 7, eD: 8 }], [.34, { cy: 0, fD: 20 }], [.52, { fD: -20 }], [.7, { fD: 16 }], [1.1, { pi: 0, hl: 0, fD: null, aDx: null, aDy: null, aDz: null, eD: null }]],
    celebra: [[0, { cy: -.05, pi: 7, hi: 4 }], [.16, { cy: .05, pi: -5, hi: -6, aDx: .7, aDy: .5, aDz: .3, aIx: -.7, aIy: .5, aIz: .3 }], [.36, { cy: -.015 }], [.5, { cy: 0, hi: 0 }], [1.2, { pi: 0, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
    propio: [[0, { aDx: .08, aDy: -.3, aDz: .8, aIx: -.08, aIy: -.3, aIz: .8, rD: 80, rI: -80, hi: 5 }], [.55, { aDx: .46, aIx: -.46, aDy: -.16, aIy: -.16, est: .03, hi: -3 }], [.95, { aDx: .44, aIx: -.44 }], [1.5, { aDx: .06, aIx: -.06, aDy: -.36, aIy: -.36, est: -.02, hi: 6 }], [2.2, { est: 0, hi: 0, rD: null, rI: null, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
  },
  reposo: { son: .75, cx: -.008, cl: 1.6, pl: -2, hl: 5, hi: -2, aDx: .42, aDy: -.86, aDz: .2, aIx: .1, aIy: -.5, aIz: .6, rI: -34, eI: 20 },
  grupos: [
    { n: 'cabeza', color: C.tono(PIEL, PIEL2, (x, y, z) => .3 + (y - .87) * 4 + z * 1.6), brillo: .55, piezas: [pieza('cabeza', craneo), pieza('cabeza', elipsoide([0, .785, .02], [.165, .05, .125]), .04), pieza('pecho', capsula([0, .62, 0], [0, .74, .005], .12, .128), .03)],
      marcas: [{ color: CLARA, brillo: .6, d: (x, y, z) => Math.max(y - (.829 + Math.max(0, .1 - z) * .55 + Math.abs(x) * .07), -.02 - z) }, ...PUNTOS.map(([x, y, z, r], i) => ({ color: MANCHA, brillo: .5, cerca: true, d: esfera([x, y, z], r * 1.9).d })).map((q, i) => ({ ...q, d: (x, y, z) => { const [a, b, c, r] = PUNTOS[i], k = Math.hypot(x - a, (y - b) * .7, z - c); return k - r; } }))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '4d4327', .0095, .036), { n: 'nariz' + l, color: '4d4327', peso: 2, cerca: true, sinSombra: true, paso: .004, piezas: [pieza('cabeza', elipsoide([s * .024, .902, .147], [.0085, .006, .006]))] }]),
    // La piel que le sobra: cuello, hombros y antebrazos.
    { n: 'pliegues', color: C.tono(PIEL, PIEL2, (x, y, z) => .4 + z * 3), brillo: .55, piezas: [pieza('pecho', rodete(.712, .152, .034, 5, .05, .6)), pieza('pecho', rodete(.655, .158, .032, 6, .05, 2), .012)], marcas: [{ color: 'e2c583', brillo: .6, d: (x, y, z) => Math.max(.085 - z, Math.abs(x) - .1) }] },
    { n: 'cuerpo', color: C.tono(PIEL, PIEL2, (x, y, z) => .4 + z * 2), brillo: .55, blando: .03, piezas: [C.tronco(m, torso)], marcas: [{ color: CLARA, brillo: .6, d: C.delante(elipsoide([0, .47, .14], [.13, .25, .16]), .02) }] },
    ...dos((l, s) => C.brazo(m, l, s, { r: [.06, .052, .05], color: C.tono(PIEL, PIEL2, (x, y, z) => .5 + z * 6), brillo: .55, fin: -.012, junta: 0 })),
    ...dos((l, s) => [{ n: 'vuelo' + l, color: PIEL2, brillo: .55, brazo: l, piezas: [pieza('ant' + l, elipsoide([s * .262, .4, .0], [.052, .034, .062])), pieza('ant' + l, elipsoide([s * .245, .45, -.01], [.05, .034, .062]), .012)] }]),
    { n: 'panuelo', color: CORAL, brillo: .35, piezas: [pieza('cabeza', calco(craneo, { bb: [[-.24, .84, -.22], [.24, 1.08, .2]], d: (x, y, z) => Math.max(Math.abs(z + .035 + (y - .96) * .25) - .026, .885 - y) }, .013, .006))], marcas: [{ color: LUNAR, cerca: true, d: (x, y, z) => Math.abs(z + .035 + (y - .96) * .25) - .006 }] },
    { n: 'lazo', color: C.tono(CORAL2, CORAL, (x, y, z) => (Math.abs(x) - .012) / .05), brillo: .35, peso: 2, paso: .0066, piezas: [pieza('cabeza', funde(.008, ala(1), ala(-1), cabo(1), cabo(-1)))] },
    { n: 'nudo', color: LUNAR, brillo: .35, peso: 2, piezas: [pieza('cabeza', elipsoide([0, 1.022, .028], [.024, .03, .03]))] }, ...B.grupos,
    // Pantalón de vadear: pechera, dos tirantes y botas de una sola pieza.
    { n: 'vadeador', color: C.tono(LAGO2, LAGO, (x, y) => (y - .24) / .2), brillo: .3, piezas: [C.tronco(m, corta(infla(pantalon, .012), libre((x, y, z) => Math.max(C.smin(y - .452 - Math.max(0, -z) * .12, Math.max(Math.abs(x) - .098 + Math.max(0, y - .5) * .15, y - .588, .02 - z), .022), -9)), .01))], marcas: [{ color: '8fd0cb', d: (x, y, z) => Math.max(Math.abs(y - .566) - .0052, Math.abs(x) - .12, .03 - z) }, { color: '8fd0cb', d: (x, y, z) => Math.max(Math.abs(y - .44) - .0045, z - .06) }] },
    ...dos((l, s) => [{ n: 'tirante' + l, color: LAGO2, piezas: [pieza('pecho', calco(torso, { bb: [[-.22, .43, -.24], [.22, .72, .24]], d: (x, y, z) => Math.max(Math.abs(x * s - .08 - Math.max(0, -z) * -.12) - .0165, .44 - y) }, .014, .006))] }, { n: 'boton' + l, color: HEBILLA, brillo: .6, peso: 2, cerca: true, sinSombra: true, paso: .005, piezas: [pieza('pecho', elipsoide([s * .078, .574, .146], [.0145, .0145, .009]))] }]),
    // Lo suyo: un frasco con agua del lago, en el bolsillo del costado.
    ...[{ n: 'frasco', color: 'e2f1ef', brillo: .8, peso: 1.7, paso: .006, marcas: [{ color: '4fb0ba', brillo: .7, d: (x, y) => y - .414 }, { color: HEBILLA, brillo: .5, d: (x, y) => .441 - y }], piezas: [pieza('cadera', gira(C.funde(.006, capsula([.03, .34, .185], [.03, .412, .185], .036, .036), ladrillo([.03, .45, .185], [.028, .013, .028], .008)), [.03, .38, .19], [0, 0, -5]))] },
    { n: 'bolsillo', color: LAGO2, brillo: .3, piezas: [pieza('cadera', gira(ladrillo([.03, .335, .197], [.058, .044, .028], .018), [.03, .335, .197], [0, 0, 0]))], marcas: [{ color: '8fd0cb', d: (x, y) => .368 - y }] }],
    ...dos((l, s) => [C.mano(m, l, s, m.rMano, C.tono(PIEL, PIEL2, (x, y, z) => z * 9), { brillo: .55 })]),
    ...dos((l, s) => C.pierna(m, l, s, .088, .068, C.tono(LAGO2, LAGO, (x, y) => (y - .1) / .14), LAGO2, { pie: [.078, .054, .112], z: .034, brillo: .3, bota: { alto: .05, suela: 'e8dcc0' } })),
  ],
  // Pestañas en la esquina de afuera, prendidas del párpado.
  sueltas: nv => (nv > 1 ? [] : C.dos((l, s) => [[2, .03], [24, .034], [46, .03]].map(([g, largo]) => { const o = m.ojo, a = g * C.G, p = [s * (o.c[0] + o.r[0] * 1.03 * Math.cos(a)), o.c[1] + o.r[1] * 1.14 * Math.sin(a), o.c[2] + .014]; return C.tira([0, .5, 1].map(t => [p[0] + s * largo * t * Math.cos(a), p[1] + largo * (t * Math.sin(a) + .45 * t * t), p[2] - .006 * t]), .014, 'sup' + l, '241a12'); }))),
};
