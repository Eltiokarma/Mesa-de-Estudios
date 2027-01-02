/* «El agua, átomo por átomo», para que Bruna lo haga en su pizarra: balancear contando antes y después (docs/pizarra-viva.md). Sus tiempos salen de la voz grabada (guion-agua.js).
   Todo comparte dos columnas, antes y después, y un eje: el dibujo, la ecuación y el inventario hablan de lo mismo sin tener que buscarlo. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz, n ? require('../../nucleo/letra-de-mano.js') : root.LetraDeMano, n ? require('./guion-agua.js') : (root.GUION_PIZARRA || {}).agua); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).agua = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz, Letra, grabado) {
'use strict';
const { texto, trazo, flecha, arco, franja, ESCRIBE, DIBUJA, SIEMBRA, BORRA, RESALTA, TOCA, MUEVE, CAMARA, CUENTA, ENFRENTA, NS } = K;

// ---------- Los átomos ----------
const TINTA = { H: 'e', O: 'h', N: 'n' }, RADIO = { H: 5.6, O: 7, N: 6.8 };
/** Un átomo de papel. modo: '' entero · 'c' ya contado · 'h' su hueco, donde estaba o donde falta · 'hc' un hueco contado. */
const atomo = (el, modo) => {
  const c = `var(--${TINTA[el]})`, r = RADIO[el], al = r * 1.12, L = Letra.escribe(el, { alto: al, centro: 1, y: -al / 2 }).trazos.map(t => 'M' + t.map(p => `${p[0].toFixed(2)} ${(-p[1]).toFixed(2)}`).join('L')).join(''), h = modo[0] === 'h', con = modo.endsWith('c');
  return `<circle r="${r}" fill="var(--papel)"/><circle r="${r - .45}" fill="${c}" fill-opacity="${con ? (h ? .42 : 1) : h ? .05 : .24}" stroke="${c}" stroke-width="${h ? .9 : 1.1}"${h ? ' stroke-dasharray="2.6 2"' : ''}/><path d="${L}" fill="none" stroke="${con && !h ? 'var(--papel)' : c}" stroke-width="${h && !con ? .8 : 1.2}"${h && !con ? ' stroke-opacity=".55"' : ''} stroke-linecap="round" stroke-linejoin="round"/>`;
};
const FORMAS = {}; for (const e of 'HON') for (const m of ['', 'c', 'h', 'hc']) FORMAS[e + m] = atomo(e, m);
// [cuál, dónde está antes, dónde queda después, con qué se mueve, su número en la cuenta de antes, y en la de después]
const agua = (x, y) => ({ O: [x, y], H: [[x - 8.3, y - 7.2], [x + 8.3, y - 7.2]] }), A1 = agua(96, 70.6), A2 = agua(130, 70.6);
const AT = [['H', [12, 74], A1.H[0], 'r1', 0, 0], ['H', [23.2, 74], A1.H[1], 'r1', 1, 1], ['O', [48, 68], A1.O, 'r1', 0, 0], ['O', [62, 68], A2.O, 'r2', 1, 1], ['H', [12, 62], A2.H[0], 'r3', 2, 2], ['H', [23.2, 62], A2.H[1], 'r3', 3, 3]];
// El amoníaco va en otra hoja, más arriba en la misma pizarra: OTRA es cuánto hay que subir para verla.
const OTRA = 150, amon = (x, y) => [[x - 10, y - 6], [x, y - 12], [x + 10, y - 6]], N1 = [96, OTRA + 79], N2 = [130, OTRA + 79], HN = [...amon(...N1), ...amon(...N2)];
const BT = [['N', [14, OTRA + 77.6], N1, 'r4', 0, 0], ['N', [14, OTRA + 64], N2, 'r4', 1, 1], ...HN.map((q, i) => ['H', [i % 2 ? 48.2 : 37, OTRA + 82.2 - 11.3 * (i >> 1)], q, 'r4', i, i])];
const contado = (V, g, i) => (V.g === g && i < V.k ? 'c' : ''), lado = r => (r > .5 ? 'd' : 'a');
const suelto = (l, G) => (i, V) => { const [e, a, d, r, na, nd] = l[i], u = V[r], g = lado(u); return [a[0] + (d[0] - a[0]) * u, a[1] + (d[1] - a[1]) * u + 5 * Math.sin(Math.PI * u), e + contado(V, g + e + G, u > .5 ? nd : na)]; };
const hueco = (l, G) => (i, V) => { const [e, a, , r, na] = l[i]; return V[r] > .02 ? [...a, e + 'h' + contado(V, 'a' + e + G, na)] : null; };       // al irse, cada átomo deja su silueta: así se sigue viendo lo que había antes
const falta = (l, G) => (i, V) => { const [e, , d, , , nd] = l[i]; return [...d, e + 'h' + contado(V, 'd' + e + G, nd)]; };
const granos = (n, en) => ({ tipo: 'granos', n, q: 11.2, tinta: 'H', formas: FORMAS, en });
const donde = (l, e, k) => l.filter(q => q[0] === e).map(q => q[k]);

