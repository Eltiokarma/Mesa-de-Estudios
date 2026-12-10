// Pruebas propias de «Rectas y planos en el espacio» (geometria.geometria-del-espacio), etapa 16 del plan de calidad:
// las seis ideas contra su propuesta (docs/etapa16/propuesta-geometria.md). El validador con calidad 2 simulada; las
// cuentas de los 90 ejemplos, de «Ahora tú» y de «Así se resuelve» rehechas por otro camino que el contenido: con
// coordenadas en el espacio (distancia de un punto a una recta, ángulo y distancia entre rectas cruzadas, sección de un
// diedro) y con fuerza bruta para los triedros, leyendo el texto (400 semillas); toda igualdad escrita en una ecuación,
// evaluada; una sola alternativa correcta y la letra repartida; las misiones, las lecturas y las predicciones; las
// figuras sin NaN, sin violeta ni verde y sin rótulos apretados; y lo que se repite entre momentos.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../../../nucleo/kit/kit.js');
const Teoria = require('../../../nucleo/teoria.js');
require('../../../nucleo/kit/piezas/geo-espacio-3d.js');
const G = require('../../../nucleo/kit/piezas/geo-figura.js');
const def = require('./geometria-del-espacio.js');

const SEMILLAS = 400;
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const plano = x => sinDuros(Teoria.plano(x));
const idea = id => def.ideas.find(i => i.id === id);
const C = require('../../../catalogo/cursos/geometria.json');
const TEMAS = Object.fromEntries(C.unidades.map(u => [u.id, u.temas]));
const cerca = (v, x, e = 0.006) => Math.abs(v - x) <= Math.max(e, 0.003 * Math.abs(x));
const R = Math.PI / 180;

// ---- Geometría propia de la prueba: vectores, distancias y ángulos en el espacio ----
const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lar = v => Math.hypot(...v);
// Distancia del punto P a la recta que pasa por A y B.
const aRecta = (P, A, B) => lar(cruz(res(P, A), res(B, A))) / lar(res(B, A));
// Ángulo (agudo o recto) entre dos rectas de direcciones u y v.
const angulo = (u, v) => Math.acos(Math.min(1, Math.abs(pto(u, v)) / (lar(u) * lar(v)))) / R;
// Distancia entre las rectas PQ y RS (cruzadas o no).
function entreRectas(P, Q, Rr, S) {
  const u = res(Q, P), v = res(S, Rr), n = cruz(u, v);
  if (lar(n) < 1e-12) return aRecta(Rr, P, Q);
  return Math.abs(pto(res(Rr, P), n)) / lar(n);
}
// La caja ABCD-EFGH con base ABCD en el piso (z = 0), E encima de A: AB a lo largo de x y AD a lo largo de y.
const cajaDe = (ab, ad = ab, ae = ab) => ({ A: [0, 0, 0], B: [ab, 0, 0], C: [ab, ad, 0], D: [0, ad, 0], E: [0, 0, ae], F: [ab, 0, ae], G: [ab, ad, ae], H: [0, ad, ae] });
const recta = (K, n) => [K[n[0]], K[n[1]]];
const dCubo = (K, r, s) => entreRectas(...recta(K, r), ...recta(K, s));
const aCubo = (K, r, s) => angulo(res(K[r[1]], K[r[0]]), res(K[s[1]], K[s[0]]));
// Seno y coseno de los ángulos del curso: 37° y 53° son los del triángulo 3-4-5 (así los usa el curso).
const SEN = { 37: 0.6, 53: 0.8 }, sen = t => (SEN[t] !== undefined ? SEN[t] : Math.sin(t * R)), cos = t => sen(90 - t);
// Un triedro cierra si la mayor cara es menor que las otras dos juntas y las tres suman menos de 360°.
const cierra = (a, b, c) => a + b + c < 360 && Math.max(a, b, c) < a + b + c - Math.max(a, b, c);
const enteros = (a, b) => { const v = []; for (let x = 1; x < 360; x++) if (cierra(a, b, x)) v.push(x); return v; };

// ---- El valor de un texto: «12 m», «6√2 cm», «√281 cm», «≈ 10,91 m», «2,4 cm» (todos los números, en orden) ----
const N1 = /(\d+(?:,\d+)?)?√(\d+)|\d+(?:,\d+)?/g;
const numeros = t => [...sinDuros(t).replace(/(\d) (?=\d{3}\b)/g, '$1').matchAll(N1)].map(m => (m[2] ? (m[1] ? +m[1].replace(',', '.') : 1) * Math.sqrt(+m[2]) : +m[0].replace(',', '.')));
const primero = t => numeros(t)[0];
const tiene = (t, vs) => { const ns = numeros(t); return vs.every(v => ns.some(n => cerca(n, v))); };

