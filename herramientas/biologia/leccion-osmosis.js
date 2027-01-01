/* «La cebolla y la sal»: dos platos → la maqueta de la piel → dentro de una célula → la membrana → las manos del alumno → dos preguntas en la pizarra → un glóbulo rojo → de vuelta al plato.
   Los volúmenes salen de motor-osmosis.js; lo que se oye, de guion-osmosis.js. FORMA dice con qué se explica cada frase (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./guion-osmosis.js') : root.GuionOsmosis, n ? require('./motor-osmosis.js') : root.MotorOsmosis, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('../teoria-mundos/viaje.js') : root.Viaje, n ? require('./practica-osmosis.js') : root.PracticaOsmosis, n ? require('../teoria-mundos/acciones.js') : root.AccionesMundo); if (n) module.exports = api; else root.LeccionOsmosis = api; })(typeof self !== 'undefined' ? self : this, function (GUION, M, Kit, V, PRACTICA, A) {
'use strict';
const { texto, trazo } = Kit, SAL = 30, vol = s => M.cebolla(s).V, num = x => String(Math.round(x * 100) / 100).replace('.', ',');
// ---------- La única pizarra: dos preguntas ----------
const DER = [130, 6, 204, 54], CX = 167, CY = 30, RG = 3.91 * (DER[3] - DER[1]) / (9.4 / .97), aro = (x, y, r, n = 40) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);
const piezas = {
  p1: texto('1. ¿Dónde hay más [o:partículas]?', 8, 104, 't', 7.6), r1: texto('Hacia ese lado pasa más [e:agua].', 22, 90, 't', 6.6), p2: texto('2. ¿Tiene [i:pared]?', 8, 74, 't', 7.6), r2: texto('Evita que reviente.', 98, 74, 'i', 6.6),
  glo: trazo([aro(CX, CY, RG)], 'h', 1.1), pun: trazo([[-9, 6], [4, 10], [10, -3], [-3, -7], [-12, -5], [3, 1], [1, -14]].map(([x, y]) => aro(CX + x, CY + y, 1.3, 8)), 'o', 1.1),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { izq: [6, 8, 116, 52], der: DER }, puntos: { p1: [60, 106], p2: [40, 77], celula: [61, 30], globulo: [CX, CY] } }, LET = Object.keys(piezas).map(k => 'w_' + k);
const inicio = Object.assign({ mundo: V.quieta('salon'), camara: V.quieta('platos'), tilo: V.quieta('mesa'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'celula', toma: 'dibujo', marco: 'izq' }, w_dib: 0,
  mesa: 1, tab: 0, echa: 0, min: 0, blanda: 0, charco: 0, disuelve: 0, maq: 0, rMin: 0, rSal: 0, rSin: 0, rCel: 0, rMil: 0,
  V: vol(5), sal: 0, flujo: 0, prieta: 0, rPared: 0, rMem: 0, rPart: 0, rSalC: 0, rAgua: 0, corre: 0, cuenta: 0, entran: 8, salM: 0, reb: 0, reb2: 0, rAd: 0, rAf: 0, rMe: 0, rSa: 0, rCu: 0, Vg: 1, salG: 0, flujoG: 0, abre: 0, ladeo: 0, otros: 1, rG: 0, rGm: 0, rGp: 0, rGs: 0, rGe: 0 }, Object.fromEntries(LET.map(k => [k, 0])));
const ROT = Object.keys(inicio).filter(k => /^r[A-Z]/.test(k)), cero = l => Object.fromEntries(l.map(k => [k, 0]));
// ---------- Las acciones ----------
const pon = (o, en, dura = .5, mas) => Object.assign({ en, dura, pon: o }, mas), ya = (o, en = 0, mas) => pon(o, en, 0, mas), calla = (mas = {}, en = 0) => pon(Object.assign(cero(ROT), mas), en, .3), mira = (q, en = 0, gesto) => Object.assign({ en, mira: q }, gesto ? { gesto } : {}), senala = (q, en) => ({ en, senala: q, mira: q }), suelta = (en = 'fin', gesto) => Object.assign({ en, senala: null, mira: 'alumno' }, gesto ? { gesto } : {}), camara = (c, en, dura = 1.5) => ({ en, camara: c, dura }), escribe = (id, en, hasta) => Object.assign({ en, lineal: 1, pon: { ['w_' + id]: 1 }, senala: 'pluma', mira: 'pluma' }, typeof hasta === 'number' ? { dura: hasta } : { hasta });
// Kaira va a donde está la cosa: en el salón salta y en el agua nada. Su casa es la mesa en el salón y su disco en lo demás; ahí espera, quieta, cuando el alumno contesta o mueve la sal.
const { ve, casa } = A({}, inicio, 'salon'), mesa = (en = 'fin', dura = 1.1, mas) => Object.assign(casa(en, dura, mas), { tilo: 'mesa' });
const suelto = [pon({ corre: 1 }, 'mirala', .3), senala('membrana', 'cruza'), suelta()], sueltoNs = [pon({ corre: 1 }, 'soltamos', .3), senala('membrana', 'cruza'), suelta()];
const adentro = [senala('conSal', 'dentro'), suelta()];
const HACE = {
  a1: [mira('alumno', 0), camara('abre', 0, .01), ve('conSal', 'cebolla', { lado: 'arriba', al: .46, dura: 1.5 }), senala('conSal', 'cebolla'), suelta('nadie', 'abre')],
  a2: [camara('platos', 0, 1.4), mira('alumno', 0, 'saluda'), ve('reloj', 'Aqui', { lado: 'arriba', al: .4, dura: 1.3 }), senala(['conSal', 'sinSal'], 'dos'), suelta()],
  a3: [senala('conSal', 'uno'), pon({ rSal: 1 }, 'sal', .3), senala('sinSal', 'otro'), pon({ rSin: 1 }, 'otro', .3), suelta('para', 'ofrece'), mesa('para', 1.2)],
  '~sal': [camara('conSal', 0, .8), pon({ echa: 1 }, .5, 2.3, { lineal: 1 }), mira('conSal', 0)],
  a4: [camara('platos', 0, 1), pon({ min: 15 }, 0, 2.6), pon({ blanda: 1, charco: 1, disuelve: 1 }, .3, 3.4), mira('reloj', 0), pon({ rMin: 1 }, 1.4, .3), ve('sinSal', 'plato', { lado: 'arriba', al: .4, dura: 1.2 }), senala('sinSal', 'plato'), pon({ rMin: 0 }, 'casi', .3), camara('conSal', 'casi', 1.3), ve('conSal', 'casi', { lado: 'arriba', al: .44, dura: 1.4, mas: .5 }), senala('conSal', 'plato#2'), senala('charco', 'charquito'), suelta()],
  a5: [mira('alumno', 0, 'duda'), mesa(0, 1.1)], qdentro: adentro, qsal: adentro, qaire: adentro, qns: adentro,
  a6: [camara('mesaFin', 0, 1.2), ve('conSal', 0, { lado: 'arriba', al: .42, dura: 1.4 }), senala('conSal', 'cebolla'), mira('charco', 'raro'), suelta('ver', 'abre')],
  b1: [calla(), camara('maqueta', 0, 1.6), pon({ maq: 1 }, .1, 1.5), ve('maqueta', 0, { lado: 'D', al: .62, dura: 1.6 }), mira('maqueta', 1.6, 'proyecta'), pon({ rMil: 1 }, 'mil', .3), senala('celdita', 'cada'), pon({ rCel: 1 }, 'celula', .3), suelta()],
  b2: [mira('celdita', 0), pon({ rCel: 0, rMil: 0 }, 'antes', .2), { en: 'sal', camara: 'celula', dura: 2.2 }, { en: 'sal', tilo: 'disco', dura: 2.2, lineal: 1 }, { en: 'sal', mas: .35, mundo: 'celula', modo: 'crece', dura: 1.85 }],
  b3: [mira('alumno', 0), senala('agua', 'morado'), ve('bajoI', 'morado', { lado: 'abajo', al: .32, dura: 3.2 }), suelta()],
  b4: [senala('particula', 'puntos'), ve('bajoC', 'azucares', { lado: 'abajo', al: .32, dura: 1.8 }), senala(['particula', 'particula2'], 'disueltas'), pon({ rPart: 1 }, 'particulas', .3), suelta()],
  b5: [pon({ rPart: 0 }, 0, .2), camara('orilla', 0, 1.5), ve('bajoM', 0, { lado: 'abajo', al: .42, dura: 1.6 }), senala('membranaB', 'membrana'), pon({ rMem: 1 }, 'membrana', .3), suelta()],
  b6: [camara('capas', 0, 1.6), pon({ rMem: 0 }, 0, .2), ve('paredB', 0, { lado: 'D', al: .56, dura: 1.9 }), senala('paredB', 'pared'), pon({ rPared: 1 }, 'pared', .3), suelta()],
  b7: [camara('celula', 0, 1.5), pon({ rPared: 0 }, 0, .2), pon({ sal: SAL }, 'sal', 2.6), ve('huecoD', 'sal', { lado: 'D', al: .5, dura: 1.9 }), pon({ rSalC: 1 }, 'disolvio', .3), senala('sal', 'disolvio'), senala('membrana', 'membrana'), suelta()],
  b8: [pon({ rSalC: 0 }, 0, .2), pon({ flujo: -1 }, 0, .4), pon({ V: vol(SAL) }, 'despega', 4.6), senala('huecoD', 'despega'), pon({ rAgua: 1 }, 'perdiendo', .3), suelta(), pon({ flujo: 0 }, 'fin', .8)],
  b9: [pon({ rAgua: 0 }, 0, .2), camara('orilla', 0, 1.6), ve('orilla', 0, { lado: 'D', al: .56, dura: 1.6 }), senala('orilla', 'membrana'), suelta('muchisimo'), { en: 'muchisimo', mas: .4, camara: 'membrana', dura: 2.4 }, { en: 'muchisimo', mas: .6, tilo: 'disco', dura: 2.2 }, { en: 'muchisimo', mas: .6, mundo: 'membrana', modo: 'crece', dura: 2.2 }],
  c1: [senala('membrana', 'membrana'), pon({ rMe: 1 }, 'membrana', .3), ve('ladoI', 'izquierda', { lado: 'abajo', al: .36, dura: 1.9, mas: -.3 }), senala('adentro', 'interior'), pon({ rMe: 0 }, 'interior', .2), pon({ rAd: 1 }, 'interior', .3), ve('ladoD', 'derecha', { lado: 'abajo', al: .36, dura: 1.9, mas: -.5 }), senala('afuera', 'derecha'), pon({ rAf: 1 }, 'afuera', .3), suelta()],
  c2: [pon({ rMe: 0 }, 0, .2), senala('agua', 'celestes'), ve('centro', 'Empecemos', { lado: 'abajo', al: .3, dura: 1.5 }), camara('conteo', 'Empecemos', 1.5), senala(['azucar', 'azucarF'], 'particulas'), suelta()],
  c3: [mira('alumno', 0, 'duda'), camara('membrana', 0, 1.3), casa(0, 1.3)], wigual: suelto, wpara: suelto, wsale: suelto, wns: sueltoNs,
  c4: [ya({ cuenta: .001, entran: 8 }), pon({ rCu: 1 }, .9, .3), pon({ cuenta: 1 }, .1, undefined, { lineal: 1, hasta: 'entran' }), camara('conteo', 0, 1.2), ve('centro', 0, { lado: 'abajo', al: .3, dura: 1.3 }), senala(['dEntran', 'dSalen'], 'Salen'), suelta('agua', 'abre')],
  c5: [ya({ cuenta: 0 }), pon({ rCu: 0 }, 0, .2), camara('membrana', 0, 1.3), ve('sal', 0, { lado: 'D', al: .5, dura: 1.5 }), pon({ salM: 1 }, 'ponemos', 1.6), ya({ entran: 3 }, 'ponemos'), senala('sal', 'sal'), pon({ rSa: 1 }, 'afuera', .3), senala('sal', 'chocan'), suelta()],
  c6: [pon({ rSa: 0, rAd: 0, rAf: 0 }, 0, .2), camara('choque', 0, 1.4), ve('golpeD', 0, { lado: 'D', al: .56, dura: 1.4 }), senala('choque', 'particula'), pon({ reb: .42 }, 'sal', undefined, { lineal: 1, hasta: 'rebotar' }), pon({ reb: 1 }, 'aparta', 2.6, { lineal: 1 }), suelta()],
  c6b: [ya({ reb: 0 }), camara('choqueAdentro', 0, 1.2), ve('golpeI', 0, { lado: 'I', al: .5, dura: 1.5 }), pon({ reb2: .42 }, .5, undefined, { lineal: 1, hasta: 'hacen' }), pon({ reb2: 1 }, 'mismo', 2.2, { lineal: 1 }), senala('choque2', 'adentro'), suelta('pero'), pon({ rAd: 1, rAf: 1 }, 'pero', .4, { mas: 1 }), camara('membrana', 'pero', 1.3), ve('ladoD', 'pero', { lado: 'abajo', al: .36, dura: 1.6 }), senala('afuera', 'mas'), suelta()],
  c7: [ya({ reb2: 0, cuenta: .001, entran: 3 }), pon({ rCu: 1 }, .9, .3), pon({ cuenta: 1 }, .1, undefined, { lineal: 1, hasta: 'entran' }), camara('conteo', 0, 1.2), ve('centro', 0, { lado: 'abajo', al: .3, dura: 1.3 }), senala(['dEntran', 'dSalen'], 'Salen'), suelta('celula', 'abre')],
  c8: [ya({ cuenta: 0 }), pon({ rCu: 0 }, 0, .2), mira('alumno', 0, 'abre'), senala('membrana', 'cruza'), senala(['dEntran', 'dSalen'], 'dos'), suelta()],
  c9: [mira('alumno', 0), camara('membrana', 0, 1.4), ve('ladoD', 0, { lado: 'abajo', al: .36, dura: 1.5 }), senala('membrana', 'membrana'), senala('afuera', 'lado'), suelta(), casa('fin', 1.3)],
  d1: [calla(), ya({ sal: 10, V: vol(10), flujo: 0 }), { en: 0, camara: 'celula', dura: 1.8 }, { en: 0, mundo: 'celula', modo: 'puerta', gesto: 'barre', dura: 1.8 }, senala('sal', 'sal'), pon({ rSalC: 1 }, 'afuera', .3), suelta('fin', 'ofrece'), pon({ rSalC: 0 }, 'fin', .2)],
  m1: [senala('huecoD', 'despego'), senala('sal', 'afuera'), suelta('fin', 'asiente')], m2: [senala('agua', 'lleno'), suelta('fin', 'celebra')],
  d2: [pon({ sal: 0, V: vol(0), flujo: 0 }, 0, 1.2), ve('bajoC', 0, { lado: 'abajo', al: .32, dura: 1.7 }), senala(['particula', 'particula2'], 'particulas'), suelta('que', 'duda')],
  d3: [ve('huecoD', 0, { lado: 'D', al: .5, dura: 1.6 }), senala('paredDA', 'pared'), pon({ rPared: 1 }, 'pared', .3), senala(['paredDA', 'paredDB'], 'aprieta'), pon({ prieta: 1 }, 'aprieta', .7), suelta()],
  d4: [pon({ rPared: 0 }, 0, .2), mira('alumno', 0, 'abre'), senala('paredDA', 'apretar'), suelta(), casa('fin', 1.2)],
  e1: [ya(Object.assign(cero(LET), { w_dib: 1, mesa: 0, tab: 1, maq: 0 })), { en: 0, camara: 'tabla', dura: 1.7 }, { en: 0, tilo: 'tabla', dura: 1.7 }, { en: 0, mundo: 'salon', modo: 'marco', marco: 'izq', dura: 1.7 }, pon({ prieta: 0 }, 1.75, 0), senala('celula', 'celula'), escribe('p1', 'primera', 'afuera'), escribe('r1', 'hacia', 'agua'), suelta()],
  e2: [escribe('p2', 'segunda', 'pared'), escribe('r2', 'evita', 'reviente'), suelta()],
  e3: [ya({ Vg: 1, salG: 0, ladeo: 0, abre: 0, flujoG: 0 }), escribe('glo', 'globulo', 1), escribe('pun', undefined, .8), suelta('fin'), { en: 'fin', mas: .1, camara: 'frente', dura: 1.7 }, { en: 'fin', mas: .1, tilo: 'disco', dura: 1.7 }, { en: 'fin', mas: .1, mundo: 'globulo', modo: 'marco', marco: 'der', dura: 1.7 }],
  e4: [camara('globulo', 0, 1.5), ve('globulo', 0, { lado: 'D', al: .5, dura: 1.6 }), pon({ ladeo: 1 }, 0, 1.8), senala('adentro', 'particulas'), senala('borde', 'membrana'), pon({ rGm: 1 }, 'pared', .3), suelta()],
  e5: [calla(), ya({ otros: 0 }, 'poner'), casa(0, 1.3), pon({ rGp: 1 }, 'pura', .3), senala('afuera', 'pura'), suelta('fin', 'duda')],
  xrompe: [mira('globulo', 'mira')], xpara: [senala('borde', 'este'), suelta()], xencoge: [senala('adentro', 'aqui'), suelta()], xns: [mira('alumno', 0, 'asiente'), mira('globulo', 'ahora')],
  e6: [calla({ rGp: 1 }), ve('globulo', 0, { lado: 'I', al: .44, dura: 2.4 }), senala('adentro', 'adentro'), pon({ flujoG: 1, rGe: 1 }, 'entra', .4), pon({ Vg: 1.62 }, 'entra', 4.2), senala('borde', 'hincha'), suelta()],
  e7: [pon({ rGe: 0 }, 0, .2), pon({ Vg: 1.65 }, 0, 1), ve('globulo', 0, { lado: 'D', al: .5, dura: 1.8 }), pon({ abre: 1 }, 'rompe', 3.2, { curva: z => 1 - (1 - z) * (1 - z) }), pon({ flujoG: 0 }, 'rompe', .3), mira('boca', 'derrama'), suelta()],
  e8: [calla(), mira('alumno', 0, 'abre'), pon({ salG: M.D.suero }, 'sal', 1.4), ya({ abre: 0, Vg: 1.0, otros: 1 }, 'nueve'), pon({ rGs: 1 }, 'nueve', .3), ve('sal', 'Lleva', { lado: 'abajo', al: .4, dura: 2 }), senala('sal', 'nueve'), suelta()],
  e9: [senala(['adentro', 'sal'], 'mismas'), senala('borde', 'entra'), suelta('fin', 'asiente'), casa('fin', 1.4)],
  f1: [calla({ rSal: 1, rSin: 1 }), ya(Object.assign(cero(LET), { w_dib: 0, tab: 0, mesa: 1, maq: 0 })), { en: 0, camara: 'mesaFin', dura: 1.7 }, { en: 0, tilo: 'mesa', dura: 1.7 }, { en: 0, mundo: 'salon', modo: 'puerta', gesto: 'barre', dura: 1.7 }, ve('conSal', 'charquito', { lado: 'arriba', al: .42, dura: 1.5 }), senala('charco', 'dentro'), suelta()],
  f2: [senala('conSal', 'sal'), senala('charco', 'agua'), senala('conSal', 'ablando'), suelta()],
  f3: [mira('alumno', 0, 'celebra'), mesa(0, 1.2)],
};
const FORMA = { M: ['a1', 'a2', 'a3', 'a4', 'a6', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'c1', 'c2', 'c4', 'c5', 'c6', 'c6b', 'c7', 'c8', 'c9', 'd2', 'd3', 'd4', 'e4', 'e6', 'e7', 'e8', 'e9', 'f1', 'f2', 'f3'], V: ['b1'], P: ['e1', 'e2', 'e3'], A: ['d1', 'm1', 'm2'], Q: ['a5', 'qdentro', 'qsal', 'qaire', 'qns', 'c3', 'wigual', 'wpara', 'wsale', 'wns', 'e5', 'xrompe', 'xpara', 'xencoge', 'xns'] };
const mudas = { '~sal': [3.2, 0] }, frases = Object.assign(Object.fromEntries(GUION.frases.map(f => [f.id, f])), Object.fromEntries(Object.entries(mudas).map(([id, [dur, p]]) => [id, { id, dur, sub: '', palabras: [], boca: '', mudo: 1, aire: .1, p, cara: 'calma' }]))), CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', escucha: 'E3', duda: 'E5' };
/** Lo que mueve el alumno: la célula sigue a la sal como dice el motor, sin saltos. */
const MANOS = { id: 'manos', clave: 'sal', min: 0, max: M.S_MAX, paso: 1, unidad: 'g de sal por litro', nombre: 'Sal en el agua de afuera', marcas: [[9, 'suero'], [35, 'mar']],
  sigue(S, dt) { const m = vol(S.sal), V1 = S.V + (m - S.V) * (1 - Math.exp(-dt * 1.5)); return { V: V1, flujo: Math.max(-1, Math.min(1, (m - V1) * 9)) }; },
  lee: S => (S.V < .985 ? `Membrana despegada: queda ${Math.round(S.V * 100)} % de su volumen` : S.V > 1.02 ? 'Membrana apretada contra la pared' : 'Membrana apenas tocando la pared'),
  misiones: [{ preg: 'Mueve la sal hasta que la membrana se despegue de la pared.', logro: S => S.V < .93 && Math.abs(S.V - vol(S.sal)) < .012, dice: 'm1', pista: 'Prueba con más de 14 gramos por litro.' }, { preg: 'Ahora haz que la célula se vuelva a llenar.', logro: S => S.V > 1.07 && Math.abs(S.V - vol(S.sal)) < .012, dice: 'm2', pista: 'Baja la sal a menos de 8 gramos por litro.' }], deja: { sal: 5, V: vol(5), flujo: 0 } };
