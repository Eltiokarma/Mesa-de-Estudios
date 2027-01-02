/* «El agua, átomo por átomo», fuera de la pizarra: las mismas 42 frases de app/pizarra/leccion-agua.js, sin cambiar ninguna. Todavía sin voz: va con subtítulos.
   Ocurre dentro de un matraz, con las moléculas del tamaño de Bruna: cada átomo pasa de un lado al otro y deja su silueta. Después, en el matraz de al lado, el alumno mete las moléculas de hidrógeno de una en una.
   La pizarra queda para las dos ecuaciones ya balanceadas. `FORMA` dice con qué se explica cada frase (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../app/pizarra/leccion-agua.js') : root.LECCIONES.agua, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('./viaje.js') : root.Viaje, n ? require('./acciones.js') : root.AccionesMundo); if (n) module.exports = api; else root.LeccionAguaMundo = api; })(typeof self !== 'undefined' ? self : globalThis, function (VIEJA, K, V, A) {
'use strict';
const GUION = VIEJA.guion, { texto, franja } = K;
/** Cuántas moléculas de cada sustancia, y cuántos átomos trae cada una. */
const D = { AGUA: { antes: [[2, { H: 2 }], [1, { O: 2 }]], despues: [[2, { H: 2, O: 1 }]] }, AMON: { antes: [[1, { N: 2 }], [3, { H: 2 }]], despues: [[2, { N: 1, H: 3 }]] }, FALTAN: 3, cuenta: (l, e) => l.reduce((s, [n, f]) => s + n * (f[e] || 0), 0) };

// ---------- Lo que se escribe, una sola vez ----------
const centro = { centro: 1 }, escrito = {
  e2: texto('[n:N₂] + [o:3] [e:H₂]  →  [o:2] [n:N][e:H₃]', 62, 42, 't', 9, centro), e1: texto('[o:2] [e:H₂] + [h:O₂]  →  [o:2] [e:H₂][h:O]', 62, 23, 't', 9, centro),
  ok: texto('[n:N: 2 y 2]   [e:H: 6 y 6]', 162, 43, 't', 6.6, centro), ok2: texto('[e:H: 4 y 4]   [h:O: 2 y 2]', 162, 24, 't', 6.6, centro), ay: texto('átomos, antes y después', 162, 9, 't', 5.4, centro),
}, grande = (k, i) => franja(escrito, k, i, i + 1, 'o'), piezas = Object.assign({ g1: grande('e2', 3), g2: grande('e2', 7), g3: grande('e1', 0), g4: grande('e1', 7) }, escrito);      // el resaltador va debajo de lo escrito
const PIZARRA = { w: 210, h: 120, piezas, marcos: { todo: [0, 0, 210, 120], arriba: [8, 60, 202, 114] }, puntos: { dibujo: [105, 86], una: [36, 46], otra: [20, 27] } };

// ---------- Cómo empieza ----------
const inicio = Object.assign({ mundo: V.quieta('matraz'), camara: V.quieta('fuera'), tilo: V.quieta('piso:llega:lado=D:al=.5'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'matraz', toma: 'par', marco: 'arriba' }, w_dib: 0,
  den: 0, gas: 1, fin: 0, agua: 1, sH: 0, sO: 0, sH2: 0, pw1: 0, pw2: 0, m1: 0, m2: 0, m3: 0, pe: 0, mal: 0, sob: 0, lz: 0, aH: 0, dH: 0, aO: 0, dO: 0, iH: 0, iO: 0, siH: 0, siO: 0, ec: 0, eA: 0, cA: 0, cD: 0, fl: 0,
  sN: 0, pn1: 0, pn2: 0, mN: 0, k3: 0, aM: 0, dM: 0, iM: 0, iN: 0, siM: 0, siN: 0, eN: 0, eH: 0, eM: 0, c2: 0, c3: 0, fl2: 0,
  rQt: 0, rHi: 0, rOx: 0, rDA: 0, rAn: 0, rSo: 0, rNd: 0, rPe: 0, rOt: 0, rFa: 0, rOm: 0, rNi: 0, rAm: 0, rF3: 0, rS6: 0, rT3: 0, rI1: 0, rI3: 0 }, Object.fromEntries(Object.keys(piezas).map(k => ['w_' + k, 0])));

