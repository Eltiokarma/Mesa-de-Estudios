/* «Hacia dónde va la idea», para que Iris lo haga en su pizarra: la relación entre dos ideas es una flecha, y el conector la nombra (docs/pizarra-viva.md). Va con subtítulos.
   Las frases se vuelven una escena: lo que esperas va en líneas cortadas; lo que pasó, en líneas llenas. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz, n ? require('../../nucleo/letra-de-mano.js') : root.LetraDeMano); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).conectores = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz, Letra) {
'use strict';
const { texto, trazo, arco, franja, ESCRIBE, DIBUJA, SIEMBRA, BORRA, RESALTA, TOCA, ENLAZA, CAMARA, NS } = K;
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
const quiebra = x => [[...curva([[x + 50, 64], [x + 62, 72.5], [x + 74, 75.5]]), [x + 70, 66], [x + 79, 67], [x + 90, 49]], cabeza([x + 90, 49], -58)];
const AL = 7.4, r = (t, x, y, tinta, mas) => texto(t, x, y, tinta, AL, Object.assign({ centro: 1 }, mas)), H2 = 150, H3 = 300, CI = 28, CD = 122, CC = 75, Y = [30, 20, 10], CON = 8.4;
const mini = (l, x, y, k = .82) => l.map(t => t.map(p => [x + (p[0] - 50) * k, y + (p[1] - 49) * k]));
const P = {
  nube: trazo(nube(IZ), 'e', 1.2), lluvia: lluvia(IZ), suelo: trazo(suelo(DE), 'm', 1.3), plantas: trazo(plantas(DE), 'i', 1.1), agua: trazo(agua(DE), 'e', 13, { velo: .3 }), ola: trazo(ola(DE), 'e', 1.3), sol: trazo(sol(DE + 38, 79), 'o', 1.2), grietas: trazo(grietas(DE), 'm', 1.1),
  espera: trazo(cortada(puente(0)), 't', .9, { encima: 1 }), aguaE: trazo(cortada(ola(DE)[0]), 'e', 1.1, { encima: 1 }), va: trazo(llega(0), 'o', 1.6, { encima: 1 }), rota: trazo(quiebra(0), 'o', 1.6, { encima: 1 }),
  l1: r('Llovió toda', CI, Y[0], 'e'), l2: r('la noche,', CI, Y[1], 'e'), d1: r('la chacra', CD, Y[0], 'i'), d2: r('amaneció', CD, Y[1], 'i'), d3: r('inundada.', CD, Y[2], 'i'), d4: r('seca.', CD, Y[2], 'i'), con1: texto('así que', CC, Y[1], 'o', CON, { centro: 1 }), con2: texto('pero', CC, Y[1], 'o', CON, { centro: 1 }),
  // La hoja siguiente: el resultado va primero
  suelo2: trazo(suelo(H2 + IZ), 'm', 1.3), plantas2: trazo(plantas(H2 + IZ), 'i', 1.1), agua2: trazo(agua(H2 + IZ), 'e', 13, { velo: .3 }), ola2: trazo(ola(H2 + IZ), 'e', 1.3), nube2: trazo(nube(H2 + DE), 'e', 1.2), lluvia2: lluvia(H2 + DE), vuelve: trazo(regresa(H2), 'o', 1.6),
  m1: r('La chacra', H2 + CI, Y[0], 'i'), m2: r('amaneció', H2 + CI, Y[1], 'i'), m3: r('inundada', H2 + CI, Y[2], 'i'), n1: r('llovió toda', H2 + CD, Y[0], 'e'), n2: r('la noche.', H2 + CD, Y[1], 'e'), con3: texto('porque', H2 + CC, Y[1], 'o', CON, { centro: 1 }),
  // Y el resumen
  f1: trazo(mini(llega(0), H3 + 8, 54), 'o', 1.6), f2: trazo(mini(quiebra(0), H3 + 8, 31), 'o', 1.6), f3: trazo(mini(regresa(0), H3 + 8, 0), 'o', 1.6), g1: texto('así que, por eso', H3 + 58, 66, 't', 8), g2: texto('pero, sin embargo', H3 + 58, 38, 't', 8), g3: texto('porque, ya que', H3 + 58, 11, 't', 8),
};
const piezas = Object.assign({ fc1: franja(P, 'con1'), fc2: franja(P, 'con2'), fc3: franja(P, 'con3') }, P);
const hoja = x => ({ pc: [x + 2, 4, x + 148, 89], cel: [x + 2, -20, x + 148, 90] }), UNA = hoja(0), DOS = hoja(H2), TRES = hoja(H3);
const def = { quien: 'iris', mira: UNA, w: 452, h: 90, magia: true, sitios: [[146, 128], [999, 246]], inicio: {}, hay: [], piezas }, R = { rapidez: 1.35 }, hay = (S, ...l) => l.filter(k => S.u[k] > 0); void hay;
const frases = {
  a1: [DIBUJA('nube', 0, undefined, R), SIEMBRA('lluvia'), ESCRIBE('l1', 'llovió', undefined, R), ESCRIBE('l2', undefined, undefined, R)],
  a2: [DIBUJA('suelo', 'segunda'), DIBUJA('plantas', undefined, undefined, R), ESCRIBE('d1', 'chacra', undefined, R)],
  a3: [ENLAZA('espera', 'esperas'), DIBUJA('aguaE', 'agua')],
  a4: [ESCRIBE('d2', 'amaneció', undefined, R), ESCRIBE('d3', 'inundada', undefined, R), RESALTA('agua'), DIBUJA('ola')],
  qasi: [], qpero: [], qporque: [], qns: [],
  b1: [ENLAZA('va', 'flecha'), ESCRIBE('con1', 'así que'), RESALTA('fc1')],
  c1: [BORRA(['va', 'con1', 'fc1'], 0, { rapidez: 1.6 }), BORRA(['agua', 'ola', 'd3'], undefined, { rapidez: 1.8, ancho: 14 }), ESCRIBE('d4', 'seca')],
  c2: [DIBUJA('sol', 0, undefined, R), TOCA([DE + 6, 60.5], 'agua', .7), DIBUJA('grietas', 'tierra')],
  reso: [], rpero: [], rademas: [], rns: [],
  d1: [ENLAZA('rota', 'flecha'), ESCRIBE('con2', 'pero'), RESALTA('fc2')],
  d2: [TOCA([CI, 27], 'primera', .7), TOCA([CC, 17], 'el conector', .8)],
  e1: [CAMARA(DOS, 0, 1.5), DIBUJA('suelo2', undefined, undefined, R), DIBUJA('plantas2', undefined, undefined, R), RESALTA('agua2'), DIBUJA('ola2', undefined, undefined, R), ESCRIBE('m1', 'la chacra', undefined, R), ESCRIBE('m2', undefined, undefined, R), ESCRIBE('m3', undefined, undefined, R)],
  e2: [DIBUJA('nube2', 0, undefined, R), SIEMBRA('lluvia2'), ESCRIBE('n1', 'llovió', undefined, R), ESCRIBE('n2', undefined, undefined, R)],
  teso: [], tporque: [], taunque: [], tns: [],
  f1: [ENLAZA('vuelve', 'la flecha'), ESCRIBE('con3', 'porque'), RESALTA('fc3')],
  g0: [CAMARA(TRES, 0, 1.5)],
  g1: [ENLAZA('f1', 'llega'), ESCRIBE('g1', 'así que', undefined, R)], g2: [ENLAZA('f2', 'quiebra'), ESCRIBE('g2', 'pero', undefined, R)], g3: [ENLAZA('f3', 'regresa'), ESCRIBE('g3', 'porque', undefined, R)],
};
const guion = SinVoz.frases([
  ['a1', 0, 'calma', 'Leo la primera idea: «Llovió toda la noche».'],
  ['a2', 0, 'explica', 'La segunda idea habla de una chacra.'],
  ['a3', 0, 'curioso', 'Después de tanta lluvia, ya esperas algo: que la chacra tenga agua.'],
  ['a4', 0, 'explica', 'Sigo leyendo: «la chacra amaneció inundada».'],
  ['qasi', 0, 'alegria', 'Sí: lo segundo es el resultado de lo primero.'], ['qpero', 0, 'piensa', '«Pero» avisa que viene algo que no esperabas, y aquí pasó lo esperado.'], ['qporque', 0, 'piensa', '«Porque» va delante de la causa, y la inundación no causó la lluvia.'], ['qns', 0, 'calma', 'Hazte una pregunta: ¿pasó lo que esperabas?'],
  ['b1', 0, 'explica', 'La flecha llega a lo que esperabas. Es una consecuencia: va «así que».'],
  ['c1', 1, 'curioso', 'Ahora cambio el final: «la chacra amaneció seca».'],
  ['c2', 1, 'uy', 'Tú esperabas agua, y encontraste tierra seca.'],
  ['reso', 1, 'piensa', '«Por eso» anuncia un resultado que ya esperabas, y este no lo esperabas.'], ['rpero', 1, 'alegria', 'Eso es: la segunda idea rompe lo que esperabas.'], ['rademas', 1, 'piensa', '«Además» suma otra idea hacia el mismo lado, y estas dos chocan.'], ['rns', 1, 'calma', 'Vuelve a la pregunta: ¿pasó lo que esperabas?'],
  ['d1', 1, 'explica', 'La flecha se quiebra antes de llegar. Es un contraste: va «pero».'],
  ['d2', 1, 'complice', 'La primera idea es la misma. Cambió la relación, y con ella, el conector.'],
  ['e1', 2, 'explica', 'Paso la hoja y empiezo por el final: «La chacra amaneció inundada».'],
  ['e2', 2, 'explica', 'Después viene la otra idea: «llovió toda la noche».'],
  ['teso', 2, 'piensa', '«Por eso» va delante del resultado, y aquí lo que sigue es la causa.'], ['tporque', 2, 'alegria', 'Exacto: después de «porque» viene la causa.'], ['taunque', 2, 'piensa', '«Aunque» presenta un obstáculo, y aquí la lluvia es la que trajo el agua.'], ['tns', 2, 'calma', 'Busca cuál de las dos ideas trajo a la otra.'],
  ['f1', 2, 'explica', 'Primero llovió, así que la flecha regresa a la causa: va «porque».'],
  ['g0', 3, 'calma', 'Antes de elegir la palabra, mira hacia dónde va la flecha.'],
  ['g1', 3, 'explica', 'Si llega a lo que esperabas, usa «así que» o «por eso».'],
  ['g2', 3, 'explica', 'Si se quiebra, usa «pero» o «sin embargo».'],
  ['g3', 3, 'explica', 'Si regresa a la causa, usa «porque» o «ya que».'],
]);
const o = (c, t) => `<b class="${c}">${t}</b>`;
const pasos = { partes: ['Lo que esperas', 'Cuando se quiebra', 'Cuando regresa', 'En resumen'], ini: ['a1', 'c1', 'e1', 'g0'], cierre: 'Primero busca la relación entre las dos ideas; después, el conector que la nombra.',
  enunciado: `Un conector une dos ideas y dice cómo se relacionan. ¿Cómo sabes cuál va entre ${o('e', 'la lluvia')} y ${o('i', 'la chacra')}?`,
  pasos: [{ d: ['a1', 'a2', 'a3', 'a4'] }, { op: 'q', preg: 'Llovió toda la noche, ___ la chacra amaneció inundada. ¿Qué conector va?', ops: [['pero', 'pero'], ['asi', 'así que'], ['porque', 'porque'], NS], ok: 'asi', luego: ['b1', 'c1', 'c2'] },
    { op: 'r', preg: 'Llovió toda la noche, ___ la chacra amaneció seca. ¿Qué conector va?', ops: [['eso', 'por eso'], ['ademas', 'además'], ['pero', 'pero'], NS], ok: 'pero', luego: ['d1', 'd2', 'e1', 'e2'] },
    { op: 't', preg: 'La chacra amaneció inundada ___ llovió toda la noche. ¿Qué conector va?', ops: [['porque', 'porque'], ['eso', 'por eso'], ['aunque', 'aunque'], NS], ok: 'porque', luego: ['f1', 'g0', 'g1', 'g2', 'g3'] }] };
return { id: 'conectores', nombre: 'Hacia dónde va la idea', corto: 'Los conectores', tema: 'Conectores', quien: { id: 'iris', nombre: 'Iris' }, sinVoz: true, guion, def, frases, pasos };
});
