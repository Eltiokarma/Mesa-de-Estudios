/* Tilo, gato bicolor de Física: mediano y despierto. Orejas en punta, máscara blanca, jersey azul polvo, bufanda ocre, cola larga. */
'use strict';
const C = require('../cuerpo.js'); const { pieza, elipsoide, esfera, capsula, tubo, curva, gira, funde, calco, tornoLiso, toro, dos, espejo, libre, corta } = C;
const NEGRO = '34313e', BLANCO = 'f6f0e4', AZUL = '8aa5c4', AZUL2 = '7390b3', OCRE = 'd08f2e', ROSA = 'b98a96';
const m = { cadera: .36, cintura: .5, cuello: .735, cuelloZ: -.005, quijada: [0, .83, .06], ingle: .068, tobillo: .05, pie: .075,
  hombro: [.115, .69, 0], codo: [.195, .565, -.01], mano: [.262, .435, .035], rMano: .058, oreja: [.105, 1.08, -.005], oreja2: [.128, 1.15, -.005], ceja: [.08, 1.04, .16],
  ojo: { c: [.08, .954, .14], g: [4, 21], r: [.047, .055, .037], pupila: 33, fino: 28, ab: .92 }, cola: [[0, .36, -.1], [0, .37, -.27], [0, .52, -.375]], tela: [[.05, .725, .115], [.055, .63, .15]] };
