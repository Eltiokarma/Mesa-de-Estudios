/* «Cuando el orden se da la vuelta», fuera de la pizarra: las mismas 32 frases de Nox (app/pizarra/leccion-reflejo.js), con todo su contenido. Con voz: los tiempos salen de guion-reflejo-voz.js.
   Ocurre en un muelle, de noche: las tablas son la recta, cada número es un farol y en el cero se levanta un espejo. El alumno pasa los faroles y después busca dónde se acaban los que cumplen.
   `FORMA` dice con qué se explica cada frase, y `leccion-reflejo-mundo.test.js` cuida que no falte ninguna (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../app/pizarra/leccion-reflejo.js') : root.LECCIONES.reflejo, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('./viaje.js') : root.Viaje, n ? require('./acciones.js') : root.AccionesMundo, n ? require('./hablada.js') : root.hablada, n ? require('./guion-reflejo-voz.js') : root.TIEMPOS_VOZ.reflejo); if (n) module.exports = api; else root.LeccionReflejoMundo = api; })(typeof self !== 'undefined' ? self : globalThis, function (VIEJA, K, V, A, hablada, TIEMPOS) {
'use strict';
const GUION = VIEJA.guion, { texto } = K, num = v => String(v).replace('-', '−');
/** La inecuación a·x < b, en dos pasos: primero entre |a|, que no cruza a nadie, y después por −1, que los cruza a todos. */
const inec = (a, b) => ({ a, b, medio: b / -a, borde: b / a, cumple: v => a * v < b, sale: v => a * v }), I1 = inec(-2, 6), I2 = inec(-3, 12), D = { I1, I2, PAR: [2, 5], MIN: -7, MAX: 7 };

// ---------- Lo que se escribe, una sola vez ----------
const piezas = {
  a1: texto('−2x [v:<] 6  →  [i:x > −3]', 112, 99, 't', 7.6), a2: texto('−3x [v:<] 12  →  [i:x > −4]', 112, 79, 't', 7.6),
  c1: texto('entre un negativo, [v:<] pasa a [v:>]', 14, 31, 't', 8.4), c2: texto('con el 0:  −2 · 0 = 0,  y  0 < 6', 14, 11, 't', 8.4),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { todo: [0, 0, 210, 120], izq: [6, 55, 104, 114] }, puntos: { dibujo: [55, 80], signo: [160, 92] } };

// ---------- Cómo empieza ----------
const inicio = Object.assign({ mundo: V.quieta('muelle'), camara: V.quieta('muelle'), tilo: V.quieta('piso:llega:lado=D:talla=.95'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'muelle', toma: 'dibujo', marco: 'izq' }, w_dib: 0,
  va: 2, vb: 5, la: 0, lb: 0, pa: 0, pj: 0, gh: 0, es2: 0, es: 0, br: 0, re: 0, ry: 0, ro: I1.borde, te: 0, pv: 0,
  rIn: 0, rPq: 0, rNu: 0, rGh: 0, rMe: 0, rDe: 0, rQ: 0, rPor: 0, rDi: 0, rCe: 0, rInv: 0, rX1: 0, rX2: 0, rX3: 0, rY1: 0, rY2: 0, rY3: 0, rA1: 0, rA2: 0, rA3: 0, rB1: 0, rB2: 0, rB3: 0, rFa: 0, rT: 0 }, Object.fromEntries(Object.keys(piezas).map(k => ['w_' + k, 0])));

