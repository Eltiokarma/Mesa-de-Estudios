/* «Los globos de Nilda», con la voz de Bruna: por qué el agua es una molécula doblada y el dióxido de carbono no. El guion y sus tiempos están en guion-globos.js; los objetos, en cosas-globos.js.
   Los globos y las moléculas son 3D porque ahí está el «porque»: en el papel, una cruz parece quieta y no lo está. La pizarra solo lleva la cuenta de los pares. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./cosas-globos.js') : root.CosasGlobos, n ? require('./guion-globos.js') : (root.GUION_PIZARRA || {}).globos); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).globos = api; })(typeof self !== 'undefined' ? self : this, function (K, Cosas, guion) {
'use strict';
const { texto, trazo, arco, ESCRIBE, DIBUJA, BORRA, TOCA, RECORRE, MUEVE, CAMARA, SENALA } = K;
// Los electrones de afuera, según la tabla periódica, y la cuenta de cada molécula.
const O = { afuera: 6, comparte: 2 }, C = { afuera: 4, comparte: 4 }, libres = a => (a.afuera - a.comparte) / 2, AGUA = { atomos: 2, libres: libres(O) }, CO2 = { atomos: 2, libres: libres(C) };
const B = 150, CC = 300, D = 450, zona = (y0, alto = 88) => ({ pc: [4, y0 + 2, 148, y0 + 2 + alto], cel: [4, y0 - 10, 148, y0 + 2 + alto] });
const aro = (x, y, r) => arco([x, y], r, 80, 440, 26), rayado = (x, y, r) => Array.from({ length: 9 }, (_, i) => arco([x, y], r, i * 40, i * 40 + 24, 4)[0]), RECTA = [120, 71], DOBLA = [120, 36];
const T = (t, x, y, c = 't', alto = 7.4, mas) => texto(t, x, y, c, alto, mas), centro = { centro: 1 };
const P = {
  dO: trazo(V => (V.saleP > .1 ? [] : aro(36, 56, 13)), 'h', 1.3), dH1: trazo(V => (V.chi > .06 ? [] : aro(10, 24, 7.6)), 'e', 1.2), dH2: trazo(V => (V.chi > .06 ? [] : aro(62, 24, 7.6)), 'e', 1.2),
  ox: T('oxígeno', 53, 58, 'h'), hi: T('hidrógeno', 62, 12, 'e'),
  recta: trazo([...rayado(...RECTA, 9), ...rayado(RECTA[0] - 15, RECTA[1], 5.4), ...rayado(RECTA[0] + 15, RECTA[1], 5.4)], 't', 1.1), dobla: trazo([...rayado(...DOBLA, 9), ...rayado(DOBLA[0] - 12.4, DOBLA[1] - 8.8, 5.4), ...rayado(DOBLA[0] + 12.4, DOBLA[1] - 8.8, 5.4)], 't', 1.1), duda: T('?', 117.5, 49.8, 'v', 8.4),
  // Los globos, y después la cuenta de los pares
  linea: T('en línea recta', 84, B + 56, 'v'), asi: T('¿se quedan así?', 82, B + 64, 'v'), nin1: T('ninguna pareja', 82, B + 60, 'v'), nin2: T('en línea recta', 82, B + 48, 'v'), comp1: T('los globos son', 82, B + 62, 't'), comp2: T('una comparación', 82, B + 51, 't'),
  conH: T('con hidrógeno: 2', 82, B + 76, 'i', 7.4), resta: T('6 − 2 = 4', 82, B + 62, 'n', 7.4), lib: T('pares libres: 2', 82, B + 49, 'n', 7.4), total: T('en total: 4', 82, B + 35, 't', 7.8),
  angular: T('angular', 88, B + 50, 'v', 10),
  // El dióxido de carbono
  lc: T('pares libres: 0', 87, CC + 70, 'n'), grupos: T('grupos: 2', 87, CC + 57, 'i'), lineal: T('lineal', 92, CC + 34, 'v', 10),
  // Las dos, juntas
  na: T('agua', 38, D + 39.6, 't', 7.2, centro), nd: T('dióxido de carbono', 107, D + 39.6, 't', 7.2, centro), que: T('[t:átomos unidos] + [n:pares libres]', 74, D + 29.6, 't', 7.2, centro), s1: T(`${AGUA.atomos} + [n:${AGUA.libres}] = ${AGUA.atomos + AGUA.libres}`, 38, D + 19.2, 't', 7.6, centro), s2: T(`${CO2.atomos} + [n:${CO2.libres}] = ${CO2.atomos + CO2.libres}`, 107, D + 19.2, 't', 7.6, centro), v1: T('doblada', 38, D + 9, 'v', 7.4, centro), v2: T('en línea recta', 107, D + 9, 'v', 7.4, centro),
};
const obj = (x, y, sale, e, r, hace, z = 14) => ({ en: V => ({ x, y, e, z, sale: V[sale] }), caja: () => [x - r[0], y - r[1], x + r[0], y + r[1]], hace }), CASI = { gy: 0, gx: 0, mano: 0, fant: 0, recta: 0, codo: 0, par: 0, quieto: 0 };
const objetos = {
  puerta: obj(119, 54, 'pta', .98, [27, 33], Cosas.puerta, 8), puerta2: obj(119, CC + 54, 'pta2', .98, [27, 33], Cosas.puerta, 8),
  pelotas: obj(36, 44, 'saleP', 1, [34, 28], Cosas.pelotas, 9),
  globos: obj(40, B + 46, 'saleG', 1.18, [34, 34], Cosas.globos(), 13),
  agua: obj(40, B + 46, 'salea', 1.12, [34, 34], Cosas.agua('a'), 11),
  otros: obj(126, B + 20, 'saleO', .56, [15, 15], Cosas.globos(V => Object.assign({}, CASI, { n2: 1, n4: 1, sep: 1, sA: V.s2, sB: V.s2, gy: -28, gx: 12 })), 8),
  co2: obj(42, CC + 50, 'salec', 1, [40, 30], Cosas.co2('c'), 10),
  dos: obj(42, CC + 16, 'saleD', .62, [18, 8], Cosas.globos(V => Object.assign({}, CASI, { n2: 1, n4: 0, sep: 1, sA: 0, sB: 0 })), 7),
  agua2: obj(38, D + 68, 'saleb', .74, [24, 22], Cosas.agua('b'), 8), co22: obj(107, D + 67, 'saled', .74, [30, 14], Cosas.co2('d'), 8),
};
const def = { quien: 'bruna', mira: zona(0), w: 236, h: 550, magia: true, sitios: [[146, 128], [999, 246]], hay: [], piezas: P, objetos,
  inicio: { pta: 0, pta2: 1, saleP: 0, chi: 0, saleG: 0, n2: 1, n4: 0, sep: .12, sA: 0, sB: 0, gy: 0, gx: 0, mano: 0, fant: 0, recta: 0, codo: 0, par: 0, quieto: 0, salea: 0, ela: 0, liba: 0, hsa: 0, dudaa: 1, reca: 0, nuba: 0, hina: 0, hila: 0, gira: 0, saleO: 0, s2: 1, salec: 0, elc: 0, comc: 0, osc: 0, masc: 0, junc: 0, nubc: 0, dudac: 1, recc: 0, hilc: 0, girc: 0, saleD: 0, saleb: 1, saled: 1, hsb: 1, hilb: 1, elb: 1, libb: 1, nubb: 0, hinb: 0, girb: 30, osd: 1, hild: 1, recd: 1, eld: 0, nubd: 0 } };

const en = (x, y) => () => [x, y], G0 = [40, B + 46], cerca = (dx, dy) => en(G0[0] + dx, G0[1] + dy), RAPIDO = { rapidez: 1.7 }, MUY = { rapidez: 2.3 };
const parejas = (n, ancla) => MUEVE({ par: n, codo: 1 }, cerca([0, 0, 12, -12, -12, 12][n], [0, 0, 14, -14, 12, 14][n]), ancla, .3);
const frases = {
  gm01: [MUEVE({ pta: 1 }, en(119, 58), 'feria', .8), DIBUJA('dO', 'colgar', undefined, RAPIDO), DIBUJA('dH1', 'agua', undefined, RAPIDO), DIBUJA('dH2', undefined, undefined, RAPIDO), MUEVE({ saleP: 1 }, en(36, 56), 'hecha', .9)],
  gm02: [ESCRIBE('ox', 'oxígeno', undefined, RAPIDO), TOCA([36, 52], 'centro', .5), MUEVE({ chi: 1 }, V => [62 - 11 * V.chi, 24], 'pequeñas', 1), ESCRIBE('hi', 'hidrógeno', undefined, RAPIDO)],
  gm03: [MUEVE({ pta: 0 }, en(119, 58), 0, .5), DIBUJA('recta', 'tres', undefined, MUY), DIBUJA('dobla', 'molécula', undefined, MUY), ESCRIBE('duda', 'codo')],
  gm04: [CAMARA(zona(B), 0, 1.1), MUEVE({ saleG: 1 }, cerca(0, 12), 'globos', .9), TOCA(G0, 'nudo', .4)],
  gm05: [MUEVE({ sep: 1 }, V => [G0[0] + 26 * Math.cos((66 - 66 * V.sep) * Math.PI / 180), G0[1] + 26 * Math.sin((66 - 66 * V.sep) * Math.PI / 180)], 'empuja', 1.5), MUEVE({ recta: 1 }, cerca(0, 0), 'Forman', .7), ESCRIBE('linea', 'línea', undefined, RAPIDO)],
  gm06: [MUEVE({ recta: 0 }, cerca(0, 0), 0, .3), BORRA(['linea'], undefined, MUY), MUEVE({ n4: 1, mano: 1 }, cerca(0, 18), 'arma', 1.4), TOCA([40, B + 76], 'arriba', .35), SENALA([[40, B + 70], [40, B + 22]], 'abajo', .5), SENALA([[40, B + 70], [40, B + 22], [16, B + 46], [64, B + 46]], 'cada', .9), ESCRIBE('asi', 'quedarán', undefined, RAPIDO)],
  gm08: [MUEVE({ mano: 0 }, cerca(0, 0), 0, .7), BORRA(['asi'], 'cruz', MUY), MUEVE({ gy: -62 }, V => [G0[0] + 20 - 14 * V.gy / -62, G0[1]], 'mientras', 1.5), MUEVE({ sA: 1 }, V => [G0[0] - 16 * V.sA, G0[1] + 24], 'inclinan', 1.4), MUEVE({ sB: 1 }, V => [G0[0] + 16 * V.sB, G0[1]], 'costados', 1.5), MUEVE({ gy: -24 }, cerca(8, 0), 'quedan', 1.1)],
  gm09: [MUEVE({ gx: 90, gy: 0, sB: 0, sA: .001 }, cerca(0, 16), 0, 1.2), MUEVE({ recta: 1 }, cerca(18, 0), 'línea', .5), MUEVE({ sB: 1, sA: 1, codo: 1, recta: .999 }, V => [G0[0] + 22, G0[1] + 12 * V.sB], 'inclinan', 1.5), MUEVE({ recta: 0, gx: 14, gy: -30 }, cerca(10, 6), 'A', .9), parejas(2, 'otra'), parejas(3, 'pareja'), parejas(4, 'igual'), parejas(5, 'cuatro'), MUEVE({ codo: 0 }, cerca(0, 0), 'sueltos', .3), ESCRIBE('nin1', undefined, undefined, RAPIDO), ESCRIBE('nin2', undefined, undefined, RAPIDO)],
  gm10: [MUEVE({ fant: 1, gx: 0, gy: 0 }, cerca(8, 8), 'globos', 1), MUEVE({ salea: 1 }, cerca(0, 0), 'Alrededor', .8), MUEVE({ ela: 1 }, V => [G0[0] + 16 * Math.cos(6 * V.ela), G0[1] + 16 * Math.sin(6 * V.ela)], 'electrones', 1), BORRA(['nin1', 'nin2'], 'cargas', MUY)],
  gm11: [MUEVE({ liba: 1 }, cerca(0, 16), 'acomodan', 1.4), MUEVE({ fant: .72 }, cerca(10, 6), 'tocan', .6), ESCRIBE('comp1', 'globos', undefined, RAPIDO), ESCRIBE('comp2', undefined, undefined, RAPIDO), MUEVE({ fant: 1, saleG: 0 }, cerca(10, 6), 'manera', .7)],
  gm12: [BORRA(['comp1', 'comp2'], 0, MUY), MUEVE({ hsa: 1 }, V => [G0[0] + 48 - 28 * V.hsa, G0[1] - 30 + 16 * V.hsa], 'cada', 2.4), TOCA([54, B + 34], 'electrón', .4), SENALA([[54, B + 34], [26, B + 34]], 'pone', .6), ESCRIBE('conH', 'dos', undefined, RAPIDO)],
  gm13: [ESCRIBE('resta', 'seis', undefined, { lento: 4, hasta: 'dos' }), TOCA([28, B + 60], 'cuatro', .4), SENALA([[28, B + 60], [52, B + 60]], 'dos#2', .6), ESCRIBE('lib', 'llaman', undefined, RAPIDO)],
  gm14: [ESCRIBE('total', 'cuatro', undefined, RAPIDO), SENALA([[26, B + 34], [54, B + 34]], 'hidrógeno', .6), SENALA([[28, B + 60], [52, B + 60]], 'dos#2', .6), MUEVE({ saleO: 1 }, en(126, B + 20), 'apartan', 1)],
  gm15: [], gm15a: [MUEVE({ dudaa: 0 }, V => [G0[0] + 22, G0[1] - 16], 'Doblada', .7)], gm15b: [TOCA([30, B + 60], 'solo', .4), TOCA([28, B + 60], 'inventario', .4), TOCA([52, B + 60], 'cuántos', .4)],
  gm15c: [MUEVE({ s2: 0 }, en(126, B + 26), 'cruz', .9), MUEVE({ s2: 1 }, en(126, B + 26), 'dejaron', 1)], gm15n: [MUEVE({ s2: .82 }, en(126, B + 26), 'sueltos', .5), TOCA([134, B + 20], 'dos', .4), MUEVE({ s2: 1 }, en(126, B + 26), 'Hay', .6)],
  gm16: [MUEVE({ dudaa: 0, nuba: 1, gira: 24 }, cerca(18, -12), 'dobla', 1), MUEVE({ hina: 1 }, V => [G0[0], G0[1] + 18 + 6 * V.hina], 'pares', 1.2)],
  gm17: [MUEVE({ reca: 1 }, V => [G0[0] + 20 + 6 * V.reca, G0[1] - 14 + 14 * V.reca], 'irían', 1.3), MUEVE({ reca: 0 }, V => [G0[0] + 26 - 6 * V.reca, G0[1] + 18], 'Pero', 1.2), RECORRE([[36, B + 66], [58, B + 34], [22, B + 34]], 'cuatro#2', 'recta#2')],
  gm19: [BORRA(['conH', 'resta', 'lib', 'total'], 0, MUY), MUEVE({ hila: 1, nuba: 0, hina: 0, ela: 0, gira: 0, saleO: 0 }, cerca(0, 26), 'pega', 1.4), RECORRE([[18, B + 28], [40, B + 36], [62, B + 28]], 'codo', undefined), ESCRIBE('angular', 'llama', undefined, RAPIDO)],
  gm20: [CAMARA(zona(CC), 0, 1.1), RECORRE([[105, CC + 70], [133, CC + 70]], 'entrada', 'feria'), MUEVE({ salec: 1 }, en(42, CC + 50), 'carbono', .8), MUEVE({ osc: .45 }, V => [80 - 14 * V.osc, CC + 34], 'dos', .7)],
  gm21: [MUEVE({ pta2: 0 }, en(119, CC + 58), 0, .5), MUEVE({ elc: 1 }, V => [42 + 15 * Math.cos(6 * V.elc), CC + 50 + 15 * Math.sin(6 * V.elc)], 'tiene', .9), MUEVE({ osc: 1, comc: 1 }, V => [74 - 8 * V.osc, CC + 36], 'comparte', 1.5), ESCRIBE('lc', 'queda', undefined, RAPIDO)],
  gm21b: [MUEVE({ masc: 1 }, V => [70 - 12 * V.masc, CC + 38], 'pone', 1.6), TOCA([56, CC + 40], 'pares#2', .4), MUEVE({ junc: 1, nubc: 1 }, V => [58, CC + 40], 'separan', 1.6), ESCRIBE('grupos', 'rodean', undefined, RAPIDO)],
  gm22: [], gm22a: [MUEVE({ dudac: 0, recc: 1 }, V => [70, CC + 40 + 10 * V.recc], 'línea', 1)], gm22b: [TOCA([42, CC + 48], 'carbono', .5)], gm22n: [TOCA([58, CC + 42], 'grupos', .4), TOCA([26, CC + 42], 'electrones', .4)],
  gm23: [MUEVE({ dudac: 0, recc: 1 }, V => [70, CC + 40 + 10 * V.recc], 'aparta', 1.3), MUEVE({ saleD: 1 }, en(42, CC + 16), 'dos#2', .8), ESCRIBE('lineal', undefined, undefined, RAPIDO)],
  gm24: [CAMARA(zona(D), 'porque', .9), MUEVE({ nubb: 1, hinb: 1, hilb: .001 }, en(38, D + 78), 'pares', 1.1)],
  gm25: [ESCRIBE('na', 0, undefined, RAPIDO), ESCRIBE('nd', undefined, undefined, RAPIDO), ESCRIBE('que', 'Suma', undefined, RAPIDO), ESCRIBE('s2', 'Si', undefined, RAPIDO), ESCRIBE('v2', 'línea', undefined, RAPIDO), ESCRIBE('s1', 'cuatro', undefined, RAPIDO), ESCRIBE('v1', undefined, undefined, RAPIDO)],
};
const dice = id => guion.find(f => f.id === id).sub, o = (c, t) => `<b class="${c}">${t}</b>`;
const PARTE = [['gm01', 0], ['gm04', 1], ['gm10', 2], ['gm16', 3], ['gm20', 4]]; { let p = 0; for (const f of guion) { const q = PARTE.find(x => x[0] === f.id); if (q) p = q[1]; f.p = p; } }
const pasos = { partes: ['La situación', 'Cuatro globos', 'Lo que rodea al oxígeno', 'La forma del agua', 'El dióxido de carbono'], ini: ['gm01', 'gm04', 'gm10', 'gm16', 'gm20'], cierre: 'En una molécula de tres átomos, suma los átomos unidos al del centro y sus pares libres. Si son dos, va en línea recta; si son cuatro, se dobla.',
  enunciado: `Nilda quiere colgar dos moléculas gigantes hechas con pelotas: agua (${o('e', 'H₂')}${o('h', 'O')}) y dióxido de carbono (C${o('h', 'O₂')}). El ${o('h', 'oxígeno')} tiene 6 electrones en su capa de afuera; el carbono, 4, y cada ${o('e', 'hidrógeno')}, 1. ¿Cuál queda doblada, cuál en línea recta, y por qué? Los tamaños y los colores son para que se vea.`,
  pasos: [{ d: ['gm01', 'gm02', 'gm03'] }, { btn: 'Hagamos la prueba con globos' }, { d: ['gm04', 'gm05', 'gm06', 'gm08', 'gm09'] }, { btn: 'Ahora, el agua' }, { d: ['gm10', 'gm11', 'gm12', 'gm13', 'gm14', 'gm15'] },
    { op: 'gm15', preg: dice('gm15'), ops: [['b', 'En línea recta'], ['a', 'Doblada'], ['c', 'De cualquiera de las dos maneras'], ['n', 'No sé']], ok: 'a', luego: ['gm16', 'gm17', 'gm19'] },
    { btn: 'Un caso más' }, { d: ['gm20', 'gm21', 'gm21b', 'gm22'] }, { op: 'gm22', preg: dice('gm22'), ops: [['a', 'En línea recta'], ['b', 'Dobladas, como el agua'], ['n', 'No sé']], ok: 'a', luego: ['gm23', 'gm24', 'gm25'] }] };
return { id: 'globos', nombre: 'Los globos de Nilda', corto: 'Los globos', tema: 'Geometría molecular', quien: { id: 'bruna', nombre: 'Bruna' }, guion, def, frases, pasos, datos: { AGUA, CO2 } };
});
