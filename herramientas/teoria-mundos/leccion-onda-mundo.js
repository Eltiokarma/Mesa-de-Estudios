/* «La altura del punto que gira», fuera de la pizarra: las mismas frases de Mara (app/pizarra/leccion-onda.js), con todo su contenido. Con voz: los tiempos salen de guion-onda-voz.js.
   Ocurre en una rueda de Chicago: Mara sube a su cabina, toma las fotos y da la vuelta con ella. El alumno gira la rueda dos veces: para buscar la misma altura y para leer el seno.
   `FORMA` dice con qué se explica cada frase, y `leccion-onda-mundo.test.js` cuida que no falte ninguna (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../app/pizarra/leccion-onda.js') : root.LECCIONES.onda, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('./viaje.js') : root.Viaje, n ? require('./acciones.js') : root.AccionesMundo, n ? require('./hablada.js') : root.hablada, n ? require('./guion-onda-voz.js') : root.TIEMPOS_VOZ.onda); if (n) module.exports = api; else root.LeccionOndaMundo = api; })(typeof self !== 'undefined' ? self : globalThis, function (VIEJA, K, V, A, hablada, TIEMPOS) {
'use strict';
const GUION = VIEJA.guion, { texto } = K, sen = g => Math.sin(g * Math.PI / 180), num = x => (Math.round(x * 100) / 100).toFixed(2).replace(/\.?0+$/, '').replace('.', ',').replace('-', '−'), D = { A: 30, B: 50, sen, num, refleja: g => 180 - g };

// ---------- Lo que se escribe ----------
const piezas = {
  c1: texto('la rueda: un círculo', 118, 84, 't', 7.6), c2: texto('mi cabina: [e:un punto]', 118, 66, 't', 7.6),
  s1: texto('sen [v:130°] = sen [v:50°]', 122, 92, 't', 7.6), s2: texto('[v:180° − 130°] = [v:50°]', 122, 74, 't', 7.6), s3: texto('seno: la [o:altura], con radio 1', 14, 11, 't', 8.4),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { todo: [0, 0, 210, 120], izq: [8, 26, 112, 115] }, puntos: { circulo: [60, 104], punto: [104, 66], falta: [150, 80] } };

// ---------- Cómo empieza ----------
const inicio = Object.assign({ mundo: V.quieta('rueda'), camara: V.quieta('feria'), tilo: V.quieta('piso:llega:lado=D:talla=1.15'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'rueda', toma: 'dibujo', marco: 'izq' }, w_dib: 0,
  th: 0, pa: D.A, ej: 0, ra: 0, pt: 0, an: 0, fl: 0, aA: 0, aB: 0, rB: 0, p1: 0, p8: 0, al: 0, a1: 0, ni: 0, nm: 0, ep: 0, ma: 0, f1: 0, f2: 0, f3: 0, f4: 0, fz: 0, fe: 0, ho: 0, dob: 0,
  rAn: 0, r18: 0, rGA: 0, rGB: 0, rMi: 0, rEj: 0, rUp: 0, rRa: 0, rSe: 0, r30: 0, r150: 0, r50: 0, r130: 0, rQ1: 0, rQ2: 0, rNi: 0, rTh: 0 }, Object.fromEntries(Object.keys(piezas).map(k => ['w_' + k, 0])));

// ---------- Las acciones ----------
const { pon, ya, escribe, mira, senala, suelta, cero, entra, vuelve, ve, pisa, casa, mudas } = A(piezas, inicio, 'rueda'), LETRAS = Object.keys(inicio).filter(k => /^r([A-Z]|\d)/.test(k)), calla = (en = 0, mas) => ({ en, dura: .3, pon: cero(LETRAS, mas) }), cam = (camara, en = 0, dura = 1.5) => ({ en, camara, dura });
/** Mara sube a su cabina de dos brincos, y de ahí gira con ella. */
const sube = (en = 0, dura = 1.4) => ({ en, tilo: 'cabina', dura, lineal: 1 });
/** La rueda arranca y frena suave; el flash de una foto dura un parpadeo y la foto sale de la cabina. */
const gira = (a, en, o = {}) => pon({ th: a }, en, o.dura, o.hasta ? { hasta: o.hasta, lineal: o.lineal } : {}), clic = (f, en) => [pon({ fz: 1 }, en, .12), pon({ fz: 0 }, undefined, .45), Object.assign(pon({ [f]: 1 }, en, .8), { mas: .15 })];
const abajo = { lado: 'abajo', al: .36, dura: 1.4 };
const HACE = {
  a1: [mira('rueda'), senala('rueda', 'rueda'), suelta('quiero'), cam('rueda', 'quiero', 1.35), sube('quiero', 1.6), cam('cabina', 'desde', 1.4), pon({ rMi: 1 }, 'altura', .3), suelta('altura', 'saluda')],
  a1b: [calla(0), ...vuelve('dibujo', 'izq', 0, 1.5), senala('circulo', 'rueda'), escribe('c1', 'circulo', .9), senala('punto', 'cabina'), escribe('c2', 'punto', .9), suelta()],
  a2: [...entra('media', 'izq', 0, 1.5), sube(1.6, 1.3), pon({ pt: 1, ra: 1 }, 'derecho', .6), pon({ ej: 1, rEj: 1 }, 'altura', .7), pon({ rEj: 0 }, 'giro', .2), pon({ fl: 1 }, 'giro', .8), suelta('hacia', 'abre')],
  a2b: [pon({ fl: 0 }, 0, .3), pon({ an: 1, rAn: 1 }, 0, .3), gira(D.A, 'rueda', { hasta: '30°' }), ...clic('f1', 'primera'), suelta('foto')],
  aq: [calla(0, { rAn: 1 }), casa(0, 1.6), pon({ p1: 1 }, 'altura', .4), suelta('vuelva', 'abre')],
  q150: [mira('alumno', 0, 'asiente'), senala('izq', '150°'), suelta()], q60: [mira('alumno'), senala('arribaR', 'sube'), suelta()], q210: [mira('alumno'), senala('izq', 'enfrente'), suelta()], qns: [mira('alumno', 0, 'asiente'), senala('mia', 'cabina'), senala('arribaR', 'alto'), suelta()],
  '~gira': [cam('rueda', 0, 1.5), suelta(0), pon({ p1: 1 }, 0, .2)],
  '~igual': [mira('mia'), senala('mia', .4), suelta(3)],
  b1: [cam('media', 0, 1.5), pon({ rAn: 1, p1: 0 }, 0, .2), sube(0, 1.2), gira(D.A, 0, { dura: .6 }), gira(90, 'sube', { hasta: '90°' }), gira(128, 'baja', { hasta: 'izquierda' }), suelta('izquierda')],
  b2: [gira(180, 0, { hasta: 'izquierdo' }), pon({ p8: 1, r18: 1 }, 'media', .4), pon({ rAn: 0 }, 'media', .2), suelta('vuelta', 'abre')],
  b3: [pon({ r18: 1, rAn: 1 }, 0, .2), gira(150, 0, { dura: 1.3 }), ve('centro', 'le', abajo), pon({ aB: 1, rGB: 1 }, '30°', .9), senala('faltan', 'faltan'), pon({ aA: 1, rGA: 1 }, 'mismos', .9), senala(['faltan', 'dados'], 'mismos'), suelta()],
  b3b: [pon({ rAn: 0, r18: 0 }, 0, .2), pon({ ep: 1, rB: 1 }, 'lado', 1.1, { lineal: 1 }), senala('espejo', 'reflejo'), ...clic('f2', 'otro'), pon({ ni: 1 }, 'alturas', .9, { lineal: 1 }), senala(['fotoA', 'fotoB'], 'alturas'), pon({ rNi: 1 }, 'iguales', .3), suelta()],
  '~dobla': [calla(0, { rGA: 1, rGB: 1 }), pon({ aA: 0, ni: 0, al: 0 }, 0, .3), pon({ ho: 1 }, .3, .9), casa(0, 1.5), suelta(0)],
  a3: [calla(0), ve('centro', .2, abajo), pon({ ho: 0, ep: 0, ni: 0, aA: 0, aB: 0, rB: 0, p8: 0, an: 0 }, 0, .5), senala('altura', 'altura'), pon({ al: 1 }, 'mido', .8), pon({ rUp: 1 }, 'centro', .3), senala('centro', 'centro'), pon({ ma: 1 }, 'radio', 1), pon({ rUp: 0 }, 'radio', .2), pon({ rRa: 1 }, 'radio', .3), senala('radio', 'radio'), suelta()],
  a4: [pon({ rRa: 0 }, 0, .2), senala('altura', 'altura'), pon({ rSe: 1 }, 'seno', .3), pon({ an: 1, rAn: 1 }, 'angulo', .4), senala(['altura', 'angulo'], 'angulo'), suelta()],
  a5: [calla(0), pon({ an: 0, al: 0 }, 0, .4), sube(0, 1.3), gira(D.A, 0, { dura: 1.4 }), pon({ a1: 1, p1: 1 }, 'altura', .6), pon({ nm: 1 }, 'medio', .7, { lineal: 1 }), pon({ r30: 1 }, 'seno', .3), suelta()],
  bq: [calla(0, { r30: 1 }), casa(0, 1.5), pon({ nm: 0 }, 0, .3), pon({ rQ1: 1 }, '150°', .3), suelta('Y', 'abre')],
  rmed: [mira('alumno', 0, 'asiente'), senala('fotoA', 'altura'), suelta()], rmen: [mira('alumno'), senala('centro', 'centro'), senala('fotoB', '150°'), suelta()], rpro: [mira('alumno'), senala('fotoB', 'cabina'), suelta()], rns: [mira('alumno', 0, 'asiente'), senala('alturaA', 'altura'), suelta()],
  c1: [calla(0), sube(0, 1.2), pon({ r30: 1 }, 0, .2), gira(150, .1, { dura: 1.5 }), pon({ al: 1, r150: 1 }, 1.5, .5), pon({ ni: 1 }, 'dos', .9, { lineal: 1 }), ve('centro', 'porque', abajo), senala(['alturaA', 'altura'], 'altura'), senala(['fotoA', 'fotoB'], 'fotos'), suelta()],
  '~lee': [cam('rueda', 0, 1.5), calla(0), pon({ ni: 0, a1: 0, p1: 0, f1: 0, f2: 0 }, 0, .4), pon({ nm: 1, an: 1, ma: 1, rTh: 1 }, .3, .5), casa(0, 1.3), suelta(0)],
  '~uno': [mira('mia'), senala('mia', .2), suelta(2.8)], '~menos': [mira('mia'), senala('centro', .3), suelta(3)],
  d1: [cam('media', 0, 1.5), calla(0), pon({ nm: 0, al: 0, an: 0, a1: 0, p1: 0, ni: 0 }, 0, .4), ya({ pa: D.B }, .5), sube(0, 1.3), gira(D.B, 'fotos', { hasta: 'menos' }), pon({ an: 1, rAn: 1 }, 'ahora', .3), ...clic('f3', 'primera'), pon({ a1: 1, p1: 1 }, 'altura', .6), pon({ nm: 1 }, 'altura', .7, { lineal: 1 }), pon({ r50: 1 }, '077', .3), suelta()],
  dq: [casa(0, 1.6), pon({ nm: 0, rAn: 0, an: 0 }, 0, .3), pon({ rQ2: 1 }, '130°', .3), suelta('Entonces', 'abre')],
  tmis: [mira('alumno', 0, 'asiente'), senala('fotoA', 'altura'), suelta()], tneg: [mira('alumno'), senala('centro', 'centro'), senala('fotoB', '130°'), suelta()], tmed: [mira('alumno'), senala('izq', 'falta'), suelta()], tns: [mira('alumno', 0, 'asiente'), senala('izq', '180°'), suelta()],
  e1: [calla(0), sube(0, 1.2), pon({ r50: 1, rAn: 1, an: 1 }, 0, .2), gira(130, .3, { dura: 1.8 }), pon({ aB: 1, rGB: 1, rB: 1 }, 'faltan', .9), ve('centro', 'faltan', abajo), pon({ rAn: 0, an: 0 }, 'faltan', .2), ...clic('f4', 'reflejo'), pon({ aA: 1, rGA: 1 }, 'foto', .9), senala(['faltan', 'dados'], 'foto'), pon({ ni: 1 }, 'Vale', .9, { lineal: 1 }), pon({ al: 1, r130: 1 }, 'Vale', .5), senala(['fotoA', 'fotoB'], 'Vale'), suelta()],
  e2: [calla(0), pon({ aA: 0, aB: 0, rB: 0, al: 0, a1: 0 }, 0, .4), sube(0, 1.1), gira(0, 0, { dura: 1.5 }), pon({ rNi: 1 }, 'altura', .4), gira(130, 'cabina', { hasta: 'bajar' }), suelta()],
  e3: [calla(0), ...vuelve('dibujo', 'izq', 0, 1.5), escribe('s1', 'mira', .65), escribe('s2', 'falta', .9), senala('falta', 4.15), escribe('s3', 'tiene', .9), suelta()],
  '~sale': [...entra('sale', 'izq', 0, 1.4), ya({ ni: 0, p1: 0, ra: 0, ej: 0, pt: 0, ma: 0, f3: 0, f4: 0 }), sube(1.4, 1.3), pon({ fe: 1 }, 1, 1.5), gira(490, 2, { dura: 5 }), suelta(3, 'saluda'), casa(7.1, 1.3)],
};
/** Con qué se explica cada frase: P pizarra · M mundo · A manos del alumno, justo antes · Q pregunta. */
const FORMA = { P: ['a1b', 'e3'], Q: ['q150', 'q60', 'q210', 'qns', 'rmed', 'rmen', 'rpro', 'rns', 'tmis', 'tneg', 'tmed', 'tns'], A: ['b1', 'a3'], M: ['a1', 'a2', 'a2b', 'aq', 'b2', 'b3', 'b3b', 'a4', 'a5', 'bq', 'c1', 'd1', 'dq', 'e1', 'e2'] };
const frases = hablada(Object.assign(Object.fromEntries(GUION.map(f => [f.id, f])), mudas({ '~gira': [2.2, 0, 'Búscalo tú: gira la rueda.'], '~igual': [4.2, 0, 'A los 150° la cabina vuelve a la altura de la primera foto.'], '~dobla': [2.6, 1, 'Compruébalo tú: dobla la rueda por la mitad.'], '~lee': [2.4, 2, 'Ahora lee tú el seno en el mástil.'], '~uno': [4.2, 2, 'A los 90° la cabina está en lo más alto: el seno vale 1.'], '~menos': [4.6, 2, 'Por debajo del centro, la altura es negativa, y el seno también.'], '~sale': [8.6, 3, 'Una vuelta más, y Mara guarda sus dos pares de fotos.'] })), TIEMPOS);
const CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', uy: 'E6', escucha: 'E3', duda: 'E5' };
const dice = id => frases[id].sub, NO = ['ns', 'No sé'], grados = S => Math.round(S.th);
const PASOS = [
  { d: ['a1', 'a1b', 'a2', 'a2b', 'aq'] }, { id: 'q', preg: dice('aq'), ok: '150', ops: [['60', '60°'], ['150', '150°'], ['210', '210°'], NO], va: { 150: 'q150', 60: 'q60', 210: 'q210', ns: 'qns' } },
  { d: ['~gira'] },
  // El alumno gira la rueda hasta encontrar la misma altura.
  { mueve: { id: 'm', clave: 'th', nombre: 'Giro', unidad: '°', min: 30, max: 360, paso: 10, marcas: [[30, '30°'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']], lee: S => { const g = grados(S), d = Math.round((sen(g) - sen(D.A)) * 1e6); return g === D.A ? 'Aquí tomó la primera foto.' : d === 0 ? 'Está a la misma altura que en la primera foto.' : d > 0 ? 'Está más arriba que en la primera foto.' : 'Está más abajo que en la primera foto.'; }, sigue: () => ({}), misiones: [{ preg: 'Gira la rueda hasta que la cabina vuelva a la altura de la primera foto.', logro: S => grados(S) === D.refleja(D.A), dice: '~igual', pista: 'Pasa por lo más alto y sigue: la cabina tiene que bajar hasta esa altura.' }], deja: { th: 150 } } },
  { d: ['b1', 'b2', 'b3', 'b3b', '~dobla'] },
  // El alumno dobla la rueda por el espejo: un lado cae justo encima del otro.
  { corta: { id: 'c', clave: 'dob', con: [], hasta: 1, dura: 2, preg: 'Dobla el lado derecho sobre el izquierdo.', btn: 'Doblar por la mitad', todos: 'Doblar por la mitad', lee: n => ['Los 30° de la primera foto están en la hoja de la derecha.', 'Los dos lados coinciden: los 30° caen sobre los 30° que faltan, y las alturas son iguales.'][n], dijo: 'doblaste la rueda y los dos lados coincidieron' } },
  { d: ['a3', 'a4', 'a5', 'bq'] },
  { id: 'r', preg: dice('bq'), ok: 'med', ops: [['men', '−0,5'], ['med', '0,5'], ['pro', '2,5'], NO], va: { med: 'rmed', men: 'rmen', pro: 'rpro', ns: 'rns' } },
  { d: ['c1', '~lee'] },
  // Y ahora la gira para leer el seno.
  { mueve: { id: 'n', clave: 'th', nombre: 'Giro', unidad: '°', min: 0, max: 360, paso: 10, marcas: [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']], lee: S => { const g = grados(S), v = Math.round(sen(g) * 1e6) / 1e6; return v > 0 ? 'La cabina está por encima del centro: el seno es positivo.' : v < 0 ? 'La cabina está por debajo del centro: el seno es negativo.' : 'La cabina está a la altura del centro: el seno es 0.'; }, sigue: () => ({}), misiones: [{ preg: 'Gira hasta que el seno valga 1.', logro: S => grados(S) === 90, dice: '~uno', pista: 'El 1 del mástil es lo más alto que llega la cabina.' }, { preg: 'Ahora busca un ángulo cuyo seno sea −0,5.', logro: S => grados(S) === 210 || grados(S) === 330, dice: '~menos', pista: 'Negativo es por debajo del centro. Hay dos lugares.' }], deja: { th: 210 } } },
  { btn: 'Probar con otras dos fotos' }, { d: ['d1', 'dq'] },
  { id: 't', preg: dice('dq'), ok: 'mis', ops: [['mis', '0,77'], ['neg', '−0,77'], ['med', '0,5'], NO], va: { mis: 'tmis', neg: 'tneg', med: 'tmed', ns: 'tns' } },
  { d: ['e1', 'e2', 'e3', '~sale'] },
  { propio: 'por', preg: 'Explícaselo a alguien con tus palabras: ¿por qué el seno de 150° es igual al de 30°?', luego: 'Mara lo diría así: «Porque el seno es una altura, y la cabina pasa por esa altura dos veces: una al subir, a los 30°, y otra al bajar, cuando le faltan 30° para la media vuelta. Un lado de la rueda es el reflejo del otro».' },
];
const INICIA = ['a1', 'b1', 'a3', 'd1'];
const CASA = { titulo: 'Pruébalo con una tapa', pasos: ['Marca un punto en el borde de una tapa redonda y traza una raya por su centro.', 'Gírala un poco y mide cuánto sube el punto sobre la raya. Apuesta: ¿en qué otro giro volverá a esa altura?', 'Sigue girando hasta encontrarlo. ¿Cuánto le falta para la media vuelta?'] };
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['La misma altura, dos veces', 'a los 30° subiendo y a los 150° bajando'], ['Por qué justo a los 150°', 'a 150° le faltan 30° para la media vuelta: 180° − 150° = 30°'], ['El seno', 'la altura del punto, medida desde el centro, cuando el radio vale 1'], ['sen 30° = sen 150°', num(sen(30))], ['sen 50° = sen 130°', `≈ ${num(sen(50))}`], ['Por debajo del centro', 'la altura es negativa, y el seno también']], vale: 'Dos ángulos que juntos dan 180° tienen el mismo seno.' };
async function mundos(T3, op, root) { return { rueda: root.MundoRueda.abrir(T3, api, root.Lugar3D), salon: await root.MundoPizarra.abrir(T3, api, op) }; }
const api = { id: 'onda', unidad: 'trigonometria.circunferencia-trigonometrica', titulo: 'La altura del punto que gira', nombre: 'Mara', tema: 'Seno de un ángulo', quien: 'mara', partes: ['Dos fotos desde la misma altura', 'El otro lado de la rueda', 'Esa altura es el seno', 'Te toca'], enunciado: 'Mara toma una foto desde una rueda de Chicago cuando ha girado <b>30°</b>. ¿Cuánto habrá girado cuando pase otra vez por esa altura? ¿Y qué tiene que ver eso con <b>el seno</b>?', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, PIZARRA, inicio, D, mundos, conVoz: 1, pasea: 1, respaldo: 'onda' };
return api;
});
