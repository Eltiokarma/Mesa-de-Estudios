/* «El agua, átomo por átomo», para que Bruna lo haga en su pizarra: balancear contando antes y después (docs/pizarra-viva.md). Todavía sin voz: va con subtítulos.
   Todo comparte dos columnas, antes y después, y un eje: el dibujo, la ecuación y el inventario hablan de lo mismo sin tener que buscarlo. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz, n ? require('../../nucleo/letra-de-mano.js') : root.LetraDeMano); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).agua = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz, Letra) {
'use strict';
const { texto, trazo, flecha, arco, franja, ESCRIBE, DIBUJA, SIEMBRA, BORRA, RESALTA, TOCA, MUEVE, CAMARA, NS } = K;
const CUENTA = (que, va, p, en, mas) => Object.assign({ haz: 'cuenta', que, va, p }, en === undefined ? {} : { en }, mas), ENFRENTA = (a, b, dif, en, mas) => Object.assign({ haz: 'enfrenta', a, b, dif }, en === undefined ? {} : { en }, mas);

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
const piezas = Object.assign({ fcA: franja(P, 'cA'), fcD: franja(P, 'cD'), fH: franja(P, 'eH', 1, 2, 'n'), fA: franja(P, 'eA', 1, 2, 'n') }, P);
const TODO = { pc: [4, 2, 148, 90], cel: [4, -20, 148, 90] }, ARRIBA = { pc: [4, 41, 148, 90], cel: [4, -20, 148, 90] }, AMON = { pc: [4, OTRA + 20, 148, OTRA + 88], cel: [4, OTRA - 14, 148, OTRA + 88] };
const def = { quien: 'bruna', mira: ARRIBA, w: 236, h: OTRA + 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { r1: 0, r2: 0, r3: 0, r4: 0, g: '', k: 0, aH: 0, dH: 0, aO: 0, dO: 0, aM: 0, dM: 0 }, hay: ['h2a', 'h2b', 'n2h'], piezas };

const hay = (S, ...l) => l.filter(k => S.u[k] > 0), antes = (e, n) => donde(AT, e, 1).slice(0, n), luego = (e, n) => donde(AT, e, 2).slice(0, n), lleva = (l, r) => V => { const q = l.filter(a => a[3] === r); return [0, 1].map(j => q.reduce((s, a) => s + a[1][j] + (a[2][j] - a[1][j]) * V[r], 0) / q.length); };
const filaH = [[A, FH + 5.2], [D, FH + 5.2]], filaO = [[A, FO + 5.2], [D, FO + 5.2]], A2x = { rapidez: 1.6 };
const frases = {
  a1: [DIBUJA('div', 'átomos'), ESCRIBE('ha', 'no', undefined, A2x), ESCRIBE('hd', 'desaparecen', undefined, A2x)],
  a2: [SIEMBRA('at1', 'hidrógeno', undefined, { al: 2 }), SIEMBRA('at1', 'oxígeno', undefined, { al: 4 })],
  a3: [ESCRIBE('eH', 'H₂'), ESCRIBE('mas', 'y'), ESCRIBE('eO', 'O₂'), TOCA([28.6, 40.6], 'pequeño', .5), TOCA([17.6, 74], 'dos', .6)],
  a4: [DIBUJA('va', 'Después'), ESCRIBE('eA', 'agua', 'H₂O')],
  qh: [], qo: [], qno: [], qns: [],
  b1: [MUEVE({ r1: 1 }, lleva(AT, 'r1'), 'junto', 1.8)],
  b2: [DIBUJA('sobra', 'Sobró'), ESCRIBE('duda', 'desaparecer')],
  c1: [BORRA(['sobra', 'duda'], 0, A2x), CAMARA(TODO), DIBUJA('raya'), SIEMBRA('cual')],
  c2: [CUENTA('nHa', 'aH', antes('H', 2), 'Hidrógenos', { g: 'aH' }), CUENTA('nHd', 'dH', luego('H', 2), 'después', { g: 'dH' })],
  c3: [CUENTA('nOa', 'aO', antes('O'), 'Oxígenos', { g: 'aO' }), CUENTA('nOd', 'dO', luego('O', 1), 'uno', { g: 'dO' })],
  c4: [ENFRENTA(...filaH, 0, 0, { dura: 1.6 }), DIBUJA('siH'), ENFRENTA(...filaO, 1, 'oxígeno', { dura: 1.6 }), DIBUJA('noO')],
  rsub: [ESCRIBE('otro', 0), DIBUJA('tacha', 'ya no es')], rquita: [TOCA([49, Y - 2], 'oxígeno', .8), TOCA([62, 60], 'quitas', .8)], rcoe: [], rns: [],
  d1: S => [...(hay(S, 'otro', 'tacha').length ? [BORRA(hay(S, 'otro', 'tacha'), 0, A2x)] : []), ESCRIBE('cD', '2'), SIEMBRA('pide', 'dos')],
  d2: [MUEVE({ r2: 1 }, lleva(AT, 'r2'), 'oxígeno', 1.3), TOCA([121.7, 57], 'faltan', .5), TOCA([138.3, 57], undefined, .5)],
  d3: [CUENTA('nOd', 'dO', luego('O'), 'oxígenos', { g: 'dO' }), BORRA(['noO'], undefined, A2x), DIBUJA('siO')],
  d4: [BORRA(['siH'], 'ya no', A2x), CUENTA('nHd', 'dH', luego('H'), 'el agua', { g: 'dH' }), DIBUJA('noH')],
  s4: [TOCA([17.6, 67.4], 'molécula', .8)], snada: [TOCA([17.6, 67.4], 'dos', .8)], s2: [], sns: [TOCA([17.6, 67.4], 'dos', .8)],
  e1: [ESCRIBE('cA', '2'), SIEMBRA('at2', 'entra')],
  e2: [MUEVE({ r3: 1 }, lleva(AT, 'r3'), 'completan', 1.7)],
  e3: [CUENTA('nHa', 'aH', antes('H'), 'cuatro', { g: 'aH' }), BORRA(['noH'], undefined, A2x), DIBUJA('siH')],
  e4: [ENFRENTA(...filaH, 0, 0, { dura: 1.7 }), ENFRENTA(...filaO, 0, 'dos', { dura: 1.7 })],
  f1: [CAMARA(ARRIBA, 0), RESALTA('fcA', 'grande'), RESALTA('fcD'), TOCA([96, 60], 'moléculas', .5), TOCA([130, 60], undefined, .5)],
  f2: [RESALTA('fH', 'pequeño'), RESALTA('fA')],
  g1: [CAMARA(AMON, 0), ESCRIBE('bN', 'nitrógeno'), ESCRIBE('bm'), ESCRIBE('bH', 'hidrógeno'), DIBUJA('bv', 'forman'), ESCRIBE('bA', 'amoníaco')],
  g2: [ESCRIBE('c2', '2'), DIBUJA('div2'), SIEMBRA('n2', 'nitrógenos'), SIEMBRA('pideN')],
  t2: [], t3: [], t6: [], tns: [],
  h1: [SIEMBRA('cualN', 0), CUENTA('nMd', 'dM', HN, 'seis', { g: 'dHn', cada: .34 }), ESCRIBE('c3', 'tres'), SIEMBRA('h2n')],
  h2: [MUEVE({ r4: 1 }, V => [36 + 77 * V.r4, OTRA + 71 + 4 * Math.sin(Math.PI * V.r4)], 'todos', 1.9)],
  h3: [CUENTA('nMa', 'aM', donde(BT, 'H', 1), 'Seis', { g: 'aHn', cada: .3 }), ENFRENTA([A, OTRA + FN + 5.2], [107, OTRA + FN + 5.2], 0, undefined, { dura: 1.7 }), DIBUJA('siM')],
};
const guion = SinVoz.frases([
  ['a1', 0, 'explica', 'En una reacción, los átomos no aparecen ni desaparecen: solo cambian de lugar.'],
  ['a2', 0, 'explica', 'Antes tenemos hidrógeno y oxígeno. Los dos vienen en parejas.'],
  ['a3', 0, 'explica', 'Se escriben H₂ y O₂. El 2 pequeño dice que hay dos átomos juntos.'],
  ['a4', 0, 'explica', 'Después tenemos agua, H₂O: dos hidrógenos con un oxígeno.'],
  ['qh', 0, 'piensa', 'Fíjate en la fórmula: el agua usa los dos hidrógenos.'], ['qo', 0, 'complice', 'Buena predicción. Vamos a comprobarla.'], ['qno', 0, 'piensa', 'La fórmula se ve completa. Ármala conmigo y miramos.'], ['qns', 0, 'calma', 'Ármala conmigo y miramos qué pasa.'],
  ['b1', 0, 'calma', 'Junto los dos hidrógenos con un oxígeno y ya tengo una molécula de agua.'],
  ['b2', 0, 'uy', 'Sobró un oxígeno, y un átomo no puede desaparecer.'],
  ['c1', 1, 'explica', 'Hago el inventario: cuento cada elemento, antes y después.'],
  ['c2', 1, 'explica', 'Hidrógenos: hay dos antes y dos después.'],
  ['c3', 1, 'explica', 'Oxígenos: hay dos antes, pero solo uno después.'],
  ['c4', 1, 'uy', 'Los pongo frente a frente: el hidrógeno cuadra y el oxígeno no.'],
  ['rsub', 2, 'duda', 'H₂O₂ cuadra, pero ya no es agua: es peróxido de hidrógeno, otra sustancia.'], ['rquita', 2, 'piensa', 'El oxígeno viene en parejas. Si le quitas uno, ya no es O₂.'], ['rcoe', 2, 'alegria', 'Eso es: agregas otra molécula y no tocas la fórmula.'], ['rns', 2, 'calma', 'Una pista: puedes agregar moléculas enteras, pero no cambiar su fórmula.'],
  ['d1', 2, 'explica', 'Escribo un 2 delante de H₂O: ahora son dos moléculas de agua.'],
  ['d2', 2, 'curioso', 'El oxígeno que sobraba ya tiene lugar, pero faltan dos hidrógenos.'],
  ['d3', 2, 'explica', 'Cuento otra vez los oxígenos: hay dos antes y dos después.'],
  ['d4', 2, 'uy', 'Los hidrógenos ya no cuadran: hay dos antes, y el agua pide cuatro.'],
  ['s4', 3, 'piensa', 'Cuatro son los átomos, y cada molécula de H₂ ya trae dos.'], ['snada', 3, 'piensa', 'Con una sola molécula de H₂ hay dos átomos, y hacen falta cuatro.'], ['s2', 3, 'alegria', 'Exacto: dos moléculas de dos átomos son cuatro átomos.'], ['sns', 3, 'calma', 'Fíjate en que cada molécula de H₂ trae dos átomos.'],
  ['e1', 3, 'explica', 'Con un 2 delante de H₂ entra otra molécula de hidrógeno.'],
  ['e2', 3, 'calma', 'Sus dos átomos completan la segunda molécula de agua.'],
  ['e3', 3, 'explica', 'Ahora hay cuatro hidrógenos antes y cuatro después.'],
  ['e4', 3, 'alegria', 'Cuatro y cuatro, dos y dos: la ecuación está balanceada.'],
  ['f1', 3, 'explica', 'El número grande dice cuántas moléculas hay, y ese sí lo puedes cambiar.'],
  ['f2', 3, 'complice', 'El pequeño dice cuántos átomos lleva cada molécula, y ese no se toca.'],
  ['g1', 4, 'explica', 'Te toca a ti: el nitrógeno, N₂, y el hidrógeno forman amoníaco, NH₃.'],
  ['g2', 4, 'explica', 'Ya puse un 2 delante de NH₃, y así los nitrógenos cuadran.'],
  ['t2', 4, 'piensa', 'Con dos moléculas tienes cuatro átomos. Cuenta los que pide el amoníaco.'], ['t6', 4, 'piensa', 'Seis son los átomos, y cada molécula de H₂ trae dos.'], ['t3', 4, 'alegria', 'Exacto. Vamos a comprobarlo.'], ['tns', 4, 'calma', 'Cuenta los hidrógenos que pide el amoníaco y agrúpalos de dos en dos.'],
  ['h1', 4, 'explica', 'El amoníaco pide seis hidrógenos: son tres moléculas de H₂.'],
  ['h2', 4, 'calma', 'Ahora todos los átomos tienen lugar: no sobra ni falta ninguno.'],
  ['h3', 4, 'alegria', 'Seis antes y seis después. Se balancea contando átomos y agregando moléculas enteras.'],
]);
const o = (c, t) => `<b class="${c}">${t}</b>`;
const pasos = { partes: ['Antes y después', 'El inventario', 'Cuadrar el oxígeno', 'Cuadrar el hidrógeno', 'Te toca'], ini: ['a1', 'c1', 'd1', 'e1', 'g1'], cierre: 'Cuenta los átomos de cada lado y agrega moléculas enteras hasta que cuadren.',
  enunciado: `El hidrógeno (${o('e', 'H₂')}) y el oxígeno (${o('h', 'O₂')}) forman agua (${o('e', 'H₂')}${o('h', 'O')}). ¿Cuántas moléculas de cada sustancia hacen falta para que no sobre ni falte ningún átomo?`,
  pasos: [{ d: ['a1', 'a2', 'a3', 'a4'] }, { op: 'q', preg: 'Con una molécula de H₂ y una de O₂ armas una molécula de agua. ¿Sobra algún átomo?', ops: [['h', 'Sobra un hidrógeno'], ['o', 'Sobra un oxígeno'], ['no', 'No sobra ninguno'], NS], ok: 'o', luego: ['b1', 'b2', 'c1', 'c2', 'c3', 'c4'] },
    { op: 'r', preg: '¿Qué harías para que el oxígeno cuadre?', ops: [['sub', 'Cambiar H₂O por H₂O₂'], ['coe', 'Escribir un 2 delante de H₂O'], ['quita', 'Quitarle un oxígeno a O₂'], NS], ok: 'coe', luego: ['d1', 'd2', 'd3', 'd4'] },
    { op: 's', preg: '¿Qué número escribes delante de H₂?', ops: [['4', 'Un 4'], ['2', 'Un 2'], ['nada', 'Ninguno'], NS], ok: '2', luego: ['e1', 'e2', 'e3', 'e4', 'f1', 'f2'] },
    { btn: 'Ahora, con el amoníaco' }, { d: ['g1', 'g2'] }, { op: 't', preg: '¿Qué número va delante de H₂ para que el amoníaco cuadre?', ops: [['2', 'Un 2'], ['3', 'Un 3'], ['6', 'Un 6'], NS], ok: '3', luego: ['h1', 'h2', 'h3'] }] };
return { id: 'agua', nombre: 'El agua, átomo por átomo', corto: 'El agua', tema: 'Balance de ecuaciones', quien: { id: 'bruna', nombre: 'Bruna' }, sinVoz: true, guion, def, frases, pasos, AT, BT };
});
