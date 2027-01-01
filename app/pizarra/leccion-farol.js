/* «El farol de Lucio», con la voz de Neri: cuántas aristas tiene un poliedro sin contarlas con el dedo. El guion y sus tiempos están en guion-farol.js; los objetos, en cosas-farol.js.
   El farol se abre en caras y se cierra: ahí se ve por qué dos lados son un solo palito. La pizarra guarda las tres cuentas. Magenta, los lados sueltos; marrón, los palitos. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./cosas-farol.js') : root.CosasFarol, n ? require('./guion-farol.js') : (root.GUION_PIZARRA || {}).farol); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).farol = api; })(typeof self !== 'undefined' ? self : this, function (K, Cosas, guion) {
'use strict';
const { texto, trazo, flecha, rayitas, ESCRIBE, DIBUJA, BORRA, TOCA, RECORRE, MUEVE, GIRA, CAMARA, SENALA } = K, { F } = Cosas;
// Las cuentas salen de los sólidos: lados sueltos, y la mitad, porque cada arista es de dos caras.
const cuenta = S => ({ caras: S.cs.length, lados: S.lados, aristas: S.lados / 2 }), TETRA = cuenta(F.tetra(1)), ICOSA = cuenta(F.icosa(1)), PIR = cuenta(F.piramide(1)), VARA = 100, PALITO = 20, POR = VARA / PALITO, VARAS = 7, USA = ICOSA.aristas / POR, MAL = ICOSA.lados / POR;
const B = 150, C = 300, D = 450, E = 600, zona = (y0, alto = 88) => ({ pc: [4, y0 + 2, 148, y0 + 2 + alto], cel: [4, y0 - 10, 148, y0 + 2 + alto] });
const T = (t, x, y, c = 't', alto = 7.4, mas) => texto(t, x, y, c, alto, mas), centro = { centro: 1 }, punta = (a, b, t) => trazo(flecha(a, b[0] - a[0], b[1] - a[1], 3.6), t, 1.1);
const G1 = [36, 50], R1 = 29, GX = 16, GY = -36, S1 = F.icosa(R1), GT = [42, B + 48], S2 = F.tetra(46), G3 = [37, C + 48], S3 = F.icosa(27), G4 = [42, D + 47], S4 = F.piramide(38), VX = 119, vx = (i, x0 = VX) => x0 + (i - 3) * 8;
const P = {
  dfar: trazo(V => (V.sa > .1 ? [] : Cosas.trazas(S1, ...G1, GX, GY)), 'o', 1.2), veinte: T('20 triángulos', 10, 8, 'n'), cm: T('20 cm', 62, 62, 'o'), cuantos: T('¿Cuántos palitos?', 5, 8, 'v'), metro: T('1 vara = 100 cm', 80, 85 - 7, 'o', 7.2), cinco: T('100 ÷ 20 = 5', 88, 10.5, 'o'),
  // El farol pequeño
  seis: T('3 + 3 = [o:6 palitos]', 80, B + 76, 't'), doce: T('4 × 3 = [h:12 lados]', 80, B + 62, 't'), porque: T('¿por qué 6?', 86, B + 46, 'v'), mitad: T('[h:12] ÷ 2 = [o:6]', 86, B + 46, 't', 9),
  cara: T('cara', 96, B + 26, 'n', 8), acara: punta([93, B + 28], [59, B + 42], 'n'), arista: T('arista', 96, B + 10, 'o', 8), aar: punta([93, B + 13], [50, B + 31], 'o'),
  // El farol de Lucio
  sesenta: T('20 × 3 = [h:60]', 6, C + 82, 't'), treinta: T('[h:60] ÷ 2 = [o:30]', 6, C + 6, 't', 8.4), usa: T('[o:30] ÷ 5 = 6 varas', 78, C + 9, 't', 7.2), mal: T('60 ÷ 5 = 12', 62, C + 82, 'v', 7.2),
  demas: trazo([67, 72, 77, 82, 87].slice(0, MAL - VARAS).flatMap(x => rayitas([x, C + 22], [x, C + 76], 6)), 'm', 1.4), tacha: trazo([[[65, C + 32], [89, C + 66]], [[89, C + 32], [65, C + 66]]], 'v', 1.5, { encima: 1 }),
  // El farol de Inés
  duda: T('¿cuántos?', 92, D + 72, 'v', 8), tri: T('4 × 3 = [h:12]', 92, D + 74, 't'), mas: T('12 + 4 = [h:16]', 92, D + 61, 't'), ocho: T('[h:16] ÷ 2 = [o:8]', 92, D + 44, 't', 8.6), cuatro: T('4 + 4 = [o:8]', 92, D + 28, 't'),
  // En cualquiera
  poli: T('poliedros', 76, E + 82, 'n', 8, centro), dedos: T('cada arista es de 2 caras', 76, E + 38, 'o', 7.4, centro), regla: T('[h:lados de todas las caras] ÷ 2', 76, E + 24, 't', 7.4, centro), k1: T('[h:12] ÷ 2 = [o:6]', 26, E + 10, 't', 7.2, centro), k2: T('[h:60] ÷ 2 = [o:30]', 76, E + 10, 't', 7.2, centro), k3: T('[h:16] ÷ 2 = [o:8]', 126, E + 10, 't', 7.2, centro),
};
const obj = (c, sale, r, hace, z = 9, e) => ({ en: V => ({ x: c[0], y: c[1], z, hondo: .55, sale: V[sale], e: e ? e(V) : 1 }), caja: () => [c[0] - r[0], c[1] - r[1], c[0] + r[0], c[1] + r[1]], hace }), ultima = S => S.as.length - 1;
const quieto = (S, o, gy, gx = 14) => Cosas.farol(S, o, V => ({ gy: gy + V.vu, gx, papel: .9, luz: .4, uno: V.un5, caras: V.un5 }));
const objetos = {
  farol: obj(G1, 'sa', [32, 32], Cosas.farol(S1, { L: R1 / .951, grueso: .95, tri: 0 }, V => ({ gy: V.gya, gx: GX, papel: .93, luz: V.lua, tri: V.tria }))),
  varas: obj([VX, 47], 'sv', [27, 30], Cosas.varas({ n: VARAS, alto: 54, paso: 8, cada: POR }, V => ({ marca: V.marca })), 6),
  chico: obj(GT, 'sb', [36, 30], Cosas.farol(S2, { L: 46, chico: .58, sueltas: ['fila', 4], grueso: 1.25, arista: 1, base: a => a.a < 3 && a.z < 3, num: 8 }, V => ({ gy: V.gyb, gx: V.gxb, papel: V.papb, luz: .2, abre: V.abb, junta: V.jub, uno: V.unb, caras: V.cab, nums: V.nub, e1: V.e1b, e2: V.e2b })), 10),
  grande: obj(G3, 'sc', [33, 30], Cosas.farol(S3, { L: 28.4, chico: .43, sueltas: ['rejilla', 1.6], grueso: .9, tri: 0 }, V => ({ gy: V.gyc, gx: GX, papel: .93, luz: .3, abre: V.abc, lados: V.lac }))),
  varas2: obj([VX, C + 51], 'svc', [27, 28], Cosas.varas({ n: VARAS, alto: 48, paso: 8, cada: POR }, V => ({ cortadas: V.cor, sobra: V.sob })), 6),
  ines: obj(G4, 'sd', [37, 33], Cosas.farol(S4, { L: 38, chico: .55, sueltas: ['cruz', 2.4], grueso: 1.15, arista: 2, base: a => a.a < 4 && a.z < 4, papel: ['#2f9f9a', '#f0b23c', '#e4574c', '#c43d62', '#7a55c4'] }, V => ({ gy: V.gyd, gx: V.gxd, papel: .9, luz: .2, abre: V.abd, uno: V.und, caras: V.und, e1: V.e1d, e2: V.e2d, lados: V.lad }))),
  p1: obj([20, E + 62], 'se', [13, 13], quieto(F.tetra(22), { L: 22, grueso: .8, arista: 1 }, -34)), p2: obj([57, E + 62], 'se', [15, 15], quieto(F.icosa(14), { L: 14.7, grueso: .6, arista: 0 }, -20)), p3: obj([95, E + 62], 'se', [14, 13], quieto(F.piramide(20), { L: 20, grueso: .8, arista: 6 }, -34)), p4: obj([131, E + 62], 'se', [14, 13], quieto(F.caja(20, 15, 15), { L: 18, grueso: .8, arista: 1 }, -34)),
}; void ultima;
const def = { quien: 'neri', mira: zona(0), w: 236, h: 700, magia: true, sitios: [[146, 128], [999, 246]], hay: [], piezas: P, objetos,
  inicio: { sa: 0, gya: GY, lua: .1, tria: 0, sv: 0, marca: 0, sb: 0, gyb: -34, gxb: 18, papb: .9, abb: 0, jub: 0, unb: 0, cab: 0, nub: 0, e1b: 0, e2b: 0, sc: 1, gyc: GY, abc: 0, lac: 0, svc: 1, cor: 0, sob: 0, sd: 0, gyd: -34, gxd: 16, abd: 0, und: 0, e1d: 0, e2d: 0, lad: 0, se: 0, un5: 0, vu: 0 } };

const RAPIDO = { rapidez: 1.7 }, MUY = { rapidez: 2.3 }, da = (c, r, k, g0 = 0, v = 360) => V => { const a = (g0 + v * k(V)) * Math.PI / 180; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }, en = (c, dx = 0, dy = 0) => () => [c[0] + dx, c[1] + dy];
const frases = {
  po01: [DIBUJA('dfar', 'faroles', 'papel', { lento: 5 })],
  po02: [MUEVE({ sa: 1 }, en(G1), 0, .8), GIRA({ gya: GY - 144, lua: .5 }, G1, da(G1, 30, V => (GY - V.gya) / 144, 20, 160), 'redondo', 1.5, { vuelta: 160, desde: 20 }), ESCRIBE('veinte', 'veinte', undefined, RAPIDO), MUEVE({ tria: 1 }, en(G1, 2, 10), 'lados', .5), ESCRIBE('cm', 'veinte#2', undefined, RAPIDO)],
  po03: [MUEVE({ sv: 1 }, en([VX, 47]), 'siete', .9, { dos: 1 }), ESCRIBE('metro', 'metro#2', 'centímetros'), MUEVE({ marca: 1 }, V => [vx(0), 24 + 44 * V.marca], 'cada', 1.3), ESCRIBE('cinco', 'cinco', undefined, RAPIDO)],
  po04: [RECORRE([[vx(0), 16], [vx(6), 16]], 'siete', 'varas'), MUEVE({ tria: 0 }, en(G1, 2, 10), 'comprar', .4), BORRA(['veinte'], undefined, MUY), ESCRIBE('cuantos', 'cuántos', undefined, RAPIDO)],
  po05: [GIRA({ gya: GY - 504 }, G1, da(G1, 30, V => (GY - 144 - V.gya) / 360, 20, 360), 'girar', 3.4, { vuelta: 360, desde: 20 }), CAMARA(zona(B), 'Mejor', 1.1), MUEVE({ sb: 1 }, en(GT), 'pequeño', .8)],
  po06: [MUEVE({ papb: .34, gxb: 24 }, en(GT, 8, 0), 'queda', 1), TOCA([42, B + 32], 'base', .4), RECORRE([[22, B + 40], [42, B + 74], [62, B + 40]], 'tres', 'punta'), MUEVE({ e1b: 1 }, en(GT, 0, -14), 'tres#2', .6), MUEVE({ e2b: 1, e1b: 0 }, en(GT, 0, 12), 'tres#3', .6), ESCRIBE('seis', 'seis', undefined, MUY)],
  po07: [MUEVE({ e2b: 0 }, en(GT), 0, .3), MUEVE({ abb: 1, papb: .85, gyb: 0, gxb: 0 }, V => [42 + 28 * V.abb, B + 48], 'cuatro', 1.9, { dos: 1 }), SENALA([[15.5, B + 45], [33, B + 50], [50.5, B + 45], [68.5, B + 50]], 'cada', .9), ESCRIBE('doce', 'suman', undefined, MUY), ESCRIBE('porque', 'qué', undefined, MUY)],
  po08: [BORRA(['porque'], 'al', MUY), MUEVE({ jub: 1 }, V => [30 - 4 * V.jub, B + 48], 'cada', 1.6, { dos: 1 }), MUEVE({ unb: 1 }, en([28, B + 48]), 'dos', .5), MUEVE({ abb: 0, cab: 1, gyb: -50, gxb: 18 }, V => [28 + 24 * (1 - V.abb), B + 48], 'basta', 2, { dos: 1 })],
  po09: [MUEVE({ nub: 1 }, V => [32 + 22 * V.nub, B + 46], 'dos', 1.9), ESCRIBE('mitad', 'doce', 'seis')],
  po10: [MUEVE({ nub: 0, unb: 0, cab: 1 }, en(GT, 4, -6), 0, .4), DIBUJA('acara', 'cara', undefined, RAPIDO), ESCRIBE('cara', undefined, undefined, RAPIDO), MUEVE({ unb: 1 }, en(GT, 14, 4), 'juntan', .5), DIBUJA('aar', 'llama', undefined, RAPIDO), ESCRIBE('arista', 'arista', undefined, RAPIDO)],
  po11: [CAMARA(zona(C), 0, 1.1), GIRA({ gyc: GY - 72 }, G3, da(G3, 28, V => (GY - V.gyc) / 72, 20, 90), 'veinte', 1.2, { vuelta: 90, desde: 20 }), RECORRE([[vx(0), C + 17], [vx(6), C + 17]], 'palitos', 'lleva')],
  po11a: [], po11b: [TOCA([37, C + 58], 'dos', .4), TOCA([37, C + 40], 'lados#2', .4)], po11c: [RECORRE([[28, C + 44], [37, C + 62], [46, C + 44], [28, C + 44]], 'tres', 'lados')], po11n: [TOCA([37, C + 48], 'triángulos', .5)],
  po12: [MUEVE({ abc: 1, gyc: 0 }, V => [37 + 26 * V.abc, C + 48], 0, 1.8, { dos: 1 }), MUEVE({ lac: ICOSA.caras }, V => [8 + 14 * ((V.lac - .01) % 5), C + 66 - 13 * Math.floor(Math.min(ICOSA.caras - 1, V.lac) / 5)], 'tres', 1.9), ESCRIBE('sesenta', 'sesenta', undefined, MUY), MUEVE({ abc: 0, lac: 0, gyc: GY }, V => [37 + 26 * V.abc, C + 48], 'armar', 2.4, { dos: 1 }), ESCRIBE('treinta', 'Sesenta#2', undefined, MUY)],
  po13: [TOCA([vx(0), C + 17], 'vara', .4), MUEVE({ cor: USA }, V => [vx(Math.min(USA - 1, V.cor)), C + 46], 'cinco', 2.4), ESCRIBE('usa', 'seis', undefined, MUY), MUEVE({ sob: 1 }, () => [vx(6), C + 46], 'sobra', .6)],
  po14: [ESCRIBE('mal', 'doce', undefined, MUY), DIBUJA('demas', 'comprado', undefined, MUY), DIBUJA('tacha', 'cinco', undefined, RAPIDO)],
  po17: [CAMARA(zona(D), 0, 1.1), MUEVE({ sd: 1 }, en(G4), 'pirámide', .8), MUEVE({ e1d: 1 }, en(G4, 0, -14), 'cuadrado', .6), MUEVE({ e1d: 0, e2d: 1 }, V => [G4[0], G4[1] - 8 + 24 * V.e2d], 'suben', 1.1), MUEVE({ e2d: 0 }, en(G4, 0, 16), 'punta', .4)],
  po18: [MUEVE({ abd: 1, gyd: 0, gxd: 0 }, V => [G4[0] + 26 * V.abd, G4[1]], 0, 1.7, { dos: 1 }), ESCRIBE('duda', undefined, undefined, RAPIDO)],
  po18a: [], po18b: [RECORRE([[42, D + 58], [42, D + 76]], 'Cierra', 'pirámide')], po18c: [RECORRE([[42, D + 74], [68, D + 47], [42, D + 20], [16, D + 47]], 'cuatro', 'triángulos'), TOCA([42, D + 46], 'cuadrado', .4)], po18n: [RECORRE([[42, D + 74], [68, D + 47], [42, D + 20], [16, D + 47]], 'cuatro', 'triángulos'), TOCA([42, D + 46], 'cuadrado', .4)],
  po19: [BORRA(['duda'], 0, MUY), MUEVE({ lad: PIR.caras }, da([42, D + 47], 26, V => V.lad / 5, -90, -300), 'cuatro', 1.8), ESCRIBE('tri', 'doce', undefined, MUY), ESCRIBE('mas', 'cuatro#2', undefined, MUY)],
  po20: [MUEVE({ abd: 0, lad: 0, gyd: -34, gxd: -14 }, V => [G4[0] + 26 * V.abd, G4[1]], 'cerremos', 2.1, { dos: 1 }), MUEVE({ und: 1 }, en([50, D + 38]), 'palito', .6), ESCRIBE('ocho', 'dos#2', 'ocho')],
  po21: [MUEVE({ und: 0, gxd: 18 }, en(G4, 6, 0), 0, .8), MUEVE({ e1d: 1 }, en(G4, 0, -12), 'cuatro', .6), MUEVE({ e1d: 0, e2d: 1 }, en(G4, 0, 8), 'cuatro#2', .6), ESCRIBE('cuatro', undefined, undefined, MUY)],
  po22: [CAMARA(zona(E), 'sus', 1), MUEVE({ se: 1 }, V => [40 + 60 * V.se, E + 62], undefined, 1, { dos: 1 }), ESCRIBE('poli', 'llama', undefined, RAPIDO), MUEVE({ un5: 1 }, V => [30 + 90 * V.un5, E + 56], 'mismo', 1.2), ESCRIBE('dedos', 'arista', 'caras#2')],
  po23: [ESCRIBE('regla', 'suma', 'dos'), ESCRIBE('k1', 'Ese', undefined, RAPIDO), ESCRIBE('k2', undefined, undefined, RAPIDO), ESCRIBE('k3', undefined, undefined, RAPIDO)],
};
const dice = id => guion.find(f => f.id === id).sub, o = (c, t) => `<b class="${c}">${t}</b>`;
const PARTE = [['po01', 0], ['po05', 1], ['po11', 2], ['po17', 3]]; { let p = 0; for (const f of guion) { const q = PARTE.find(x => x[0] === f.id); if (q) p = q[1]; f.p = p; } }
const pasos = { partes: ['La situación', 'Un farol pequeño', 'El farol de Lucio', 'El farol de Inés'], ini: ['po01', 'po05', 'po11', 'po17'], cierre: 'Suma los lados de todas las caras y divide entre dos, porque cada arista es de dos caras.',
  enunciado: `Lucio arma un farol con forma de icosaedro regular: ${o('n', '20 triángulos')} iguales. Cada arista es un ${o('o', 'palito de 20 cm')}. ¿Cuántos palitos lleva? ¿Le alcanzan 7 varas de 1 m, si al cortar no se pierde nada? Su hermana Inés arma una pirámide de base cuadrada: ¿cuántos palitos lleva el de ella?`,
  pasos: [{ d: ['po01', 'po02', 'po03', 'po04'] }, { btn: 'Armemos uno pequeño' }, { d: ['po05', 'po06', 'po07', 'po08', 'po09', 'po10'] }, { btn: 'Ahora, el de Lucio' }, { d: ['po11'] },
    { op: 'po11', preg: 'Antes de separar los triángulos: ¿cuántos palitos crees que lleva el farol de Lucio?', ops: [['b', '60'], ['c', '20'], ['a', '30'], ['n', 'No sé']], ok: 'a', luego: ['po12', 'po13', 'po14'] },
    { btn: 'Un caso más' }, { d: ['po17', 'po18'] }, { op: 'po18', preg: dice('po18'), ops: [['b', '16'], ['a', '8'], ['c', '5'], ['n', 'No sé']], ok: 'a', luego: ['po19', 'po20', 'po21', 'po22', 'po23'] }] };
return { id: 'farol', nombre: 'El farol de Lucio', corto: 'El farol', tema: 'Poliedros', quien: { id: 'neri', nombre: 'Neri' }, guion, def, frases, pasos, datos: { TETRA, ICOSA, PIR, POR, VARAS, USA, MAL } };
});