// ---- Los 90 ejemplos, rehechos: lo que la respuesta tiene que decir (números o una frase), por coordenadas ----
const s2 = Math.SQRT2, s3 = Math.sqrt(3);
const hip = (a, b) => Math.hypot(a, b), cat = (c, a) => Math.sqrt(c * c - a * a);
const ESPERA = {
  'recta-perpendicular': [
    [hip(8, 6)], [cat(13, 5)], /^No/, [90], [cat(17, 15)],
    [lar([0, 12, 5]) + lar([0, 12, 9])],
    [lar(res([9, 0, 0], [0, 0, 12]))], [cat(25, 24)], [hip(6, 8) - hip(6, 4.5)], [hip(cat(20, 16), 5)],
    [lar(res([0, 8, 0], [3 * s2, 0, 3 * s2]))],                   // cuadrado de lado 6√2 con centro en el pie
    [cat(41, 80 / 2)], [cat(13, lar(res([3, 0, 4], [0, 0, 0])))],    // el pie, en el medio de la hipotenusa 6-8
    [cat(10, 6)], [cat(13, lar([3, 4, 0]))],
  ],
  'proyeccion-y-angulo': [
    [cat(13, 5)], [8 * sen(30)], [6 * s2 * cos(45)], [90], [90 - 25], [15 * cos(37), 15 * sen(37)], [6 * s3 / sen(60)],
    [Math.acos(2 / 4) / R], [cat(25, 10 - 3)], [6 / sen(30), 6 / sen(45)],
    [lar([4, 4, 0]), lar([4, 4, 4])], [10 * cos(53)], [hip(cat(13, 12), cat(20, 12))],
    [angulo([3, 4, 5], [3, 4, 0])], [(() => { let lo = 0, hi = 100; for (let k = 0; k < 200; k++) { const x = (lo + hi) / 2; if ((x + 4) ** 2 - x * x - 64 < 0) lo = x; else hi = x; } return lo + 4; })()],   // bisección
  ],
  'tres-perpendiculares': [
    [aRecta([0, 4, 0], [3, 0, -1], [3, 0, 1])], [cat(17, 8)], /^PB/, [cat(25, 24)], /90°/,
    [aRecta([0, 12, 0], [9, 0, 0], [9, 0, 1])], [aRecta([0, 6, 0], [-8, 0, 8], [8, 0, 8])], [aRecta([0, 12, 0], [5, 0, 0], [5, 0, 12])],
    [aRecta([0, 12, 0], [5, 0, 0], [5, 0, 1]), aRecta([0, 12, 0], [16, 0, 0], [16, 0, 1])],
    [lar(cruz(res([0, 8, 0], [6, 0, 0]), res([6, 0, 7], [6, 0, 0]))) / 2],
    [aRecta([0, 3.6, 0], [6, 0, 0], [0, 0, 8])], [aRecta([0, 5.4, 0], [9, 0, 0], [0, 0, 12])],   // el rombo: O en el origen, vértices en las medias diagonales
    [aRecta([0, 3, 0], [6, 0, 0], [3, 0, 3 * s3])],
    // P a 10 de dos rectas por O que forman 60° y a 8 del plano: su pie está en la bisectriz, a t de O.
    [(() => { let lo = 0, hi = 40; for (let k = 0; k < 200; k++) { const t = (lo + hi) / 2; if (aRecta([t * cos(30), 8, t * sen(30)], [0, 0, 0], [1, 0, 0]) < 10) lo = t; else hi = t; } return lo; })()],   // bisección
    [angulo(res([0, cat(10, 5), 0], [5, 0, 0]), [-1, 0, 0])],
  ],
  // Diedro: una cara en el plano y = 0 y la otra girada α alrededor del eje z (la arista); P = (r cos α, r sen α, 0).
  'diedro': [
    [40 * sen(30)], [90 * sen(90)], /perpendiculares al lomo/, [6 * s2 * sen(45)], [10 * cos(60)], [20 * sen(37), 20 * cos(37)],
    [Math.asin(9 / 18) / R], [hip(5, 12)], [6 * sen(30), 6 * cos(30)], [20 * Math.sin(120 * R)],
    [angulo([1, 0, 1], [0, 1, 1])], [hip(8, 15)], [14 * sen(30) - 6 * sen(30)],
    [lar(res([6, 0, 0], [0, 6, 0]))], [lar(res([4, 0, 0], [4 * Math.cos(120 * R), 4 * Math.sin(120 * R), 0]))],
  ],
  'rectas-cruzadas': [
    /cruzadas/, [aCubo(cajaDe(1), 'AB', 'CG')], [dCubo(cajaDe(5), 'AB', 'CG')], [70, 6], [aCubo(cajaDe(1), 'AB', 'EG')],
    [dCubo(cajaDe(6), 'AE', 'BD')], [aCubo(cajaDe(7), 'AC', 'FH'), dCubo(cajaDe(7), 'AC', 'FH')], [aCubo(cajaDe(1), 'AC', 'BG')],
    [entreRectas([0, 0, 9], [1, 0, 9], [0, 0, 5], [cos(30), sen(30), 5])], [dCubo(cajaDe(8), 'AB', 'EG')],
    [aCubo(cajaDe(1), 'AF', 'BG')], [dCubo(cajaDe(10), 'AG', 'BF')], [dCubo(cajaDe(4, 3, 12), 'AE', 'BD')],
    [aCubo(cajaDe(1), 'AG', 'BD')], [dCubo(cajaDe(6), 'BD', 'AG')],
  ],
  'triedro': [
    cierra(80, 100, 120) ? /^Sí/ : /^No/, cierra(130, 120, 110) ? /^Sí/ : /^No/, cierra(40, 50, 100) ? /^Sí/ : /^No/,
    [90, 270], cierra(120, 120, 120) ? /^Sí/ : /^No/,
    [Math.min(...enteros(70, 110)) - 1, Math.max(...enteros(70, 110)) + 1], [Math.min(...enteros(140, 130)) - 1, Math.max(...enteros(140, 130)) + 1],
    [Math.max(...enteros(100, 100))], [(() => { let m = 0; for (let x = 1; x < 360; x++) if (cierra(x, x, x)) m = x; return m; })()],
    3 * 108 < 360 && 4 * 108 >= 360 ? /^Tres sí; cuatro no/ : /^$/,
    [enteros(150, 130).length], (() => { for (let x = 1; x < 360; x++) if (cierra(x, 2 * x, 3 * x)) return /^$/; return /No existe/; })(),
    [(() => { let m = 0; for (let x = 1; x < 90; x++) if (cierra(2 * x, 3 * x, 4 * x)) m = 4 * x; return m; })()],
    [enteros(75, 75).length], [(() => { let m = 0; for (let x = 1; x < 90; x++) if (cierra(3 * x, 4 * x, 110)) m = x; return m; })()],
  ],
};

test('pasa el validador con calidad 2 simulada (200 semillas); 15 ejemplos por idea, 5 por nivel; con la marca', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: TEMAS[def.unidad], semillas: 200 });
  assert.deepEqual(p, []);
  assert.equal(def.calidad, 2, 'la unidad lleva la marca de calidad 2 desde la integración (10 dic)');
  assert.deepEqual(def.ideas.map(i => i.id), ['recta-perpendicular', 'proyeccion-y-angulo', 'tres-perpendiculares', 'diedro', 'rectas-cruzadas', 'triedro']);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const k of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === k).length, 5, `${i.id} nivel ${k}`);
  }
});

test('la geometría de la prueba: distancias y ángulos conocidos del cubo', () => {
  const K = cajaDe(2);
  assert.ok(cerca(dCubo(K, 'AE', 'BD'), s2) && cerca(dCubo(K, 'AB', 'CG'), 2) && cerca(aCubo(K, 'AC', 'BG'), 60) && cerca(aCubo(K, 'AG', 'BD'), 90));
  assert.ok(cerca(aRecta([0, 4, 0], [3, 0, 0], [3, 0, 1]), 5) && cerca(primero('≈ 10,91 m'), 10.91) && cerca(primero('2√6 cm'), 2 * Math.sqrt(6)) && cerca(primero('√281 cm'), Math.sqrt(281)));
  assert.ok(cierra(150, 130, 70) && !cierra(150, 130, 80) && !cierra(150, 130, 20) && enteros(150, 130).length === 59);
});

