/* «Hacia dónde va la idea», para que Iris lo haga en su pizarra: la relación entre dos ideas es una flecha, y el conector la nombra (docs/pizarra-viva.md). Va con subtítulos. La voz no nombra la flecha: en un examen no hay ninguna.
   Las frases se vuelven una escena: lo que esperas va en líneas cortadas; lo que pasó, en líneas llenas. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz, n ? require('../../nucleo/letra-de-mano.js') : root.LetraDeMano, n ? require('./guion-conectores-voz.js') : (root.TIEMPOS_VOZ || {}).conectores); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).conectores = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz, Letra, VOZ) {
'use strict';
const { texto, trazo, arco, franja, ESCRIBE, DIBUJA, SIEMBRA, BORRA, RESALTA, TOCA, MUEVE, ENLAZA, CAMARA, NS } = K;
const curva = l => Letra.curva(l.map(p => p.slice()), 1.5), cortada = (t, lleno = 2.6, hueco = 2) => { const r = []; let q = [t[0]], s = 0, d = 0; for (let i = 1; i < t.length; i++) { const a = t[i - 1], b = t[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let u = 0; while (u < l) { const m = (d ? hueco : lleno) - s, k = Math.min(m, l - u); u += k; s += k; const p = [a[0] + (b[0] - a[0]) * u / l, a[1] + (b[1] - a[1]) * u / l]; if (!d) q.push(p); if (s >= (d ? hueco : lleno) - 1e-6) { if (!d) { r.push(q); q = []; } else q = [p]; d = 1 - d; s = 0; } } } if (!d && q.length > 1) r.push(q); return r; };
const cabeza = (p, g, k = 4.4) => { const a = s => [p[0] - k * Math.cos((g + s * 32) * Math.PI / 180), p[1] - k * Math.sin((g + s * 32) * Math.PI / 180)]; return [a(1), p, a(-1)]; };
// ---------- La escena: cada idea es un dibujo que se arma en 48 cm de ancho, desde x ----------
const nube = x => [curva([[x + 6, 68], [x + 1, 73], [x + 6, 78.5], [x + 13, 78], [x + 18, 84.5], [x + 28, 85], [x + 33, 79.5], [x + 41, 79.5], [x + 45, 73], [x + 40, 68], [x + 6, 68]])];
const GOTAS = [[9, 61], [18, 61], [27, 61], [36, 61], [13.5, 54], [22.5, 54], [31.5, 54], [9, 47], [18, 47], [27, 47], [36, 47]], gota = '<path d="M0 -3.4Q2.6 .6 0 2.4Q-2.6 .6 0 -3.4Z" fill="var(--e)" fill-opacity=".35" stroke="var(--e)" stroke-width=".9" stroke-linejoin="round"/>', lluvia = x => ({ tipo: 'granos', n: GOTAS.length, q: 4, tinta: 'e', formas: { e: gota }, en: i => [x + GOTAS[i][0] + 1, GOTAS[i][1], 'e'] });
const suelo = x => [curva([[x, 45], [x + 3, 45], [x + 8, 50.5], [x + 13, 45], [x + 16, 45], [x + 21, 45], [x + 26, 50.5], [x + 31, 45], [x + 34, 45], [x + 39, 50.5], [x + 44, 45], [x + 48, 45]].filter((_, i) => i !== 5))];
const planta = (x, y) => [[[x, y], [x, y + 13]], curva([[x, y + 5], [x - 4, y + 7], [x - 5.5, y + 11]]), curva([[x, y + 7], [x + 4, y + 9], [x + 5.5, y + 13]])], plantas = x => [8, 26, 39].flatMap(d => planta(x + d, 50.5));
const ola = x => [curva([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [x + 6 * i, 57.5 + (i % 2 ? 1.5 : -1.5)]))], agua = x => [[[x, 50.5], [x + 48, 50.5]]];
const sol = (x, y) => [...arco([x, y], 4.6, 90, 450, 18), ...[0, 45, 90, 135, 180, 225, 270, 315].map(g => { const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180); return [[x + 6.6 * c, y + 6.6 * s], [x + 9 * c, y + 9 * s]]; })];
const grietas = x => [[[x + 14, 44], [x + 16.5, 41], [x + 14.5, 38.5]], [[x + 31, 44], [x + 29.5, 41], [x + 32, 38.5]], [[x + 45, 44], [x + 43.5, 41.5], [x + 45.5, 39]]];
// ---------- Las flechas: llega, se quiebra o regresa ----------
const IZ = 4, DE = 98, puente = x => curva([[x + 50, 64], [x + 62, 72.5], [x + 74, 75.5], [x + 86, 72.5], [x + 95, 65]]), llega = x => [puente(x), cabeza([x + 95, 65], -42)], regresa = x => [puente(x).slice().reverse(), cabeza([x + 50, 64], 222)];
const quiebra = x => [[...curva([[x + 50, 64], [x + 62, 72.5], [x + 74, 75.5]]), [x + 70, 66], [x + 79, 67], [x + 91, 54]], cabeza([x + 91, 54], -48)];
const AL = 7.4, r = (t, x, y, tinta, mas) => texto(t, x, y, tinta, AL, Object.assign({ centro: 1 }, mas)), H2 = 150, H3 = 300, CI = 28, CD = 122, CC = 75, Y = [30, 20, 10], CON = 8.4;
const mini = (l, x, y, k = .82) => l.map(t => t.map(p => [x + (p[0] - 50) * k, y + (p[1] - 49) * k]));
// La página: el título arriba, las dos ideas en sus renglones y, entre las dos, el espacio donde irá el conector.
const renglones = (x, n) => Array.from({ length: n }, (_, i) => [[x, Y[i] + 2.8], [x + 46, Y[i] + 2.8]]), HX = [55, 95], HY = [5.2, 39.8], hueco = x => cortada([[x + HX[0], HY[1]], [x + HX[1], HY[1]], [x + HX[1], HY[0]], [x + HX[0], HY[0]], [x + HX[0], HY[1]]], 3.2, 2.2), HOJA = 107;
/** Las tres opciones de una pregunta, en gris, una debajo de la otra, en el espacio vacío. */
const opciones = (id, x, l) => Object.fromEntries(l.map((t, i) => [id + i, r(t, x + CC, Y[i], 'muted')])), REL = 79;
const P = {
  marco: trazo([[[1.5, HOJA - 1], [148.5, HOJA - 1], [148.5, 1], [1.5, 1], [1.5, HOJA - 1]]], 'm', 1.6), titulo: texto('Periódico mural', CC, 90, 't', 11.5, { centro: 1 }), ren1: trazo(renglones(5, 2), 'm', 7.6, { velo: .14 }), ren2: trazo(renglones(99, 3), 'm', 7.6, { velo: .14 }), hueco: trazo(hueco(0), 'o', 1), con: r('conector', CC, 43.6, 'o'),
  nube: trazo(nube(IZ), 'e', 1.2), lluvia: lluvia(IZ), suelo: trazo(suelo(DE), 'm', 1.3), plantas: trazo(plantas(DE), 'i', 1.1), agua: trazo(agua(DE), 'e', 13, { velo: .3 }), ola: trazo(ola(DE), 'e', 1.3), sol: trazo(sol(DE + 38, 79), 'o', 1.2), grietas: trazo(grietas(DE), 'm', 1.1),
  espera: trazo(cortada(puente(0)), 't', .9, { encima: 1 }), aguaE: trazo(cortada(ola(DE)[0]), 'e', 1.1, { encima: 1 }), va: trazo(llega(0), 'o', 1.6, { encima: 1 }), rota: trazo(quiebra(0), 'o', 1.6, { encima: 1 }), rel1: r('consecuencia', 82, REL, 'o'), rel2: r('contraste', 82, REL, 'o'),
  l1: r('Llovió toda', CI, Y[0], 'e'), l2: r('la noche,', CI, Y[1], 'e'), d1: r('la chacra', CD, Y[0], 'i'), d2: r('amaneció', CD, Y[1], 'i'), d3: r('inundada.', CD, Y[2], 'i'), d4: r('seca.', CD, Y[2], 'i'), con1: texto('así que', CC, Y[1], 'o', CON, { centro: 1 }), con2: texto('pero', CC, Y[1], 'o', CON, { centro: 1 }),
  ...opciones('q', 0, ['pero', 'así que', 'aunque']), ...opciones('r', 0, ['por eso', 'además', 'pero']),
  // La hoja siguiente: el resultado va primero
  pagina2: trazo([...hueco(H2)], 'o', 1), suelo2: trazo(suelo(H2 + IZ), 'm', 1.3), plantas2: trazo(plantas(H2 + IZ), 'i', 1.1), agua2: trazo(agua(H2 + IZ), 'e', 13, { velo: .3 }), ola2: trazo(ola(H2 + IZ), 'e', 1.3), nube2: trazo(nube(H2 + DE), 'e', 1.2), lluvia2: lluvia(H2 + DE), vuelve: trazo(regresa(H2), 'o', 1.6), rel3: r('causa', H2 + 80, REL, 'o'),
  m1: r('La chacra', H2 + CI, Y[0], 'i'), m2: r('amaneció', H2 + CI, Y[1], 'i'), m3: r('inundada', H2 + CI, Y[2], 'i'), n1: r('llovió toda', H2 + CD, Y[0], 'e'), n2: r('la noche.', H2 + CD, Y[1], 'e'), con3: texto('porque', H2 + CC, Y[1], 'o', CON, { centro: 1 }), ...opciones('t', H2, ['porque', 'por eso', 'aunque']),
  // Y el resumen
  f1: trazo(mini(llega(0), H3 + 8, 54), 'o', 1.6), f2: trazo(mini(quiebra(0), H3 + 8, 31), 'o', 1.6), f3: trazo(mini(regresa(0), H3 + 8, 0), 'o', 1.6), g1: texto('así que, por eso', H3 + 58, 66, 't', 8), g2: texto('pero, sin embargo', H3 + 58, 38, 't', 8), g3: texto('porque, ya que', H3 + 58, 11, 't', 8),
};
// En a0c el espacio vacío se enciende y se apaga dos veces, mientras él lo señala.
P.brillo = trazo(V => (Math.sin(V.luz * 2 * Math.PI) > .05 ? [[[HX[0], (HY[0] + HY[1]) / 2], [HX[1], (HY[0] + HY[1]) / 2]]] : []), 'o', HY[1] - HY[0], { velo: .24 });
const piezas = Object.assign({ brillo: P.brillo, fc1: franja(P, 'con1'), fc2: franja(P, 'con2'), fc3: franja(P, 'con3') }, P);
const PAGINA = { pc: [0, 0, 150, HOJA], cel: [0, -34, 150, HOJA] }, hoja = x => ({ pc: [x + 2, 4, x + 148, 89], cel: [x + 2, -20, x + 148, 90] }), UNA = { pc: hoja(0).pc, cel: PAGINA.cel }, DOS = hoja(H2), TRES = hoja(H3);
const def = { quien: 'iris', mira: PAGINA, w: 452, h: HOJA, magia: true, sitios: [[146, 128], [999, 246]], inicio: { luz: 0 }, hay: ['brillo'], piezas }, R = { rapidez: 1.35 }, RR = { rapidez: 2.4 }, LIMPIA = { rapidez: 1.8, ancho: 14 };
const frases = {
  a0: [DIBUJA('marco', 'escribo', undefined, { rapidez: 3.6 }), ESCRIBE('titulo', 'periódico', undefined, RR)],
  a0b: [DIBUJA('ren1', 'tengo'), DIBUJA('ren2', 'ideas'), DIBUJA('hueco', 'falta', undefined, RR), ESCRIBE('con', 'conector', undefined, R)],
  a0c: [MUEVE({ luz: 2 }, () => [CC, 22], 'la palabra', 2.2), CAMARA(UNA, 'otra')],
  a1: [DIBUJA('nube', 0, undefined, R), SIEMBRA('lluvia'), ESCRIBE('l1', 'llovió', undefined, R), ESCRIBE('l2', undefined, undefined, R)],
  a3: [ENLAZA('espera', 'esperas'), DIBUJA('suelo', 'chacra', undefined, R), DIBUJA('plantas', undefined, undefined, R), DIBUJA('aguaE', 'agua')],
  a4: [ESCRIBE('d1', 'dice', undefined, R), ESCRIBE('d2', 'amaneció', undefined, R), ESCRIBE('d3', 'inundada', undefined, R), RESALTA('agua'), DIBUJA('ola')],
  aq: [ESCRIBE('q0', 'pero', undefined, R), ESCRIBE('q1', 'así que', undefined, R), ESCRIBE('q2', 'aunque', undefined, R)],
  qasi: [], qpero: [], qaunque: [], qns: [],
  b1: [BORRA(['q0', 'q1', 'q2'], 0, LIMPIA), ENLAZA('va', 'hubo'), ESCRIBE('rel1', 'consecuencia', undefined, R), ESCRIBE('con1', 'así que'), RESALTA('fc1')],
  c1: [BORRA(['va', 'rel1', 'con1', 'fc1'], 0, LIMPIA), BORRA(['agua', 'ola', 'd3'], 'cambio', LIMPIA), ESCRIBE('d4', 'seca')],
  cq: [DIBUJA('sol', 'tierra', undefined, R), DIBUJA('grietas', 'seca', undefined, R), ESCRIBE('r0', 'por eso', undefined, R), ESCRIBE('r1', 'además', undefined, R), ESCRIBE('r2', 'pero', undefined, R)],
  reso: [], rpero: [], rademas: [], rns: [],
  d1: [BORRA(['r0', 'r1', 'r2'], 0, LIMPIA), ENLAZA('rota', 'contrario'), ESCRIBE('rel2', 'contraste', undefined, R), ESCRIBE('con2', 'pero'), RESALTA('fc2')],
  d2: [TOCA([IZ + 23, 66], 'lluvia', .7), TOCA([82, REL - 1.5], 'relación', .8), TOCA([CC, 17], 'el conector', .8)],
  e0: [CAMARA(DOS, 'empiezan', 1.5), DIBUJA('pagina2', 'contando', undefined, RR), DIBUJA('suelo2', 'terminó', undefined, RR), DIBUJA('plantas2', undefined, undefined, RR)],
  e1: [ESCRIBE('m1', 'escribo', undefined, R), ESCRIBE('m2', 'amaneció', undefined, R), ESCRIBE('m3', 'inundada', undefined, R), RESALTA('agua2'), DIBUJA('ola2', undefined, undefined, R), DIBUJA('nube2', 'después', undefined, RR), SIEMBRA('lluvia2', undefined, undefined, R), ESCRIBE('n1', 'toda', undefined, R), ESCRIBE('n2', undefined, undefined, R)],
  eq: [ESCRIBE('t0', 'porque', undefined, R), ESCRIBE('t1', 'por eso', undefined, R), ESCRIBE('t2', 'aunque', undefined, R)],
  teso: [], tporque: [], taunque: [], tns: [],
  f1: [BORRA(['t0', 't1', 't2'], 0, LIMPIA), ENLAZA('vuelve', 'trajo'), ESCRIBE('rel3', 'causa', undefined, R), ESCRIBE('con3', 'porque'), RESALTA('fc3')],
  g0: [CAMARA(TRES, 0, 1.5), ENLAZA('f1', 'relacionan'), ENLAZA('f2'), ENLAZA('f3')],
  g1: [], g2: [ESCRIBE('g1', 'cumple', undefined, R), ESCRIBE('g2', 'contradice', undefined, R), ESCRIBE('g3', 'causa', undefined, R)],
};
const S1 = { pausa: 1 }, S2 = { pausa: 2 };
const guion = SinVoz.frases([
  ['a0', 0, 'calma', 'Soy Iris. Escribo para el periódico mural una noticia sobre una chacra.', S1],
  ['a0b', 0, 'explica', 'Ya tengo las ideas. Me falta la palabra que las une, que se llama conector.'],
  ['a0c', 0, 'curioso', 'Si pongo la palabra equivocada, quien lea entenderá otra cosa.', S1],
  ['a1', 0, 'explica', 'La primera idea dice: «Llovió toda la noche».', S1],
  ['a3', 0, 'curioso', 'Después de tanta lluvia ya esperas algo: que la chacra tenga agua.', S1],
  ['a4', 0, 'explica', 'Me estoy adelantando. Vuelvo al texto, y la segunda idea dice: «la chacra amaneció inundada».', S1],
  ['aq', 0, 'escucha', '¿Qué conector las une: «pero», «así que» o «aunque»?'],
  ['qasi', 0, 'alegria', 'Va «así que», porque lo segundo es el resultado de lo primero.'], ['qpero', 0, 'piensa', '«Pero» avisa que viene algo que no esperabas, y aquí pasó lo esperado.'], ['qaunque', 0, 'piensa', '«Aunque» une dos ideas que chocan, y una chacra inundada no choca con la lluvia.'], ['qns', 0, 'calma', 'Hazte una pregunta: ¿pasó lo que esperabas?'],
  ['b1', 0, 'explica', 'Esperabas agua y hubo agua. Es una consecuencia, y se une con «así que».', S2],
  ['c1', 1, 'curioso', 'Dejo la misma lluvia y cambio solo el final: «la chacra amaneció seca».', S1],
  ['cq', 1, 'escucha', 'Esperabas agua y hay tierra seca. ¿Va «por eso», «además» o «pero»?'],
  ['rpero', 1, 'alegria', 'Va «pero», porque la segunda idea rompe lo que esperabas.'], ['reso', 1, 'piensa', '«Por eso» anuncia un resultado que ya esperabas, y este no lo esperabas.'], ['rademas', 1, 'piensa', '«Además» suma otra idea hacia el mismo lado, y estas dos chocan.'], ['rns', 1, 'calma', 'Vuelve al texto: ¿la tierra seca cumple lo que esperabas o es lo contrario?'],
  ['d1', 1, 'explica', 'Pasó lo contrario de lo que esperabas. Es un contraste, y se une con «pero».', S2],
  ['d2', 1, 'complice', 'La lluvia es la misma. Cambió su relación con el final, y por eso cambió el conector.', S2],
  ['e0', 2, 'curioso', 'Falta una versión: muchas noticias empiezan contando cómo terminó todo.'],
  ['e1', 2, 'explica', 'Primero escribo «La chacra amaneció inundada», y después, «llovió toda la noche».', S2],
  ['eq', 2, 'escucha', '¿Qué conector va en medio: «porque», «por eso» o «aunque»?'],
  ['tporque', 2, 'alegria', 'Va «porque»: lo que viene después es la causa.'], ['teso', 2, 'piensa', '«Por eso» va delante del resultado, y aquí lo que sigue es la causa.'], ['taunque', 2, 'piensa', '«Aunque» presenta algo que no impidió el resultado, y la lluvia fue la que lo trajo.'], ['tns', 2, 'calma', 'Busca en el texto cuál de las dos ideas trajo a la otra.'],
  ['f1', 2, 'explica', 'La lluvia trajo el agua. Como ahora la causa va después, se une con «porque».', S2],
  ['g0', 3, 'piensa', 'El conector depende de cómo se relacionan las dos ideas, no de una sola.', S1],
  ['g1', 3, 'complice', 'En tu examen, lee las dos y pregúntate qué hace la segunda.'],
  ['g2', 3, 'complice', '¿Cumple lo que esperabas, lo contradice o te dice la causa?'],
]).map(f => Object.assign(f, VOZ[f.id]));   // los tiempos son los de la grabación (guion-conectores-voz.js): si cambia un texto, se vuelve a grabar esa frase
const o = (c, t) => `<b class="${c}">${t}</b>`, dice = id => guion.find(f => f.id === id).sub;
const pasos = { partes: ['Pasó lo que esperabas', 'Pasó lo contrario', 'Empezar por el final', 'En resumen'], ini: ['a0', 'c1', 'e0', 'g0'], cierre: 'Primero busca la relación entre las dos ideas; después, el conector que la nombra.',
  enunciado: `Iris escribe una noticia con dos ideas: ${o('e', 'la lluvia de anoche')} y ${o('i', 'cómo amaneció la chacra')}. ¿Cómo sabe qué conector va entre las dos?`,
  pasos: [{ d: ['a0', 'a0b', 'a0c', 'a1', 'a3', 'a4', 'aq'] }, { op: 'q', preg: dice('aq'), ops: [['pero', 'pero'], ['asi', 'así que'], ['aunque', 'aunque'], NS], ok: 'asi', luego: ['b1', 'c1', 'cq'] },
    { op: 'r', preg: dice('cq'), ops: [['eso', 'por eso'], ['ademas', 'además'], ['pero', 'pero'], NS], ok: 'pero', luego: ['d1', 'd2', 'e0', 'e1', 'eq'] },
    { op: 't', preg: dice('eq'), ops: [['porque', 'porque'], ['eso', 'por eso'], ['aunque', 'aunque'], NS], ok: 'porque', luego: ['f1', 'g0', 'g1', 'g2'] }] };
return { id: 'conectores', nombre: 'Hacia dónde va la idea', corto: 'Los conectores', tema: 'Conectores', quien: { id: 'iris', nombre: 'Iris' }, guion, def, frases, pasos };
});
