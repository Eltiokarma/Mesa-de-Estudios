/* «El huevo de Milagros», con la voz de Bruna: el reactivo que se acaba primero, contado en fichas. El guion y sus tiempos están en guion-huevo.js; los objetos, en cosas-huevo.js.
   Tres formas: el frasco y la cáscara se ven ocurrir en 3D, y las fichas se cuentan en la pizarra, con el frasco al lado haciendo lo mismo. Azul y cuadrado, el carbonato; ámbar y redondo, el ácido. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./cosas-huevo.js') : root.CosasHuevo, n ? require('./guion-huevo.js') : (root.GUION_PIZARRA || {}).huevo); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).huevo = api; })(typeof self !== 'undefined' ? self : this, function (K, Cosas, guion) {
'use strict';
const { texto, trazo, flecha, arco, ESCRIBE, DIBUJA, SIEMBRA, BORRA, TOCA, RECORRE, MUEVE, CAMARA, SENALA, NS } = K;
const PIDE = 2, C1 = 6, A1 = 10, A2 = 20, vueltas = (c, a) => Math.min(c, Math.floor(a / PIDE)), N1 = vueltas(C1, A1), N2 = vueltas(C1, A2), lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
// Cinco hojas, una encima de otra: el frasco, la cáscara de cerca, las fichas, el segundo huevo y el final.
const B = 150, C = 300, D = 450, F = 600, zona = (y0, alto = 88) => ({ pc: [4, y0 + 2, 148, y0 + 2 + alto], cel: [4, y0 - 10, 148, y0 + 2 + alto] });

// ---------- Las fichas ----------
const SOLES = [[0, 0], [2.1, 1.3], [-2.1, 1.3], [2.1, -1.3], [-2.1, -1.3], [0, 2.5], [0, -2.5]], puntos = c => SOLES.map(([x, y]) => `<circle cx="${x * .9}" cy="${y * .9}" r=".6" fill="${c}"/>`).join('');
const FORMAS = {
  c: `<rect x="-4.1" y="-4.1" width="8.2" height="8.2" rx="1.7" fill="var(--e)" fill-opacity=".2" stroke="var(--e)" stroke-width="1"/>${puntos('var(--e)')}`, a: `<circle r="4.2" fill="var(--o)" fill-opacity=".22" stroke="var(--o)" stroke-width="1"/>${puntos('var(--o)')}`,
  ha: '<circle r="4.1" fill="none" stroke="var(--o)" stroke-width=".9" stroke-dasharray="2.2 1.7"/>', p: '<circle r=".95" fill="var(--e)"/>', q: '<circle r=".95" fill="var(--o)"/>',
};
const granos = (n, en, q = 8.8) => ({ tipo: 'granos', n, q, tinta: 'c', formas: FORMAS, en }), PASO = 9.5;
/** Una mesa de fichas: arriba las filas y abajo los grupos que ya se gastaron. y0: dónde empieza · na: cuántas de ácido · g: qué variable dice cuántos grupos salieron. La fila se acorta desde la derecha. */
function mesa(y0, na, n, g) {
  const fc = [11, y0 + 71], fa = [11, y0 + (na > 10 ? 49.5 : 47.5)], grupo = i => [15.5 + 18.7 * i, y0 + 27], sale = (V, i) => suave(V[g] - i), va = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 5 * Math.sin(Math.PI * u)];
  const enC = (i, V) => { const k = C1 - 1 - i, a = [fc[0] + PASO * i, fc[1]]; return k < n ? va(a, grupo(k), sale(V, k)) : a; }, enA = (j, V) => { const q = na - 1 - j, k = q >> 1, a = [fa[0] + PASO * (j % 10), fa[1] - 9.6 * (j / 10 | 0)], z = grupo(Math.min(k, n - 1)); return k < n ? va(a, [z[0] + (q % 2 ? -4.6 : 4.6), z[1] - 9.6], sale(V, k)) : a; };
  return { fc, fa, grupo, c: granos(C1, (i, V) => [...enC(i, V), 'c']), a: granos(na, (j, V) => [...enA(j, V), 'a']), agarra: V => { const k = lim(Math.ceil(V[g]) - 1, 0, n - 1), z = enC(C1 - 1 - k, V); return [z[0], z[1] - 4]; } };
}
const M1 = mesa(C, A1, N1, 'va1'), M2 = mesa(D, A2, N2, 'va2'), cifra = (de, x, y, tinta) => texto(V => String(de(V)), () => x, y, tinta, 7.6), queda1 = V => { const n = Math.floor(V.va1 + .45); return [C1 - n, A1 - PIDE * n]; }, queda2 = V => { const n = Math.floor(V.va2 + .45); return [C1 - n, A2 - PIDE * n]; };