test('los 90 ejemplos: la respuesta sale de la cuenta rehecha con coordenadas o por fuerza bruta', () => {
  for (const i of def.ideas) {
    const esp = ESPERA[i.id];
    assert.equal(esp.length, 15, i.id);
    i.ejemplos.forEach((e, k) => {
      const r = plano(e.respuesta), x = esp[k];
      if (x instanceof RegExp) assert.match(r, x, `${i.id} ejemplo ${k + 1}: «${r}»`);
      else { assert.ok(x.every(Number.isFinite), `${i.id} ejemplo ${k + 1}: la cuenta de la prueba no salió`); assert.ok(tiene(r, x), `${i.id} ejemplo ${k + 1}: «${r}» no dice ${x.map(v => v.toFixed(3)).join(' y ')}`); }
    });
  }
});

test('nivel 3: una sola alternativa vale la respuesta, y la letra correcta se reparte: 6 de cada letra en la unidad', () => {
  const letras = [];
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    if (!e.alternativas) return;
    const x = ESPERA[i.id][k];
    const vale = a => (x instanceof RegExp ? x.test(a) : (() => { const ns = numeros(a); return ns.length === x.length && x.every((v, j) => cerca(ns[j], v)); })());
    const ok = e.alternativas.map((a, j) => (vale(a) ? j : -1)).filter(j => j >= 0);
    assert.equal(ok.length, 1, `${i.id} ejemplo ${k + 1}: ${ok.length} alternativas valen`);
    assert.equal(new Set(e.alternativas).size, 5, `${i.id} ejemplo ${k + 1}: alternativas repetidas`);
    letras.push('ABCDE'[ok[0]]);
  });
  assert.equal(letras.length, 30);
  for (const L of 'ABCDE') assert.equal(letras.filter(z => z === L).length, 6, `letra ${L}: ${letras.join('')}`);
});