// ---------- Las acciones ----------
/** Bruna mueve todo derecho y frena en seco; así también viaja la cámara cuando ella la lleva (docs/pizarra-viva.md). */
const seco = z => z * z * (2.25 - 1.25 * z), { pon: p0, ya, escribe, mira, senala, suelta, cero, entra, vuelve, ve, pisa, casa, mudas } = A(piezas, inicio, 'matraz'), pon = (o, en, dura, mas) => p0(o, en, dura, Object.assign({ curva: seco }, mas)), cuenta = (o, en, dura, mas) => p0(o, en, dura, Object.assign({ lineal: 1 }, mas)), LETRAS = Object.keys(inicio).filter(k => /^r[A-Z0-9]/.test(k)), calla = (en = 0, mas) => ({ en, dura: .2, pon: cero(LETRAS, mas) }), cam = (camara, en = 0, dura = 1.1) => ({ en, camara, dura, curva: seco });
const HACE = {
  a0: [mira('alumno'), pisa('matraz', 'Soy', { lado: 'D', al: .5, camina: 1, dura: 2.3 }), senala('matraz', 'hidrogeno'), suelta('pueden'), cam('todo', 'pueden', 1.9), pon({ den: 1 }, 'pueden', 1.7), pon({ gas: 0 }, 'pueden', .9), casa('pueden', 1.8)],
  a0b: [mira('alumno'), pon({ rQt: 1 }, 'Cuantas', .4), suelta()],
  a2: [calla(0), cam('antes', 0, 1.1), ve('o2', 'reaccionar', { lado: 'D', al: .5, dura: 1.2 }), pon({ sH: 1, rHi: 1 }, 'los', .5), senala('h2a', 'los'), pon({ sO: 1, rOx: 1 }, 'vienen', .5), senala(['h2a', 'o2'], 'moleculas'), suelta()],
  a3: [calla(0), pon({ ec: 1 }, 'escriben', .5), senala('fH', 'H₂'), senala('fO', 'O₂'), senala(['fH', 'fO'], 'el'), pon({ rDA: 1 }, 'cuenta', .3), senala(['ah1', 'ah2'], 'atomos'), suelta()],
  a4: [calla(0), cam('todo', 0, 1.1), ve('agua1', .2, { lado: 'I', al: .44, dura: 1.3 }), pon({ fl: 1 }, 'agua', .5), pon({ eA: 1 }, 'H₂O', .4), senala('fA', 'H₂O'), pon({ pw1: 1 }, 'lleva', .5), senala(['h1a', 'h1b'], 'dos'), senala('o1', 'solo'), suelta()],
  aq: [mira('alumno'), casa(0, 1.2), senala('h2a', 'H₂'), senala('o2', 'O₂'), suelta('sobra')],
  qo: [mira('alumno', 0, 'asiente'), senala('suelto', 'oxigeno'), suelta('Lo')], qh: [mira('alumno'), senala(['ah1', 'ah2'], 'hidrogenos'), senala(['ao1', 'ao2'], 'cuenta'), suelta()], qno: [mira('alumno'), senala('agua1', 'agua'), senala(['ao1', 'ao2'], 'O₂'), suelta()], qns: [mira('alumno'), senala('agua1', 'armarla'), suelta('Fijate')],
  b1: [ve('agua1', 0, { lado: 'D', al: .46, dura: 1.3 }), senala(['h2a', 'ao1'], 'dos'), pon({ m1: 1 }, 'oxigeno', 1.5), senala('agua1', 'tengo'), suelta()],
  b2: [ve('o2', 0, { lado: 'D', al: .44, dura: 1.3 }), pon({ sob: 1 }, 'oxigeno', .4), senala('suelto', 'oxigeno'), pon({ rSo: 1 }, 'suelto', .3), senala(['ao2', 'o1'], 'dos'), suelta()],
  a1: [pon({ rSo: 0 }, 0, .2), pon({ rNd: 1 }, 'no', .3), senala('suelto', 'ese'), suelta('tiene', 'abre')],
  c1: [calla(0), pon({ sob: 0 }, 0, .3), casa(0, 1.3), pon({ iH: 1, iO: 1, rAn: 1, lz: 1 }, 'inventario', .4), cuenta({ aH: 2 }, 'antes', .4), cuenta({ dH: 2 }, 'despues', .5), senala(['ha', 'hd'], 'despues'), pon({ siH: 1 }, 'cuadra', .4), cuenta({ aO: 2 }, 'oxigeno', .4), senala(['oa', 'od'], 'oxigeno'), cuenta({ dO: 1 }, 'no', .25), pon({ siO: -1 }, 'no', .4, { mas: .3 }), suelta()],
  cq: [mira('alumno'), pon({ lz: 0, rAn: 0 }, 0, .3), pon({ sob: 1, rSo: 1 }, 'ese', .4), senala('suelto', 'oxigeno'), suelta('solo')],
  rcoe: [mira('alumno', 0, 'asiente'), senala('agua1', 'molecula'), suelta('y')], rsub: [mira('alumno'), senala('od', 'atomos'), suelta('Falta')], rquita: [mira('alumno'), senala('o2', 'parejas'), suelta('si')], rns: [mira('alumno'), senala('suelto', 'oxigeno'), suelta('que#2', 'abre')],
  d0: [calla(0), pon({ sob: 0 }, 0, .3), ve('agua1', 0, { lado: 'I', al: .44, dura: 1.3 }), senala('suelto', 'meto'), pon({ pe: 1 }, 'meto', 1.5), senala('agua1', 'molecula'), cuenta({ dO: 2 }, 'queda', .3), pon({ siO: 1 }, 'queda', .5), pon({ mal: 1 }, 'H₂O₂', .3), senala('fA', 'H₂O₂'), suelta()],
  d0b: [pon({ rPe: 1 }, 'peroxido', .3), senala('agua1', 'peroxido'), pon({ rPe: 0 }, 'Si', .2), pon({ rOt: 1 }, 'numero', .3), senala('fA', 'numero'), suelta()],
  d1: [calla(0), pon({ pe: 0, mal: 0, dO: 1, siO: -1 }, 0, .8), pon({ pw2: 1 }, 'otra', .6), senala('agua2', 'molecula'), pon({ cD: 1 }, '2', .4), senala('coefD', 'grande'), suelta()],
  d2: [senala('suelto', .1), pon({ m2: 1 }, .2, 1.4), cuenta({ dO: 2 }, 'lugar', .2), pon({ siO: 1 }, 'lugar', .5), pon({ siH: 0, iH: 0 }, 'pero', .3), ve('agua2', 'pero', { lado: 'D', al: .46, dura: 1.4 }), senala('agua2', 'segunda'), pon({ rFa: 1 }, 'faltan', .3), senala(['hueco1', 'hueco2'], 'faltan'), suelta()],
  dq: [casa(0, 1.2), senala(['ah1', 'ah2'], 'molecula'), senala('h2b', 'dos'), suelta('Antes'), pon({ rI1: 1 }, 'numero', .3), senala('coefA', 'numero'), suelta()],
  s2: [calla(0, { rI1: 1 }), mira('alumno', 0, 'asiente'), senala('h2a', 'molecula'), suelta('una')], s4: [calla(0, { rI1: 1 }), mira('alumno'), senala('aguas', 'agua'), senala('h2a', 'molecula'), suelta()], snada: [calla(0, { rI1: 1 }), mira('alumno'), senala('h2a', 'molecula'), senala('aguas', 'agua'), suelta()], sns: [calla(0, { rI1: 1 }), mira('alumno'), senala('aguas', 'agua'), senala('h2a', 'llegan'), suelta()],
  e1: [calla(0), ve('agua2', 0, { lado: 'I', al: .44, dura: 1.3 }), pon({ cA: 1 }, '2', .4), senala('coefA', '2'), pon({ sH2: 1, rOm: 1 }, 'otra', .5), senala('h2b', 'otra'), pon({ rOm: 0 }, 'y', .2), pon({ m3: 1 }, 'completa', 1.5), senala('agua2', 'segunda'), suelta()],
  e3: [calla(0), pon({ iH: 1 }, 0, .3), ve('aguas', 0, { lado: 'D', al: .46, dura: 1.4 }), ya({ aH: 0, dH: 0, aO: 0, dO: 0, siO: 0 }), pon({ lz: 1 }, .1, .2), cuenta({ aH: 4 }, 'cuatro', .9), cuenta({ dH: 4 }, 'despues', .5), senala(['ha', 'hd'], 'hidrogenos'), pon({ siH: 1 }, 'y#2', .3), cuenta({ aO: 2 }, 'dos', .5), cuenta({ dO: 2 }, 'despues#2', .35), senala(['oa', 'od'], 'oxigenos'), pon({ siO: 1 }, 'despues#2', .3, { mas: .4 }), suelta()],
  e4: [pon({ lz: 0 }, 0, .3), senala(['ha', 'oa'], 'sobra'), senala('fH', 'dos'), senala('fO', 'una'), senala('fA', 'forman'), casa('forman', 1.3), suelta()],
  g1: [calla(0), pon({ iH: 0, iO: 0, siH: 0, siO: 0, ec: 0, eA: 0, fl: 0 }, 0, .3), cam('fuera2', 0, 1.4), pon({ den: 0, gas: 1 }, .1, 1), ya({ agua: 0 }, 1.2), cam('todoN', 'terminas', 1.5), pon({ den: 1 }, 'terminas', 1.4), pon({ gas: 0 }, 'terminas', .8), pon({ sN: 1, rNi: 1 }, 'nitrogeno', .5, { mas: .2 }), pon({ eN: 1 }, 'N₂', .4), senala('n2', 'N₂'), pon({ rNi: 0 }, 'hidrogeno', .2), pon({ eH: 1 }, 'H₂', .4), senala('fHn', 'H₂'), pon({ fl2: 1 }, 'para', .4), ve('amones', 'para', { lado: 'I', al: .44, dura: 1.3 }), pon({ pn1: 1, rAm: 1 }, 'amoniaco', .5), pon({ eM: 1 }, 'NH₃', .4), senala('fM', 'NH₃'), suelta()],
  g2: [calla(0), pon({ c2: 1 }, '2', .4), senala('coef2', '2'), pon({ pn2: 1 }, 'porque', .5), senala('n2', 'N₂'), pon({ mN: 1 }, 'cada', 1.4), senala(['amon1', 'amon2'], 'amoniaco'), suelta()],
  gq: [mira('alumno'), casa(0, 1.2), pon({ rF3: 1 }, 'lleva', .3), senala(['amon1', 'amon2'], 'amoniaco'), suelta('hidrogenos'), pon({ rI3: 1 }, 'numero', .3), senala('coef3', 'numero'), suelta()],
  t3: [calla(0, { rI3: 1 }), mira('alumno', 0, 'asiente'), senala('coef3', '3'), suelta('Ahora', 'abre')], t2: [calla(0, { rI3: 1 }), mira('alumno'), senala('coef3', 'moleculas'), senala(['amon1', 'amon2'], 'amoniacos'), suelta()], t6: [calla(0, { rI3: 1 }), mira('alumno'), senala(['amon1', 'amon2'], 'hidrogenos'), senala('coef3', 'molecula'), suelta()], tns: [calla(0, { rI3: 1 }), mira('alumno'), senala(['amon1', 'amon2'], 'hidrogenos'), suelta('juntalos')],
  h1: [calla(0, { rI3: 1 }), pon({ lz: 1, iM: 1 }, 0, .3), ve('amones', 0, { lado: 'I', al: .44, dura: 1.3 }), senala(['amon1', 'amon2'], 'amoniacos'), cuenta({ dM: 6 }, 'tres', 2.2), pon({ rS6: 1 }, 'seis', .3), pon({ rS6: 0, rI3: 0 }, 'Tres#2', .2), pon({ c3: 1 }, 'Tres#2', .4), senala('coef3', 'Tres#2'), pon({ rT3: 1 }, 'moleculas', .3), senala(['hh1', 'hh2', 'hh3'], 'moleculas'), cuenta({ aM: 6 }, 'traen', 1), suelta()],
  h3: [calla(0), ve('amones', 0, { lado: 'D', al: .46, dura: 1.4 }), ya({ aM: 0, dM: 0 }, .1), cuenta({ aM: 6 }, 'seis', .7), cuenta({ dM: 6 }, 'seis#2', .7), senala(['ma', 'md'], 'antes'), pon({ siM: 1 }, 'despues', .4, { mas: .4 }), pon({ iN: 1 }, 'y#2', .3), pon({ siN: 1 }, 'que', .4), senala('amones', 'formo'), suelta()],
  h4: [calla(0), pon({ lz: 0 }, 0, .3), ...vuelve('par', 'arriba', 0, 1.5), escribe('e2', 'agregar', 1.5), escribe('e1', 'porque', 1.5), suelta()],
  h5: [escribe('ok', 'cada', .9), escribe('ok2', 'antes', .9), escribe('ay', 'despues', .7), escribe('g1', 'solo', .3), escribe('g2', 'los', .3), escribe('g3', 'numeros', .4), escribe('g4', 'grandes', .4), suelta('fin', 'abre')],
  '~sale': [ya({ gas: 1, den: 0, fin: 0, sN: 0, pn1: 0, pn2: 0, eN: 0, eH: 0, eM: 0, c2: 0, c3: 0, fl2: 0, iM: 0, iN: 0, siM: 0, siN: 0, k3: 0, mN: 0, aM: 0, dM: 0 }), ...entra('sale', 'arriba', 0, 1.5), p0({ fin: 1 }, 1.5, 2.6, { lineal: 1 }), senala(['matraz', 'matraz2'], 1.7), suelta(3.6, 'saluda')],
};
/** Con qué se explica cada frase: P pizarra · M mundo · A manos del alumno, justo antes · Q pregunta. */
const FORMA = { P: ['h4', 'h5'], Q: ['qo', 'qh', 'qno', 'qns', 'rcoe', 'rsub', 'rquita', 'rns', 's2', 's4', 'snada', 'sns', 't3', 't2', 't6', 'tns'], A: ['h1'], M: ['a0', 'a0b', 'a2', 'a3', 'a4', 'aq', 'b1', 'b2', 'a1', 'c1', 'cq', 'd0', 'd0b', 'd1', 'd2', 'dq', 'e1', 'e3', 'e4', 'g1', 'g2', 'gq', 'h3'] };
const PARTE = { a0: 0, c1: 1, e1: 2, g1: 3 }, frases = {}; { let p = 0; for (const f of GUION) { if (PARTE[f.id] !== undefined) p = PARTE[f.id]; frases[f.id] = Object.assign({}, f, { p }); } } Object.assign(frases, mudas({ '~sale': [5, 3, 'En los dos matraces quedan los mismos átomos del comienzo, acomodados de otra manera.'] }));
const CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', uy: 'E6', escucha: 'E3', duda: 'E5' };
const dice = id => GUION.find(f => f.id === id).sub, NS = ['ns', 'No sé'];      // lo que se lee en la pregunta es lo mismo que se oye
const PASOS = [
  { d: ['a0', 'a0b', 'a2', 'a3', 'a4', 'aq'] },
  { id: 'q', preg: dice('aq'), ok: 'o', ops: [['h', 'Sobra un hidrógeno'], ['o', 'Sobra un oxígeno'], ['no', 'No sobra ninguno'], NS], va: { h: 'qh', o: 'qo', no: 'qno', ns: 'qns' } },
  { d: ['b1', 'b2', 'a1', 'c1', 'cq'] },
  { id: 'r', preg: dice('cq'), ok: 'coe', ops: [['sub', 'Cambiar H₂O por H₂O₂'], ['coe', 'Formar otra molécula de agua'], ['quita', 'Quitarle un oxígeno a O₂'], NS], va: { sub: 'rsub', coe: 'rcoe', quita: 'rquita', ns: 'rns' } },
  { d: ['d0', 'd0b', 'd1', 'd2', 'dq'] },
  { id: 's', preg: dice('dq'), ok: '2', ops: [['4', 'Un 4'], ['2', 'Un 2'], ['nada', 'Ninguno'], NS], va: { 4: 's4', 2: 's2', nada: 'snada', ns: 'sns' } },
  { d: ['e1', 'e3', 'e4'] }, { btn: 'Ahora, con el amoníaco' }, { d: ['g1', 'g2', 'gq'] },
  { id: 't', preg: dice('gq'), ok: '3', ops: [['2', 'Un 2'], ['3', 'Un 3'], ['6', 'Un 6'], NS], va: { 2: 't2', 3: 't3', 6: 't6', ns: 'tns' } },
  // El alumno mete el hidrógeno: cada toque es una molécula entera, y sus dos átomos buscan hueco.
  { corta: { id: 'k', clave: 'k3', con: [], hasta: D.FALTAN, desde: 1, dura: 1.2, preg: 'Compruébalo tú: mete moléculas de H₂ hasta completar los dos amoníacos.', btn: 'Meter una molécula de H₂', todos: 'Meter las que faltan', lee: n => (n === 0 ? 'A los dos amoníacos les faltan 6 hidrógenos.' : n < D.FALTAN ? `${n === 1 ? 'Entró 1 molécula' : `Entraron ${n} moléculas`}: ${2 * n} hidrógenos. Todavía faltan ${6 - 2 * n}.` : 'Entraron 3 moléculas: 6 hidrógenos. Los dos amoníacos están completos.'), dijo: 'metiste 3 moléculas de H₂ y los dos amoníacos quedaron completos' } },
  { d: ['h1', 'h3', 'h4', 'h5', '~sale'] },
  { propio: 'por', preg: 'Explícaselo a alguien con tus palabras: para que los átomos cuadren, ¿por qué no se puede cambiar H₂O por H₂O₂?', luego: 'Bruna lo diría así: «Porque H₂O₂ es otra sustancia, el peróxido de hidrógeno. Para que los átomos cuadren, agrego moléculas enteras: cambio el número grande de adelante, y la fórmula queda como está».' },
];
const INICIA = ['a0', 'c1', 'e1', 'g1'];
const CASA = { titulo: 'Pruébalo con tapas de botella', pasos: ['Junta tapas de dos colores: uno será el hidrógeno y el otro, el oxígeno.', 'Arma dos moléculas de H₂ y una de O₂, poniendo las tapas de dos en dos.', 'Con esas mismas tapas, arma todas las moléculas de H₂O que puedas. ¿Te sobra alguna tapa?'] };
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['El número pequeño', 'cuenta los átomos de una molécula: O₂ tiene 2 oxígenos'], ['Cambiar el número pequeño', 'cambia la sustancia: H₂O es agua y H₂O₂ es peróxido de hidrógeno'], ['El número grande', 'cuenta moléculas enteras: 2 H₂O son dos moléculas de agua'], ['El agua', '2 H₂ + O₂ → 2 H₂O: hay 4 hidrógenos y 2 oxígenos, antes y después'], ['El amoníaco', 'N₂ + 3 H₂ → 2 NH₃: hay 2 nitrógenos y 6 hidrógenos, antes y después']], vale: 'Balancear es contar los átomos de cada elemento antes y después, y agregar moléculas enteras hasta que cuadren. El dibujo compara el antes y el después; no muestra cómo ocurre la reacción.' };
async function mundos(T3, op, root) { return { matraz: root.MundoMatraz.abrir(T3, api), salon: await root.MundoPizarra.abrir(T3, api, op) }; }
const api = { id: 'agua', unidad: 'quimica.reacciones-y-balance', titulo: 'El agua, átomo por átomo', nombre: 'Bruna', tema: 'Balance de ecuaciones', quien: 'bruna', partes: ['El oxígeno suelto', 'Un lugar para el oxígeno', 'Ya cuadra', 'Te toca'], enunciado: 'El hidrógeno (<b>H₂</b>) y el oxígeno (<b>O₂</b>) forman agua (<b>H₂O</b>). ¿Cuántas moléculas de cada sustancia hacen falta para que no sobre ni falte ningún átomo? El dibujo compara el antes y el después; no muestra cómo ocurre la reacción.', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, PIZARRA, inicio, D, mundos, conVoz: 0, pasea: 1, respaldo: 'agua' };
return api;
});