// ---------- Lo que se dibuja y se escribe ----------
const FX = 36, FY = 43, FR = 23, FH = 64, contorno = (x, y, r, h) => [[[x - r * .84, y + h / 2], [x - r * .84, y + h / 2 - 3], [x - r, y + h / 2 - 7], [x - r, y - h / 2 + 2], [x - r * .9, y - h / 2], [x + r * .9, y - h / 2], [x + r, y - h / 2 + 2], [x + r, y + h / 2 - 7], [x + r * .84, y + h / 2 - 3], [x + r * .84, y + h / 2]], [[x - r * .84, y + h / 2], [x + r * .84, y + h / 2]]];
const punta = (x0, y0, x1, y1, t) => trazo(flecha([x0, y0], x1 - x0, y1 - y0, 3.6), t, 1.1);
// Los puntos sueltos de una y otra sustancia, y su sitio en la ficha.
const suelto = (i, V) => { const az = i % 2, j = i >> 1, a = [14 + ((i * 37.7) % 118), C + 38 + ((i * 23.3) % 40)], x = [az ? 98 : 48, C + 56], b = [x[0] + SOLES[j][0] * 2.5, x[1] + SOLES[j][1] * 2.5], u = suave(V.junta); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, az ? 'q' : 'p']; };
const segunda = i => [124 + SOLES[i][0] * 2.5, C + 56 + SOLES[i][1] * 2.5, 'q'], cuadro = (x, y, r) => [[[x - r + 3, y + r], [x + r - 3, y + r], [x + r, y + r - 3], [x + r, y - r + 3], [x + r - 3, y - r], [x - r + 3, y - r], [x - r, y - r + 3], [x - r, y + r - 3], [x - r + 3, y + r]]];
const P = {
  // Hoja 1: el frasco
  dfras: trazo(V => (V.sal1 > .1 ? [] : contorno(FX, FY, FR, FH)), 't', 1.2),
  piel: texto('piel delgada', 84, 47, 't', 7.4), apiel: punta(81, 48, 51, 40.5, 't'), q1: texto('¿Alcanza?', 72, 62, 'v', 9.6), q2: texto('qué hay', 76, 46, 't', 7.6), q3: texto('cuánto se gasta', 76, 33, 't', 7.6),
  carb: texto('carbonato', 88, 62, 'e', 7.6), calc: texto('de calcio', 88, 51.5, 'e', 7.6), acarb: punta(85, 62, 50, 44, 'e'), acid: texto('ácido', 88, 30, 'o', 7.6), acet: texto('acético', 88, 19.5, 'o', 7.6), aacid: punta(85, 28, 55, 26.6, 'o'),
  gas: texto('dióxido de carbono', 68, 78, 'n', 7.2), sobra: texto('sobra 1 de 6', 70, 74, 'e', 8),
  // Hoja 2: la cáscara de cerca
  da: texto('ácido:', 104, B + 77, 'o', 7.4), da1: texto('da 1 H', 104, B + 66.5, 'o', 7.4), pi: texto('carbonato:', 104, B + 50, 'e', 7.4), pi2: texto('pide 2 H', 104, B + 39.5, 'e', 7.4),
  eqc: texto('[e:CaCO₃] +', 24, B + 22, 't', 8.2), eqa: texto('[o:CH₃COOH]', 78, B + 22, 't', 8.2), eqd: texto('2', 68, B + 22, 'o', 8.2), equ: texto('1', 13, B + 22, 'm', 8.2), eqp: texto('→ Ca(CH₃COO)₂ + H₂O + CO₂', 14, B + 11, 't', 7.2),
  // Hoja 3: las fichas
  pts: granos(14, suelto, 2), fi1: trazo(cuadro(48, C + 56, 10), 'e', 1.3), fi2: trazo(arco([98, C + 56], 10.6, 90, 450, 26), 'o', 1.3), fi3: trazo(arco([124, C + 56], 10.6, 90, 450, 26), 'o', 1.3), pt3: granos(7, segunda, 2), misma: texto('la misma cantidad de partículas', 18, C + 30, 't', 7.2),
  lc: texto('carbonato:', 6, C + 79.6, 'e', 7.2), nc: cifra(V => queda1(V)[0], 53, C + 79.6, 'e'), la: texto('ácido:', 6, C + 55.5, 'o', 7.2), na: cifra(V => queda1(V)[1], 33, C + 55.5, 'o'), c1: M1.c, a1: M1.a,
  pide: granos(12, i => { const z = M1.grupo(i >> 1); return [z[0] + (i % 2 ? 4.6 : -4.6), z[1] - 9.6, 'ha']; }), aro: trazo(arco([M1.fc[0], M1.fc[1]], 6.2, 60, 420, 22), 'v', 1.1),
  doce: texto('pedían 12', 103, C + 80.5, 'o', 7.2), diez: texto('había 10', 103, C + 69, 'o', 7.2), reac: texto('reactivos', 24, C + 67.5, 't', 7.4), limi: texto('reactivo limitante', 8, C + 43.8, 'v', 7.4),
  // Hoja 4: el doble de vinagre
  ld: texto('carbonato:', 6, D + 79, 'e', 7.2), nd: cifra(V => queda2(V)[0], 53, D + 79, 'e'), lb: texto('ácido:', 6, D + 57, 'o', 7.2), nb: cifra(V => queda2(V)[1], 33, D + 57, 'o'), c2: M2.c, a2: M2.a,
  gasta: texto('6 × 2 = 12', 66, D + 79, 'o', 7.2), resta: texto('20 − 12 = 8', 66, D + 57, 'o', 7.2), lim2: texto('limitante', 8, D + 68, 'v', 7.4),
  // Hoja 5: lo que queda
  ec1: texto('1', 62, F + 72, 'e', 7.6), ecc: texto('[e:CaCO₃] +', 69.5, F + 72, 't', 7.2), ec2: texto('2', 107, F + 72, 'o', 7.6), eca: texto('[o:CH₃COOH]', 114.5, F + 72, 't', 7.2),
  u1: texto('[e:6] y [o:10]:', 66, F + 53, 't', 7.2), u2: texto('limita el ácido', 66, F + 43, 'o', 7.2), w1: texto('[e:6] y [o:20]:', 66, F + 27, 't', 7.2), w2: texto('limita el carbonato', 66, F + 17, 'e', 7.2),
};
const fra = (n, x, y, m) => ({ en: V => ({ x, y, sale: V['sal' + n], z: 11, hondo: .45 }), caja: V => [x - m.r, y - m.h / 2, x + m.r + 40 * (V['saca' + n] || 0), y + m.h / 2], hace: Cosas.conHuevo(n, m) });
const objetos = {
  frasco: fra(1, FX, FY, { r: FR, h: FH, nivel: .72, puntos: 40, R: 19.5 }),
  cerca: { en: V => ({ x: 46, y: B + 61, e: .84, sale: V.salc, z: 9, hondo: .8 }), caja: () => [10, B + 32, 82, B + 90], hace: Cosas.cerca },
  frasco2: fra(2, 132, C + 38, { r: 13, h: 42, nivel: .74, puntos: 30, R: 11.5 }),
  frasco3: fra(3, 132, D + 43, { r: 14, h: 62, nivel: .8, puntos: 52, R: 11.5 }),
  luz: { en: V => ({ x: 34, y: F + 46, sale: V.sall, z: 8, hondo: .6 }), caja: () => [12, F + 24, 56, F + 68], hace: Cosas.contraluz },
};
const def = { quien: 'bruna', mira: zona(0), w: 236, h: 700, magia: true, sitios: [[146, 128], [999, 246]], hay: [], piezas: P, objetos,
  inicio: { sal1: 0, baja1: 0, gira1: 0, piel1: 0, casc1: 1, gas1: 0, pun1: 0, ac1: 1, saca1: 0, salc: 1, a1: 0, a2: 0, h1: 0, h2: 0, va: 0, sube: 0, junta: 0, va1: 0, sal2: 0, baja2: 1, gira2: 0, piel2: 0, casc2: 1, gas2: 0, pun2: 1, ac2: 1, saca2: 0, va2: 0, sal3: 0, baja3: 0, gira3: 0, piel3: 0, casc3: 1, gas3: 0, pun3: 1, ac3: 1, saca3: 0, sall: 1, luz: 0, tiembla: 0 } };

