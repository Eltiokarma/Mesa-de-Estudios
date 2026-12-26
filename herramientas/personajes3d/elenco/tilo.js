/* Tilo, gato bicolor de Física: mediano y despierto. Orejas en punta, máscara blanca, jersey azul polvo, bufanda ocre, cola larga. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, torno, toro, dos, espejo, libre, corta } = C;
const NEGRO = '34313e', BLANCO = 'f6f0e4', AZUL = '8aa5c4', AZUL2 = '7390b3', OCRE = 'd08f2e', ROSA = 'b98a96';
const m = { cadera: .36, cintura: .5, cuello: .735, cuelloZ: -.005, quijada: [0, .83, .06], ingle: .068, tobillo: .05, pie: .075,
  hombro: [.115, .69, 0], codo: [.195, .565, -.01], mano: [.262, .435, .035], rMano: .053, oreja: [.105, 1.08, -.005], oreja2: [.128, 1.15, -.005], ceja: [.078, 1.03, .16],
  ojo: { c: [.077, .952, .143], g: [4, 20], r: [.04, .047, .034], pupila: 37, ab: .9 }, cola: [[0, .36, -.1], [0, .37, -.27], [0, .52, -.375]], tela: [[.05, .725, .115], [.055, .63, .15]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const craneo = funde(.05, elipsoide([0, .95, 0], [.2, .175, .172]), elipsoide([.095, .885, .035], [.09, .075, .1]), elipsoide([-.095, .885, .035], [.09, .075, .1]));
const hocico = funde(.028, elipsoide([.038, .873, .15], [.056, .044, .05]), elipsoide([-.038, .873, .15], [.056, .044, .05]), elipsoide([0, .842, .125], [.052, .036, .05]));
const oreja = s => { const c = [s * .108, 1.04, -.005]; return gira({ bb: [[c[0] - .11, c[1] - .03, -.06], [c[0] + .11, c[1] + .21, .05]], d: capsula([c[0] / 1, c[1] + .02, c[2]], [c[0] + s * .012, c[1] + .165, c[2]], .078, .008).d }, c, [0, 0, 0]); };
const orejas = Object.fromEntries([-1, 1].map(s => { const f = oreja(s), z0 = -.005; return [s, { bb: f.bb, d: (x, y, z) => f.d(x, y, z0 + (z - z0) * 2.3) * .62 }]; }));
module.exports = { nombre: 'Tilo', alto: 1.24, anchoTotal: .5, m, J, suela: .05,
  ojos: m.ojo, boca: { c: [0, .866, .1], r: [.082, .046, .097], w: .62, y: -.2, curva: .42, omega: .3, h: .8, g: .13 },
  colorOjos: { blanco: 'e9b84f', iris: null, pupila: '231d2e', parpado: NEGRO, filo: '15121c' },
  caracter: { paso: .44, largo: .3, alza: .055, cola: 10, brio: 1 }, dedo: [.72, 1.08],
  gestos: {
    // Su gesto: sostiene una mano quieta mientras la otra cambia una condición; termina con la palma arriba.
    propio: [[0, { aIx: -.1, aIy: -.4, aIz: .7, rI: -70, hi: 6, hg: -8, qg: 10 }], [.3, { aDx: .3, aDy: -.05, aDz: .74, dD: 1, hg: 6 }], [.62, { aDy: .34, hi: -6 }], [1.05, { aDy: -.28, hi: 6 }], [1.45, { aDy: .02, hi: 0 }], [1.8, { dD: 0, rD: 85, aDx: .5, aDy: -.32, aDz: .62, hl: 7, hg: 0 }], [2.6, { hl: 0, rD: 0, rI: 0, qg: 0, aDx: .36, aDy: -.93, aDz: .12, aIx: -.36, aIy: -.93, aIz: .12 }]],
  },
  reposo: { son: .22, qg: 14, qa: 0, aIx: -.36, aDx: .36 },
  grupos: [
    { n: 'cabeza', color: NEGRO, piezas: [pieza('cabeza', craneo), ...dos((l, s) => [pieza('ore' + l, orejas[s], .03)]), pieza('pecho', capsula([0, .72, -.01], [0, .8, 0], .07, .075), .03)] },
    { n: 'mascara', color: BLANCO, pesosDe: 'cabeza', piezas: [pieza('cabeza', hocico), pieza('cabeza', calco(craneo, funde(.05, elipsoide([0, .87, .17], [.098, .058, .12]), tubo(curva([[0, .9, .17, .032], [0, .97, .185, .017], [0, 1.045, .16, .005]], 4))), .003), .012)] },
    ...dos((l, s) => [{ n: 'dentro' + l, color: ROSA, peso: 2, piezas: [pieza('ore' + l, calco(orejas[s], { bb: [[s * .11 - .07, 1.05, .0], [s * .11 + .07, 1.2, .06]], d: funde(0, capsula([s * .108, 1.075, .03], [s * .117, 1.165, .03], .046, .01)).d }, .007))], paso: .005 }]),
    { n: 'nariz', color: 'c97f86', brillo: .35, peso: 3, sinSombra: true, piezas: [pieza('cabeza', funde(.012, elipsoide([0, .903, .194], [.018, .0105, .012]), elipsoide([0, .895, .193], [.009, .01, .01])))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, 'cfc8da', .009, .032)]),
    // Jersey: el tronco y las mangas son una sola tela.
    { n: 'jersey', color: AZUL, blando: C.axila(m), piezas: [C.tronco(m, torno([[.118, .335], [.136, .355], [.142, .43], [.139, .52], [.13, .6], [.108, .67], [.072, .72]], [0, 0, 0], 1, .86, .02)), ...dos((l, s) => C.manga(m, l, s, .056, .046, .035))] },
    { n: 'ruedo', color: AZUL2, piezas: [pieza('cadera', torno([[.124, .322], [.143, .333], [.146, .352], [.142, .368]], [0, 0, 0], 1, .87, .018))] },
    ...dos((l, s) => { const d = m.mano.map((v, i) => v - m.codo[i]), L = Math.hypot(...d), q = t => [0, 1, 2].map(i => (m.mano[i] + d[i] / L * t) * (i ? 1 : s)); return [{ n: 'puno' + l, color: AZUL2, piezas: [pieza('ant' + l, capsula(q(-.04), q(-.01), .055, .053))] }]; }),
    { n: 'bufanda', color: OCRE, piezas: [pieza('pecho', gira(toro([0, .742, 0], .088, .034, [1, 1.05, .98]), [0, .742, 0], [8, 0, 4])), pieza('pecho', esfera([.05, .722, .112], .034), .02)] },
    { n: 'punta', color: OCRE, piezas: [pieza('tel1', gira(elipsoide([.055, .68, .138], [.036, .06, .017]), [.055, .7, .13], [-14, 0, 4])), pieza('tel2', gira(elipsoide([.06, .612, .156], [.04, .055, .015]), [.06, .63, .15], [-8, 0, 5]), .02)] },
    ...dos((l, s) => [C.mano(m, l, s, m.rMano, BLANCO)]),
    ...dos((l, s) => C.pierna(m, l, s, .07, .043, NEGRO, BLANCO, { pie: [.06, .05, .095], z: .03 })),
    { n: 'cola', color: NEGRO, blando: .03, piezas: (() => { const p = curva([[0, .35, -.06, .034], [0, .335, -.18, .034], [0, .39, -.31, .033], [0, .53, -.385, .032], [0, .67, -.36, .034], [0, .745, -.29, .026]], 5); const h = (x, y, z) => { const a = 1 / (1 + Math.exp((z + .24) / .022)), b = 1 / (1 + Math.exp((.5 - y) / .022)); return { col1: 1 - a, col2: a * (1 - b), col3: a * b }; }; return [pieza(h, tubo(p))]; })() },
  ],
  sueltas: nv => (nv > 1 ? [] : dos((l, s) => [[.895, 12], [.87, -3]].map(([y, g]) => C.tira([0, .5, 1].map(t => [s * (.075 + .12 * t), y + Math.tan(g * C.G) * .12 * t - .012 * t * t, .176 - .055 * t]), .0055, 'cabeza', 'e8e2ee')))),
};
