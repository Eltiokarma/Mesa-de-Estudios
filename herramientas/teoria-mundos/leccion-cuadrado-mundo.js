/* «El cuadrado más grande que entra justo», fuera de la pizarra: las mismas frases de Luma (app/pizarra/leccion-cuadrado.js), con todo su contenido. Con voz: los tiempos salen de guion-cuadrado-voz.js.
   Ocurre en su escritorio, con la cartulina sobre el tapete de corte y una regla por lado. El alumno prueba lados de tarjeta y, al final, quita él mismo los cuadrados de otra cartulina.
   `FORMA` dice con qué se explica cada frase, y `leccion-cuadrado-mundo.test.js` cuida que no falte ninguna (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../app/pizarra/leccion-cuadrado.js') : root.LECCIONES.cuadrado, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('./viaje.js') : root.Viaje, n ? require('./acciones.js') : root.AccionesMundo, n ? require('./hablada.js') : root.hablada, n ? require('./guion-cuadrado-voz.js') : root.TIEMPOS_VOZ.cuadrado); if (n) module.exports = api; else root.LeccionCuadradoMundo = api; })(typeof self !== 'undefined' ? self : globalThis, function (VIEJA, K, V, A, hablada, TIEMPOS) {
'use strict';
const GUION = VIEJA.guion, { texto } = K;
/** Quita el cuadrado más grande una y otra vez: [u, v, lado] de cada uno, y lo que va quedando. */
function quita(a, b) { const cuadrados = [], quedan = [[a, b]]; let u = 0, w = a, h = b; while (w > 0 && h > 0) { const l = Math.min(w, h); cuadrados.push(w >= h ? [u, 0, l] : [u, h - l, l]); if (w >= h) { u += l; w -= l; } else h -= l; quedan.push([w, h]); } return { a, b, cuadrados, quedan, mcd: cuadrados[cuadrados.length - 1][2] }; }
const mcd = (a, b) => (b ? mcd(b, a % b) : a), TRES = quita(15, 9), SEIS = [[12, 0], [12, 6], [0, 0], [6, 0], [0, 6], [6, 6]], CUATRO = (() => { const o = [[12, 0], [16, 0]]; for (const v of [0, 4, 8]) for (const u of [0, 4, 8, 12, 16]) if (v || u < 12) o.push([u, v]); return o; })(), D = { UNA: quita(18, 12), DOS: quita(20, 12), TRES, SEIS, CUATRO, UNA_4: 12, MIN: 2, MAX: 12, mcd, quita };

// ---------- Lo que se escribe, una sola vez ----------
const piezas = {
  a1: texto('18 − 12 = [o:6],   12 − 6 − 6 = 0', 14, 42, 't', 7.4), a2: texto('MCD(18, 12) = [o:6]', 140, 42, 't', 7),
  b1: texto('20 − 12 = 8,   12 − 8 = [o:4],   8 − 4 − 4 = 0', 14, 25, 't', 7.6), b2: texto('MCD(20, 12) = [o:4]', 14, 9, 't', 7.6),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { todo: [0, 0, 210, 120], izq: [20, 54, 130, 115] }, puntos: { dibujo: [75, 84], ultimo: [110, 66] } };

// ---------- Cómo empieza ----------
const inicio = Object.assign({ mundo: V.quieta('escritorio'), camara: V.quieta('cuarto'), tilo: V.quieta('piso:llega:lado=D:talla=.62'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'escritorio', toma: 'dibujo', marco: 'izq' }, w_dib: 0,
  hx: 0, tl: 4, nt: 0, so: 0, q1: 0, f1: 0, ti: 0, ft: 0, fi: 0, gr: 0, n6: 0, gd: 0, gl: 8, gu: 12, p1: 0, p8: 0, p4: 0, nb: 0, lz: 0, ct: 0,
  r18: 0, r12: 0, rDu: 0, rL4: 0, r3j: 0, rS2: 0, rPr: 0, rE12: 0, rSe: 0, rE6: 0, rR1: 0, rMe: 0, rTi: 0, r36: 0, r26: 0, rNo: 0, rBq: 0, rM1: 0, r20: 0, r12b: 0, rB12: 0, rB8: 0, rAl: 0, rR2: 0, r54: 0, r34: 0, rM2: 0, rE1: 0, rE2: 0, rC3: 0, rM3: 0 }, Object.fromEntries(Object.keys(piezas).map(k => ['w_' + k, 0])));

