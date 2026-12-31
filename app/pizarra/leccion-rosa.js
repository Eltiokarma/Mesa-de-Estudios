/* «El carrito de Rosa», para que Tilo lo haga en la pizarra: datos de qué hay en el dibujo y qué hace en cada frase ya grabada (docs/pizarra-viva.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./mundo-carrito.js') : root.MundoCarrito); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).rosa = api; })(typeof self !== 'undefined' ? self : this, function (K, C) {
'use strict';
const { texto, trazo, cota, rayitas, partes, franja, flecha, ESCRIBE, DIBUJA, SIEMBRA, BORRA, RESALTA, TOCA, RECORRE, MUEVE, CAMARA, NS } = K, { X, PISO, CX, CA, num } = C;
const D = { m: 20, F: 50, mu: .1, d: 3, f: 20, n: .12, D: 4 }, W = C.mundo(D), BX = 14, ren = (t, y, tinta, mas) => texto(t, CX, y, tinta, CA, mas), A1 = { rapidez: 1.4 }, A2 = { rapidez: 1.8 };
const xv = CX + K.ancho('v =', 6.4), intento = v => `10 × [v:${v}] × [v:${v}] = [e:${10 * v * v} J]`;
// Los nueve cuadraditos con que sale: el rozamiento se lleva dos en cada metro.
const queda = (i, V) => { const j = 8 - i, k = Math.floor(j / 2) + 1, u = i ? Math.min(1, V['f' + k]) : 0, a = W.pila(V, i); if (!u) return [...a, 'e']; const b = W.piso(D.d + k, j % 2); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(Math.PI * u) * 3, u > .08 ? 'i' : 'e']; };
const P = Object.assign({}, W.piezas, {
  cota3: trazo(cota(X(0), X(3), 13), 'o', .9), t3m: texto('3 m', X(1.5) - 4, 5.4, 'o', 5), v0: texto('v = 0', 40, 38, 'v', 4.8),
  v: texto('v =', CX, 80, 'v', 6.4), vq: texto('?', xv, 80, 'v', 6.4), v3: texto('3 m/s', xv, 80, 'v', 6.4), nota3: texto('3 m en cada segundo', CX, 73.2, 'v', 4.1),
  dep: texto('¿de qué depende?', 64.6, 52, 't', 4.1), mat: texto('los materiales', 64.6, 44, 't', 4.1), mu: texto(': 0,1', 64.6 + K.ancho('los materiales', 4.1) - .8, 44, 't', 4.1), apr: texto('cuánto aprieta', 64.6, 37, 't', 4.1),
  fro: texto('0,1 × [n:200 N] = [i:20 N]', 60, 28.5, 't', 4.6, { halo: 1 }),
  // el metro en cámara lenta: trabajo es fuerza por distancia
  ...partes('b1', '1 N × 1 m = 1 J', [2, 5], BX, 77.4, 't', 4.4), ...partes('b2', '[o:50 N] × 1 m = [o:50 J]', [3, 6], BX, 70.2, 't', 4.4), tra: texto('trabajo = fuerza × distancia', BX, 63, 't', 4.2), ...partes('b3', '[i:−20 N] × 1 m = [i:−20 J]', [4, 7], BX, 55.2, 't', 4.4),
  jq: texto('?', X(3) + 2.5, PISO + 19, 'h', 7), p90: texto('¿90 J?', X(3) + 2.5, PISO + 27.6, 't', 4.8), p150: texto('¿150 J?', X(3) + 2.5, PISO + 27.6, 't', 4.8), p60: texto('¿60 J?', X(3) + 2.5, PISO + 27.6, 't', 4.8), tachaP: trazo([[[X(3) + 2, PISO + 27], [X(3) + 20, PISO + 32.5]]], 'h', 1, { encima: 1 }),
  // la cuenta completa
  t1: ren('Rosa', 66, 'o'), n1: ren('150 J', 66, 'o', { x: CX + 38, fin: 1 }), t2: ren('frena', 56, 'i'), n2: ren('−60 J', 56, 'i', { x: CX + 38, fin: 1 }), calor: ren('→ calor', 56, 'i', { x: CX + 42 }), raya: trazo([[[CX, 51], [CX + 39, 51]]], 't', .7), t3: ren('queda', 43, 'e'), n3: ren('90 J', 43, 'e', { x: CX + 38, fin: 1 }), tneto: texto('trabajo neto', CX, 36.6, 'e', 4.1),
  cero: texto('trabajo: 0 J', X(3) + 3, 7, 't', 4.4), veloz: trazo([[[X(3) - 34, 40], [X(3) - 43, 40]], [[X(3) - 33, 34], [X(3) - 46, 34]], [[X(3) - 34, 28], [X(3) - 42, 28]]], 't', .9), ek: texto('energía cinética', X(3) + 2.5, PISO + 12, 'e', 4.4),
  // la rapidez
  mas1: texto('+ masa → + [e:energía]', CX, 28, 't', 3.8), mas2: texto('+ [v:rapidez] → ++ [e:energía]', CX, 21, 't', 3.8),
  ...partes('fo', 'm ÷ 2 × [v:v] × [v:v]', [3, 5], CX, 26, 't', 5), diez: texto('20 kg ÷ 2 = 10', CX, 19.4, 't', 3.9), cuad: C.cuadrado, meta: texto('meta: [e:90 J]', C.GX - 1, 26.5, 't', 3.8), ...Object.fromEntries([1, 2, 3, 4, 5].map(v => ['i' + v, ren(intento(v), 11, 't')])),
  ...partes('s', '[e:90] ÷ 10 = 9', [5], CX, 11, 't', CA), ...partes('w', '[v:v] × [v:v] = 9 = [v:3 × 3]', [5], CX, 2.4, 't', CA),
  // de dónde sale la fórmula
  ejes: trazo([[[16, 86], [16, 56], [64, 56]]], 't', .9), ev: texto('v', 9, 82, 'v', 4.6), et: texto('t', 66, 54, 't', 4.6), sube: trazo([[[16, 56], [58, 82]]], 'v', 1.3), medio: trazo(rayitas([16, 69], [58, 69], 7), 'v', .8), v2: texto('v ÷ 2', 60, 67.5, 'v', 4.4),
  ...partes('o2', 'd = [v:v ÷ 2] × t', [2, 5], 88, 82, 't', 4.4), ...partes('o3', 'F = m × [v:v] ÷ t', [2, 5], 88, 73, 't', 4.4), tt1: trazo([[[121, 81], [126, 87]]], 'h', 1), tt2: trazo([[[121, 72], [126, 78]]], 'h', 1), o4: texto('F × d = m ÷ 2 × [v:v] × [v:v]', 86, 62, 't', 4.4),
  // ¿le llega a Beto?
  ...partes('b4', '[i:−20 J] en cada metro', [4], 80, 60.6, 't', 4.6), cota4: trazo(cota(X(3), X(7), 8, 1.6), 't', .8), t4m: texto('4 m', X(5) - 4, 1.2, 't', 4.6), qb: texto('?', 137, 54, 'h', 7), pf: { tipo: 'granos', n: 9, q: C.Q, tinta: 'e', en: queda }, ...Object.fromEntries([90, 70, 50, 30, 10].map((v, k) => ['m' + v, texto(`${v}`, X(3 + k) - 10.5, 52, 'e', 4.8)])),
  v1: texto('v = 1 m/s', 80, 67.4, 'v', 5), i1b: texto('[e:10 J] = 10 × [v:1] × [v:1]', 80, 74.4, 't', 4.7),
  // piso liso
  liso: texto('piso liso', 58, 82, 'i', 5.1), coef: texto('coeficiente 0', 58, 73.4, 'i', 5.1), nada: trazo(V => { const x = X(V.x); return [[[x - 8, PISO - 5], [x + 1, PISO + 1]]]; }, 'h', 1.2), todo: texto('150 J: [e:energía cinética]', 58, 64.8, 'o', 5.1), p15: { tipo: 'granos', n: 15, q: C.Q, tinta: 'e', en: (i, V) => W.pila(V, i) }, resta: texto('[o:150] − [i:60] = [e:90 J]', 58, 56.2, 't', 5.1),
  l1: texto('empieza: ?', 4, 82, 't', 4.8), l2: texto('da: ?', 4, 74, 'o', 4.8), l3: texto('quita: ?', 4, 66, 'i', 4.8), l4: texto('queda: ?', 4, 58, 'e', 4.8),
});
// Cada zona abraza lo que se está haciendo, para que llene la pizarra. En celular entra menos: donde en PC basta una vista, ahí la corre de una parte a la otra.
const TODO = 'todo', INI = { pc: [0, 4, 150, 70], cel: [0, -16, 150, 76] }, CERCA = { pc: [0, 2, 88, 53], cel: [3, -17, 85, 65] }, DEPENDE = { pc: [3, 2, 109, 60], cel: [32, 2, 110, 80] }, DIST = { pc: [0, 0, 138, 74], cel: [8, -6, 102, 84] }, PREG = { pc: [0, 4, 172, 94], cel: [90, 6, 192, 94] }, BLOQ = { pc: [6, 9, 100, 83], cel: [14, 10, 95, 90] }, CARRO = { pc: [18, 8, 102, 53], cel: [18, -12, 99, 68] }, SIGUE = { pc: CARRO.pc, cel: [33, -9, 112, 70] }, ANCHO = { pc: [0, 6, 146, 86], cel: [2, 0, 146, 92] }, TRES = { pc: [20, 0, 116, 56], cel: [32, -16, 114, 65] }, CTA1 = { pc: [150, 32, 214, 90], cel: [150, 34, 230, 92] }, CTA2 = { pc: [150, 0, 226, 53], cel: [150, -2, 226, 58] }, LISO = { pc: [0, 8, 150, 90], cel: [54, -11, 150, 88] }, LISTA = { pc: LISO.pc, cel: [2, 34, 48, 90] }, TRAMO = { pc: [48, 0, 150, 80], cel: [66, 0, 152, 88] }, ORI1 = { pc: [0, 44, 92, 92], cel: [4, 46, 78, 92] }, ORI2 = { pc: [20, 48, 146, 90], cel: [84, 50, 144, 92] };
const piezas = Object.assign({ fv: franja(P, 'v', undefined, undefined, 'v'), f3: franja(P, 'v3'), f60: franja(P, 'n2'), f90: franja(P, 'n3'), fi: franja(P, 'i3', 6, 9, 'e') }, P);
const V0 = Object.assign({}, W.V0, { ent: 240, b: 130, f1: 0, f2: 0, f3: 0, f4: 0 }), def = { mira: INI, w: 236, h: 90, magia: true, sitios: [[146, 128], [999, 246]], inicio: V0, hay: ['rosa', 'carro', 'beto', 'cuad'], piezas };

// ---------- Las vistas ----------
const intentos = S => [1, 2, 3, 4, 5].filter(v => S.u['i' + v] > 0).map(v => 'i' + v), prueba = v => S => [...(intentos(S).length ? [BORRA(intentos(S), 0, { rapidez: 1.8 })] : []), MUEVE({ l: v }, C.esquina, undefined, .7), ESCRIBE('i' + v, undefined, undefined, { rapidez: 1.4 })];
const sueltos = (...l) => S => l.filter(k => S.u[k] > 0), respuesta = q => [BORRA(['jq'], 0), ESCRIBE(q)], quita = k => MUEVE({ ['f' + k]: 1 }, V => queda(9 - 2 * k, V), undefined, .55);
const frases = {
  a1: [DIBUJA('piso', 0)],
  a2: [MUEVE({ ent: 0 }, W.llega, 0, 1.6), MUEVE({ b: 0 }, W.tomaBeto, 'beto', 1.1)],
  a3: [CAMARA(DIST, 'empujarlo'), DIBUJA('cota3', 'empujarlo', 'metros'), ESCRIBE('t3m', 'tres'), RECORRE([[X(3) + 4, PISO + 8], [X(4.7), PISO + 8]], 'el carrito sigue', 'solo')],
  a4: [CAMARA(PREG, 'con qué'), ESCRIBE('v', 'con qué', 'rapidez'), ESCRIBE('vq')],
  b1: [CAMARA(CERCA, 0), BORRA(['cota3', 't3m'], undefined, A1), ESCRIBE('v0', 'quieto', 'rapidez')],
  b2: [BORRA(['v0'], 0), DIBUJA('F', 'horizontal', 'adelante'), ESCRIBE('nF', 'cincuenta', 'niutons')],
  b3: [DIBUJA('roz', 'hay partes', 'rozan'), ESCRIBE('frena', 'lo frena'), CAMARA(DEPENDE), ESCRIBE('dep', 'de qué', 'rozamiento')],
  b4: [ESCRIBE('mat', 'de qué', 'rozan'), ESCRIBE('apr', 'cuánto', 'carrito'), CAMARA(CERCA), ESCRIBE('nm', 'veinte', 'gravedad'), DIBUJA('peso', 'pesa'), ESCRIBE('np', 'doscientos')],
  b5: [RECORRE(V => [[X(0) - 7, PISO + 6], [X(0) - 7, 7]], 'aprieta', 'peso'), DIBUJA('normal', 'el piso', 'sostiene'), ESCRIBE('nn', 'doscientos', 'normal')],
  b6: [CAMARA(DEPENDE, 0), TOCA([80, 36], 'cuanto', .7), ESCRIBE('mu', 'el coeficiente', 'uno'), ESCRIBE('fro', 'el rozamiento', 'niutons'), ESCRIBE('nroz', undefined, undefined, A1)],
  '~limpia': [BORRA(['dep', 'mat', 'mu', 'apr', 'fro', 'normal', 'nn'], 0, { ancho: 14, rapidez: 2 }), BORRA(['peso', 'nm', 'np'], undefined, { rapidez: 1.8 })],
  c1: [CAMARA(BLOQ, 0), DIBUJA('metros', 0, 'lenta'), MUEVE({ x: 1 }, W.toma, 'que avance', 1.3)],
  c2: [RECORRE([[X(0) - 6, PISO + 3], [X(1) + 3, PISO + 3]], 'avanza', 'empujas#2'), ESCRIBE('b1_0', 'un niuton', 'niuton'), ESCRIBE('b1_1', 'a lo largo', 'metro'), ESCRIBE('b1_2', 'pasa', 'yul')],
  c2b: [ESCRIBE('b2_0', 'cincuenta', 'niutons'), ESCRIBE('b2_1', 'en un', 'metro'), ESCRIBE('b2_2', 'cincuenta#2', 'yuls'), ESCRIBE('tra', 'trabajo', undefined, A1), SIEMBRA('g1', undefined, undefined, A1)],
  c3: [ESCRIBE('b3_0', 'veinte', 'niutons'), ESCRIBE('b3_1', 'en ese', 'metro'), ESCRIBE('b3_2', 'le quita', 'yuls'), MUEVE({ q1: 1 }, V => W.piezas.g1.en(4, V), undefined, .9), ESCRIBE('r1', undefined, undefined, A1)],
  c4: [CAMARA(CARRO, 0), MUEVE({ z1: 1 }, V => { const q = W.pila(V, 0); return [q[0] + 9 + 2 * Math.sin(V.z1 * 9), q[1] + V.z1 * 3]; }, 'energía', .6), ESCRIBE('j1', 'treinta', 'yuls')],
  c5: [CAMARA(SIGUE, 0), RECORRE([[X(1) + 2, PISO + 3], [X(3) + 1, PISO + 3]], 'dos metros', 'este'), ESCRIBE('jq', 'cuánta')],
  q90: respuesta('p90'), q150: respuesta('p150'), q60: respuesta('p60'), qns: [],
  c6: W.avanza(2, { mueve: 0, entran: 'entran', van: 'se van', lleva: 'lleva sesenta' }),
  c7: S => [...W.avanza(3, { mueve: 0, entran: 'entran', van: 'se van', lleva: 'lleva noventa' }).flatMap(a => (a.que === 'j3' ? [BORRA(['jq'].filter(k => S.u[k] > 0)), a] : [a])).filter(a => a.haz !== 'borra' || a.que.length), ...(S.u.p150 || S.u.p60 ? [DIBUJA('tachaP')] : [])],
  c8: [CAMARA(CTA1, 0), ESCRIBE('t1', 'rosa', undefined, A1), ESCRIBE('n1', 'ciento', 'cincuenta'), ESCRIBE('t2', 'el rozamiento', undefined, A1), ESCRIBE('n2', 'sesenta'), DIBUJA('raya', undefined, undefined, A1), ESCRIBE('t3', 'se queda', undefined, A1), ESCRIBE('n3', 'noventa')],
  c9: [RESALTA('f60', 'sesenta'), ESCRIBE('calor', 'calentaron', undefined, A1), CAMARA(TRES, 'las ruedas'), TOCA([X(3) - 3, PISO + 3], 'las ruedas', .6), TOCA([X(2.5) - 5, PISO - 3], 'el piso', .7)],
  c10: [CAMARA(CTA1, 0), TOCA([CX + 20, 59], 'negativo', .8), TOCA([CX + 30, 66], 'ciento', .5), TOCA([CX + 30, 55], 'sesenta', .5), RESALTA('f90', 'noventa'), ESCRIBE('tneto', 'ese es', 'neto')],
  c11: S => [CAMARA(TRES, 0), ...(sueltos('p90', 'p150', 'p60', 'tachaP')(S).length ? [BORRA(sueltos('p90', 'p150', 'p60', 'tachaP')(S), 0, { rapidez: 1.6 })] : []), DIBUJA('peso', 'el peso'), DIBUJA('normal', 'la normal'), RECORRE([[X(3) - 20, PISO + 3], [X(3) + 6, PISO + 3]], 'el carrito', 'baja'), ESCRIBE('cero', 'su trabajo', 'cero')],
  c12: [RECORRE([[X(3) - 7, PISO + 6], [X(3) - 7, 7]], 'por él', 'aprieta'), TOCA([X(3) - 2.5, PISO - 3.4], 'el rozamiento', 1)],
  d1: [CAMARA(CTA1, 0), TOCA([CX + 32, 42], 'cuánta', .8), RESALTA('fv', 'la pregunta')],
  d2: [CAMARA(TRES, 0), BORRA(['peso', 'normal', 'cero'], 0, { rapidez: 1.6 }), DIBUJA('veloz', 'ahora'), TOCA(V => [X(3) - 1, PISO + 19], 'noventa', .8)],
  d3: [ESCRIBE('ek', 'energía', 'cinética')],
  d3b: [CAMARA(CTA2, 0), ESCRIBE('mas1', 'con más masa', undefined, A2), ESCRIBE('mas2', 'con más rapidez', undefined, A2)],
  d4: [BORRA(['mas1', 'mas2'], 0, { rapidez: 1.8 }), ESCRIBE('fo_0', 'la mitad', 'masa'), ESCRIBE('fo_1', 'por la', 'rapidez'), ESCRIBE('fo_2', 'y otra', 'rapidez#2')],
  d5: [ESCRIBE('diez', 'veinte', 'diez')],
  d6: [ESCRIBE('i1', 'diez', 'diez#2'), MUEVE({ l: 1 }, C.esquina, undefined, .5), ESCRIBE('meta', 'necesitamos')],
  d7: [TOCA(C.esquina, 'cambia', 1.2)],
  t1: prueba(1), t2: prueba(2), t4: prueba(4), t5: prueba(5),
  d8: S => [...prueba(3)(S), RESALTA('fi')],
  d8b: S => [BORRA([...intentos(S), 'fi'], 0, { rapidez: 1.8 }), ESCRIBE('s_0', 'noventa', 'masa'), ESCRIBE('s_1', 'es nueve', undefined, A1), ESCRIBE('w_0', 'qué número', 'mismo'), ESCRIBE('w_1', 'el tres')],
  '~sale': [CAMARA(ANCHO, 0), BORRA(['b1_0', 'b1_1', 'b1_2', 'b2_0', 'b2_1', 'b2_2', 'tra', 'b3_0', 'b3_1', 'b3_2'], 0, { ancho: 17, rapidez: 2.2 }), BORRA(['g1', 'g2', 'g3', 'j3', 'ek', 'veloz', 'F', 'nF', 'frena', 'nroz', 'r1', 'r2', 'r3'], undefined, { ancho: 15, rapidez: 2.2 }), MUEVE({ x: 0 }, W.toma, undefined, 1.3), { haz: 'corre', V: t => ({ x: Math.min(3, .75 * t * t) }), dura: 2, agarra: W.toma }],
  d9: [CAMARA(CTA1, 0), BORRA(['fv', 'vq'], 0), ESCRIBE('v3', 'tres', undefined, A1), RESALTA('f3'), ESCRIBE('nota3', 'tres#2', 'segundo#2')],
  o1: [CAMARA(ORI1, 0), DIBUJA('ejes', 0), ESCRIBE('ev'), ESCRIBE('et'), DIBUJA('sube', 'la rapidez', 'pareja'), DIBUJA('medio', 'en promedio'), ESCRIBE('v2', 'la mitad', 'mitad')],
  o2: [CAMARA(ORI2, 0), ESCRIBE('o2_0', 'la distancia'), ESCRIBE('o2_1', 'ese promedio', 'promedio'), ESCRIBE('o2_2', 'por el')],
  o3: [ESCRIBE('o3_0', 0, 'neta'), ESCRIBE('o3_1', 'vale la', 'rapidez'), ESCRIBE('o3_2', 'entre')],
  o4: [ESCRIBE('o4', 'al multiplicar', undefined, { rapidez: .8 }), DIBUJA('tt1', 'el tiempo'), DIBUJA('tt2'), RECORRE([[106, 60], [134, 60]], 'quedan', 'rapidez#2')],
  '~vuelve': [CAMARA(ANCHO, 0), BORRA(['ejes', 'ev', 'et', 'sube', 'medio', 'v2', 'o2_0', 'o2_1', 'o2_2', 'o3_0', 'o3_1', 'o3_2', 'tt1', 'tt2', 'o4'], 0, { ancho: 17, rapidez: 2.4 })],
  e1: [CAMARA(TRAMO, 0), ESCRIBE('b4_0', 'veinte', 'yuls'), ESCRIBE('b4_1', 'en cada', 'metro')],
  e2: [DIBUJA('cota4', 0, 'metros'), ESCRIBE('t4m', 'cuatro'), ESCRIBE('qb', 'le llega')],
  rlento: [BORRA(['qb'], 0)], rigual: [BORRA(['qb'], 0), TOCA([82, 59], 'el rozamiento', .8)], rantes: [BORRA(['qb'], 0)], rns: [BORRA(['qb'], 0), TOCA([82, 59], 'quitando', .8)],
  e3: [SIEMBRA('pf', 0, undefined, A1), ESCRIBE('m90', 'noventa'), ...[['un metro', 'setenta', 70], ['dos', 'cincuenta', 50], ['tres', 'treinta', 30], ['cuatro', 'diez', 10]].flatMap(([w, v, n], k) => [MUEVE({ x: 4 + k }, W.toma, w, .7), quita(k + 1), ESCRIBE('m' + n, v)])],
  e4: [ESCRIBE('i1b', 'con diez', undefined, A1), ESCRIBE('v1', 'un metro', 'segundo')],
  '~llega': [CAMARA({ pc: TRAMO.pc, cel: [44, 0, 152, 92] }, 0), BORRA(['pf', 'm90', 'm70', 'm50', 'm30', 'm10'], 0, { ancho: 15, rapidez: 2.4 }), MUEVE({ x: 3 }, W.toma, undefined, 1.1), { haz: 'corre', V: t => ({ x: Math.min(7, 3 + 3 * t - .5 * t * t) }), dura: 2, agarra: W.toma }],
  e5: [TOCA(V => [140, PISO + 14], 'beto', 1)],
  f1: [CAMARA(TRAMO, 0), BORRA(['b4_0', 'b4_1', 'v1', 'i1b'], 0, { ancho: 15, rapidez: 1.6 }), BORRA(['cota4', 't4m'], undefined, { rapidez: 1.6 })],
  f2: [CAMARA(LISO, 0), ESCRIBE('liso', 0, 'liso'), ESCRIBE('coef', 'el coeficiente', 'cero'), DIBUJA('nada', 'nada')],
  f3: [SIEMBRA('p15', 0, 'cincuenta'), ESCRIBE('todo', 'todo su', 'cinética', A1)],
  f4: [ESCRIBE('resta', 0, undefined, A2)],
  f5: [CAMARA(LISTA, 0), ESCRIBE('l1', 'con cuánta', undefined, A2), ESCRIBE('l2', 'quién da', undefined, A2), ESCRIBE('l3', 'quién quita', undefined, A2), ESCRIBE('l4', 'cuánta queda', undefined, A2), CAMARA({ pc: 'todo', cel: LISTA.cel }, ['fin', -.4], 1.4)],
};
const o = (c, t) => `<b class="${c}">${t}</b>`;
const pasos = { partes: ['La situación', 'Las fuerzas', 'Metro a metro', 'La rapidez', '¿Le llega a Beto?', '¿Y si el piso es liso?'], ini: ['a1', 'b1', 'c1', 'd1', 'e1', 'f1'], cierre: 'Para el próximo: ¿con cuánta energía empieza?, ¿quién da?, ¿quién quita?, ¿cuánta queda?',
  enunciado: `Rosa empuja un carrito de <b>20 kg</b>, que estaba quieto en un piso plano, con ${o('o', '50 N')} horizontales a lo largo de <b>3 m</b>. El coeficiente de rozamiento es ${o('i', '0,1')}. ¿Con qué rapidez lo suelta? (g = 10 m/s²)`,
  pasos: [{ d: ['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', '~limpia', 'c1', 'c2', 'c2b', 'c3', 'c4', 'c5'] },
    { op: 'q', preg: '¿Con cuánta energía sale el carrito de sus manos?', ops: [['90', '90 J'], ['150', '150 J'], ['60', '60 J'], NS], ok: '90', antes: ['c6', 'c7'], luego: ['c8', 'c9', 'c10', 'c11', 'c12'] },
    { btn: 'Ahora, la rapidez' }, { d: ['d1', 'd2', 'd3', 'd3b', 'd4', 'd5', 'd6', 'd7'] }, { busca: 3, t: 't', max: 5, preg: '¿Con qué rapidez lleva 90 J?', luego: ['d8', 'd8b', '~sale', 'd9'] },
    { btn: '¿Le llega a Beto?', aparte: ['¿De dónde sale esa fórmula?', ['o1', 'o2', 'o3', 'o4', '~vuelve']] }, { d: ['e1', 'e2'] },
    { op: 'r', preg: '¿Le llega el carrito a Beto?', ops: [['lento', 'Llega, y llega lento'], ['igual', 'Llega igual de rápido'], ['antes', 'Se para antes'], NS], ok: 'lento', antes: ['e3'], luego: ['e4', '~llega', 'e5', 'f1', 'f2', 'f3', 'f4', 'f5'] }] };
return { id: 'rosa', nombre: 'El carrito de Rosa', corto: 'Rosa', tema: 'Trabajo y energía', voz: 'voz1.js', def, frases, pasos, datos: D, mundo: W };
});
