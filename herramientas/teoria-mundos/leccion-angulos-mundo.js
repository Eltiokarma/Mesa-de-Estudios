/* «Los tres ángulos, en una recta», fuera de la pizarra: las mismas frases de app/pizarra/leccion-angulos.js, sin cambiar ninguna. Con la voz grabada de siempre.
   Ocurre en el taller de arte, sobre una mesa: el triángulo es de cartulina, las copias giran media vuelta clavadas con una tachuela y una regla muestra que las dos bases son una sola recta. El alumno mueve la punta y busca el triángulo que quiera.
   La pizarra queda para la cuenta del tercer ángulo. `FORMA` dice con qué se explica cada frase (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../app/pizarra/leccion-angulos.js') : root.LECCIONES.angulos, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('./viaje.js') : root.Viaje, n ? require('./acciones.js') : root.AccionesMundo); if (n) module.exports = api; else root.LeccionAngulosMundo = api; })(typeof self !== 'undefined' ? self : globalThis, function (VIEJA, K, V, A) {
'use strict';
const GUION = VIEJA.guion, Geo = VIEJA.geo, { texto } = K;
/** Dónde va la punta en cada momento, en los centímetros de la lección. El chato tiene 20° y 30° abajo. */
const chato = (() => { const t = g => Math.tan(g * Math.PI / 180), h = 68 / (1 / t(20) + 1 / t(30)); return { cx: 51 + h / t(20), cy: 22 + h }; })(), BAJA = { cx: Geo.CASA.cx, cy: 50 }, ALTA = { cx: Geo.CASA.cx, cy: Geo.CASA.cy }, D = { BAJA, ALTA, CHATO: chato, ang: Geo.ang }, suma = S => { const [a, b, c] = Geo.ang(S); return `A ${a}° + B ${b}° + C ${c}° = 180°`; };

// ---------- Lo que se escribe, una sola vez ----------
const centro = { centro: 1 }, piezas = {
  s: texto('[o:A] + [e:B] + [i:C] = 180°', 105, 45, 't', 9, centro), r1: texto('[o:20°] + [e:30°] = 50°', 105, 27, 't', 8.4, centro), r2: texto('180° − 50° = [i:130°]', 105, 10, 't', 8.4, centro),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { todo: [0, 0, 210, 120], arriba: [8, 60, 202, 114] }, puntos: { dibujo: [105, 86], una: [70, 40], otra: [70, 22] } };

// ---------- Cómo empieza ----------
const inicio = Object.assign({ mundo: V.quieta('taller'), camara: V.quieta('taller'), tilo: V.quieta('piso:llega:lado=D:al=.5'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'taller', toma: 'par', marco: 'arriba' }, w_dib: 0,
  cx: BAJA.cx, cy: 23, tri: 0, sA: 0, sB: 0, sC: 0, nA: 0, nB: 0, nC: 0, li: 0, ld: 0, ba: 0, b1: 0, b2: 0, pa: 0, p1: 0, p2: 0, k1: 0, s1: 0, g1: 0, t1: 0, k2: 0, s2: 0, g2: 0, t2: 0, ru: 0, tr: 0, vu: 0, vi: 0, fo: 0, di: 0, fA: 0, fB: 0, fC: 0, co: 0,
  rEs: 0, rPu: 0, rAg: 0, rTe: 0, rQs: 0, rCi: 0, rAb: 0, rIg: 0, rMi: 0, rLA: 0, rLB: 0, rPa: 0, rLa: 0, rDo: 0, rRe: 0, rCu: 0, rMv: 0, r20: 0, r30: 0, rIn: 0, r13: 0, r50: 0, r1C: 0, rRs: 0, rCq: 0 }, Object.fromEntries(Object.keys(piezas).map(k => ['w_' + k, 0])));