// ---- «Ahora tú» y «Así se resuelve», rehechos desde el texto ----
const NUM = '((?:\\d+(?:,\\d+)?)?√\\d+|\\d+(?:,\\d+)?)';
const re = s => new RegExp(s.replace(/#/g, NUM));
function rehacer(t) {
  let m;
  const n = k => primero(m[k]);
  // Idea 1: un punto sobre el plano, su pie y un punto del plano (coordenadas: el pie en el origen).
  if ((m = re('mástil vertical de # m tiene un cable que va de su punta a una estaca del piso, a # m de su pie').exec(t))) return lar(res([0, n(1), 0], [n(2), 0, 0]));
  if ((m = re('Un cable de # m une la punta de una antena vertical con un punto del techo plano donde está parada, a # m de su pie').exec(t))) return cat(n(1), n(2));
  if ((m = re('Un poste vertical de # m tiene dos estacas en el piso: A, a # m de su pie, y B, a # m\\. Las rectas del pie a cada estaca forman 90°').exec(t))) return lar(res([n(2), 0, 0], [0, 0, n(3)]));
  if ((m = re('Un punto P está a # cm de cada vértice de un triángulo rectángulo de catetos # cm y # cm').exec(t))) return cat(n(1), lar([n(2), n(3), 0]) / 2);
  if ((m = re('mástil vertical de # m bajan tres cables de # m').exec(t))) return cat(n(2), n(1));
  if ((m = re('punta de un poste vertical de # m\\. Una persona está parada en el piso, a # m del pie').exec(t))) return lar([n(1), n(2), 0]);
  // Idea 2: segmento, proyección y altura.
  if ((m = re('Una rampa recta de # m forma #° con el piso\\. ¿A qué altura').exec(t)) || (m = re('Una viga de # m se apoya en el piso por un extremo y forma #° con él\\. ¿A qué altura').exec(t))) return n(1) * sen(n(2));
  if ((m = re('Una rampa recta de # m forma #° con el piso\\. ¿Cuánto mide su proyección').exec(t)) || (m = re('Una viga de # m se apoya en el piso por un extremo y forma #° con él\\. ¿Cuánto mide su proyección').exec(t))) return n(1) * cos(n(2));
  if ((m = re('Un cable recto de # m une dos puntos que están a # m y a # m de altura').exec(t))) return cat(n(1), n(3) - n(2));
  if ((m = re('Un poste de # m quedó inclinado y forma #° con la vertical').exec(t))) return n(1) * cos(n(2));
  // Idea 3: distancia de un punto a una recta del plano (el pie en el origen, la recta paralela a z).
  if ((m = re('Una cámara está en la punta de un poste vertical de # m\\. El pie del poste está a # m de una pared').exec(t))
    || (m = re('Un dron está quieto a # m de altura\\. El punto del suelo que tiene justo debajo está a # m de una carretera').exec(t))) return aRecta([0, n(1), 0], [n(2), 0, 0], [n(2), 0, 1]);
  if ((m = re('Un punto P está a # cm de una recta ℓ de un plano y a # cm del plano').exec(t))) return cat(n(1), n(2));
  if ((m = re('Un foco cuelga a # dm del borde recto de una mesa plana y a # dm por encima').exec(t))) return cat(n(1), n(2));
  if ((m = re('ABC es un triángulo rectángulo en A con catetos de # cm y # cm\\. PA es perpendicular a su plano y mide # cm').exec(t))) return aRecta([0, n(3), 0], [n(1), 0, 0], [0, 0, n(2)]);
  // Idea 4: la sección perpendicular a la arista.
  if ((m = re('tapa de una caja está abierta #°\\. Un punto P de su borde libre está a # cm de la bisagra').exec(t))
    || (m = re('tapa de un baúl está abierta #°\\. Su borde libre está a # cm de la bisagra').exec(t))) return n(2) * sen(n(1));
  if ((m = re('Una rampa plana forma un diedro de #° con el piso y mide # dm').exec(t))) return n(2) * cos(n(1));
  if ((m = re('Dos paredes forman un diedro de 90°\\. Un punto P del piso está a # dm de una pared y a # dm de la otra').exec(t))) return lar([n(1), n(2), 0]);
  if ((m = re('de un diedro agudo está a # cm de la arista y a # cm de la otra cara').exec(t))) return Math.asin(n(2) / n(1)) / R;
  // Idea 5: el cubo con coordenadas; los cables, como dos rectas horizontales a distinta altura.
  if ((m = re('En un cubo ABCD-EFGH de # cm de arista, con E encima de A, ¿qué distancia hay entre (.+)\\?').exec(t))) {
    const [r, s] = m[2].match(/\b[A-H]{2}\b/g); return dCubo(cajaDe(n(1)), r, s); }
  if ((m = re('Una caja ABCD-EFGH, con E encima de A, tiene AB = # cm, AD = # cm y AE = # cm\\. ¿Qué distancia hay entre la arista AE y la diagonal BD de la base').exec(t))) {
    const A = [0, 0, 0], B = [n(1), 0, 0], D = [0, n(2), 0], E = [0, 0, n(3)]; return entreRectas(A, E, B, D); }
  if ((m = re('En un cubo ABCD-EFGH de # cm de arista, con E encima de A, ¿qué ángulo forman las rectas cruzadas ([A-H]{2}) y ([A-H]{2})\\?').exec(t))) return aCubo(cajaDe(n(1)), m[2], m[3]);
  if ((m = re('Un cable recto y horizontal pasa a # m del piso\\. Otro, también horizontal, pasa a # m y lo cruza por debajo a #°').exec(t))) return entreRectas([0, 0, n(1)], [1, 0, n(1)], [0, 0, n(2)], [cos(n(3)), sen(n(3)), n(2)]);
  // Idea 6: triedros por fuerza bruta.
  if ((m = re('Dos caras de un triedro miden #° y #°\\. La tercera mide un número entero de grados\\. ¿Cuál es su (mayor|menor) valor').exec(t))) { const v = enteros(n(1), n(2)); return m[3] === 'mayor' ? Math.max(...v) : Math.min(...v); }
  if ((m = re('Dos caras de un triedro miden #° y #°\\. (?:¿Cuántos valores enteros|La tercera mide un número entero de grados\\. ¿Cuántos valores)').exec(t))) return enteros(n(1), n(2)).length;
  if ((m = /Las caras de un triedro miden (\d*)x, (\d*)x y (\d*)x, con x un número entero de grados\. ¿Cuál es el mayor valor de la cara de (\d*)x/.exec(t))) {
    const [a, b, c, k] = [1, 2, 3, 4].map(j => +(m[j] || 1)); let best = NaN;
    for (let x = 1; x < 360; x++) if (cierra(a * x, b * x, c * x)) best = k * x; return best; }
  return NaN;
}

const opValor = o => primero(plano(o.texto));
test('«Ahora tú»: la correcta rehecha desde el texto (400 semillas por idea); una sola correcta; ninguna a menos del 2 %; redondeos con «≈»', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const a = i.ahoraTu.generar(s), t = plano(a.pregunta), c = a.opciones.find(o => o.correcta);
    assert.ok(a.datos && a.datos.length, `${i.id} ${s}: sin Datos`);
    assert.ok(a.opciones.length >= 4, `${i.id} ${s}: menos de 4 opciones`);
    assert.equal(a.opciones.filter(o => o.correcta).length, 1);
    assert.equal(new Set(a.opciones.map(o => plano(o.texto))).size, a.opciones.length, `${i.id} ${s}: opciones repetidas`);
    const x = rehacer(t), vc = opValor(c);
    assert.ok(Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
    assert.ok(cerca(vc, x), `${i.id} ${s}: «${t}» da ${x}, la correcta dice ${plano(c.texto)}`);
    if (!/≈/.test(plano(c.texto))) assert.ok(Math.abs(vc - x) < 1e-6, `${i.id} ${s}: «${plano(c.texto)}» sin «≈» y el valor es ${x}`);
    for (const o of a.opciones.filter(z => !z.correcta)) {
      const v = opValor(o);
      assert.ok(Math.abs(v - x) >= 0.02 * x - 1e-9, `${i.id} ${s}: «${plano(o.texto)}» a menos del 2 % de ${x}`);
      assert.ok(o.siFuera && o.error, `${i.id} ${s}: distractor sin siFuera o sin código`);
      assert.ok(!/\d,\d{3}/.test(plano(o.texto)), `${i.id} ${s}: «${plano(o.texto)}» con más de dos decimales`);
      // Un decimal sin «≈» en una opción tiene que ser exacto: los repartos en proporción y las raíces van con «≈».
      if (/\d,\d/.test(plano(o.texto)) && !/≈/.test(plano(o.texto))) assert.ok(/,\d$|,\d\d? /.test(plano(o.texto)), plano(o.texto));
    }
  }
});

test('«Así se resuelve»: la respuesta rehecha desde el enunciado (400 semillas por idea), con sus cinco pasos', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const r = i.resuelve.generar(s), t = plano(r.enunciado), x = rehacer(t);
    assert.deepEqual(r.pasos.map(p => p.tipo), ['pide', 'datos', 'regla', 'cuentas', 'sentido'], `${i.id} ${s}`);
    assert.ok(Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
    assert.ok(cerca(primero(plano(r.respuesta)), x), `${i.id} ${s}: «${t}» da ${x}, la respuesta dice ${plano(r.respuesta)}`);
  }
});