const enF = (dx = 0, dy = 0) => () => [FX + dx, FY + dy], enHuevo = V => [FX + 4 + 56 * suave(V.saca1 * 1.7 - .7), FY + FH / 2 + 16 - 38 * V.baja1 + 38 * Math.sin(Math.PI * Math.min(1, V.saca1 * 1.05))], hay = (S, ...l) => l.filter(k => S.u[k] > 0), RAPIDO = { rapidez: 1.7 };
/** Sale la ficha número n: se mueve en la pizarra y, a la vez, en el frasco (y en el de la primera hoja, que se verá después). */
const gasta = (n, en, dura) => { const c = 1 - n / C1; return MUEVE({ va1: n, casc2: c, casc1: c, gas2: .8, ac2: 1 - n / N1 }, M1.agarra, en, dura); };
const pares = SIEMBRA('pide', 'dos'), frases = {
  es01: [DIBUJA('dfras', 'esta', 'cocina'), MUEVE({ sal1: 1 }, enF(), 'De', .9), MUEVE({ baja1: 1 }, enHuevo, 'huevo', 1.5)],
  es02: [MUEVE({ gira1: 1 }, V => [FX + 14 - 28 * V.gira1, FY - 4], 'romper', 1.5), MUEVE({ piel1: 1 }, enF(8, -4), 'piel', .5), DIBUJA('apiel', 'delgada', undefined, RAPIDO), ESCRIBE('piel', 'que', 'todo')],
  es03: [MUEVE({ gas1: .75, piel1: 0 }, enF(0, 8), 'llena', .9), BORRA(['piel', 'apiel'], 'Pero', RAPIDO), TOCA([FX + 15, FY - 2], 'cáscara', .3)].sort((a, b) => 0),
  es04: [ESCRIBE('q1', 'alcanzará', 'vinagre'), ESCRIBE('q2', 'hay', undefined, RAPIDO), ESCRIBE('q3', 'cuánto', undefined, RAPIDO)],
  es05: [BORRA(['q1', 'q2', 'q3'], 0, RAPIDO), DIBUJA('acarb', 'cáscara', undefined, RAPIDO), ESCRIBE('carb', 'carbonato', undefined, RAPIDO), ESCRIBE('calc', 'calcio', undefined, RAPIDO), MUEVE({ pun1: 1 }, enF(10, -14), 'vinagre', .9), DIBUJA('aacid', 'ácido', undefined, RAPIDO), ESCRIBE('acid', undefined, undefined, RAPIDO), ESCRIBE('acet', undefined, undefined, RAPIDO)],
  es06: [MUEVE({ ac1: .8, casc1: .93, gas1: 1 }, enF(12, -4), 'toca', 2.2), ESCRIBE('gas', 'gas', 'burbujas')],
  es07: [CAMARA(zona(B), 'Cada', 1.1), MUEVE({ a1: 1 }, V => [95 - 30 * V.a1, B + 84 - 14 * V.a1], 'partícula', 1.1), MUEVE({ h1: 1 }, V => [60 - 10 * V.h1, B + 68 - 3 * V.h1], 'soltando', 1.1), ESCRIBE('da', 'hidrógeno', undefined, RAPIDO), ESCRIBE('da1', undefined, undefined, RAPIDO), TOCA([49, B + 56], 'dos', .5), ESCRIBE('pi', undefined, undefined, RAPIDO), ESCRIBE('pi2', undefined, undefined, RAPIDO)],
  es08: [MUEVE({ a2: 1 }, V => [95 - 30 * V.a2, B + 40 + 14 * V.a2], 0, 1), MUEVE({ h2: 1 }, V => [60 - 10 * V.h2, B + 54 + 3 * V.h2], 'gasta', .8), MUEVE({ va: 1, sube: 1 }, V => [60, B + 62 + 22 * V.sube], 'ácidos', 1.5), ESCRIBE('eqc', 'escriben', undefined, RAPIDO), ESCRIBE('eqa', undefined, undefined, RAPIDO), ESCRIBE('eqd', 'dos#2'), TOCA([77, B + 20], 'delante', .5), TOCA([33, B + 20], 'carbonato#2', .6), ESCRIBE('equ', 'uno')],
  '~prod': [ESCRIBE('eqp', 0, undefined, RAPIDO)],
  es09: [CAMARA(zona(C), 'para', 1), SIEMBRA('pts', 'una', undefined, { rapidez: 2 }), MUEVE({ junta: 1 }, V => [30 + 40 * V.junta, C + 56], 'Juntémoslas', 1), DIBUJA('fi1', 'fichas', undefined, RAPIDO), DIBUJA('fi2', 'ficha', undefined, RAPIDO), ESCRIBE('misma', 'trae', 'partículas#2')],
  es10: [TOCA([48, C + 43], 'carbonato', .5), DIBUJA('fi3', 'gasta', undefined, RAPIDO), SIEMBRA('pt3', undefined, undefined, { rapidez: 2 }), BORRA(['fi1', 'fi2', 'fi3', 'pt3', 'pts', 'misma'], 'Pongamos', { rapidez: 2 }), MUEVE({ sal2: 1 }, () => [132, C + 38], 'inventario', .7), ESCRIBE('lc', 'seis', undefined, RAPIDO), ESCRIBE('nc', undefined, undefined, RAPIDO), SIEMBRA('c1', undefined, undefined, RAPIDO), ESCRIBE('la', 'diez', undefined, RAPIDO), ESCRIBE('na', undefined, undefined, RAPIDO), SIEMBRA('a1', undefined, undefined, RAPIDO)],
  es11: [], es11a: [RECORRE([[10, C + 40], [104, C + 40]], 'ácido', 'fichas')], es11b: [TOCA([M1.fc[0], C + 63], 'una', .4), pares], es11c: [pares, RECORRE([[10, C + 40], [104, C + 40]], 'Diez', 'doble')], es11n: [TOCA([M1.fc[0], C + 63], 'sola', .4), SIEMBRA('pide', 'cuántas', undefined, { al: 2 })],
  es12: S => [...(S.u.pide > 0 ? [BORRA(['pide'], 0, { rapidez: 2.2 })] : []), gasta(1, S.u.pide > 0 ? undefined : 'va', 1.7), TOCA([53, C + 77], 'cinco', .4), SENALA([[53, C + 77], [36, C + 54.5]], 'ocho', .6)],
  es13: [gasta(2, 'segunda', 1), gasta(3, 'tercera', .9), gasta(4, ['Dos', -.9], .9), TOCA([53, C + 77], 'Dos', .3), TOCA([34, C + 54.5], 'dos#2', .3)],
  es14: [RECORRE([[8, C + 62], [18, C + 62]], 'sola', 'ficha'), gasta(5, 'lleva', 1.1)],
  es15: [TOCA([34, C + 54.5], 'ácido', .4), DIBUJA('aro', 'una'), MUEVE({ gas2: 0, gas1: 0 }, () => [132, C + 40], 'Sin', 1.4)],
  es16: [TOCA([36, C + 54.5], 'ácido', .4), RECORRE([[10, C + 9.5], [92, C + 9.5]], 'dos', 'ácido#2'), ESCRIBE('doce', 'doce', undefined, RAPIDO), ESCRIBE('diez', 'había', undefined, RAPIDO)],
  es17: [ESCRIBE('reac', 'reactivos', undefined, RAPIDO), ESCRIBE('limi', 'reactivo', 'límite')],
  '~vuelve': [MUEVE({ pun1: 0, ac1: 0 }, () => [132, C + 38], 0, .3), CAMARA(zona(0)), BORRA(['carb', 'calc', 'acarb', 'acid', 'acet', 'aacid', 'gas'], undefined, { rapidez: 2 })],
  es18: [MUEVE({ saca1: 1 }, enHuevo, 'día', 1.8), TOCA([FX + 73, FY + 2], 'cáscara', .5), ESCRIBE('sobra', 'una', 'seis')],
  es19: [CAMARA(zona(D), 0, 1.1), MUEVE({ sal3: 1, baja3: 1 }, V => [132, D + 80 - 34 * V.baja3], 'otro', 1.3), ESCRIBE('ld', 'seis', undefined, RAPIDO), ESCRIBE('nd', undefined, undefined, RAPIDO), SIEMBRA('c2', undefined, undefined, RAPIDO), ESCRIBE('lb', 'doble', undefined, RAPIDO), ESCRIBE('nb', undefined, undefined, RAPIDO), SIEMBRA('a2', undefined, undefined, { rapidez: 2 })],
  es20: [], es20a: [], es20b: [TOCA([38, D + 55.5], 'veinte', .5), RECORRE([[10, D + 62], [64, D + 62]], 'seis', 'carbonato')], es20c: [RECORRE([[10, D + 62], [64, D + 62]], 'seis', undefined), TOCA([38, D + 55.5], 'veinte', .5)], es20n: [TOCA([M2.fc[0], D + 62], 'una', .4)].map(a => Object.assign(a, { en: 'carbonato' })),
  es21: [MUEVE({ va2: N2, casc3: 0, gas3: 1, ac3: 1 - PIDE * N2 / A2 }, M2.agarra, 'Cada', 3.6), ESCRIBE('gasta', 'doce', undefined, RAPIDO), ESCRIBE('resta', 'por', undefined, RAPIDO)],
  es22: [MUEVE({ gas3: 0 }, () => [132, D + 45], 0, .8), ESCRIBE('lim2', 'limitante', undefined, RAPIDO), TOCA([132, D + 45], 'toda', .5), CAMARA(zona(F), 'Contra', 1), MUEVE({ luz: 1 }, () => [34, F + 46], 'Milagros', 1.1), TOCA([34, F + 40], 'sombra', .5)],
  es23: [MUEVE({ tiembla: 1 }, () => [34, F + 46], 'comerlo', .5), MUEVE({ tiembla: 0 }, () => [34, F + 46], undefined, .8)],
  es24: [ESCRIBE('ecc', 'próxima', undefined, RAPIDO), ESCRIBE('eca', undefined, undefined, RAPIDO), ESCRIBE('ec1', 'número', undefined, RAPIDO), ESCRIBE('ec2', undefined, undefined, RAPIDO), ESCRIBE('u1', 'Compáralo', undefined, RAPIDO), ESCRIBE('u2', undefined, undefined, RAPIDO), ESCRIBE('w1', 'la', undefined, RAPIDO), ESCRIBE('w2', undefined, undefined, RAPIDO)],
};
const o = (c, t) => `<b class="${c}">${t}</b>`, dice = id => guion.find(f => f.id === id).sub, dePregunta = id => dice(id).replace(/^.*?(¿)/, '$1');
const PARTE = [['es01', 0], ['es05', 1], ['es12', 2], ['es19', 3]]; { let p = 0; for (const f of guion) { const q = PARTE.find(x => x[0] === f.id); if (q) p = q[1]; f.p = p; } }
const pasos = { partes: ['La situación', 'Quién gasta a quién', 'Ficha por ficha', 'El doble de vinagre'], ini: ['es01', 'es05', 'es12', 'es19'], cierre: 'No basta ver de qué hay más. Mira cuánto se gasta de cada sustancia y compáralo con lo que hay.',
  enunciado: `Milagros deja un huevo crudo en vinagre para deshacerle la cáscara. La cáscara tiene ${o('e', '6 fichas de carbonato')} y el vinagre, ${o('o', '10 de ácido')}. Cada ficha de carbonato gasta dos de ácido. ¿Cuál se acaba primero, y cuánto sobra del otro? Los tamaños y los colores son para que se vea; en la realidad, las partículas son demasiado pequeñas.`,
  pasos: [{ d: ['es01', 'es02', 'es03', 'es04'] }, { btn: 'Veamos quién gasta a quién' }, { d: ['es05', 'es06', 'es07', 'es08', '~prod', 'es09', 'es10', 'es11'] },
    { op: 'es11', preg: dePregunta('es11').replace('cuál', 'Cuál').replace('¿cuál', '¿Cuál'), ops: [['b', 'El carbonato'], ['a', 'El ácido'], ['c', 'Los dos a la vez'], ['n', 'No sé']], ok: 'a', luego: ['es12', 'es13', 'es14', 'es15', 'es16', 'es17', '~vuelve', 'es18'] },
    { btn: 'Un caso más' }, { d: ['es19', 'es20'] },
    { op: 'es20', preg: dePregunta('es20'), ops: [['b', 'El ácido, otra vez'], ['c', 'Los dos a la vez'], ['a', 'El carbonato'], ['n', 'No sé']], ok: 'a', luego: ['es21', 'es22', 'es23', 'es24'] }] }; void NS; void hay;
return { id: 'huevo', nombre: 'El huevo de Milagros', corto: 'El huevo', tema: 'Reactivo limitante', quien: { id: 'bruna', nombre: 'Bruna' }, guion, def, frases, pasos, datos: { PIDE, C1, A1, A2, N1, N2 } };
});
