/* Faro, zorro de Razonamiento matemático: cabeza en triángulo, orejas grandes de punta oscura y la cola más grande del grupo. Chaqueta pizarra, cuello alto crema. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, tornoLiso, toro, dos, libre, corta, infla, quita } = C;
const PELO = 'c46f37', CREMA = 'f7e9cf', OSCURO = '46312f', CHAQ = '566b80', CHAQ2 = '445668', NARIZ = '2c2022';
const m = { cadera: .37, cintura: .52, cuello: .765, cuelloZ: 0, quijada: [0, .88, .08], ingle: .068, tobillo: .05, pie: .075,
  hombro: [.122, .715, 0], codo: [.202, .585, -.01], mano: [.26, .455, .035], rMano: .056, oreja: [.1, 1.08, -.01], oreja2: [.125, 1.18, -.01], ceja: [.074, 1.062, .136],
  ojo: { c: [.073, .985, .133], g: [8, 25], r: [.04, .046, .031], iris: 47, pupila: 32, fino: 28, ab: .9 }, cola: [[0, .37, -.1], [0, .33, -.27], [0, .46, -.45]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const B = C.brazalete(m, { r: .0475, t: -.02, bandas: [[-.0098, .0044], [0, .0044], [.0098, .0044]], color: 'cf5a3c', brillo: 1.3, piedra: .0155 });      // tres vueltas de cordón
const craneo = funde(.05, elipsoide([0, .985, 0], [.168, .145, .15]), capsula([.08, .945, .02], [.185, .912, .0], .07, .016), capsula([-.08, .945, .02], [-.185, .912, .0], .07, .016), capsula([0, .94, .08], [0, .918, .225], .078, .03));
const oreja = s => C.punta([s * .096, 1.07, -.01], [s * .138, 1.275, -.015], .078, 2.1), or = { '-1': oreja(-1), 1: oreja(1) };
const torso = tornoLiso([[.12, .33], [.142, .35], [.147, .44], [.14, .56], [.12, .66], [.075, .735]], [0, 0, 0], 1, .87, .02);
const rabo = tubo(curva([[0, .37, -.06, .035], [0, .32, -.19, .06], [0, .33, -.34, .095], [0, .47, -.47, .112], [0, .66, -.52, .092], [0, .82, -.49, .05], [0, .9, -.45, .014]], 6)), pesoCola = (x, y, z) => { const a = 1 / (1 + Math.exp((z + .26) / .025)), b = 1 / (1 + Math.exp((.47 - y) / .03)); return { col1: 1 - a, col2: a * (1 - b), col3: a * b }; };
module.exports = { nombre: 'Faro', alto: 1.28, anchoTotal: .5, m, J, suela: .05, tope: [2.5, 1.7, 1.5, 1.5],
  ojos: m.ojo, boca: { c: [0, .918, .1], r: [.07, .045, .13], w: .82, y: -.42, curva: .42, omega: .12, h: .75, g: .12 }, pielBoca: ['cabeza'],
  colorOjos: { blanco: 'fffaf0', pupila: '2c1d1a', iris: '6f8a4a', parpado: 'b9652f', filo: '35201c' },
  brazalete: B.sitio, caracter: { paso: .38, largo: .31, alza: .06, cola: 12, brio: 1.12, mece: .9, vaiven: 1.15 }, dedo: [.72, 1.08],
  gestos: {
    // Saludo abierto, con el cuerpo entero. Su gesto: dos palmas como dos caminos, descarta uno y cierra las manos.
    saluda: [[0, { cx: -.014, pl: 3, est: -.025, qg: 14 }], [.14, { cx: .012, pl: -4, hl: 9, est: .03, aDx: .72, aDy: .56, aDz: .2, fD: 16, eD: 14, qg: -14 }], [.36, { fD: -18, est: 0 }], [.54, { fD: 16 }], [.72, { fD: -10 }], [.95, { qg: 0, cx: 0, pl: 0, hl: 0, fD: null, aDx: null, aDy: null, aDz: null, eD: null }]],
    celebra: [[0, { cy: -.024, pi: 5, hi: 6, aDx: .3, aDy: -.6, aDz: .5 }], [.14, { cy: .012, pi: -5, hi: -6, aDx: .24, aDy: .12, aDz: .62, rD: -30, qg: 20 }], [.32, { aDy: -.12, cy: -.006 }], [.5, { hi: 0, qg: -10 }], [1.2, { aDx: null, aDy: null, aDz: null, rD: null, pi: 0, cy: 0, qg: 0 }]],
    hito: [[0, { cy: -.045, pi: 9, hi: 7, est: -.07, aDx: .2, aDy: -.3, aDz: .6, aIx: -.2, aIy: -.3, aIz: .6 }], [.16, { cy: .02, pi: -9, hi: -8, est: .07, aDx: .9, aDy: .3, aDz: .25, aIx: -.9, aIy: .3, aIz: .25, rD: 60, rI: -60, qg: 24 }], [.55, { est: 0, cy: 0, pi: -4, qg: -14 }], [1.4, { pi: 0, hi: 0, qg: 0, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null, rD: null, rI: null }]],
    propio: [[0, { aDx: .6, aDy: -.28, aDz: .6, aIx: -.6, aIy: -.28, aIz: .6, rD: 85, rI: -85, hl: 5 }], [.45, { hg: -16, aIy: -.14 }], [.85, { hg: 16, aIy: -.28, aDy: -.14 }], [1.3, { hg: -8, aIx: null, aIy: null, aIz: null, rI: 0, aDy: -.28 }], [1.75, { hg: 0, hl: 0, hi: 6, rD: 30, rI: -30, aDx: -.1, aDy: -.4, aDz: .74, aIx: .1, aIy: -.4, aIz: .74 }], [2.4, { hi: 0, rD: null, rI: null, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
  },
  reposo: { son: .7, lad: .25, qg: -16, cx: .014, cl: -3, pl: 4.5, pg: -7, hg: 5, hl: -5, aDx: .5, aDy: -.8, aDz: .1, eD: 14, aIx: .12, aIy: -.36, aIz: .5, rI: -20, eI: 22 },
  grupos: [
    ...B.grupos,
    { n: 'cabeza', peso: 1.5, lejos: 1, linea: 24, paso: .0078, color: C.tono('b8622c', 'd98545', (x, y, z) => (y - .95) * 4 + z), brillo: 1.6, piezas: [pieza('cabeza', craneo), ...dos((l, s) => [pieza((x, y) => { const a = 1 / (1 + Math.exp((1.18 - y) / .015)); return { ['ore' + l]: 1 - a, ['or2' + l]: a }; }, or[s], .03)]), pieza('cabeza', capsula([0, 1.11, .03], [.02, 1.158, .045], .03, .006), .03)],
      marcas: [{ color: CREMA, brillo: 1.5, d: (x, y, z) => Math.max(y - (.934 - Math.max(0, z - .1) * .12 - Math.abs(Math.abs(x) - .1) * .16), .0 - z - Math.max(0, .9 - y)) }, ...[-1, 1].map(s => ({ color: C.tono('e9cfae', CREMA, (x, y) => (y - 1.1) / .1), brillo: 1.4, d: C.delante(capsula([s * .1, 1.1, .0], [s * .124, 1.205, .0], .044, .01), .004) })), { color: OSCURO, d: (x, y) => Math.max(1.2 - y - Math.abs(Math.abs(x) - .128) * .5, .055 - Math.abs(x)) }] },
    { n: 'nariz', color: NARIZ, brillo: .55, peso: 3, sinSombra: true, paso: .006, piezas: [pieza('cabeza', elipsoide([0, .94, .25], [.026, .02, .018]))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '5b2f1c', .0098, .033)]),
    { n: 'cuelloAlto', color: CREMA, brillo: 1.8, marcas: [.815, .79].flatMap(y0 => C.raya((x, y) => y - y0, .003, 'e3cfac', CREMA, { brillo: 1.8, cerca: true })), piezas: [pieza('pecho', capsula([0, .7, 0], [0, .8, 0], .092, .08)), pieza('pecho', toro([0, .828, .002], .068, .024), .012), pieza('pecho', toro([0, .785, .002], .078, .026), .01), C.tronco(m, infla(torso, -.012), .01)] },
    // Chaqueta abierta sobre el cuello alto, con solapas que se despegan.
    { n: 'chaqueta', color: C.tono('4d6177', '65809b', (x, y) => (y - .38) / .3), brillo: 1.15, recorte: libre((x, y, z) => (z > .02 ? .012 + Math.max(0, y - .44) * .3 - Math.abs(x) : -1)), filo: .012, piezas: [C.tronco(m, infla(torso, .016))], marcas: [{ color: CHAQ2, d: (x, y) => y - .368 }] },
    ...dos((l, s) => [{ n: 'solapa' + l, paso: .006, color: CHAQ2, brillo: 1.15, piezas: [pieza('pecho', calco(infla(torso, .016), { bb: [[-.13, .5, 0], [.13, .77, .2]], d: (x, y, z) => { const e = .012 + (y - .44) * .3; return Math.max(x * s - e - .046 * Math.min(1, Math.max(0, y - .5) * 7), e - .002 - x * s, -z, y - .75); } }, .013, .006))] }, ...C.brazo(m, l, s, { r: [.06, .053, .05], color: C.tono('4d6177', '65809b', (x, y) => (y - .45) / .25), brillo: 1.15, puno: CHAQ2 }), C.mano(m, l, s, m.rMano, OSCURO)]),
    ...[.4, .47].map((y, i) => ({ n: 'boton' + i, color: 'd9b46a', brillo: .5, peso: 2, cerca: true, sinSombra: true, paso: .005, piezas: [pieza('cadera', elipsoide([.034, y, .159 - i * .001], [.012, .012, .008]))] })),
    // Lo suyo: la lupa del que busca la pista.
    ...[{ n: 'aro', color: 'd9b46a', brillo: .55, peso: 1.6, paso: .0065, piezas: [pieza('cadera', gira(C.funde(.006, gira(toro([-.172, .29, .03], .038, .0085), [-.172, .29, .03], [0, 0, 90]), capsula([-.172, .334, .03], [-.17, .41, .03], .009, .011)), [-.17, .41, .03], [0, 14, -6]))], marcas: [{ color: '6a4630', brillo: .2, d: (x, y) => .345 - y }] },
    { n: 'lente', color: 'cfe3e6', brillo: .9, peso: 2, paso: .0036, cerca: true, piezas: [pieza('cadera', gira(elipsoide([-.172, .29, .03], [.006, .036, .036]), [-.17, .41, .03], [0, 14, -6]))] }].map(g => C.mueve(g, [0, 0, 0], [0, 48, 0])),
    ...dos((l, s) => C.pierna(m, l, s, .072, .046, C.tono(OSCURO, PELO, (x, y) => (y - .12) / .07), OSCURO, { pie: [.062, .05, .1], z: .032 })),
    { n: 'cola', color: C.tono('b8622c', 'd98545', (x, y) => (y - .4) / .25), brillo: 1.8, blando: .04, piezas: [pieza(pesoCola, rabo)], marcas: [{ color: CREMA, brillo: 1.8, d: (x, y, z) => .7 - y - .022 * Math.cos(Math.atan2(x, z + .5) * 5) }] },
  ],
};