// ---------- Las acciones ----------
const { pon, ya, escribe, mira, senala, suelta, cero, entra, vuelve, ve, pisa, casa, mudas } = A(piezas, inicio, 'escritorio'), LETRAS = Object.keys(inicio).filter(k => /^r[A-Z0-9]/.test(k)), calla = (en = 0, mas) => ({ en, dura: .3, pon: cero(LETRAS, mas) }), cam = (camara, en = 0, dura = 1.6) => ({ en, camara, dura });
/** Luma desliza las cosas sin apuro: salen despacio y se posan (docs/pizarra-viva.md). */
const posa = z => 1 - (1 - z) * (1 - z) * (1 + .4 * Math.sin(Math.PI * z));
const arriba = { lado: 'arriba', al: .3, dura: 1.9 }, der = { lado: 'D', al: .5, dura: 1.9 };
const HACE = {
  a2: [mira('alumno'), pisa('papel', 'cartulina', { lado: 'D', talla: .62, camina: 1, dura: 2.2 }), cam('hoja', 'cartulina', 2.4), senala('papel', 'hare'), suelta('cuadradas')],
  a1: [ve('papel', 0, der), pon({ r18: 1 }, '18', .3), senala('largo', '18'), pon({ r12: 1 }, '12', .3), senala(['largo', 'alto'], '12'), suelta('no')],
  a0: [ve('papel', 'mas', arriba), pon({ rDu: 1 }, 'Cuanto', .4), suelta('Cuanto', 'abre')],
  a3: [calla(0), ya({ tl: 4 }), ve('papel', 0, der), pon({ nt: 1 }, 'lado', .8, { lineal: 1 }), pon({ rL4: 1 }, '4', .3), senala('lado4', '4'), senala('columna', 'alto'), pon({ nt: 3 }, 'alto', undefined, { hasta: 'tres', lineal: 1 }), pon({ r3j: 1 }, 'tarjetas', .3), suelta()],
  a4: [pon({ r3j: 0, rL4: 0 }, 0, .3), senala('fila', 'largo'), pon({ nt: D.UNA_4 }, 'largo', undefined, { hasta: 'cuatro', lineal: 1 }), pon({ so: 1, rS2: 1 }, 'sobran', .5), senala('sobra', 'sobran'), suelta('El')],
  aq: [casa(0, 1.5), suelta('que', 'abre')],
  qdos: [mira('alumno', 0, 'asiente'), senala('largoM', '18'), senala(['largoM', 'altoM'], '12'), suelta()], qmenor: [mira('alumno'), senala('sobra', 'sobraron'), suelta()], quno: [mira('alumno'), senala('altoM', '12'), senala('sobra', 'sobro'), suelta()], qns: [mira('alumno', 0, 'asiente'), senala(['largoM', 'altoM'], 'dos'), suelta('ninguno', 'abre')],
  '~prueba': [calla(0), ya({ nt: 99 }), pon({ rPr: 1 }, .1, .3), casa(0, 1.2), suelta(0)],
  '~justo': [mira('papel'), suelta(1.6, 'abre')],
  b0: [calla(0), pon({ so: 0 }, 0, .3), ve('papel', 0, der), pon({ nt: 0 }, 'Mejor', 1.5), senala('papel', 'quito'), ya({ tl: 4 }, 'miro'), suelta('miro', 'abre')],
  b1: [pon({ q1: 1 }, 'cuadrado', 1.5), senala('q12', 'cuadrado'), pon({ rE12: 1 }, '12', .3), senala('lado12', '12'), pon({ r12: 1 }, 'alto', .3), senala(['lado12', 'esq12'], 'como'), suelta()],
  b1b: [pon({ r12: 0 }, 0, .2), ve('papel', 0, arriba), pon({ f1: 1, rSe: 1 }, 'llena', .6), senala('q12', 'llena'), senala('lado12', 'entra'), suelta()],
  b2: [calla(0), cam('tira', 'costado', 1.9), ve('papel', 'cuenta', der), pon({ ti: 1, ft: .6 }, 'tira', 1), senala('tira', 'tira'), pon({ rE6: 1 }, '6', .3), senala('anchoT', '6'), pon({ rR1: 1 }, '18', .4), suelta()],
  b2b: [calla(0), pon({ gr: 1 }, 'lado', 1.4, { lineal: 1 }), senala('q12', 'lado'), pon({ fi: 1 }, 'ninguna', .5), senala('filo', 'ninguna'), pon({ rMe: 1 }, 'medias', .3), suelta()],
  b2c: [pon({ rMe: 0, fi: 0 }, 0, .3), pon({ ft: 1, rTi: 1 }, 'tira', .6), senala(['q12', 'tira'], 'tambien'), suelta()],
  b3: [calla(0), pon({ gr: 0 }, 0, .5), senala('tira', 'tira'), pon({ rE6: 1 }, '6', .3), pon({ n6: 2 }, 'entran', undefined, { hasta: 'tarjetas', lineal: 1 }), senala(['tarj', 'tarj2'], 'dos'), suelta()],
  b4: [calla(0), cam('hoja', 0, 1.5), ve('papel', 'cuadrado', arriba), pon({ n6: 6 }, 'Tambien', undefined, { hasta: 'tarjetas', lineal: 1 }), senala('otras', 'otras'), suelta()],
  b5: [ve('papel', 0, der), pon({ r36: 1 }, '3', .4), senala('largoM', '3'), pon({ r26: 1 }, '2', .4), senala(['largoM', 'altoM'], '2'), suelta('El', 'abre')],
  bq: [calla(0), casa(0, 1.5), pon({ rBq: 1 }, 'grande', .4), suelta('Pero', 'abre')],
  stira: [mira('alumno', 0, 'asiente'), senala('tira', 'tira'), senala('anchoT', '6'), suelta()], smitad: [mira('alumno'), pon({ rBq: 0 }, 0, .2), ya({ gl: 9, gu: 0 }), pon({ gd: 1, rNo: 1 }, '9', .4), senala('grande', '9'), suelta()], sdiv: [mira('alumno'), senala('tarj', '6'), suelta('pero', 'abre')], sns: [mira('alumno', 0, 'asiente'), senala('tira', 'tira'), suelta()],
  c1: [calla(0), pon({ gd: 0, n6: 0 }, 0, .7), ya({ gl: 8, gu: 12 }, .75), ve('papel', 0, der), senala('largoM', '18'), senala(['largoM', 'altoM'], '12'), senala('tira', 'sobra'), pon({ rE6: 1 }, '6', .3), suelta()],
  c2: [pon({ gd: 1, rNo: 1 }, 'mas', .7), senala('grande', 'mas'), suelta('ahi'), pon({ gd: 0, rNo: 0 }, 'Por', .4), pon({ n6: 2 }, 'tarjeta', 1.3, { lineal: 1 }), senala('tarj', 'es'), suelta()],
  c3: [calla(0), pon({ n6: 6 }, 'mayor', 1.8, { lineal: 1 }), senala('largoM', '18'), senala(['largoM', 'altoM'], '12'), pon({ rM1: 1 }, 'llama', .4), suelta()],
  d1: [calla(0), ve('papel', 0, { lado: 'D', al: .5, dura: 1.9 }), pon({ hx: 1 }, 'otra', 1.9, { curva: posa }), cam('dos', 'otra', 1.9), pon({ r20: 1 }, '20', .3), senala('lado20', '20'), pon({ r12b: 1 }, '12', .3), senala(['lado20', 'alto'], '12'), suelta(), ya({ q1: 0, f1: 0, ti: 0, ft: 0, n6: 0 }, 'alto')],
  d2: [calla(0), pon({ p1: 1, rB12: 1 }, 'cuadrado', 1.1), senala('q12', 'cuadrado'), pon({ rB8: 1 }, '8', .4), senala('tira8', 'tira'), suelta()],
  dq: [casa(0, 1.5), pon({ rB12: 0 }, 0, .2), senala('tira8', 'tira'), pon({ rAl: 1 }, '12', .4), suelta('Repite', 'abre')],
  t4: [mira('alumno', 0, 'asiente'), senala('tira8', 'Mira'), suelta()], t8: [mira('alumno'), senala('tira8', 'ancho'), suelta('sobran', 'abre')], t2: [mira('alumno'), senala(['largoM', 'altoM'], 'divide'), suelta()], tns: [mira('alumno', 0, 'asiente'), senala('tira8', 'tira'), suelta('mira', 'abre')],
  e1: [calla(0), ya({ rB8: 1 }), ve('papel', 0, der), pon({ p8: 1 }, 'cuadrado', 1.2), senala('q8', 'cuadrado'), pon({ p4: 1 }, 'sobran', .9), senala('resto', 'sobran'), pon({ rR2: 1, rB8: 0 }, '12', .4), suelta()],
  e2: [calla(0), pon({ nb: 2 }, 'entran', undefined, { hasta: 'tarjetas', lineal: 1 }), senala('resto', 'pedazo'), senala(['ult1', 'ult2'], 'dos'), suelta()],
  e4: [pon({ nb: CUATRO.length }, 'cuenta', undefined, { hasta: 'todo', lineal: 1 }), pon({ r54: 1 }, '5', .4), senala('largoM', '5'), pon({ r34: 1 }, '3', .4), senala(['largoM', 'altoM'], '3'), suelta()],
  e3: [calla(0), ve('papel', 0, der), pon({ nb: 2 }, 0, 1, { lineal: 1 }), senala('resto', 'ultimo'), pon({ rM2: 1 }, 'maximo', .4), suelta()],
  e5: [calla(0), pon({ nb: 0 }, 0, .6, { lineal: 1 }), pon({ lz: 1, rE1: 1 }, 'lado', .7), senala('todo', 'todo'), pon({ rE1: 0 }, 'tambien', .2), pon({ lz: 3 }, 'tambien', undefined, { hasta: 'sobra', lineal: 1 }), pon({ rE2: 1 }, 'sobra', .3), senala(['todo', 'resto'], 'sobra'), suelta()],
  e6: [calla(0), pon({ lz: 0 }, 0, .3), ...vuelve('dibujo', 'izq', 0, 1.6), escribe('a1', 'cuadrado', 1.7), escribe('a2', undefined, .8), escribe('b1', 'hasta', 1.6), suelta()],
  e7: [escribe('b2', 'ultimo', 1.4), suelta()],
  '~otra': [...entra('tres', 'izq', 0, 1.4), ya({ hx: 2, ct: 0, p1: 0, p8: 0, p4: 0 }), pon({ rC3: 1 }, 1.3, .3), suelta(0)],
  '~sale': [calla(0), pon({ rM3: 1 }, .1, .3), ve('pila', 0, { lado: 'D', al: .44, dura: 2 }), senala('pila', .8), suelta(3.2, 'celebra'), casa(3.6, 1.6)],
};
/** Con qué se explica cada frase: P pizarra · M mundo · A manos del alumno, justo antes · Q pregunta. */
const FORMA = { P: ['e6', 'e7'], Q: ['qdos', 'qmenor', 'quno', 'qns', 'stira', 'smitad', 'sdiv', 'sns', 't4', 't8', 't2', 'tns'], A: ['b0'], M: ['a2', 'a1', 'a0', 'a3', 'a4', 'aq', 'b1', 'b1b', 'b2', 'b2b', 'b2c', 'b3', 'b4', 'b5', 'bq', 'c1', 'c2', 'c3', 'd1', 'd2', 'dq', 'e1', 'e2', 'e4', 'e3', 'e5'] };
const frases = hablada(Object.assign(Object.fromEntries(GUION.map(f => [f.id, f])), mudas({ '~prueba': [1.9, 0, 'Prueba tú con otros lados.'], '~justo': [3.4, 0, 'Con ese lado no sobra nada. ¿Será el más grande?'], '~otra': [2.8, 3, 'Ahora tú, con una de 15 cm por 9 cm.'], '~sale': [5.6, 3, 'El último cuadrado mide 3 cm: es el máximo común divisor de 15 y 9.'] })), TIEMPOS);
const CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', uy: 'E6', escucha: 'E3', duda: 'E5' };
const dice = id => frases[id].sub, NO = ['ns', 'No sé'], entran = (l, a) => { const n = Math.floor(a / l), s = a - n * l; return `${n === 1 ? 'entra 1' : `entran ${n}`} y ${s ? `${s === 1 ? 'sobra' : 'sobran'} ${s} cm` : 'no sobra nada'}`; }, cm = ([a, b]) => `${a} cm por ${b} cm`;
const PASOS = [
  { d: ['a2', 'a1', 'a0', 'a3', 'a4', 'aq'] }, { id: 'q', preg: dice('aq'), ok: 'dos', ops: [['menor', 'Ser menor que 12'], ['uno', 'Dividir solo a 12'], ['dos', 'Dividir a 18 y a 12'], NO], va: { dos: 'qdos', menor: 'qmenor', uno: 'quno', ns: 'qns' } },
  { d: ['~prueba'] },
  // El alumno prueba lado por lado: la cartulina se llena con ese y se ve lo que sobra.
  { mueve: { id: 'm', clave: 'tl', nombre: 'Lado', unidad: 'cm', min: D.MIN, max: D.MAX, paso: 1, marcas: [[2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10'], [12, '12']], lee: S => `A lo largo ${entran(S.tl, 18)}. A lo alto ${entran(S.tl, 12)}.`, sigue: S => ({ so: 1, nt: 99, rPr: 1, tl: Math.round(S.tl) }), misiones: [{ preg: 'Elige un lado que llene toda la cartulina sin que sobre nada.', logro: S => 18 % S.tl === 0 && 12 % S.tl === 0, dice: '~justo', pista: 'Tiene que entrar un número exacto de veces en 18 y también en 12.' }], deja: { tl: 6, so: 1, nt: 99 } } },
  { d: ['b0', 'b1', 'b1b', 'b2', 'b2b', 'b2c', 'b3', 'b4', 'b5', 'bq'] },
  { id: 's', preg: dice('bq'), ok: 'tira', ops: [['mitad', 'Porque 6 es la mitad de 12'], ['tira', 'Porque no entraría en la tira'], ['div', 'Porque 6 divide a 18 y a 12'], NO], va: { tira: 'stira', mitad: 'smitad', div: 'sdiv', ns: 'sns' } },
  { d: ['c1', 'c2', 'c3'] }, { btn: 'Probar con otra cartulina' }, { d: ['d1', 'd2', 'dq'] },
  { id: 't', preg: dice('dq'), ok: '4', ops: [['8', '8 cm'], ['4', '4 cm'], ['2', '2 cm'], NO], va: { 4: 't4', 8: 't8', 2: 't2', ns: 'tns' } },
  { d: ['e1', 'e2', 'e4', 'e3', 'e5', 'e6', 'e7', '~otra'] },
  // Y ahora los quita él: cada toque se lleva el cuadrado más grande que entra.
  { corta: { id: 'c', clave: 'ct', con: [], hasta: TRES.cuadrados.length, dura: 1.3, preg: 'Quita el cuadrado más grande, hasta que no quede nada.', btn: 'Quitar un cuadrado', todos: 'Quitar todos', lee: n => (n === 0 ? `La cartulina mide ${cm(TRES.quedan[0])}.` : n < TRES.cuadrados.length ? `Quitaste uno de ${TRES.cuadrados[n - 1][2]} cm. Queda un pedazo de ${cm(TRES.quedan[n])}.` : `El último mide ${TRES.mcd} cm, y no queda nada.`), dijo: `quitaste cuadrados de ${TRES.cuadrados.map(q => q[2]).join(', ')} cm, y el último dice el MCD` } },
  { d: ['~sale'] },
  { propio: 'por', preg: 'Explícaselo a alguien con tus palabras: ¿por qué puedes quitar el cuadrado grande y mirar solo lo que sobra?', luego: 'Luma lo diría así: «Porque la tarjeta entra exacto en ese cuadrado: seguro se llena. Entonces ninguna tarjeta pasa a medias, y lo que sobra también tiene que llenarse con tarjetas enteras. Basta con encontrar la que llena lo que sobra».' },
];
const INICIA = ['a2', 'b0', 'c1', 'd1'];
const CASA = { titulo: 'Pruébalo con una hoja', pasos: ['Corta una hoja para que mida 20 cm por 8 cm.', 'Antes de doblarla, apuesta: ¿cuánto medirá el cuadrado más grande que la llena sin que sobre nada?', 'Dobla el cuadrado más grande que entra, córtalo y repite con lo que sobra. Mide el último.'] };
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['El lado que no deja sobras', 'divide a los dos: entra exacto en el largo y en el alto'], ['Por qué se puede quitar el cuadrado', 'se llena seguro, y ninguna tarjeta pasa a medias a lo que sobra'], ['18 cm por 12 cm', '18 − 12 = 6, y el 6 llena la tira: MCD(18, 12) = 6'], ['20 cm por 12 cm', '20 − 12 = 8 y 12 − 8 = 4: MCD(20, 12) = 4'], ['La que quitaste tú', `15 − 9 = 6 y 9 − 6 = 3: MCD(15, 9) = ${TRES.mcd}`], ['Por qué no hay una más grande', 'no cabe en el último pedazo']], vale: 'Vale para dos medidas enteras, en la misma unidad.' };
async function mundos(T3, op, root) { return { escritorio: root.MundoEscritorio.abrir(T3, api, root.Lugar3D), salon: await root.MundoPizarra.abrir(T3, api, op) }; }
const api = { id: 'cuadrado', unidad: 'aritmetica.mcd-y-mcm', titulo: 'El cuadrado más grande que entra justo', nombre: 'Luma', tema: 'Máximo común divisor', quien: 'luma', partes: ['La cartulina', 'Quitar cuadrados', 'Por qué el 6', 'Te toca'], enunciado: 'Luma hará tarjetas cuadradas, todas iguales, con una cartulina de <b>18 cm por 12 cm</b>, sin que sobre nada. ¿Cuánto mide <b>el lado más grande</b> que puede usar?', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, PIZARRA, inicio, D, mundos, conVoz: 1, pasea: 1, respaldo: 'cuadrado' };
return api;
});
