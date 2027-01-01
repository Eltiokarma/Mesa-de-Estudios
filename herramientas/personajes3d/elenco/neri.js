/* Neri, nutria de Geometría: larga y flexible, de piernas cortas. Cabeza chata, máscara crema, chaleco frambuesa entallado, una cantuta en la oreja y cola gruesa que toca el piso. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, tornoLiso, toro, dos, libre, corta, infla, quita } = C;
const PELO = '826349', CREMA = 'f4e7cd', OSCURO = '5f4938', CHALECO = 'c43d62', CHALECO2 = '9c2b4b', VUELTA = 'f5c4b4', PETALO = 'f0607c', PETALO2 = 'c22f56', ORO = 'f3c24f', NARIZ = '3a2a28';
const m = { cadera: .32, cintura: .52, cuello: .83, cuelloZ: .005, quijada: [0, .96, .07], ingle: .068, tobillo: .05, pie: .078,
  hombro: [.112, .765, 0], codo: [.19, .635, -.01], mano: [.245, .505, .035], rMano: .056, oreja: [.166, 1.04, -.01], ceja: [.076, 1.122, .142],
  ojo: { c: [.073, 1.054, .139], g: [6, 21], r: [.041, .048, .031], iris: 47, pupila: 34, fino: 28, ab: .94 }, cola: [[0, .3, -.1], [0, .15, -.24], [0, .06, -.42]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const B = C.brazalete(m, { r: .042, t: -.03, bandas: [[-.0085, .0045], [.0085, .0045]], color: 'e8b64e', piedra: .015 });      // dos aros delgados
const craneo = funde(.05, elipsoide([0, 1.03, 0], [.182, .125, .158]), elipsoide([0, .985, .05], [.15, .085, .12]));
const hocico = funde(.026, elipsoide([.04, .985, .152], [.058, .043, .05]), elipsoide([-.04, .985, .152], [.058, .043, .05]), elipsoide([0, .955, .13], [.05, .033, .045]));
const cuello = capsula([0, .77, 0], [0, .92, 0], .105, .115), piel = funde(.04, craneo, cuello);
const torso = tornoLiso([[.1, .235], [.13, .27], [.146, .34], [.124, .45], [.098, .56], [.1, .69], [.066, .81]], [0, 0, 0], 1, .88, .02);
// El chaleco se ciñe a la cintura y se abre en la cadera.
const talle = tornoLiso([[.176, .385], [.17, .415], [.145, .48], [.121, .555], [.122, .62], [.122, .7], [.088, .815]], [0, 0, 0], 1, .88, .02);
// La cantuta, la flor del altiplano: una abierta detrás de la oreja y dos campanitas que cuelgan. Va del lado que se ve cuando escribe.
const FL = [.17, 1.118, .052], FN = [.5, .28, .82], FA = [.857, 0, -.523].map(v => v), FB = [FN[1] * FA[2] - FN[2] * FA[1], FN[2] * FA[0] - FN[0] * FA[2], FN[0] * FA[1] - FN[1] * FA[0]], enFlor = (x, y, z) => { const p = [x - FL[0], y - FL[1], z - FL[2]], d = q => p[0] * q[0] + p[1] * q[1] + p[2] * q[2]; return [d(FA), d(FB), d(FN)]; };
const flor = libre((x, y, z) => { const [a, b, n] = enFlor(x, y, z), g = Math.atan2(b, a), k = Math.round((g - .3) / (Math.PI * .4)), h = k * Math.PI * .4 + .3, u = a * Math.cos(h) + b * Math.sin(h), v = -a * Math.sin(h) + b * Math.cos(h), q = Math.hypot((u - .03) / .028, v / .0205, (n - .16 * u) / .009); return (q - 1) * .009; }, [FL.map(v => v - .07), FL.map(v => v + .07)]);
module.exports = { nombre: 'Neri', alto: 1.17, anchoTotal: .48, m, J, suela: .05, tope: [2.5, 1.7, 1.5, 1.5],
  ojos: m.ojo, boca: { c: [0, .977, .1], r: [.09, .045, .1], w: .7, y: -.28, curva: .42, omega: .26, h: .85, g: .13 }, pielBoca: ['cabeza'],
  colorOjos: { blanco: 'fffaf0', pupila: '2a1f1c', iris: '7a5530', parpado: 'e3d3b5', filo: '3a2a22' },
  brazalete: B.sitio, caracter: { paso: .38, largo: .27, alza: .055, cola: 9, brio: 1.15, mece: 1.1, vaiven: 1.25, braceo: 1.2 }, dedo: [.72, 1.08],
  gestos: {
    // Su gesto: gira una mano alrededor de un centro, traslada las dos con la misma separación y se aparta para que se vea.
    saluda: [[0, { cx: -.016, cl: -3, pl: 4, hl: 5 }], [.14, { cx: .014, cl: 3, pl: -5, hl: 9, aDx: .62, aDy: .5, aDz: .3, eD: 10, qg: 16 }], [.3, { fD: 22 }], [.46, { fD: -22 }], [.62, { fD: 22 }], [.78, { fD: -14, qg: -10 }], [1.1, { cx: 0, cl: 0, pl: 0, hl: 0, qg: 0, fD: null, eD: null, aDx: null, aDy: null, aDz: null }]],
    propio: [[0, { aDx: .3, aDy: .16, aDz: .76, hg: 5, cx: -.01 }], [.2, { aDx: .56, aDy: -.02 }], [.36, { aDx: .42, aDy: -.32 }], [.52, { aDx: .08, aDy: -.34 }], [.68, { aDx: -.04, aDy: -.04 }], [.84, { aDx: .2, aDy: .18 }], [1.05, { aDx: .06, aDy: -.2, aDz: .8, aIx: -.5, aIy: -.2, aIz: .8, rD: -40, rI: 40, pg: -14, hg: -6 }], [1.45, { aDx: .5, aIx: -.06, pg: 14, hg: 8, cx: .014 }], [2.1, { cx: 0, pg: 0, hg: 0, rD: null, rI: null, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
  },
  reposo: { son: .6, cx: .01, cl: -2.4, pl: 3.4, hl: -5, qa: -4, aDx: -.22, aDy: -.42, aDz: .58, aIx: .22, aIy: -.46, aIz: .58, rD: 30, rI: -30, fD: 14, fI: 14 },
  grupos: [
    // Cabeza, cuello y tronco son una sola piel: la crema baja de la cara a la barriga sin costura.
    { n: 'cabeza', color: C.tono('74563f', '9a7859', (x, y, z) => { const w = Math.max(0, Math.min(1, (y - .74) / .16)); return .37 * (1 - w) + w * ((y - .98) * 4 - Math.abs(x)); }), brillo: 1.6, peso: 1.4, lejos: 1, linea: 24, paso: .0078, blando: (x, y) => (y < .6 ? .03 : .022), piezas: [C.tronco(m, torso), pieza('cabeza', craneo), pieza('cabeza', hocico, .014), pieza('cabeza', capsula([0, 1.14, .02], [-.016, 1.185, .03], .028, .006), .03), ...dos((l, s) => [pieza('ore' + l, elipsoide([s * .172, 1.066, -.015], [.032, .036, .022]), .012)]), pieza('pecho', capsula([0, .72, 0], [0, .92, 0], .096, .108), .05)],
      marcas: [{ color: CREMA, brillo: 1.4, d: C.delante(funde(.03, elipsoide([.068, 1.03, .16], [.088, .076, .16]), elipsoide([-.068, 1.03, .16], [.088, .076, .16]), elipsoide([0, .95, .13], [.13, .07, .16]), capsula([0, .7, .12], [0, .95, .14], .078, .09), elipsoide([0, .4, .12], [.09, .15, .2]), elipsoide([0, .62, .12], [.08, .24, .2])), .01) }, { color: 'fffaf0', brillo: 1.3, d: C.delante(funde(.02, elipsoide([.046, .982, .19], [.062, .042, .07]), elipsoide([-.046, .982, .19], [.062, .042, .07])), .1) }, ...[-1, 1].map(s => ({ color: '5b4433', cerca: true, d: C.delante(elipsoide([s * .176, 1.066, .01], [.016, .02, .04]), -.012) }))] },
    { n: 'nariz', color: NARIZ, brillo: .5, peso: 2.5, sinSombra: true, piezas: [pieza('cabeza', elipsoide([0, 1.02, .196], [.039, .022, .019]))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, '4a3527', .0072, .03, .0115)]),
    ...dos((l, s) => C.conMano(C.brazo(m, l, s, { r: [.05, .044, .04], color: C.tono(PELO, OSCURO, (x, y) => (.6 - y) / .12), brillo: 1.6, fin: -.012, junta: 0 })[0], C.mano(m, l, s, m.rMano, OSCURO))),
    // Chaleco abierto con vuelta clara, más grueso que el pelo.
    { n: 'chaleco', color: C.tono(CHALECO2, CHALECO, (x, y) => (y - .4) / .14), brillo: 1.35, blando: .025, recorte: libre((x, y, z) => Math.max(z > .01 ? .05 + (y > .6 ? (y - .6) * .14 : 0) + Math.max(0, .54 - y) * .62 - Math.abs(x) : -1, .412 - y - Math.max(0, z) * .1, y - .79)), filo: .016, piezas: [C.tronco(m, talle), ...dos((l, s) => [pieza('pecho', elipsoide([s * .106, .77, 0], [.05, .036, .058]), .03)])],
      marcas: [{ color: VUELTA, brillo: 1.6, d: (x, y, z) => Math.max(Math.abs(x) - (.066 + (y > .6 ? (y - .6) * .14 : 0) + Math.max(0, .54 - y) * .62), -z) }, { color: VUELTA, brillo: 1.5, d: (x, y, z) => y - .432 - Math.max(0, z) * .1 }] },
    { n: 'cantuta', color: C.tono(PETALO2, PETALO, (x, y, z) => { const [a, b] = enFlor(x, y, z); return (Math.hypot(a, b) - .014) / .026; }), brillo: 1.3, peso: 2.4, paso: .0055, blando: .003, piezas: [pieza('cabeza', flor)] },
    { n: 'botonflor', color: ORO, brillo: 1.4, peso: 2, sinSombra: true, paso: .0055, piezas: [pieza('cabeza', esfera(FL.map((v, i) => v + FN[i] * .005), .0135))] },
    { n: 'campanas', color: C.tono(ORO, PETALO, (x, y) => (1.088 - y) / .02), brillo: 1.3, peso: 2, paso: .006, blando: .003, piezas: [pieza('cabeza', tubo([[.178, 1.1, .035, .007], [.196, 1.062, .037, .009], [.203, 1.028, .038, .0165]])), pieza('cabeza', tubo([[.176, 1.1, .02, .006], [.186, 1.07, .012, .008], [.186, 1.046, .008, .0135]]))] },
    // Lo suyo: la escuadra de madera, colgada al costado.
    ...[{ n: 'escuadra', color: 'dcae5e', brillo: .2, peso: 2.4, paso: .0042, piezas: [pieza('cadera', gira({ bb: [[.14, .2, -.12], [.2, .46, .15]], d: (x, y, z) => { const t = (a, b) => Math.max(-(b - .225), -(a + .085), (a + .085 + b - .225) * .707 - .155), e = t(z, y), i = Math.max(-(y - .252), -(z + .058), (z + .058 + y - .252) * .707 - .1); return C.smax(C.smax(e, -i, .006), Math.abs(x - .172) - .0085, .007) - .002; } }, [.172, .4, 0], [0, 0, 5]))], marcas: [.25, .28, .31, .34, .37].map(y0 => ({ color: '7a5426', cerca: true, brillo: 0, d: (x, y, z) => Math.max(Math.abs(y - y0) - .0028, z + .068) })) },
    { n: 'cordon', color: CHALECO2, cerca: true, piezas: [pieza('cadera', capsula([.136, .49, -.045], [.163, .425, -.066], .006, .006))] }].map(g => C.mueve(g, [0, 0, 0], [0, -42, 0])),
    ...B.grupos,
    ...dos((l, s) => C.pierna(m, l, s, .072, .052, C.tono(OSCURO, PELO, (x, y) => (y - .07) / .12), OSCURO, { pie: [.066, .046, .108], z: .032 })),
    { n: 'cola', color: C.tono(PELO, OSCURO, (x, y, z) => (-.2 - z) / .35), brillo: 1.6, blando: .04, piezas: [pieza((x, y, z) => { const a = 1 / (1 + Math.exp((z + .24) / .025)), b = 1 / (1 + Math.exp((z + .42) / .025)); return { col1: 1 - a, col2: a * (1 - b), col3: a * b }; }, tubo(curva([[0, .3, -.06, .085], [0, .2, -.17, .078], [0, .09, -.3, .06], [0, .048, -.46, .038], [0, .04, -.6, .015]], 5)))] },
  ],
  // Pestañas en la esquina de afuera, prendidas del párpado: bajan con él cuando parpadea.
  sueltas: nv => (nv > 1 ? [] : C.dos((l, s) => [[-2, .024], [17, .027]].map(([g, largo]) => { const o = m.ojo, a = g * C.G, p = [s * (o.c[0] + o.r[0] * 1.02 * Math.cos(a)), o.c[1] + o.r[1] * 1.14 * Math.sin(a), o.c[2] + .0125]; return C.tira([0, .5, 1].map(t => [p[0] + s * largo * t * Math.cos(a), p[1] + largo * (t * Math.sin(a) + .5 * t * t), p[2] - .006 * t]), .012, 'sup' + l, '1d1412'); })).concat(C.dos((l, s) => [[1.0, 10], [.978, -4]].map(([y, g]) => C.tira([0, .5, 1].map(t => [s * (.085 + .1 * t), y + Math.tan(g * C.G) * .1 * t - .012 * t * t, .182 - .05 * t]), .005, 'cabeza', '6b5442'))))),
};
