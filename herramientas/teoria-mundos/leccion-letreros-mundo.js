/* «Dos que se contradicen», fuera de la pizarra: las mismas frases de app/pizarra/leccion-letreros.js, sin cambiar ninguna. Todavía sin voz: va con subtítulos.
   Ocurre en el patio de una quinta: las cajas y sus letreros son de verdad, y una cuerda une a los dos que se niegan, con una sola medalla de la verdad para los dos. El alumno supone el premio en las otras cajas y cuenta verdades.
   La pizarra queda para la regla. `FORMA` dice con qué se explica cada frase (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../app/pizarra/leccion-letreros.js') : root.LECCIONES.letreros, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('./viaje.js') : root.Viaje, n ? require('./acciones.js') : root.AccionesMundo); if (n) module.exports = api; else root.LeccionLetrerosMundo = api; })(typeof self !== 'undefined' ? self : globalThis, function (VIEJA, K, V, A) {
'use strict';
const GUION = VIEJA.guion, Geo = VIEJA.geo, { texto } = K, COLOR = ['roja', 'azul', 'verde'], LETRERO = ['el rojo', 'el azul', 'el verde'];
/** Cuáles letreros aciertan si el premio está en la caja d. */
const aciertan = (d, l = Geo.dicen) => l.map((f, i) => (f(d) ? i : -1)).filter(i => i >= 0), D = { aciertan, ESTA: [0, 1, 2].filter(d => aciertan(d).length === 1)[0], CULPA: [0, 1, 2].filter(d => aciertan(d, Geo.dicen2).length === 1)[0], OTRAS: [0, 2] };

// ---------- Lo que se escribe, una sola vez ----------
const centro = { centro: 1 }, piezas = {
  r1: texto('Dos que se niegan [o:exactamente]:', 105, 45, 't', 8.2, centro), r2: texto('entre los dos hay [o:1 verdad]', 105, 30, 't', 8.2, centro), r3: texto('Si era la única, [v:los demás mienten]', 105, 11, 't', 8.2, centro),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { todo: [0, 0, 210, 120], arriba: [8, 60, 202, 114] }, puntos: { dibujo: [105, 86], una: [60, 40], otra: [60, 7] } };

// ---------- Cómo empieza ----------
const inicio = Object.assign({ mundo: V.quieta('quinta'), camara: V.quieta('quinta'), tilo: V.quieta('piso:llega:lado=D:al=.46'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'quinta', toma: 'par', marco: 'arriba' }, w_dib: 0,
  l0: 0, l1: 0, l2: 0, k0: 0, k1: 0, k2: 0, fa: 0, fp: 0, fd: 0, cu: 0, mv: 0, me: .5, ta: 0, pr: 0, su: 0, ca: 0, gu: 0, rg: 0, rg2: 0, b0: 0, b1: 0, b2: 0, q0: 0, q1: 0, q2: 0, cu2: 0, mv2: 0, me2: .5, fc: 0, re: 0,
  rQu: 0, r3P: 0, rNi: 0, rSu: 0, rSn: 0, r1V: 0, rYa: 0, rOt: 0, rAc: 0, rMi: 0, rEs: 0, rCu: 0, rEx: 0, rCh: 0, rQm: 0, rAB: 0, rMc: 0, rFu: 0 }, Object.fromEntries(Object.keys(piezas).map(k => ['w_' + k, 0])));