// ---------- Las acciones ----------
/** Neri gira y se desliza: lo que mueve va parejo y llega sin golpe (docs/pizarra-viva.md). */
const { pon, ya, escribe, mira, senala, suelta, cero, entra, vuelve, ve, pisa, casa, mudas } = A(piezas, inicio, 'taller'), LETRAS = Object.keys(inicio).filter(k => /^r[A-Z0-9]/.test(k)), calla = (en = 0, mas) => ({ en, dura: .2, pon: cero(LETRAS, mas) }), cam = (camara, en = 0, dura = 1.2) => ({ en, camara, dura }), TRES = { r20: 1, r30: 1, rIn: 1 };
const HACE = {
  a1: [mira('alumno'), pisa('tri', 'Soy', { lado: 'D', al: .46, camina: 1, dura: 1.6 }), ya({ tri: 1 }, 'Dibujo'), senala('tri', 'Dibujo'), pon({ cy: BAJA.cy }, 'Dibujo', 1.4), cam('tri', 'triangulo', 1.1), pon({ rEs: 1 }, 'esquinas', .3), senala(['esqA', 'esqB'], 'esquinas'), pon({ rPu: 1 }, 'punta', .3), senala('punta', 'punta'), suelta()],
  a2: [calla(0), pon({ sA: 1 }, 'cada', .5), pon({ sB: 1 }, 'cada', .5, { mas: .15 }), pon({ sC: 1 }, 'cada', .5, { mas: .3 }), senala('punta', 'angulo'), pon({ rAg: 1 }, 'angulo', .3), pon({ nA: 1, nB: 1, nC: 1 }, 'abren', .4), pon({ li: 1, ld: 1 }, 'lados', .5), senala(['ladoI', 'ladoD'], 'lados'), pon({ li: 0, ld: 0 }, 'ahi', .2), senala('punta', 'ahi'), suelta()],
  a2b: [calla(0), mira('alumno'), senala(['esqA', 'esqB', 'punta'], 'tres'), senala(['esqA', 'esqB'], 'dos'), pon({ rTe: 1 }, 'tercero', .3), senala('punta', 'tercero'), suelta()],
  aq: [calla(0), mira('alumno'), casa(0, 1.3), senala('punta', 'punta'), suelta('arriba'), pon({ rQs: 1 }, 'suma', .3), senala(['esqA', 'esqB', 'punta'], 'tres'), suelta()],
  qigual: [mira('alumno', 0, 'asiente'), senala('punta', 'cambia'), suelta('Falta')], qsube: [mira('alumno'), senala(['esqA', 'esqB', 'punta'], 'angulos'), suelta()], qbaja: [mira('alumno'), senala('punta', 'punta'), senala(['esqA', 'esqB'], 'otros'), suelta()], qns: [mira('alumno'), senala('punta', 'Estiralo'), suelta('mira', 'abre')],
  b0: [calla(0), cam('alto', 0, 1), pisa('tri', 0, { lado: 'D', al: .44, dura: 1.3 }), ya({ fo: 1 }, 'estirar'), pon({ cy: ALTA.cy }, 'estirar', 3.4, { lineal: 1 }), senala('punta', 'punta'), pon({ rCi: 1 }, 'cierra', .3), pon({ rAb: 1 }, 'dos', .3), senala(['esqA', 'esqB'], 'dos'), suelta()],
  b0b: [calla(0), mira('alumno'), senala(['esqA', 'esqB'], 'compensan'), suelta('A'), cam('giro', 'busco', 1.5), ya({ fo: 0 }, 'busco'), senala(['esqA', 'esqB', 'punta'], 'tres'), senala('punta', 'punta'), suelta()],
  b1: [ve('punta', 0, { lado: 'D', al: .34, r: .34, dura: 1.3 }), pon({ k1: 1, s1: 1 }, 'copia', .6), senala('ladoI', 'copia'), pon({ s1: 0 }, 'mitad', .5), pon({ rMi: 1 }, 'mitad', .3), pon({ t1: 1 }, 'lado', .35), senala('mitadI', 'lado'), pon({ rMi: 0 }, 'media', .2), pon({ g1: 180 }, 'giro', 2.2), senala('copiaI', 'sus'), pon({ rIg: 1 }, 'angulos', .3), suelta()],
  b2: [calla(0), pon({ g1: 0 }, 0, .9), pon({ li: 1 }, 'extremos', .5), senala(['esqA', 'punta'], 'extremos'), pon({ g1: 180 }, 'cambian', 2.5, { lineal: 1 }), senala('mitadI', 'cambian'), senala('secA', 'copia'), pon({ rLA: 1 }, 'llega', .3), suelta()],
  b3: [calla(0), pon({ li: 0 }, 0, .3), pisa('tri', 0, { lado: 'I', al: .34, dura: 1.5 }), pon({ b1: 1 }, 'base', .7), senala('baseI', 'copia'), pon({ p1: 1 }, 'acostada', .4), pon({ ba: 1, pa: 1 }, 'paralela', .6), pon({ rPa: 1 }, 'paralela', .3), senala(['baseI', 'base'], 'paralela'), suelta()],
  b4: [calla(0), pon({ k2: 1, s2: 1 }, 'copia', .5), senala('ladoD', 'copia'), pon({ s2: 0 }, 'mismo', .4), pon({ t2: 1 }, 'por', .35), senala('mitadD', 'por'), pon({ g2: 180 }, 'lado', 2.3), senala('secB', 'esquina'), pon({ rLB: 1 }, 'llega', .3), suelta()],
  b4b: [calla(0), casa(0, 1.5), cam('junta', 0, 1.4), senala(['secA', 'secC', 'secB'], 'angulos'), pon({ li: 1, ld: 1 }, 'comparte', .6), senala(['ladoI', 'ladoD'], 'comparte'), pon({ rLa: 1 }, 'lado', .3), suelta()],
  b5: [calla(0), pon({ li: 0, ld: 0 }, 0, .3), cam('giro', 0, 1.2), senala('punta', 'punta'), senala('baseI', 'dos'), pon({ b2: 1 }, 'acostadas', .6), pon({ p2: 1 }, 'acostadas', .3, { mas: .5 }), senala(['baseI', 'baseD'], 'acostadas'), pon({ rDo: 1 }, 'una', .3), suelta()],
  b5b: [calla(0), pisa('encima', 0, { lado: 'D', al: .34, dura: 1.5 }), senala('apice', 'punto'), pon({ ru: 1 }, 'una', 1, { lineal: 0 }), senala('regla', 'linea'), pon({ rRe: 1 }, 'forman', .3), senala(['extI', 'extD'], 'forman'), suelta()],
  bq: [calla(0), mira('alumno'), casa(0, 1.4), senala(['secA', 'secC', 'secB'], 'angulos'), suelta('sin'), pon({ rCu: 1 }, 'Cuanto', .3)],
  s180: [mira('alumno', 0, 'asiente'), senala(['extI', 'extD'], 'lado'), suelta('recta')], s90: [mira('alumno'), senala('apice', 'esquina'), senala(['extI', 'extD'], 'recta'), suelta()], s360: [mira('alumno'), senala('apice', 'vuelta'), senala(['extI', 'extD'], 'lado'), suelta()], sns: [mira('alumno'), senala('extI', 'extremo'), senala('extD', 'otro'), suelta('Cuanto', 'abre')],
  c1: [calla(0), pon({ tr: 1 }, 0, .5), pisa('encima', 0, { lado: 'D', al: .34, dura: 1.4 }), senala('extI', 'extremo'), pon({ vu: 1 }, 'extremo', undefined, { hasta: 'vuelta', lineal: 1 }), senala('extD', 'otro'), pon({ rMv: 1 }, '180°', .3), senala(['secA', 'secC', 'secB'], 'suman'), suelta()],
  c2: [calla(0), pon({ tr: 0, vu: 0 }, 0, .4), cam('mano', 0, 1.2), pon({ vi: 1 }, 'Muevo', .4), senala('apice', 'punta'), pon({ cx: 104, cy: 52 }, 'adonde', 1.15), pon({ cx: 62, cy: 66 }, 'angulos', 1.6), pon({ cx: ALTA.cx, cy: 58 }, 'porque', 1.3), senala('regla', 'recta'), casa('porque', 1.45), suelta()],
  '~ang': [mira('alumno', 0, 'asiente'), senala('esqA', .6), senala(['extI', 'extD'], 2.4), suelta(4)], '~rec': [mira('alumno', 0, 'asiente'), senala('esqB', .6), senala(['esqA', 'punta'], 2.4), suelta(4)],
  d1: [calla(0), pon({ vi: 0, ru: 0, b1: 0, b2: 0, ba: 0, pa: 0, p1: 0, p2: 0, t1: 0, t2: 0, nA: 0, nB: 0, nC: 0 }, 0, .3), pon({ g1: 0, g2: 0 }, .2, .9), pon({ k1: 0, k2: 0 }, 1.1, .2), pisa('tri', 0, { lado: 'D', al: .4, dura: 1.5 }), cam('chato', .2, 1.3), pon({ cx: chato.cx, cy: chato.cy }, 'muy', 1.1), senala('punta', 'chato'), pon({ r20: 1 }, '20°', .3), senala('esqA', '20°'), pon({ r30: 1 }, '30°', .3), senala('esqB', '30°'), suelta()],
  dq: [mira('alumno'), casa(0, 1.2), pon({ rIn: 1 }, 'cuantos', .3), senala('punta', 'grados'), suelta()],
  t130: [mira('alumno', 0, 'asiente'), senala('punta', '130°'), suelta('Mira', 'abre')], t50: [mira('alumno'), senala(['esqA', 'esqB'], 'dos'), senala('punta', 'falta'), suelta()], t180: [mira('alumno'), senala(['esqA', 'esqB', 'punta'], 'tres'), senala(['esqA', 'esqB'], 'dos'), suelta()], tns: [mira('alumno'), senala(['esqA', 'esqB', 'punta'], 'tres'), senala(['esqA', 'esqB'], 'dos'), suelta()],
  e1: [calla(0, TRES), pon({ di: 1 }, 0, .6), ve('dial', 0, { lado: 'D', al: .4, dura: 1.3 }), senala(['esqA', 'esqB'], 'abajo'), pon({ fA: 1 }, 'abajo', 1), pon({ fB: 1 }, 'ocupan', 1), pon({ r50: 1 }, '50°', .3, { mas: .5 }), senala('punta', 'punta'), pon({ fC: 1 }, 'llena', 1.3), senala('d130', 'hasta'), pon({ rRs: 1 }, '180°', .3), pon({ rIn: 0 }, 'son', .2), pon({ r13: 1, r1C: 1 }, '130°', .3), suelta()],
  e2: [calla(0), pon({ nA: 1, nB: 1, nC: 1 }, 0, .4), pon({ cx: 104, cy: 46 }, '180°', 1.3), pon({ cx: 66, cy: 50 }, 'cualquier', 1.3), pon({ rCq: 1 }, 'juntos', .3), senala(['d20', 'd30', 'd130'], 'juntos'), suelta()],
  e3: [calla(0), ...vuelve('par', 'arriba', 0, 1.4), escribe('s', 'dos', .7), escribe('r1', 'sumalos', .9), escribe('r2', 'resta', 1.3), senala('otra', 'sale'), suelta('fin', 'abre')],
  '~sale': [ya({ fo: 0, di: 0, fA: 0, fB: 0, fC: 0, tri: 0, sA: 0, sB: 0, sC: 0, nA: 0, nB: 0, nC: 0 }), ...entra('sale', 'arriba', 0, 1.5), pon({ co: 1 }, .9, 1.6, { lineal: 1 }), senala(['w1', 'w2', 'w3'], 1.9), suelta(3.9, 'saluda')],
};
/** Con qué se explica cada frase: P pizarra · M mundo · A manos del alumno, justo antes o después · Q pregunta. */
const FORMA = { P: ['e3'], Q: ['qigual', 'qsube', 'qbaja', 'qns', 's180', 's90', 's360', 'sns', 't130', 't50', 't180', 'tns'], A: ['c2'], M: ['a1', 'a2', 'a2b', 'aq', 'b0', 'b0b', 'b1', 'b2', 'b3', 'b4', 'b4b', 'b5', 'b5b', 'bq', 'c1', 'd1', 'dq', 'e1', 'e2'] };
const PARTE = { a1: 0, b1: 1, c1: 2, d1: 3 }, frases = {}; { let p = 0; for (const f of GUION) { if (PARTE[f.id] !== undefined) p = PARTE[f.id]; frases[f.id] = Object.assign({}, f, { p }); } } Object.assign(frases, mudas({ '~ang': [5, 2, 'El ángulo A ya pasó de 90°, y los otros dos se achicaron. Los tres siguen llenando la media vuelta.'], '~rec': [5, 2, 'El ángulo B mide 90°. Los otros dos se reparten los 90° que quedan.'], '~sale': [5, 3, 'Tres triángulos distintos, y en los tres los ángulos llenan media vuelta.'] }));
const CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', uy: 'E6', escucha: 'E3', duda: 'E5' };
const dice = id => GUION.find(f => f.id === id).sub, NS = ['ns', 'No sé'], DEJA = { cx: Geo.B[0], cy: 58 };      // lo que se lee en la pregunta es lo mismo que se oye
const PASOS = [
  { d: ['a1', 'a2', 'a2b', 'aq'] },
  { id: 'q', preg: dice('aq'), ok: 'igual', ops: [['sube', 'Aumenta'], ['baja', 'Disminuye'], ['igual', 'No cambia'], NS], va: { sube: 'qsube', baja: 'qbaja', igual: 'qigual', ns: 'qns' } },
  { d: ['b0', 'b0b', 'b1', 'b2', 'b3', 'b4', 'b4b', 'b5', 'b5b', 'bq'] },
  { id: 's', preg: dice('bq'), ok: '180', ops: [['90', '90°'], ['180', '180°'], ['360', '360°'], NS], va: { 90: 's90', 180: 's180', 360: 's360', ns: 'sns' } },
  { d: ['c1', 'c2'] },
  // El alumno mueve la punta: las copias y la regla lo siguen, y la suma se vuelve a escribir sola.
  { mueve: { id: 'm', clave: 'cx', nombre: 'Dónde está la punta', min: 30, max: 140, paso: 1, unidad: 'cm', marcas: [[51, 'sobre A'], [119, 'sobre B']], lee: suma, sigue: () => ({}), deja: DEJA, misiones: [
    { preg: 'Ahora muévela tú. Haz que el ángulo A pase de 90°. ¿Cambia la suma?', meta: 42, logro: S => Geo.ang(S)[0] > 90, dice: '~ang', pista: 'Lleva la punta más allá de la esquina A, hacia la izquierda.' },
    { preg: 'Busca el triángulo donde B mide justo 90°. ¿Cuánto les queda a los otros dos?', meta: Geo.B[0], logro: S => Geo.ang(S)[1] === 90, dice: '~rec', pista: 'Pon la punta encima de la esquina B.' } ] } },
  { btn: 'Ahora, sin moverla' }, { d: ['d1', 'dq'] },
  { id: 't', preg: dice('dq'), ok: '130', ops: [['50', '50°'], ['130', '130°'], ['180', '180°'], NS], va: { 50: 't50', 130: 't130', 180: 't180', ns: 'tns' } },
  { d: ['e1', 'e2', 'e3', '~sale'] },
  { propio: 'por', preg: 'Explícaselo a alguien con tus palabras: ¿por qué los tres ángulos de cualquier triángulo suman 180°?', luego: 'Neri lo diría así: «Con dos copias giradas media vuelta, los tres ángulos se juntan en la punta. Las dos bases quedan acostadas y forman una recta, y los tres llenan un lado de esa recta: media vuelta, 180°».' },
];
const INICIA = ['a1', 'b1', 'c1', 'd1'];
const CASA = { titulo: 'Pruébalo con una hoja', pasos: ['Dobla una hoja en tres y recorta un triángulo: te saldrán tres iguales.', 'Marca sus tres esquinas con tres colores, las mismas en los tres triángulos.', 'Junta en un punto una esquina de cada color, sin dejar huecos. Pon una regla encima: ¿qué forma tiene el borde?'] };
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['Si estiras la punta', 'ella se cierra y las dos esquinas de abajo se abren'], ['Media vuelta a una copia', 'lleva su esquina a la punta y deja su base paralela a la de abajo'], ['Las dos bases', 'pasan por el mismo punto y son paralelas a la de abajo: forman una sola recta'], ['Los tres ángulos', 'llenan un lado de esa recta: A + B + C = 180°'], ['El tercer ángulo', '20° + 30° = 50°, y 180° − 50° = 130°']], vale: 'Vale para cualquier triángulo plano: alto, chato o inclinado.' };
async function mundos(T3, op, root) { return { taller: root.MundoCartulinas.abrir(T3, api), salon: await root.MundoPizarra.abrir(T3, api, op) }; }
const api = { id: 'angulos', unidad: 'geometria.triangulos', titulo: 'Los tres ángulos, en una recta', nombre: 'Neri', tema: 'Triángulos', quien: 'neri', partes: ['El triángulo', 'Juntar los ángulos', 'La suma', 'Te toca'], enunciado: 'Un triángulo puede ser alto, chato o inclinado. ¿Cuánto suman sus ángulos <b>A</b>, <b>B</b> y <b>C</b>, y por qué?', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, PIZARRA, inicio, D, mundos, conVoz: 1, pasea: 1, respaldo: 'angulos' };
return api;
});
