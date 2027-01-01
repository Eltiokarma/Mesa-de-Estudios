/* «Dos comas»: qué pasa en cada frase, qué se pregunta, qué se practica y qué queda en el cuaderno.
   Las palabras de Iris están en guion.js; a quiénes alcanza cada nota lo decide motor.js, y cómo viajan, faja.js. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./guion.js') : root.GuionComas, n ? require('./motor.js') : root.MotorComas, n ? require('./faja.js') : root.Faja, n ? require('../../app/pizarra/sin-voz.js') : root.SinVoz, n ? require('../teoria-mundos/viaje.js') : root.Viaje); if (n) module.exports = api; else root.LeccionComas = api; })(typeof self !== 'undefined' ? self : this, function (G, M, F, Voz, V) {
'use strict';
const CASOS = [
  { nombre: 'cajas', antes: 'Las cajas', que: 'que tienen vidrio', resto: 'suben al camión', cosas: [0, 1, 0, 0, 1, 0], quiere: '00', respuestas: { '00': 'jn', '11': 'jd', '10': 'jp', '01': 'js' } },
  { nombre: 'sacos', antes: 'Los sacos', que: 'que están mojados', resto: 'salen al patio', cosas: [0, 0, 1, 0, 1] },
  { nombre: 'papas', antes: 'Los sacos', que: 'que son de papa', resto: 'salen al patio', cosas: [1, 1, 1, 1, 1], quiere: '11', respuestas: { '00': 'kn', '11': 'kd', '10': 'kp', '01': 'ks' } },
];
const nota = (k, a, b) => ({ antes: CASOS[k].antes, que: CASOS[k].que, resto: CASOS[k].resto, comas: [!!a, !!b] }), clave = (a, b) => `${a ? 1 : 0}${b ? 1 : 0}`;
/** Los viajes de cada caso: por cada par de comas, el que manda el motor. */
const VIAJES = CASOS.map((c, k) => { const o = {}; for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 1]]) { const r = M.lee(nota(k, a, b), c.cosas); o[clave(a, b)] = F.viaje(c.cosas.length, r.van, r.tipo === 'especificativa'); } if (k < 2) o.resto = F.resto(c.cosas.length, M.lee(nota(k, 0, 0), c.cosas).van); return o; });
const van = (k, a, b) => M.lee(nota(k, a, b), CASOS[k].cosas).van, fin = (k, v) => VIAJES[k][v].fin;
const inicio = { camara: V.quieta('lugar'), caso: 0, c1: 1, c2: 1, quitada: 0, letrero: 0, viaje: '11', t: 0, nota: 0, brilla: '', cuenta: -1, rDice: 0, rNo: 0, rEsp: 0, rExp: 0, corte: 0, cara: 'calma', mira: 'alumno', senala: null };
const corre = (k, v, o = {}) => ({ en: o.en === undefined ? 0 : o.en, mas: o.mas || 0, dura: fin(k, v) / (o.ritmo || 1), lineal: 1, pon: { t: fin(k, v) } });
/** Un corte: la pantalla se cubre, cambia lo que haya que cambiar y se descubre. */
const corte = (en, pon, cam) => [{ en, pon: { corte: 1 }, dura: .32 }, { en, mas: .34, pon, dura: 0 }, ...(cam ? [{ en, mas: .34, camara: cam, dura: 0 }] : []), { en, mas: .42, pon: { corte: 0 }, dura: .4 }];
const HACE = {
  a1: [{ en: 0, mira: 'alumno', gesto: 'saluda', lado: 'D' }, { en: .4, camara: 'todo', dura: 3 }, { en: 'dos', gesto: 'abre' }, { en: 'dos', mira: 'cola' }, { en: 'fin', mira: 'alumno' }],
  a2: [{ en: 0, camara: 'cola', dura: 1.6 }, { en: 'dos', mira: 'copa' }, { en: 'copa', senala: 'copa', mira: 'copa' }, { en: 'fin', senala: null, mira: 'alumno' }],
  a3: [{ en: 0, camara: 'todo', dura: 1.8 }, { en: 'faja', senala: 'faja', mira: 'faja' }, { en: 'camion', senala: 'camion', mira: 'camion' }, { en: 'Supon', senala: null, mira: 'alumno', gesto: 'abre' }],
  a4: [{ en: 0, pon: { nota: 1 }, dura: .5 }, { en: 0, mira: 'nota' }, { en: 'Lleva', pon: { brilla: 'comas' }, dura: 0 }, { en: 'Lleva', mira: 'alumno', gesto: 'abre' }],
  a5: [{ en: 0, pon: { brilla: '' }, dura: 0 }, { en: 0, mira: 'faja' }, { en: 'cuantas', mira: 'alumno', gesto: 'espera', lado: 'D' }],
  aa: [{ en: 0, mira: 'alumno', gesto: 'abre' }], ab: [{ en: 0, mira: 'alumno', gesto: 'asiente' }], ac: [{ en: 0, mira: 'alumno', gesto: 'abre' }], an: [{ en: 0, mira: 'alumno', gesto: 'asiente' }],
  a6: [{ en: 0, camara: 'todo', dura: 1 }, { en: 0, mira: 'faja' }, corre(0, '11', { en: .3, ritmo: 1.15 }), { en: 'Suben', mira: 'camion' }, { en: 6, pon: { cuenta: 6 }, dura: 0 }],
  a7: [{ en: 0, senala: 'camion', mira: 'camion' }, { en: 'Yo', senala: null, mira: 'alumno', gesto: 'propio' }, { en: 'Pero', mira: 'nota' }, { en: 'escrito', mira: 'alumno' }],
  a8: [{ en: 0, mira: 'alumno', gesto: 'abre' }, { en: 'nota', pon: { brilla: 'comas' }, dura: 0 }],
  b1: [{ en: 0, pon: { t: 0, cuenta: -1 }, dura: 1.2 }, { en: 0, mira: 'alumno' }, { en: 'comas', pon: { brilla: 'comas' }, dura: 0 }, { en: 'enciende', mira: 'faja', gesto: 'abre' }],
  jn: [{ en: 0, senala: 'camion', mira: 'camion' }, { en: 'Sin', senala: null, mira: 'alumno', gesto: 'asiente' }],
  jd: [{ en: 0, mira: 'camion' }, { en: 'Quita', mira: 'alumno', gesto: 'abre' }],
  jp: [{ en: 0, senala: 'puerta', mira: 'puerta' }, { en: 'falta', senala: null, mira: 'alumno' }], js: [{ en: 0, senala: 'puerta', mira: 'puerta' }, { en: 'hacen', senala: null, mira: 'alumno' }],
  b2: [{ en: 0, mira: 'alumno', gesto: 'abre' }, { en: 'dos', pon: { brilla: 'comas' }, dura: 0 }],
  c1: [...corte(0, { t: fin(0, '11'), viaje: '11', c1: 1, c2: 1, cuenta: 6, quitada: 0, brilla: 'comas' }, 'todo'), { en: 0, mira: 'camion' }, ...corte('sin', { t: fin(0, '00'), viaje: '00', c1: 0, c2: 0, cuenta: 2 }).map(a => Object.assign(a, { mas: (a.mas || 0) - .3 })), { en: 'palabras', mira: 'alumno', gesto: 'abre' }],
  c2: [...corte(0, { t: fin(0, '11'), viaje: '11', c1: 1, c2: 1, cuenta: 6 }), { en: 0, mira: 'alumno', gesto: 'espera', lado: 'D' }],
  ca: [{ en: 0, mira: 'alumno', gesto: 'asiente' }], cb: [{ en: 0, mira: 'alumno', gesto: 'abre' }], cc: [{ en: 0, mira: 'alumno', gesto: 'abre' }], cn: [{ en: 0, mira: 'alumno', gesto: 'asiente' }],
  c3: [...corte(0, { t: 0, viaje: '00', c1: 0, c2: 0, cuenta: -1, brilla: 'que' }, 'puerta'), { en: 'palabras', pon: { letrero: 1 }, dura: 1.6 }, { en: 'palabras', senala: 'letrero', mira: 'letrero' }, { en: 'fin', senala: null, mira: 'alumno' }],
  c4: [{ en: 0, mira: 'caja' }, corre(0, '00', { en: .1, ritmo: 1.05 })],
  c5: [{ en: 0, camara: 'todo', dura: 1.8 }, { en: 0, mira: 'camion' }, { en: 'algunas', pon: { cuenta: 2 }, senala: 'camion', dura: 0 }, { en: 'esa', senala: null, mira: 'alumno', gesto: 'abre' }],
  c6: [...corte(0, { t: 0, viaje: '11', cuenta: -1, brilla: 'comas' }, 'puerta'), { en: 'dos', pon: { c1: 1 }, dura: 2 }, { en: 'dos', mas: .5, pon: { c2: 1 }, dura: 2 }, { en: 'dos', senala: 'letrero', mira: 'letrero' }, { en: 'camino', senala: null, mira: 'faja' }],
  c7: [corre(0, '11', { en: .1, ritmo: 1.1 }), { en: 0, mira: 'caja' }, { en: 'letrero', senala: 'letrero', mira: 'letrero' }, { en: 'fin', senala: null, mira: 'alumno' }],
  c8: [{ en: 0, camara: 'todo', dura: 1.8 }, { en: 'todas', pon: { cuenta: 6 }, senala: 'camion', mira: 'camion', dura: 0 }, { en: 'esa', senala: 'letrero', mira: 'letrero' }, { en: 'fin', senala: null, mira: 'alumno' }],
  c9: [{ en: 0, mira: 'alumno', gesto: 'abre' }, { en: 'Quita', pon: { quitada: 1, brilla: '' }, dura: 1.3 }, { en: 'Quita', mira: 'letrero' }, { en: 'siguen', senala: 'camion', mira: 'camion' }, { en: 'fin', senala: null, mira: 'alumno' }],
  c10: [...corte(0, { t: fin(0, '00'), viaje: '00', c1: 0, c2: 0, quitada: 0, cuenta: 2, brilla: 'que' }), { en: 'subian', mira: 'camion' }, { en: 'quitas', pon: { quitada: 1 }, dura: .9 }, { en: 'quitas', mas: .8, pon: { viaje: 'resto', t: 0, cuenta: -1 }, dura: 0 }, corre(0, 'resto', { en: 'quitas', mas: .85, ritmo: 1.35 }), { en: 'quitas', mas: .85 + fin(0, 'resto') / 1.35, pon: { cuenta: 6 }, dura: 0 }, { en: 'Esa', mira: 'alumno', gesto: 'abre' }],
  c11: [{ en: 0, mira: 'alumno', gesto: 'propio' }, { en: 'cambia', pon: { quitada: 0, c1: 1, c2: 1, brilla: 'comas' }, dura: 1.2 }, { en: 'cambia', camara: 'camion', dura: 1.6 }, { en: 'seis', pon: { rDice: 1 }, senala: 'camion', mira: 'camion' }, { en: 'cuatro', pon: { rNo: 1 } }, { en: 'fin', senala: null, mira: 'alumno' }],
  c12: [{ en: 0, pon: { rDice: 0, rNo: 0, cuenta: -1 }, dura: .3 }, { en: 0, camara: 'nombres', dura: 1.5 }, { en: 0, mira: 'alumno' }, { en: 'sin', pon: { c1: 0, c2: 0, brilla: 'que' }, dura: 1.2 }, { en: 'llama', pon: { rEsp: 1 }, senala: 'letrero', mira: 'letrero' }, { en: 'fin', senala: null }],
  c13: [{ en: 0, pon: { rEsp: 0 }, dura: .3 }, { en: 0, mira: 'alumno' }, { en: 'dos', pon: { c1: 1, c2: 1, brilla: 'comas' }, dura: 1.2 }, { en: 'llama', pon: { rExp: 1 }, senala: 'letrero', mira: 'letrero' }, { en: 'fin', senala: null, mira: 'alumno' }],
  d1: [...corte(0, { caso: 1, t: 0, viaje: '00', c1: 0, c2: 0, quitada: 0, letrero: 0, nota: 0, rExp: 0, brilla: '', cuenta: -1 }, 'cola'), { en: 'cinco', mira: 'cola' }, { en: 'mojados', senala: 'mojado', mira: 'mojado' }, { en: 'fin', senala: null, mira: 'alumno' }],
  d2: [{ en: 0, camara: 'todo', dura: 1.8 }, { en: 'patio', senala: 'camion', mira: 'camion' }, { en: 'Elena', senala: null, mira: 'nota' }, { en: 'Elena', pon: { nota: 1, letrero: 1 }, dura: 1 }, { en: 'ninguna', mira: 'alumno', gesto: 'abre' }],
  d3: [{ en: 0, mira: 'alumno', gesto: 'espera', lado: 'D' }],
  da: [{ en: 0, mira: 'alumno', gesto: 'abre' }], db: [{ en: 0, mira: 'alumno', gesto: 'asiente' }], dc: [{ en: 0, mira: 'alumno', gesto: 'abre' }], dn: [{ en: 0, mira: 'alumno', gesto: 'abre' }],
  d4: [corre(1, '00', { en: 0, ritmo: 1.7 }), { en: 0, mira: 'caja' }, { en: 'mojados#2', pon: { brilla: 'que' }, dura: 0 }, { en: 'dice', mira: 'alumno' }, { en: fin(1, '00') / 1.7, pon: { cuenta: 2 }, dura: 0 }],
  d5: [...corte(0, { caso: 2, t: 0, viaje: '00', cuenta: -1, brilla: '', nota: 0, letrero: 0 }), { en: 0, mira: 'alumno' }, { en: 'cinco', senala: 'cola', mira: 'cola' }, { en: 'Todos', senala: null, mira: 'alumno', gesto: 'abre' }],
  d6: [{ en: 0, pon: { nota: 1, letrero: 1 }, dura: 1 }, { en: 0, mira: 'nota' }, { en: 'Pon', mira: 'alumno', gesto: 'abre' }, { en: 'comas', pon: { brilla: 'comas' }, dura: 0 }],
  kd: [{ en: 0, senala: 'camion', mira: 'camion' }, { en: 'Aqui', senala: null, mira: 'alumno', gesto: 'asiente' }], kn: [{ en: 0, mira: 'camion' }, { en: 'Pero', mira: 'alumno', gesto: 'abre' }],
  kp: [{ en: 0, senala: 'letrero', mira: 'letrero' }, { en: 'ninguna', senala: null, mira: 'alumno' }], ks: [{ en: 0, senala: 'letrero', mira: 'letrero' }, { en: 'hacen', senala: null, mira: 'alumno' }],
  f1: [...corte(0, { caso: 0, t: fin(0, '11'), viaje: '11', c1: 1, c2: 1, quitada: 0, brilla: '', cuenta: 6, nota: 1, letrero: 1 }, 'todo'), { en: 'por', senala: 'camion', mira: 'camion' }, { en: 'fin', senala: null, mira: 'alumno' }],
  f2: [{ en: 0, senala: 'letrero', mira: 'letrero', pon: { brilla: 'comas' }, dura: 0 }, { en: 'dato', senala: null, mira: 'alumno' }, ...corte('Sin', { c1: 0, c2: 0, viaje: '00', t: fin(0, '00'), cuenta: 2, brilla: 'que' }).map(a => Object.assign(a, { mas: (a.mas || 0) - .3 })), { en: 'subieron', mira: 'camion' }],
  f3: [{ en: 0, mira: 'alumno' }, { en: 'quita', pon: { quitada: 1, brilla: '', cuenta: -1 }, dura: .9 }, { en: 'quita', mas: .7, pon: { viaje: 'resto', t: 0 }, dura: 0 }, corre(0, 'resto', { en: 'quita', mas: .75, ritmo: 1.7 }), { en: 'quita', mas: .75 + fin(0, 'resto') / 1.7, pon: { cuenta: 6 }, dura: 0 }, { en: 'mira', mira: 'camion' }],
  f4: [{ en: 0, mira: 'alumno' }, { en: 'esa', pon: { quitada: 0, c1: 1, c2: 1, brilla: 'comas' }, dura: 1 }, { en: 'esa', gesto: 'abre' }, ...corte('ahora', { viaje: '00', t: fin(0, '00'), c1: 0, c2: 0, cuenta: 2, brilla: 'que' }), { en: 'fin', mas: -.4, gesto: 'celebra' }],
};
const frases = Object.fromEntries(Voz.frases(G.FRASES).map(f => [f.id, f])), CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', escucha: 'E3', duda: 'E5' };
const PASOS = [
  { d: ['a1', 'a2', 'a3', 'a4', 'a5'] },
  { preg: '¿Cuántas cajas van a subir con esa nota?', ok: 'b', ops: [['a', 'Solo las dos con vidrio'], ['b', 'Las seis'], ['c', 'Ninguna'], ['n', 'No sé']], va: { a: 'aa', b: 'ab', c: 'ac', n: 'an' } },
  { d: ['a6', 'a7', 'a8', 'b1'] },
  { juega: 0, preg: 'Haz que suban solo las dos cajas con vidrio' },
  { d: ['b2', 'c1', 'c2'] },
  { preg: '¿Por qué con las dos comas suben todas?', ok: 'b', ops: [['a', 'Porque marcan una pausa para respirar'], ['b', 'Porque esa parte ya no dice cuáles'], ['c', 'Porque hacen dos grupos de cajas'], ['n', 'No sé']], va: { a: 'cb', b: 'ca', c: 'cc', n: 'cn' } },
  { d: ['c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12', 'c13', 'd1', 'd2', 'd3'] },
  { preg: '¿Qué sacos salen al patio?', ok: 'b', ops: [['a', 'Los cinco sacos'], ['b', 'Solo los dos mojados'], ['c', 'Ninguno: a la nota le faltan comas'], ['n', 'No sé']], va: { a: 'da', b: 'db', c: 'dc', n: 'dn' } },
  { d: ['d4', 'd5', 'd6'] },
  { juega: 2, preg: 'Haz que salgan los cinco y que la nota solo cuente, de paso, que son de papa' },
  { d: ['f1', 'f2', 'f3', 'f4'] },
  { practica: 1 },
];
const INICIA = ['a1', 'b1', 'c1', 'd1', 'f1', null];
/** Siete oraciones nuevas. `cosas`: cuántas hay y cuáles cumplen; `comas`: las que lleva bien escrita, para que el motor diga a quiénes alcanza. */
const EJERCICIOS = [
  { id: 'buses', texto: 'Una empresa tiene cinco buses, y dos salen de noche. En la oficina hay un aviso: «Los buses que salen de noche llevan mantas».', preg: '¿Qué buses llevan mantas?', nota: ['Los buses', 'que salen de noche', 'llevan mantas'], comas: [0, 0], cosas: [0, 1, 0, 0, 1], figura: 'bus', cumple: 'de noche', ok: 0,
    ops: [['Los dos que salen de noche', '«Que salen de noche» va sin comas, así que dice cuáles: el aviso habla solo de esos dos.'], ['Los cinco', 'Serían los cinco si esa parte fuera entre dos comas. Aquí va sin comas y dice cuáles: los de noche.'], ['Los tres que salen durante el día', 'De esos tres el aviso no dice nada. Habla de los que salen de noche.']] },
  { id: 'polos', texto: 'Una tienda tiene ocho polos, y tres están manchados. La dueña cuelga un cartel: «Los polos, que están manchados, cuestan la mitad».', preg: '¿Qué dice su cartel?', nota: ['Los polos', 'que están manchados', 'cuestan la mitad'], comas: [1, 1], cosas: [0, 1, 0, 0, 1, 0, 1, 0], figura: 'polo', cumple: 'manchado', ok: 1,
    ops: [['Que los tres manchados cuestan la mitad', 'Eso diría sin las comas. Con ellas, «que están manchados» ya no dice cuáles.'], ['Que los ocho cuestan la mitad', 'Quita la parte que va entre comas: «Los polos cuestan la mitad». Habla de los ocho. De paso, el cartel dice que todos están manchados.'], ['Que los cinco sin mancha no se venden', 'El cartel no dice qué se vende. Dice cuánto cuestan los polos, y habla de todos.']] },
  { id: 'carpetas', texto: 'Al aula llegaron ayer treinta carpetas, y todas son nuevas. Quieres contarlo en una oración.', preg: '¿Cuál está bien escrita y no deja pensar que hay otras?', nota: ['Las carpetas', 'que son nuevas', 'llegaron ayer'], comas: [1, 1], cosas: [1, 1, 1, 1, 1, 1], figura: 'carpeta', cumple: 'nueva', ok: 2,
    ops: [['«Las carpetas que son nuevas llegaron ayer».', 'Sin comas, esa parte dice cuáles, y quien lee piensa que hay otras que no son nuevas.'], ['«Las carpetas, que son nuevas llegaron ayer».', 'La primera coma abre un dato añadido, pero ninguna lo cierra. Falta la que va después de «nuevas».'], ['«Las carpetas, que son nuevas, llegaron ayer».', 'Todas son nuevas, así que no hace falta decir cuáles. Esa parte solo añade un dato y va entre dos comas.']] },
  { id: 'hermano', texto: 'Una compañera te escribe: «Mi hermano que vive en Arequipa llega mañana». No puso ninguna coma.', preg: 'Si lo escribió bien, ¿qué te da a entender?', nota: ['Mi hermano', 'que vive en Arequipa', 'llega mañana'], comas: [0, 0], cosas: [0, 1, 0], figura: 'persona', cumple: 'en Arequipa', ok: 0,
    ops: [['Que tiene más de un hermano', 'Sin comas, esa parte dice cuál: el de Arequipa. Si hace falta decir cuál, es que hay otros.'], ['Que tiene un solo hermano, y vive en Arequipa', 'Con un solo hermano no hace falta decir cuál. Lo escribiría con dos comas: «Mi hermano, que vive en Arequipa, llega mañana».'], ['Que todos sus hermanos viven en Arequipa', 'Habla de uno, «mi hermano», y dice cuál es. De los demás no dice dónde viven.']] },
  { id: 'sol', texto: 'Lee esta oración: «El Sol, que es una estrella, nos da luz».', preg: '¿Por qué lleva las dos comas?', nota: ['El Sol', 'que es una estrella', 'nos da luz'], comas: [1, 1], cosas: [1], figura: 'sol', cumple: 'estrella', ok: 1,
    ops: [['Porque la oración es larga y ahí hay que respirar', 'El largo no decide. «El perro que duerme en la puerta del mercado es mío» es más larga y va sin comas.'], ['Porque hay un solo Sol y no hace falta decir cuál', 'Nadie confunde el Sol con otro. Esa parte no dice cuál: solo añade que es una estrella.'], ['Porque «Sol» es un nombre y va con mayúscula inicial', 'La mayúscula no pide comas. Las comas van porque esa parte solo añade un dato.']] },
  { id: 'calles', texto: 'En dos de estas oraciones, la parte con «que» es explicativa. En la otra es especificativa: dice cuáles.', preg: '¿En cuál es especificativa?', nota: ['Las calles', 'que no tienen pista', 'se llenaron de barro'], comas: [0, 0], cosas: [0, 1, 1, 0, 1], figura: 'calle', cumple: 'sin pista', ok: 1,
    ops: [['«Mi mamá, que es enfermera, trabaja de noche».', 'Va entre dos comas y solo añade un dato. Si lo quitas, sigues hablando de la misma mamá.'], ['«Las calles que no tienen pista se llenaron de barro».', 'Va sin comas y dice cuáles. Si la quitas, la oración habla de todas las calles.'], ['«Puno, que está junto al lago Titicaca, tiene un puerto».', 'Va entre dos comas: «Puno» ya dice de qué ciudad hablas, y lo del lago es un dato añadido.']] },
  { id: 'perros', texto: 'Todos los perros de una cuadra ladran de noche. Un vecino escribe: «Los perros, que ladran de noche no nos dejan dormir».', preg: '¿Cómo la corriges para que hable de todos los perros?', nota: ['Los perros', 'que ladran de noche', 'no nos dejan dormir'], comas: [1, 1], cosas: [1, 1, 1, 1], figura: 'perro', cumple: 'ladra de noche', ok: 2,
    ops: [['Quito la coma que va después de «perros»', 'Quedaría bien escrita, pero daría a entender otra cosa: que solo algunos perros ladran de noche.'], ['Paso esa coma y la pongo después de «noche»', 'Quedaría sola entre los perros y lo que hacen, que es no dejar dormir. Ahí no va una coma suelta.'], ['Agrego una coma después de «noche»', 'La segunda coma cierra el dato añadido. Ahora la oración habla de todos los perros y cuenta que ladran de noche.']] },
];
const CUADERNO = { titulo: 'Para tu cuaderno', lineas: [['Dice cuáles: especificativa', 'sin comas'], ['Solo añade un dato: explicativa', 'entre dos comas']], prueba: 'La prueba: quita la parte con «que». Si hablas de lo mismo, va entre dos comas. Si ahora hablas de más cosas, va sin comas.', vale: 'Vale si esa parte acompaña a un nombre, como «cajas» o «sacos». Si hablas de uno solo, pregúntate si hace falta decir cuál: «mi hermano que vive en Arequipa» da a entender que hay otros.', tuya: 'Ahora con algo tuyo: escribe una oración con «que» sobre tus cuadernos, primero sin comas y después con dos. ¿De cuántos habla cada una?' };
return { id: 'dos-comas', curso: 'lenguaje', titulo: 'Dos comas', tema: 'La parte con «que»: con comas y sin comas', quien: 'iris', partes: G.PARTES, frases, HACE, CARA, PASOS, INICIA, EJERCICIOS, CUADERNO, CASOS, VIAJES, inicio, nota, clave, van, fin };
});