// ---- Toda igualdad escrita en una ecuación, evaluada (lección 1 de la etapa 5) ----
function aExpr(x) {
  if (x === null || x === undefined) return '';
  if (typeof x === 'string' || typeof x === 'number') return String(x);
  if (Array.isArray(x)) return x.map(aExpr).join('');
  if (x.raiz !== undefined) return `√(${aExpr(x.raiz)})`;
  if (x.sup) return `(${aExpr(x.sup[0])})^${aExpr(x.sup[1])}`;
  if (x.t !== undefined) return aExpr(x.t);
  if (x.frac) return `(${aExpr(x.frac[0])})/(${aExpr(x.frac[1])})`;
  return '';
}
// Una parte sin letras se evalúa; con letras (k, x, AB…) se deja pasar.
function evaluar(p) {
  let s = sinDuros(p).replace(/≈/g, '').replace(/\b(cm²|cm|dm|m)\b/g, '').replace(/°/g, '').trim();
  if (!s || /[a-zA-ZÁ-úθαφℓ′]/.test(s)) return NaN;
  s = s.replace(/(\d),(\d)/g, '$1.$2').replace(/(\d) (?=\d{3}\b)/g, '$1').replace(/²/g, '^2').replace(/−/g, '-').replace(/·/g, '*').replace(/÷/g, '/');
  s = s.replace(/(\d(?:\.\d+)?)√\(/g, '$1*√(').replace(/(\d(?:\.\d+)?)?√(\d+)/g, (q, k, r) => `${k ? `${k}*` : ''}Math.sqrt(${r})`).replace(/√\(/g, 'Math.sqrt(').replace(/\^/g, '**');
  if (!/^[\d\s.+\-*/()Mathsqr]+$/.test(s)) return NaN;
  try { return Function(`return (${s});`)(); } catch (e) { return NaN; }
}
function igualdades(ec, donde, mal) {
  const texto = aExpr(ec);
  for (const tramo of texto.split(/ {3}(?:y|→|·) {3}|→| y /)) {
    if (/[<>]/.test(tramo)) continue;
    const partes = tramo.split('=').map(evaluar).filter(Number.isFinite);
    for (let k = 1; k < partes.length; k++) if (!cerca(partes[k], partes[k - 1], 0.006)) mal.push(`${donde}: «${sinDuros(tramo)}» (${partes[k - 1]} y ${partes[k]})`);
  }
}
test('toda igualdad de una ecuación es verdadera: ejemplos, Mira, regla, «Así se resuelve» y «Ahora tú» (400 semillas)', () => {
  const mal = [];
  let vistas = 0;
  const ve = (ec, donde) => { if (ec) { vistas++; igualdades(ec, donde, mal); } };
  for (const i of def.ideas) {
    i.ejemplos.forEach((e, k) => e.solucion.forEach(p => ve(p.ecuacion, `${i.id} ejemplo ${k + 1}`)));
    i.mira.pasos.forEach((p, k) => ve(p.ecuacion, `${i.id} mira ${k}`));
    for (let s = 0; s < SEMILLAS; s++) {
      i.resuelve.generar(s).pasos.forEach(p => ve(p.ecuacion, `${i.id} resuelve ${s} ${p.tipo}`));
      ve(i.ahoraTu.generar(s).solucion.ecuacion, `${i.id} ahora ${s}`);
    }
  }
  assert.ok(vistas > 3000);
  assert.deepEqual(mal, []);
  // La herramienta: atrapa una igualdad falsa.
  const prueba = []; igualdades(['√(13² − 5²) = √(144) = 13 m'], 'x', prueba); assert.equal(prueba.length, 1);
});

// ---- Misiones, lecturas y predicciones ----
const grilla = j => { const out = []; const rec = (k, v) => { if (k === j.controles.length) { out.push(v); return; } const c = j.controles[k]; if (c.opciones) { for (const o of c.opciones) rec(k + 1, Object.assign({}, v, { [c.id]: o.valor })); return; } for (let x = c.min; x <= c.max + 1e-9; x += c.paso) rec(k + 1, Object.assign({}, v, { [c.id]: +x.toFixed(4) })); }; rec(0, {}); return out; };
const inicio = j => Object.fromEntries(j.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));

test('las misiones: sin cumplir al abrir; en su grilla se cumplen justo donde dice la cuenta propia', () => {
  for (const i of def.ideas) assert.ok(!i.juega.mision.logrado(inicio(i.juega)), `${i.id}: cumplida al abrir`);
  const sale = id => grilla(idea(id).juega).filter(v => idea(id).juega.mision.logrado(v));
  const cuenta = (id, f) => grilla(idea(id).juega).filter(f);
  // 1: la varilla a 90° de m y de n (vector de la varilla contra las dos rectas del piso).
  assert.deepEqual(sale('recta-perpendicular'), cuenta('recta-perpendicular', v => { const L = [Math.sin(v.fi * R), Math.cos(v.fi * R), 0]; return cerca(angulo(L, [1, 0, 0]), 90) && cerca(angulo(L, [0, 0, 1]), 90); }));
  // 2: la sombra de la viga de 10 m mide 5 m.
  assert.deepEqual(sale('proyeccion-y-angulo').map(v => v.th).sort(), cuenta('proyeccion-y-angulo', v => cerca(8 * Math.cos(v.th * R), 4)).map(v => v.th).sort());
  // 3: X en el punto del borde más cercano al foco (mínimo de PX por coordenadas).
  const px = t => lar(res([0, 4, 0], [3, 0, t]));
  const min = Math.min(...grilla(idea('tres-perpendiculares').juega).map(v => px(v.t)));
  assert.deepEqual(sale('tres-perpendiculares'), cuenta('tres-perpendiculares', v => cerca(px(v.t), min)));
  assert.ok(cerca(min, 5));
  // 4: los trazos marcan la abertura completa (ángulo entre trazos igual al diedro).
  const rayos = (u, v) => Math.acos(pto(u, v) / (lar(u) * lar(v))) / R;
  const trazos = (al, s) => rayos([Math.cos(s * R), 0, -Math.sin(s * R)], [Math.cos(s * R) * Math.cos(al * R), Math.cos(s * R) * Math.sin(al * R), -Math.sin(s * R)]);
  assert.deepEqual(sale('diedro'), cuenta('diedro', v => cerca(trazos(v.al, v.s), v.al)));
  // 5: el puente a 5 m y a 90° de la pista. 6: la menor tercera cara de la grilla con la que el rincón cierra.
  assert.deepEqual(sale('rectas-cruzadas'), cuenta('rectas-cruzadas', v => cerca(entreRectas([0, 0, 0], [1, 0, 0], [0, 0, v.h], [Math.cos(v.phi * R), Math.sin(v.phi * R), v.h]), 5) && v.phi === 90));
  const cs = cuenta('triedro', v => cierra(120, 100, v.c)).map(v => v.c);
  assert.deepEqual(sale('triedro').map(v => v.c), [Math.min(...cs)]);
});

test('las lecturas del juego y de las mesas dicen valores verdaderos en toda su grilla, con «≈» si se redondeó', () => {
  const L = (j, v) => plano(j.lectura(v));
  const exacto = (t, x) => (/≈/.test(t) ? cerca(primero(t.replace(/^[^≈]*≈/, '')), x) : Math.abs(primero(t.replace(/^[^=]*=/, '')) - x) < 1e-9);
  for (const v of grilla(idea('proyeccion-y-angulo').juega)) { const [s, h] = L(idea('proyeccion-y-angulo').juega, v).split(';'); assert.ok(exacto(s, 8 * Math.cos(v.th * R)) && exacto(h, 8 * Math.sin(v.th * R)), s + h); }
  for (const v of grilla(idea('tres-perpendiculares').juega)) {
    const [d, a] = L(idea('tres-perpendiculares').juega, v).split(';'), X = [3, 0, v.t], P = [0, 4, 0];
    assert.ok(exacto(d, lar(res(P, X))), d);
    const ang = angulo(res(P, X), [0, 0, 1]); assert.ok(Math.abs(primero(a) - Math.round(ang)) < 1e-9 && (/≈/.test(a) || cerca(ang, Math.round(ang), 1e-6)), a);
  }
  for (const v of grilla(idea('diedro').juega)) {
    const t = L(idea('diedro').juega, v).split(';')[1], s = v.s * R, al = v.al * R;
    const x = Math.acos(Math.cos(s) ** 2 * Math.cos(al) + Math.sin(s) ** 2) / R;
    assert.ok(Math.abs(primero(t) - Math.round(x)) < 1e-9 && (/≈/.test(t) || cerca(x, Math.round(x), 1e-6)), t);
    assert.ok(x <= v.al + 1e-9, 'con trazos inclinados el ángulo no crece');
  }
  for (const v of grilla(idea('triedro').juega)) assert.equal(/cierra en punta/.test(L(idea('triedro').juega, v)), cierra(120, 100, v.c), String(v.c));
  for (const v of grilla(idea('rectas-cruzadas').juega)) {
    const t = L(idea('rectas-cruzadas').juega, v);
    assert.ok(v.h === 0 ? !/a \d m/.test(t) : new RegExp(`a ${v.h} m`).test(t), t);
  }
  const m = id => def.laboratorio.find(x => x.id === id);
  for (const v of grilla(m('sombra-libre'))) { const p = L(m('sombra-libre'), v).split(';'); assert.ok(exacto(p[2], v.ab * Math.cos(v.th * R)) && exacto(p[3], v.ab * Math.sin(v.th * R)), p.join(';')); }
  for (const v of grilla(m('tres-perpendiculares-libre'))) { const p = L(m('tres-perpendiculares-libre'), v).split(';'); assert.ok(exacto(p[2], lar([v.h, v.d, 0])), p[2]); }
  for (const v of grilla(m('diedro-abierto'))) { const p = L(m('diedro-abierto'), v).split(';'); assert.ok(exacto(p[2], v.d * Math.sin(v.al * R)), p[2]); }
});

test('las predicciones: la correcta sale de la cuenta propia; cada distractor con su error y su «si fuera»', () => {
  const corr = id => plano(idea(id).predice.opciones.find(o => o.correcta).texto);
  assert.match(corr('recta-perpendicular'), /^90°/);
  assert.ok(cerca(angulo([0, 1, 0], [1, 0, 1]), 90));
  assert.ok(cerca(primero(corr('proyeccion-y-angulo')), 10 * Math.sin(60 * R)));
  assert.ok(cerca(primero(corr('tres-perpendiculares')), aRecta([0, 12, 0], [5, 0, 0], [5, 0, 1])));
  assert.ok(cerca(primero(corr('diedro')), 24 * Math.sin(30 * R)));
  assert.ok(cerca(primero(corr('rectas-cruzadas')), dCubo(cajaDe(4), 'AE', 'BD')));
  const caras = idea('triedro').predice.opciones.map(o => [primero(plano(o.texto)), !!o.correcta]);
  for (const [x, ok] of caras) assert.equal(cierra(150, 130, x), ok, `${x}°`);
  for (const i of def.ideas) for (const o of i.predice.opciones.filter(z => !z.correcta)) assert.ok(o.error && o.siFuera, `${i.id}: ${o.texto}`);
  // Los Datos de Predice no traen la respuesta (la de la idea 2 daba la sombra a 30°).
  for (const i of def.ideas) {
    const r = plano(i.predice.opciones.find(o => o.correcta).texto).replace(/^≈ /, '').split(/[ ,]/)[0];
    for (const d of i.predice.datos) if (/\d/.test(r) && r.length > 1) assert.ok(!plano(d).includes(r + ' ') && !plano(d).endsWith(r), `${i.id}: «${plano(d)}» trae ${r}`);
  }
});

// ---- Figuras ----
function todasLasFiguras() {
  const figs = [];
  const toma = (fg, donde) => { if (fg && fg.datos && fg.datos.puntos) figs.push([fg.datos, donde, fg.estado || {}]); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => toma(t.dibujo, `${i.id} lee ${k}`));
    for (const v of grilla(i.juega)) toma(i.juega.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`);
    toma(i.predice.dibujo, `${i.id} predice`); toma(i.predice.revelar, `${i.id} revelar`);
    i.mira.pasos.forEach((p, k) => figs.push([i.mira.datos, `${i.id} mira ${k}`, p.estado || {}]));
    toma(i.regla.dibujo, `${i.id} regla`);
    i.ejemplos.forEach((e, k) => toma(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 40; s++) toma(i.resuelve.generar(s).dibujo, `${i.id} resuelve ${s}`);
  }
  for (const m of def.laboratorio) if (m.pieza === 'geo-figura') for (const v of grilla(m)) toma(m.dibujo(v), `laboratorio ${m.id} ${JSON.stringify(v)}`);
  return figs;
}

test('las figuras: sin NaN, sin violeta ni verde, sin rótulos apretados (todos encontraron sitio libre), dentro del lienzo', () => {
  const figs = todasLasFiguras(), mal = [];
  assert.ok(figs.length > 800);
  for (const [F, donde, estado] of figs) {
    if (/"color":"(f|d|c-f|c-d)"/.test(JSON.stringify(F))) mal.push(`${donde}: violeta o verde en la figura`);
    if (F.apretado) mal.push(`${donde}: rótulo sin sitio libre (${(F.apretadoEn || []).join(', ')})`);
    const svg = G.dibujar(F, estado);
    if (/NaN|undefined|Infinity/.test(svg)) mal.push(`${donde}: NaN en el dibujo`);
    const vb = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg);
    if (vb) for (const t of svg.match(/<line [^>]*>/g) || []) {
      const at = k => +(new RegExp(`\\s${k}="(-?[\\d.]+)"`).exec(t) || [0, 0])[1];
      for (const [x, y] of [[at('x1'), at('y1')], [at('x2'), at('y2')]]) if (x < +vb[1] - 2 || x > +vb[1] + +vb[3] + 2 || y < +vb[2] - 2 || y > +vb[2] + +vb[4] + 2) { mal.push(`${donde}: línea fuera del lienzo`); break; }
    }
  }
  assert.deepEqual(mal, []);
});

test('lo pedido no se escribe en la figura: el ejemplo, la predicción y «Así se resuelve» llevan «?» y no la respuesta', () => {
  const rot = F => [...(F.rotulos || []).map(r => r.texto), ...(F.segmentos || []).map(l => l.texto)].filter(Boolean).map(plano);
  for (const i of def.ideas) {
    const p = i.predice.dibujo.datos, r = plano(i.predice.opciones.find(o => o.correcta).texto);
    assert.ok(!rot(p).includes(r), `${i.id}: la predicción dibuja ${r}`);
    i.ejemplos.forEach((e, k) => { if (e.figura) { const x = ESPERA[i.id][k]; if (!(x instanceof RegExp)) for (const t of rot(e.figura.datos)) if (/\d/.test(t) && x.some(v => cerca(primero(t), v)) && !plano(e.enunciado).includes(t)) assert.fail(`${i.id} ejemplo ${k + 1}: la figura dice ${t}`); } });
    for (let s = 0; s < 60; s++) {
      const r5 = i.resuelve.generar(s), x = primero(plano(r5.respuesta)), q = plano(r5.enunciado);
      if (r5.dibujo) for (const t of rot(r5.dibujo.datos)) if (/\d/.test(t) && cerca(primero(t), x) && !q.includes(t)) assert.fail(`${i.id} resuelve ${s}: la figura dice ${t}`);
    }
  }
});

// ---- Textos ----
test('ningún texto roto ni crudo: sin «undefined», «NaN», «[object Object]», «_» ni «^»', () => {
  const textos = [];
  const junta = (x, donde) => textos.push([plano(x), donde]);
  for (const i of def.ideas) {
    junta([i.lee.tarjetas.map(t => [t.titulo, t.texto]), i.juega.consigna, i.juega.mision.texto, i.juega.voz], `${i.id} lee/juega`);
    junta([i.predice.pregunta, i.predice.datos, i.predice.opciones.map(o => [o.texto, o.siFuera || '']), i.predice.coincide, i.predice.noCoincide], `${i.id} predice`);
    junta([i.mira.pasos.map(p => [p.texto, p.ecuacion || '']), i.regla.texto, i.regla.ecuacion, i.regla.condicion], `${i.id} mira/regla`);
    junta([i.mundo.parrafos, i.mundo.pregunta.texto, i.mundo.pregunta.opciones.map(o => [o.texto, o.siFuera || '']), i.mundo.pregunta.porque], `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => junta([e.enunciado, e.datos || [], e.solucion.map(s => [s.texto, s.ecuacion || '']), e.respuesta, e.alternativas || []], `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 80; s++) {
      const a = i.ahoraTu.generar(s); junta([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera || '']), a.solucion.texto, a.solucion.ecuacion], `${i.id} ahora ${s}`);
      const r = i.resuelve.generar(s); junta([r.enunciado, r.datos, r.pasos.map(p => [p.texto, p.ecuacion || '']), r.respuesta], `${i.id} resuelve ${s}`);
    }
    for (const v of grilla(i.juega)) junta(i.juega.lectura(v), `${i.id} lectura`);
  }
  for (const m of def.laboratorio) for (const v of grilla(m).slice(0, 200)) junta(m.lectura(v), `laboratorio ${m.id}`);
  for (const [t, donde] of textos) {
    assert.ok(!/undefined|NaN|\[object Object\]|Infinity/.test(t), `${donde}: «${t.slice(0, 120)}»`);
    assert.ok(!/[_^]/.test(t), `${donde}: «_» o «^» crudo`);
    assert.ok(!/(?<![\d,])1 (?:cables|valores|caras)\b|\b1√/.test(t), `${donde}: concordancia o «1√»`);
  }
});

test('las cuentas no van en la prosa: ningún «=» en el texto de los pasos, los ejemplos ni las soluciones de «Ahora tú»', () => {
  const mal = [];
  const ve = (t, donde) => { const s = plano(t); if (/\d\s*[°]?\s*[+−×÷·]\s*\d[^=]*=\s*\d/.test(s)) mal.push(`${donde}: «${s.slice(0, 100)}»`); };
  for (const i of def.ideas) {
    i.ejemplos.forEach((e, k) => e.solucion.forEach(p => ve(p.texto, `${i.id} ejemplo ${k + 1}`)));
    i.mira.pasos.forEach((p, k) => ve(p.texto, `${i.id} mira ${k}`));
    ve(i.regla.texto, `${i.id} regla`); ve(i.predice.noCoincide, `${i.id} noCoincide`);
    i.predice.opciones.forEach(o => ve(o.siFuera || '', `${i.id} predice ${o.id}`));
    for (let s = 0; s < 60; s++) { i.resuelve.generar(s).pasos.forEach(p => ve(p.texto, `${i.id} resuelve ${s}`)); ve(i.ahoraTu.generar(s).solucion.texto, `${i.id} ahora ${s}`); }
  }
  assert.deepEqual(mal, []);
});

test('nada se repite: «Así se resuelve» y «Ahora tú» no traen el caso de la predicción, de la misión ni de un ejemplo', () => {
  const visto = (t, ...ns) => ns.every(n => new RegExp(`\\b${n}\\b`).test(t));
  for (let s = 0; s < SEMILLAS; s++) {
    for (const t of [plano(idea('triedro').resuelve.generar(s).enunciado), plano(idea('triedro').ahoraTu.generar(s).pregunta)]) {
      assert.ok(!visto(t, '150°', '130°') && !visto(t, '140°', '130°') && !visto(t, '120°', '100°'), t);
      assert.ok(!/miden 2x, 3x y 4x/.test(t), t);
    }
    const r5 = plano(idea('rectas-cruzadas').resuelve.generar(s).enunciado);
    assert.ok(!/de [46] cm de arista/.test(r5) || !/AE y la diagonal BD/.test(r5), r5);
    const a5 = plano(idea('rectas-cruzadas').ahoraTu.generar(s).pregunta);
    assert.ok(!/rectas cruzadas (AB y EG|AC y BG|AF y BG|AB y CG)/.test(a5), a5);
  }
});

test('el laboratorio: cada mesa con su idea; invitaciones que se pueden cumplir en su grilla y no al abrir', () => {
  const ids = def.ideas.map(i => i.id);
  for (const m of def.laboratorio) {
    assert.ok((def.laboratorioIdeas[m.id] || []).length && def.laboratorioIdeas[m.id].every(x => ids.includes(x)), m.id);
    const g = grilla(m);
    for (const inv of m.invitaciones) {
      const ok = inv.logrado.length >= 2 ? g.some(v => g.some(w => w !== v && inv.logrado(v, [w, v]))) : g.some(v => inv.logrado(v));
      assert.ok(ok, `${m.id}: «${inv.texto}» no se puede cumplir`);
      assert.ok(!(inv.logrado.length >= 2 ? inv.logrado(inicio(m), []) : inv.logrado(inicio(m))), `${m.id}: «${inv.texto}» cumplida al abrir`);
    }
  }
});

test('«En el mundo»: una pregunta con una sola correcta y su fuente; las cuentas de la idea 4 y de la 6', () => {
  for (const i of def.ideas) {
    assert.equal(i.mundo.pregunta.opciones.filter(o => o.correcta).length, 1, i.id);
    assert.ok(i.mundo.fuente && i.mundo.fuente.length > 20, i.id);
  }
  assert.ok(cerca(primero(plano(idea('diedro').mundo.pregunta.opciones.find(o => o.correcta).texto)), 2 * sen(37)));
  assert.ok(cerca(primero(plano(idea('diedro').mundo.pregunta.opciones.find(o => o.id === 'prop').texto)), 2 * 37 / 90));
  assert.ok(cerca(primero(plano(idea('proyeccion-y-angulo').mundo.pregunta.opciones.find(o => o.correcta).texto)), 6 * Math.cos(60 * R)));
  assert.ok(2 * 120 + 108 === 348 && 3 * 135 === 405 && !cierra(135, 135, 135) && cierra(120, 120, 108));
});

// Auditoría (10 dic): el juego de la idea 2 no muestra la respuesta de su Predice (la sombra de la viga de 10 m a 30°,
// ≈ 8,66 m). Con la viga de 10 m del juego, la lectura inicial (30°) decía «AB′ ≈ 8,66 m».
test('el juego de la proyección no muestra el valor que pide la Predice', () => {
  const j = idea('proyeccion-y-angulo').juega;
  for (const v of grilla(j)) assert.ok(!/8,66/.test(plano(j.lectura(v))) && !/8,66/.test(JSON.stringify(j.dibujo(v))), String(v.th));
  assert.ok(!/8,66/.test(plano(j.consigna) + plano(j.mision.bien)));
});

// Auditoría y lector en frío (10 dic). Cada aserción falla con la versión anterior.
test('auditoría: una sola respuesta, sin «cruzar» por «cortar», sin regalos en Datos ni en figuras de Predice', () => {
  const txt = x => plano(JSON.stringify(x, (k, v) => (typeof v === 'function' ? undefined : v)));
  // La idea 3, ejemplo 14: con dos rectas que se cortan, P puede estar sobre la abertura de 60° o la de 120°; se dice cuál.
  assert.match(plano(idea('tres-perpendiculares').ejemplos[13].enunciado), /sobre esa abertura/);
  // «Cruzar» es de las rectas cruzadas (idea 5): antes no se usa por «cortar».
  for (const id of ['recta-perpendicular', 'proyeccion-y-angulo', 'tres-perpendiculares', 'diedro']) {
    const i = idea(id), ts = [i.lee, i.juega.consigna, i.juega.mision.bien, i.predice, i.mira, i.regla, i.mundo, i.ejemplos].map(txt).join(' ');
    assert.ok(!/\bcruz(a|an|ar|adas)\b/.test(ts), id);
  }
  assert.ok(!/cruza a BD/.test(txt(idea('rectas-cruzadas').predice)));
  // Diedro: con trazos inclinados el ángulo puede crecer (si se inclinan hacia lados opuestos); no se afirma «menor» sin más.
  const d = idea('diedro');
  assert.ok(!/sale un ángulo menor/.test(plano(d.aprendizaje) + plano(d.regla.condicion)) && !/el ángulo que marcan es menor que/.test(txt(d.ejemplos[2])));
  // Datos de Predice sin la cuenta hecha: ni 13² = 169 (idea 3) ni 20,78 (idea 4).
  assert.ok(!/169/.test(txt(idea('tres-perpendiculares').predice.datos)));
  assert.ok(!/20,78/.test(txt(d.predice.datos)));
  // Figuras de Predice que se podían medir: van «no a escala» y dibujadas con otra medida.
  assert.match(plano(d.predice.pregunta), /no está a escala/);
  assert.match(plano(idea('triedro').predice.pregunta), /no está a escala/);
  assert.ok(!/30°/.test(txt(d.predice.dibujo.datos.alt).replace(/abierta 30°/, '')) || /no a escala/.test(d.predice.dibujo.datos.alt));
  // La Predice de la idea 1 no dibuja los ángulos rectos (los dice el texto).
  assert.ok(!(idea('recta-perpendicular').predice.dibujo.datos.regiones || []).some(r => r.puntos && r.puntos.length === 4 && r.opacidad === 0.05));
  // Rectas cruzadas: «Así se resuelve» y «Ahora tú» no repiten la Predice (AE y BD en un cubo) con otro número.
  for (let s = 0; s < 200; s++) {
    const i = idea('rectas-cruzadas');
    assert.ok(!/En un cubo .*arista AE y la diagonal BD/.test(plano(i.resuelve.generar(s).enunciado)), `resuelve ${s}`);
    assert.ok(!/En un cubo .*arista (AE|CG) y la diagonal BD/.test(plano(i.ahoraTu.generar(s).pregunta)), `ahoraTu ${s}`);
  }
  // Ejemplo 3 de la idea 5: la figura no marca la perpendicular común antes del resuelto.
  assert.ok(!idea('rectas-cruzadas').ejemplos[2].figura.datos.segmentos.some(g => g.de === 'B' && g.a === 'C'));
});

test('auditoría: el glosario no trae el camino de la Predice de rectas cruzadas (AE y BD en el cubo de 4 cm)', () => {
  assert.ok(!def.glosario.some(g => (g.ejemplos || []).some(e => /AE y BD/.test(e))));
});