const PASOS = [
  { d: ['a1', 'a2', 'a3'] }, { btn: 'Échale la sal' }, { d: ['~sal', 'a4', 'a5'] },
  { id: 'q', preg: '¿De dónde salió el agua?', ok: 'dentro', ops: [['sal', 'La sal se derritió y se hizo agua'], ['dentro', 'Estaba dentro de la cebolla'], ['aire', 'La sal la juntó del aire'], ['ns', 'No sé']], va: { dentro: 'qdentro', sal: 'qsal', aire: 'qaire', ns: 'qns' } },
  { d: ['a6', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'c1', 'c2', 'c3'] },
  { id: 'w', preg: 'Hay las mismas partículas adentro y afuera. ¿Qué hará el agua?', ok: 'igual', ops: [['para', 'Quedarse quieta, sin cruzar la membrana'], ['sale', 'Salir más de lo que entra'], ['igual', 'Cruzar igual en los dos sentidos'], ['ns', 'No sé']], va: { igual: 'wigual', para: 'wpara', sale: 'wsale', ns: 'wns' } },
  { d: ['c4', 'c5', 'c6', 'c6b', 'c7', 'c8', 'c9', 'd1'] }, { mueve: MANOS }, { d: ['d2', 'd3', 'd4'] }, { btn: 'Probar con otra célula' }, { d: ['e1', 'e2', 'e3', 'e4', 'e5'] },
  { id: 'x', preg: 'Un glóbulo rojo, sin pared, cae en agua pura. ¿Qué le pasa?', ok: 'rompe', ops: [['para', 'Se hincha y se detiene a tiempo'], ['rompe', 'Se hincha hasta romperse'], ['encoge', 'Se encoge, como la cebolla'], ['ns', 'No sé']], va: { rompe: 'xrompe', para: 'xpara', encoge: 'xencoge', ns: 'xns' } },
  { d: ['e6', 'e7', 'e8', 'e9', 'f1', 'f2', 'f3'] },
  { propio: 'por', preg: 'Explícaselo a quien cocina en tu casa: ¿por qué la cebolla con sal bota agua?', luego: 'Kaira lo diría así: «La sal queda fuera de las células y casi no cruza su membrana. Como hay más partículas afuera que adentro, sale más agua de la que entra».' },
];
const INICIA = ['a1', 'b1', 'c1', 'd1', 'e1', 'f1'];
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['El charquito', 'es agua de las células de la cebolla'], ['El agua', 'cruza la membrana siempre, en los dos sentidos'], ['Con más partículas afuera', 'sale más agua de la que entra'], ['La cebolla en agua', 'se hincha y su pared evita que reviente'], ['El glóbulo rojo en agua', 'no tiene pared, y se rompe']], vale: 'Vale para partículas disueltas que no cruzan la membrana. Si la cruzan, el agua no se queda de ese lado.' };
const EXAMEN = { titulo: 'Así se llama en el examen', lineas: [['Ósmosis', 'el agua que cruza la membrana hacia el lado con más partículas disueltas'], ['Medio hipertónico', 'el de afuera tiene más partículas: la célula pierde agua'], ['Medio hipotónico', 'el de afuera tiene menos: la célula gana agua'], ['Medio isotónico', 'igual en los dos lados: la célula queda como está, como en el suero'], ['Plasmólisis', 'la membrana se despega de la pared, como en tu cebolla'], ['Turgencia', 'la célula llena, apretando su pared'], ['Hemólisis', 'el glóbulo rojo se rompe']] };
const CASA = { titulo: 'Pruébalo en tu cocina', pasos: ['Corta dos rodajas iguales de pepino, papa o cebolla y sécalas con una servilleta.', 'Échale sal a una sola. Antes de mirar, apuesta: ¿cuál quedará más blanda?', 'Espera quince minutos y dobla las dos con los dedos. ¿Qué cambió, y por qué?'] };
/** Qué es de verdad y qué es ayuda para ver, en cada lugar. Va en pantalla. */
const ESCALA = { salon: null,
  celula: { corta: 'Mide 0,3 mm de verdad', larga: 'El morado es su color real. Los otros colores son para enseñar, y no dibujamos el núcleo.' },
  membrana: { corta: 'Miles de veces más cerca', larga: 'Los colores son para enseñar y dibujamos poquísima agua. La diferencia real es pequeña: con esta sal entra cerca de 1 menos por cada 100.' },
  globulo: { corta: 'Mide 0,008 mm de verdad', larga: 'El rojo es real. Los puntos son para enseñar.' } };
async function mundos(K, op, root) {
  const L = api, T = K.T, salon = await root.MundoSalonBio.abrir(K, L, op), celula = root.MundoCelula.abrir(K, L); celula.ancla = { en: 'salon', M: salon.MA, esc: root.MundoCelula.ESC, giro: 0 }; void T;
  return { salon, celula, membrana: root.MundoMembrana.abrir(K, L), globulo: root.MundoGlobulo.abrir(K, L) };
}
const api = { id: 'osmosis', unidad: 'biologia.membrana-y-transporte', titulo: 'La cebolla y la sal', tema: 'Ósmosis', quien: 'kaira', nombre: 'Kaira', partes: ['Dos platos', 'Dentro de la cebolla', 'En la membrana', 'En tus manos', 'Una célula sin pared', 'De vuelta al plato'],
  enunciado: 'Le echas sal a la cebolla y al rato hay agua en el plato. <b>¿De dónde salió, si nadie se la puso?</b>', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, EXAMEN, ESCALA, PRACTICA, PIZARRA, MANOS, inicio, SAL, num, mundos, conVoz: 0, pasea: 1 };
return api;
});