m.dedo = C.dedoDe(m); const J = C.articulaciones(m); m.J = J;
const B = C.brazalete(m, { r: .044, t: -.02, h: .0125, color: '9c5c2a', brillo: .25, borde: 'd08f2e', engaste: 'efe4cc', piedra: .0145 });      // correa de cuero con caja redonda, como su cronómetro
const craneo = funde(.05, elipsoide([0, .95, 0], [.2, .175, .172]), elipsoide([.095, .885, .035], [.09, .075, .1]), elipsoide([-.095, .885, .035], [.09, .075, .1]));
const hocico = funde(.028, elipsoide([.038, .873, .15], [.056, .044, .05]), elipsoide([-.038, .873, .15], [.056, .044, .05]), elipsoide([0, .842, .125], [.052, .036, .05]));
const oreja = s => { const c = [s * .108, 1.04, -.005]; return gira({ bb: [[c[0] - .11, c[1] - .03, -.06], [c[0] + .11, c[1] + .21, .05]], d: capsula([c[0] / 1, c[1] + .02, c[2]], [c[0] + s * .012, c[1] + .165, c[2]], .078, .008).d }, c, [0, 0, 0]); };
const orejas = Object.fromEntries([-1, 1].map(s => { const f = oreja(s), z0 = -.005; return [s, { bb: f.bb, d: (x, y, z) => f.d(x, y, z0 + (z - z0) * 2.3) * .62 }]; }));
module.exports = { nombre: 'Tilo', alto: 1.24, anchoTotal: .5, m, J, suela: .05, tope: [2.5, 1.7, 1.5, 1.5],
  ojos: m.ojo, boca: { c: [0, .866, .1], r: [.082, .046, .097], w: .62, y: -.2, curva: .42, omega: .3, h: .8, g: .13 },
  colorOjos: { blanco: 'ecc062', pupila: '231d2e', parpado: NEGRO, filo: '15121c' },
  brazalete: B.sitio, caracter: { paso: .44, largo: .3, alza: .055, cola: 10, brio: 1 }, dedo: [.72, 1.08],
  gestos: {
    // Su gesto: sostiene una mano quieta mientras la otra cambia una condición; termina con la palma arriba.
    hito: [[0, { cy: -.045, pi: 9, hi: 7, est: -.08, aDx: .3, aDy: -.7, aDz: .3 }], [.15, { cy: .03, pi: -6, pl: -6, hi: -8, hl: -5, est: .09, aDx: .34, aDy: .88, aDz: .22, eD: 10, aIx: -.5, aIy: -.62, aIz: -.2, qc: 24 }], [.45, { est: 0, cy: 0, aDy: .74 }], [.62, { aDy: .88 }], [1.4, { pi: 0, pl: 0, hi: 0, hl: 0, qc: 0, eD: null, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
    propio: [[0, { aIx: -.1, aIy: -.4, aIz: .7, rI: -70, hi: 6, hg: -8, qg: 10 }], [.3, { aDx: .3, aDy: -.05, aDz: .74, dD: 1, hg: 6 }], [.62, { aDy: .34, hi: -6 }], [1.05, { aDy: -.28, hi: 6 }], [1.45, { aDy: .02, hi: 0 }], [1.8, { dD: 0, rD: 85, aDx: .5, aDy: -.32, aDz: .62, hl: 7, hg: 0 }], [2.6, { hl: 0, rD: null, rI: null, qg: 0, aDx: null, aDy: null, aDz: null, aIx: null, aIy: null, aIz: null }]],
  },
  reposo: { son: .4, qg: 14, qa: 0, cx: .012, cl: -2, pl: 3, hl: -3, aIx: -.44, aIy: -.84, aIz: .22, aDx: .36, oIr: 3 },
  grupos: [
    ...B.grupos,
    { n: 'cabeza', peso: 1.5, lejos: 1, linea: 24, paso: .0078, color: C.tono(NEGRO, '4b475a', (x, y, z) => (y - .98) / .16 - Math.abs(x) * 2), brillo: 1.5, piezas: [pieza('cabeza', craneo), pieza('cabeza', hocico, .014), ...dos((l, s) => [pieza('ore' + l, orejas[s], .03), pieza('cabeza', C.capsula([s * .15, .885, .03], [s * .212, .868, .01], .045, .006), .03)]), pieza('pecho', capsula([0, .7, -.01], [0, .8, 0], .07, .075), .03)],
      marcas: [{ color: BLANCO, d: C.delante(funde(.05, elipsoide([.052, .875, .17], [.066, .058, .1]), elipsoide([-.052, .875, .17], [.066, .058, .1]), elipsoide([0, .835, .15], [.07, .05, .1]), tubo(curva([[0, .9, .17, .04], [0, .975, .185, .021], [0, 1.05, .16, .004]], 4))), .02) }, ...[-1, 1].map(s => ({ color: ROSA, brillo: 0, d: C.delante(capsula([s * .108, 1.075, .0], [s * .117, 1.17, .0], .047, .008), .001) }))] },
    { n: 'nariz', color: 'c97f86', brillo: .35, peso: 3, sinSombra: true, paso: .005, piezas: [pieza('cabeza', funde(.012, elipsoide([0, .905, .196], [.02, .0115, .012]), elipsoide([0, .896, .195], [.01, .011, .01])))] },
    ...dos((l, s) => [C.ceja(m, l, s, craneo, 'cfc8da', .0095, .034)]),
    { n: 'jersey', color: C.tono(AZUL, 'a3bbd6', (x, y) => (y - .5) / .2), brillo: 1.7, piezas: [C.tronco(m, tornoLiso([[.12, .335], [.146, .35], [.15, .38], [.143, .45], [.137, .53], [.13, .61], [.108, .68], [.07, .725]], [0, 0, 0], 1, .86, .02))] },
    { n: 'ruedo', color: AZUL2, brillo: 1.6, piezas: [pieza('cadera', tornoLiso([[.118, .312], [.137, .322], [.139, .346], [.134, .362]], [0, 0, 0], 1, .87, .018))] },
    ...dos((l, s) => C.brazo(m, l, s, { r: [.056, .05, .05], color: C.tono(AZUL, 'a3bbd6', (x, y) => (y - .5) / .2), brillo: 1.7, puno: AZUL2 })),
    { n: 'bufanda', color: OCRE, brillo: 1.8, piezas: [pieza('pecho', gira(toro([0, .742, 0], .09, .036, [1, 1.05, .98]), [0, .742, 0], [8, 0, 4])), pieza('pecho', gira(toro([0, .772, -.004], .078, .026, [1, 1, 1]), [0, .772, 0], [-6, 0, -5]), .008), pieza('pecho', esfera([.05, .722, .116], .036), .012)] },
    { n: 'punta', color: OCRE, brillo: 1.8, marcas: [{ color: 'e9c98a', brillo: 1.8, d: (x, y) => Math.abs(y - .6 - (x - .06) * .1) - .0085 }, { color: 'b87a22', brillo: 1.8, d: (x, y) => y - .567 }], piezas: [pieza('tel1', gira(elipsoide([.055, .68, .142], [.038, .06, .018]), [.055, .7, .13], [-14, 0, 4])), pieza('tel2', gira(elipsoide([.06, .612, .16], [.044, .06, .016]), [.06, .63, .15], [-8, 0, 5]), .02)] },
    // Lo suyo: el cronómetro del que mide.
    { n: 'correa', color: '4a5468', brillo: .1, cerca: true, piezas: [pieza('cadera', tubo(curva([[-.085, .395, .128, .009], [-.09, .36, .143, .009]], 3)))] },
    { n: 'reloj', color: 'b9bec9', brillo: .5, peso: 1.6, paso: .006, marcas: [{ color: 'fbf6ea', brillo: .3, d: C.delante(C.libre((x, y) => Math.hypot(x + .092, y - .305) - .035), .14) }, { color: 'c4503a', brillo: 0, d: C.delante(C.libre((x, y) => Math.max(Math.abs(x + .092 - (y - .305) * .6) - .005, .298 - y, y - .333)), .14) }], piezas: [pieza('cadera', gira(C.funde(.008, elipsoide([-.092, .305, .15], [.05, .05, .018]), capsula([-.092, .352, .15], [-.092, .366, .15], .012, .012)), [-.092, .35, .14], [4, -30, 0]))] },
    ...dos((l, s) => [C.mano(m, l, s, m.rMano, BLANCO)]),
    ...dos((l, s) => C.pierna(m, l, s, .072, .046, NEGRO, BLANCO, { pie: [.062, .05, .1], z: .03, marcas: () => [{ color: BLANCO, d: (x, y, z) => y - .098 - z * .3 }] })),
    { n: 'cola', color: C.tono(NEGRO, '4b475a', (x, y) => (y - .5) / .25), brillo: 1.5, blando: .03, piezas: (() => { const p = curva([[0, .35, -.06, .034], [0, .335, -.18, .035], [0, .39, -.31, .036], [0, .53, -.385, .036], [0, .67, -.36, .037], [0, .745, -.29, .026]], 5); const h = (x, y, z) => { const a = 1 / (1 + Math.exp((z + .24) / .022)), b = 1 / (1 + Math.exp((.5 - y) / .022)); return { col1: 1 - a, col2: a * (1 - b), col3: a * b }; }; return [pieza(h, tubo(p))]; })() },
  ],
  sueltas: nv => (nv > 1 ? [] : dos((l, s) => [[.895, 12], [.87, -3]].map(([y, g]) => C.tira([0, .5, 1].map(t => [s * (.075 + .12 * t), y + Math.tan(g * C.G) * .12 * t - .012 * t * t, .176 - .055 * t]), .0055, 'cabeza', 'e8e2ee')))),
};