// ---------- La pizarra ----------
const EJE = 76, A = 37, D = 113, Y = 43.5, FH = 23.5, FO = 6.5, YN = 41.4, FN = 22, AL = 10.5, cifra = (va, x, y, tinta) => texto(V => String(V[va]), () => x, y, tinta, AL, { centro: 1 }), bien = (x, y) => [[[x, y + 4.8], [x + 3.2, y + 1], [x + 9.4, y + 9.4]]], mal = (x, y) => [[[x, y + 1.2], [x + 8.2, y + 9.4]], [[x + 8.2, y + 1.2], [x, y + 9.4]]];
const P = {
  h2a: granos(4, hueco(AT, '')), h2b: granos(2, hueco(AT.slice(4), '')), pide: granos(3, falta([AT[3], AT[4], AT[5]], '')), at1: granos(4, suelto(AT, '')), at2: granos(2, suelto(AT.slice(4), '')),
  ha: texto('antes', A, 81.8, 't', 7.2, { centro: 1 }), hd: texto('después', D, 81.8, 't', 7.2, { centro: 1 }), div: trazo([[[EJE, 57], [EJE, 89]]], 't', .8),
  cA: texto('2', 10, Y, 'o', AL), eH: texto('[e:H₂]', 18.6, Y, 't', AL), mas: texto('+', 35, Y, 't', AL), eO: texto('[h:O₂]', 45, Y, 't', AL), va: trazo(flecha([68, Y + 5.2], 16, 0), 't', 1.3), cD: texto('2', 95, Y, 'o', AL), eA: texto('[e:H₂][h:O]', 103.6, Y, 't', AL),
  otro: texto('₂', 126.6, Y, 'v', AL), tacha: trazo([[[125, 41], [132.4, 50]]], 'v', 1.3, { encima: 1 }), sobra: trazo(arco([62, 68], 9.4, 60, 420, 20), 'v', 1.1), duda: texto('?', 60, 79.6, 'v', 7.2),
  raya: trazo([[[6, 38], [146, 38]]], 't', .8), cual: granos(2, i => [EJE, i ? FO + 5.2 : FH + 5.2, i ? 'O' : 'H']),
  nHa: cifra('aH', A, FH, 'e'), nHd: cifra('dH', D, FH, 'e'), nOa: cifra('aO', A, FO, 'h'), nOd: cifra('dO', D, FO, 'h'),
  siH: trazo(bien(130, FH), 'i', 1.7), noH: trazo(mal(130, FH), 'v', 1.5), siO: trazo(bien(130, FO), 'i', 1.7), noO: trazo(mal(130, FO), 'v', 1.5),
  // «Te toca»: el amoníaco, con el mismo orden
  n2h: granos(8, hueco(BT, 'n')), pideN: granos(8, falta([BT[0], BT[2], BT[3], BT[4], BT[1], BT[5], BT[6], BT[7]], 'n')), n2: granos(2, suelto(BT, 'n')), h2n: granos(6, suelto(BT.slice(2), 'n')), div2: trazo([[[72, OTRA + 55], [72, OTRA + 87]]], 't', .8),
  bN: texto('[n:N₂]', 8, OTRA + YN, 't', AL), bm: texto('+', 24.4, OTRA + YN, 't', AL), c3: texto('3', 35, OTRA + YN, 'o', AL), bH: texto('[e:H₂]', 43.6, OTRA + YN, 't', AL), bv: trazo(flecha([64, OTRA + YN + 5.2], 16, 0), 't', 1.3), c2: texto('2', 89, OTRA + YN, 'o', AL), bA: texto('[n:N][e:H₃]', 97.6, OTRA + YN, 't', AL),
  cualN: granos(1, () => [72, OTRA + FN + 5.2, 'H']), nMa: cifra('aM', A, OTRA + FN, 'e'), nMd: cifra('dM', 107, OTRA + FN, 'e'), siM: trazo(bien(124, OTRA + FN), 'i', 1.7),
};
const piezas = Object.assign({ fcA: franja(P, 'cA'), fcD: franja(P, 'cD'), fotro: franja(P, 'otro'), fbA: franja(P, 'bA', undefined, undefined, 'n'), fc3: franja(P, 'c3'), fc2: franja(P, 'c2') }, P);
const TODO = { pc: [4, 2, 148, 90], cel: [4, -20, 148, 90] }, ARRIBA = { pc: [4, 41, 148, 90], cel: [4, -20, 148, 90] }, AMON = { pc: [4, OTRA + 20, 148, OTRA + 88], cel: [4, OTRA - 14, 148, OTRA + 88] };
const def = { quien: 'bruna', mira: ARRIBA, w: 236, h: OTRA + 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { r1: 0, r2: 0, r3: 0, r4: 0, g: '', k: 0, aH: 0, dH: 0, aO: 0, dO: 0, aM: 0, dM: 0 }, hay: ['h2a', 'h2b', 'n2h'], piezas };