// ---------- Las acciones ----------
/** Faro es rápido: sale de golpe y frena al final (docs/pizarra-viva.md). */
const raudo = z => 1 - (1 - z) ** 3, { pon: p0, ya, escribe, mira, senala, suelta, cero, entra, vuelve, ve, pisa, casa, mudas } = A(piezas, inicio, 'quinta'), pon = (o, en, dura, mas) => p0(o, en, dura, Object.assign({ curva: raudo }, mas)), LETRAS = Object.keys(inicio).filter(k => /^r[A-Z0-9]/.test(k)), calla = (en = 0, mas) => ({ en, dura: .2, pon: cero(LETRAS, mas) }), cam = (camara, en = 0, dura = 1.1) => ({ en, camara, dura });
const HACE = {
  a1: [mira('alumno'), pisa('todas', 'Soy', { lado: 'D', al: .46, camina: 1, dura: 1.4 }), cam('cajas', 'estas', 1.2), senala(['roja', 'azul', 'verde'], 'cajas'), pon({ rQu: 1 }, 'premio', .3), senala('roja', 'roja'), senala('azul', 'azul'), senala('verde', 'verde'), suelta()],
  a2: [calla(0), cam('c0', 0, 1.3), pisa('roja', 0, { lado: 'D', al: .46, dura: 1.3 }), pon({ l0: 1 }, 'letrero', .6), senala('l0', 'rojo'), suelta()],
  a2b: [cam('c1', 0, .9), pisa('azul', 0, { lado: 'D', al: .46, camina: 1, dura: .9 }), pon({ l1: 1 }, 'azul', .6), senala('l1', 'dice'), suelta()],
  a2c: [cam('c2', 0, .9), pisa('verde', 0, { lado: 'D', al: .46, camina: 1, dura: .9 }), pon({ l2: 1 }, 'verde', .6), senala('l2', 'dice'), senala('roja', 'caja'), suelta()],
  a3: [calla(0), cam('cajas', 0, 1.2), pisa('todas', 0, { lado: 'D', al: .46, dura: 1.3 }), pon({ rg: 1 }, 'solo', .4), senala(['l0', 'l1', 'l2'], 'tres'), suelta()],
  a4: [mira('alumno'), pon({ r3P: 1 }, 'probar', .3), senala('roja', 'caja'), senala('azul', 'por'), senala('verde', 'caja#2'), pon({ r3P: 0 }, 'Pero', .2), pon({ rNi: 1 }, 'dos', .3), senala(['l0', 'l2'], 'letreros'), suelta()],
  aq: [calla(0), mira('alumno'), casa(0, 1.1), senala('l0', 'rojo'), senala('l2', 'verde'), senala(['l0', 'l2'], 'esos'), pon({ rAc: 1 }, 'aciertan', .3), suelta()],
  runo: [mira('alumno', 0, 'asiente'), senala(['l0', 'l2'], 'fallar'), suelta()], rnin: [mira('alumno'), senala('l0', 'rojo'), senala('l2', 'verde'), suelta()], rdos: [mira('alumno'), senala('l0', 'uno'), senala('l2', 'otro'), suelta()], rns: [mira('alumno'), senala('roja', 'roja'), senala(['l0', 'l2'], 'cual'), suelta('Despues', 'abre')],
  d2: [calla(0), pisa('todas', 0, { lado: 'D', al: .46, dura: 1.3 }), ya({ fp: 0 }), pon({ fa: 1, rSu: 1 }, 'esta', .4), senala('roja', 'roja'), pon({ k0: 1 }, 'acierta', .3), pon({ k2: -1 }, 'rojo', .3), senala('l0', 'rojo'), pon({ k0: 0, k2: 0, rSu: 0 }, 'Si#2', .2), pon({ fa: 0 }, 'Si#2', .25), ya({ fp: 1 }, 'no'), pon({ fa: 1, fd: 1 }, 'no', .4, { mas: .05 }), pon({ rSn: 1 }, 'no', .3, { mas: .4 }), pon({ k2: 1 }, 'acierta#2', .3), pon({ k0: -1 }, 'verde', .3), senala('l2', 'acierta#2'), suelta()],
  d2b: [calla(0), pon({ fa: 0, fd: 0, k0: 0, k2: 0 }, 0, .3), senala(['l0', 'l2'], 'niega'), pon({ cu: 1 }, 'niega', .8), pon({ mv: 1 }, 'otro', .3), p0({ me: 0 }, 'Pase', .6), p0({ me: 1 }, 'pase#2', .8), p0({ me: 0 }, 'acierta', .8), p0({ me: .5 }, 'miente', .6), senala(['m0', 'm1'], 'miente'), suelta()],
  d2c: [calla(0), casa(0, 1.2), senala(['l0', 'l2'], 'cual'), pon({ r1V: 1 }, 'uno', .3), pon({ r1V: 0 }, 'ya', .2), pon({ rYa: 1 }, 'ya', .3, { mas: .1 }), senala(['m0', 'm1'], 'tiene'), suelta()],
  dq: [mira('alumno'), senala('l1', 'letrero'), suelta('dice', 'abre')],
  smie: [mira('alumno', 0, 'asiente'), senala(['m0', 'm1'], 'unica'), suelta()], sver: [mira('alumno'), senala('l1', 'azul'), senala(['m0', 'm1'], 'solo'), suelta()], sfal: [mira('alumno'), senala(['l0', 'l2'], 'rojo'), senala(['m0', 'm1'], 'uno'), suelta()], sns: [mira('alumno'), senala(['l0', 'l2'], 'rojo'), senala(['m0', 'm1'], 'hay'), suelta()],
  d3: [calla(0), pon({ k1: -1 }, 'miente', .35), senala('l1', 'azul'), pon({ rOt: 1 }, 'miente', .3, { mas: .1 }), pon({ rOt: 0 }, 'dice', .2), pon({ rg: 0, cu: 0, mv: 0 }, 'dice', .3), cam('c1', 'dice', 1.1), pisa('azul', 'dice', { lado: 'D', al: .46, dura: 1.1 }), senala('l1', 'premio'), pon({ rMi: 1 }, 'esta', .3), senala('azul', 'su'), suelta()],
  d3b: [calla(0), senala('azul', 'mentira'), pon({ ta: 1 }, 'premio', .6), pon({ pr: 1 }, 'si#2', .8), senala('premio', 'esta'), pon({ rEs: 1 }, 'caja', .3), suelta('fin', 'salta')],
  c2: [calla(0), pon({ rg: 1, cu: 1, mv: 1 }, .5, .5), cam('cajas', 0, 1.2), pisa('todas', 0, { lado: 'D', al: .46, dura: 1.3 }), pon({ k1: 0 }, 0, .2), senala('premio', 'esta'), pon({ k0: -1 }, 'rojo', .3), senala('l0', 'rojo'), pon({ k1: -1 }, 'azul#2', .3), senala(['l0', 'l1'], 'azul#2'), p0({ me: 1 }, 'solo', .7), pon({ k2: 1 }, 'acierta', .3), senala('l2', 'acierta'), pon({ rCu: 1 }, 'verde', .3), casa('solo', 1.3), suelta()],
  d4: [calla(0), pon({ ta: 0, pr: 0, k0: 0, k1: 0, k2: 0, rg: 0 }, 0, .3), ya({ su: 0 }), mira('alumno', 0, 'niega'), pisa('todas', 0, { lado: 'D', al: .46, dura: 1.2 }), p0({ me: .5 }, 0, .5), senala('l0', 'uno'), senala('l2', 'niega'), pon({ rEx: 1 }, 'exactamente', .3), senala(['l0', 'l2'], 'dice'), suelta()],
  d4b: [calla(0), pon({ cu: 0, mv: 0 }, 0, .3), pon({ ca: 1 }, 'uno', .9, { curva: null }), senala('l0', 'dice'), senala('l1', 'otro'), ya({ fp: 2 }, 'los'), pon({ fa: 1 }, 'los', .4), pon({ k0: -1, k1: -1 }, 'mienten', .35), senala(['l0', 'l1'], 'mienten'), pon({ rCh: 1 }, 'esta#3', .3), senala('verde', 'esta#3'), casa('mienten', 1.3), suelta()],
  e1: [calla(0), pon({ k0: 0, k1: 0, fa: 0 }, 0, .2), pon({ gu: 1 }, 'Guardo', .9), cam('amigos', 'cajas', 1.5), pisa('amigos', 'cajas', { lado: 'D', al: .44, dura: 1.5 }), senala(['ana', 'beto', 'caro'], 'tres'), senala('maceta', 'maceta'), pon({ rg2: 1 }, 'solo', .4), suelta()],
  e2: [pon({ b0: 1 }, 'dice', .3), senala('d0', 'Fue'), pon({ b1: 1 }, 'dice#2', .3), senala('d1', 'No'), pon({ b2: 1 }, 'dice#3', .3), senala('d2', 'Yo#2'), suelta()],
  eq: [mira('alumno'), casa(0, 1.2), pon({ rQm: 1 }, 'Quien', .3), senala('maceta', 'maceta'), suelta('Ana', 'abre')],
  tcar: [mira('alumno', 0, 'asiente'), senala('caro', 'Caro'), senala(['d0', 'd1'], 'par'), suelta()], tana: [mira('alumno'), senala(['d1', 'd2'], 'aciertan'), suelta('Serian')], tbet: [mira('alumno'), senala(['d0', 'd2'], 'aciertan'), suelta('Serian')], tns: [mira('alumno'), senala(['ana', 'beto', 'caro'], 'amigos'), suelta('exactamente', 'abre')],
  f1: [calla(0), pisa('amigos', 0, { lado: 'D', al: .44, dura: 1.3 }), senala('d0', 'dice'), senala('d1', 'niega'), pon({ cu2: 1, mv2: 1 }, 'niega', .6), p0({ me2: 0 }, 'Uno', .6), p0({ me2: 1 }, 'dos', .7), p0({ me2: .5 }, 'tiene', .6), pon({ rAB: 1 }, 'unica', .3), senala(['d0', 'd1'], 'tiene'), suelta()],
  f2: [calla(0), pon({ cu2: 0, mv2: 0 }, 0, .3), cam('caro', 0, 1.1), pisa('caro', 0, { lado: 'D', al: .46, dura: 1.2 }), pon({ q2: -1, rMc: 1 }, 'miente', .35), senala('d2', 'dice'), pon({ rMc: 0 }, 'Fue#2', .2), pon({ rFu: 1, fc: 1 }, 'Fue#2', .3, { mas: .1 }), senala('caro', 'Fue#2'), suelta()],
  f3: [calla(0), pon({ cu2: 1, mv2: 1 }, .6, .5), cam('amigos', 0, 1.1), casa(0, 1.3), senala(['d0', 'd1'], 'dos'), p0({ me2: 1 }, 'siempre', .7), p0({ me2: 0 }, 'hay', .7), p0({ me2: .5 }, 'y', .5), pon({ rAB: 1 }, 'una', .3), senala(['n0', 'n1'], 'era'), suelta()],
  f4: [calla(0), ...vuelve('par', 'arriba', 0, 1.3), escribe('r1', 'una', .9), escribe('r2', 'busca', 1), escribe('r3', 'par', 1.5), senala('otra', 'mienten'), suelta('fin', 'abre')],
  '~sale': [ya({ b0: 0, b1: 0, b2: 0, q2: 0, cu2: 0, mv2: 0, fc: 0, rg2: 0 }), ...entra('sale', 'arriba', 0, 1.5), p0({ re: 1 }, 1.3, 1.6, { lineal: 1 }), senala('macetita', 2.4), suelta(3.9, 'saluda')],
};
/** Con qué se explica cada frase: P pizarra · M mundo · A manos del alumno, justo antes · Q pregunta. */
const FORMA = { P: ['f4'], Q: ['runo', 'rnin', 'rdos', 'rns', 'smie', 'sver', 'sfal', 'sns', 'tcar', 'tana', 'tbet', 'tns'], A: ['d4'], M: ['a1', 'a2', 'a2b', 'a2c', 'a3', 'a4', 'aq', 'd2', 'd2b', 'd2c', 'dq', 'd3', 'd3b', 'c2', 'd4b', 'e1', 'e2', 'eq', 'f1', 'f2', 'f3'] };
const PARTE = { a1: 0, d2: 1, d4: 2, e1: 3 }, frases = {}; { let p = 0; for (const f of GUION) { if (PARTE[f.id] !== undefined) p = PARTE[f.id]; frases[f.id] = Object.assign({}, f, { p }); } } Object.assign(frases, mudas({ '~sale': [5, 3, 'Caro plantó la flor en una maceta nueva.'] }));
const CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', uy: 'E6', escucha: 'E3', duda: 'E5' };
const dice = id => GUION.find(f => f.id === id).sub, NS = ['ns', 'No sé'], junta = l => l.map(i => LETRERO[i]).join(' y ');      // lo que se lee en la pregunta es lo mismo que se oye
const PASOS = [
  { d: ['a1', 'a2', 'a2b', 'a2c', 'a3', 'a4', 'aq'] },
  { id: 'r', preg: dice('aq'), ok: 'uno', ops: [['nin', 'Ninguno'], ['uno', 'Uno'], ['dos', 'Los dos'], NS], va: { nin: 'rnin', uno: 'runo', dos: 'rdos', ns: 'rns' } },
  { d: ['d2', 'd2b', 'd2c', 'dq'] },
  { id: 's', preg: dice('dq'), ok: 'mie', ops: [['ver', 'Dice la verdad'], ['mie', 'Miente'], ['fal', 'Falta un dato para saberlo'], NS], va: { ver: 'sver', mie: 'smie', fal: 'sfal', ns: 'sns' } },
  { d: ['d3', 'd3b', 'c2'] },
  // El alumno comprueba las otras dos cajas: en cada una supone el premio y cuenta cuántos aciertan.
  { corta: { id: 'u', clave: 'su', con: [], hasta: D.OTRAS.length, desde: 1, dura: .7, preg: '¿Y si estuviera en otra caja? Ponlo tú en las otras dos y mira cuántos letreros aciertan.', btn: 'Suponer otra caja', todos: 'Ver las dos', lee: n => { if (!n) return 'Con el premio en la azul hay una sola verdad: cumple la condición.'; const d = D.OTRAS[n - 1], l = aciertan(d); return `En la ${COLOR[d]} acertarían ${junta(l)}: ${l.length} verdades. ${n < D.OTRAS.length ? 'No cumple.' : 'Tampoco cumple: solo queda la azul.'}`; }, dijo: 'pusiste el premio en las otras dos cajas y siempre salieron 2 verdades' } },
  { d: ['d4', 'd4b'] }, { btn: 'Probar con otro caso' }, { d: ['e1', 'e2', 'eq'] },
  { id: 't', preg: dice('eq'), ok: 'car', ops: [['ana', 'Ana'], ['bet', 'Beto'], ['car', 'Caro'], NS], va: { ana: 'tana', bet: 'tbet', car: 'tcar', ns: 'tns' } },
  { d: ['f1', 'f2', 'f3', 'f4', '~sale'] },
  { propio: 'por', preg: 'Explícaselo a alguien con tus palabras: ¿por qué el letrero azul tenía que mentir, aunque no sabías cuál de los otros dos acertaba?', luego: 'Faro lo diría así: «El rojo dice que está en la roja, y el verde, que no: uno de los dos acierta, pase lo que pase. Como solo hay una verdad, ya la tiene uno de ellos. Al azul no le queda ninguna».' },
];
const INICIA = ['a1', 'd2', 'd4', 'e1'];
const CASA = { titulo: 'Juégalo en casa', pasos: ['Esconde una moneda bajo uno de tres vasos y ponle un papel a cada vaso.', 'Escribe en un papel «Está aquí» y, en otro, «No está en ese vaso», señalando al primero.', 'En el tercero escribe algo que sea falso. Dile a alguien que solo un papel dice la verdad: ¿la encuentra?'] };
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['Dos que se niegan exactamente', 'uno acierta y el otro miente, pase lo que pase'], ['La única verdad', 'ya la tiene uno de esos dos, aunque no sepas cuál'], ['El letrero azul', 'miente: si dice que no está ahí, el premio está en la azul'], ['Chocar no es negarse', '«está en la roja» y «está en la azul» pueden fallar los dos'], ['La maceta', 'Ana y Beto se niegan; entonces Caro miente, y fue Caro']], vale: 'Vale cuando hay una sola verdad y dos de ellos se niegan exactamente.' };
async function mundos(T3, op, root) { return { quinta: root.MundoQuinta.abrir(T3, api, root.Gente3D), salon: await root.MundoPizarra.abrir(T3, api, op) }; }
const api = { id: 'letreros', unidad: 'razonamiento-matematico.verdades-y-mentiras', titulo: 'Dos que se contradicen', nombre: 'Faro', tema: 'Verdades y mentiras', quien: 'faro', partes: ['Los tres letreros', 'La única verdad', 'Cuándo sirve', 'Te toca'], enunciado: 'Hay un premio en una de tres cajas. La <b>roja</b> dice: «Está aquí». La <b>azul</b>: «No está aquí». La <b>verde</b>: «No está en la roja». Solo un letrero dice la verdad; los demás mienten, es decir, lo que dicen es falso. ¿Dónde está el premio?', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, PIZARRA, inicio, D, mundos, conVoz: 0, pasea: 1, respaldo: 'letreros' }; void ve;
return api;
});