// ---------- Las acciones ----------
const { pon, ya, escribe, mira, senala, suelta, cero, entra, vuelve, ve, pisa, casa, mudas } = A(piezas, inicio, 'muelle'), LETRAS = Object.keys(inicio).filter(k => /^r[A-Z]/.test(k)), calla = (en = 0, mas) => ({ en, dura: .3, pon: cero(LETRAS, mas) }), cam = (camara, en = 0, dura = 1.5) => ({ en, camara, dura });
/** Nox pasa los números como planea él: suben rápido y bajan despacio, sin rebote (docs/pizarra-viva.md). */
const planea = z => { const u = z * z * (3 - 2 * z); return u + .12 * Math.sin(Math.PI * u) * (1 - u); };
/** Los dos faroles de otra cuenta: se apagan, cambian de sitio a oscuras y se prenden. */
const pone = (a, b, en, apaga = .35) => [pon({ la: 0, lb: 0, gh: 0, es2: 0 }, 0, apaga), ya({ va: a, vb: b, pa: 0, pj: 0 }, apaga + .05), pon({ la: 1, lb: 1 }, en, .5)];
const HACE = {
  a0: [mira('alumno'), pisa('orilla', 'Soy', { lado: 'D', talla: .95, camina: 1, dura: 1.3 }), pon({ rIn: 1 }, '−2x', .4), suelta()],
  a0b: [mira('alumno'), cam('recta', 'Me', 2), pisa('orilla', 0, { lado: 'D', talla: .95, camina: 1, dura: .9 }), pon({ rPq: 1 }, 'signo', .4), suelta('Por', 'abre')],
  a1: [calla(0), cam('derecha', 0, 1.5), ve('nA', 'dos', { lado: 'arriba', al: .5, dura: 1.5 }), pon({ la: 1 }, '2', .5), senala('nA', '2'), pon({ lb: 1 }, '5', .5), senala('nB', '5'), pon({ rNu: 1 }, '5', .3), suelta()],
  a1b: [pon({ rNu: 1 }, 0, .2), ve('nB', 'mayor', { lado: 'D', al: .5, dura: 1.5 }), pon({ rDe: 1 }, 'derecha', .4), senala('derecha', 'derecha'), senala(['nA', 'nB'], '2'), pon({ rDe: 0 }, 'Por', .2), pon({ rMe: 1 }, '2', .4), suelta()],
  aq: [pon({ rMe: 0, rDe: 0 }, 0, .3), cam('recta', 0, 1.5), casa('Los', 1.6), senala(['nA', 'nB'], 'multiplico'), pon({ rPor: 1 }, '−1', .3), suelta('salen'), pon({ rQ: 1 }, '−2', .4)],
  qdos: [mira('alumno', 0, 'asiente'), senala(['nA', 'nB'], 'antes'), suelta()], qcin: [mira('alumno'), senala('nB', '5'), senala('cero', 'lado'), suelta('cae', 'abre')], qigu: [mira('alumno'), senala('cero', 'Caen'), suelta('uno', 'abre')], qns: [mira('alumno', 0, 'asiente'), suelta('En', 'abre')],
  b1: [calla(0), pon({ pa: 0 }, 0, .5), pon({ gh: 1, es2: 1, rNu: 1 }, .5, .3), ve('centro', 0, { lado: 'arriba', al: .34, dura: 1.3 }), pon({ pa: 2 }, 'pasa', undefined, { hasta: 'cero', lineal: 1 }), senala(['nA', 'nB'], 'pasa'), pon({ re: 1 }, 'conserva', .8), pon({ rDi: 1 }, 'distancia', .3), senala(['gB', 'nB'], 'conserva'), suelta('distancia')],
  b2: [calla(0), pon({ re: 0, rNu: 1, rGh: 1 }, 0, .4), cam('espejo', 0, 2), ve('gB', 0, { lado: 'D', al: .46, dura: 1.7 }), pon({ es: 1 }, 'El', 1.2), pon({ br: 1 }, 'espejo', .6), senala('espejo', 'espejo'), senala('gB', 'estaba'), senala('nB', 'queda'), senala(['gB', 'nB'], 'izquierda'), suelta()],
  b3: [pon({ br: 0 }, 0, .5), cam('recta', 0, 1.7), ve('gB', 0, { lado: 'D', al: .5, dura: 1.4 }), senala('gB', '5'), senala(['gB', 'gA'], 'derecha'), ve('nA', 'Ahora', { lado: 'D', al: .5, dura: 1.5 }), senala('nB', '5#2'), senala(['nB', 'nA'], 'izquierda'), suelta()],
  b4: [senala(['gA', 'gB'], 'Los'), pon({ rMe: 1 }, 'cruzaron', .4), suelta('por'), pon({ rInv: 1 }, 'invierte', .4), senala(['nA', 'nB'], 'invierte'), ve('gB', 'por', { lado: 'D', al: .46, dura: 1.6 }), suelta()],
  c1: [calla(0), ...pone(2, 6, 'mia'), ve('cartel', 0, { lado: 'D', al: .46, dura: 1.5 }), pon({ rA1: 1, rX1: 1 }, '−2x', .4), senala('cartel', '−2x'), senala(['nA', 'nB'], 'Divido'), suelta()],
  c1b: [ve('nB', 0, { lado: 'D', al: .48, dura: 1.4 }), senala(['nA', 'nB'], 'numeros'), pon({ va: 1, vb: I1.medio }, 'acercan', undefined, { hasta: 'cruzarse' }), pon({ rX1: 0 }, 'acercan', .2), pon({ rX2: 1 }, 'queda', .3), pon({ rA1: 0 }, '−x', .1), pon({ rA2: 1 }, '−x', .3), suelta()],
  cq: [casa(0, 1.3), pon({ br: 1 }, '−1', .5), senala('cero', '−1'), senala(['nA', 'nB'], 'todo'), suelta('Que', 'abre'), pon({ rFa: 1, br: 0 }, 'Que', .4)],
  rmay: [mira('alumno', 0, 'asiente'), senala('nB', '3'), suelta()], rmis: [mira('alumno'), senala('cero', 'otro'), senala(['nA', 'nB'], 'numeros'), suelta()], rtre: [mira('alumno'), senala('nB', '3'), senala('cero', 'otro'), suelta()], rns: [mira('alumno', 0, 'asiente'), senala('cero', 'otro'), suelta('cruzaron', 'abre')],
  c2: [calla(0), ya({ rA2: 1, rX2: 1 }, 0), pon({ gh: 1, es2: 1, rX2: 0 }, .2, .3), ve('centro', 0, { lado: 'arriba', al: .4, dura: 1.3 }), pon({ pj: 1 }, 'pasa', undefined, { hasta: 'orden', curva: planea }), senala(['nA', 'nB'], 'pasa'), pon({ rX3: 1 }, 'invierte', .3), pon({ rA2: 0 }, 'x', .1), pon({ rA3: 1 }, 'x', .3), ya({ ro: I1.borde }, 'cruce'), pon({ ry: 1 }, 'x', 1.2), senala('rayo', 'x'), suelta()],
  c4: [pon({ rX3: 0, rA3: 0, la: 0, lb: 0, gh: 0, es2: 0 }, 0, .5), ve('cuenta', 'pero', { lado: 'D', al: .5, dura: 1.5 }), ya({ pv: 0 }, 0), pon({ te: 1 }, '0', .5), senala('prueba', '0'), senala('rayo', 'mayor'), suelta('−2'), pon({ rT: 1 }, '−2', .3)],
  c5: [pon({ rT: 0 }, 0, .2), pon({ pv: -5 }, '−5', 1), mira('prueba', '−5'), ve('cuenta', 'mayor', { lado: 'arriba', al: .42, dura: 1.6 }), senala('aro', '−3'), senala('prueba', 'Con'), pon({ rT: 1 }, '10', .3), suelta('10')],
  '~mano': [casa(0, 1.3), pon({ rT: 0 }, 0, .2), pon({ pv: 0 }, .2, 1.1), pon({ rT: 1 }, 1.5, .3), suelta(0)],
  '~borde': [mira('prueba'), senala('aro', .2), suelta(2.6)],
  dq: [calla(0), pon({ te: 0, ry: 0 }, 0, .4), ya({ pv: 0 }, .5), ...pone(3, 12, 'Si'), cam('larga', 0, 1.7), pon({ rB1: 1, rY1: 1 }, '−3x', .4), senala(['nA', 'nB'], '−3x'), suelta()],
  tmay: [mira('alumno', 0, 'asiente'), senala('cero', 'pasos'), suelta()], tmen: [mira('alumno'), senala('cero', '0'), suelta('Pero', 'abre')], tpos: [mira('alumno'), senala('cero', '0'), suelta('Pero', 'abre')], tns: [mira('alumno', 0, 'asiente'), senala(['nA', 'nB'], 'primero'), senala('cero', 'quita'), suelta()],
  e1: [calla(0), ya({ rB1: 1, rY1: 1 }), ve('nB', 0, { lado: 'D', al: .46, dura: 1.3 }), senala(['nA', 'nB'], 'dividir'), pon({ rY1: 0 }, 'dividir', .2), pon({ va: 1, vb: I2.medio }, 'dividir', undefined, { hasta: '−x' }), pon({ rY2: 1 }, '−x', .3), pon({ rB1: 0 }, '−x', .1), cam('recta', 'Ningun', 1.7), pon({ rB2: 1 }, 'Ningun', .3), senala(['nA', 'nB'], 'orden'), suelta()],
  e2: [ve('centro', 0, { lado: 'arriba', al: .4, dura: 1.5 }), pon({ gh: 1, es2: 1, rY2: 0 }, .2, .3), senala(['nA', 'nB'], 'quitar'), pon({ pj: 1 }, 'pasa', undefined, { hasta: 'cero', curva: planea }), pon({ rY3: 1 }, 'cruza', .3), ya({ ro: I2.borde }, 'cruza'), pon({ rB2: 0 }, 'x', .1), pon({ rB3: 1 }, 'x', .3), pon({ ry: 1 }, 'x', 1.1), senala('rayo', 'x'), suelta()],
  e5: [calla(0), pon({ ry: 0 }, 0, .4), ...pone(2, 5, .5), cam('espejo', 0, 1.9), ve('gB', 0, { lado: 'D', al: .46, dura: 1.6 }), pon({ gh: 1, es2: 1, rNu: 1, rGh: 1 }, 1.1, .3), pon({ br: 1 }, 'vuelta', .5), pon({ pj: 1 }, 'numeros', undefined, { hasta: 'cero', curva: planea }), senala(['nA', 'nB'], 'reflejan'), pon({ rInv: 1 }, 'cruzan', .4), suelta()],
  e6: [calla(0), pon({ br: 0 }, 0, .3), ...vuelve('dibujo', 'izq', 0, 1.2), escribe('a1', 'divides', .7), escribe('a2', undefined, .7), escribe('c1', 'invierte', .8), escribe('c2', 'comprueba', .8), suelta()],
  '~sale': [...entra('sale', 'izq', 0, 1.4), ya({ rNu: 0 }), ve('nB', 1.6, { lado: 'D', al: .46, dura: 2.4 }), mira('espejo', 1.6), suelta(4.4, 'saluda'), casa(5.4)],
};
/** Con qué se explica cada frase: P pizarra · M mundo · A manos del alumno, justo antes · Q pregunta. */
const FORMA = { P: ['e6'], Q: ['qdos', 'qcin', 'qigu', 'qns', 'rmay', 'rmis', 'rtre', 'rns', 'tmay', 'tmen', 'tpos', 'tns'], A: ['b1'], M: ['a0', 'a0b', 'a1', 'a1b', 'aq', 'b2', 'b3', 'b4', 'c1', 'c1b', 'cq', 'c2', 'c4', 'c5', 'dq', 'e1', 'e2', 'e5'] };
const frases = hablada(Object.assign(Object.fromEntries(GUION.map(f => [f.id, f])), mudas({ '~mano': [2.2, 2, 'Ahora muévelo tú. Empieza en el 0.'], '~borde': [4.6, 2, 'En el −3 sale 6, y 6 no es menor que 6. Por eso el −3 se queda fuera.'], '~sale': [6.9, 3, 'Nox también pasa al otro lado del cero, a la misma distancia.'] })), TIEMPOS);
const CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', uy: 'E6', escucha: 'E3', duda: 'E5' };
const dice = id => frases[id].sub, NO = ['ns', 'No sé'];
const PASOS = [
  { d: ['a0', 'a0b', 'a1', 'a1b', 'aq'] }, { id: 'q', preg: dice('aq'), ok: 'dos', ops: [['cin', '−5'], ['dos', '−2'], ['igu', 'Son iguales'], NO], va: { dos: 'qdos', cin: 'qcin', igu: 'qigu', ns: 'qns' } },
  // El alumno pasa los faroles: cada toque lleva uno al otro lado del cero.
  { corta: { id: 'c', clave: 'pa', con: [], hasta: 2, dura: 1.5, preg: 'Pásalos tú al otro lado del cero.', btn: 'Multiplicar por −1', todos: 'Pasar los dos', lee: n => ['El 2 y el 5 están a la derecha del cero.', 'El 2 pasó al −2. Sigue a 2 pasos del cero.', 'El 5 pasó al −5. Sigue a 5 pasos del cero.'][n], dijo: 'pasaste el 2 y el 5 al otro lado del cero, y el orden se invirtió' } },
  { d: ['b1', 'b2', 'b3', 'b4'] }, { btn: 'Vamos con −2x < 6' }, { d: ['c1', 'c1b', 'cq'] },
  { id: 'r', preg: dice('cq'), ok: 'may', ops: [['mis', 'x < −3'], ['may', 'x > −3'], ['tre', 'x > 3'], NO], va: { may: 'rmay', mis: 'rmis', tre: 'rtre', ns: 'rns' } },
  { d: ['c2', 'c4', 'c5', '~mano'] },
  // El alumno busca dónde se acaban los que cumplen: cada número muestra su cuenta.
  { mueve: { id: 'm', clave: 'pv', nombre: 'x', unidad: '', min: D.MIN, max: D.MAX, paso: 1, marcas: [[-7, '−7'], [0, '0'], [7, '7']], lee: S => { const v = S.pv, s = I1.sale(v); return I1.cumple(v) ? `Cumple, porque ${num(s)} es menor que 6.` : `No cumple, porque ${num(s)} no es menor que 6.`; }, sigue: () => ({}), misiones: [{ preg: 'Lleva el farol blanco a la izquierda. ¿Cuál es el primero que ya no cumple?', logro: S => S.pv === I1.borde, dice: '~borde', pista: 'Baja de uno en uno y mira si el resultado todavía es menor que 6.' }], deja: { pv: I1.borde } } },
  { btn: 'Probar con otra inecuación' }, { d: ['dq'] },
  { id: 't', preg: dice('dq'), ok: 'may', ops: [['men', 'x < −4'], ['may', 'x > −4'], ['pos', 'x > 4'], NO], va: { may: 'tmay', men: 'tmen', pos: 'tpos', ns: 'tns' } },
  { d: ['e1', 'e2', 'e5', 'e6', '~sale'] },
  { propio: 'por', preg: 'Explícaselo a alguien con tus palabras: ¿por qué el signo se da la vuelta?', luego: 'Nox lo diría así: «Porque multiplicar por −1 pasa cada número al otro lado del cero, a la misma distancia. El que estaba más a la derecha queda más a la izquierda. Se cruzaron, y el signo cuenta ese cruce».' },
];
const INICIA = ['a0', 'b1', 'c1', 'dq'];
const CASA = { titulo: 'Pruébalo con una hoja', pasos: ['Dibuja una recta en una hoja, con el 0 justo en un doblez, y marca con plumón el 1, el 3 y el 4.', 'Apuesta: al doblar la hoja por el 0, ¿cuál quedará más a la izquierda?', 'Dóblala y calca las marcas al otro lado. ¿En qué orden quedaron?'] };
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['Al multiplicar por −1', 'cada número pasa al otro lado del cero, a la misma distancia'], ['Por qué se invierte el signo', '2 < 5, pero −2 > −5: los números se cruzaron'], ['−2x < 6', 'entre 2 queda −x < 3; por −1 queda x > −3'], ['El borde no entra', 'con −3 sale 6, y 6 no es menor que 6'], ['−3x < 12', 'entre 3 queda −x < 4; por −1 queda x > −4'], ['Siempre comprueba', 'con el 0: −2 · 0 = 0, y 0 < 6']], vale: 'Vale cuando multiplicas o divides los dos lados por un número negativo. Con uno positivo, el signo se queda igual.' };
async function mundos(T3, op, root) { return { muelle: root.MundoMuelle.abrir(T3, api, root.Lugar3D), salon: await root.MundoPizarra.abrir(T3, api, op) }; }
const api = { id: 'reflejo', unidad: 'algebra.inecuaciones', titulo: 'Cuando el orden se da la vuelta', nombre: 'Nox', tema: 'Inecuaciones', quien: 'nox', partes: ['El orden en la recta', 'Un espejo en el cero', 'La inecuación', 'Te toca'], enunciado: 'Para resolver <b>−2x &lt; 6</b> divides entre −2, y el signo <b>&lt;</b> pasa a ser <b>&gt;</b>. ¿Por qué?', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, PIZARRA, inicio, D, mundos, conVoz: 1, pasea: 1, respaldo: 'reflejo' };
return api;
});