const hay = (S, ...l) => l.filter(k => S.u[k] > 0), antes = (e, n) => donde(AT, e, 1).slice(0, n), luego = (e, n) => donde(AT, e, 2).slice(0, n), lleva = (l, r) => V => { const q = l.filter(a => a[3] === r); return [0, 1].map(j => q.reduce((s, a) => s + a[1][j] + (a[2][j] - a[1][j]) * V[r], 0) / q.length); };
const filaH = [[A, FH + 5.2], [D, FH + 5.2]], filaO = [[A, FO + 5.2], [D, FO + 5.2]], A2x = { rapidez: 1.6 };
const frases = {
  // Parte 1: el oxígeno suelto
  a0: [ESCRIBE('ha', 'Cuando'), DIBUJA('div', 'reaccionan'), ESCRIBE('hd', 'formar')], a0b: [],
  a2: [SIEMBRA('at1', 'los dos', undefined, { al: 2 }), SIEMBRA('at1', 'moléculas', undefined, { al: 4 })],
  a3: [ESCRIBE('eH', 'H₂'), ESCRIBE('mas', 'y'), ESCRIBE('eO', 'O₂'), TOCA([28.6, 40.6], 'pequeño', .5), TOCA([17.6, 74], 'átomos', .6)],
  a4: [DIBUJA('va', 'agua'), ESCRIBE('eA', 'H₂O')], aq: [],
  qh: [], qo: [], qno: [], qns: [],
  b1: [MUEVE({ r1: 1 }, lleva(AT, 'r1'), 'Junto', 1.8)],
  b2: [DIBUJA('sobra', 'oxígeno'), ESCRIBE('duda', 'suelto')],
  a1: [TOCA([62, 60], 'ese', .8)],
  // Parte 2: un lugar para el oxígeno
  '~cuenta': [BORRA(['sobra', 'duda'], 0, A2x), CAMARA(TODO), DIBUJA('raya', undefined, undefined, A2x), SIEMBRA('cual')],
  c1: [CUENTA('nHa', 'aH', antes('H', 2), 0, { g: 'aH', cada: .24 }), CUENTA('nHd', 'dH', luego('H', 2), undefined, { g: 'dH', cada: .24 }), DIBUJA('siH', 'cuadra', undefined, A2x), CUENTA('nOa', 'aO', antes('O'), 'oxígeno', { g: 'aO', cada: .24 }), CUENTA('nOd', 'dO', luego('O', 1), undefined, { g: 'dO', cada: .24 }), DIBUJA('noO', undefined, undefined, A2x)],
  cq: [], rcoe: [], rsub: [], rns: [], rquita: [TOCA([49, Y - 2], 'oxígeno', .8), TOCA([62, 60], 'quito', .8)],
  d0: [ESCRIBE('otro', 'H₂O₂'), DIBUJA('tacha', 'ya no')],
  d0b: [RESALTA('fotro', 'número')],
  d1: [BORRA(['otro', 'tacha', 'fotro'], 0, A2x), SIEMBRA('pide', 'otra'), ESCRIBE('cD', '2')],
  d2: [MUEVE({ r2: 1 }, lleva(AT, 'r2'), 0, 1.2), CUENTA('nOd', 'dO', luego('O'), 'lugar', { g: 'dO', cada: .24, desde: 1 }), BORRA(['noO'], undefined, A2x), DIBUJA('siO', undefined, undefined, A2x), BORRA(['siH'], 'faltan', A2x), TOCA([121.7, 57], undefined, .4), TOCA([138.3, 57], undefined, .4)],
  dq: [], s2: [], s4: [TOCA([17.6, 67.4], 'molécula', .8)], snada: [TOCA([17.6, 67.4], 'dos', .8)], sns: [TOCA([17.6, 67.4], 'dos#2', .8)],
  // Parte 3: ya cuadra
  e1: [ESCRIBE('cA', '2'), SIEMBRA('at2', 'entra'), MUEVE({ r3: 1 }, lleva(AT, 'r3'), 'completa', 1.6)],
  e3: [CUENTA('nHa', 'aH', antes('H'), 'cuatro', { g: 'aH', cada: .28, desde: 2 }), CUENTA('nHd', 'dH', luego('H'), 'después', { g: 'dH', cada: .28, desde: 2 }), DIBUJA('siH'), TOCA([A, FO - 2], 'antes#2', .5), TOCA([D, FO - 2], 'después#2', .5)],
  e4: [ENFRENTA(...filaH, 0, 0, { dura: 1.5 }), ENFRENTA(...filaO, 0, undefined, { dura: 1.5 }), RESALTA('fcA', 'H₂'), RESALTA('fcD', 'dos#2')],
  // Parte 4: el amoníaco
  g1: [CAMARA(AMON, 0), ESCRIBE('bN', 'N₂'), ESCRIBE('bm', 'con#2'), ESCRIBE('bH', 'H₂'), DIBUJA('bv', 'formar'), ESCRIBE('bA', 'NH₃')],
  g2: [ESCRIBE('c2', '2'), DIBUJA('div2'), SIEMBRA('n2', 'dos'), SIEMBRA('pideN', 'cada')], gq: [],
  t2: [], t3: [], t6: [], tns: [],
  h1: [SIEMBRA('cualN', 0), CUENTA('nMd', 'dM', HN, 'tres', { g: 'dHn', cada: .3 }), ESCRIBE('c3', 'Tres'), SIEMBRA('h2n', 'moléculas')],
  h3: [MUEVE({ r4: 1 }, V => [36 + 77 * V.r4, OTRA + 71 + 4 * Math.sin(Math.PI * V.r4)], 0, 1.6), CUENTA('nMa', 'aM', donde(BT, 'H', 1), undefined, { g: 'aHn', cada: .24 }), DIBUJA('siM')],
  h4: [ENFRENTA([A, OTRA + FN + 5.2], [107, OTRA + FN + 5.2], 0, 0, { dura: 1.6 }), RESALTA('fbA', 'otra fórmula')],
  h5: [RESALTA('fc3', 'números'), RESALTA('fc2', 'grandes')],
};
const P1 = { pausa: 1 }, P2 = { pausa: 2 };
const guion = SinVoz.frases([
  ['a0', 0, 'calma', 'Soy Bruna. Cuando el hidrógeno y el oxígeno reaccionan, pueden formar agua.', P1],
  ['a0b', 0, 'curioso', '¿Cuántas moléculas de cada uno hacen falta para que no sobre ningún átomo?', P1],
  ['a2', 0, 'explica', 'Antes de reaccionar, los dos vienen en moléculas de dos átomos iguales.'],
  ['a3', 0, 'explica', 'Por eso se escriben H₂ y O₂: el 2 pequeño cuenta los átomos de la molécula.', P1],
  ['a4', 0, 'explica', 'La molécula de agua, H₂O, lleva dos hidrógenos y un solo oxígeno.', P1],
  ['aq', 0, 'escucha', 'Si con una molécula de H₂ y una de O₂ armo una de agua, ¿sobra algún átomo?'],
  ['qo', 0, 'alegria', 'Sobra un oxígeno. Lo compruebo armando la molécula.'], ['qh', 0, 'piensa', 'Los dos hidrógenos entran en el agua. Ahora cuenta conmigo los oxígenos.'], ['qno', 0, 'piensa', 'La molécula de agua sale completa, es cierto. Mira si O₂ se usó entero.'], ['qns', 0, 'calma', 'Vamos a armarla. Fíjate en cuántos oxígenos usa el agua.'],
  ['b1', 0, 'explica', 'Junto dos hidrógenos con un oxígeno, y ya tengo una molécula de agua.'],
  ['b2', 0, 'uy', 'Queda un oxígeno suelto, porque O₂ trajo dos y el agua usó uno.', P1],
  ['a1', 0, 'piensa', 'Al reaccionar, los átomos no desaparecen: ese oxígeno tiene que ir en algún lado.', P1],
  ['c1', 1, 'explica', 'Reviso el inventario de átomos, antes y después: el hidrógeno cuadra y el oxígeno no.', P1],
  ['cq', 1, 'escucha', '¿Qué hago para darle un lugar a ese oxígeno, si solo quiero formar agua?'],
  ['rcoe', 1, 'alegria', 'Formo otra molécula de agua, y no toco la fórmula.'], ['rsub', 1, 'duda', 'Así los átomos cuadran, es verdad. Falta ver qué sustancia queda.'], ['rquita', 1, 'piensa', 'El oxígeno viene en parejas: si le quito un átomo, ya no es O₂.'], ['rns', 1, 'calma', 'Busca algo que use ese oxígeno y que siga siendo agua.'],
  ['d0', 1, 'duda', 'Si lo meto en la misma molécula, queda H₂O₂, y eso ya no es agua.', P1],
  ['d0b', 1, 'explica', 'Es peróxido de hidrógeno. Si cambio el número pequeño, cambio de sustancia.', P2],
  ['d1', 1, 'explica', 'Por eso formo otra molécula de agua, y escribo un 2 grande delante de H₂O.', P1],
  ['d2', 1, 'curioso', 'El oxígeno ya tiene lugar, pero a esta segunda molécula le faltan dos hidrógenos.', P1],
  ['dq', 1, 'escucha', 'Cada molécula de H₂ trae dos. Antes de que yo lo escriba, dime tú: ¿qué número va delante de H₂?'],
  ['s2', 1, 'alegria', 'Un 2: la molécula que ya había y una más.'], ['s4', 1, 'piensa', 'Cuatro son los átomos que pide el agua, y cada molécula de H₂ ya trae dos.'], ['snada', 1, 'piensa', 'Con una sola molécula de H₂ hay dos hidrógenos, y el agua pide cuatro.'], ['sns', 1, 'calma', 'Las dos moléculas de agua piden cuatro hidrógenos, y llegan de dos en dos.'],
  ['e1', 2, 'explica', 'Va un 2: entra otra molécula de hidrógeno y completa la segunda de agua.', P1],
  ['e3', 2, 'explica', 'Cuento otra vez: cuatro hidrógenos antes y después, y dos oxígenos antes y después.', P1],
  ['e4', 2, 'alegria', 'No sobra ni falta ningún átomo: dos moléculas de H₂ y una de O₂ forman dos de agua.', P1],
  ['g1', 3, 'explica', 'Vamos con otro, y lo terminas tú: nitrógeno, N₂, con hidrógeno, H₂, para formar amoníaco, NH₃.', P1],
  ['g2', 3, 'explica', 'Pongo un 2 delante de NH₃, porque N₂ trae dos nitrógenos y cada amoníaco usa uno.', P1],
  ['gq', 3, 'escucha', 'Casi lo pongo yo, y te toca a ti. Cada amoníaco lleva tres hidrógenos: ¿qué número va delante de H₂?'],
  ['t3', 3, 'alegria', 'Un 3: tres moléculas de H₂. Ahora lo contamos.'], ['t2', 3, 'piensa', 'Con dos moléculas hay cuatro hidrógenos, y los dos amoníacos piden más.'], ['t6', 3, 'piensa', 'Seis son los hidrógenos que hacen falta, y cada molécula de H₂ trae dos.'], ['tns', 3, 'calma', 'Cuenta los hidrógenos de los dos amoníacos y júntalos de dos en dos.'],
  ['h1', 3, 'explica', 'Dos amoníacos, de tres hidrógenos cada uno, piden seis. Tres moléculas de H₂ traen esos seis.', P1],
  ['h3', 3, 'alegria', 'Comprobado: seis antes y seis después, y lo que se formó sigue siendo amoníaco.', P1],
  ['h4', 3, 'piensa', 'Eso es balancear: agregar moléculas enteras, porque otra fórmula es otra sustancia.', P1],
  ['h5', 3, 'complice', 'Cuenta cada elemento antes y después, y cambia solo los números grandes.'],
], grabado);
const o = (c, t) => `<b class="${c}">${t}</b>`;
const dice = id => guion.find(f => f.id === id).sub;      // lo que se lee en la pregunta es lo mismo que se oye
const pasos = { partes: ['El oxígeno suelto', 'Un lugar para el oxígeno', 'Ya cuadra', 'Te toca'], ini: ['a0', '~cuenta', 'e1', 'g1'], cierre: 'Cuenta los átomos de cada lado y agrega moléculas enteras. Si cambias el número pequeño, cambias de sustancia.',
  enunciado: `El hidrógeno (${o('e', 'H₂')}) y el oxígeno (${o('h', 'O₂')}) forman agua (${o('e', 'H₂')}${o('h', 'O')}). ¿Cuántas moléculas de cada sustancia hacen falta para que no sobre ni falte ningún átomo? El dibujo compara el antes y el después; no muestra cómo ocurre la reacción.`,
  pasos: [{ d: ['a0', 'a0b', 'a2', 'a3', 'a4', 'aq'] }, { op: 'q', preg: dice('aq'), ops: [['h', 'Sobra un hidrógeno'], ['o', 'Sobra un oxígeno'], ['no', 'No sobra ninguno'], NS], ok: 'o', luego: ['b1', 'b2', 'a1', '~cuenta', 'c1', 'cq'] },
    { op: 'r', preg: dice('cq'), ops: [['sub', 'Cambiar H₂O por H₂O₂'], ['coe', 'Formar otra molécula de agua'], ['quita', 'Quitarle un oxígeno a O₂'], NS], ok: 'coe', luego: ['d0', 'd0b', 'd1', 'd2', 'dq'] },
    { op: 's', preg: dice('dq'), ops: [['4', 'Un 4'], ['2', 'Un 2'], ['nada', 'Ninguno'], NS], ok: '2', luego: ['e1', 'e3', 'e4'] },
    { btn: 'Ahora, con el amoníaco' }, { d: ['g1', 'g2', 'gq'] }, { op: 't', preg: dice('gq'), ops: [['2', 'Un 2'], ['3', 'Un 3'], ['6', 'Un 6'], NS], ok: '3', luego: ['h1', 'h3', 'h4', 'h5'] }] };
return { id: 'agua', nombre: 'El agua, átomo por átomo', corto: 'El agua', tema: 'Balance de ecuaciones', quien: { id: 'bruna', nombre: 'Bruna' }, sinVoz: true, guion, def, frases, pasos, AT, BT };
});
