/* Lo arma herramientas/teoria-mundos/a-la-app.js: no se edita aquí. Lo abre app/mundos/abrir.js. */
(function (M) {
const G = M.guiones || (M.guiones = {});
G["nucleo/letra-de-mano.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/*
 * La letra de quien escribe en la pizarra: cada letra son trazos, en el orden y el sentido en que los hace una mano (docs/pizarra-viva.md).
 * No es una fuente: aquí no hay contornos que rellenar, sino el camino de la punta. Por eso se puede escribir de a poco.
 *
 *   LetraDeMano.escribe('0,6 × 200 N', { x, y, alto })  →  { trazos: [[[x, y], …], …], ancho, letras }
 *      x, y: dónde empieza el renglón; y crece hacia arriba. alto: lo que mide una mayúscula, en la unidad que uses
 *      letras: por cada letra, en qué trazo empieza (sirve para saber por dónde va la mano)
 *
 * La letra es de molde, abierta y sin adornos: 1 con bandera, 4 abierto y 7 sin raya, como se enseña en la primaria del Perú.
 * Diseño propio.
 */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.LetraDeMano = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
// Mayúscula: 10 de alto; minúscula: 6,4; renglón en 0. Cada trazo es una lista de puntos por donde pasa una curva; «!» marca una esquina.
// [ancho, trazo, trazo…]
const AA = '5 5.2 3.2 6.4 .9 5.2 .2 3.1 .9 1 2.9 0 4.6 .9 5 2.2', o = '2.9 6.4 .7 5.3 .2 3.2 .8 1 2.9 0 5 1 5.6 3.2 5 5.4 2.9 6.4', V = s => s;
const L = {
  0: [6, '3 10 .9 8.4 .2 5 .9 1.6 3 0 5.1 1.6 5.8 5 5.1 8.4 3 10'], 1: [3.6, '.2 7.6 1.6 8.6 2.8 10! 2.8 0'], 2: [5.8, '.3 7.7 1.2 9.5 3 10 4.9 9.2 5.2 7.2 3.9 4.6 .2 0! 5.6 0'],
  3: [5.6, '.4 8.8 2 10 4.2 9.7 4.9 7.9 4.1 6 2.1 5.4! 4.4 4.9 5.4 2.9 4.4 .7 2.2 0 .2 1.2'], 4: [6, '3.8 10 .2 3.1! 5.9 3.1', '4.3 5.9 4.3 0'], 5: [5.7, '4.9 10 .9 10! .5 5.4! 2.5 6.2 4.6 5.4 5.4 3.2 4.6 .9 2.4 0 .2 .9'],
  6: [5.7, '4.6 9.9 2 8.2 .5 5 .4 2.4 1.5 .4 3.2 0 5 1 5.4 3 4.4 5 2.6 5.5 .8 4.2'], 7: [5.5, '.2 10 5.4 10! 3.4 5.2 2 0'], 8: [5.7, '4.7 8.6 3 10 1.1 9.2 .9 7.2 2.8 5.4 4.8 3.8 5.2 1.7 3.6 .1 1.6 .3 .4 2 1.2 4 3 5.4 4.6 6.8 4.7 8.6'], 9: [5.7, '5 7.6 4 9.6 2.2 10 .6 8.8 .3 6.8 1.4 5 3.2 4.7 4.9 6 5.2 8 5 4 3.9 0'],
  a: [5.4, AA, '5 6.3 5 1.3 5.6 0'], b: [5.6, '.5 10 .5 0', '.5 4.6 2.6 6.4 4.8 5.4 5.4 3.2 4.7 .9 2.6 0 .5 1.5'], c: [4.9, '4.8 5.4 3.2 6.4 1 5.4 .2 3.2 1 .9 3 0 4.9 1'], d: [5.4, AA, '5 10 5 0'], e: [5.4, '.4 3.2! 5.1 3.4 4.8 5.4 3 6.4 1 5.4 .2 3.1 1 .9 3 0 5 .9'], f: [3.8, '3.9 9.6 2.6 10 1.6 8.8 1.5 6 1.5 0', '.1 6.2 3.4 6.2'],
  g: [5.4, AA, '5 6.3 5 -1.4 3.9 -3.2 2 -3.4 .4 -2.5'], h: [5.2, '.5 10 .5 0', '.5 4.2 2.4 6.3 4.3 5.8 4.8 3.8 4.8 0'], i: [1.2, '.6 6.3 .6 0', '.6 8.9 .6 8.6'], j: [2.4, '1.8 6.3 1.8 -2 .8 -3.4 -.4 -3', '1.8 8.9 1.8 8.6'], k: [4.9, '.5 10 .5 0', '4.5 6.3 .6 2.6! 4.9 0'], l: [1.6, '.5 10 .5 1.2 1.5 0'],
  m: [8.2, '.5 6.3 .5 0', '.5 4.2 2 6.2 3.7 5.8 4.1 4 4.1 0', '4.1 4.2 5.7 6.2 7.3 5.8 7.7 4 7.7 0'], n: [5.2, '.5 6.3 .5 0', '.5 4.2 2.4 6.3 4.3 5.8 4.8 3.8 4.8 0'], o: [5.8, o], p: [5.6, '.5 6.3 .5 -3.3', '.5 4.6 2.6 6.4 4.8 5.4 5.4 3.2 4.7 .9 2.6 0 .5 1.5'], q: [5.6, AA, '5 6.3 5 -3.3'], r: [3.8, '.5 6.3 .5 0', '.5 3.8 1.7 5.9 3.7 6.2'], s: [4.5, '4.1 5.5 2.6 6.4 .9 5.9 .7 4.4 2.2 3.4 3.9 2.6 4.1 1 2.6 0 .3 .8'],
  t: [3.8, '1.6 9 1.6 1.5 2.5 .1 3.8 .5', '.1 6.2 3.5 6.2'], u: [5.3, '.5 6.3 .5 2.4 1.1 .5 2.7 0 4.2 .8 4.8 2.4', '4.8 6.3 4.8 0'], v: [5, '.2 6.3 2.5 0! 4.8 6.3'], w: [7.6, '.2 6.3 2 0! 3.8 5.4! 5.6 0! 7.4 6.3'], x: [4.9, '.3 6.3 4.7 0', '4.6 6.3 .2 0'], y: [5, '.3 6.3 2.6 .4', '4.8 6.3 2.4 -.6 .8 -3.3'], z: [4.8, '.4 6.3 4.5 6.3! .3 0! 4.7 0'],
  A: [6.6, '3.3 10 .1 0', '3.3 10 6.5 0', '1.2 3.4 5.4 3.4'], B: [6, '.5 10 .5 0', '.5 10 3.4 9.9 4.8 8 3.8 5.7 .5 5.4! 4.2 5.1 5.6 2.8 4.2 .3 .5 0'], C: [6.6, '6.2 8.4 4.2 10 1.6 9.2 .2 5 1.6 .8 4.2 0 6.4 1.6'], D: [6.6, '.5 10 .5 0', '.5 10 4.2 9.4 6.2 5 4.2 .6 .5 0'], E: [5.4, '.5 10 .5 0! 5.2 0', '.5 10 5 10', '.5 5.3 4.3 5.3'], F: [5.2, '.5 10 .5 0', '.5 10 5.1 10', '.5 5.3 4.2 5.3'],
  G: [6.8, '6.2 8.4 4.2 10 1.6 9.2 .2 5 1.6 .8 4.2 0 6.4 1.6! 6.4 4.6! 4 4.6'], H: [6.4, '.5 10 .5 0', '5.8 10 5.8 0', '.5 5.3 5.8 5.3'], I: [1.4, '.7 10 .7 0'], J: [5, '4.3 10 4.3 2.4 2.8 0 .8 .4 .1 2'], K: [6, '.5 10 .5 0', '5.4 10 .6 4.4! 5.8 0'], L: [5, '.5 10 .5 0! 4.9 0'], M: [8, '.5 0 .9 10! 4 3.4! 7.1 10! 7.5 0'], N: [6.6, '.5 0 .5 10! 6 0! 6 10'], O: [7.2, '3.6 10 1 8.6 .2 5 1 1.4 3.6 0 6.2 1.4 7 5 6.2 8.6 3.6 10'],
  P: [5.8, '.5 10 .5 0', '.5 10 3.8 9.8 5.4 7.4 3.8 5 .5 4.7'], Q: [7.2, '3.6 10 1 8.6 .2 5 1 1.4 3.6 0 6.2 1.4 7 5 6.2 8.6 3.6 10', '4.4 2.4 7 -.6'], R: [6, '.5 10 .5 0', '.5 10 3.8 9.8 5.2 7.6 3.8 5.4 .5 5.1! 2.8 5.1! 5.8 0'], S: [5.8, '5.3 8.6 3.4 10 1.1 9.3 .7 7 2.8 5.3 5.1 3.6 5 1.2 3 0 .3 1.4'], T: [6, '.1 10 5.9 10', '3 10 3 0'], U: [6.4, '.5 10 .5 3 1.4 .7 3.2 0 5 .7 5.9 3 5.9 10'], V: [6.4, '.1 10 3.2 0! 6.3 10'], W: [9, '.1 10 2.4 0! 4.5 7.4! 6.6 0! 8.9 10'], X: [6, '.3 10 5.8 0', '5.7 10 .2 0'], Y: [6, '.1 10 3 5!', '5.9 10 3 5! 3 0'], Z: [5.8, '.3 10 5.4 10! .3 0! 5.6 0'],
  ',': [1.6, '.9 .6 .9 0 .2 -1.8'], '.': [1.4, '.7 .3 .7 0'], ':': [1.4, '.7 4.6 .7 4.3', '.7 .9 .7 .6'], ';': [1.6, '.9 4.6 .9 4.3', '.9 .6 .9 0 .2 -1.8'], '?': [4.8, '.3 7.9 1.2 9.6 2.9 10 4.5 8.8 4.4 7 2.6 5.2 2.4 3', '2.4 .5 2.4 .2'], '¿': [4.8, '2.4 6.4 2.4 6.1', '2.4 3.4 2.2 1.4 .4 -.6 .3 -2.4 1.9 -3.6 3.6 -3.2 4.5 -1.6'], '!': [1.4, '.7 10 .7 3', '.7 .5 .7 .2'], '¡': [1.4, '.7 6.4 .7 6.1', '.7 3.4 .7 -3.6'],
  '+': [5.4, '.2 4.4 5.2 4.4', '2.7 7 2.7 1.8'], '−': [5.2, '.2 4.4 5 4.4'], '-': [3.4, '.2 4 3.2 4'], '×': [4.6, '.4 6.3 4.2 2.5', '4.2 6.3 .4 2.5'], '÷': [5.4, '.2 4.4 5.2 4.4', '2.7 7.3 2.7 7', '2.7 1.8 2.7 1.5'], '=': [5.4, '.2 5.7 5.2 5.7', '.2 3.1 5.2 3.1'], '≈': [5.6, '.2 5.3 1.4 6.4 2.8 5.8 4.2 5.2 5.4 6.2', '.2 2.6 1.4 3.7 2.8 3.1 4.2 2.5 5.4 3.5'],
  '(': [2.8, '2.6 10.6 .6 7.4 .3 4.4 .8 1.2 2.6 -1.4'], ')': [2.8, '.2 10.6 2.2 7.4 2.5 4.4 2 1.2 .2 -1.4'], '/': [4.4, '4.2 10.6 .2 -1'], '°': [2.8, '1.4 10 .3 8.9 1.4 7.8 2.5 8.9 1.4 10'], '·': [1.6, '.8 4.6 .8 4.3'], '²': [3, '.2 9.4 1.4 10.4 2.5 9.4 .2 6.2! 2.8 6.2'], '³': [3, '.3 10.4 2.6 10.4! 1.3 8.7 2.6 7.6 1.4 6.1 .2 6.6'], '₂': [3.5, '.2 3 1.7 4.2 3.1 3 .2 -1.2! 3.4 -1.2'], '₃': [3.4, '.4 4.2 3 4.2! 1.5 2.1 3.1 .7 1.6 -1.3 .2 -.7'], '%': [6.8, '6 10 .8 0', '1.6 9.8 .4 8.5 1.6 7.2 2.8 8.5 1.6 9.8', '5.2 2.8 4 1.5 5.2 .2 6.4 1.5 5.2 2.8'], 'θ': [5.4, '2.7 10 1 8.4 .2 5 1 1.6 2.7 0 4.5 1.6 5.2 5 4.5 8.4 2.7 10', '.5 5 4.9 5'], '<': [5, '4.8 7 .3 4.4! 4.8 1.8'], '>': [5, '.2 7 4.7 4.4! .2 1.8'], '→': [7.4, '.2 4.4 7 4.4', '4.8 6.6 7.1 4.4! 4.8 2.2'],
};
void V; const HUECO = 1.5, ESPACIO = 3.2;
for (const [k, b, t] of [['á', 'a', '2.6 8 4 9.8'], ['é', 'e', '2.6 8 4 9.8'], ['ó', 'o', '2.6 8 4 9.8'], ['ú', 'u', '2.4 8 3.8 9.8'], ['í', 'i', '.5 8 1.7 9.8'], ['ñ', 'n', '.8 8 1.9 8.9 3.1 8.3 4.4 9.1']]) L[k] = [...L[b].slice(0, k === 'í' ? 2 : undefined), t];
L['ü'] = [...L.u, '1.7 8.8 1.7 8.5', '3.7 8.8 3.7 8.5'];

/** La curva que pasa por los puntos (Catmull-Rom), partida en las esquinas. */
function curva(p, paso) {
  const r = [p[0].slice(0, 2)]; for (let i = 0; i < p.length - 1; i++) {
    const a = p[i], b = p[i + 1], cerrada = p.length > 3 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1], q = !a[2] && (p[i - 1] || (cerrada && p[p.length - 2])) || a, w = !b[2] && (p[i + 2] || (cerrada && p[1])) || b, d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = p.length === 2 ? 1 : Math.max(1, Math.ceil(d / paso));
    const m = (k, u) => { const u2 = u * u, u3 = u2 * u; return .5 * (2 * a[k] + (b[k] - q[k]) * u + (2 * q[k] - 5 * a[k] + 4 * b[k] - w[k]) * u2 + (3 * a[k] - q[k] - 3 * b[k] + w[k]) * u3); };
    for (let j = 1; j <= n; j++) r.push([m(0, j / n), m(1, j / n)]);
  } return r;
}
const puntos = s => { const r = [], n = s.split(' '); for (let i = 0; i < n.length; i += 2) r.push([+n[i], parseFloat(n[i + 1]), n[i + 1].endsWith('!')]); return r; };
const HECHAS = {}, letra = c => HECHAS[c] || (HECHAS[c] = { ancho: L[c][0], trazos: L[c].slice(1).map(t => curva(puntos(t), .9)) });

/** Un renglón. Con `centro` o `fin`, x es su centro o su final. */
function escribe(texto, o = {}) {
  const k = (o.alto || 10) / 10, trazos = [], letras = []; let x = 0;
  for (const c of String(texto)) { if (c === ' ' || c === ' ') { x += ESPACIO; continue; } if (!L[c]) throw new Error(`La letra «${c}» todavía no tiene trazos`); const g = letra(c); letras.push({ c, i: trazos.length, x: x * k }); for (const t of g.trazos) trazos.push(t.map(([a, b]) => [(x + a) * k, b * k])); x += g.ancho + HUECO; }
  const ancho = Math.max(0, x - HUECO) * k, X = (o.x || 0) - (o.centro ? ancho / 2 : o.fin ? ancho : 0), Y = o.y || 0; for (const t of trazos) for (const p of t) { p[0] += X; p[1] += Y; } for (const l of letras) l.x += X;
  return { trazos, ancho, letras, x: X, y: Y };
}
return { escribe, curva, tiene: c => c === ' ' || !!L[c], letras: Object.keys(L) };
});

};
G["nucleo/pizarra-viva.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/*
 * La pizarra viva (docs/pizarra-viva.md): nada aparece si el compañero no lo hace. Él escribe, dibuja, arrastra, borra y pregunta;
 * esto dice en qué segundo, por dónde va la punta y dónde tiene que pararse para no tapar lo que se lee.
 *
 *   const p = PizarraViva.planear(def, S, frase, acciones, { x })     pura: la frase entera, en segundos
 *   PizarraViva.en(p, t)  →  { S, activa, punta: { x, y, aire, util, tinta } | null }      lo que hay en ese instante
 *   const d = PizarraViva.director(actor, def, { mundo, alumno, quieto })                    lo actúa con el cuerpo de nucleo/personaje.js
 *
 * def = { w, h, sitios, inicio, piezas }: centímetros, x a la derecha, y hacia arriba desde el borde de abajo. S = { V, u, c }: V son las variables del
 * dibujo (un ángulo, por dónde va el cajón), u cuánto se ve de cada pieza, de 0 a 1, y c a qué parte está mirando la cámara.
 * El único reloj es el de la voz. Aquí no hay azar ni relojes propios: pausar, repetir o saltar a la mitad da siempre lo mismo.
 */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./letra-de-mano.js') : root.LetraDeMano, n ? require('./personaje-guion.js') : root.PersonajeGuion); if (n) module.exports = api; else root.PizarraViva = api; })(typeof self !== 'undefined' ? self : this, function (Letra, Guion) {
'use strict';
const { min, max, abs, hypot, sqrt, ceil } = Math, lim = (x, a, b) => max(a, min(b, x)), mez = (a, b, u) => a + (b - a) * u, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const PI2 = Math.PI * 2, lee = (v, V) => (typeof v === 'function' ? v(V) : v), PASO = .04;

// ---------- Las piezas ----------
// texto { t, x, y, alto, tinta, tintas, letras: [desde, hasta] para una parte del renglón } · trazo { de: [[[x, y]…]…] o V => …, tinta, g, velo: de resaltador }
// imagen { svg, w, h, dx: cuánto se corre su centro, en: V => [x, y, giro] } · granos { n, en: (i, V) => [x, y, tinta] } o, con formas: { tinta: svg }, [x, y, forma, giro de 1 a 0]

/** '[o:0,6] × [h:200 N]' → { t: '0,6 × 200 N', tintas: [por letra, sin contar espacios] }: en una misma cuenta, cada cantidad con su color. */
function conTinta(s) { let t = ''; const tintas = [], suma = (x, c) => { t += x; for (const q of x) if (q !== ' ') tintas.push(c); }; let i = 0; for (const m of s.matchAll(/\[(\w):([^\]]*)\]/g)) { suma(s.slice(i, m.index), undefined); suma(m[2], m[1]); i = m.index + m[0].length; } suma(s.slice(i), undefined); return { t, tintas }; }
/** Los trazos de una pieza, tal como está el dibujo. */
function trazosDe(p, V) {
  if (p.tipo === 'texto') { if (p._l && !p._v) return p._l; const o = {}; for (const k of ['x', 'y', 'alto', 'centro', 'fin']) o[k] = lee(p[k], V); const e = Letra.escribe(lee(p.t, V), o), n = e.letras; if (p.tintas) n.forEach((q, j) => { for (let i = q.i; i < (j + 1 < n.length ? n[j + 1].i : e.trazos.length); i++) if (p.tintas[j]) e.trazos[i].tinta = p.tintas[j]; }); const l = p.letras ? e.trazos.slice(n[p.letras[0]].i, p.letras[1] < n.length ? n[p.letras[1]].i : undefined) : e.trazos; p._l = l; p._v = ['x', 'y', 't'].some(k => typeof p[k] === 'function'); return l; }
  return p.tipo === 'trazo' ? lee(p.de, V) : [];
}
function cajaDe(def, id, V) {
  const p = def.piezas[id]; let l; if (p.tipo === 'imagen') { const q = p.en(V), x = q[0] + (p.dx || 0), y = q[1]; return [x - p.w / 2, y, x + p.w / 2, y + p.h]; }
  if (p.tipo === 'granos') l = [Array.from({ length: p.n }, (_, i) => p.en(i, V)).filter(Boolean)]; else l = trazosDe(p, V); const a = [1e9, 1e9, -1e9, -1e9]; for (const t of l) for (const q of t) { a[0] = min(a[0], q[0]); a[1] = min(a[1], q[1]); a[2] = max(a[2], q[0]); a[3] = max(a[3], q[1]); } return a;
}
const junta = l => l.reduce((a, b) => [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]);

// ---------- El recorrido de la punta ----------
// Cada trazo frena al empezar y al terminar; entre uno y otro la punta se levanta un poco.
const largoDe = t => { let s = 0; for (let i = 1; i < t.length; i++) s += hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); return s; };
function ruta(trazos, salto = .45) {
  const r = []; let w = 0, a = null; trazos.forEach((t, i) => { const b = t[0]; if (a) { const d = hypot(b[0] - a[0], b[1] - a[1]); if (d > .05) { const k = d * salto + .5; r.push({ w0: w, w1: w += k, i, a, b, aire: 1, d }); } } const l = largoDe(t); r.push({ w0: w, w1: w += l + 1, i, t, l }); a = t[t.length - 1]; }); return { tramos: r, w, n: trazos.length, largo: trazos.reduce((s, t) => s + largoDe(t), 0) };
}
const alLargo = (t, s) => { for (let i = 1; i < t.length; i++) { const d = hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (s <= d || i === t.length - 1) { const u = d ? min(1, s / d) : 1; return [mez(t[i - 1][0], t[i][0], u), mez(t[i - 1][1], t[i][1], u), i]; } s -= d; } return [t[0][0], t[0][1], 0]; };
/** Dónde va la punta con u de 0 a 1: { x, y, aire, i, corte }: i trazos enteros y, del siguiente, hasta `corte` de su largo. */
function enRuta(R, u) {
  const w = lim(u, 0, 1) * R.w; let q = R.tramos[R.tramos.length - 1]; for (const s of R.tramos) if (w <= s.w1) { q = s; break; } const v = q.w1 > q.w0 ? lim((w - q.w0) / (q.w1 - q.w0), 0, 1) : 1;
  if (q.aire) { const e = suave(v); return { x: mez(q.a[0], q.b[0], e), y: mez(q.a[1], q.b[1], e), aire: Math.sin(Math.PI * v) * min(1, q.d / 14 + .16), i: q.i, corte: 0 }; }
  const e = v * .55 + suave(v) * .45, p = alLargo(q.t, e * q.l); return { x: p[0], y: p[1], aire: 0, i: q.i, corte: e };
}
/** La parte de los trazos que ya está hecha. */
function hasta(trazos, R, u) {
  if (u >= 1) return trazos; if (u <= 0) return []; const q = enRuta(R, u), r = trazos.slice(0, q.i); if (q.corte > 0) { const t = trazos[q.i], p = alLargo(t, q.corte * largoDe(t)); const c = [...t.slice(0, p[2]), [p[0], p[1]]]; if (t.tinta) c.tinta = t.tinta; r.push(c); } return r;
}
/** De un lado al otro, bajando: así se borra. Lo ancho se borra de arriba abajo, avanzando hacia su sitio: el cuerpo pasa una sola vez. */
function vaiven([x0, y0, x1, y1], ancho, hacia = 0) {
  if (hacia && x1 - x0 > 30 && y1 - y0 > ancho * 1.2) return [vaiven([y0, x0, y1, x1], ancho)[0].map(([a, b]) => [hacia > 0 ? x0 + x1 - b : b, a])];
  const h = max(.01, y1 - y0), n = max(1, Math.round((h + ancho * .3) / (ancho * .82))), a = x0 + min(ancho * .25, (x1 - x0) / 2), b = x1 - min(ancho * .25, (x1 - x0) / 2), r = []; for (let i = 0; i < n; i++) { const y = n === 1 ? (y0 + y1) / 2 : y1 - ancho * .32 - (h - ancho * .64) * i / (n - 1), p = [[a, y], [b, y]]; if (i % 2 === 0) p.reverse(); r.push(...p); } return [Letra.curva(r.map(p => [p[0], p[1], true]), 2)];
}

// ---------- La voz ----------
const plano = s => String(s).toLowerCase().normalize('NFC').replace(/[^a-z0-9áéíóúüñ ]/g, '').trim();
/** El segundo de un ancla: un número · 'a' una marca · 'fin' · 'una palabra o varias' (con '#2', la segunda vez que se dice) · [ancla, corre] */
function cuando(f, q, final) {
  if (typeof q === 'number') return q; if (Array.isArray(q)) return cuando(f, q[0], final) + q[1]; if (q === 'fin') return f.dur; if (f.cues && f.cues[q] !== undefined) return f.cues[q];
  const [s, nv] = q.split('#'), w = plano(s).split(' '), P = f.palabras || []; let v = +(nv || 1); for (let i = 0; i + w.length <= P.length; i++) if (w.every((x, j) => plano(P[i + j][0]) === x) && --v === 0) return final ? P[i + w.length - 1][2] : P[i][1]; throw new Error(`«${q}» no se dice en ${f.id}`);
}
/** Cuánto avanza la mano en cada tramo de voz: corre mientras habla y casi se detiene en las pausas. */
function compas(f, t0, t1) {
  const n = max(1, ceil((t1 - t0) / PASO)), c = [0]; for (let i = 0; i < n; i++) { const t = t0 + (i + .5) * (t1 - t0) / n, b = f.boca ? f.boca[Math.floor(t / PASO)] : '1', b2 = f.boca ? f.boca[Math.floor(t / PASO) + 3] : '1'; c.push(c[i] + (t > f.dur ? .8 : b !== '0' || (b2 && b2 !== '0') ? 1 : .34)); } const T = c[n];
  return t => { const x = lim((t - t0) / (t1 - t0 || 1), 0, 1) * n, i = min(n - 1, x | 0); return mez(c[i], c[i + 1], x - i) / T; };
}

// ---------- Las acciones ----------
/* Cada uno mueve las cosas con su genio (docs/pizarra-viva.md, «Cada compañero, a su manera»). cam: cuánto tarda en correr la pizarra, contra lo normal · mano: qué tan rápido va su trazo ·
   lleva: cómo llega lo que mueve, de 0 a 1. Bruna frena en seco; Faro sale disparado, se pasa un poquito y regresa; los demás salen y llegan suave. Todas empiezan en 0 y terminan en 1: cambia el camino, no dónde queda. */
const pasado = c => u => { const v = Math.pow(lim(u, 0, 1), 1.25) - 1; return 1 + (c + 1) * v * v * v + c * v * v; }, enSeco = u => { u = lim(u, 0, 1); return u * u * (2.25 - 1.25 * u); }, parejo = u => { u = lim(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
const MANERAS = { bruna: { cam: .86, mano: 1.06, lleva: enSeco, corre: enSeco }, faro: { cam: .74, mano: 1.24, lleva: pasado(1.3), corre: pasado(.85) }, neri: { cam: 1.06, mano: 1, lleva: suave, corre: parejo } }, LISA = { cam: 1, mano: 1, lleva: suave, corre: parejo }, manera = def => MANERAS[def.quien] || LISA;
const UTIL = { escribe: 'plumon', dibuja: 'plumon', siembra: 'plumon', resalta: 'plumon', toca: 'plumon', recorre: 'plumon', borra: 'mota', mueve: 'mano', corre: 'mano', cuenta: 'mano', enfrenta: 'palmas', enlaza: 'mano', proyecta: 'mano', encuadra: 'mano', elige: 'mano', senala: 'mano' };
const MOTA = 9;
const copia = S => { const r = { V: Object.assign({}, S.V), u: Object.assign({}, S.u) }; if (S.c) r.c = S.c; return r; };
/** Prepara una acción sobre el dibujo como está: por dónde va la punta, cuánto tarda a gusto y cómo queda todo. */
function arma(def, S, a, prisa = 1) {
  const Mn = manera(def);
  if (S.V.g && a.haz !== 'cuenta') { S = copia(S); S.V.g = ''; }      // lo que se contó deja de estar marcado apenas empieza otra cosa
  const V = S.V, P = def.piezas, h = a.haz, que = a.que, p = typeof que === 'string' ? P[que] : null; if (typeof que === 'string' && !p) throw new Error(`No hay una pieza «${que}»`);
  const r = { a, haz: h, util: UTIL[h], tinta: a.tinta || (p && lee(p.tinta, V)) || 't', S0: S, S1: copia(S) };
  if (!r.util) throw new Error(`La pizarra no sabe «${h}»`);
  if (h === 'escribe' || h === 'dibuja' || h === 'resalta' || h === 'enlaza') { const T = trazosDe(p, V); r.T = T; r.R = ruta(T, h === 'escribe' ? .5 : .32); const v = h === 'escribe' ? 52 * (p.alto || 7) / 7 : h === 'resalta' ? 58 : h === 'enlaza' ? 70 : 92; r.gusto = r.R.w / v; r.poco = r.gusto * .6; r.S1.u[que] = 1; r.pinta = (s, u) => { s.u[que] = u; }; }
  else if (h === 'siembra') { const n = p.n, d = Math.round((S.u[que] || 0) * n), al = a.al === undefined ? n : a.al, l = []; for (let i = d; i < al; i++) { const q = p.en(i, V); if (q) l.push(q.slice(0, 2)); } r.R = ruta([l.length > 1 ? l : [l[0], [l[0][0] + .1, l[0][1]]]]); r.gusto = .1 * l.length + .2; r.poco = r.gusto * .6; r.S1.u[que] = al / n; r.pinta = (s, u) => { s.u[que] = (d + (al - d) * u) / n; }; }
  else if (h === 'borra') { const l = [].concat(que).filter(i => S.u[i] > 0); r.que = l; const c = a.caja || (l.length ? junta(l.map(i => cajaDe(def, i, V))) : [0, 0, 1, 1]), z = [c[0] - 1, c[1] - 1, c[2] + 1, c[3] + 1]; r.ancho = def.magia ? max(a.ancho || 0, lim((z[3] - z[1]) * .9, 6, 15)) : a.ancho || lim((z[3] - z[1]) * .9, 6, MOTA); r.trazos = vaiven(z, r.ancho, (z[0] + z[2]) / 2 < def.sitio ? 1 : -1); r.R = ruta(r.trazos); r.gusto = max(.35, r.R.w / 150); r.poco = r.gusto * .6; for (const i of l) r.S1.u[i] = 0; for (const [k, v] of Object.entries(a.luego || {})) r.S1.V[k] = v; r.pinta = () => {}; }
  else if (h === 'toca') { const q = lee(a.p, V) || (c => [(c[0] + c[2]) / 2, c[1] - 1])(cajaDe(def, que, V)); r.punta = () => ({ x: q[0], y: q[1], aire: 0 }); r.xs = [q]; r.gusto = a.dura || .5; r.poco = .3; r.pinta = () => {}; }
  // De una a cuatro cosas a la vez, cada una con la mano que le queda más cerca. Solo la hace quien trabaja de lejos (nucleo/pizarra-magica.js).
  else if (h === 'senala') { const l = lee(a.p, V).map(q => q.slice(0, 2)), m = [0, 1].map(i => l.reduce((s, q) => s + q[i], 0) / l.length); r.xs = l; r.gusto = a.dura || .8 + .2 * l.length; r.poco = r.gusto * .6; r.punta = () => ({ x: m[0], y: m[1], aire: 0, varias: l }); r.pinta = () => {}; }
  else if (h === 'recorre') { const t = [Letra.curva(lee(a.camino, V).map(q => [q[0], q[1]]), 2)]; r.R = ruta(t); r.gusto = r.R.w / 45; r.poco = r.R.w / 90; r.aire = .22; r.pinta = () => {}; }
  else if (h === 'mueve') { const de = {}, a1 = a.V; for (const k in a1) de[k] = V[k]; const en = u => Object.assign({}, V, Object.fromEntries(Object.keys(a1).map(k => [k, mez(de[k], a1[k], u)]))); r.punta = u => { const W = en(Mn.lleva(u)), q = lee(a.agarra, W); return Object.assign({ x: q[0], y: q[1], aire: 0 }, a.con ? { varias: [q, ...lee(a.con, W)] } : {}, a.gira || a.dos ? { gira: a.gira, dos: a.dos, u: Mn.lleva(u), vuelta: a.vuelta || 180, desde: a.desde } : {}); }; r.xs = Array.from({ length: 13 }, (_, i) => a.agarra(en(i / 12))); let l = 0; for (let i = 1; i < 13; i++) l += hypot(r.xs[i][0] - r.xs[i - 1][0], r.xs[i][1] - r.xs[i - 1][1]); r.gusto = a.dura || max(.5, l / 42); r.poco = a.dura ? a.dura * .75 : r.gusto * .6; Object.assign(r.S1.V, a1); Object.assign(r.S1.u, a.luego); r.pinta = (s, u) => { Object.assign(s.V, en(Mn.lleva(u))); }; }
  else if (h === 'corre') { r.gusto = r.poco = a.dura; r.fijo = true; const q = a.agarra ? lee(a.agarra, V) : null; r.punta = u => (q ? { x: q[0], y: q[1], aire: lim(u * a.dura / .16, 0, 1) } : null); r.xs = q ? [q] : []; Object.assign(r.S1.V, a.V(a.dura)); Object.assign(r.S1.u, a.luego); r.pinta = (s, u) => { Object.assign(s.V, a.V(u * a.dura)); }; }
  // Cuenta con la mano: un toque por cada punto de `p`, y con cada uno sube el número. que: la pieza que lo muestra · va: su variable · g: el grupo que se está contando (V.g) y por cuál va (V.k) · desde: cuántos ya estaban contados.
  else if (h === 'cuenta') { const d0 = a.desde || 0, l = lee(a.p, V).slice(d0), n = l.length, van = u => d0 + Math.floor(lim(u, 0, 1) * n + .5); r.xs = l; r.gusto = n * (a.cada || .46); r.poco = r.gusto * .7; r.punta = u => { const x = lim(u, 0, 1) * n, i = min(n - 1, x | 0), v = min(1, x - i), e = suave(v * 2), p = l[max(0, i - 1)], q = l[i]; return { x: mez(p[0], q[0], e), y: mez(p[1], q[1], e), aire: v < .5 ? (i ? .7 * Math.sin(PI2 * v) : .7 * (1 - e)) : 0, golpe: v < .5 ? -1 : v * 2 - 1, n: i }; }; const deja = (s, c) => { s.V.g = a.g || que; s.V.k = c; if (c) { s.V[a.va] = c; s.u[que] = 1; } }; deja(r.S1, d0 + n); r.pinta = (s, u) => deja(s, van(u)); }
  // Enfrenta las palmas: compara dos lados. a y b: dónde está cada uno · dif: + si pesa más el primero, 0 si son iguales.
  else if (h === 'enfrenta') { const m = [(a.a[0] + a.b[0]) / 2, (a.a[1] + a.b[1]) / 2]; r.xs = [m]; r.gusto = a.dura || 1.3; r.poco = r.gusto * .75; r.punta = u => ({ x: m[0], y: m[1], aire: 0, a: a.a, b: a.b, dif: Math.sign(a.dif || 0), v: u }); r.pinta = () => {}; }
  // Proyecta un punto sobre los dos ejes, a la vez. que: [la línea que va de costado, la que baja o sube] · x, y: a dónde llega cada una.
  else if (h === 'proyecta') { const q = lee(a.p, V), z = [lee(a.x, V), lee(a.y, V)]; r.xs = [q]; r.gusto = a.dura || 1.7; r.poco = r.gusto * .75; r.punta = u => ({ x: q[0], y: q[1], aire: 0, proy: z, v: u }); for (const k of que) r.S1.u[k] = 1; r.pinta = (s, u) => { for (const k of que) s.u[k] = suave(lim((u - .25) / .55, 0, 1)); }; }
  // Encuadra con las dos manos: se abren desde el centro hasta las esquinas. que: las mitades del marco · p: el centro.
  else if (h === 'encuadra') { const q = lee(a.p, V); r.xs = [q]; r.gusto = a.dura || 1.5; r.poco = r.gusto * .75; r.punta = u => ({ x: q[0], y: q[1], aire: 0, marco: 1, v: u }); for (const k of que) r.S1.u[k] = 1; r.pinta = (s, u) => { for (const k of que) s.u[k] = suave(lim((u - .3) / .5, 0, 1)); }; }
  // Elige entre dos caminos, uno en cada palma. a y b: dónde está cada uno · fuera: 'a' o 'b', el que se descarta (sin él, solo los muestra) · que: lo que lo tacha.
  else if (h === 'elige') { const m = a.fuera ? a[a.fuera] : [(a.a[0] + a.b[0]) / 2, (a.a[1] + a.b[1]) / 2]; r.xs = [m]; r.gusto = a.dura || (a.fuera ? 1.9 : 1.6); r.poco = r.gusto * .75; r.punta = u => ({ x: m[0], y: m[1], aire: 0, elige: a, v: u }); for (const k of que || []) r.S1.u[k] = 1; r.pinta = (s, u) => { for (const k of que || []) s.u[k] = suave(lim((u - .6) / .35, 0, 1)); }; }
  if (Mn.mano !== 1 && r.R && !r.fijo) { r.gusto /= Mn.mano; r.poco /= Mn.mano; }
  if (a.rapidez) { r.gusto /= a.rapidez; r.poco /= a.rapidez; }
  if (h === 'borra' && !def.magia) { const x = r.trazos.flat().map(q => q[0]), z = (max(...x) - min(...x) - 40) / 80; r.poco = max(r.poco, z); r.gusto = max(r.gusto, z); }   // lo muy ancho se borra caminando, y nadie camina más rápido que esto
  if (prisa > 1 && !r.fijo) { const k = h === 'mueve' || h === 'toca' ? Math.sqrt(prisa) : prisa; r.gusto /= k; r.poco /= k; }
  if (r.R) { const R = r.R, ai = r.aire || 0; r.punta = u => { const q = enRuta(R, u), o = { x: q.x, y: q.y, aire: max(ai, q.aire) }, c = r.T && r.T[q.i] && r.T[q.i].tinta; if (c) o.tinta = c; return o; }; r.xs = Array.from({ length: 17 }, (_, i) => { const q = enRuta(R, i / 16); return [q.x, q.y]; }); }
  return r;
}

// ---------- Dónde se pone ----------
// Vuela: su sitio es un punto cualquiera alrededor de lo que hace, y puede echarse en el aire. Una pose es [x, y, giro]: dónde queda su hombro, en centímetros de la pizarra,
// y cuánto se ladea (en radianes; con + los pies van hacia la derecha). Se elige la que deja ver más: primero lo escrito, después el dibujo, y después el viaje más corto.
const TAM = .8, CUERPO = { hombro: 69 * TAM - 22, cadera: 33 * TAM, brazo: { plumon: 56 * TAM, mota: 48 * TAM, mano: 46 * TAM }, fondo: 8 * TAM, suelo: -22 };
const DEPIE = x => [x, CUERPO.hombro, 0], enPiso = q => q[1] <= CUERPO.hombro + .5 && !q[2], alcance = (util = 'plumon') => .9 * sqrt(CUERPO.brazo[util] ** 2 - CUERPO.fondo ** 2);
const viaje = (a, b) => hypot(a[0] - b[0], a[1] - b[1], (a[2] - b[2]) * 40), tarda = d => (d < 3 ? 0 : .3 + .0078 * d);
/** Su silueta sobre la pizarra, vista desde donde mira el alumno: cabeza, tronco, cadera y piernas, en círculos. */
const OJO = [130, 78], LEJOS = 1.08; function silueta([x, y, r]) { const T = TAM, a = r * .4, l = [[x - Math.sin(a) * 26 * T, y + Math.cos(a) * 26 * T, 20 * T]], s = Math.sin(r), c = Math.cos(r); for (const [d, w] of [[7, 13], [22, 13], [36, 11], [50, 8]]) l.push([x + s * d * T, y - c * d * T, w * T]); return l.map(([a, b, w]) => [OJO[0] + (a - OJO[0]) * LEJOS, OJO[1] + (b - OJO[1]) * LEJOS, w * LEJOS]); }
/** Cuánto le queda detrás: puntos [x, y, área]. */
function tapado(pts, pose) { const l = silueta(pose); let s = 0, a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y, w] of l) { a = min(a, x - w); b = min(b, y - w); c = max(c, x + w); d = max(d, y + w); } for (const q of pts) { if (q[0] < a || q[0] > c || q[1] < b || q[1] > d) continue; for (const [x, y, w] of l) if ((q[0] - x) ** 2 + (q[1] - y) ** 2 < w * w) { s += q[2]; break; } } return s; }
/** Una caja de letras hecha puntos, cada uno con su pedacito de área. */
const enPuntos = ([a, b, c, d]) => { const n = max(1, Math.round((c - a) / 3.5)), m = max(1, Math.round((d - b) / 3.5)), w = (c - a) * (d - b) / n / m, r = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) r.push([a + (c - a) * (i + .5) / n, b + (d - b) * (j + .5) / m, w]); return r; };
const escrito = (def, S) => Object.keys(def.piezas).filter(k => S.u[k] > 0 && /^(texto|granos)$/.test(def.piezas[k].tipo)).map(k => cajaDe(def, k, S.V)).filter(c => c[2] >= c[0]);
/** Lo que hay que dejar ver: las letras enteras y, con menos peso, las líneas del dibujo. `menos`: las piezas que se están borrando. */
function porVer(def, S, menos = []) {
  const r = []; for (const k in def.piezas) { const p = def.piezas[k]; if (!(S.u[k] > 0) || p.velo || menos.includes(k)) continue; if (p.tipo === 'texto' || p.tipo === 'granos') { const c = cajaDe(def, k, S.V); if (c[2] >= c[0]) r.push(...enPuntos(p.tipo === 'granos' ? [c[0] - 2, c[1] - 2, c[2] + 2, c[3] + 2] : c)); } else if (p.tipo === 'trazo') for (const t of trazosDe(p, S.V)) { let d = 0; for (let i = 1; i < t.length; i++) { const l = hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]), n = max(1, Math.round(l / 4)); d = l / n; for (let j = 0; j < n; j++) r.push([mez(t[i - 1][0], t[i][0], (j + .5) / n), mez(t[i - 1][1], t[i][1], (j + .5) / n), d * 1.6]); } } } return r;
}
const TAPA = 25;           // más que esto, en centímetros cuadrados, y se corre a un lado apenas deja de escribir
const GIROS = [0, .5, -.5, 1, -1, 1.35, -1.35], CABEN = 104, bajo = r => CUERPO.suelo + 7 + 50 * TAM * Math.cos(r);       // qué tan abajo puede tener el hombro sin meterse en el piso
const asomado = (pose, w) => { if (!w) return 0; const [x, y, r] = silueta(pose)[0], f = max(0, w[0] - x, x - w[2], w[1] - y, y - w[3]); return min(1, f / r); };
/** Dónde espera sin tapar: donde está, si no estorba, o el hueco más a mano. */
function aparte(def, S, pose, w) {
  const l = porVer(def, S), cuesta = q => tapado(l, q) + .3 * viaje(q, pose) + 45 * asomado(q, w); let m = pose, v = cuesta(pose) - 12; const [a, b] = w ? [max(-6, w[0]), min(250, w[2] + 24)] : [-6, 250];
  for (let x = a; x <= b; x += 12) for (const y of [CUERPO.hombro + 7, 56, 72, 88]) { const q = [x, y, 0], z = cuesta(q); if (z < v) { v = z; m = q; } } return m;
}
/** Desde dónde hace una cosa. → { st: [[u, pose]…], lado }: un solo sitio, o varios si es tan larga que la va siguiendo por el aire. lado: 'I' si queda a la derecha de la punta. */
function paradas(r, X, def, lado, w, sig) {
  const R = alcance(r.util), P = r.xs, x0 = min(...P.map(q => q[0])), x1 = max(...P.map(q => q[0])), y0 = min(...P.map(q => q[1])), y1 = max(...P.map(q => q[1])), n = P.length, fijo = hypot(x1 - x0, y1 - y0) < R * .8;
  const k = fijo ? 1 : lim(ceil(hypot(x1 - x0, y1 - y0) / (R * .8)), 2, 6), c = fijo ? [[(x0 + x1) / 2, (y0 + y1) / 2]] : Array.from({ length: k }, (_, i) => { const l = P.slice(Math.floor(i * n / k), ceil((i + 1) * n / k)); return [l.reduce((s, q) => s + q[0], 0) / l.length, l.reduce((s, q) => s + q[1], 0) / l.length]; });
  const hecho = porVer(def, r.S0, r.haz === 'borra' ? r.que : []), propio = r.haz === 'escribe' || r.haz === 'dibuja' ? porVer(def, { V: r.S0.V, u: { [r.a.que]: 1 } }) : [], final = hecho.concat(propio), m = r.haz === 'escribe' ? propio.length : 0;
  let mejor = null, v = 1e9; for (let a = 0; a < 24; a++) for (const f of [.62, .82, 1]) { const t = a * Math.PI / 12, dx = Math.cos(t) * R * f, dy = Math.sin(t) * R * f; for (const g of GIROS) {
    if (g * dx < -4) continue; const l = abs(g) > .4 ? (g > 0 ? 'I' : 'D') : dx >= 0 ? 'I' : 'D', de = l === 'I' ? 1 : -1; if (de * (dx * Math.cos(g) + dy * Math.sin(g)) < -.1 * R) continue;      // la punta le queda por delante, no a la espalda
    { const h = g * .4, c = (dx * Math.sin(h) - dy * Math.cos(h)) / hypot(dx, dy); if (c > .66) continue; }      // si la punta le queda encima de la cabeza, no se ve ni la mano ni la cara
    const st = c.map(q => [q[0] + dx, q[1] + dy, g]); if (st.some(q => q[1] < bajo(g) || q[1] > CABEN || q[0] < -26 || q[0] > 262)) continue;
    // Llega a todo, y no se tapa la punta con el cuerpo.
    let mal = false; for (let i = 0; i < n && !mal; i++) { const q = st[min(k - 1, Math.floor(i * k / n))], d = hypot(P[i][0] - q[0], P[i][1] - q[1]); if (d > R * (fijo ? 1 : r.haz === 'borra' ? 1.35 : 1.12) || d < (r.haz === 'borra' && !fijo ? 7 : 11)) mal = true; else if (!(i % 3)) for (const [x, y, z] of silueta(q)) if (hypot(P[i][0] - x, P[i][1] - y) < (r.haz === 'borra' && !fijo ? z * .7 : z + 3)) { mal = true; break; } } if (mal) continue;
    let s = .8 * tapado(final, st[k - 1]) + .4 * tapado(hecho, st[0]) + (m ? .4 * tapado(propio.slice(0, m >> 1), st[0]) : 0); if (k > 2) s += .4 * tapado(hecho, st[k >> 1]);
    // Si desde ahí también alcanza lo que sigue, mejor: así no anda de un lado a otro.
    if (sig) { const z = st[k - 1]; let ya = 0; for (const q of sig.xs) { const d = hypot(q[0] - z[0], q[1] - z[1]); if (d < R && d > 13) ya++; } s -= 34 * ya / sig.xs.length; }
    s += .22 * tapado(hecho, [(st[0][0] + X[0]) / 2, (st[0][1] + X[1]) / 2, (g + X[2]) / 2]);      // y mejor si de camino no pasa por delante
    s += .5 * viaje(st[0], X) + (l === lado ? 0 : 34) + 9 * abs(g) + 62 * asomado(st[0], w) + (abs(dx) < 9 ? 12 : 0) + max(0, dy - 22) * .5; if (s < v) { v = s; mejor = { st: st.map((q, i) => [i ? (i + .1) / k : 0, q]), lado: l }; } } }
  if (mejor) return mejor; const s = lado === 'I' ? 1 : -1; return { st: c.map((q, i) => [i / k, [q[0] + s * R * .8, lim(q[1], bajo(0), CABEN), 0]]), lado };
}

// ---------- La cámara ----------
// { haz: 'camara', a: 'todo' | [x0, y0, x1, y1] | { pc: …, cel: … }, en, dura }: acerca la vista a una parte de la pizarra. No ocupa la mano: va mientras
// él habla o escribe. Sale medio segundo antes de la palabra que la llama, cuando ya terminó lo anterior, y lo que se escribe ahí espera a que haya llegado casi del todo.
const ACERCA = 1.25, mismo = (a, b) => JSON.stringify(a || 'todo') === JSON.stringify(b || 'todo');
/** { de, a, u }: entre qué dos vistas está en el segundo t. */
function camara(P, t, quieto) { let c = null; for (const q of P.cam) if (t >= q.t) c = q; if (!c) return { de: P.S0.c || 'todo', a: P.S0.c || 'todo', u: 1 }; const u = quieto ? 1 : lim((t - c.t) / c.dura, 0, 1), e = manera(P.def).corre(u); return { de: c.de, a: c.a, u: e, r: u }; }

/** Lo que deja ver la cámara, en centímetros de la pizarra. En PC la escena mide 1,83 a 1; en celular es casi cuadrada y «todo» es la mitad donde se trabaja (x). */
function ventana(c, vista, x = 0) { const cel = vista === 'cel', a = cel ? 150 / 156 : 2464 / 1344, z = (c && !Array.isArray(c) && typeof c === 'object' ? c[cel ? 'cel' : 'pc'] || c.pc : c) || 'todo'; if (z === 'todo') return cel ? (x < 146 ? [-4, -29, 146, 131] : [148, -29, 298, 131]) : [-18, -35, 298, 137]; const w = max(z[2] - z[0], (z[3] - z[1]) * a), h = w / a, m = lim((z[0] + z[2] - w) / 2, -18, 298 - w), n = lim((z[1] + z[3] - h) / 2, -35, 137 - h); return [m, n, m + w, n + h]; }

// ---------- El plan de una frase ----------
const PRISAS = [1, 1.2, 1.45, 1.75, 2.1, 2.5], JUNTAS = .5, MUDA = 3.6;           // cuánto puede apurar, y cuánto puede durar la mano sola: después de la voz, o en una frase sin voz
const VUELVE = 1.8;           // si no tiene nada que hacer por más de esto, vuelve a su sitio y le habla al alumno
const vuela = (a, b) => (a ? lim(.14 + hypot(a.x - b.x, a.y - b.y) / 150, .16, .75) : .34);
/** acciones: [{ haz, que, en, hasta, … }] en el orden en que se hacen, o S => […] si dependen de cómo quedó la pizarra (lo que respondió el alumno). op.p: su pose; op.vista: 'pc' o 'cel', para saber qué deja ver la cámara. */
function planear(def, S0, f, acciones = [], op = {}) {
  if (typeof acciones === 'function') acciones = acciones(S0);
  // De lejos no hay que viajar: si a la mano le va a faltar después de la voz, apura el trazo en toda la frase, lo justo para terminar juntas.
  if (def.magia && op.prisa === undefined) { let m = null; for (const prisa of PRISAS) { const p = planear(def, S0, f, acciones, Object.assign({}, op, { prisa })); p.prisa = prisa; if (!m || p.dur < m.dur - .05) m = p; if (p.dur - (f.dur || 0) <= (f.dur ? JUNTAS : MUDA)) break; } return m; }
  const prisa = op.prisa || 1;
  // Con `def.magia` él no viaja: trabaja de lejos (nucleo/pizarra-magica.js). La izquierda mueve la pizarra y las cosas; la derecha escribe.
  const magia = !!def.magia; let izq = 0, zona = S0.c;
  let S = S0, fin = 0, X = op.p || DEPIE(op.x === undefined ? def.sitios[1][1] : op.x), hace = !!op.hace, lado = op.lado || 'I', antes = null, mitad = 0; const l = [], pasos = [], cam = [], ve = (t, x) => { let c = S0.c; for (const q of cam) if (q.t < t + .6) c = q.a; return ventana(c, op.vista, x); };
  const va = (t, q, mas) => { pasos.push(Object.assign({ t, p: q, x: q[0], hace: true, lado, dur: tarda(viaje(q, X)) }, mas)); X = q; };
  // Primero se arma todo, porque para elegir dónde ponerse mira también lo que viene.
  const arm = []; { let Q = S0; for (const a of acciones) if (a.haz !== 'camara') { const q = arma(def, Q, a, prisa); arm.push(q); Q = q.S1; } } let ia = 0;
  for (const a of acciones) {
    if (a.haz === 'camara' && magia) { const u = cam[cam.length - 1], de = zona, cel = op.vista === 'cel', cual = c => JSON.stringify((c && !Array.isArray(c) && typeof c === 'object' ? c[cel ? 'cel' : 'pc'] || c.pc : c) || 'todo'); zona = a.a; if (cual(de) === cual(a.a)) continue; const dura = (a.dura || ACERCA) * manera(def).cam * (prisa > 1.3 ? .84 : 1); cam.push({ t: max(.5, u ? u.t + u.dura + .45 : 0, l.length ? fin - .1 : 0, izq ? izq + .3 : 0, a.en === undefined ? fin + .1 : cuando(f, a.en) - .5), dura, de, a: a.a }); continue; }
    if (a.haz === 'camara') { const u = cam[cam.length - 1], de = u ? u.a : S0.c || 'todo', dura = a.dura || ACERCA; if (!mismo(de, a.a)) cam.push({ t: max(u ? u.t + u.dura : 0, l.length ? fin - .15 : 0, a.en === undefined ? fin : cuando(f, a.en) - .5), dura, de, a: a.a }); continue; }
    const r = arm[ia++], sig = arm[ia], p0 = r.punta(0), x = r.xs.length ? r.xs.reduce((s, q) => s + q[0], 0) / r.xs.length : mitad; let t0 = a.en === undefined ? (l.length ? fin + .02 : 0) : cuando(f, a.en); mitad = x;
    const pa = r.xs.length && !magia ? paradas(r, X, def, lado, ve(max(fin, t0), x), sig && sig.xs.length ? sig : null) : { st: [], lado }, st = pa.st; if (st.length === 1 && hace && viaje(st[0][1], X) < 7) st[0][1] = X; const d = st.length ? tarda(viaje(st[0][1], X)) + (enPiso(X) ? .2 : 0) : 0; r.lado = pa.lado;
    if (magia && r.util !== 'plumon') { const c = cam[cam.length - 1]; if (c) t0 = max(t0, c.t + c.dura + .3); }
    if (p0) t0 = max(t0, fin + max(vuela(antes, p0) / Math.sqrt(prisa), d * (d > .6 ? .94 : .8))); else t0 = max(t0, fin); { const c = cam[cam.length - 1]; if (c && c.t <= t0 + .4) t0 = max(t0, c.t + c.dura * (magia ? .84 : .6)); }
    const tarde = a.en === undefined ? 0 : max(0, t0 - cuando(f, a.en) - .3); let t1 = a.hasta === undefined ? t0 + max(r.poco, r.gusto - tarde) : max(t0 + r.poco, min(cuando(f, a.hasta, true), t0 + r.gusto * (a.lento || 2.2))); if (r.fijo) t1 = t0 + r.gusto;
    r.t0 = t0; r.t1 = t1; r.p = st.length ? st[st.length - 1][1] : null; r.x = r.p && r.p[0]; r.u = r.fijo || /^(mueve|cuenta|enfrenta|proyecta|encuadra|elige|senala)$/.test(r.haz) ? t => lim((t - t0) / (t1 - t0), 0, 1) : compas(f, t0, t1);
    // Si hubo un buen rato libre, en medio se aparta para que se lea.
    if (!magia && l.length && (t0 - fin > VUELVE + .5 || t0 - fin > 1.2 && tapado(porVer(def, S), X) > TAPA)) { const q = aparte(def, S, X, ve(fin, x)); if (viaje(q, X) > 6) va(fin + .15, q, { hace: false }); hace = false; }
    lado = r.lado; const en1 = u => { let t = t0; while (t < t1 && r.u(t) < u) t += .04; return t; };
    if (st.length && (viaje(st[0][1], X) > 1 || !hace)) { const D = tarda(viaje(st[0][1], X)) + (enPiso(X) ? .2 : 0); va(max(l.length ? fin : 0, t0 - D * 1.02), st[0][1], { dur: D }); hace = true; }
    if (st.length > 1) { va(max(t0, pasos.length ? pasos[pasos.length - 1].t + pasos[pasos.length - 1].dur : 0), st[st.length - 1][1], { riel: { r, st }, dur: t1 - t0 }); }
    l.push(r); fin = t1; if (r.util !== 'plumon') izq = t1; S = r.S1; antes = r.haz === 'corre' ? null : r.punta(1); void en1;
  }
  const zu = cam[cam.length - 1]; if (zu || magia && zona !== S0.c) { S = copia(S); S.c = magia ? zona : zu.a; }
  const dur = max(f.dur || 0, fin + (l.length ? .12 : 0), zu ? zu.t + zu.dura : 0); if (!magia && l.length && (dur - fin > VUELVE || tapado(porVer(def, S), X) > TAPA)) { const q = aparte(def, S, X, ve(dur, mitad)); if (viaje(q, X) > 6) va(fin + .12, q, { hace: false }); }
  return { f, l, pasos, cam, dur, S0, S1: S, fin, def, lado, p0: op.p || DEPIE(op.x === undefined ? def.sitios[1][1] : op.x), p1: X, mitad };
}
/** Por dónde va el cuerpo cuando sigue una cosa larga. */
function enRiel({ r, st }, t) { const u = r.u(t), n = st.length; let i = 0; const c = j => (j + .5) / n; if (u <= c(0)) return st[0][1]; while (i < n - 1 && u > c(i + 1)) i++; if (i >= n - 1) return st[n - 1][1]; const v = (u - c(i)) / (c(i + 1) - c(i)), a = st[i][1], b = st[i + 1][1]; return [mez(a[0], b[0], v), mez(a[1], b[1], v), mez(a[2], b[2], v)]; }
/** Su pose en el segundo t, a grandes rasgos: la que cuidan las pruebas. */
function donde(P, t) { let x = P.p0; for (let k = 0; k < P.pasos.length && P.pasos[k].t <= t; k++) { const q = P.pasos[k], s = P.pasos[k + 1], z = s && s.t <= t ? s.t : t; if (q.riel) x = enRiel(q.riel, z); else { const u = lim((z - q.t) / max(.01, q.dur), 0, 1), e = u * u * u * (u * (u * 6 - 15) + 10); x = x.map((v, i) => mez(v, q.p[i], e)); } } return x; }
/** Todo lo que hay en el segundo t. Con `quieto`, cada cosa aparece entera y la mano ya está en su final. */
function en(P, t, quieto) {
  let k = -1; while (k + 1 < P.l.length && P.l[k + 1].t0 <= t) k++; const r = P.l[k], sig = P.l[k + 1];
  if (!r) return { S: P.S0, activa: null, punta: sig && !quieto ? llegando(null, sig, t) : null, k };
  if (quieto) return { S: r.S1, activa: null, punta: r.haz === 'corre' ? null : Object.assign({ util: r.util, tinta: r.tinta, haz: r.haz, lado: r.lado }, r.punta(1)), k, hecha: r };
  if (t < r.t1) { const u = r.u(t), S = copia(r.S0); r.pinta(S, u); const p = r.punta(u); return { S, activa: r, u, punta: p && (r.haz !== 'corre' || p.aire < 1) ? Object.assign({ util: r.util, tinta: r.tinta, haz: r.haz, lado: r.lado }, p) : null, k }; }
  return { S: r.S1, activa: null, punta: llegando(r.haz === 'corre' ? null : r, sig, t), k, hecha: r };
}
// Entre una cosa y la otra la mano va por el aire; si falta mucho o queda lejos, la baja y camina.
function llegando(r, s, t) {
  const b = s && s.punta(0), a = r && r.punta(1), cual = q => { const z = (q === r ? a : b), o = { util: q.util, tinta: q.tinta, haz: q.haz, lado: q.lado }; if (z && z.varias) o.varias = z.varias; return o; };
  if (a && b && s.t0 - r.t1 < VUELVE + .5 && hypot(a.x - b.x, a.y - b.y) < 44 && r.lado === s.lado) { const d = vuela(a, b), i = max(r.t1, s.t0 - d - .05), u = lim((t - i) / (s.t0 - i || 1), 0, 1), e = suave(u); return Object.assign({ x: mez(a.x, b.x, e), y: mez(a.y, b.y, e), aire: max(mez(a.aire, b.aire, u), min(1, Math.sin(Math.PI * u) * lim(hypot(a.x - b.x, a.y - b.y) / 16, .25, 1) + (t < i ? .18 * suave((t - r.t1) / .15) : 0))) }, cual(u < .5 ? r : s)); }
  if (b && s.t0 - t < .42) { const u = suave(1 - (s.t0 - t) / .42); return Object.assign({ x: b.x, y: b.y, aire: max(b.aire, 1 - u) }, cual(s)); }
  if (a && t - r.t1 < .2) return Object.assign({ x: a.x, y: a.y, aire: max(a.aire, suave((t - r.t1) / .2)) }, cual(r)); return null;
}

// ---------- El cuerpo ----------
const G = Math.PI / 180, FRENTE = -14, PERFIL = -57;
/* Une el plan con el actor. op: { mundo(x, y, z) → [X, Y, Z] del salón, alumno(), quieto(), z: a cuánto de la pizarra se para }
   Devuelve en cada cuadro lo mismo que en(): la página pinta con eso la pizarra, y con `util` pone lo que lleva en la mano. */
function director(actor, def, op = {}) {
  const quieto = () => !!op.quieto && !!op.quieto(), mundo = op.mundo, Z = op.z === undefined ? .25 : op.z;
  let P = null, S = op.S || { V: Object.assign({}, def.inicio), u: {} }, k = 0, antes = 0, X = DEPIE(def.sitios[1][1]), hace = false, cola = [], kg = 0, fijo = false, viendo = '', util = null, cual = -2, lado = 'I', riel = null;
  const vista = () => (op.vista ? op.vista() : 'pc'), CAD = .33;
  // De perfil, pero siempre con la cara a la vista de quien mira, esté donde esté. Con los pies en el piso si la pose es la de estar parado.
  const sitio = (q, h) => { const o = op.alumno(), r = q[2], s = mundo(q[0], q[1], Z), g = h ? (lado === 'D' ? -PERFIL : PERFIL) * G + .7 * Math.atan2(o[0] - s[0], o[2]) : (q[0] < 118 ? -FRENTE : FRENTE) * G, y = s[1] - CAD * Math.cos(r) - (.69 - CAD); return { x: s[0] + CAD * Math.sin(r), y: max(0, y), z: s[2], g, r }; };
  /** Dónde está de verdad, aunque todavía vaya en camino. */
  const aqui = () => { const l = actor.lugar, o = mundo(0, 0, 0), e = mundo(1, 0, 0)[0] - o[0], p = [(l.x - CAD * Math.sin(l.r) - o[0]) / e, (l.y + .69 - CAD + CAD * Math.cos(l.r) - o[1]) / e, l.r]; return viaje(p, X) < 6 ? X : p; };
  const ponte = (p, h, ya, dura, l) => { if (typeof p === 'number') p = DEPIE(p); if (l) lado = l; const d = sitio(p, h), piso = enPiso(p); riel = null; if (ya) actor.poner(d.x, d.z, d.g, piso ? 0 : d.y, d.r); else actor.vuela(d, { dura: dura || max(.35, tarda(viaje(p, X))) }); X = p; hace = h; };
  const mira = (a, x, y) => { if (a === 'alumno') { if (viendo !== a) actor.mirar(op.alumno()); } else actor.mirar(mundo(x, y, Z + .2)); viendo = a; };   // hacia la punta, sin darle la espalda al alumno
  const suelta = () => { if (fijo) { fijo = false; actor.soltar(); } };
  /** El brazo llega con lo que lleva en la mano: la punta queda justo donde nace el trazo. */
  function brazo(p) {
    if (!p) { actor.toca('I', null); actor.toca('D', null); actor.postura(null); util = null; return; } const M = p.lado || 'I'; actor.toca(M === 'I' ? 'D' : 'I', null); lado = M;
    const T = mundo(p.x, p.y, .012 + p.aire * .06), l = actor.lugar, h0 = actor.info.hombro[M], C = Math.cos(l.g), s = Math.sin(l.g), h = [l.x + h0[0] * C + h0[2] * s, h0[1], l.z - h0[0] * s + h0[2] * C], D = [h[0] - T[0], h[1] - T[1], h[2] - T[2]], d = hypot(...D) || 1, al = T[1] - h[1] + .69;      // a qué altura le queda, como si estuviera parado
    // El plumón se toma como para escribir: la cola asoma por encima de la mano, y por debajo si el trazo queda muy alto. La mota y las cosas, con la palma.
    const lap = p.util === 'plumon', sube = mez(.6, -.5, lim((al - .66) / .32, 0, 1)), eje = lap ? [D[0] / d * .8, sube, D[2] / d * .5 + .42] : [D[0] / d, D[1] / d, D[2] / d + .25], n = hypot(...eje), g = eje.map((x, i) => T[i] + x / n * (lap ? .145 : p.util === 'mota' ? .045 : .02)), r = [h[0] - g[0], h[1] - g[1], h[2] - g[2]], m = hypot(...r) || 1, W = g.map((x, i) => x + r[i] / m * (lap ? .085 : .075)); W[2] = max(.05, W[2]);
    actor.toca(M, W, lap ? 1 : p.util === 'mota' ? .55 : p.aire > .3 ? .2 : .45); const falta = lim((hypot(W[0] - h[0], W[1] - h[1], W[2] - h[2]) - .24) / .1, 0, 1.3), alto = lim((al - .86) / .2, 0, 1), bajo = lim((.52 - al) / .2, 0, 1), echa = 1 - lim(abs(l.r || 0) / .8, 0, 1);
    actor.postura({ cz: .03 * falta, ci: (6 * falta - 3 * alto + 5 * bajo) * echa, hi: (-5 * falta - 4 * bajo) * echa, est: .02 * alto, pi: 2 * bajo * echa }); util = { T, W, tinta: p.tinta, que: p.util, aire: p.aire, lado: M };
  }
  function empieza(plan) { // un plan ya hecho
    P = plan; k = 0; kg = 0; antes = 0; const f = P.f, c = (Guion.CARAS[f.cara] || Guion.CARAS.calma); actor.expresion(c[0]);
    // Las manos que acompañan solo salen cuando no está haciendo nada en la pizarra.
    const libre = (t, h) => !P.l.some(r => t < r.t1 + .5 && t + h > r.t0 - .7); fijo = false; actor.soltar(); cual = -2; cola = f.boca ? Guion.plan(f, []).filter(a => a.haz === 'gesto' && libre(a.t, 1.2)) : []; if (!f.mudo) mira('alumno');
  }
  return {
    get S() { return S; }, set S(v) { S = v; }, get x() { return X[0]; }, get pose() { return X; }, get plan() { return P; }, get util() { return util; }, get lado() { return lado; },
    frase(f, acciones, S0) { if (S0) S = S0; empieza(planear(def, S, f, acciones, { p: aqui(), hace, lado, vista: vista() })); return P; },
    en(t) {
      if (!P) return { S, activa: null, punta: null }; const q = quieto(), salto = t < antes - .25 || t > antes + 1; if (t < antes - .25) { k = 0; kg = 0; suelta(); } antes = t;
      const e = en(P, t, q); let ps = null; while (k < P.pasos.length && P.pasos[k].t <= t) ps = P.pasos[k++];
      // Con movimiento reducido no camina: aparece donde termina cada cosa.
      if (q) { if (e.k !== cual) { cual = e.k; if (e.hecha && e.hecha.p) ponte(e.hecha.p, true, false, 0, e.hecha.lado); } if (ps && !ps.hace && t > P.fin) { ponte(ps.p, false); e.punta = null; } if (e.hecha && !hace) e.punta = null; }
      else { if (ps) { if (ps.riel) { riel = ps.riel; lado = ps.lado; X = ps.p; hace = true; } else ponte(ps.p, ps.hace, salto, ps.dur, ps.lado); } if (riel) { if (t > riel.r.t1 + .3) riel = null; else actor.vuela(sitio(enRiel(riel, t + .2), true), { sigue: true }); } }
      S = e.S; const p = e.punta; if (p) suelta(); brazo(p);
      const r = e.activa || e.hecha, sig = P.l[e.k + 1], libre = !p || (!e.activa && e.hecha && t > e.hecha.t1 + .12 && (!sig || sig.t0 - t > .5));
      if (libre || (r && r.a.mira === 'alumno')) mira('alumno'); else mira('punta', p.x, p.y);
      while (kg < cola.length && cola[kg].t <= t) { const a = cola[kg++]; if (t - a.t > .6 || p || q && !a.sostiene) continue; fijo = !!a.sostiene; actor.gesto(a.gesto, { sostiene: a.sostiene, lado: lado === 'I' ? 'D' : 'I' }); }
      actor.hablar(P.f.boca && t < P.f.dur ? +(P.f.boca[Math.floor((t + PASO) / PASO)] || 0) : P.f.boca ? 0 : null); return e;
    },
    calla() { actor.hablar(null); },
    /** Mientras calla, va caminando a donde empieza lo que sigue. */
    prepara(f, acciones, S1) { const q = planear(def, S1 || S, f, acciones, { p: X, hace, lado, vista: vista() }), a = q.pasos[0], r = q.l[0]; if (!a || !r || quieto() || r.t0 - a.t > 2.6 || a.t > .9) return; ponte(a.p, a.hace, false, a.dur, a.lado); },
    termina() { if (P) S = P.S1; brazo(null); actor.hablar(null); },
    espera(cara) { brazo(null); actor.hablar(null); actor.expresion((Guion.CARAS[cara || 'escucha'] || ['E1'])[0]); { const x = P && P.mitad; const v = aparte(def, S, X, ventana(S.c, vista(), x || X[0])); if (viaje(X, v) > 4 || hace) ponte(v, false); } P = null; mira('alumno'); if (!fijo) { fijo = true; actor.gesto('espera', { sostiene: true, lado: lado === 'I' ? 'D' : 'I' }); } },
    cara(c, gesto) { P = null; brazo(null); suelta(); actor.hablar(null); actor.expresion((Guion.CARAS[c] || Guion.CARAS.calma)[0]); mira('alumno'); if (gesto) actor.gesto(gesto, { lado: lado === 'I' ? 'D' : 'I' }); },
    ponte, mira,
  };
}

/** Cuánto de lo escrito tapa en el segundo t, de 0 a 1, contando solo lo que deja ver la ventana [x0, y0, x1, y1]. Es la medida que cuida la prueba de cada lección. */
function cubierto(P, t, w) {
  const r = [...P.l].reverse().find(z => z.t0 <= t), S = r ? (t < r.t1 ? r.S0 : r.S1) : P.S0; w = w || [-99, -99, 999, 999]; const c = escrito(P.def, S).flatMap(enPuntos).filter(q => q[0] > w[0] && q[0] < w[2] && q[1] > w[1] && q[1] < w[3]), T = c.reduce((s, b) => s + b[2], 0); return T ? tapado(c, donde(P, t)) / T : 0;
}

return { planear, en, manera, porVer, donde, camara, ventana, cubierto, aparte, conTinta, tapado, escrito, enPuntos, silueta, viaje, TAM, CUERPO, DEPIE, director, trazosDe, cajaDe, ruta, enRuta, hasta, vaiven, cuando, compas, arma, alcance, MOTA };
});

};
G["nucleo/pizarra-magica.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/*
 * La pizarra mágica (docs/pizarra-viva.md): el compañero se para al costado y no tapa nada. El brazalete desplaza y acerca la pizarra;
 * el plumón, siempre en la derecha, escribe de lejos. La cámara no se mueve: lo que se mueve es lo que está escrito.
 *
 *   PizarraMagica.ventana(c, 'pc' | 'cel')      qué parte de lo escrito deja ver la pizarra, [x0, y0, x1, y1], si se pide la zona c
 *   PizarraMagica.cuadro(plan, t, vista)        lo mismo en el segundo t de una frase, a mitad del movimiento si hace falta
 *   PizarraMagica.director(actor, def, { mundo, alumno, quieto, vista })     lo actúa. Mismo trato que el director de pizarra-viva.js
 *
 * El plan de la frase es el de siempre (planear): con `def.magia` no viaja, y ninguna mano hace dos cosas a la vez. Mueve con la mano más cercana, la del plumón; si está escribiendo, con la otra; y para acercar o alejar, con las dos.
 * Ojo con los nombres del cuerpo: 'I' es el lado que se ve a la izquierda, o sea SU mano derecha.
 */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./pizarra-viva.js') : root.PizarraViva, n ? require('./personaje-guion.js') : root.PersonajeGuion, n ? require('./personaje.js') : root.Personaje); if (n) module.exports = api; else root.PizarraMagica = api; })(typeof self !== 'undefined' ? self : this, function (Viva, Guion, Cuerpo) {
'use strict';
const { min, max, abs, hypot, sin, cos, tanh, PI } = Math, lim = (x, a, b) => max(a, min(b, x)), mez = (a, b, u) => a + (b - a) * u, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const W = 236, H = 90, NADA = 1 / 9;
/* El encuadre, en centímetros de la pizarra del salón. ver: lo que deja ver la cámara · R: donde se escribe, que es todo menos el sitio de él ·
   tam: su tamaño · cerca y lejos: dónde se para para trabajar y para mirar el conjunto. */
const PLANO = {
  pc: { ver: [72, -27, 298, 96], R: [81, 5.5, 223, 84.5], tam: .8, cerca: 253, lejos: 262, z: .1 },
  cel: { ver: [136, -34.6, 248, 107.3], R: [142.5, 3, 226, 87], tam: .4, cerca: 221, lejos: 222, z: .3 },
};
const zona = (c, vista) => { const z = (c && !Array.isArray(c) && typeof c === 'object' ? c[vista] || c.pc : c) || 'todo'; return z === 'todo' ? [0, 0, W, H] : z; };
/** Qué parte de lo escrito ocupa la pizarra entera cuando la zona c llena la parte libre. */
function ventana(c, vista) { const [a, b, x, y] = zona(c, vista), R = PLANO[vista].R, k = min((R[2] - R[0]) / (x - a), (R[3] - R[1]) / (y - b)), x0 = (a + x) / 2 - (R[0] + R[2]) / 2 / k, y0 = (b + y) / 2 - (R[1] + R[3]) / 2 / k; return [x0, y0, x0 + W / k, y0 + H / k]; }
/** De una ventana a otra. El tamaño cambia en proporción, para que se acerque parejo y no de golpe al final. */
function entre(p, q, u) { if (u <= 0) return p; if (u === 1) return q; const a = p[2] - p[0], b = q[2] - q[0], s = abs(b - a) < 1 ? u : (a * Math.pow(b / a, u) - a) / (b - a); return p.map((x, i) => mez(x, q[i], s)); }
function cuadro(P, t, vista, quieto) { const c = Viva.camara(P, t, quieto); return rumbo(P.def, ventana(c.de, vista), ventana(c.a, vista), c.u, c.r); }
/** El camino de una vista a la otra: recto, o en curva si es de quien la lleva como en el agua (`onda`). r: cuánto del tiempo va, de 0 a 1. */
function rumbo(def, w0, w1, e, r = e) { const w = entre(w0, w1, e), E = ESTILOS[def.quien]; if (!E || !E.onda || !(r > 0 && r < 1)) return w; const k = w[2] - w[0], dx = (w1[0] + w1[2] - w0[0] - w0[2]) / 2, dy = (w1[1] + w1[3] - w0[1] - w0[3]) / 2, l = hypot(dx, dy); if (l < 4) return w; const a = .035 * k * sin(PI * r) ** 2 * min(1, l / 60), x = -dy / l * a, y = Math.abs(dx) / l * a; return [w[0] + x, w[1] - y, w[2] + x, w[3] - y]; }
const GUARDA = new WeakMap();      // mientras nada se mueve, la luz no se vuelve a calcular
/** Cuánta luz le toca a cada pieza si se está mirando la zona c: 1 si cae adentro, 0 si queda afuera o cortada en el borde. Si está apagada y el marco o él la cortarían, desaparece (NADA). Lo grande, como un camión, se deja ver aunque no entre todo. */
function dentro(def, S, c, vista) {
  const z = zona(c, vista); if (z[2] - z[0] >= W) return {}; const cual = z + vista, hay = JSON.stringify(S.V) + Object.keys(S.u).filter(k => S.u[k] > 0), ya = GUARDA.get(def) || {}; if (ya[cual] && ya[cual].hay === hay) return ya[cual].r; const r = {}; ya[cual] = { hay, r }; GUARDA.set(def, ya); const v = ventana(c, vista), R = PLANO[vista].R, k = (v[2] - v[0]) / W, tope = v[0] + (R[2] + 4) * k; const [a, b, x, y] = [z[0] - 3, z[1] - 4, z[2] + 3, z[3] + 4];
  for (const id in def.piezas) { if (!(S.u[id] > 0)) continue; const q = Viva.cajaDe(def, id, S.V); if (q[2] < q[0]) continue; const m = max(q[0], a), n = max(q[1], b), an = q[2] - q[0] + 2, al = q[3] - q[1] + 2, i = max(0, min(q[2], x) - m + 2) * max(0, min(q[3], y) - n + 2); const u = suave((i / min(an * al, max(an, x - a) * al, an * max(al, y - b), (x - a) * al, an * (y - b)) - (/^(imagen|granos)$/.test(def.piezas[id].tipo) && an > .4 * (x - a) ? .3 : .68)) / .28); const t = def.piezas[id].tipo, g = def.piezas[id].velo ? def.piezas[id].g / 2 : 0, corta = q[0] < v[0] + PLANO[vista].ver[0] * k || q[2] > tope || q[1] - g < v[1] || q[3] + g > v[3]; r[id] = !corta ? u : t === 'texto' || g || t === 'trazo' && u < .97 || t === 'imagen' && u < .5 ? -NADA : u - NADA * (1 - u); } 
  // Un renglón escrito en varias partes se va entero.
  const juntos = {}; for (const id in r) { const p = def.piezas[id]; if (p.letras) (juntos[p.t + p.y] = juntos[p.t + p.y] || []).push(id); } for (const l of Object.values(juntos)) { const m = min(...l.map(id => r[id])); for (const id of l) r[id] = m; }
  return r;
}
/** La luz en el segundo t: pasa de una zona a la otra junto con el movimiento. Lo que está haciendo siempre se ve. */
function luz(P, S, t, vista, quieto, activa) { const c = Viva.camara(P, t, quieto), p = c.u < 1 ? dentro(P.def, S, c.de, vista) : null, q = c.u > 0 ? dentro(P.def, S, c.a, vista) : null, r = {}; for (const k in S.u) if (S.u[k] > 0) { const x = p ? (p[k] === undefined ? 1 : p[k]) : 1, y = q ? (q[k] === undefined ? 1 : q[k]) : 1; r[k] = !p ? y : !q ? x : mez(x, y, c.u); } if (activa) for (const k of [].concat(activa.a.que || [])) r[k] = 1; return r; }
/** Un punto de lo escrito, en centímetros de la pizarra del salón. */
const enTabla = ([a, b, c, d], x, y) => [(x - a) / (c - a) * W, (y - b) / (d - b) * H];

// ---------- El cuerpo ----------
const PUBLICO = -.16, TABLA = -.62;            // hacia dónde gira: al alumno, o a la pizarra sin darle la espalda
const ALZA = .34, PREPARA = .5, SUELTA = .34;            // la mano se alza y toma antes de mover, y se abre después
/* Cada uno mueve la pizarra a su manera. palma: la empuja con la mano abierta, en vez de cerrarla y jalarla · w y z: qué tan firme llega la mano y cuánto se pasa ·
   barre: cuánto se abre el brazo, en grados · cuerpo: cuánto lo acompaña con el cuerpo · firme: se planta, y no se da vuelta por una pausa corta ·
   abierta: mueve las cosas sin cerrar la mano · onda: la mano hace un rizo al correr la pizarra, como en el agua · hoja: la corre por arriba, como quien pasa una página ·
   compas: el brazo estirado es el radio y la mano traza el arco · orejas: también hablan · mece: la corre con el peso, de un pie al otro · desliza: cuenta pasando el índice, sin levantarlo ·
   seco: un gesto corto y preciso, y el resto del cuerpo quieto · brio: cuánto más pone el cuerpo · quiebra: cambia de rumbo a mitad de camino · pluma: qué tan amplio mueve el plumón. */
const ESTILOS = { tilo: { palma: 0, w: 13, z: .64, cuerpo: 1 }, bruna: { palma: 1, w: 21, z: .95, cuerpo: .3, firme: 1, abierta: 1, pluma: .8 }, neri: { w: 14, z: .58, cuerpo: 1.15, abierta: 1, onda: 1, pluma: 1.7 }, iris: { w: 10, z: .92, cuerpo: .35, firme: 1, abierta: 1, hoja: 1 }, mara: { w: 16, z: .8, cuerpo: .5, abierta: 1, hoja: 1, compas: 1, orejas: 1 }, luma: { w: 9, z: .95, cuerpo: .5, abierta: 1, mece: 1, desliza: 1 }, nox: { w: 22, z: .95, cuerpo: .2, firme: 1, abierta: 1, seco: 1 }, faro: { w: 13, z: .56, cuerpo: 1.4, abierta: 1, brio: 1.4, quiebra: 1, pluma: 1.25 } };
/** La derecha lleva el plumón: si en su postura de siempre esa mano va a la cintura, aquí va la otra. */
const diestra = f => (f.reposo && f.reposo.eI ? Object.assign({}, f, { reposo: Cuerpo.espejo(f.reposo) }) : f);
/** Lo que llevaba en la mano del plumón pasa a su costado izquierdo: el libro de Iris va bajo el ala, colgado de la cadera. */
function guarda(m, f) {
  if (f.id !== 'iris') return m; const es = i => Cuerpo.N.manI === m.hue[4 * i] && /^(140,63,58|243,234,214|224,180,90)$/.test([m.col[4 * i], m.col[4 * i + 1], m.col[4 * i + 2]].join()), va = new Uint8Array(m.n);
  for (let i = 0; i < m.n; i++) if (es(i)) { va[i] = 1; m.pos[3 * i] = -m.pos[3 * i] - .035; m.pos[3 * i + 1] += .03; m.pos[3 * i + 2] -= .02; m.nor[3 * i] *= -1; for (let k = 0; k < 4; k++) m.hue[4 * i + k] = Cuerpo.N.cadera; }
  for (let i = 0; i + 2 < m.ix.length; i += 3) if (va[m.ix[i]]) { const t = m.ix[i + 1]; m.ix[i + 1] = m.ix[i + 2]; m.ix[i + 2] = t; } return m;
}
// ---------- Las dos manos: las usan la pizarra y los mundos 3D ----------
/* Cada cosa va con la mano que le queda más cerca; si son dos o más trabajan las dos, y con cuatro cada una lleva dos. Todo en los metros de él, de frente: 'I' es el lado de x negativa. */
/** Dónde queda la muñeca para llevar algo hacia q desde el hombro h. Hacia su lado se estira; si cruza por delante va corta, y si apunta alto se abre, para no taparse la cara. */
function brazo(l, h, q, r = .28) { const s = l === 'I' ? -1 : 1, dx = q[0] - h[0], dy = q[1] - h[1], n = hypot(dx, dy) || 1, c = s * dx / n, y = lim(dy / n, -.55, .8), x = mez(c > 0 ? max(c, .3) : .42 * c, .62, suave((y - .2) / .4)), w = hypot(x, y, .42); return [h[0] + s * r * x / w, h[1] + r * y / w - (y < 0 ? 0 : .02), h[2] + r * .42 / w]; }
/** Qué mano lleva cada cosa y dónde se pone: los puntos → { r: ['I', 'D', …], b: { I, D }, gira }. Prueba los repartos y se queda con el de líneas que no se cruzan y son más cortas.
    `antes`: el de hace un rato; no cambia de mano por una diferencia chica. Si son varias y todas quedan al mismo lado, se voltea hacia allá (`gira`, −1 o 1): la mano de ese lado va alta, y la otra, baja y delante del pecho. */
const cruzan = (a, b, c, d) => { const g = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return g(a, b, c) * g(a, b, d) < 0 && g(c, d, a) * g(c, d, b) < 0; };
function reparte(qs, h, antes = []) {
  const n = qs.length, xs = qs.map(q => q[0]), gira = n > 1 ? (max(...xs) < .12 ? -1 : min(...xs) > -.12 ? 1 : 0) : 0, cerca = gira < 0 ? 'I' : 'D'; let r = [], b = { I: null, D: null }, menos = Infinity;
  const pone = (l, qs) => { const m = brazo(l, h[l], [0, 1].map(i => qs.reduce((a, q) => a + q[i], 0) / qs.length)), o = h[cerca]; return !gira ? m : l === cerca ? [m[0], max(m[1] + .03, o[1] + .05), m[2]] : [gira * .07, o[1] - .17, o[2] + .27]; };
  for (let k = 0; n && k < 1 << n; k++) {
    const p = qs.map((_, i) => 'ID'[k >> i & 1]), de = l => qs.filter((_, i) => p[i] === l), A = de('I'), B = de('D'); if (n > 1 && (!A.length || !B.length) || A.length > 2 || B.length > 2) continue; const c = { I: A.length ? pone('I', A) : null, D: B.length ? pone('D', B) : null }; let t = 0;
    qs.forEach((q, i) => { const m = c[p[i]]; t += hypot(q[0] - m[0], q[1] - m[1]) - (antes[i] === p[i] ? .05 : 0); }); for (const q of A) for (const w of B) if (cruzan(c.I, q, c.D, w)) t += 9; if (t < menos - 1e-9) { menos = t; r = p; b = c; }
  } return { r, b, gira };
}
/** La luz va derecho de la mano a la cosa, con la manera de cada quien en chico: Bruna recta, Neri en onda, Faro con un quiebre, los demás apenas en arco. `k`: con varias a la vez, más chico, para que no se enreden. */
const zig = z => (z < .3 ? z / .3 : z < .62 ? 1 - (z - .3) / .16 : z < .9 ? -1 + (z - .62) / .19 : .47 * (1 - (z - .9) / .1));
function camino(a, b, z, t, luz, k = 1) { const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), s = sin(PI * z), y = luz === 'recta' ? 0 : luz === 'quiebra' ? zig(z) * min(L * .04, .13) : luz === 'onda' ? s * (min(L * .025, .1) + sin(z * 3 * PI - t * 5) * min(L * .022, .07)) : s * min(L * .05, .2); return [mez(a[0], b[0], z), mez(a[1], b[1], z) + y * k, mez(a[2], b[2], z)]; }
const LARGO = .285;                            // hasta dónde llega el brazo, sin estirarse del todo
function director(actor, def, op = {}) {
  const E = ESTILOS[def.quien] || ESTILOS.tilo, corre = Viva.manera(def).corre, quieto = () => !!op.quieto && !!op.quieto(), mundo = op.mundo, vista = () => (op.vista ? op.vista() : 'pc'), pl = () => PLANO[vista()];
  let P = null, S = op.S || { V: Object.assign({}, def.inicio), u: {} }, antes = 0, cola = [], kg = 0, fijo = false, viendo = '', util = { I: null, D: null, P: null }, turnos = [], caras = [], reloj = 0, lejos = true, lento = null, pasa = null, mh = 'D', ant = [];
  // Cada mano llega con un poco de peso: persigue su punto, se pasa apenas y se asienta. El codo y la muñeca salen de ahí.
  const manos = { I: null, D: null };
  function lleva(l, q, dt, w = 17, z = .72) { let m = manos[l]; if (m && actor.reloj - m.t > .42) m = null; if (!m || quieto()) { const o = actor.lugar, b = actor.info.mano[l], C = cos(o.g), s = sin(o.g); m = manos[l] = quieto() || !b ? { p: q.slice(), v: [0, 0, 0] } : { p: [o.x + b[0] * C + b[2] * s, b[1], o.z - b[0] * s + b[2] * C], v: [0, 0, 0] }; } const n = Math.ceil(dt / .01), h = dt / (n || 1); for (let j = 0; j < n; j++) for (let i = 0; i < 3; i++) { m.v[i] += (w * w * (q[i] - m.p[i]) - 2 * z * w * m.v[i]) * h; m.p[i] += m.v[i] * h; } m.t = actor.reloj; return m; }      // si la vuelve a alzar antes de bajarla del todo, sigue desde donde iba
  const hombro = l => { const o = actor.lugar, h = actor.info.hombro[l], C = cos(o.g), s = sin(o.g); return [o.x + h[0] * C + h[2] * s, h[1], o.z - h[0] * s + h[2] * C]; };
  const alcanza = (h, q) => { const d = q.map((x, i) => x - h[i]), n = hypot(...d); return n > LARGO ? h.map((x, i) => x + d[i] / n * LARGO) : q; };
  /** El brazo gira desde el hombro, así la mano viaja en arco: az, en grados, hacia dónde (0 es al alumno, + a la derecha); al, cuánto se alza (menos si cruza por delante, para no taparse la cara); r, cuánto se estira. */
  const arco = (h, az, al, r) => { const A = az * PI / 180, L = (al + .45 * min(0, az)) * PI / 180; return [h[0] + r * sin(A) * cos(L), h[1] + r * sin(L), h[2] + r * cos(A) * cos(L)]; };
  /** Lo mismo con cualquiera de las dos manos (mh): `c` es hacia afuera de ese lado y `s`, hacia la derecha de quien mira. La que queda junto a la pizarra se estira hacia ella. */
  const hacia = (h, c, s, al, r) => { const k = mh === 'I' ? -1 : 1, q = k < 0 ? arco([0, 0, 0], c + 42 - .55 * s, al * .8 - 4, r + .02) : arco([0, 0, 0], c + s, al, r); return [h[0] + k * q[0], h[1] + q[1], h[2] + q[2]]; };
  /** ¿Con cuál corre la pizarra? Con la del plumón, que es la más cercana, salvo que esté escribiendo a la vez. */
  const conCual = c => (P.l.some(r => r.util === 'plumon' && r.t0 < c.t + .8 * c.dura && r.t1 > c.t - .15) ? 'D' : 'I');
  const mira = (a, p) => { if (a === 'alumno') { if (viendo !== a) actor.mirar(op.alumno()); } else actor.mirar(p); viendo = a; };
  const suelta = () => { if (fijo) { fijo = false; actor.soltar(); } };
  const sitio = () => mundo(lejos ? pl().lejos : pl().cerca, 0, pl().z);
  /** Se acomoda con pasos de verdad: nunca gira ni se corre patinando. */
  function pisa(g, ya) { const s = sitio(), l = actor.lugar, dx = abs(l.x - s[0]), dg = abs(l.g - g); if (ya || quieto()) { if (dx > .01 || dg > .01) actor.poner(s[0], s[2], g); return; } if (actor.andando || dx < .06 && dg < .22) return; actor.andar(dx < .06 ? [[l.x, l.z]] : [[s[0], s[2]]], { frente: true, giro: g, prisa: .92 }); }

  /** La derecha escribe en el aire lo mismo que aparece allá: el plumón apunta y el trazo sale de su punta. */
  function escribe(p, w, dt) {
    const s = enTabla(w, p.x, p.y), T = mundo(s[0], s[1], .012 + p.aire * .05), R = pl().R, h = hombro('I'), k = 1 - Math.exp(-dt / .3); if (!lento || hypot(lento[0] - s[0], lento[1] - s[1]) > 60) lento = s.slice(); lento = lento.map((x, i) => mez(x, s[i], quieto() ? 1 : k));
    const a = (lento[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (lento[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, f = x => .085 * tanh(x / 100 / pl().tam * 1.1 / .085), G = E.pluma || 1, q = [h[0] - .195 + .035 * G * a + f(s[0] - lento[0]) * mez(1, G, .6) + .014 * p.aire * G, h[1] - .015 + .05 * mez(1, G, .7) * b + f(s[1] - lento[1]) * mez(1, G, .6) + .016 * p.aire * G, h[2] + .13];
    const m = lleva('I', alcanza(h, q), dt, 22, .8); actor.toca('I', m.p, .92, ALZA); util.I = { T, s, aire: p.aire, tinta: p.tinta, k: 1 }; return { a, b, v: m.v };
  }
  /** La mano toma algo de lejos (arrastrar, sembrar, soltar) o lo limpia con la palma abierta. */
  function mueve(p, w, dt) {
    const s = enTabla(w, p.x, p.y), T = mundo(s[0], s[1], .02), R = pl().R, h = hombro(mh), a = (s[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (s[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, limpia = p.util === 'mota', k = 1 - Math.exp(-dt / .35); if (!pasa || hypot(pasa[0] - s[0], pasa[1] - s[1]) > 70) pasa = s.slice(); pasa = pasa.map((x, i) => mez(x, s[i], quieto() ? 1 : k)); const vx = 30 * tanh((s[0] - pasa[0]) / 16), vy = 14 * tanh((s[1] - pasa[1]) / 12);
    const m = lleva(mh, hacia(h, E.palma ? 2 : 10, E.palma ? (vista() === 'cel' ? 12 : 28) * lim(a, -1.1, 1.1) + vx * .6 : 44 * lim(a, -1.1, 1.1) + vx, 6 + 20 * lim(b, -1, 1) + vy, limpia ? .27 : .24), dt, 14, .7); actor.toca(mh, m.p, limpia || E.abierta ? 0 : .8 * (1 - p.aire), ALZA); util.D = { m: mh, T, s, aire: p.aire, k: 1 - .8 * p.aire, limpia }; return { a, b, v: mh === 'I' ? [-m.v[0], m.v[1], m.v[2]] : m.v };
  }
  /** El gesto que mueve la pizarra: alza la mano, la cierra, y lo escrito va con ella. Hacia él, se acerca; empujando, se aleja; de lado, se corre. */
  function jala(c, t, dt) {
    const v = vista(), R = pl().R, w0 = ventana(c.de, v), w1 = ventana(c.a, v), z = zona(c.a, v), g = [(z[0] + z[2]) / 2, (z[1] + z[3]) / 2], s0 = enTabla(w0, ...g), s1 = enTabla(w1, ...g), cerca = Math.log((w0[2] - w0[0]) / (w1[2] - w1[0]));
    // Cuánto barre: hacia su lado si acerca o corre a la derecha, hacia la pizarra si aleja o corre a la izquierda. Nunca menos de un gesto que se note.
    if (E.hoja) return hojea(c, t, dt, { w0, w1, g, s0, s1, cerca }); if (E.palma) return empuja(c, t, dt, { w0, w1, g, s0, s1, cerca }); const zo = lim(cerca / .55, -1, 1), px = lim((s1[0] - s0[0]) / 90, -1, 1), py = lim((s1[1] - s0[1]) / 45, -1, 1); let A = 40 * zo + 48 * px; A = (A < 0 ? -1 : 1) * lim(abs(A), 32, 64); const m = [A / 64, py];
    const u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / PREPARA), post = suave((t - c.t - c.dura) / SUELTA), h = hombro(mh), atras = -.13 * sin(PI * lim((t - c.t + .3) / .42, 0, 1)), av = e - .5 + atras;
    if (E.seco) { const s = A < 0 ? -1 : 1, q = hacia(h, 12, 17 * s * (e - .5) * 2, 10 + 9 * py * (e - .5) * 2 + 5 * sin(PI * e), mez(.2, .25, pre)), o = lleva(mh, q, dt, E.w, E.z), z = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(z[0], R[0] + 5, R[2] - 5), lim(z[1], R[1] + 5, R[3] - 5)]; actor.toca(mh, o.p, 0, .24); util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: 1, zoom: cerca }; return { m: [s, py], e, pre, post, av: e - .5, seco: 1 }; }
    // Faro la lleva en zigzag: amaga hacia el otro lado, corta en diagonal, se pasa y regresa.
    if (E.quiebra) { const s = A < 0 ? -1 : 1, k = vista() === 'cel' ? .7 : 1, z = quieto() ? 1 : u, L = [[0, -.55, -4], [.16, -1, 14], [.42, .25, -6], [.68, 1.12, 20], [1, .8, 8]], i = L.findIndex(q => z <= q[0]) || 1, p = L[i - 1], q = L[i], v = suave((z - p[0]) / (q[0] - p[0])), o = lleva(mh, hacia(h, 14, 38 * k * s * mez(p[1], q[1], v), mez(p[2], q[2], v) + 14 * py * av * 2, mez(.2, .275, pre) - .05 * (1 - pre)), dt, 25, .62); actor.toca(mh, o.p, 0, .2); const g1 = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(g1[0], R[0] + 5, R[2] - 5), lim(g1[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: 1, zoom: cerca }; return { m: [s, py], e: z, pre, post, av: mez(p[1], q[1], v) / 2, brinco: sin(PI * lim((z - .3) / .5, 0, 1)) }; }
    const rizo = E.onda ? sin(PI * e) : 0, q = hacia(h, 8, A * av * 2 + 15 * rizo * cos(2 * PI * e), 8 + 16 * py * av * 2 + 14 * sin(PI * e) - 10 * post + 17 * rizo * sin(2 * PI * e), mez(.25, zo > 0 ? .285 - .09 * e : .195 + .09 * e, abs(zo)) - .05 * (1 - pre)), o = lleva(mh, q, dt, E.w, E.z), puño = suave((t - c.t + .2) / .2) * (1 - suave((t - c.t - c.dura + .05) / .2)); actor.toca(mh, o.p, E.abierta ? 0 : .92 * puño, ALZA);
    const s = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(s[0], R[0] + 5, R[2] - 5), lim(s[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), puño: E.abierta ? 0 : puño, onda: E.onda ? e : undefined, zoom: cerca }; return { m, e, pre, post, av };
  }
  /** Lo mismo, con la palma abierta: carga corto, empuja derecho, frena en seco y la baja. Lo escrito va con el canto de su mano. */
  function empuja(c, t, dt, { w0, w1, g, s0, s1, cerca }) {
    const R = pl().R, h = hombro(mh), u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / (PREPARA * .8)), post = suave((t - c.t - c.dura - .16) / SUELTA), px = lim((s1[0] - s0[0]) / 60, -1, 1), py = lim((s1[1] - s0[1]) / 32, -1, 1), zo = lim(cerca / .5, -1, 1), lado = abs(px) > .3 ? px : 0;
    // De lado, el brazo barre; hacia arriba o abajo, sube o baja; si acerca, la trae hacia ella, y si aleja, la empuja.
    const q = hacia(h, 4 - 10 * (1 - abs(lado)), 34 * lado * (e - .5) * 2, 2 + 26 * py * (e - .5) * 2 + 6 * sin(PI * e), mez(.2, zo > .15 && !lado ? .285 - .1 * e : .185 + .1 * e, pre)), o = lleva(mh, q, dt, E.w, E.z); actor.toca(mh, o.p, 0, .26);
    const plana = abs(px) <= abs(py), zd = zona(c.de, vista()), s = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), g[0], plana ? (py > 0 ? zd[1] - 2 : zd[3] + 2) : g[1]), en = [lim(s[0], R[0] + 5, R[2] - 5), lim(s[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: plana ? 2 : 1, zoom: cerca }; return { m: [px, py], e, pre, post, av: e - .5, palma: 1, freno: sin(PI * lim((t - c.t - c.dura * .8) / .4, 0, 1)) };
  }
  /** Como quien pasa una página: el ala sube, viaja por arriba y baja del otro lado, sin apuro. */
  function hojea(c, t, dt, { w0, w1, g, s0, s1, cerca }) {
    const R = pl().R, h = hombro(mh), u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / PREPARA), post = suave((t - c.t - c.dura) / (SUELTA * 1.4)), px = lim((s1[0] - s0[0]) / 60, -1, 1), s = px > .2 || abs(px) <= .2 && cerca > 0 ? 1 : -1, k = vista() === 'cel' ? .55 : 1;
    const q = E.compas ? radio(h, s > 0 ? mez(128, 18, e) : mez(18, 128, e), mez(.2, .27, pre)) : hacia(h, 14, 34 * k * s * (e - .5) * 2, 0 + 40 * sin(PI * e) - 6 * post, mez(.2, .265, pre)), o = lleva(mh, q, dt, E.w, E.z); actor.toca(mh, o.p, 0, .4);
    const z = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(z[0], R[0] + 5, R[2] - 5), lim(z[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: 1, zoom: cerca }; return { m: [s, 0], e, pre, post, av: e - .5, hoja: 1 };
  }
  /** El brazo como un radio: la mano queda en el ángulo a, visto de frente. Lo que cruza por delante va más corto, para no taparse la cara. */
  const radio = (h, a, r) => { if (mh === 'I') a = 180 - a; const c = cos(a * PI / 180), s = sin(a * PI / 180), x = c > 0 ? c : .42 * c, n = hypot(x, s, .42), f = mh === 'I' ? -1 : 1; return [h[0] + f * (r * x / n + (s < 0 ? -.05 * s : 0)), h[1] + r * s / n + (c < 0 ? .07 * c * (1 - abs(s)) : 0), h[2] + r * .42 / n]; };
  /** Gira algo de lejos: la mano da la vuelta con ello alrededor de su centro. */
  function rota(p, w, dt) {
    const s = enTabla(w, p.x, p.y), o = enTabla(w, ...p.gira), h = hombro(mh), k = vista() === 'cel' ? .6 : 1, g = p.desde === undefined ? 200 + p.vuelta * p.u : p.desde + p.vuelta * p.u, A = g * PI / 180, q = lleva(mh, E.compas ? radio(h, g, .27) : hacia(h, 16, 24 * k * cos(A), 14 + 24 * sin(A), .25), dt, 20, .8); actor.toca(mh, q.p, 0, .3);
    util.D = { m: mh, T: mundo(s[0], s[1], .02), O: mundo(o[0], o[1], .02), s, aire: 0, k: 1, limpia: 0, gira: p.u, vuelta: p.vuelta }; return { c: cos(A), s: sin(A) };
  }
  /** Traslada con las dos manos, parejas, sin soltar lo que hay entre ellas. */
  function traslada(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), s = enTabla(w, p.x, p.y), R = pl().R, a = (s[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (s[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, hy = (hombro('I')[1] + hombro('D')[1]) / 2, x = .05 + .07 * lim(a, -1, 1), y = hy - .03 + .07 * lim(b, -1, 1);
    for (const [q, d] of [['I', -1], ['D', 1]]) { const X = x + d * .085, o = lleva(q, [l.x + X * C + .23 * S, y - d * .05, l.z - X * S + .23 * C], dt, 18, .75); actor.toca(q, o.p, 0, .3); }
    util.P = { mano: 1, T: mundo(s[0], s[1], .02), k: suave(p.u * 6), varias: [{ m: 'I', T: mundo(s[0] - 5, s[1] + 3, .02) }, { m: 'D', T: mundo(s[0] + 5, s[1] - 3, .02) }] }; return { a, b };
  }
  /** Proyecta: las manos salen juntas del punto y se separan en escuadra, una de costado y la otra derecho hacia abajo (o hacia arriba, si el punto está debajo del eje). */
  function proyecta(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = quieto() ? 1 : p.v, c = suave((v - .25) / .55), a = enTabla(w, p.x, p.y), x = enTabla(w, ...p.proy[0]), y = enTabla(w, ...p.proy[1]), sx = y[0] < a[0] ? -1 : 1, sy = x[1] < a[1] ? -1 : 1, hy = (hombro('I')[1] + hombro('D')[1]) / 2, lado = sx < 0 ? 'I' : 'D';
    for (const q of ['I', 'D']) { const d = q === 'I' ? -1 : 1, X = .055 + d * .05 + (q === lado ? sx * .14 * c : 0), Y = hy + .01 - sy * .06 + (q === lado ? 0 : sy * .17 * c), o = lleva(q, [l.x + X * C + .24 * S, Y, l.z - X * S + .24 * C], dt, 18, .8); actor.toca(q, o.p, 0, .28); }
    util.P = { mano: 1, T: mundo(a[0], a[1], .02), X: mundo(x[0], x[1], .02), Y: mundo(y[0], y[1], .02), c, k: suave(v * 6) }; return { c, lado, sy };
  }
  /** Encuadra: las manos salen juntas y se abren hacia dos esquinas, arriba a un lado y abajo al otro. */
  function encuadra(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = quieto() ? 1 : p.v, c = suave((v - .3) / .5), s = enTabla(w, p.x, p.y), hy = (hombro('I')[1] + hombro('D')[1]) / 2;
    for (const [q, d] of [['I', -1], ['D', 1]]) { const X = .02 + d * mez(.045, .16, c), Y = hy - .01 - d * mez(.01, .085, c), o = lleva(q, [l.x + X * C + .235 * S, Y, l.z - X * S + .235 * C], dt, 20, .9); actor.toca(q, o.p, 0, .28); }
    util.P = { mano: 1, T: mundo(s[0], s[1], .02), k: suave(v * 6) * (1 - .6 * c) }; return { c };
  }
  /** Elige: un camino en cada palma, hacia arriba. Los sopesa, y el que se descarta se va hacia abajo y afuera con la mano dada vuelta. */
  function elige(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = quieto() ? 1 : p.v, q = p.elige, a = enTabla(w, ...q.a), b = enTabla(w, ...q.b), hy = (hombro('I')[1] + hombro('D')[1]) / 2, bota = q.fuera ? suave((v - .52) / .26) : 0, pesa = .028 * sin(PI * 2 * lim((v - .16) / .4, 0, 1)), malo = q.fuera === 'a' ? 'I' : 'D';
    for (const [m, d] of [['I', -1], ['D', 1]]) { const es = q.fuera && m === malo, X = d * (.17 + (es ? .07 * bota : -.03 * bota)), Y = hy - .05 + d * pesa * (1 - bota) + (es ? -.15 : .035) * bota, o = lleva(m, [l.x + X * C + .2 * S, Y, l.z - X * S + .2 * C], dt, E.w + 4, .74); actor.toca(m, o.p, 0, .28); }
    util.P = { mano: 1, T: mundo(...(q.fuera ? q.fuera === 'a' ? a : b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), .02), A: mundo(a[0], a[1], .02), B: mundo(b[0], b[1], .02), fuera: q.fuera, bota, k: suave(v * 6) }; return { bota, malo, d: malo === 'I' ? -1 : 1, hay: !!q.fuera, pesa: pesa / .028 };
  }
  /** Cuenta con la mano: un golpecito por cada cosa. */
  function golpea(p, w, dt) {
    const s = enTabla(w, p.x, p.y), T = mundo(s[0], s[1], .02), R = pl().R, h = hombro(mh), a = (s[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (s[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, g = p.golpe >= 0 ? Math.exp(-5 * p.golpe) : 0;
    const o = lleva(mh, hacia(h, -4, (vista() === 'cel' ? 14 : 26) * lim(a, -1, 1) + 5 * (p.n % 2), 14 + 12 * lim(b, -1, 1) + (E.desliza ? 0 : 22 * p.aire - 9 * g), .25 + (E.desliza ? .02 : .03 * g)), dt, E.desliza ? 13 : 24, .85); actor.toca(mh, o.p, 0, .24); util.D = { m: mh, T, s, aire: p.aire, k: 1, golpe: p.golpe, n: p.n }; return { a, b, g: E.desliza ? .25 * g : g };
  }
  /** Acerca o aleja la pizarra con las dos manos: se abren para acercarla y se juntan para alejarla, cada quien a su manera. */
  function estira(c, t, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = vista(), R = pl().R, w0 = ventana(c.de, v), w1 = ventana(c.a, v), z = zona(c.a, v), g = [(z[0] + z[2]) / 2, (z[1] + z[3]) / 2], cerca = Math.log((w0[2] - w0[0]) / (w1[2] - w1[0])), u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / PREPARA), post = suave((t - c.t - c.dura) / SUELTA);
    const a = cerca > 0 ? e : 1 - e, hy = (hombro('I')[1] + hombro('D')[1]) / 2, tam = E.seco ? .11 : E.palma ? .14 : .165, alto = E.onda ? .05 * sin(2 * PI * e) : E.quiebra ? .05 * sin(3 * PI * e) : E.hoja ? .07 * sin(PI * e) : 0;
    for (const [q, d] of [['I', -1], ['D', 1]]) { const X = -.02 + d * mez(.055, tam, a), Y = hy - .02 + .03 * a + (E.hoja ? alto : d * alto), o = lleva(q, [l.x + X * C + .24 * S, Y, l.z - X * S + .24 * C], dt, E.w + 2, E.z); actor.toca(q, o.p, 0, .28); }
    const s = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(s[0], R[0] + 5, R[2] - 5), lim(s[1], R[1] + 5, R[3] - 5)], k = pre * (1 - post); util.D = { m: 'ID', T: mundo(en[0], en[1], .02), s: en, aire: 0, k, limpia: 0, zoom: cerca, varias: ['I', 'D'].map((m, i) => ({ m, T: mundo(lim(en[0] + (i ? 1 : -1) * mez(7, 20, a), R[0] + 2, R[2] - 2), en[1], .02) })) }; return { dos: 1, a, k, e };
  }
  /** Señala o lleva de una a cuatro cosas a la vez: cada una con la mano que le queda más cerca. */
  function varias(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), T = p.varias.map(q => { const s = enTabla(w, ...q); return mundo(s[0], s[1], .02); }), H = actor.info.hombro, r = reparte(T.map(q => [(q[0] - l.x) * C - (q[2] - l.z) * S, q[1], 0]), { I: H.I, D: H.D }, ant); ant = r.r;
    for (const m of ['I', 'D']) if (r.b[m]) { const [x, y, z] = r.b[m], o = lleva(m, [l.x + x * C + z * S, y, l.z - x * S + z * C], dt, E.w + 4, E.z); actor.toca(m, o.p, 0, .28); } else actor.toca(m, null, 0, .3);
    const k = 1 - p.aire; util.D = { m: ['I', 'D'].filter(m => r.b[m]).join(''), T: mundo(...enTabla(w, p.x, p.y), .02), aire: p.aire, k, limpia: 0, varias: T.map((q, i) => ({ m: r.r[i], T: q })) }; return { gira: r.gira, dos: r.b.I && r.b.D };
  }
  /** Enfrenta las palmas: una por cada lado. Si pesan igual quedan a la misma altura y se juntan; si no, una baja y la otra sube, como una balanza. */
  function palmas(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), s = sin(l.g), hy = (hombro('I')[1] + hombro('D')[1]) / 2, v = quieto() ? 1 : p.v, k = suave((v - .3) / .25), j = p.dif ? 0 : suave((v - .62) / .16), en = (x, y, z) => [l.x + x * C + z * s, y, l.z - x * s + z * C], A = mez(.2, .06, j);
    for (const [q, d] of [['I', -1], ['D', 1]]) { const y = hy - .03 + .055 * k * p.dif * d, o = lleva(q, en(d * A, y, .235), dt, E.mece ? 12 : 20, .85); actor.toca(q, o.p, 0, .28); }
    const a = enTabla(w, ...p.a), b = enTabla(w, ...p.b); util.P = { a: mundo(a[0], a[1], .03), b: mundo(b[0], b[1], .03), dif: p.dif, k: suave(v / .2), baja: k, junta: j }; return { k, j };
  }
  /** En qué ratos trabaja mirando la pizarra. Si la pausa es corta no se da vuelta. */
  const ratos = p => { const l = [...p.l.filter(r => r.util !== 'palmas').map(r => [r.t0 - .5, r.t1 + .45]), ...p.cam.map(c => [c.t - PREPARA, c.t + c.dura + .3])].sort((a, b) => a[0] - b[0]), r = []; for (const q of l) { const u = r[r.length - 1]; if (u && q[0] - u[1] < 1.7) u[1] = max(u[1], q[1]); else r.push(q.slice()); } return r; };
  function empieza(plan) {
    P = plan; kg = 0; antes = 0; const f = P.f, c = Guion.CARAS[f.cara] || Guion.CARAS.calma; actor.expresion(c[0]); turnos = ratos(P); if (E.firme && turnos.length) { const u = turnos[turnos.length - 1]; if (abs(actor.lugar.g - TABLA) < .2 && turnos[0][0] < 1.8) turnos[0][0] = -1; if (P.dur - u[1] < 1.6) u[1] = 1e9; } caras = P.l.filter(r => r.util === 'palmas').map(r => [r.t0 - .6, r.t1 + .3]);
    const libre = (t, h) => !turnos.some(r => t < r[1] + .2 && t + h > r[0] - .3); fijo = false; actor.soltar(); cola = f.boca ? Guion.plan(f, []).filter(a => a.haz === 'gesto' && libre(a.t, 1.2)) : []; if (!f.mudo) mira('alumno');
  }
  const baja = l => { actor.toca(l, null, 0, .4); util[l] = null; if (manos[l]) manos[l].v = [0, 0, 0]; if (l === 'I') lento = null; };
  /** Termina de mover. Si esa mano ya se puso a escribir, no se la quita. */
  const termina = () => { const m = util.D.m; util.D = null; pasa = null; ant = []; for (const l of m) if (!(l === 'I' && util.I)) { actor.toca(l, null, 0, .4); if (manos[l]) manos[l].v = [0, 0, 0]; } };
  return {
    magia: true, get S() { return S; }, set S(v) { S = v; }, get x() { return lejos ? pl().lejos : pl().cerca; }, get plan() { return P; }, get util() { return util; }, get lado() { return 'I'; },
    frase(f, acciones, S0) { if (S0) S = S0; empieza(Viva.planear(def, S, f, acciones, { vista: vista() })); return P; },
    en(t) {
      if (!P) return { S, activa: null, punta: null }; const q = quieto(), dt = lim(actor.reloj - reloj, 0, .06); reloj = actor.reloj; if (t < antes - .25) { kg = 0; suelta(); } antes = t;
      const e = Viva.en(P, t, q), v = vista(), w = cuadro(P, t, v, q); S = e.S; let p = e.punta; if (q && t > P.fin + .3) p = null; const ac = e.activa; if (ac && ac.haz === 'corre' && ac.a.agarra) { const z = ac.a.agarra(e.S.V); p = e.u < .7 ? { x: z[0], y: z[1], aire: lim((e.u - .45) / .25, 0, 1), util: 'mano' } : null; }      // lo empuja y lo suelta
       const c = P.cam.find(c => t >= c.t - PREPARA && t < c.t + c.dura + SUELTA), trabaja = turnos.some(r => t >= r[0] && t < r[1]) && !caras.some(r => t >= r[0] && t < r[1]);
      { const u = P.cam.filter(c => t >= c.t - .1).pop(), z = zona(u ? u.a : P.S0.c, v); lejos = z[2] - z[0] > 200; } pisa(trabaja ? TABLA : PUBLICO, q);
      let I = null, D = null, J = null, N = null, F = null, Z = null, U = null; if (p && p.util === 'palmas' && !p.a) p = null; if (p && (p.util === 'palmas' || p.dos || p.proy || p.marco || p.elige)) { suelta(); util.I = util.D = null; mh = 'D'; F = p.proy ? proyecta(p, w, dt) : p.marco ? encuadra(p, w, dt) : p.elige ? elige(p, w, dt) : p.dos ? traslada(p, w, dt) : palmas(p, w, dt); } else if (util.P) { util.P = null; baja('I'); baja('D'); }
      const cm = c && conCual(c), cw = c && [ventana(c.de, v), ventana(c.a, v)], zoom = c && cm === 'I' && abs(Math.log((cw[0][2] - cw[0][0]) / (cw[1][2] - cw[1][0]))) > .28; if (p && p.util === 'plumon' && cm === 'I' && t < c.t + c.dura && !(e.activa && e.activa.util === 'plumon')) { const s = P.l[e.k + 1]; if (!s || t < s.t0 - .12) p = null; }      // pasa de mover a escribir de un solo gesto
      if (F) { /* las dos manos están ocupadas */ } else if (p && p.util === 'plumon') { suelta(); if (util.D && util.D.m.includes('I')) { util.I = { T: util.D.T }; termina(); } I = escribe(p, w, dt); } else if (util.I) baja('I');
      const mano = m => { if (util.D && util.D.m !== m) termina(); mh = m; suelta(); };
      if (F) { /* nada más */ } else if (p && p.varias) { suelta(); if (util.D && !util.D.varias) termina(); U = varias(p, w, dt); } else if (p && p.golpe !== undefined) { mano('I'); N = golpea(p, w, dt); } else if (p && p.gira) { mano('I'); Z = rota(p, w, dt); } else if (p && p.util !== 'plumon') { mano('I'); D = mueve(p, w, dt); } else if (c && !(I && cm === 'I')) { if (zoom && !I) { suelta(); if (util.D && util.D.m !== 'ID') termina(); U = estira(c, t, dt); } else { mano(cm); J = jala(c, t, dt); } } else if (util.D) termina();
      // El cuerpo acompaña a la mano: se inclina hacia lo que escribe, y para jalar carga el peso y lo pasa de una pierna a la otra.
      const o = {}, mas = (k, x) => { if (mh === 'I' && !I && !F && /^[rfde]D$/.test(k)) { if (k[0] === 'r') x = -x; k = k[0] + 'I'; } o[k] = (o[k] || 0) + x; }; if (U) { const g = U.gira || 0; if (U.dos) { o.rI = -40; o.rD = 40; } o.pg = 10 * g; o.cg = 6 * g; o.pi = 1.5; if (U.e !== undefined) { o.est = .014 * sin(PI * U.e); if (E.mece) o.pl = 5 * sin(2 * PI * U.e); } } if (I) { mas('cx', -.014); mas('pg', -7 + 4 * I.a); mas('pi', 1.5 - 2.5 * I.b); mas('pl', 2 * I.b); mas('hl', -3); mas('fI', lim(-(I.v[0] + I.v[1]) * 26, -22, 22)); mas('eI', 14); }
      if (D) { mas('cx', .012 * D.a); mas('pg', 7 * D.a); mas('pi', 1 - 3 * D.b); mas('pl', -3 * D.a); mas('fD', lim((D.v[0] - D.v[1]) * 24, -26, 26)); mas('eD', 12); if (E.abierta) mas('rD', 60); }
      if (N) { mas('pg', 5 * N.a); mas('hi', 5 * N.g); mas('pi', 1.5 * N.g); mas('rD', 40); mas('dD', .8); } if (Z) { mas('rD', 50); mas('pg', 5 * Z.c); mas('pl', -3 * Z.c); mas('cx', .012 * Z.c); mas('hl', 3 * Z.c); if (E.orejas) { mas('oIr', 12 - 16 * Z.c); mas('oDr', 12 + 16 * Z.c); } mas('fD', 18 * Z.s); mas('qg', -14 * Z.c); } if (F && p.marco) { mas('rI', -60); mas('rD', 120); mas('fI', 25 * F.c); mas('fD', -20 * F.c); mas('hi', 3 * F.c); mas('hl', 6 * F.c); } else if (F && p.elige) { const d = F.d * F.bota; mas('rI', F.malo === 'I' && F.hay ? 88 - 170 * F.bota : 88); mas('rD', F.malo === 'D' && F.hay ? -88 + 170 * F.bota : -88); mas('cx', -.022 * d); mas('pl', 5 * d + 4 * F.pesa * (1 - F.bota)); mas('cl', -3 * d); mas('pg', 9 * d); mas('hg', 5 * d); mas('hl', -5 * d); mas('qg', 18 * d); mas('est', .02 * sin(PI * F.bota)); } else if (F && p.proy) { const s = F.lado === 'I' ? 1 : -1, o = F.lado, q = o === 'I' ? 'D' : 'I'; mas('r' + o, -s * 8); mas('f' + o, -10 * F.c); mas('r' + q, s * 75); mas('pg', -5 * F.c * s); mas('hl', 4 * s * F.c); if (E.orejas) { mas('o' + o + 'r', 62 * F.c); mas('o' + q + 'r', -8 * F.c); mas('op', -6 * F.c); } } else if (F && p.dos) { mas('rI', -70); mas('rD', 70); mas('pg', 9 * F.a); mas('cx', .016 * F.a); mas('est', .014 * F.b); mas('qg', -12 * F.a); } else if (F) { mas('rI', -80); mas('rD', 80); mas('hi', 3 * F.j); mas('pi', 2); }
      if (J && J.palma) { const k = J.pre * (1 - J.post), s = J.m[0] >= 0 ? 1 : -1; mas('pg', s * 9 * J.av * k); mas('cx', s * .012 * J.av * k); mas('rD', 78 * k); mas('fD', -26 * k); mas('eD', 10 * k); mas('hi', 4 * J.freno); mas('pi', 2 * k); }
      else if (J && J.hoja) { const k = J.pre * (1 - J.post), s = J.m[0]; mas('pg', s * 8 * J.av * k); if (E.orejas) { mas('oIr', (10 - 26 * s * J.av) * k); mas('oDr', (10 + 26 * s * J.av) * k); mas('oIa', -8 * k); mas('oDa', -8 * k); } mas('hl', -6 * k); mas('hi', -4 * sin(PI * J.e) * k); mas('rD', (40 - 80 * s * J.av) * k); mas('fD', -14 * k); }
      else if (J && J.seco) { const k = J.pre * (1 - J.post), s = J.m[0]; mas('rD', (30 + 90 * s * J.av) * k); mas('fD', -30 * s * J.av * k); mas('eD', 12 * k); mas('pg', s * 4 * J.av * k); mas('hl', 7 * s * J.av * k); mas('hz', .012 * k); }
      else if (J) { const B = E.brio || 1, k = J.pre * (1 - J.post) * B, s = (J.m[0] >= 0 ? 1 : -1); if (E.mece) { mas('cx', s * .03 * J.av * k); mas('cl', s * 7 * J.av * k); mas('pl', -s * 9 * J.av * k); mas('hl', -s * 5 * J.av * k); } mas('cx', s * .034 * J.av * k); mas('cg', s * 7 * J.av * k); mas('pg', s * (E.mece ? 9 : 19) * J.av * k); mas('pl', -s * 4 * J.av * k); mas('cy', -.012 * k * sin(PI * J.e)); mas('pi', (2 - 5 * J.m[1] * J.av) * k); mas('est', .016 * k * sin(PI * J.e)); if (J.brinco) { mas('cy', .02 * k * J.brinco); mas('hl', -s * 7 * J.av * k); mas('hg', s * 6 * J.av * k); } mas('eD', 18 * k); mas('qg', -s * 16 * J.av * k); }
      actor.postura(I || D || J || N || F || Z || U ? o : null);
      const libre = !p && !c, quien = (e.activa || e.hecha || { a: {} }).a.mira; if (F && !p.dos && !p.proy && !p.marco && !p.elige) mira('alumno'); else if (F) mira('punta', util.P.T); else if (libre || quien === 'alumno') { const s = P.l[e.k + 1]; if (trabaja && s && s.t0 - t < .7) { const b = s.punta(0); if (b) { const u = enTabla(w, b.x, b.y); mira('punta', mundo(u[0], u[1], .1)); } } else mira('alumno'); } else mira('punta', ((J || U) && !p ? util.D : util.I || util.D).T);
      while (kg < cola.length && cola[kg].t <= t) { const a = cola[kg++]; if (t - a.t > .6 || p || c || q && !a.sostiene) continue; fijo = !!a.sostiene; actor.gesto(a.gesto === 'enmarca' ? 'abre' : a.gesto, { sostiene: a.sostiene, lado: 'D' }); }
      actor.hablar(P.f.boca && t < P.f.dur ? +(P.f.boca[Math.floor((t + .04) / .04)] || 0) : P.f.boca ? 0 : null); return e;
    },
    calla() { actor.hablar(null); }, prepara() {},
    termina() { if (P) S = P.S1; if (util.D) termina(); baja('I'); baja('D'); actor.postura(null); actor.hablar(null); },
    espera(cara) { this.termina(); actor.expresion((Guion.CARAS[cara || 'escucha'] || ['E1'])[0]); P = null; mira('alumno'); pisa(PUBLICO, quieto()); if (!fijo) { fijo = true; actor.gesto('espera', { sostiene: true, lado: 'D' }); } },
    cara(c, gesto) { this.termina(); P = null; suelta(); actor.expresion((Guion.CARAS[c] || Guion.CARAS.calma)[0]); mira('alumno'); pisa(PUBLICO, quieto()); if (gesto) actor.gesto(gesto, { lado: 'D' }); },
    ponte(x, h, ya) { pisa(PUBLICO, ya); }, mira,
  };
}
return { PLANO, ESTILOS, diestra, guarda, ventana, entre, cuadro, dentro, luz, enTabla, zona, director, brazo, reparte, camino };
});

};
G["app/pizarra/kit.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* Lo que comparten las lecciones de la pizarra viva (docs/pizarra-viva.md): formas, textos, recortes de papel y las acciones de Tilo. Aquí solo hay datos y geometría. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../nucleo/letra-de-mano.js') : root.LetraDeMano, n ? require('../../nucleo/pizarra-viva.js') : root.PizarraViva); if (n) module.exports = api; else root.KitPizarra = api; })(typeof self !== 'undefined' ? self : this, function (Letra, Pizarra) {
'use strict';
const suma = (p, dx, dy) => [p[0] + dx, p[1] + dy], r1 = x => Math.round(x * 10) / 10;
const flecha = (p, dx, dy, pu = 4.2) => { const l = Math.hypot(dx, dy); if (l < 1.5) return [[p, suma(p, dx || .01, dy)]]; const u = [dx / l, dy / l], q = suma(p, dx, dy), k = Math.min(pu, l * .6), a = s => [q[0] - u[0] * k - s * u[1] * k * .62, q[1] - u[1] * k + s * u[0] * k * .62]; return [[p, q], [a(1), q, a(-1)]]; };
const rayitas = (a, b, k = 7) => { const r = []; for (let i = 0; i < k; i++) r.push([[a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k], [a[0] + (b[0] - a[0]) * (i + .5) / k, a[1] + (b[1] - a[1]) * (i + .5) / k]]); return r; };
const cortes = (a, b, k, w = 2.6) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), r = []; for (let i = 1; i < k; i++) { const q = [a[0] + d[0] * i / k, a[1] + d[1] * i / k]; r.push([[q[0] - d[1] / l * w, q[1] + d[0] / l * w], [q[0] + d[1] / l * w, q[1] - d[0] / l * w]]); } return r; };
const arco = (c, r, a, b, k = 12) => [Array.from({ length: k + 1 }, (_, i) => { const g = (a + (b - a) * i / k) * Math.PI / 180; return [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)]; })];
/** Una medida: la línea con sus dos topes. */
const cota = (x0, x1, y, w = 2) => [[[x0, y], [x1, y]], [[x0, y - w], [x0, y + w]], [[x1, y - w], [x1, y + w]]];
// Cada idea lleva su color en la flecha, en la palabra y en la cuenta: '[o:50 N] × 3 m'.
const texto = (t, x, y, tinta, alto = 6, mas) => { const c = typeof t === 'string' ? Pizarra.conTinta(t) : { t, tintas: [] }; return Object.assign({ tipo: 'texto', t: c.t, x, y, tinta, alto }, c.tintas.some(Boolean) ? { tintas: c.tintas } : {}, mas); };
const trazo = (de, tinta, g, mas) => Object.assign({ tipo: 'trazo', de, tinta, g }, mas), letras = (t, alto) => { const r = Letra.escribe(t, { alto }); return { l: r.trazos, ancho: r.ancho }; }, ancho = (t, alto) => Letra.escribe(Pizarra.conTinta(t).t, { alto }).ancho + .32 * alto + .6;
/** Un renglón que se escribe en varias partes, al ritmo de la voz: partes('r', '3 ÷ 5 = 0,6', [3, 7], …) → { r_0, r_1 } */
const partes = (id, t, cortes, x, y, tinta, alto, mas) => { const n = Pizarra.conTinta(t).tintas.length, c = [0, ...cortes, n], r = {}; for (let i = 0; i + 1 < c.length; i++) r[`${id}_${i}`] = texto(t, x, y, tinta, alto, Object.assign({ letras: [c[i], c[i + 1]] }, mas)); return r; };
/** El resaltador: una franja clara detrás de lo escrito. Va primero en la lista de piezas, para quedar debajo. */
const franja = (P, k, a, b, tinta) => { const p = Object.assign({}, P[k]); if (a !== undefined) { p.letras = [a, b]; p._l = undefined; } const c = Pizarra.cajaDe({ piezas: { q: p } }, 'q', {}); return trazo([[[c[0] - 1, (c[1] + c[3]) / 2], [c[2] + 1, (c[1] + c[3]) / 2]]], tinta || (p.tinta === 't' ? 'o' : p.tinta), c[3] - c[1] + 2.6, { velo: .24 }); };

// ---------- Recortes de papel, en centímetros y con la y hacia abajo desde su base ----------
const T = 'var(--trazo)', p = (d, f, w = .55, m = '') => `<path d="${d}" fill="${f}" stroke="${T}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${m}/>`;
const via = (l, c, w) => `<path d="M${l.map(q => q.map(r1).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const codo = (a, b, l, s) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.hypot(dx, dy) || 1, D = Math.min(2 * l - .01, k), h = Math.sqrt(l * l - D * D / 4); return [a[0] + dx / 2 - s * h * dy / k, a[1] + dy / 2 + s * h * dx / k]; };
/** Una persona de perfil, mirando a la derecha, de 78 unidades de alto. o: { inc, m1, m2, ropa, ropa2, gorra | sombrero, mandil, trenza, feliz } */
function gente(o) {
  const inc = o.inc || 1, cad = [0, -33], hom = [3 + inc, -55], cab = [6 + inc * 1.35, -68.5], P = 'var(--piel)', c0 = cab[0], c1 = cab[1], h0 = hom[0], h1 = hom[1];
  const pierna = (b, c) => { const a = [b, -3]; return via([cad, codo(cad, a, 16.5, -1), a], c, 7.5) + `<path d="M${b - 4} 0q0 -5 5 -5q7 1 8 5z" fill="var(--zapato)"/>`; }, brazo = (m, c, w) => via([hom, codo(hom, m, 14.5, 1), m], c, w) + `<circle cx="${m[0]}" cy="${m[1]}" r="3.4" fill="${P}"/>`;
  let s = brazo(o.m2, o.ropa2, 6) + pierna(-5, 'var(--pant2)') + pierna(5, 'var(--pant)') + p(`M${h0 - 8} ${h1 - 1}Q${h0} ${h1 - 6} ${h0 + 7} ${h1}L8 -30Q0 -27 -8 -30Z`, o.ropa, 1.5);
  if (o.mandil) s += p(`M${h0 + 1} ${h1 + 5}L${h0 + 7} ${h1 + 5}L9 -20Q4 -18 -2 -20L-3 -38Z`, o.mandil, 1.2); if (o.trenza) s += via([[c0 - 7, c1 + 1], [c0 - 11, c1 + 9], [c0 - 11, c1 + 19]], 'var(--pelo)', 4.5);
  s += `<path d="M${h0 + 1} ${h1}L${c0 - 1} ${c1 + 6}" stroke="${P}" stroke-width="6"/><circle cx="${c0}" cy="${c1}" r="8.6" fill="${P}" stroke="${T}" stroke-width="1.3"/><path d="M${c0 - 8.6} ${c1 + 1}A8.6 8.6 0 0 1 ${c0 + 6} ${c1 - 6}Q${c0 - 2} ${c1 - 4} ${c0 - 4} ${c1 + 3}Z" fill="var(--pelo)"/>`;
  s += o.sombrero ? `<path d="M${c0 - 13} ${c1 - 5.5}q13 -4.5 26 0" stroke="${o.sombrero}" stroke-width="3.6" stroke-linecap="round" fill="none"/><path d="M${c0 - 7} ${c1 - 6.5}q0 -9 7 -9t7 9z" fill="${o.sombrero}"/>` : p(`M${c0 - 8.5} ${c1 - 3}a8.7 8.7 0 0 1 17 -1h5q1 2 -1 2.5z`, o.gorra, 1);
  const x = c0 + 4.6, y = c1 - .3; s += `<ellipse cx="${x}" cy="${y}" rx="1.05" ry="1.45" fill="${T}"/>` + via([[x - 2, y - 3.3], [x + 1.6, y - 3.5]], T, .9) + `<path d="M${x - 1.2} ${y + 4.5}q1.6 ${.6 + 1.7 * (o.feliz || .4)} 3.2 -.2" fill="none" stroke="${T}" stroke-width="1.1" stroke-linecap="round"/>`; return s + brazo(o.m1, o.ropa, 6.6);
}

// ---------- Las acciones. `en` y `hasta` son palabras que dice; si no van, sigue apenas termina lo anterior ----------
const ESCRIBE = (que, en, hasta, mas) => Object.assign({ haz: 'escribe', que }, en === undefined ? {} : { en }, hasta ? { hasta } : {}, mas), DIBUJA = (que, en, hasta, mas) => Object.assign(ESCRIBE(que, en, hasta, mas), { haz: 'dibuja' }), SIEMBRA = (que, en, hasta, mas) => Object.assign(ESCRIBE(que, en, hasta, mas), { haz: 'siembra' });
const BORRA = (que, en, mas) => Object.assign({ haz: 'borra', que }, en === undefined ? {} : { en }, mas), RESALTA = (que, en, mas) => Object.assign({ haz: 'resalta', que }, en === undefined ? {} : { en }, mas), TOCA = (q, en, dura, mas) => Object.assign({ haz: 'toca', p: q, en, dura }, mas);
const RECORRE = (camino, en, hasta) => Object.assign({ haz: 'recorre', camino }, en === undefined ? {} : { en }, hasta ? { hasta } : {}), MUEVE = (V, agarra, en, dura, mas) => Object.assign({ haz: 'mueve', V, agarra }, en === undefined ? {} : { en }, dura ? { dura } : {}, mas), CAMARA = (a, en, dura) => Object.assign({ haz: 'camara', a }, en === undefined ? {} : { en }, dura ? { dura } : {});
// Con la mano: contar de a uno, comparar dos lados, tender un arco de una idea a otra, girar algo sobre un centro.
const CUENTA = (que, va, p, en, mas) => Object.assign({ haz: 'cuenta', que, va, p }, en === undefined ? {} : { en }, mas), ENFRENTA = (a, b, dif, en, mas) => Object.assign({ haz: 'enfrenta', a, b, dif }, en === undefined ? {} : { en }, mas), ENLAZA = (que, en, hasta, mas) => Object.assign(ESCRIBE(que, en, hasta, mas), { haz: 'enlaza' }), GIRA = (V, centro, agarra, en, dura, mas) => MUEVE(V, agarra, en, dura, Object.assign({ gira: centro }, mas)), PROYECTA = (que, p, x, y, en, mas) => Object.assign({ haz: 'proyecta', que, p, x, y }, en === undefined ? {} : { en }, mas), ENCUADRA = (que, p, en, mas) => Object.assign({ haz: 'encuadra', que, p }, en === undefined ? {} : { en }, mas), ELIGE = (a, b, fuera, que, en, mas) => Object.assign({ haz: 'elige', a, b }, fuera ? { fuera } : {}, que ? { que: [].concat(que) } : {}, en === undefined ? {} : { en }, mas);
/** Señala de una a cuatro cosas a la vez, para comparar: SENALA([[x, y], …], 'palabra'). En MUEVE, `con: V => [[x, y], …]` dice qué más lleva la otra mano. */
const SENALA = (p, en, dura, mas) => Object.assign({ haz: 'senala', p }, en === undefined ? {} : { en }, dura ? { dura } : {}, mas);
const NS = ['ns', 'No sé'];
return { suma, flecha, rayitas, cortes, arco, cota, texto, trazo, letras, ancho, partes, franja, T, p, via, gente, ESCRIBE, DIBUJA, SIEMBRA, BORRA, RESALTA, TOCA, RECORRE, MUEVE, CAMARA, CUENTA, ENFRENTA, ENLAZA, GIRA, PROYECTA, ENCUADRA, ELIGE, SENALA, NS };
});

};
G["herramientas/teoria-mundos/viaje.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* El guion de un mundo: qué cambia en cada frase y cuándo. Sin DOM ni dibujo. El estado es una lista de números y nombres, y sale entero
   de (frase, segundo): por eso se puede pausar, repetir una frase o saltar sin que nada quede a medias.
     Viaje.planear(S, frase, acciones) → plan { l, dur, S0, S1 }      Viaje.en(plan, t) → { S, hecho }
   Una acción: { en, dura, pon: { variable: valor }, lineal }   y, aparte de `pon`, los tres traslados: `camara`, `tilo` y `mundo` (a dónde va).
     en: segundo, palabra que se dice en la frase («metros», «metros#2») o nada (apenas acaba la anterior); `mas` suma segundos.
     gesto, lado, cara, mira, senala: qué hace Tilo desde ese momento.
     hasta: la palabra en que termina, en vez de `dura`. curva: cómo avanza, de 0 a 1 (por ejemplo, un frenado).
   Los números van de donde estaban al valor pedido; los nombres y sí/no cambian al empezar. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Viaje = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = u => u * u * u * (u * (6 * u - 15) + 10), limpia = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const TRASLADO = ['camara', 'tilo', 'mundo'], DURA = { camara: 1.4, tilo: 1.1, mundo: 1.6 }, HACE = ['gesto', 'lado', 'cara', 'mira', 'senala'];
function cuando(f, en, antes, final) {
  if (en === undefined) return antes; if (typeof en === 'number') return en; if (en === 'fin') return f.dur;
  const [w, n] = en.split('#'), l = (f.palabras || []).filter(p => limpia(p[0]) === limpia(w)), p = l[(+n || 1) - 1]; if (!p) throw new Error(`${f.id}: no dice «${en}»`); return p[final ? 2 : 1];
}
function planear(S0, f, acciones) {
  let antes = 0, fin = 0; const l = (acciones || []).map(a => { const t0 = Math.max(0, cuando(f, a.en, antes) + (a.mas || 0)), tr = TRASLADO.find(k => a[k] !== undefined), d = a.hasta !== undefined ? Math.max(.1, cuando(f, a.hasta, antes, 1) - t0) : a.dura === undefined ? (tr ? DURA[tr] : a.pon ? .5 : 0) : a.dura; antes = t0 + d; fin = Math.max(fin, antes); return Object.assign({}, a, { t0, t1: t0 + d }); });
  const p = { f, l, S0, dur: Math.max(f.dur || 0, fin) }; p.S1 = en(p, p.dur + 1e-6).S; return p;
}
/** El estado en el segundo t. `hecho`: cuántas acciones de Tilo ya empezaron, para disparar cada gesto una sola vez. */
function en(p, t) {
  const S = Object.assign({}, p.S0); let hecho = 0;
  p.l.forEach((a, i) => { if (t < a.t0) return; const z = a.t1 > a.t0 ? lim((t - a.t0) / (a.t1 - a.t0), 0, 1) : 1, u = a.curva ? a.curva(z) : a.lineal ? z : suave(z);
    for (const [k, v] of Object.entries(a.pon || {})) S[k] = typeof v === 'number' && typeof S[k] === 'number' ? S[k] + (v - S[k]) * u : v;
    for (const k of TRASLADO) if (a[k] !== undefined) S[k] = a[k] === S[k].a ? S[k] : Object.assign({ de: S[k].a, a: a[k], u, modo: a.modo }, a.marco ? { marco: a.marco } : {});
    for (const k of HACE) if (a[k] !== undefined) { if (k === 'cara' || k === 'mira' || k === 'senala') S[k] = a[k]; hecho = i + 1; } });
  return { S, hecho };
}
const quieta = a => ({ de: a, a, u: 1 });
return { planear, en, quieta, suave };
});

};
G["herramientas/teoria-mundos/acciones.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* Las palabras con que se escribe una lección de un mundo: poner un valor, escribir, señalar, entrar por la pizarra y volver.
     AccionesMundo(piezas, inicio, mundo) → { pon, ya, escribe, mira, senala, suelta, calla, cero, entra, vuelve, ve, pisa, casa, mudas, LETRAS }
     ve('farol', 'girar', { lado: 'I' })  se acerca flotando a un punto del mundo · pisa('mesa', …)  lo mismo, de pie · casa('fin')  vuelve a su disco, que es donde se queda quieto
       Se mueve por una razón: ir a lo que toca mirar, mostrarlo desde el otro lado, darle sitio al alumno. Antes de una pregunta, siempre en casa.
   Cada una arma acciones de viaje.js; aquí no hay nada de ninguna lección. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.AccionesMundo = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
return function (piezas, inicio, mundo) {
  const LETRAS = Object.keys(inicio).filter(k => /^(r[A-Z0-9]|r\dq|p\d|w\d)/.test(k)), cero = (l, mas) => Object.assign(Object.fromEntries(l.map(k => [k, 0])), mas), calla = (en = 0, mas) => ({ en, dura: .25, pon: cero(LETRAS, mas) });
  const pon = (o, en, dura = .5, mas) => Object.assign({ en, dura, pon: o }, mas), ya = (o, en = 0) => pon(o, en, 0), escribe = (id, en, hasta, mas) => Object.assign({ en, lineal: 1, pon: { ['w_' + id]: 1 }, senala: 'pluma', mira: 'pluma' }, hasta === undefined ? { dura: .6 } : typeof hasta === 'number' ? { dura: hasta } : { hasta }, mas), mira = (q, en = 0, gesto) => Object.assign({ en, mira: q }, gesto ? { gesto } : {}), senala = (q, en) => ({ en, senala: q, mira: q }), suelta = (en = 'fin', gesto) => Object.assign({ en, senala: null, mira: 'alumno' }, gesto ? { gesto } : {});
  /** lado: 'D', 'I', 'arriba' o 'abajo' (si falta, donde haya sitio) · al: qué parte del alto mide · r: cuánto ocupa la cosa · alto: más arriba o más abajo · dura: segundos · camina: va andando si los dos sitios están en el mismo piso. */
  // Van lineales: el arranque y el frenado los pone cada uno en nucleo/paseo.js.
  const sitio = (en, punto, o) => [en, punto, ...['lado', 'al', 'r', 'ry', 'alto', 'hacia', 'talla'].filter(k => o[k] !== undefined).map(k => `${k}=${o[k]}`)].join(':'), va = (tilo, en, o) => Object.assign({ en, tilo, dura: o.dura === undefined ? 1.3 : o.dura }, o.mas ? { mas: o.mas } : {}, o.hasta ? { hasta: o.hasta } : {}, { lineal: 1 }, o.camina ? { modo: 'camina' } : {}), ve = (punto, en = 0, o = {}) => va(sitio('junto', punto, o), en, o), pisa = (punto, en = 0, o = {}) => va(sitio('piso', punto, o), en, o), casa = (en = 'fin', dura = 1.2, mas) => va('disco', en, { dura, mas });
  /** Por la pizarra hacia el mundo, o del mundo a la pizarra. */
  const entra = (camara, marco, en = 0, dura = 1.7) => [{ en, camara, dura }, { en, tilo: 'disco', dura }, { en, mundo, modo: 'marco', marco, dura }], vuelve = (toma, marco, en = 0, dura = 1.6) => [ya(Object.assign(cero(Object.keys(piezas).map(k => 'w_' + k)), toma ? { estampa: { mundo, toma, marco }, w_dib: 1 } : { w_dib: 0 }), en), { en, camara: 'tabla', dura }, { en, tilo: 'tabla', dura }, { en, mundo: 'salon', modo: 'marco', marco, dura }];
  /** Frases sin voz: { id: [segundos, parte, subtítulo] }. */
  const mudas = l => Object.fromEntries(Object.entries(l).map(([id, [dur, p, sub = '']]) => [id, { id, dur, sub, palabras: [], boca: '', mudo: 1, aire: .1, p, cara: 'calma' }]));
  return { pon, ya, escribe, mira, senala, suelta, calla, cero, entra, vuelve, ve, pisa, casa, mudas, LETRAS };
};
});

};
G["herramientas/teoria-mundos/taller3d.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* Las piezas con que se arma cualquier mundo de la teoría: mallas juntas en una sola, cielo, niebla, árboles, la barra de energía,
   letreros que siempre se leen y la luz que sale de la mano. Recibe three.js y no sabe de lecciones. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Taller3D = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, mez = (a, b, u) => a + (b - a) * u;
/** Un color por idea, y nada más los usa: carmín la potencial, celeste la cinética, oro lo que Tilo señala. */
const COLOR = { pot: '#d3245f', cin: '#1fb4ea', oro: '#ffcf45', tinta: '#241c38', crema: '#fff6e6', texpot: '#a8124a', texcin: '#0a6a96' };
function abrir(T) {
  const At = Object.getPrototypeOf(T.Float32BufferAttribute), v3 = (x, y, z) => new T.Vector3(x, y, z), col = c => new T.Color(c);
  let az = 7; const azar = (a = 0, b = 1) => { az = az * 16807 % 2147483647; return a + (b - a) * az / 2147483647; }, semilla = n => { az = n; };
  const pos = (x = 0, y = 0, z = 0, r = [0, 0, 0], s = 1) => new T.Matrix4().compose(v3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? v3(...s) : v3(s, s, s));
  /** Junta mallas en una: [[geometría, matriz, color, sombra?]…]. `sombra` oscurece hacia abajo: [y0, y1, cuánto]. Un mundo entero queda en pocas llamadas. */
  function junta(l) {
    let n = 0, m = 0; for (const [g] of l) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), I = n > 65535 ? new Uint32Array(m) : new Uint16Array(m), p = v3(), q = new T.Matrix4(), c2 = new T.Color(); let a = 0, b = 0;
    for (const [g, M, c, so] of l) {
      const gp = g.attributes.position, gn = g.attributes.normal, k = gp.count; q.copy(M).invert().transpose(); if (!Array.isArray(c)) c2.set(c);
      for (let i = 0; i < k; i++) { p.fromBufferAttribute(gp, i).applyMatrix4(M); P.set([p.x, p.y, p.z], (a + i) * 3); let o = 1; if (so) o = mez(1 - so[2], 1, suave((p.y - so[0]) / (so[1] - so[0]))); p.fromBufferAttribute(gn, i).transformDirection(q); N.set([p.x, p.y, p.z], (a + i) * 3); C.set([c2.r * o, c2.g * o, c2.b * o], (a + i) * 3); }
      if (g.index) for (let i = 0; i < g.index.count; i++) I[b + i] = a + g.index.getX(i); else for (let i = 0; i < k; i++) I[b + i] = a + i; a += k; b += g.index ? g.index.count : k;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(new At(I, 1)); g.computeBoundingSphere(); return g;
  }
  const mate = (op = {}) => new T.MeshLambertMaterial(Object.assign({ vertexColors: true }, op)), malla = (l, op = {}) => { const m = new T.Mesh(junta(l), op.mat || mate(op.lado ? { side: T.DoubleSide } : {})); m.castShadow = op.sombra !== false; m.receiveShadow = op.recibe !== false; return m; };
  const caja = (x, y, z) => new T.BoxGeometry(x, y, z), palo = (r, h, n = 8, r2 = r) => new T.CylinderGeometry(r2, r, h, n), bola = (r, n = 10) => new T.SphereGeometry(r, n, Math.max(5, n * .7 | 0)), cono = (r, h, n = 9) => new T.ConeGeometry(r, h, n);
  /** De a hasta b: la matriz de un palo de largo 1. */
  const entre = (a, b, g = 1) => { const A = v3(...a), B = v3(...b), d = B.clone().sub(A), l = d.length() || 1; return new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.multiplyScalar(1 / l)), v3(g, l, g)); };
  /** Un tubo por una lista de marcos [{ p, u, r }] (punto, arriba, derecha), corrido (x, y) del centro. */
  function tubo(F, x, y, rad, n = 6) {
    const P = [], N = [], I = []; F.forEach((f, i) => { for (let j = 0; j < n; j++) { const a = j / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), e = [0, 1, 2].map(k => f.r[k] * c + f.u[k] * s); N.push(...e); P.push(...[0, 1, 2].map(k => f.p[k] + f.r[k] * x + f.u[k] * y + e[k] * rad)); } if (i) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n; I.push(a, b, a + n, b, b + n, a + n); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  }
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  /** El marco del riel en `s`: hacia dónde va, arriba (con peralte hacia donde dobla) y la derecha. */
  const marco = (R, s, peralte = .5) => { const e = R.en(s), u0 = uni([e.c[0] * peralte, 1, e.c[2] * peralte]), r = uni(cruz(e.d, u0)); return { p: e.p, d: e.d, r, u: cruz(r, e.d) }; };
  /** La montaña rusa: dos rieles, su viga, durmientes y patas hasta el piso. */
  function riel(R, op = {}) {
    const g = new T.Group(), F = [], paso = op.paso || .9, piso = op.piso || (() => 0); for (let s = 0; s <= R.largo + .01; s += paso) F.push(marco(R, Math.min(s, R.largo), op.peralte));
    const M = new T.Matrix4(), l = [[tubo(F, -.62, 0, .115), M, op.riel || '#fff3df'], [tubo(F, .62, 0, .115), M, op.riel || '#fff3df'], [tubo(F, 0, -.42, .23, 8), M, op.viga || '#7a4fd0']];
    const tr = caja(1.42, .1, .2), q = new T.Matrix4(); for (let s = .6; s < R.largo; s += op.durmiente || 1.5) { const f = marco(R, s, op.peralte); q.makeBasis(v3(...f.r), v3(...f.u), v3(...f.d.map(x => -x))); q.setPosition(...f.p.map((x, k) => x - f.u[k] * .16)); l.push([tr, q.clone(), op.viga || '#7a4fd0']); }
    const pa = palo(1, 1, 7), PA = op.pata || '#e9dcc9'; for (let s = 2; s < R.largo - 1; s += op.cada || 7) { const f = marco(R, s, op.peralte), y0 = piso(f.p[0], f.p[2]), top = f.p.map((x, k) => x - f.u[k] * .5 - (k === 1 ? .32 : 0)); if (top[1] - y0 < 1.1) continue; if (op.muro && op.muro(l, top, pa, entre, PA)) continue; const ab = Math.min(2.2, .5 + (top[1] - y0) * .09); for (const z of [-1, 1]) l.push([pa, entre([top[0], y0 - .1, top[2] + z * ab], top, .13), PA, [y0 - .5, y0 + 4, .35]]); if (top[1] - y0 > 9) { const m = (top[1] + y0) / 2; l.push([pa, entre([top[0], m, top[2] - ab / 2], [top[0], m, top[2] + ab / 2], .09), PA]); } }
    g.add(malla(l)); return g;
  }
  /** El carrito: 2,3 m de largo, abierto arriba. El origen está sobre el riel y avanza hacia +z. */
  function carrito(c = '#f39a1c') {
    const s = new T.Shape(); s.moveTo(-1.1, .25); s.quadraticCurveTo(-1.32, .7, -1.12, 1.12); s.lineTo(.25, .92); s.quadraticCurveTo(.95, 1.0, 1.28, .5); s.quadraticCurveTo(1.36, .25, 1.1, .2); s.lineTo(-1.1, .25);
    const lado = new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 2, curveSegments: 6 }), y = Math.PI / 2, l = [];
    for (const x of [-.72, .6]) l.push([lado, new T.Matrix4().makeRotationY(-y).setPosition(x + .12, 0, 0), c]);
    l.push([caja(1.3, .1, 2.2), pos(0, .3, 0), '#5a3d2b'], [caja(1.32, .8, .1), pos(0, .72, -1.14, [-.12, 0, 0]), c], [caja(1.3, .62, .1), pos(0, .55, 1.1, [.5, 0, 0]), c], [new T.TorusGeometry(.34, .05, 6, 16), pos(0, .62, 1.27, [.35, 0, 0], [1, .6, 1]), '#fff3df']);
    l.push([caja(.03, .1, 1.7), pos(-.775, .55, -.1), '#fff3df'], [caja(.03, .1, 1.7), pos(.775, .55, -.1), '#fff3df'], [palo(.045, 1.24, 8), pos(0, 1.24, .42, [0, 0, y]), '#e8edf2'], [palo(.04, .9, 6), pos(-.55, .8, .45), '#e8edf2'], [palo(.04, .9, 6), pos(.55, .8, .45), '#e8edf2']);
    for (const x of [-.62, .62]) for (const z of [-.75, .75]) l.push([palo(.19, .12, 14), pos(x, .19, z, [0, 0, y]), '#3a3348'], [palo(.09, .14, 10), pos(x, .19, z, [0, 0, y]), '#e8edf2']);
    const g = new T.Group(); g.add(malla(l)); return g;
  }
  const M4 = new T.Matrix4();
  /** Pone algo sobre el riel, mirando hacia donde avanza. */
  function enRiel(o, R, s, peralte) { const f = marco(R, s, peralte); M4.makeBasis(v3(...f.r).negate(), v3(...f.u), v3(...f.d)); o.position.set(...f.p.map((x, k) => x + f.u[k] * .12)); o.quaternion.setFromRotationMatrix(M4); return f; }

  // ---------- Cielo, niebla y plantas ----------
  function cielo(r, tonos) { const g = new T.SphereGeometry(r, 28, 18), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color(), b = new T.Color(); for (let i = 0; i < p.count; i++) { const u = lim(p.getY(i) / r * 1.05 + .06, 0, 1), k = tonos.findIndex(q => u <= q[0]), q1 = tonos[k < 0 ? tonos.length - 1 : k], q0 = tonos[Math.max(0, k - 1)]; a.set(q0[1]); b.set(q1[1]); a.lerp(b, q1[0] === q0[0] ? 1 : suave((u - q0[0]) / (q1[0] - q0[0]))); c.set([a.r, a.g, a.b], i * 3); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false })); m.renderOrder = -10; m.frustumCulled = false; return m; }
  const niebla = (c, cerca, lejos) => ({ isFog: true, name: '', color: col(c), near: cerca, far: lejos });
  /** Árboles en una sola malla: [[x, y, z, alto, tono]…]. Copas de bolas, más oscuras abajo. */
  function bosque(l, op = {}) { const a = [], b = bola(1, op.lejos ? 7 : 9), t = palo(.09, 1, 6, .06); for (const [x, y, z, h, c] of l) { a.push([t, pos(x, y + h * .25, z, [0, 0, 0], [h, h * .5, h]), op.tronco || '#7b5637']); if (op.pino) for (let i = 0; i < 3; i++) a.push([cono(1, 1, 8), pos(x, y + h * (.42 + i * .2), z, [0, azar(0, 3), 0], [h * (.3 - i * .07), h * .36, h * (.3 - i * .07)]), c, [y + h * .2, y + h, .4]]); else for (const [dx, dy, dz, r] of [[0, .68, 0, .3], [.17, .56, .08, .21], [-.17, .57, -.05, .22], [.02, .55, -.17, .2], [-.03, .56, .18, .2]].slice(0, op.lejos ? 3 : 5)) a.push([b, pos(x + dx * h, y + dy * h, z + dz * h, [0, azar(0, 6), 0], h * r * azar(.92, 1.08)), c, [y + h * .3, y + h * .9, .42]]); } return malla(a, op.lejos ? { sombra: false } : undefined); }
  function nube(l) { const a = [], b = bola(1, 10); for (const [x, y, z, s] of l) for (const [dx, dy, r] of [[0, 0, 1], [1.1, -.15, .75], [-1.1, -.12, .8], [2, -.3, .5], [-1.95, -.3, .52], [.5, .45, .7]]) a.push([b, pos(x + dx * s, y + dy * s, z, [0, 0, 0], [r * s, r * s * .72, r * s * .7]), '#ffffff', [y - s * .9, y + s * .6, .16]]); const m = malla(a, { sombra: false, recibe: false }); m.material.fog = false; m.material.emissive = col('#8f98a8'); return m; }

  // ---------- La barra de energía ----------
  /** Del piso hasta la altura de salida. `pon(altura del que baja, k)`: abajo, carmín, lo que le queda; arriba, celeste, lo que ya bajó. Una raya por metro. */
  function barra(H, op = {}) {
    const g = new T.Group(), r = op.r || .42, plano = (c, e = .42) => new T.MeshPhongMaterial({ color: c, emissive: col(c).multiplyScalar(e), shininess: 60, specular: '#8a8a8a', fog: false }), base = new T.CylinderGeometry(1, 1, 1, 20, 1, true); base.translate(0, .5, 0);
    const pot = new T.Mesh(base, plano(COLOR.pot)), cin = new T.Mesh(base, plano(COLOR.cin)), funda = new T.Mesh(base, new T.MeshBasicMaterial({ color: COLOR.tinta, side: T.BackSide, fog: false }));
    const ra = []; for (let y = H / 4; y < H; y += H / 4) ra.push([new T.TorusGeometry(r + .01, .075, 5, 20), pos(0, y, 0, [Math.PI / 2, 0, 0]), COLOR.crema]); const rayas = malla(ra, { mat: new T.MeshBasicMaterial({ vertexColors: true, fog: false }), sombra: false, recibe: false });
    const aro = new T.Mesh(new T.TorusGeometry(r + .1, .13, 8, 24), new T.MeshBasicMaterial({ color: COLOR.crema, fog: false })), tapa = new T.Mesh(new T.CylinderGeometry(r + .2, r + .2, .3, 20), new T.MeshBasicMaterial({ color: COLOR.oro, fog: false })), pie = new T.Mesh(new T.CylinderGeometry(r + .35, r + .5, .35, 20), new T.MeshBasicMaterial({ color: COLOR.tinta, fog: false })), brazo = new T.Mesh(new T.CylinderGeometry(.09, .09, 1, 8), aro.material);
    aro.rotation.x = Math.PI / 2; for (const m of [pot, cin, funda, aro, tapa, pie, brazo, rayas]) { m.castShadow = false; m.frustumCulled = false; g.add(m); }
    return { g, H, pon(y, k = 1, a) { const h = Math.max(.001, H * suave(k)); y = lim(y, 0, h); pot.scale.set(r, Math.max(.001, y), r); cin.scale.set(r, Math.max(.001, h - y), r); cin.position.y = y; cin.visible = h - y > .02; pot.visible = y > .02; funda.scale.set(r + .09, h, r + .09); tapa.position.y = h; aro.position.y = y; aro.visible = k > .98; rayas.visible = k > .98; g.visible = k > .01; brazo.visible = !!a && k > .98; if (a) { const d = v3(a[0] - g.position.x, 0, a[2] - g.position.z), l = d.length(); brazo.position.set(d.x / 2, y, d.z / 2); brazo.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); brazo.scale.set(1, l, 1); } } };
  }

  /** Una flecha de bulto: `pon(desde, hacia, largo, cuánto se ve)`. Crece desde su origen y la punta no se aplasta. */
  function flecha(en, c, r = .034) { const g = new T.Group(), mt = new T.MeshPhongMaterial({ color: c, emissive: new T.Color(c).multiplyScalar(.4), shininess: 50, specular: '#777777', fog: false }), a = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14), mt), b = new T.Mesh(new T.ConeGeometry(r * 2.7, 1, 18), mt); a.geometry.translate(0, .5, 0); g.add(a, b); en.add(g); const Y = v3(0, 1, 0); return { g, pon(p, d, l, k) { g.visible = k > .01 && l > .005; if (!g.visible) return; l *= suave(k); const h = Math.min(r * 5, l * .55); g.position.set(...p); g.quaternion.setFromUnitVectors(Y, v3(...d)); a.scale.set(1, Math.max(.001, l - h * .9), 1); b.scale.set(1, h, 1); b.position.y = l - h / 2; } }; }

  // ---------- Letreros ----------
  const LETRA = '"Archivo",system-ui,sans-serif';
  /** Un letrero de tamaño fijo en pantalla: `mide(px)` es su alto de letra. Líneas: [[texto, color, peso]…]. */
  function letrero(lineas, op = {}) {
    const E = 3, tam = 30, c = document.createElement('canvas'), x = c.getContext('2d'), f = (p, t) => `${p || 700} ${t * E}px ${LETRA}`, alto = i => (i && op.chica ? .74 : 1) * tam; let w = 0; lineas.forEach(([t, , p], i) => { x.font = f(p, alto(i)); w = Math.max(w, x.measureText(t).width / E); }); const pad = 13, H = lineas.reduce((a, _, i) => a + alto(i) * 1.18, 0) + pad * 1.3, W = w + pad * 2.4; c.width = Math.ceil(W * E); c.height = Math.ceil(H * E);
    const r = 13 * E; x.fillStyle = op.fondo || 'rgba(255,250,242,.96)'; x.beginPath(); x.moveTo(r, 0); x.arcTo(c.width, 0, c.width, c.height, r); x.arcTo(c.width, c.height, 0, c.height, r); x.arcTo(0, c.height, 0, 0, r); x.arcTo(0, 0, c.width, 0, r); x.closePath(); x.fill(); if (op.borde) { x.lineWidth = 3.2 * E; x.strokeStyle = op.borde; x.save(); x.clip(); x.lineWidth *= 2; x.stroke(); x.restore(); }
    let y = pad * .72 * E; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; lineas.forEach(([t, k, p], i) => { const a = alto(i); x.font = f(p, a); x.fillStyle = k || COLOR.tinta; y += a * 1.18 * E; x.fillText(t, c.width / 2, y - a * .28 * E); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true, fog: false, toneMapped: false })); s.renderOrder = 50; s.center.set(...(op.ancla || [.5, .5])); s.visible = false;
    s.userData = { W: W / tam, H: H / tam, px: op.px || 1, t: lineas.map(l => l[0]).join(' ') }; return s;
  }
  /** Después de mover la cámara: cada letrero toma su tamaño en píxeles. `u`: metros por píxel a un metro del ojo. Con `ancho` (px de pantalla), el letrero se corre lo justo para no salirse por un lado. */
  const v = v3(); function escala(s, cam, u, px, k = 1, ancho = 0) { s.visible = k > .02; if (!s.visible) return; s.getWorldPosition(v); const d = v.applyMatrix4(cam.matrixWorldInverse).z * -1, e = Math.max(.01, d) * u * px * s.userData.px * (.72 + .28 * suave(k)); s.scale.set(s.userData.W * e, s.userData.H * e, 1); s.material.opacity = suave(k); const o = s.userData, a = o.ancla || (o.ancla = s.center.x); s.center.x = a; if (ancho && d > .01) { const x = s.getWorldPosition(v).project(cam).x, w = 2 * s.scale.x / (d * u) / ancho, m = 1 - 16 / ancho; if (Math.abs(x) < 1.1 && w < 2 * m) s.center.x = a + Math.max(0, (x + (1 - a) * w - m) / w) - Math.max(0, (-m - x + a * w) / w); } }

  // ---------- La luz de la mano ----------
  /** Un hilo de luz de la mano a lo que señala, con chispas que van hacia allá. `op.tinta`: el color del plumón cuando escribe. */
  function hilo() {
    const n = 24, g = new T.BufferGeometry(), p = new T.Float32BufferAttribute(new Float32Array((n + 1) * 6), 3), c = new T.Float32BufferAttribute(new Float32Array((n + 1) * 8), 4), I = []; for (let i = 0; i < n; i++) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setAttribute('position', p); g.setAttribute('color', c); g.setIndex(I);
    const G = new T.Group(), m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, fog: false })), k0 = col(COLOR.oro), ch = []; let prende = 0, antes = null; m.frustumCulled = false; m.renderOrder = 40; G.add(m);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), d = x.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,232,150,.95)'); d.addColorStop(1, 'rgba(255,200,60,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const mt = () => new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false });
    for (let i = 0; i < 7; i++) { const s = new T.Sprite(mt()); s.renderOrder = 41; G.add(s); ch.push(s); }
    /** e(d): metros por píxel a una distancia d del ojo. */
    return { g: G, textura: tx, pon(a, b, k, t, cam, u, op = {}) { G.visible = k > .02; if (!G.visible) return; const kc = op.tinta ? col(op.tinta) : k0, gr = op.tinta ? 1.5 : 2.1; prende = b === antes ? prende + 1 / 60 : 0; antes = b; const A = v3(...a), B = v3(...b), L = A.distanceTo(B), o = cam.position, q = v3(), w = v3(), an = v3(), dist = z => Math.max(.05, z.distanceTo(o));
      const en = z => { if (op.camino) return v3(...op.camino(z)); const r = A.clone().lerp(B, z); r.y += Math.sin(Math.PI * z) * Math.min(L * .05, .2); return r; }; // `op.camino`: cada quien lanza su luz como mueve la pizarra (PizarraMagica.camino)
      for (let i = 0; i <= n; i++) { const z = i / n, r = en(z), s = en(Math.min(1, z + .02)).sub(en(Math.max(0, z - .02))); q.copy(r).sub(o); w.copy(s).cross(q).normalize().multiplyScalar(dist(r) * u * gr); p.setXYZ(2 * i, r.x + w.x, r.y + w.y, r.z + w.z); p.setXYZ(2 * i + 1, r.x - w.x, r.y - w.y, r.z - w.z); const al = z > k * 1.02 ? 0 : .92; for (const j of [0, 1]) c.setXYZW(2 * i + j, kc.r, kc.g, kc.b, op.tinta ? al * .7 : al); } p.needsUpdate = c.needsUpdate = true;
      ch.forEach((s, i) => { const z = i === 0 ? 0 : i === 1 ? k : ((t * .55 + i / 5) % 1), r = en(Math.min(z, k)), px = i === 0 ? (op.tinta ? 18 : 30) : i === 1 ? (op.tinta ? 22 : 46 + 6 * Math.sin(t * 5)) : op.tinta ? 11 : 20; s.position.copy(r); s.scale.setScalar(dist(r) * u * px); s.material.opacity = z > k ? 0 : 1; }); void an; } };
  }
  return { T, At, COLOR, v3, col, azar, semilla, pos, junta, mate, malla, caja, palo, bola, cono, entre, tubo, marco, riel, carrito, enRiel, cielo, niebla, bosque, nube, barra, flecha, letrero, escala, hilo, lim, suave, mez, uni, cruz };
}
return { abrir, COLOR, lim, suave, mez };
});

};
G["herramientas/teoria-mundos/salon-3d.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* El salón de Mesa en 3D (app/sala/aula, sin tocarlo), para cualquier lección que empiece o termine en él.
     Salon3D.abrir(K, { json, aula, Aula, Modulo }) → { escena, mat }      `mat`: sus materiales, para bajarle la luz */
(function (root, fabrica) { root.Salon3D = fabrica(); if (typeof module === 'object' && module.exports) module.exports = root.Salon3D; })(typeof window !== 'undefined' ? window : globalThis, function () {
'use strict';
async function abrir(K, op) {
  const T = K.T, esc = new T.Scene(); let mat = null; const base = op.aula, plano = await op.json(base + 'plano.json');
  const [A, ...mod] = await Promise.all([op.Aula.malla(T, base + 'aula'), ...['fisica', 'quimica', 'razonamiento-verbal', 'razonamiento-matematico'].map(c => op.Modulo.cargar(c, { THREE: T, base }).catch(() => null))]);
  esc.add(A.grupo); mat = [A.mat]; for (const m of mod) if (m) { const s = plano.modulos[m.curso].sitio; m.grupo.position.set(s[0], 0, -s[1]); m.grupo.rotation.y = s[2] * Math.PI / 180; m.grupo.traverse(o => { if (o.material && o.material.map) mat.push(o.material); }); esc.add(m.grupo); }
  // El piso es aparte, como en la app: losetas con su luz horneada (aquí sin el encerado).
  { const [iL, iP] = await Promise.all([op.Aula.imagen(base + 'loseta.webp'), op.Aula.imagen(base + 'aula-piso.webp')]), A2 = plano.ancho / 2, L2 = plano.largo, gp = new T.BufferGeometry(); gp.setAttribute('position', new T.Float32BufferAttribute([-A2, 0, 0, A2, 0, 0, A2, 0, -L2, -A2, 0, -L2], 3)); gp.setAttribute('uv', new T.Float32BufferAttribute([-A2 / 2, 0, A2 / 2, 0, A2 / 2, L2 / 2, -A2 / 2, L2 / 2], 2)); gp.setAttribute('uv1', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); gp.setIndex([0, 1, 2, 0, 2, 3]);
    const suelo = new T.MeshBasicMaterial({ map: op.Aula.textura(T, iL, { repite: true, lineal: true, anis: 8 }), lightMap: op.Aula.textura(T, iP, { canal: 1 }), lightMapIntensity: 2 * Math.PI }); mat.push(suelo); esc.add(new T.Mesh(gp, suelo)); }
  return { escena: esc, mat };
}
return { abrir };
});

};
G["herramientas/teoria-mundos/pizarra-3d.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* La pizarra como un objeto más del lugar: se escribe en ella con la letra del compañero (nucleo/letra-de-mano.js) y puede abrirse como ventana.
     Pizarra3D.abrir(K, { w, h, piezas, marcos }) → { g, pinta(S), punta(S), punto(x, y), esquinas(marco), textura, dibujo(marco, trazos) }
   w, h y todo lo escrito van en centímetros, con la y hacia arriba. Las piezas son las de app/pizarra/kit.js: texto, trazo y granos.
   Cuánto se ve de cada una lo dice el estado: S.w_<pieza>, de 0 a 1. Nada aparece sin su acción. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../nucleo/pizarra-viva.js') : root.PizarraViva); if (n) module.exports = api; else root.Pizarra3D = api; })(typeof self !== 'undefined' ? self : this, function (P) {
'use strict';
const TINTA = { t: '#2d2340', o: '#a95300', e: '#0f6690', h: '#b02352', i: '#0a6f67', n: '#6b46b8', v: '#9c1f19', m: '#8a6236' }, PAPEL = '#fbf7ee', lim = (x, a, b) => Math.max(a, Math.min(b, x));
/** El pintor, sin 3D: sirve igual para un lienzo suelto. `k`: píxeles por centímetro. */
function pintor(x, def, k) {
  const X = a => a * k, Y = b => (def.h - b) * k, camino = t => { x.beginPath(); t.forEach((p, i) => (i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1])))); }, rutas = new Map(), ruta = (id, T) => { const r = rutas.get(id); if (r && r.T === T) return r.R; const R = P.ruta(T); rutas.set(id, { T, R }); return R; };
  const luz = (S, p) => (p.apaga ? 1 - .82 * lim(S[p.apaga] || 0, 0, 1) : 1);
  function una(id, p, u, S) {
    x.globalAlpha = luz(S, p); x.lineCap = p.velo ? 'butt' : 'round'; x.lineJoin = 'round';
    if (p.tipo === 'granos' && p.vuela) { const V = 5; for (let i = 0; i < p.n; i++) { const f = lim((u * (p.n + V) - i) / V, 0, 1); if (f <= 0) continue; const a = p.vuela, b = p.en(i, S), e = f * f * (3 - 2 * f), l = p.q * (.55 + .45 * e) * k; x.fillStyle = TINTA[b[2] || p.tinta]; x.beginPath(); x.roundRect(X(a[0] + (b[0] - a[0]) * e) - l / 2, Y(a[1] + (b[1] - a[1]) * e + Math.sin(Math.PI * e) * 6) - l / 2, l, l, .5 * k); x.fill(); } return; }      // vienen volando de donde se vieron
    if (p.tipo === 'granos') { for (let i = 0; i < p.n; i++) { const f = lim(u * p.n - i, 0, 1), q = p.en(i, S); if (!q || f <= 0) continue; const l = p.q * (f < 1 ? f * 1.12 : 1) * k; x.fillStyle = TINTA[q[2] || p.tinta]; x.beginPath(); x.roundRect(X(q[0]) - l / 2, Y(q[1]) - l / 2, l, l, .5 * k); x.fill(); } return; }
    const T = P.trazosDe(p, S), l = u >= 1 ? T : P.hasta(T, ruta(id, T), u), w = (p.g || (p.alto || 7) * .135) * k; if (p.velo) x.globalAlpha *= p.velo; x.lineWidth = w; for (const t of l) { x.strokeStyle = TINTA[t.tinta || p.tinta] || TINTA.t; camino(t); x.stroke(); }
  }
  return { TINTA, limpia() { x.globalAlpha = 1; x.fillStyle = PAPEL; x.fillRect(0, 0, def.w * k, def.h * k); }, una, ruta };
}
const dentro = q => q[0] >= 0 && q[0] <= 1 && q[1] >= 0 && q[1] <= 1;
/** La parte de un segmento que cae dentro del cuadro de 0 a 1, o null. */
function corta(a, b) { let u = 0, v = 1; for (const i of [0, 1]) { const d = b[i] - a[i]; if (Math.abs(d) < 1e-9) { if (a[i] < 0 || a[i] > 1) return null; continue; } const p = (0 - a[i]) / d, q = (1 - a[i]) / d; u = Math.max(u, Math.min(p, q)); v = Math.min(v, Math.max(p, q)); } if (u > v) return null; const en = z => [a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z]; return [en(u), en(v)]; }
function abrir(K, def) {
  const T = K.T, k = def.pixeles || 9, c = document.createElement('canvas'); c.width = Math.round(def.w * k); c.height = Math.round(def.h * k); const x = c.getContext('2d'), pin = pintor(x, def, k), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; tx.generateMipmaps = false; tx.minFilter = T.LinearFilter;
  const g = new T.Group(), W = def.w / 100, H = def.h / 100, hoja = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tx })); g.add(hoja);
  const B = .055, m = '#b77f45', l = [[K.caja(W + 2 * B, B, .05), K.pos(0, H / 2 + B / 2, 0), m], [K.caja(W + 2 * B, B, .07), K.pos(0, -H / 2 - B / 2, .01), m], [K.caja(B, H, .05), K.pos(-W / 2 - B / 2, 0, 0), m], [K.caja(B, H, .05), K.pos(W / 2 + B / 2, 0, 0), m], [K.caja(W + 2 * B, H + 2 * B, .02), K.pos(0, 0, -.03), '#8d5f33']]; if (def.patas) for (const s of [-1, 1]) l.push([K.caja(.05, def.patas, .05), K.pos(s * W * .4, -H / 2 - B - def.patas / 2, -.02), '#8d5f33'], [K.caja(.06, .05, .5), K.pos(s * W * .4, -H / 2 - B - def.patas + .03, 0), '#8d5f33'], ...[-.2, .2].map(z => [K.bola(.035, 8), K.pos(s * W * .4, -H / 2 - B - def.patas + .01, z), '#3a3348'])); g.add(K.malla(l));
  const vivo = def.piezas; let visto = '', puntaU = [def.w * .6, def.h * .5], tintaU = 't';
  /** El dibujo que viene de un mundo: trazos ya puestos en centímetros. */
  const dib = { tipo: 'trazo', de: () => dib.T, T: [], tinta: 't', g: .95 };
  const mia = (id, S) => { const u = S['w_' + id]; return u === undefined ? 0 : u; };
  return { g, hoja, textura: tx, lienzo: c, def, PAPEL, piezas: vivo, marcos: def.marcos,
    pinta(S) {
      const act = [], q = ['dib' + (S.w_dib || 0).toFixed(3) + dib.llave]; for (const id in vivo) { const u = mia(id, S); if (u > 0) { act.push([id, vivo[id], u]); q.push(id + u.toFixed(3)); } } if (def.llave) q.push(def.llave(S)); const s = q.join('|'); if (s === visto) return; visto = s; pin.limpia(); if (S.w_dib > 0) pin.una('dib', Object.assign(dib, { apaga: 'apaga' }), S.w_dib, S); for (const [id, p, u] of act) pin.una(id, p, u, S); x.globalAlpha = 1; tx.needsUpdate = true;
    },
    /** Los trazos del mundo, vistos desde su toma, puestos en un marco. */
    dibujo(marco, trazos, llave) { if (dib.llave === marco + llave) return; const [x0, y0, x1, y1] = def.marcos[marco], T = [], en = q => [x0 + q[0] * (x1 - x0), y0 + q[1] * (y1 - y0)]; for (const t of trazos) { let l = []; const pon = () => { if (l.length > 1) { l.tinta = t.t; T.push(l); } l = []; }; t.p.forEach((q, i) => { const e = i && corta(t.p[i - 1], q); if (!i) { if (dentro(q)) l.push(en(q)); return; } if (!e) return pon(); if (!l.length) l.push(en(e[0])); l.push(en(e[1])); if (!dentro(q)) pon(); }); pon(); } dib.T = T; dib.llave = marco + llave; },
    /** Por dónde va la punta: el trazo que se está haciendo, o el último. */
    punta(S) { for (const id of ['dib', ...Object.keys(vivo)]) { const u = mia(id, S); if (u > 0 && u < 1) { const p = id === 'dib' ? dib : vivo[id]; tintaU = p.tinta || 't'; if (p.tipo === 'granos') { const q = p.en(Math.min(p.n - 1, Math.floor(u * p.n)), S); if (q) puntaU = q; } else { const T = P.trazosDe(p, S); if (T.length) { const e = P.enRuta(pin.ruta(id, T), u); puntaU = [e.x, e.y]; } } } } return puntaU; },
    /** El color con que está escribiendo: el de la tapa del plumón. */
    tinta(S) { this.punta(S); return TINTA[tintaU]; },
    punto(a, b) { return K.v3((a - def.w / 2) / 100, (b - def.h / 2) / 100, .01).applyMatrix4(g.matrixWorld).toArray(); },
    esquinas(m) { const [x0, y0, x1, y1] = def.marcos[m]; return [this.punto(x0, y0), this.punto(x1, y1)]; }, razon(m) { const [x0, y0, x1, y1] = def.marcos[m]; return (x1 - x0) / (y1 - y0); },
    /** Lo escrito, para quien no ve. */
    texto: S => Object.entries(vivo).filter(([id, p]) => p.tipo === 'texto' && mia(id, S) >= 1).map(([, p]) => (typeof p.t === 'function' ? p.t(S) : p.t)).join('. ') };
}
return { abrir, pintor, TINTA };
});

};
G["herramientas/teoria-mundos/escenario.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* Quien pinta: los mundos, la cámara, Tilo y los dos traslados. Recibe el estado de viaje.js y no guarda nada de la lección.
     «crece»: la cámara baja hasta la maqueta y, desde el centro, se abre el mundo de verdad. Las dos pistas calzan porque son la misma a otra escala.
     «puerta»: Tilo barre con la mano derecha y de ahí se abre un círculo con el otro lugar.
     «marco»: la pizarra es una ventana. Lo dibujado es el otro lugar visto desde su toma, así que al abrirse el trazo calza con la cosa; al volver,
     el lugar se encoge hasta su sitio en la pizarra y queda en trazos, al lado de la cuenta (docs/formas-de-explicar.md).
   El compañero no se queda sentado en su disco: se acerca a lo que explica, pasa por detrás, sube flotando o camina, y vuelve (nucleo/paseo.js). A dónde va lo dice la lección con `junto` y `piso`
     de acciones.js, al lado de un punto del mundo; dónde queda exactamente se calcula aquí, con la toma que se está viendo, para que no tape la cosa ni salga del cuadro.
   Cada mundo dice qué es suyo: `tomas` (dónde mira la cámara) y `sitios` (dónde se para el compañero). La lección trae sus mundos en `L.mundos(K, op, root)`.
   Escenario.abrir({ lienzo | contexto, THREE, medida, quieto, … }) → { cargar(leccion), pinta(S, dt, gestos), tocar… } */
(function (root) {
'use strict';
const P = root.Personaje, A = root.AulaPersonajes, Mg = root.PizarraMagica, Ps = root.Paseo, lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, u) => a + (b - a) * u, G = Math.PI / 180, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const NH = P.NB * 3;
// Gestos de este sitio, escritos para el lado D y hechos con la derecha de Tilo (lado I: la izquierda de quien lo mira).
const LADO = { aDx: null, aDy: null, aDz: null, rD: null, fD: null, dD: null, eD: null };
const GESTOS = {
  proyecta: [[0, { aDx: .2, aDy: -.4, aDz: .5, rD: 40, pi: 4 }], [.2, { aDx: .3, aDy: .1, aDz: .86, rD: 86, fD: -16, pi: -2, hl: -3 }], [.9, { aDx: .5, aDy: .02, aDz: .8, fD: -4 }], [1.7, Object.assign({ pi: 0, hl: 0 }, LADO)]],
  llama: [[0, { aDx: .5, aDy: .2, aDz: .6, rD: 60, hl: 6 }], [.24, { aDx: .3, aDy: .42, aDz: .4, fD: 40 }], [.5, { aDx: .5, aDy: .2, aDz: .62, fD: -10 }], [.76, { aDx: .3, aDy: .42, aDz: .4, fD: 40 }], [1.15, Object.assign({ hl: 0 }, LADO)]],
  barre: [[0, { aDx: -.3, aDy: .1, aDz: .7, pg: -14, rD: 30, pi: 3 }], [.26, { aDx: .95, aDy: .3, aDz: .4, pg: 16, rD: 60, fD: -14, pi: -2 }], [.85, { aDx: .85, aDy: .2 }], [1.35, Object.assign({ pg: 0, pi: 0 }, LADO)]],
};
/** Cómo se mueve cada quien dentro de un mundo (docs/pizarra-viva.md): la forma de su luz, lo que tarda su brazo y si la cámara va en curva. Bruna frena en seco: eso lo pone su lección. */
const MANERA = { faro: { luz: 'quiebra', brazo: .2 }, neri: { luz: 'onda', brazo: .36, arco: .16 }, bruna: { luz: 'recta', brazo: .17, derecho: 1 } }, LISA = { brazo: .28 };
const UNA = new Set(['abre', 'saluda', 'espera', 'ofrece', 'proyecta', 'llama', 'barre', 'acompaña']);

function abrir(op) {
  const T = op.THREE, K = root.Taller3D.abrir(T), quieto = op.quieto || (() => false), r = new T.WebGLRenderer(Object.assign({ antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance' }, op.contexto ? { canvas: op.lienzo, context: op.contexto } : { canvas: op.lienzo })); r.info.autoReset = false;
  r.outputColorSpace = T.SRGBColorSpace; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = 1; r.setClearColor('#efe6da');
  let L = null, mundos = {}, W = 1, H = 1, util = 1, techo = 0, dpr = 1, hora = 0, suyo, nodo, som, actor, ficha, uH, uB, uL, uDaSol, hilos, aros, apoyo = {}, ultima = {}, reparto = { clave: '', r: [] }, puerta = null, sen = 0;
  /** Cada mano: cuánto va alzada (k), dónde va la muñeca (b) y hasta qué puntos lanza su luz (p, hasta dos). */
  const mano = { I: { k: 0, b: null, p: [] }, D: { k: 0, b: null, p: [] } };
  const cam = new T.PerspectiveCamera(40, 1, .1, 900), M4 = () => new T.Matrix4(), v3 = K.v3;

  // ---------- Medidas ----------
  /** Lo útil es la franja de arriba: abajo van el subtítulo y las opciones. El mundo sigue por detrás. */
  /** `u`: alto libre para el mundo; `t`: dónde empieza (debajo del título). */
  function medida(w, h, u, d = 1, t = 0) { techo = t; if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; r.setPixelRatio(d); r.setSize(w, h, false); } util = u || h; for (const m of Object.values(mundos)) if (m.gira) m.gira(alta()); }
  const alta = () => W / util < 1.4;

  // ---------- Tilo ----------
  async function traerTilo(json, malla) {
    const quien = L.quien || 'tilo', f = await json(`personajes/${quien}.json`), b = await malla(`personajes/${quien}-0`); ficha = Object.assign({}, Mg.diestra(f), { gestos: Object.assign({}, f.gestos, GESTOS) });
    const geo = A.geometria(T, Mg.guarda(P.abrir(Object.assign({}, f.niveles[0], { colores: f.colores }), b), f)); actor = P.actor(ficha, { quieto, semilla: 8 }); uH = { value: new Float32Array(NH * 4) }; uB = { value: new Float32Array(P.NBOCA * 3) }; uDaSol = { value: 1 };
    uL = { uSol: { value: v3(0, 1, 0) }, uColorSol: { value: v3(1, 1, 1) }, uCielo: { value: v3(1, 1, 1) }, uPiso: { value: v3(1, 1, 1) }, uBorde: { value: v3(1, 1, 1) } }; nodo = new T.Mesh(geo, A.material(T, Object.assign({ uH, uB, uDaSol }, uL))); nodo.frustumCulled = false; nodo.castShadow = true;
    // La sombra sigue al cuerpo que se mueve, no a la malla quieta.
    const md = new T.MeshBasicMaterial(); md.onBeforeCompile = s => { s.uniforms.uH = uH; s.uniforms.uB = uB; s.vertexShader = `attribute vec4 hue, pes, extra; uniform vec4 uH[${NH}]; uniform vec3 uB[${P.NBOCA}];\n` + s.vertexShader.replace('#include <begin_vertex>', 'vec3 p0 = position; int bo = int(extra.x + .5); if (bo > 0) p0 = uB[bo - 1]; vec4 f0 = vec4(0.), f1 = vec4(0.), f2 = vec4(0.); for (int k = 0; k < 4; k++) { int h = int(hue[k] + .5) * 3; f0 += pes[k] * uH[h]; f1 += pes[k] * uH[h + 1]; f2 += pes[k] * uH[h + 2]; } vec4 q0 = vec4(p0, 1.); vec3 transformed = vec3(dot(f0, q0), dot(f1, q0), dot(f2, q0));'); }; md.customProgramCacheKey = () => 'personaje-hondo'; nodo.customDepthMaterial = md;
    som = A.sombras(T, 1); suyo = new T.Group(); suyo.matrixAutoUpdate = false; suyo.add(som.nodo, nodo, hacerPlumon(), hacerAros()); actor.poner(0, 0, 0); actor.asentar(1);
  }
  const doble = (m, uno, s) => { const a = v3(), q = new T.Quaternion(), e = v3(), b = v3(), q2 = new T.Quaternion(), e2 = v3(); m.decompose(a, q, e); uno.decompose(b, q2, e2); return { a, q, e, b, q2, e2, s }; };
  /** De un sitio a otro, por el aire: sube un arco y cambia de tamaño en proporción. */
  function entre(A0, B0, u) { if (u >= 1) return B0; if (u <= 0) return A0; const d = doble(A0, B0), l = d.a.distanceTo(d.b), p = d.a.clone().lerp(d.b, u), k = Math.pow(d.e2.x / d.e.x, u) * d.e.x; if (Math.abs(d.e2.x / d.e.x) < .2 || Math.abs(d.e2.x / d.e.x) > 5) { const w = (k - d.e.x) / (d.e2.x - d.e.x); p.copy(d.a).lerp(d.b, w); } p.y += (MANERA[L.quien] || LISA).derecho ? 0 : Math.sin(Math.PI * u) * Math.min(l * .16, 3); return M4().compose(p, d.q.slerp(d.q2, suave(u)), v3(k, k, k)); }

  // ---------- La cámara ----------
  /** Una toma se vuelve una mirada: { c, d, gir, alz, fov, dx, dy }. Cabe en lo que haya de pantalla; en PC lo que se explica va a la izquierda y Tilo a la derecha. */
  function mirada(m, n, S, a = W / util) {
    const q = m.toma(n, S, alta()), t = Math.tan(q.fov * G / 2), pc = !alta(), w = q.w / (pc && q.al ? .62 : 1), d = Math.max(q.h / 2 / t / .97, w / 2 / (t * a));
    // En celular, lo que se explica sube hasta el borde y deja abajo el sitio de Tilo.
    return { c: q.c, d, gir: q.gir * G, alz: q.alz * G, fov: q.fov, dx: pc && q.al ? -.24 : 0, dy: !pc && q.al ? lim(.95 - q.h / 2 / (t * d), 0, .43) : 0, q };
  }
  const aMundo = (q, M, esc, giro) => ({ c: v3(...q.c).applyMatrix4(M).toArray(), d: q.d * esc, gir: q.gir + giro, alz: q.alz, fov: q.fov, dx: q.dx, dy: q.dy });
  function mezcla(a, b, u) { if (u <= 0) return a; if (u >= 1) return b; const f = b.d / a.d, lejos = f > 2.2 || f < .45, d = Math.pow(f, u) * a.d, w = lejos ? (d - a.d) / (b.d - a.d) : u, o = { c: a.c.map((x, i) => mez(x, b.c[i], w)), d }; for (const k of ['gir', 'alz', 'fov', 'dx', 'dy']) o[k] = mez(a[k], b[k], u); const ar = (MANERA[L.quien] || LISA).arco; if (ar) o.gir += ar * Math.sin(Math.PI * u) * (b.c[0] < a.c[0] ? -1 : 1); return o; }
  /** `F`: el marco por donde se mira, si no es la pantalla entera: { v, u } en píxeles (lo que se pinta y lo útil). */
  function pon(q, F) {
    const v = F ? F.v : [0, 0, W, H], z = F ? F.u : [0, techo, W, util];
    const f = [Math.sin(q.gir) * Math.cos(q.alz), Math.sin(q.alz), Math.cos(q.gir) * Math.cos(q.alz)], C = v3(...q.c); cam.fov = q.fov; cam.aspect = z[2] / z[3]; cam.position.copy(C).addScaledVector(v3(...f), q.d); cam.up.set(0, 1, 0); cam.lookAt(C); cam.near = q.d < 1 ? q.d * .12 : Math.min(.5, q.d * .05); cam.far = q.d < 1 ? Math.max(14, q.d * 900) : 900;
    // El encuadre se corre sin girar la cámara: así la altura no se deforma.
    cam.setViewOffset(z[2], z[3], v[0] - z[0] - q.dx * z[2] / 2, v[1] - z[1] + q.dy * z[3] / 2, v[2], v[3]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return 2 * Math.tan(q.fov * G / 2) / z[3];
  }
  /** Tilo cerca del vidrio, de pie sobre su disco (o su roca): siempre en la misma esquina y del mismo tamaño, mire a donde mire la toma. */
  function alFrente(q, m, a = W / util) {
    const t = Math.tan(q.fov * G / 2), pc = !alta(), al = pc ? .66 : m.nombre === 'cascada' ? .345 : .37, z = 1.24 * 1.6 / (2 * t * al), nx = pc ? .62 : .6, ny = pc ? -.86 : -.93, f = v3(-Math.sin(q.gir) * Math.cos(q.alz), -Math.sin(q.alz), -Math.cos(q.gir) * Math.cos(q.alz)), d = v3(Math.cos(q.gir), 0, -Math.sin(q.gir)), u = d.clone().cross(f), o = v3(...q.c).addScaledVector(f, -q.d);
    o.addScaledVector(f, z).addScaledVector(d, (nx - q.dx) * t * z * a).addScaledVector(u, (ny - q.dy) * t * z); // Si la toma mira desde arriba, su disco se inclina con ella: se le ve de pie y no caído.
    const vuelca = new T.Quaternion().setFromAxisAngle(d, -Math.max(0, q.alz - .42) * .95); return M4().compose(o, vuelca.multiply(new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), q.gir - (pc ? .3 : .2))), v3(1.6, 1.6, 1.6));
  }

  // ---------- Dónde está Tilo ----------
  /** «junto:farol:lado=D:al=.5» → { en: 'aire', punto, lado, al… }. «piso:…» es lo mismo, de pie. */
  const leidos = {}; function lugarDe(n) {
    if (leidos[n] !== undefined) return leidos[n]; const [en, punto, ...l] = n.split(':'); if (en !== 'junto' && en !== 'piso') return leidos[n] = null;
    return leidos[n] = Object.assign({ en, punto }, Object.fromEntries(l.map(x => x.split('=')).map(([k, v]) => [k, k === 'lado' ? v : +v])));
  }
  /* De la cámara al mundo y al revés. Un lugar en la cámara: x e y en la pantalla (el alto útil va de −1 a 1), d la distancia, al qué parte del alto mide él. Así, aunque la toma se mueva, no se sale del cuadro. */
  const ALTO = 1.24; function ejes(q) { const f = v3(-Math.sin(q.gir) * Math.cos(q.alz), -Math.sin(q.alz), -Math.cos(q.gir) * Math.cos(q.alz)), d = v3(Math.cos(q.gir), 0, -Math.sin(q.gir)); return { f, d, u: d.clone().cross(f), o: v3(...q.c).addScaledVector(f, -q.d), t: Math.tan(q.fov * G / 2), a: W / util }; }
  function enCamara(p, q, e = ejes(q)) { const w = v3(...p).sub(e.o), z = Math.max(1e-3, w.dot(e.f)); return { x: w.dot(e.d) / (e.t * z) + q.dx * e.a, y: w.dot(e.u) / (e.t * z) + q.dy, d: z }; }
  const deCamara = (v, q, e = ejes(q)) => e.o.clone().addScaledVector(e.f, v.d).addScaledVector(e.d, (v.x - q.dx * e.a) * e.t * v.d).addScaledVector(e.u, (v.y - q.dy) * e.t * v.d);
  const tamano = (al, d, e) => al * 2 * e.t * d / ALTO;
  /** La cosa a la que se acerca: { c: su centro, r: su medio ancho, h: su medio alto, piso: la altura de lo que la sostiene, o null si cuelga }. La da el mundo (`m.bulto`); si no, es el punto que se señala. */
  const cosa = (n, m, S) => Object.assign({ c: m.punto(n, S), piso: null }, m.bulto && m.bulto(n, S, alta()));
  /** Al lado de una cosa: en el aire o de pie. Nunca más abajo que lo que la sostiene. */
  function alLado(L0, m, S, q) {
    const e = ejes(q), bu = cosa(L0.punto, m, S), P = bu.c, c = enCamara(P, q, e), cel = alta(), al = (L0.al || .56) * (cel ? .62 : 1), ra = L0.r === undefined || cel && bu.r ? (bu.r ? bu.r / (e.t * c.d) : .18 * (cel ? .8 : 1)) : L0.r, r = [ra, bu.h ? bu.h / (e.t * c.d) : ra], pide = { x: c.x, y: c.y, r, al, a: e.a, lado: L0.lado, alto: L0.alto || 0, an: cel ? .26 : .3, pecho: cel ? 1.14 : .58 }, de = L0.lado === 'I' ? -1 : 1, v = Ps.junto(pide), va = pide.an * 2 * al, baja = cel && L0.lado !== 'arriba' && L0.lado !== 'abajo' && v.lado !== 'arriba' ? suave((r[0] + va + .05 - Math.max(0, e.a - .03 - va - de * c.x)) / va) : 0, izq = v.x < c.x, g = q.gir + (v.lado === 'arriba' || v.lado === 'abajo' ? 0 : izq ? .42 : -.42);
    v.d = c.d * (1 - .06 * (L0.en === 'junto')); const s = bu.piso;
    // En celular casi nunca cabe al costado: lo que le falta de sitio lo baja hacia el alumno, al piso libre de adelante. De a poco, para que no salte si la cosa avanza.
    if (baja > 0) { const w = Ps.junto(Object.assign({}, pide, { lado: 'abajo', alto: pide.alto - .1 })), x = lim(c.x + de * (r[0] + va + .05), va + .03 - e.a, e.a - .03 - va); v.x = mez(x, w.x, baja * .6); v.y = mez(v.y, Math.min(v.y, w.y), baja); if (s !== null) { const en = z => deCamara({ x: v.x, y: v.y, d: z }, q, e).y - s - .1 * tamano(al, z, e), y1 = en(v.d), y0 = en(v.d * .5); if (y1 < 0 && y0 > y1) v.d = Math.max(v.d * .3, v.d - v.d * .5 * -y1 / (y0 - y1)); } }
    let p = deCamara(v, q, e); const k = tamano(al, v.d, e), min = L0.en === 'piso' ? (s === null ? 0 : s) : s === null || cel ? -1e9 : s + .1 * k;
    // De pie, baja por la línea de la vista hasta lo que pisa; en el aire, sube si quedaría metido en la mesa.
    if (L0.en === 'piso') { p = v3(...P).addScaledVector(e.d, (v.x - c.x) * e.t * c.d).addScaledVector(v3(Math.sin(q.gir), 0, Math.cos(q.gir)), (L0.hacia || 0)); p.y = min; } else if (p.y < min) p.y = min;
    const vuelca = L0.en === 'piso' ? new T.Quaternion() : new T.Quaternion().setFromAxisAngle(e.d, -Math.max(0, q.alz - .42) * .95); return M4().compose(p, vuelca.multiply(new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), g)), v3(1, 1, 1).multiplyScalar(L0.talla || k));
  }
  function sitio(n, m, S, q) {
    const L0 = lugarDe(n); if (L0) return alLado(L0, m, S, q); const de = Object.values(mundos).find(w => w.sitios && w.sitios.includes(n)); if (de) return de.sitio(n, S, alta()); if (n === 'carro') { const a = mundos.parque.asiento(S); return m === mundos.aula ? M4().multiplyMatrices(mundos.aula.MA, a) : a; } return alFrente(q, m);
  }
  /** ¿En ese sitio está en el aire? En el disco, en `piso` y en los sitios de siempre pisa. */
  const enAire = (n, m) => { const q = lugarDe(n); return q ? q.en === 'junto' : !!(m.vuelan && m.vuelan.includes(n)); };
  /** El disco es donde espera: aparece cuando vuelve y se va cuando sale. */
  const enDisco = (n, m) => n !== 'carro' && !lugarDe(n) && !(m.delante && m.sitios && m.sitios.includes(n));
  /* El viaje. Se calcula en la cámara: el camino es el de cada uno (Paseo), pasa por detrás de la cosa si queda al medio y no se sale del cuadro. Devuelve dónde va y qué hace el cuerpo. */
  let cuerpo = { va: null, rueda: 0, pliega: 0, aire: 0, detras: 0, anda: null }, antesV = null, paseando = null;
  function viaje(S, m, q, dt) {
    const n = S.tilo, b = sitio(n.a, m, S, q), e = ejes(q), v3de = M => { const p = v3(), g = new T.Quaternion(), s = v3(); M.decompose(p, g, s); return Object.assign(enCamara(p.toArray(), q, e), { g, k: s.x, p }); }, B = v3de(b), va = n.u < 1 && n.de !== n.a, Lb = lugarDe(n.a), La = va ? lugarDe(n.de) : null; B.al = B.k * ALTO / (2 * e.t * B.d);
    let M = b, V = B, c = { rueda: 0, pliega: 0, aire: +enAire(n.a, m), detras: 0, anda: null };
    if (!va) paseando = null; else {
      const a = sitio(n.de, m, S, q), A0 = v3de(a); A0.al = A0.k * ALTO / (2 * e.t * A0.d); const aPie = n.modo === 'camina' && Math.abs(A0.k / B.k - 1) < .25 && Math.abs(A0.p.y - B.p.y) < .02 * B.k;
      if (aPie) { c = { rueda: 0, pliega: 0, aire: 0, detras: 0, anda: { clave: n.de + n.a, a, b, u: n.u } }; M = a; V = B; }
      else {
        // Si la cámara ya se le fue encima o lo dejó de lado, parte de ahí y enseguida entra en cuadro: no pasa gigante delante del vidrio.
        { const z = suave(n.u * 5), al = Math.min(A0.al, Math.max(.62, B.al)), an = .3 * 2 * al; A0.al = mez(A0.al, al, z); A0.x = mez(A0.x, lim(A0.x, -e.a + an, e.a - an), z); A0.y = mez(A0.y, lim(A0.y, -1.05, Math.max(-1.05, .97 - 2 * al)), z); A0.d = mez(A0.d, Math.max(A0.d, B.d * .3), z); }
        const u = n.u, w = Ps.paso((ficha.id || L.quien) + (m.agua ? ':agua' : ''), u), al = mez(A0.al, B.al, w.s), h = 2 * al, lar = Math.min(3.2 * h, Math.hypot(B.x - A0.x, B.y - A0.y) + .12 * h), dx = B.x - A0.x, dy = B.y - A0.y, l = Math.hypot(dx, dy) || 1; V = { al, g: A0.g.clone().slerp(B.g, suave(w.s)) };
        V.x = mez(A0.x, B.x, w.s) - dy / l * w.lado * lar; V.y = mez(A0.y, B.y, w.s) + w.sube * lar + dx / l * w.lado * lar; let d = A0.d * Math.pow(B.d / A0.d, w.s) * (1 - .5 * w.hondo);
        // Si la cosa queda al medio, da la vuelta por detrás: nunca cruza por delante.
        const Lq = Lb || La; if (Lq) { const Cm = cosa(Lq.punto, m, S), C = enCamara(Cm.c, q, e), x0 = A0.x - C.x, x1 = B.x - C.x; if (x0 * x1 < 0 && Math.abs(B.y - C.y) < 1.3) { const R = Math.max(Math.abs(x1), .3) * e.t * C.d, por = suave(1 - Math.abs(V.x - C.x) / Math.max(.25, Math.min(Math.abs(x0), Math.abs(x1)))), atras = C.d + R * 1.05; if (q.alz > .6) V.y = mez(V.y, Math.max(V.y, Math.min(.97 - 2 * V.al, C.y + (Cm.h || Cm.r || .2) / (e.t * C.d) + .04)), por); /* vista desde arriba, «detrás» quedaría fuera de cuadro: le pasa por encima */ else { d = mez(d, Math.max(d, atras), por); V.al = al * mez(1, mez(A0.d, B.d, w.s) / atras, por * (B.d / A0.d > .5 && B.d / A0.d < 2 ? 1 : 0)); c.detras = +(d > C.d * 1.02 && por > .02); c.tras = c.detras * por; } } }
        V.d = d; const an = .3 * 2 * V.al; V.x = lim(V.x, Math.min(A0.x, B.x, -e.a + an), Math.max(A0.x, B.x, e.a - an)); V.y = lim(V.y, Math.min(A0.y, B.y), Math.max(A0.y, B.y, .97 - 2 * V.al));
        const p = deCamara(V, q, e), s = Lq ? cosa(Lq.punto, m, S).piso : null, k = tamano(V.al, V.d, e); if (s !== null && c.detras && p.y < s + .1 * k) p.y = s + .1 * k; M = M4().compose(p, V.g, v3(k, k, k));
        c.rueda = w.rueda; c.pliega = w.pliega; c.aire = +(u > .02 && (u < .94 || enAire(n.a, m)) || enAire(n.de, m) && u < .94);
      }
    }
    // Qué tan rápido va, en metros de su cuerpo: con eso se inclina y lo que cuelga se atrasa.
    const y = { x: V.x, y: V.y, d: Math.log(V.d), al: V.al }; if (dt > 0 && antesV && dt < .2) { const k = ALTO / (2 * y.al) / dt; c.va = [(y.x - antesV.x) * k, (y.y - antesV.y) * k, (antesV.d - y.d) / dt * .5]; } else c.va = [0, 0, 0]; c.nuevo = !antesV; if (dt > 0) antesV = y; cuerpo = c; c.V = V; return M;
  }
  /** Lo que dice el viaje, hecho cuerpo: flota, pisa o camina. Devuelve la matriz con que se pinta. */
  function mueveCuerpo(base, calma) {
    const c = cuerpo; if (c.anda) {
      const k = c.anda.clave; if (paseando !== k) { paseando = k; actor.lleva(null); actor.poner(0, 0, 0); const p = v3(), g = new T.Quaternion(), s = v3(); M4().copy(c.anda.a).invert().multiply(c.anda.b).decompose(p, g, s); const f = v3(0, 0, 1).applyQuaternion(g); actor.andar([[p.x, p.z]], { giro: Math.atan2(f.x, f.z) }); } actor.avance(c.anda.u); return;
    }
    if (actor.andando || actor.lugar.x || actor.lugar.z || actor.lugar.g) actor.poner(0, 0, 0); if (c.aire) actor.lleva(c.va, { rueda: c.rueda, pliega: c.pliega, calma, ya: c.nuevo }); else actor.lleva(null);
  }
  const MUNDO = n => { for (const [k, m] of Object.entries(mundos)) if (m.tomas.includes(n)) return k; throw new Error(`Ningún mundo tiene la toma «${n}»`); };
  /** La mirada de una toma, dicha en los metros de otro mundo. Un mundo que nace dentro de otro lo dice con `ancla`: { en, M, esc, giro }. */
  function miradaEn(m, n, S) { const de = mundos[MUNDO(n)], q = mirada(de, n, S); if (de === m) return q; const an = de.ancla, bn = m.ancla; if (an && mundos[an.en] === m) return aMundo(q, an.M, an.esc, an.giro); if (bn && mundos[bn.en] === de) return aMundo(q, bn.M.clone().invert(), 1 / bn.esc, -bn.giro); const au = mundos.aula; if (!au) return null; if (m === au && de === mundos.parque) return aMundo(q, au.MA, au.ESC, au.GIRO); if (m === mundos.parque && de === au) return aMundo(q, au.MA.clone().invert(), 1 / au.ESC, -au.GIRO); return null; }

  function luces(m) { const l = m.luces; uL.uSol.value.set(...l.dir).normalize(); uL.uColorSol.value.set(...l.sol); uL.uCielo.value.set(...l.cielo); uL.uPiso.value.set(...l.piso); uL.uBorde.value.set(...l.borde); }
  function sombra(m, q) { if (!m.sol) return; const s = m.sol, R = lim(q.d * .62, m.foco || 9, 34), c = s.shadow.camera, p = v3(...q.c); s.target.position.copy(p); s.position.copy(p).addScaledVector(v3(...m.dirSol).normalize(), 90); if (c.right !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = 190; c.updateProjectionMatrix(); } s.target.updateMatrixWorld(); }

  // ---------- Lo que lleva: el plumón escribe y el brazalete mueve, con la mano que esté más cerca ----------
  /** El mismo plumón de la pizarra (app/pizarra/escenario.js). La punta está en el origen y el cuerpo sube por y. */
  let plumon; const eje = v3(0, 1, 0);
  function hacerPlumon() {
    const torno = (...p) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 14), b = c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, fog: false }), tinta = [torno([.0015, 0], [.0042, .004], [.0045, .012], [.0085, .022]), torno([0, .18], [.0124, .18], [.0124, .222], [.0095, .23], [0, .23]), torno([.0122, .046], [.0122, .06])].map(g => new T.Mesh(g, b('#2d2340')));
    plumon = new T.Group(); plumon.add(new T.Mesh(torno([0, .022], [.0085, .022], [.0115, .034], [.0118, .185], [0, .185]), b('#f6f1e7')), ...tinta); plumon.traverse(m => { m.frustumCulled = false; }); plumon.tinta = c => { for (const m of tinta) m.material.color.set(c); }; plumon.scale.setScalar(1.5); plumon.visible = false; return plumon;
  }
  /** Un punto dicho en un hueso, en los metros de Tilo. */
  function enHueso(p, hueso) { const M = actor.huesos, o = P.N[hueso] * 12; return v3(...[0, 1, 2].map(i => M[o + 4 * i] * p[0] + M[o + 4 * i + 1] * p[1] + M[o + 4 * i + 2] * p[2] + M[o + 4 * i + 3])); }
  const palma = (q, l = .62) => [0, 1, 2].map(i => ficha.j['man' + q][i] + (ficha.j['ded' + q][i] - ficha.j['man' + q][i]) * l);
  /** El plumón va en la derecha, y solo en la pizarra: apunta a donde escribe, un poco alzado para que se le vea entero. Si con esa mano mueve algo, lo recuesta sobre el antebrazo. */
  let escribe = false;
  function empuna(S, m) {
    plumon.visible = !!m.tablero && !(m.tablero.g && !m.tablero.g.visible); /* sin pizarra a la vista, sin plumón */ if (!plumon.visible) return; const C = enHueso(palma('I'), 'manI'), suelto = enHueso([palma('I')[0], palma('I')[1] + .3, palma('I')[2] + 1], 'manI').sub(C).normalize(), w = mano.I, k = suave(w.k);
    if (k > 0 && w.p[0]) suelto.lerp(escribe ? v3(...w.p[0]).applyMatrix4(inv).sub(C).normalize().multiplyScalar(.8).add(v3(-.1, .5, .3)).normalize() : enHueso(ficha.j.antI, 'antI').sub(C).normalize(), k).normalize(); plumon.position.copy(C).addScaledVector(suelto, escribe ? .15 : .15 + .09 * k); plumon.quaternion.setFromUnitVectors(eje, suelto.negate()); const c = m.tablero.tinta(S); if (plumon.c !== c) plumon.tinta(plumon.c = c);
  }
  /** El brazalete presta su luz: un aro se prende en la muñeca que trabaja, sea la suya o la otra. Así se ve con cuál mueve. */
  function hacerAros() { const g = new T.Group(); aros = {}; for (const l of ['I', 'D']) { const a = new T.Mesh(new T.TorusGeometry(1, .13, 8, 40), new T.MeshBasicMaterial({ color: '#ffc94a', transparent: true, depthWrite: false, fog: false })); a.frustumCulled = false; a.renderOrder = 39; a.visible = false; g.add(a); aros[l] = a; } return g; }
  function prendeAros() {
    const B = ficha.brazalete; if (!B) return; for (const l of ['I', 'D']) { const a = aros[l], k = l === 'I' && escribe ? 0 : suave(mano[l].k), s = l === 'I' ? -1 : 1, c = [s * B.c[0], B.c[1], B.c[2]], o = enHueso(c, 'ant' + l); a.visible = k > .02; if (!a.visible) continue; a.position.copy(o); a.quaternion.setFromUnitVectors(v3(0, 0, 1), enHueso([c[0] + s * B.u[0], c[1] + B.u[1], c[2] + B.u[2]], 'ant' + l).sub(o).normalize()); a.scale.setScalar(B.r * (l === 'I' ? .86 : 1.06) * (1 + .05 * Math.sin(hora * 5))); a.material.opacity = .9 * k; }
  }

  // ---------- Los brazos y la mirada ----------
  const inv = M4(), loc = v3(); let ultGesto = '', miro = null;
  function actua(S, m, base, dt) {
    inv.copy(base).invert(); const a = p => loc.set(...p).applyMatrix4(inv).toArray(), ojo = cam.position.toArray(), carro = S.tilo.a === 'carro' && S.tilo.u > .5;
    const lista = q => [].concat(q || []), centro = l => [0, 1, 2].map(i => l.reduce((t, p) => t + p[i], 0) / l.length);
    let mi = S.mira === 'alumno' || S.mira === 'camara' || !S.mira ? a(ojo) : a(centro(lista(S.mira).map(n => m.punto(n, S)))); const l = Math.hypot(...mi) || 1; if (l > 6) mi = mi.map(x => x * 6 / l); if (S.mira !== 'alumno' && S.mira) mi[2] = Math.max(mi[2], .5 * Math.abs(mi[0]), .3 * Math.abs(mi[1])); actor.mirar(mi); actor.expresion(L.CARA[S.cara] || S.cara || 'E0');
    // Escribe con la derecha, la del plumón. Lo demás lo señala la mano más cercana, y si son varias cosas, las dos (PizarraMagica.reparte). Cerca se mide como lo ve el alumno: en la pantalla, a la distancia de él.
    const quiere = carro || cuerpo.anda ? [] : lista(S.senala).slice(0, 4), J = ficha.j, h = { I: J.braI, D: J.braD }, v = m.parqueV || 0, en = cam.position, fondo = p => { const o = v3(0, .6, 0).applyMatrix4(base).sub(en), d = v3(...p).sub(en), f = v3(0, 0, -1).applyQuaternion(cam.quaternion), z = d.dot(f); return z > .01 ? en.clone().addScaledVector(d, o.dot(f) / z).applyMatrix4(inv).toArray() : a(p); };
    const P = quiere.map(n => m.punto(n, S)), toma = { I: [], D: [] }; escribe = quiere[0] === 'pluma'; let gira = 0;
    if (escribe) { const q = a(P[0]), o = h.I, d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]], n = Math.hypot(...d) || 1, z = Math.max(d[2] / n, .16), y = d[1] / n, u = [Math.min(d[0] / n, -.62 * Math.abs(y), -.12), y, z], k = Math.hypot(...u); toma.I = [P[0]]; mano.I.q = u.map((x, i) => o[i] + x / k * Math.min(.3, n)); }
    else if (P.length) {
      const Q = P.map(fondo), cl = quiere.join(), R = Mg.reparte(Q, h, quiere.length > 1 && reparto.clave !== cl ? [] : reparto.clave === cl ? reparto.r : quiere.map(() => reparto.r[0])); reparto = { clave: cl, r: R.r }; gira = R.gira; R.r.forEach((w, i) => toma[w].push(P[i])); for (const w of ['I', 'D']) if (R.b[w]) mano[w].q = R.b[w];
    }
    // La luz barre de una cosa a la otra en vez de saltar.
    const M = MANERA[L.quien] || LISA, pasa = quieto() || dt > .2 ? 1 : 1 - Math.exp(-dt * 4 / M.brazo); for (const w of ['I', 'D']) { const o = mano[w], si = toma[w].length > 0; if (si) { const nuevo = o.k < .05; o.b = nuevo || !o.b ? o.q : o.b.map((x, i) => mez(x, o.q[i], pasa)); o.p = toma[w].map((p, i) => { const d = o.p[i]; return nuevo || !d || escribe ? p : d.map((x, j) => mez(x, p[j], pasa)); }); } o.k = quieto() ? +si : lim(o.k + (si ? dt / M.brazo : -dt / .16), 0, 1); if (!si && o.k <= 0) o.p = []; }
    if (!carro) mueveCuerpo(base, reposa ? .12 : toma.I.length + toma.D.length ? .45 : 1);
    if (carro) { const agarre = [[-.2, .55, .2], [.2, .55, .2]]; actor.toca('I', agarre[0], .9, .3); actor.toca('D', agarre[1], .9, .3); const w = suave(v / 16) * (1 - S.hielo); actor.postura({ pi: -4 * w, hi: 4 * w, oIa: -30 * w, oDa: -30 * w, oIr: 12 * w, oDr: 12 * w, qa: 16 * w, est: .02 * w }); }
    else { for (const w of ['I', 'D']) actor.toca(w, toma[w].length ? mano[w].b : null, 0, .3); const I = toma.I.length, D = toma.D.length; actor.postura(I && D ? { cg: 15 * gira, pg: 24 * gira, pi: 1.5, rI: -30, rD: 30 } : I ? { dI: 1, pg: -5, pi: 1 } : D ? { dD: 1, pg: 5, pi: 1 } : mano.I.k + mano.D.k > .02 ? { pi: 1 } : (m.actitud && m.sitios.includes(S.tilo.a) && m.actitud(S)) || {}); }
    if (dt > 0) { let d = Math.min(dt, .1); while (d > 0) { actor.paso(Math.min(.025, d)); d -= .025; } } else actor.paso(0); uH.value.set(actor.huesos); uB.value.set(actor.boca); { const g = actor.lugar; if (g.x || g.z || g.g) { suyo.matrix.copy(base).multiply(K.pos(g.x, 0, g.z, [0, g.g, 0])); suyo.updateMatrixWorld(true); } }
    if (carro && v > 2 && !S.hielo) aire(v); // la punta de la bufanda aletea con el viento
    ['I', 'D'].forEach((q, j) => { const p = actor.info['pie' + q], al = Math.max(0, p[1] - ficha.suela), k = .125 + al * .5; som.pon(0, j, p[0], p[2] + .022, k, 0, 0, k * 1.32, .42 / (1 + al * 13)); }); som.pon(0, 2, .05, .02, .3, 0, 0, .16, .16); som.nodo.visible = !carro && !cuerpo.aire;
  }
  function aire(v) { const w = suave(v / 14), an = (.5 + .35 * Math.sin(hora * 17)) * w; for (const [h, k] of [['tel1', .55], ['tel2', 1.1]]) { const o = P.N[h] * 12, X = uH.value, j = ficha.j[h], c = Math.cos(an * k), s = Math.sin(an * k), p = [0, 1, 2].map(i => X[o + 4 * i] * j[0] + X[o + 4 * i + 1] * j[1] + X[o + 4 * i + 2] * j[2] + X[o + 4 * i + 3]); for (let q = 0; q < 4; q++) { const x = X[o + q] - (q === 3 ? p[0] : 0), y = X[o + 4 + q] - (q === 3 ? p[1] : 0); X[o + q] = x * c - y * s + (q === 3 ? p[0] : 0); X[o + 4 + q] = x * s + y * c + (q === 3 ? p[1] : 0); } } }
  const manoEnMundo = (w, base) => (w === 'I' && escribe && plumon.visible ? plumon.position.clone() : enHueso(palma(w, 1.5), 'man' + w)).applyMatrix4(base).toArray();

  // ---------- Un cuadro ----------
  const capa = new T.Scene(), orto = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1); let hueco, borde;
  function hacerCapa() { hueco = new T.Mesh(new T.CircleGeometry(1, 72), new T.MeshBasicMaterial({ color: '#000' })); Object.assign(hueco.material, { depthTest: false, depthWrite: false, colorWrite: false, stencilWrite: true, stencilFunc: 519, stencilRef: 1, stencilZPass: 7681, stencilZFail: 7681, stencilFail: 7681 }); borde = new T.Mesh(new T.RingGeometry(.985, 1.03, 72), new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, depthTest: false })); capa.add(hueco, borde); }
  const enCirculo = (m, si) => { m.escena.traverse(o => { for (const x of o.material ? [].concat(o.material) : []) { x.stencilWrite = si; x.stencilFunc = si ? 514 : 519; x.stencilRef = 1; } }); };
  function unMundo(m, q, S, base, dt, conTilo, F) {
    const u = pon(q, F), LA = lugarDe(S.tilo.a), suelta = !F && (LA || S.tilo.u < 1 && lugarDe(S.tilo.de)), pisa = LA && LA.en === 'piso' && (S.tilo.u > .96 || cuerpo.anda), aparte = suelta ? !cuerpo.detras && !pisa : m.delante && !Object.values(mundos).some(w => w.sitios && w.sitios.includes(S.tilo.a) && w === m && S.tilo.u > .9), en = aparte ? delante : m.escena; luces(m); en.add(suyo, hilos.g); suyo.matrix.copy(base); suyo.updateMatrixWorld(true); nodo.castShadow = S.tilo.a === 'carro' || !!pisa || !!(m.delante && m.sitios && m.sitios.includes(S.tilo.a)); if (conTilo) actua(S, m, base, dt); empuna(S, m); prendeAros(); const luz = (MANERA[L.quien] || LISA).luz; let j = 0;
    for (const w of ['I', 'D']) for (let i = 0; i < 2; i++) { const o = mano[w], b = o.p[i], x = hilos[j++]; if (!b) { x.pon([0, 0, 0], [0, 0, 0], 0, hora, cam, u); continue; } const c = manoEnMundo(w, base), va = mano.I.p.length + mano.D.p.length; x.pon(c, b, suave((o.k - .35) / .65) * (1 - suave((cuerpo.tras || 0) * 1.8)) /* mientras pasa por detrás, la luz se apaga: no la atraviesa */, hora, cam, u, w === 'I' && escribe ? { tinta: plumon.c } : { camino: z => Mg.camino(c, b, z, hora, luz, va > 1 ? .45 : 1) }); }
    for (const [n, k] of Object.entries(apoyo)) k.visible = false; const ap = apoyo[m.nombre]; if (ap) { en.add(ap); const k = S.tilo.a !== 'carro' && enDisco(S.tilo.a, m) ? (S.tilo.u >= 1 || enDisco(S.tilo.de, m) ? 1 : suave((S.tilo.u - .4) / .45)) : enDisco(S.tilo.de, m) ? 1 - suave(S.tilo.u / .26) : 0; ap.visible = k > .01; ap.matrix.copy(ultima[m.nombre + 'A'] || base).scale(v3(k, k, k)); ap.matrixWorldNeedsUpdate = true; }
    m.letras.traverse(o => { if (o.isSprite) o.visible = false; }); const px = (alta() ? 17 : 22) * (m.letra || 1); for (const [s, k, p] of m.rot || []) { s.position.set(...p); K.escala(s, cam, u, px, k, F ? 0 : W); } sombra(m, q); if (F) vista(F.v); r.render(m.escena, cam); if (aparte) { r.clearDepth(); r.render(delante, cam); } if (F) vista(null);
  }
  // Quien está al frente va en su propia capa: así ningún piso le corta las piernas cuando la toma se acerca mucho.
  const delante = new T.Scene(); { const s = new T.DirectionalLight('#ffe8c8', 1.6); s.position.set(-2, 5, 4); delante.add(new T.HemisphereLight('#fff3e4', '#a08c80', 1.9), s, s.target); }
  const vista = v => { if (v) { const y = H - v[1] - v[3]; r.setViewport(v[0], y, v[2], v[3]); r.setScissor(v[0], y, v[2], v[3]); r.setScissorTest(true); } else { r.setScissorTest(false); r.setViewport(0, 0, W, H); } };

  // ---------- La pizarra que se abre ----------
  /** Lo que se dibuja en la pizarra es el otro mundo visto desde una toma: S.estampa = { mundo, toma, marco }. Por eso el trazo y la cosa calzan. */
  const conTabla = () => Object.values(mundos).find(m => m.tablero); let ultEst = '';
  function trazar(S) {
    const e = S.estampa, m = conTabla(); if (!e || !m || !(S.w_dib > 0)) return; const w = mundos[e.mundo], tb = m.tablero, ll = [e.mundo, e.toma, w.clave(S), alta()].join('/'); if (ultEst === e.marco + ll) return; ultEst = e.marco + ll; w.mueve(S, hora);
    const a = tb.razon(e.marco), q = mirada(w, e.toma, S, a); pon(q, { v: [0, 0, 1000 * a, 1000], u: [0, 0, 1000 * a, 1000] }); const p = v3(); tb.dibujo(e.marco, w.lineas(S).map(l => ({ t: l.t, p: l.p.map(z => { p.set(...z).project(cam); return [(p.x + 1) / 2, (p.y + 1) / 2]; }) })), ll);
  }
  const lienzo2 = new T.Scene(), orto2 = new T.OrthographicCamera(0, 1, 1, 0, -1, 1); let velo = null, lados = [];
  function hacerVelo() { const u = new T.PlaneGeometry(1, 1); u.translate(.5, .5, 0); velo = new T.Mesh(u, new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); lados = [0, 1, 2, 3].map(() => new T.Mesh(u, new T.MeshBasicMaterial({ color: '#b77f45', depthTest: false, depthWrite: false }))); lienzo2.add(velo, ...lados); lados.forEach(l => { l.renderOrder = 2; }); }
  /** Entra por la pizarra o vuelve a ella. El compañero se mete primero y sale después: nunca hay dos a la vista. */
  function porMarco(S, dt, A0, B) {
    const entra = !!A0.tablero, P0 = entra ? A0 : B, O = entra ? B : A0, tb = P0.tablero, mc = S.mundo.marco || 'todo', cam1 = S.camara, u = S.mundo.u, k = suave(lim((entra ? u : 1 - u) * 1.08, 0, 1));
    const qP = miradaEn(P0, entra ? (ultima[P0.nombre + 'N'] || casa(P0)) : cam1.a, S) || mirada(P0, casa(P0), S), bP = sitio(P0.sitios[0], P0, S, qP), chico = z => bP.clone().scale(v3(1, 1, 1).multiplyScalar(Math.max(.001, z)));
    // La pizarra, de frente, dice dónde está su marco en la pantalla.
    unMundo(P0, qP, S, chico(entra ? 1 - suave(u * 3.4) : suave((u - .72) / .28)), entra ? dt : 0, entra); const [a, b] = tb.esquinas(mc).map(p => v3(...p).project(cam)), r0 = [(a.x + 1) / 2 * W, (1 - b.y) / 2 * H, (b.x - a.x) / 2 * W, (b.y - a.y) / 2 * H], F = { v: r0.map((x, i) => mez(x, [0, 0, W, H][i], k)), u: r0.map((x, i) => mez(x, [0, techo, W, util][i], k)) };
    // Junto a la pizarra se mira desde la toma del dibujo; ya lejos de ella, desde la que pide la lección.
    const e = S.estampa, est = S.w_dib > 0 && e && mundos[e.mundo] === O ? e.toma : null, nO = entra ? cam1.a : (ultima[O.nombre + 'N'] || casa(O)), a1 = F.u[2] / F.u[3], q1 = mirada(O, nO, S, a1), qO = est && est !== nO ? mezcla(mirada(O, est, S, a1), q1, suave(lim((k - .3) / .7, 0, 1))) : q1, bO = alFrente(qO, O, a1).scale(v3(1, 1, 1).multiplyScalar(Math.max(.001, entra ? suave((u - .66) / .3) : 1 - suave(u * 3.4))));
    ultima[O.nombre + 'A'] = bO; r.setScissorTest(false); vista(F.v); r.clear(true, true, true); vista(null); unMundo(O, qO, S, bO, entra ? 0 : dt, !entra, F);
    // Encima, el papel con su dibujo: se aclara al entrar y vuelve al salir. Y el marco de madera, que crece con la ventana.
    const [x, y, w, h] = F.v, papel = 1 - suave(lim(k / .42, 0, 1)), [x0, y0, x1, y1] = tb.def.marcos[mc], uv = velo.geometry.attributes.uv; [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([p, q], i) => { const j = [2, 3, 0, 1][i]; uv.setXY(j, p / tb.def.w, q / tb.def.h); }); uv.needsUpdate = true; velo.material.map = tb.textura; velo.material.opacity = papel; velo.visible = papel > .01; velo.position.set(x, H - y - h, 0); velo.scale.set(w, h, 1);
    const g = Math.max(3, h * .024) * (1 - k * .5); [[x - g, H - y, w + 2 * g, g], [x - g, H - y - h - g, w + 2 * g, g], [x - g, H - y - h, g, h], [x + w, H - y - h, g, h]].forEach((q, i) => { lados[i].position.set(q[0], q[1], 0); lados[i].scale.set(q[2], q[3], 1); }); orto2.right = W; orto2.top = H; orto2.updateProjectionMatrix(); r.render(lienzo2, orto2);
    ultima[B.nombre] = entra ? mirada(O, nO, S) : qP; ultima[B.nombre + 'N'] = cam1.a;
  }
  /** Para revisar sin mirar cuadro por cuadro (mirar.js mide): dónde cae su cuerpo en la pantalla, cuánto de cada letrero y de la cosa tapa, y si se sale. */
  function mide(S) {
    const m = mundos[S.mundo.a]; if (!actor || S.mundo.u < 1 || m.tablero || S.tilo.a === 'carro') return null; const J = ficha.j, pt = (p, h) => enHueso(p, h).applyMatrix4(suyo.matrix), w = v3(), e = suyo.matrix.getMaxScaleOnAxis(), px = p => { w.copy(p).project(cam); return [(w.x + 1) / 2 * W, (1 - w.y) / 2 * H]; }, z = p => cam.position.distanceTo(p), esc = p => H / util * util / (2 * Math.tan(cam.fov * G / 2) * z(p));
    const ci = [[[0, J.cabeza[1] + .13, 0], 'cabeza', .17], [J.pecho, 'pecho', .14], [[0, J.cadera[1], 0], 'cadera', .13], [J.pieI, 'pieI', .05], [J.pieD, 'pieD', .05]].map(([p, h, r]) => { const q = pt(p, h); return [...px(q), r * e * esc(q)]; }), dentro = (x, y) => ci.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2]), parte = (x0, y0, x1, y1) => { let n = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) n += dentro(x0 + (x1 - x0) * (i + .5) / 12, y0 + (y1 - y0) * (j + .5) / 6); return n / 72; };
    const letras = []; for (const [s, k] of m.rot || []) { if (k < .5 || !s.visible) continue; const p = s.getWorldPosition(v3()), c = px(p), f = esc(p), a = s.scale.x * f, b = s.scale.y * f, x = c[0] - a * s.center.x, y = c[1] - b * (1 - s.center.y), t = parte(x, y, x + a, y + b); if (t > .05) letras.push([s.userData.t || '', +t.toFixed(2)]); }
    const n = lugarDe(S.tilo.a), q = [].concat(S.senala || [])[0], de = q && q !== 'pluma' ? q : n ? n.punto : null; let tapa = 0; if (de && !cuerpo.detras) { const b = cosa(de, m, S), p = v3(...b.c), c = px(p), r = (b.r || 0) * esc(p) * .8 || 6, h = (b.h || b.r || 0) * esc(p) * .8 || 6; tapa = parte(c[0] - r, c[1] - h, c[0] + r, c[1] + h); }
    const x = ci.map(c => c[0]), y = ci.map(c => c[1]); return { letras, tapa: +tapa.toFixed(2), sale: Math.min(...x) < 4 || Math.max(...x) > W - 4 || ci[0][1] - ci[0][2] < techo - 30 || Math.max(...y) > techo + util + 30, caja: [Math.min(...x), ci[0][1] - ci[0][2], Math.max(...x), Math.max(...y)].map(Math.round), aire: cuerpo.aire, lejos: !enDisco(S.tilo.a, m) || S.tilo.u < 1 };
  }
  /** La toma de cada mundo cuando se llega de golpe (al saltar a una parte). */
  const CASA = { aula: 'maqueta', parque: 'loma', cascada: 'cascada' }, casa = m => CASA[m.nombre] || m.tomas[0];
  /** `calma`: el alumno está leyendo, contestando o mirando en pausa. Ahí nadie se mece ni se pasea. */
  let reposa = false; const QUIETO = { va: [0, 0, 0], rueda: 0, pliega: 0, aire: 0, detras: 0, anda: null };
  function pinta(S, dt, gestos, calma) {
    hora += dt; reposa = !!calma; cuerpo = QUIETO; for (const g of gestos || []) if (g.gesto) actor.gesto(g.gesto, { lado: g.lado || (UNA.has(g.gesto) ? 'I' : 'D') });
    const pasa = S.mundo.u < 1 && S.mundo.de !== S.mundo.a, B = mundos[S.mundo.a], A0 = pasa ? mundos[S.mundo.de] : null, crece = S.mundo.modo === 'crece'; if (mundos.parque) { mundos.parque.mueve(S, hora); mundos.parque.parqueV = mundos.parque.q.v; mundos.aula.parqueV = 0; } trazar(S); for (const m of new Set([A0, B])) if (m && m !== mundos.parque) m.mueve(S, hora);
    const cam1 = S.camara, enB = miradaEn(B, cam1.a, S), deB = cam1.u < 1 ? miradaEn(B, cam1.de, S) : null, qB = enB ? (deB ? mezcla(deB, enB, cam1.u) : enB) : ultima[B.nombre] || mirada(B, casa(B), S);
    // Dónde va Tilo en el mundo que manda: si está al frente, va con la cámara también mientras ella se mueve.
    const lugar = (m, q) => { const n = S.tilo, b = sitio(n.a, m, S, q); if (n.u >= 1 || n.de === n.a) return b; const ini = sitio(n.de, m, S, deB && m === B ? deB : q); return entre(ini, b, n.u); }, enCarro = S.tilo.a === 'carro' || S.tilo.u < 1 && S.tilo.de === 'carro';
    r.clear(); r.info.reset && r.info.reset();
    if (!pasa) { puerta = null; const b = enCarro ? lugar(B, qB) : viaje(S, B, qB, dt); if (S.tilo.a !== 'carro') ultima[B.nombre + 'A'] = enDisco(S.tilo.a, B) ? sitio(S.tilo.a, B, S, qB) : alFrente(qB, B); if (mundos.aula) mundos.aula.cerca = B === mundos.aula && S.tilo.a === 'carro' ? S.tilo.u : 0; unMundo(B, qB, S, b, dt, true); ultima[B.nombre] = qB; ultima[B.nombre + 'N'] = cam1.a; ultima[B.nombre + 'T'] = b; return; }
    if (S.mundo.modo === 'marco') return porMarco(S, dt, A0, B);
    const u = S.mundo.u; let qA, bA; if (crece) { qA = miradaEn(A0, cam1.a, S); const de = miradaEn(A0, cam1.de, S); qA = mezcla(de, qA, cam1.u); bA = A0.baja ? entre(sitio(S.tilo.de, A0, S, qA), A0.baja(S), suave(lim(u * 1.5, 0, 1))) : lugar(A0, qA); if (mundos.aula) mundos.aula.cerca = 1; } else { qA = ultima[A0.nombre] || mirada(A0, casa(A0), S); bA = ultima[A0.nombre + 'T'] || alFrente(qA, A0);
      // Si al otro lado aparece en otro sitio, se mete por la puerta: nunca hay dos Tilos a la vista.
      if (!puerta) puerta = actor ? v3(...manoEnMundo(mano.D.k > mano.I.k ? 'D' : 'I', bA)) : v3().setFromMatrixPosition(bA); if (B === mundos.aula || B.casa) bA = bA.clone().scale(v3(1, 1, 1).multiplyScalar(Math.max(.001, 1 - u * 4))); }
    // El mundo de antes y, dentro del círculo, el nuevo.
    unMundo(A0, qA, S, bA, dt, true); const w = (crece ? (B.ancla ? v3().setFromMatrixPosition(B.ancla.M) : v3(...qA.c)) : v3().copy(puerta)).project(cam), a = W / H, cx = crece ? w.x : lim(w.x, -1, 1), cy = lim(w.y, -1, 1), max = Math.hypot((1 + Math.abs(cx)) * a, 1 + Math.abs(cy)) * 1.05, e = max * Math.pow(u, crece ? 1.5 : 1.7);
    orto.left = -a; orto.right = a; orto.updateProjectionMatrix(); for (const c of [hueco, borde]) { c.position.set(cx * a, cy, 0); c.scale.set(e, e, 1); } hueco.visible = true; borde.visible = false; r.clearDepth(); r.render(capa, orto);
    enCirculo(B, true); [nodo, som.nodo].forEach(o => { o.material.stencilWrite = true; o.material.stencilFunc = 514; o.material.stencilRef = 1; }); const bB = lugar(B, qB); if (S.tilo.a !== 'carro') ultima[B.nombre + 'A'] = bB; unMundo(B, qB, S, bB, 0, false); enCirculo(B, false); [nodo, som.nodo].forEach(o => { o.material.stencilWrite = false; o.material.stencilFunc = 519; });
    hueco.visible = false; borde.visible = true; borde.material.opacity = 1 - u * u; r.render(capa, orto); ultima[B.nombre] = qB; ultima[B.nombre + 'T'] = bB;
  }

  async function cargar(lec) {
    L = lec; hacerCapa(); hacerVelo(); hilos = Array.from({ length: 4 }, () => K.hilo()); hilos.g = new T.Group(); hilos.g.add(...hilos.map(h => h.g)); if (lec.mundos) { const o = Object.assign({ aula: 'sala/aula/', Aula: root.Aula, Modulo: root.Modulo }, op); await Promise.all([traerTilo(op.json, op.malla), Promise.resolve(lec.mundos(K, o, root)).then(m => { mundos = m; })]); for (const m of Object.values(mundos)) if (m.gira) m.gira(alta()); apoyos(); return; } const pq = mundos.parque = root.MundoParque.abrir(K, L); mundos.cascada = root.MundoCascada.abrir(K, L, root.Pista); await Promise.all([traerTilo(op.json, op.malla), root.MundoAula.abrir(K, L, pq, { json: op.json, aula: op.aula || 'sala/aula/', Aula: root.Aula, Modulo: root.Modulo }).then(m => { mundos.aula = m; })]); apoyos(); }
  function apoyos() {
    // En qué se para: un disco de luz en el parque y una roca en la cascada.
    const d = new T.Group(); d.add(K.malla([[K.palo(.44, .05, 32, .5), K.pos(0, -.027, 0), '#fff3df'], [new T.TorusGeometry(.47, .028, 8, 40), K.pos(0, -.02, 0, [Math.PI / 2, 0, 0]), K.COLOR.oro], [K.palo(.02, .16, 24, .36), K.pos(0, -.13, 0, [Math.PI, 0, 0], [1, 1, 1]), '#e9c98a']], { mat: new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5a4a28', fog: false }), sombra: false })); apoyo = {}; for (const m of Object.values(mundos)) if (m.apoyo) apoyo[m.nombre] = d.clone(); for (const k of Object.values(apoyo)) { k.matrixAutoUpdate = false; k.traverse(o => { if (o.material) o.material.fog = false; }); }
  }
  return { cargar, medida, pinta, hablar: f => actor && actor.hablar(f), get actor() { return actor; }, get mundos() { return mundos; }, K, r, cam, alta, mide, olvida() { ultima = {}; puerta = null; antesV = null; paseando = null; }, get medidas() { return { llamadas: r.info.render.calls, triangulos: r.info.render.triangles }; } };
}
root.Escenario3D = { abrir };
})(typeof window !== 'undefined' ? window : globalThis);

};
G["herramientas/teoria-mundos/app.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* La lección dentro de un mundo: un reloj, una cola de frases y las preguntas. Todo lo que se ve sale de (frase, segundo) con viaje.js.
   El reloj es la voz si la lección la trae (`conVoz` y window.VOZ3); si no, el del subtítulo. Qué lección: window.LECCION_MUNDO.
   Los pasos: { d } frases · { ops, va } pregunta; con `insiste`, las que dejan pasar: si elige otra, ve qué pasa y vuelve a elegir · { busca } prueba un valor · { juega } suelta desde una altura · { btn, aparte } pausa · { propio } lo dice el alumno ·
     { corta } el alumno aparta de a uno hasta que no queda · { mueve } el alumno mueve un valor y el mundo le sigue hasta que logra lo que se le pide. Al final, si la lección los trae: EXAMEN, CASA y PRACTICA. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), L = window[window.LECCION_MUNDO || 'LeccionEnergia'], V = window.Viaje, ahora = () => performance.now() / 1000, lim = (x, a, b) => Math.max(a, Math.min(b, x)), PRIMERO = Object.assign({}, L.inicio, L.juegaDesde ? { rElige: 0 } : {});
  let quieto = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), E = null, S = Object.assign({}, PRIMERO), plan = null, cola = [], k = 0, act = null, modo = 'quieto', luego = null, ultima = null, reloj = { t: 0, antes: 0, audio: false }, hechas = 0, hueco = 0, previo = 0, util = 0, vel = 1, mudo = false, parado = false;
  const guarda = (q, v) => { try { localStorage.setItem('mundo-' + q, v); } catch (e) { /* sin almacenamiento */ } }, lee = q => { try { return localStorage.getItem('mundo-' + q); } catch (e) { return null; } }; vel = +lee('vel') || 1;
  const VEL = [.75, 1, 1.25];

  // ---------- La voz ----------
  const VOZ = window.VOZ3 || {}, audio = L.conVoz && window.Audio && Object.keys(VOZ).length ? new Audio() : null, urls = new Map(); let sinAudio = !audio;
  function fuente(id) { if (!VOZ[id]) return null; if (!urls.has(id)) { const b = atob(VOZ[id]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); urls.set(id, URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' }))); } return urls.get(id); }
  function fallo() { sinAudio = true; if (reloj.audio) reloj = { t: audio.currentTime || 0, antes: ahora(), audio: false }; $('nota').textContent = 'No se pudo abrir la voz. La lección sigue con los subtítulos.'; }
  if (audio) { audio.preload = 'auto'; audio.addEventListener('error', () => { if (modo === 'suena' && reloj.audio) fallo(); }); }
  const suena = () => { const p = audio.play(); if (p && p.catch) p.catch(e => { if (!e || e.name !== 'AbortError') fallo(); }); }, calla = () => { if (audio) audio.pause(); };

  // ---------- Reproductor ----------
  const conCara = (s, id) => Object.assign({}, s, { cara: L.frases[id].cara }), alFinal = (s, id) => V.planear(conCara(s, id), L.frases[id], L.HACE[id]).S1;
  function tocar(lista, alTerminar) { calla(); cola = lista.slice(); k = 0; luego = alTerminar || null; sigue(); }
  function sigue() {
    if (k >= cola.length) return acabar(); const f = L.frases[cola[k]]; act = f; const S0 = S; plan = V.planear(conCara(S, f.id), f, L.HACE[f.id]); if (f.sub) ultima = { id: f.id, S0 }; hechas = 0; reloj = { t: 0, antes: ahora(), audio: false }; modo = 'suena'; if (f.sub) { $('sub').textContent = f.sub; $('sub').hidden = false; } parte(f.p);
    const src = sinAudio || f.mudo ? null : fuente(f.id); if (src) { reloj.audio = true; audio.src = src; audio.muted = mudo; audio.defaultPlaybackRate = audio.playbackRate = vel; suena(); } mandos();
  }
  function acabar() { modo = 'quieto'; act = null; if (E) E.hablar(null); const f = luego; luego = null; mandos(); if (f) f(); }
  /** Si la voz terminó y a la escena le falta, el reloj sigue solo hasta que acabe. */
  function segundo() { if (reloj.audio && audio.ended) reloj = { t: Math.max(act.dur, reloj.t), antes: ahora(), audio: false }; if (reloj.audio) return reloj.t = audio.currentTime || 0; const a = ahora(); reloj.t += Math.min(.25, a - reloj.antes) * vel; reloj.antes = a; return reloj.t; }
  function corta() { calla(); if (modo !== 'quieto') { for (; k < cola.length; k++) S = alFinal(S0de(k), cola[k]); } modo = 'quieto'; act = null; plan = null; luego = null; if (E) E.hablar(null); } const S0de = i => (i === k && ultima && act && ultima.id === act.id ? ultima.S0 : S);
  function pausar() { if (modo !== 'suena' && modo !== 'hueco') return; pausar.era = modo; modo = 'pausa'; calla(); if (E) E.hablar(null); mandos(); }
  function seguir() { if (modo !== 'pausa') return; modo = pausar.era; reloj.antes = ahora(); if (reloj.audio && modo === 'suena') suena(); mandos(); }
  function repetir() { if (!ultima) return; if (modo === 'quieto') { const f = pendiente, q = S, c = corre; corre = null; S = ultima.S0; E.olvida(); return tocar([ultima.id], () => { S = q; corre = c; E.olvida(); if (f) f(); }); } calla(); k = Math.max(0, cola.lastIndexOf(ultima.id, k)); S = ultima.S0; E.olvida(); sigue(); }
  /** Con movimiento reducido los traslados y la cámara cambian de una vez, con un fundido corto. */
  let lugar = ''; const calma = s => { if (!quieto) return s; const o = Object.assign({}, s); for (const q of ['camara', 'tilo', 'mundo']) o[q] = { de: s[q].a, a: s[q].a, u: 1 }; const n = s.mundo.a + s.camara.a; if (lugar && n !== lugar && $('mundo').animate) $('mundo').animate([{ opacity: .15 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); lugar = n; return o; };
  function cuadro(ms) {
    if (parado) return; requestAnimationFrame(cuadro); if (!E || ms - previo < 14) return; const dt = lim((ms - previo) / 1000, 0, .1); previo = ms; let s = S, gestos = null;
    if (modo === 'suena') { const t = segundo(), e = V.en(plan, t); s = e.S; if (e.hecho > hechas) { gestos = plan.l.slice(hechas, e.hecho); hechas = e.hecho; } E.hablar(t < act.dur ? +((act.boca || '')[Math.floor(t / .04)] || 0) : null); if (t >= plan.dur && !(reloj.audio && !audio.ended)) { S = plan.S1; s = S; E.hablar(null); modo = 'hueco'; hueco = (act.aire === undefined ? .45 : act.aire) / vel; reloj.antes = ahora(); } }
    else if (modo === 'hueco') { const a = ahora(); hueco -= a - reloj.antes; reloj.antes = a; if (hueco <= 0) { k++; sigue(); } }
    else if (modo === 'pausa') { s = V.en(plan, reloj.t).S; if (pausar.era === 'hueco') s = S; }
    if (corre && (modo === 'quieto' || corre.siempre) && modo !== 'pausa') s = corre(dt, s);
    acomoda(dt); escala(s); E.pinta(calma(s), modo === 'pausa' ? 0 : dt, gestos, modo === 'quieto' || modo === 'pausa'); vigila(dt);
  }

  // ---------- Pantalla ----------
  let meta = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), lento = 0, vistos = 0;
  /** El mundo cabe en lo que deja libre la hoja de abajo; si la hoja crece, la cámara se acomoda sin salto. */
  function acomoda(dt) { const h = window.innerHeight, y = $('hoja').getBoundingClientRect().top, top = $('cab').getBoundingClientRect().bottom; meta = Math.max(h * .28, y - top - 4); if (!util) util = meta; util += (meta - util) * (quieto ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(meta - util) < .5) util = meta; E.medida(window.innerWidth, h, util, dpr, top); if (L.ESCALA) $('escala').style.bottom = window.innerWidth < 900 ? `${h - y + 8}px` : ''; }
  function vigila(dt) { if (dt >= .1) return; vistos++; lento += (dt - lento) * .05; if (vistos > 60 && lento > .036 && dpr > 1) { dpr = Math.max(1, dpr - .35); lento = .016; vistos = 0; } }
  /** Qué es de verdad y qué es ayuda para ver, según el lugar: a la vista mientras se está ahí. */
  let dicho = ''; function escala(s) { if (!L.ESCALA || !$('escala')) return; const t = s.mundo.u > .6 ? L.ESCALA[s.mundo.a] || '' : ''; if (t !== dicho) { dicho = t; const b = $('escala'); b.hidden = !t; b.setAttribute('aria-expanded', 'false'); b.innerHTML = t ? `<b>${t.corta}</b><span>${t.larga}</span>` : ''; b.onclick = () => b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true')); } }      // se lee de una mirada; al tocarla cuenta qué es real y qué es para enseñar
  let parteVista = -2; function parte(p) { if (p === parteVista) return; parteVista = p; $('partes').innerHTML = L.partes.map((t, i) => `<li class="${i < p ? 'hecho' : i === p ? 'aqui' : ''}"><button type="button" data-p="${i}" aria-label="${i + 1}. ${t}"${i === p ? ' aria-current="step"' : ''}><i></i></button></li>`).join(''); $('cual').textContent = p < 0 ? L.tema : `${p + 1} de ${L.partes.length}`; if (p >= 0) $('titulo').textContent = L.partes[p]; else $('titulo').textContent = L.titulo; for (const b of $('partes').querySelectorAll('button')) b.onclick = () => ir(+b.dataset.p); }
  const ICO = { pausa: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', sigue: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', frase: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v4.500h4.500"/>', texto: '<path d="M5 5h14M5 10h14M5 15h14M5 20h8"/>', son: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mudo: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>' }, ico = q => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[q]}</svg>`;
  const boton = (id, i, t, aria) => { const b = $(id); b.innerHTML = `${i}<span>${t}</span>`; b.setAttribute('aria-label', aria); };
  function mandos() { const c = modo === 'suena' || modo === 'hueco'; boton('b-pausa', ico(c ? 'pausa' : 'sigue'), c ? 'Pausar' : 'Seguir', c ? 'Pausar' : 'Seguir'); $('b-pausa').disabled = modo === 'quieto'; boton('b-frase', ico('frase'), 'Repetir', 'Repetir la última frase'); const v = String(vel).replace('.', ','); boton('b-vel', `<b>${v}×</b>`, 'Velocidad', `Velocidad ${v}. Tocar para cambiarla`); boton('b-texto', ico('texto'), 'Texto', 'Leer el texto de la lección'); if ($('b-voz')) { $('b-voz').hidden = sinAudio; boton('b-voz', ico(mudo ? 'mudo' : 'son'), mudo ? 'Sin voz' : 'Voz', mudo ? 'Prender la voz' : 'Apagar la voz'); } }
  $('b-pausa').onclick = () => (modo === 'pausa' ? seguir() : pausar()); $('b-frase').onclick = repetir; $('b-vel').onclick = () => { if (modo === 'suena') segundo(); vel = VEL[(VEL.indexOf(vel) + 1) % VEL.length]; if (audio) audio.defaultPlaybackRate = audio.playbackRate = vel; guarda('vel', vel); mandos(); }; if ($('b-voz')) $('b-voz').onclick = () => { mudo = !mudo; if (audio) audio.muted = mudo; mandos(); };
  $('b-texto').onclick = () => { pausar(); $('texto').showModal(); }; $('t-cierra').onclick = () => $('texto').close(); $('texto').addEventListener('close', () => { if (modo === 'pausa') seguir(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !parado) pausar(); });
  document.addEventListener('keydown', e => { if (parado || e.ctrlKey || e.metaKey || e.altKey || $('texto').open || /TEXTAREA|INPUT/.test(e.target.tagName)) return; const n = +e.key; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); (modo === 'pausa' ? seguir : pausar)(); } else if (e.key === 'r' || e.key === 'R') repetir(); else if (n > 0 && n < 6) { const b = $('panel').querySelectorAll('.op:not(:disabled)')[n - 1]; if (b) b.click(); } });
  const panel = h => { $('panel').innerHTML = h; }, btn = (id, t, claro) => `<button type="button" class="btn${claro ? ' claro' : ''}" id="${id}">${t}</button>`, limpio = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  /** Lo que la lección guarda sola: sus cuentas y lo que contestó el alumno. Nada que copiar. */
  const suyo = {}, descubriste = conSuyo => { const q = L.DESCUBRISTE, m = conSuyo ? L.PASOS.map(p => p.corta || p).filter(p => p.id && suyo[p.id] !== undefined).map(p => [p.preg, limpio(suyo[p.id]), !p.ok || suyo[p.id] === p.ops.find(o => o[0] === p.ok)[1]]) : []; return `<div class="cuaderno"><h2>${q.titulo}</h2>${m.length ? `<dl class="mio">${m.map(([a, b, bien]) => `<div><dt>${a}</dt><dd>Tú: ${b}${bien ? '' : ' <span class="chico">(antes de verlo)</span>'}</dd></div>`).join('')}</dl>` : ''}<dl>${q.lineas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>${q.vale}</p></div>`; }, casa = () => (L.CASA ? `<div class="cuaderno casa"><h2>${L.CASA.titulo}</h2><ol>${L.CASA.pasos.map(t => `<li>${t}</li>`).join('')}</ol></div>` : '');

  // ---------- El camino ----------
  let pendiente = null, corre = null; const buena = p => p.d || (p.va ? [p.va[p.ok]] : p.cuenta ? ['~haz', p.dice[p.cuenta]] : p.mueve ? p.mueve.misiones.map(m => m.dice) : p.dice ? [p.dice[p.busca]] : p.juega ? ['js'] : []);
  const valor = (s, v) => Object.assign({}, s, L.valor ? L.valor(v) : { l: v, vel: v, ej: 10 * v * v });
  const todo = (s, q, n) => Object.assign({}, s, { [q.clave]: n }, Object.fromEntries((q.con || []).map(k => [k, n])));
  function antesDe(id) { let s = Object.assign({}, PRIMERO); for (const p of L.PASOS) { for (const q of buena(p)) { if (q === id) return s; if (q === 'js') s = Object.assign({}, s, L.juegaDesde); if (p.dice && !p.cuenta) s = valor(s, p.busca); s = alFinal(s, q); if (p.mueve) s = Object.assign({}, s, p.mueve.deja); } if (p.corta) s = todo(s, p.corta, p.corta.hasta); } return s; }
  function ir(p) { const id = L.INICIA[p], i = L.PASOS.findIndex(q => q.d && q.d.includes(id)); corta(); corre = null; pendiente = null; S = antesDe(id); E.olvida(); panel(''); $('mandos').hidden = false; const l = L.PASOS[i].d; tocar(l.slice(l.indexOf(id)), () => paso(i + 1)); }
  function paso(i) {
    const q = L.PASOS[i], sig = () => paso(i + 1); corre = null; pendiente = null; if (!q) return fin(); if (q.d) { panel(''); return tocar(q.d, sig); } if (q.juega) return juega(q, sig); if (q.cuenta) return cuenta(q, sig); if (q.dice) return busca(q, sig); if (q.mueve) return mueve(q.mueve, sig); if (q.corta) return aparta(q.corta, sig); if (q.btn) return pausa(q, sig); if (q.propio) return propio(q, sig);
    const muestra = () => { $('sub').hidden = true; }; muestra(); pendiente = muestra; const larga = q.ops.some(o => o[1].length > 17); panel(`<p class="preg">${q.preg}</p><div class="ops${larga ? ' larga' : ''}">${q.ops.map(o => `<button type="button" class="op${/^ns?$/.test(o[0]) ? ' nose' : ''}" data-op="${o[0]}">${o[1]}</button>`).join('')}</div>`); const bs = [...$('panel').querySelectorAll('.op')];
    for (const b of bs) b.onclick = () => { corta(); pendiente = null; if (q.id) suyo[q.id] = b.textContent; for (const x of bs) x.disabled = true; b.classList.add('elegida'); tocar([q.va[b.dataset.op]], () => { panel(''); if (q.insiste && !q.insiste.includes(b.dataset.op)) paso(i); else sig(); }); };
  }
  function pausa(q, sig) { const ver = () => { $('sub').hidden = true; panel(`<div class="fila">${btn('b-sig', q.btn)}${q.aparte ? btn('b-aparte', q.aparte[0], 1) : ''}</div>`); $('b-sig').onclick = () => { panel(''); pendiente = null; sig(); }; if (q.aparte) $('b-aparte').onclick = () => { const s = S; panel(''); pendiente = null; tocar(q.aparte[1], () => { S = s; ver(); pendiente = ver; }); }; }; ver(); pendiente = ver; }
  /** El alumno mueve un valor y el mundo responde con él; Tilo comenta el que deja puesto. Con `fijo`, nada corre: cada valor es una pose. */
  function busca(q, sig) {
    let v = q.van[0]; S = valor(S, v); const n = x => String(x).replace('.', ','), prob = [];
    const ver = () => { panel(`<p class="preg">${q.preg}</p><div class="fila"><div class="alturas" role="group" aria-label="Valor">${q.van.map(a => `<button type="button" data-v="${a}" aria-pressed="${a === v}">${n(a)}${q.unidad === '°' ? '' : ' '}${q.unidad}</button>`).join('')}</div></div>`); for (const b of $('panel').querySelectorAll('[data-v]')) b.onclick = () => pon(+b.dataset.v); };
    const pon = x => { v = x; if (!prob.includes(x)) prob.push(x); calla(); S = valor(S, v); for (const b of $('panel').querySelectorAll('[data-v]')) b.setAttribute('aria-pressed', String(+b.dataset.v === v)); const bien = v === q.busca; tocar([q.dice[v]], () => { if (bien) { S = Object.assign({}, S, quieto || q.fijo ? {} : { x }); corre = null; pendiente = null; suyo[q.id] = `probaste ${prob.map(n).join(', ')} ${q.unidad}, ${q.dejo || `y era ${n(v)}`}`.replace(' °', '°'); panel(''); sig(); } }); };
    let x = S.x; $('sub').hidden = true; ver(); pendiente = () => {}; if (q.fijo) return; corre = (dt, s) => { x += v * dt * vel * .8; if (x > 6.6) x = -.4; return Object.assign({}, s, quieto ? {} : { x, gira: 0 }); }; corre.siempre = true;
  }
  /** El alumno apuesta cuántas veces hay que hacer algo, el mundo lo hace esa cantidad de veces y Tilo comenta lo que salió. */
  function cuenta(q, sig) {
    let v = q.desde; const prob = [];
    const ver = () => { $('sub').hidden = true; panel(`<p class="preg">${q.preg}</p><div class="fila"><div class="alturas cuenta" role="group" aria-label="Cuántos"><button type="button" id="b-menos" aria-label="Uno menos">−</button><output id="cuantos" aria-live="polite"></output><button type="button" id="b-mas" aria-label="Uno más">+</button></div>${btn('b-haz', q.haz)}${btn('b-nose', 'No sé', 1)}</div>`); const pon = x => { v = Math.max(q.desde, Math.min(q.hasta, x)); $('cuantos').textContent = `${v} ${v === 1 ? q.uno : q.varios}`; $('b-menos').disabled = v === q.desde; $('b-mas').disabled = v === q.hasta; }; pon(v); $('b-menos').onclick = () => pon(v - 1); $('b-mas').onclick = () => pon(v + 1);
      $('b-haz').onclick = () => { corta(); pendiente = null; const o = L.otro(v), bien = v === q.cuenta; L.HACE['~haz'] = o.hace; L.frases['~haz'].dur = o.dur; L.frases[q.otro].sub = o.sub; if (!prob.includes(v)) prob.push(v); suyo[q.id] = `probaste ${prob.join(', ')} ${q.varios}${bien ? `, y eran ${v}` : ''}`; panel(''); tocar(['~haz', q.dice[v] || q.otro], () => { if (bien) sig(); else { ver(); pendiente = ver; } }); }; $('b-nose').onclick = () => { corta(); pendiente = null; if (!prob.length) suyo[q.id] = 'No sé'; panel(''); tocar([q.nose], sig); }; };
    ver(); pendiente = ver;
  }
  /** Aparta de a uno: cada toque es uno más, y se lee cuánto queda. Sigue cuando ya no sobra nada. */
  function aparta(q, sig) {
    let n = Math.round(S[q.clave]), v = n; const ver = () => { $('sub').hidden = true; const fin = n >= q.hasta; panel(`<p class="preg">${q.preg}</p><p id="c-lee" aria-live="polite">${q.lee(n)}</p><div class="fila">${fin ? btn('b-sig', 'Seguir') : btn('b-corta', q.btn) + btn('b-todos', q.todos, 1)}</div>`); if (fin) { $('b-sig').onclick = () => { S = todo(S, q, q.hasta); corre = null; pendiente = null; suyo[q.id] = q.dijo; panel(''); sig(); }; return $('b-sig').focus(); } $('b-corta').onclick = () => { n++; const f = document.activeElement === $('b-corta'); ver(); if (f && $('b-corta')) $('b-corta').focus(); }; $('b-todos').onclick = () => { n = q.hasta; ver(); }; };
    ver(); pendiente = ver; corre = (dt, s) => { if (modo !== 'quieto') return s; v = quieto ? n : Math.min(n, v + dt * vel / q.dura); return S = todo(S, q, v); };
  }
  /** Una perilla y una misión: `sigue(S, dt)` dice cómo responde el mundo y `logro(S)` cuándo está hecho. Después de cada logro puede seguir jugando. */
  function mueve(q, sig) {
    let i = 0, hecho = false, espera = 0; const num = x => String(x).replace('.', ','), M = q.misiones, pinta = () => { const e = $('m-lee'); if (e) { const t = q.lee(S); if (e.textContent !== t) e.textContent = t; $('m-val').textContent = `${num(S[q.clave])} ${q.unidad}`; } };
    const ver = () => { $('sub').hidden = true; const m = M[i]; panel(`<p class="preg">${hecho ? '¡Logrado! Puedes seguir moviendo.' : m.preg}</p><label class="perilla"><span>${q.nombre}: <b id="m-val"></b></span><input type="range" id="m-rango" min="${q.min}" max="${q.max}" step="${q.paso}" value="${S[q.clave]}" list="m-marcas"><datalist id="m-marcas">${q.marcas.map(a => `<option value="${a[0]}"></option>`).join('')}</datalist><span class="marcas" aria-hidden="true">${q.marcas.map(a => `<i style="left:${(a[0] - q.min) / (q.max - q.min) * 100}%">${a[1]}</i>`).join('')}</span></label><p id="m-lee" class="chico" aria-live="polite"></p>${hecho ? btn('b-sig', i + 1 < M.length ? 'Siguiente reto' : 'Seguir') : ''}`); $('m-rango').oninput = () => { S = Object.assign({}, S, { [q.clave]: +$('m-rango').value }); espera = 0; pinta(); }; if (hecho) $('b-sig').onclick = () => { hecho = false; espera = 0; i++; if (i < M.length) return ver(); corre = null; pendiente = null; suyo[q.id] = 1; S = Object.assign({}, S, { flujo: 0 }); panel(''); sig(); }; pinta(); };
    ver(); pendiente = ver; corre = (dt, s) => { if (modo === 'quieto') { S = Object.assign({}, S, q.sigue(S, dt * vel)); pinta(); if (!hecho && M[i].logro(S)) { hecho = true; const c = corre, v = { V: S.V }; void v; corre = null; tocar([M[i].dice], () => { corre = c; ver(); }); } else if (!hecho && (espera += dt) > 14) { espera = -1e9; $('m-lee').insertAdjacentHTML('afterend', `<p class="chico pista">${M[i].pista}</p>`); } } return S; };
  }
  /** Preguntas para después: una a la vez, con la razón de la que eligió y, si falló, la de la buena. */
  function practica() {
    const l = L.PRACTICA; let i = 0, bien = 0; const ver = () => { const p = l[i]; $('sub').hidden = true; panel(`<p class="chico">Práctica, ${i + 1} de ${l.length}</p><p class="preg">${p.preg}</p><div class="ops larga">${p.ops.map(o => `<button type="button" class="op" data-op="${o[0]}">${o[1]}</button>`).join('')}</div><div id="p-razon" aria-live="polite"></div>`); const bs = [...$('panel').querySelectorAll('.op')]; for (const b of bs) b.onclick = () => { const o = p.ops.find(q => q[0] === b.dataset.op), ok = p.ops.find(q => q[0] === p.ok), si = o === ok; if (si) bien++; for (const x of bs) { x.disabled = true; if (x.dataset.op === p.ok) x.classList.add('correcta'); } b.classList.add('elegida'); $('p-razon').innerHTML = `<p><b>${si ? 'Sí.' : 'Todavía no.'}</b> ${o[2]}</p>${si ? '' : `<p><b>La que vale: ${ok[1].charAt(0).toLowerCase() + ok[1].slice(1)}.</b> ${ok[2]}</p>`}${btn('b-sig', i + 1 < l.length ? 'Siguiente' : 'Terminar')}`; $('b-sig').onclick = () => { i++; if (i < l.length) return ver(); suyo.practica = bien; fin(); }; $('b-sig').focus(); }; }; ver(); pendiente = () => { $('sub').hidden = true; };
  }
  /** Lo explica él primero; recién después puede comparar con la de Tilo. Se queda en su equipo. */
  function propio(q, sig) { $('sub').hidden = true; panel(`<label class="preg" for="t-propio">${q.preg}</label><textarea id="t-propio" rows="3" maxlength="400">${limpio(suyo[q.propio + 'x'] || lee(`${L.id}-${q.propio}`) || '')}</textarea><div class="fila">${btn('b-compara', `Comparar con la de ${L.nombre || 'Tilo'}`)}${btn('b-sig', 'Seguir', 1)}</div><p id="t-luego" class="chico" hidden></p>`); $('b-compara').disabled = $('t-propio').value.trim().length < 12; $('t-propio').oninput = () => { guarda(`${L.id}-${q.propio}`, $('t-propio').value); $('b-compara').disabled = $('t-propio').value.trim().length < 12; }; $('b-compara').onclick = () => { $('t-luego').textContent = q.luego; $('t-luego').hidden = false; }; $('b-sig').onclick = () => { const t = $('t-propio').value.trim(); if (t) suyo[q.propio + 'x'] = t; mio = t; panel(''); sig(); }; pendiente = () => { $('sub').hidden = true; }; }
  let mio = ''; const lista = q => `<div class="cuaderno"><h2>${q.titulo}</h2><dl>${q.lineas.map(([a, b]) => `<div><dt>${a}</dt><dd class="leve">${b}</dd></div>`).join('')}</dl></div>`;
  /** Prueba tú: elige desde qué altura lo sueltas. Puede seguir apenas lo suelta una vez. */
  function juega(q, sig) {
    let h = 5, suelta = false, veces = 0, T = 0, va = null; const n = x => x.replace('.', ',');
    const ver = () => { $('sub').hidden = true; panel(`<p class="preg">${q.preg}</p><div class="fila"><div class="alturas" role="group" aria-label="Altura de salida">${L.ALTURAS.map(a => `<button type="button" data-h="${a}" aria-pressed="${a === h}">${n(String(a))} m</button>`).join('')}</div>${btn('b-suelta', 'Suéltalo')}</div>${veces ? btn('b-sig', 'Seguir', 1) : ''}`); for (const b of $('panel').querySelectorAll('[data-h]')) b.onclick = () => { if (suelta) return; h = +b.dataset.h; for (const x of $('panel').querySelectorAll('[data-h]')) x.setAttribute('aria-pressed', String(x === b)); S = Object.assign({}, S, { t: 0 }); }; $('b-suelta').onclick = () => { if (suelta) return; suelta = true; va = L.alturaDe(h); T = va.sube ? va.fin * 2 : va.fin; S = Object.assign({}, S, { h, t: 0, mira: 'carro' }); panel(''); $('sub').hidden = false; $('sub').textContent = `Sale quieto, desde ${n(String(h))} metros.`; }; if (veces) $('b-sig').onclick = () => { corre = null; S = Object.assign({}, S, { rElige: 0 }); panel(''); sig(); }; };
    S = Object.assign({}, S, { modo: 'viaje', t: 0, h: 5, rElige: 1, rLoma: 1, techo: 0 }); ver(); pendiente = ver;
    corre = dt => { if (!suelta) { const d = h - S.h; S = Object.assign({}, S, { h: Math.abs(d) < .06 || quieto ? h : S.h + d * (1 - Math.exp(-dt * 9)), techo: 1 }); return S; } S = Object.assign({}, S, { t: Math.min(T, S.t + dt * vel * 1.15) }); if (S.t >= T) { suelta = false; veces++; const id = L.responde(h), c = corre; corre = null; pendiente = null; tocar([id], () => { corre = c; ver(); pendiente = ver; }); } return S; };
  }
  function fin() { $('sub').hidden = true; panel(`${descubriste(true)}${mio ? `<div class="cuaderno"><h2>Tu explicación</h2><p>${limpio(mio)}</p></div>` : ''}${L.EXAMEN ? lista(L.EXAMEN) : ''}${casa()}${L.PRACTICA ? btn('b-practica', suyo.practica === undefined ? `Practicar con ${L.PRACTICA.length} preguntas` : `Practicar otra vez (${suyo.practica} de ${L.PRACTICA.length})`) : ''}${btn('b-otra', 'Verlo otra vez', 1)}`); if (L.PRACTICA) $('b-practica').onclick = practica; pendiente = () => { $('sub').hidden = true; }; $('b-otra').onclick = () => (enTexto.si ? enTexto() : inicio()); }
  function inicio() { corta(); corre = null; pendiente = null; S = Object.assign({}, PRIMERO); if (E) E.olvida(); parte(-1); $('sub').hidden = true; $('mandos').hidden = true; panel(`<p class="enun">${L.enunciado}</p>${btn('b-va', E ? 'Empezar' : 'Preparando el mundo…')}${sinAudio ? '<p class="chico">Va con subtítulos, todavía sin voz.</p>' : ''}`); const b = $('b-va'); b.disabled = !E; b.onclick = () => { $('mandos').hidden = false; paso(0); }; }
  $('t-cuerpo').innerHTML = L.partes.map((t, i) => `<h3>${t}</h3><p>${L.PASOS.flatMap(p => p.d || []).map(id => L.frases[id]).filter(f => f.p === i && f.sub).map(f => f.sub).join(' ')}</p>`).join('') + descubriste(false) + (L.EXAMEN ? lista(L.EXAMEN) : '');
  $('mundo').setAttribute('aria-label', `${L.nombre || 'Tilo'} explica dentro de una escena en tres dimensiones`);
  function aviso() { $('nota').innerHTML = quieto ? 'Tu equipo pide menos movimiento: la cámara cambia sin viajar. <button type="button" id="mover">Ver con movimiento</button>' : ''; if (quieto) $('mover').onclick = () => { quieto = false; aviso(); }; }

  // ---------- Arranque ----------
  mandos(); inicio(); aviso(); requestAnimationFrame(cuadro);
  /** Sin 3D: la misma lección y la misma voz en la pizarra de siempre, si la tiene; si no, en texto. */
  const enTexto = () => { panel(''); $('nota').textContent = 'Este equipo no pudo abrir el mundo en 3D. Aquí está la lección en texto.'; const d = document.createElement('div'); d.innerHTML = $('t-cuerpo').innerHTML; if (L.PRACTICA) { panel(btn('b-practica', `Practicar con ${L.PRACTICA.length} preguntas`)); $('b-practica').onclick = practica; } $('panel').append(d); enTexto.si = true;
    /* sin práctica, terminar es haberlo leído */ if (!L.PRACTICA) { d.insertAdjacentHTML('beforeend', btn('b-leido', 'Ya lo leí')); $('b-leido').onclick = fin; } };
  const trae = u => new Promise((si, no) => { const s = document.createElement('script'); s.src = u; s.onload = si; s.onerror = no; document.body.append(s); });
  async function sin3D(e) {
    console.warn(e); document.body.classList.add('m-lista'); const r = window.RESPALDO; if (!r) return enTexto();
    try {
      for (const u of r.guiones) await trae(u); await new Promise((si, no) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = r.css; c.onload = si; c.onerror = no; document.head.append(c); });
      for (const q of document.querySelectorAll('link[href="estilos.css"]')) q.disabled = true; for (const id of ['mundo', 'velo', 'cab', 'hoja', 'texto']) $(id).remove(); E = null; parado = true;
      const c = document.createElement('main'); document.body.append(c); window.LectorPizarra.abrir(c, { id: L.respaldo, base: 'pizarra/', personajes: 'personajes/', voz: () => (sinAudio ? null : 'voz.js'), quieto: () => quieto, salir() {} });
    } catch (x) { console.warn(x); if ($('b-va')) enTexto(); }
  }
  (async () => { const op = { THREE: window.THREE, lienzo: $('mundo'), quieto: () => quieto, json: u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }), malla: async u => { const b = new Uint8Array(await (await fetch(u + '.bin')).arrayBuffer()); return b[0] === 31 && b[1] === 139 ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b; }, aula: 'sala/aula/' };
    if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load('700 20px Archivo'), document.fonts.load('400 20px Archivo')]).catch(() => {});
    const e = window.Escenario3D.abrir(op); e.medida(window.innerWidth, window.innerHeight, window.innerHeight * .6, dpr, 60); await e.cargar(L); E = e; document.body.classList.add('m-lista'); if (modo === 'quieto' && !pendiente) inicio(); })().catch(sin3D);
  window.Muestra3D = { get S() { return S; }, get modo() { return modo; }, get frase() { return act && act.id; }, ir, inicio, paso, get escenario() { return E; } };
})();

};
G["herramientas/teoria-mundos/gente-3d.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* Gente de la escena: quien empuja, quien espera. Son figuras, no compañeros: no hablan ni miran al alumno, para que él siga al que explica.
   Todo sale del estado: dónde pisa cada pie depende de cuánto avanzó, así que pausar o retroceder nunca los deja en el aire.
     Gente3D.abrir(K, { alto, falda, ropa, …}) → { g, pon({ x, z, giro, manos: [[x, y, z], [x, y, z]] | null, anda: metros, inclina, mira }) }
   Mira hacia +x. Metros. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Gente3D = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PASO = .9;      // metros entre dos pisadas del mismo pie: pasos cortos, de quien empuja
function abrir(K, o) {
  const T = K.T, g = new T.Group(), H = o.alto || 1.55, p = o.piel || '#b9764f', pe = '#241a1c', cad = H * .53, hom = H * .8, M = K.pos, caja = K.caja, bola = K.bola, palo = K.palo, tr = new T.Group(), cab = new T.Group();
  const seg = (l, op) => K.malla(l, op), pieza = l => { const m = seg(l); m.matrixAutoUpdate = false; g.add(m); return m; };
  // El tronco: se inclina entero desde la cadera.
  const t = H * .3, l = [[bola(1, 14), M(0, t * .55, 0, [0, 0, 0], [H * .094, t * .62, H * .128]), o.ropa, [0, t, .2]], [palo(H * .03, H * .07, 10), M(H * .012, t * 1.12, 0, [0, 0, -.12]), p], [bola(H * .05, 10), M(0, t * .93, H * .118), o.ropa], [bola(H * .05, 10), M(0, t * .93, -H * .118), o.ropa]];
  if (o.mandil) l.push([caja(.012, t * .62, H * .15), M(H * .095, t * .5, 0, [0, 0, .06]), o.mandil], [caja(.014, H * .06, H * .09), M(H * .104, t * .36, 0, [0, 0, .06]), o.mandil2 || '#d9cbb4'], [palo(H * .1, .022, 18), M(0, t * .2, 0, [0, 0, 0], [1, 1, 1.28]), o.mandil]);
  if (o.manta) l.push([bola(1, 14), M(-H * .085, t * .72, 0, [0, 0, .12], [H * .085, t * .42, H * .125]), o.manta, [0, t, .25]], [caja(H * .03, t * .8, H * .03), M(H * .07, t * .74, H * .035, [.55, 0, -.1]), o.manta]);
  tr.add(seg(l)); g.add(tr);
  // La cabeza: raya al medio y trenzas, o gorra; una sola seña en el contorno por persona.
  const r = H * .068, c = [[bola(r, 16), M(0, r * 1.25, 0, [0, 0, 0], [.98, 1.14, .92]), p], [bola(r * .17, 8), M(r * .98, r * 1.12, 0), p], [bola(r * .13, 8), M(r * .86, r * 1.42, r * .36), pe], [bola(r * .13, 8), M(r * .86, r * 1.42, -r * .36), pe], [bola(r * .2, 8), M(-r * .05, r * 1.2, r * .9), p], [bola(r * .2, 8), M(-r * .05, r * 1.2, -r * .9), p]];
  c.push([bola(r * 1.07, 16), M(-r * .2, r * 1.5, 0, [0, 0, .35], [.98, 1, .98]), o.pelo || pe], [new T.TorusGeometry(r * .3, r * .05, 5, 10, 2.4), M(r * .84, r * .92, 0, [Math.PI / 2, Math.PI / 2, 0], [1, 1, 1]), '#7c3a2c']);
  if (o.trenzas) for (const s of [1, -1]) for (let i = 0; i < 6; i++) c.push([bola(r * (.27 - i * .022), 8), M(-r * (.62 + i * .03), r * (.85 - i * .42), s * r * (.72 + i * .02)), o.pelo || pe]);
  if (o.sombrero) c.push([palo(r * 2.05, r * .14, 26), M(-r * .06, r * 2.02, 0, [0, 0, -.05]), o.sombrero], [palo(r * 1.08, r * .85, 22, r * .92), M(-r * .1, r * 2.45, 0, [0, 0, -.05]), o.sombrero], [palo(r * 1.1, r * .2, 22), M(-r * .08, r * 2.15, 0, [0, 0, -.05]), o.cinta || '#5a3b2c']);
  if (o.gorra) c.push([new T.SphereGeometry(r * 1.14, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), M(-r * .1, r * 1.62, 0, [0, 0, -.06]), o.gorra], [palo(r * .95, r * .12, 18), M(r * .72, r * 1.68, 0, [0, 0, -.14], [1, 1, .82]), o.gorra]);
  cab.add(seg(c)); tr.add(cab); cab.position.set(H * .014, t * 1.2, 0);
  // La pollera pesa: tapa las piernas y se queda un poco atrás al andar.
  const fal = o.falda ? K.malla([[new T.CylinderGeometry(H * .098, H * .2, H * .34, 26, 3, true), M(0, -H * .15, 0), o.falda, [-H * .32, H * .02, .28]], [new T.CylinderGeometry(H * .2, H * .203, H * .03, 26, 1, true), M(0, -H * .325, 0), o.ribete || '#f1ddb8'], [bola(1, 14), M(0, 0, 0, [0, 0, 0], [H * .1, H * .05, H * .13]), o.falda]], { mat: new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }) }) : K.malla([[bola(1, 12), M(0, 0, 0, [0, 0, 0], [H * .094, H * .07, H * .12]), o.pantalon]]); g.add(fal);
  const largo = (a, b, w) => K.entre(a, b, w), tubo = palo(1, 1, 10), afina = palo(1, 1, 10, .8), LB = H * .172, LP = H * .245;
  const mb = [0, 1].map(() => [pieza([[afina, M(), o.ropa]]), pieza([[afina, M(), o.manga || o.ropa]]), pieza([[bola(H * .031, 10), M(0, 0, 0, [0, 0, 0], [1.1, .85, .8]), p], [palo(H * .011, H * .045, 6), M(H * .012, H * .02, 0, [0, 0, -.7]), p]])]);
  const mp = [0, 1].map(() => [pieza([[tubo, M(), o.pantalon || p]]), pieza([[afina, M(), o.pantalon || p]]), pieza([[bola(1, 12), M(H * .035, -H * .012, 0, [0, 0, 0], [H * .078, H * .034, H * .036]), o.zapato || '#3b2a24'], [bola(1, 10), M(-H * .012, -H * .006, 0, [0, 0, 0], [H * .036, H * .04, H * .034]), o.zapato || '#3b2a24'], [caja(H * .13, H * .012, H * .062), M(H * .03, -H * .036, 0), '#1f1a1c']])]);
  /** Codo o rodilla: dos huesos de largo fijo entre a y b; `s` dice hacia dónde dobla en el plano x-y. */
  const dobla = (a, b, L, s) => { const d = b.map((x, i) => x - a[i]), k = Math.min(Math.hypot(...d), 2 * L * .999) || 1e-3, h = Math.sqrt(Math.max(0, L * L - k * k / 4)), u = d.map(x => x / (Math.hypot(...d) || 1)), n = [-u[1] * s, u[0] * s, 0], q = Math.hypot(...n) || 1; return [a.map((x, i) => x + u[i] * k / 2 + n[i] / q * h), a.map((x, i) => x + u[i] * k)]; };
  const pon = (m, M4) => { m.matrix.copy(M4); m.matrixWorldNeedsUpdate = true; }, GR = Math.PI / 180;
  /** Dónde está cada pie cuando el cuerpo ya avanzó `d` metros: planta, se queda, y recién después pasa. */
  function pie(d, j) { const q = d / PASO + (j ? .5 : 0), n = Math.floor(q), f = q - n, base = (n - (j ? .5 : 0)) * PASO; if (f < .56) return { x: base + PASO * .28, y: 0, a: f > .4 ? (f - .4) * 110 : 0 }; const u = (f - .56) / .44, w = u * u * (3 - 2 * u); return { x: base + PASO * (.28 + w), y: Math.sin(Math.PI * u) * H * .045, a: 18 * (1 - u) - 16 * u * (1 - u) * 2 }; }
  return { g, H, hom, manos: mb.map(m => m[2]), pon(q) {
    g.position.set(q.x, 0, q.z || 0); g.rotation.y = q.giro || 0; const inc = q.inclina || 0, d = q.anda || 0, quieto = q.anda === undefined || q.quieta, baja = quieto ? 0 : (1 - Math.cos(d / PASO * 4 * Math.PI)) * H * .004 + H * .012, C = [-H * .02 - inc * H * .1, cad - baja, 0];
    tr.position.set(...C); tr.rotation.z = -inc; cab.rotation.z = inc * .75 + (q.cabeza || 0); fal.position.set(C[0], C[1] + H * .012, 0); fal.rotation.z = -inc * .25 + (quieto ? 0 : Math.sin(d / PASO * 2 * Math.PI) * .035);
    const c = Math.cos(-inc), s = Math.sin(-inc), en = (x, y, z) => [C[0] + x * c - y * s, C[1] + x * s + y * c, z];
    [1, -1].forEach((z, j) => { const a = en(0, t * .93, z * H * .125), m = q.manos && q.manos[j] ? q.manos[j] : en(H * .03 + (quieto ? 0 : Math.sin(d / PASO * 2 * Math.PI) * z * H * .06), -t * .12, z * H * .165), [e, b] = dobla(a, m, LB, -1); pon(mb[j][0], largo(a, e, H * .031)); pon(mb[j][1], largo(b, e, H * .026)); pon(mb[j][2], M(b[0], b[1], b[2], [0, 0, q.manos ? -.2 : -1.3])); });
    [1, -1].forEach((z, j) => { const P = quieto ? { x: q.pies ? q.pies[j] : (j ? -H * .03 : H * .035), y: 0, a: 0 } : (() => { const r = pie(d, j); return { x: r.x - d - inc * H * .12, y: r.y, a: r.a }; })(), y = H * .042 + P.y + Math.max(0, P.a) * H * .0006, a = [C[0], C[1], z * H * .05], b = [P.x, y, z * H * .055], [k, f] = dobla(a, b, LP, 1); pon(mp[j][0], largo(a, k, H * .044)); pon(mp[j][1], largo(f, k, H * .037)); pon(mp[j][2], M(f[0], f[1], f[2], [0, 0, -P.a * GR])); });
  } };
}
return { abrir, PASO };
});

};
G["herramientas/teoria-mundos/mundo-pizarra.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* El salón con la pizarra de pie: aquí se escribe lo que ya se vio y por aquí se entra a otro lugar (escenario.js, «marco»).
   Al lado va la mano del compañero; lo escrito nunca queda detrás de él. */
(function (root, fabrica) { root.MundoPizarra = fabrica(root); if (typeof module === 'object' && module.exports) module.exports = root.MundoPizarra; })(typeof window !== 'undefined' ? window : globalThis, function (root) {
'use strict';
async function abrir(K, L, op) {
  const T = K.T, { escena: esc, mat } = await root.Salon3D.abrir(K, op), Z = -25.35, tab = root.Pizarra3D.abrir(K, Object.assign({ patas: .5 }, L.PIZARRA)), W = L.PIZARRA.w / 100, H = L.PIZARRA.h / 100; esc.add(tab.g);
  const luz = new T.HemisphereLight('#fff7ea', '#b59a78', 2.0), sol = new T.DirectionalLight('#ffedcf', 2.0); sol.position.set(-2, 5, -21); sol.target.position.set(0, 1, Z); esc.add(luz, sol, sol.target); let cx = 0, cy = 0, era = null;
  const gira = alta => { if (alta === era) return; era = alta; cx = alta ? 0 : -.42; cy = alta ? 1.62 : 1.18; tab.g.position.set(cx, cy, Z); tab.g.updateMatrixWorld(true); }; gira(false);
  return { nombre: 'salon', escena: esc, sol: null, letras: new T.Group(), rot: [], tablero: tab, gira, tomas: ['tabla'], sitios: ['tabla'], luces: { sol: [.8, .69, .52], cielo: [.6, .635, .7], piso: [.42, .3, .19], borde: [.44, .46, .52], dir: [-.62, .62, .48] },
    mueve(S) { for (const m of mat) m.color.setScalar(.8); tab.pinta(S); },
    punto(n, S) { if (n === 'pluma') return tab.punto(...tab.punta(S)); const p = L.PIZARRA.puntos && L.PIZARRA.puntos[n]; return tab.punto(...(p || [L.PIZARRA.w / 2, L.PIZARRA.h / 2])); },
    toma(n, S, alta) { return n === 'tabla' ? { c: alta ? [0, cy - .28, Z] : [cx + .43, cy - .02, Z], w: alta ? W + .16 : W + 1.02, h: alta ? H + .75 : H + .2, gir: 0, alz: 0, fov: 30 } : undefined; },
    sitio(n, S, alta) { return K.pos(alta ? .66 : cx + W / 2 + .4, 0, alta ? Z + .75 : Z + .28, [0, alta ? -.35 : -.3, 0], alta ? .8 : 1.22); },
  };
}
return { abrir };
});

};
G["herramientas/teoria-mundos/lugar-3d.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* Lo que se repite de un lugar a otro: palabras pintadas, telas y maderas con su textura, casas, cerros y guirnaldas de focos y banderines.
   Recibe el taller (taller3d.js) y no sabe de lecciones.   Lugar3D.abrir(K) → { cartel, pinta, madera, estera, papel, casa, cerro, cordel, plano } */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Lugar3D = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PI = Math.PI, lim = (x, a, b) => Math.max(a, Math.min(b, x));
function abrir(K) {
  const T = K.T, M = K.pos, caja = K.caja, palo = K.palo;
  /** Una textura dibujada a mano: `dibuja(x, ancho, alto)`. */
  function pinta(w, h, dibuja, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; dibuja(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = 1000; t.repeat.set(...rep); } return t; }
  /** Una palabra pintada en una cosa, no un letrero: se achica con ella. */
  function cartel(t, alto, color, fondo) { let ancho = 1; const f = '700 96px "Archivo",system-ui,sans-serif', c = document.createElement('canvas'), x = c.getContext('2d'); x.font = f; ancho = Math.ceil(x.measureText(t).width + 40); c.width = ancho; c.height = 124; if (fondo) { x.fillStyle = fondo; x.fillRect(0, 0, ancho, 124); } x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(t, ancho / 2, 66); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(alto * ancho / 124, alto), new T.MeshLambertMaterial({ map: tx, transparent: !fondo, depthWrite: !!fondo })); }
  const tono = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();
  /** Tablas con su veta. `n`: cuántas tablas a lo ancho. */
  const madera = (c, n = 5, rep) => pinta(512, 512, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const y0 = i * h / n; x.fillStyle = tono(c, .93 + .12 * K.azar()); x.fillRect(0, y0, w, h / n); for (let k = 0; k < 16; k++) { const y = y0 + K.azar() * h / n, a = 1.5 + 4 * K.azar(), q = K.azar() * 6; x.strokeStyle = tono(c, .8 + .28 * K.azar()); x.globalAlpha = .4; x.lineWidth = .8 + 1.4 * K.azar(); x.beginPath(); for (let s = 0; s <= w; s += 16) x.lineTo(s, y + a * Math.sin(s / 70 + q)); x.stroke(); } x.globalAlpha = .55; x.fillStyle = tono(c, .5); x.fillRect(0, y0, w, 2.5); x.globalAlpha = 1; } }, rep);
  /** Un tejido de paja: tiras cruzadas. */
  const estera = (c, n = 26) => pinta(512, 512, (x, w, h) => { const q = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = (i + j) % 2; x.fillStyle = tono(c, (v ? .98 : .84) + .1 * K.azar()); x.fillRect(i * q, j * q, q, q); x.strokeStyle = tono(c, .66); x.globalAlpha = .5; x.lineWidth = 1; for (let k = 1; k < 4; k++) { x.beginPath(); if (v) { x.moveTo(i * q, (j + k / 4) * q); x.lineTo((i + 1) * q, (j + k / 4) * q); } else { x.moveTo((i + k / 4) * q, j * q); x.lineTo((i + k / 4) * q, (j + 1) * q); } x.stroke(); } x.globalAlpha = 1; } });
  /** Papel de seda: más claro al centro, por donde pasa la luz, con sus fibras y sus arrugas. */
  const papel = () => pinta(256, 256, (x, w, h) => { const d = x.createRadialGradient(w / 2, h * .62, 4, w / 2, h * .62, w * .62); d.addColorStop(0, '#ffffff'); d.addColorStop(.45, '#f1f1f1'); d.addColorStop(1, '#bdbdbd'); x.fillStyle = d; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = K.azar() < .5 ? '#ffffff' : '#a2a2a2'; x.globalAlpha = .16; x.lineWidth = .7 + K.azar(); const a = K.azar() * w, b = K.azar() * h; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + K.azar(-20, 20), b + K.azar(-20, 20), a + K.azar(-46, 46), b + K.azar(-46, 46)); x.stroke(); } x.globalAlpha = 1; });
  /** Una pared con puertas y ventanas: [x, y, ancho, alto, tipo]. Mira hacia +z. */
  function casa(A, x, z, w, h, c, { d = 4, huecos, techo = '#7d6a62', zocalo, vidrio = '#57667c' } = {}) {
    A.push([caja(w, h, d), M(x, h / 2, z), c, [0, h, .2]], [caja(w + .3, .14, d + .5), M(x, h + .05, z), techo], [caja(w + .16, .1, d + .3), M(x, h - .07, z), tono(techo, .8)]); if (zocalo) A.push([caja(w + .04, .62, d + .04), M(x, .31, z), zocalo]);
    const l = huecos || (() => { const o = []; for (let f = 0; f < Math.floor(h / 2.5); f++) for (let i = 0; i < Math.floor(w / 1.7); i++) o.push([-w / 2 + 1 + i * 1.7, 1.45 + f * 2.5, .8, 1.05]); return o; })(), zf = z + d / 2;
    for (const [a, b, an, al, puerta] of l) { A.push([caja(an + .14, al + .14, .06), M(x + a, b, zf + .01), tono(c, .72)], [caja(an, al, .06), M(x + a, b, zf + .03), puerta || vidrio]); if (puerta) A.push([K.bola(.035, 8), M(x + a + an * .36, b, zf + .08), '#e2c27a']); else A.push([caja(.045, al, .03), M(x + a, b, zf + .07), '#efe6d6'], [caja(an, .045, .03), M(x + a, b, zf + .07), '#efe6d6'], [caja(an + .22, .07, .16), M(x + a, b - al / 2 - .07, zf + .06), tono(c, 1.1)]); }
  }
  const cerro = (z, h, c, n, k = 0) => { const s = new T.Shape(); s.moveTo(-120, -1); for (let i = 0; i <= n; i++) s.lineTo(-120 + i / n * 240, h * (.5 + .3 * Math.sin(i * 1.1 + z + k) + .2 * Math.sin(i * .47 + z * .3))); s.lineTo(120, -1); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.z = z; return m; };
  /** Un cordel que cuelga de a hasta b. `banderas`: colores de los banderines · `focos`: cuántos. Devuelve { g, luz(k) }. */
  function cordel(a, b, baja, { banderas, focos = 0, r = .008, alto = .2 } = {}) {
    const g = new T.Group(), en = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - baja * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u], cu = new T.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => K.v3(...en(i / 16)))); g.add(new T.Mesh(new T.TubeGeometry(cu, 40, r, 6), new T.MeshLambertMaterial({ color: '#4a4048' })));
    if (banderas) { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.floor(L / (alto * 1.15)), s = new T.Shape(); s.moveTo(-alto * .42, 0); s.lineTo(alto * .42, 0); s.lineTo(alto * .3, -alto * .55); s.lineTo(0, -alto); s.lineTo(-alto * .3, -alto * .55); const gs = new T.ShapeGeometry(s), l = [], an = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); for (let i = 0; i < n; i++) { const p = en((i + .5) / n); l.push([gs, M(...p, [.12 * Math.sin(i * 2.3), an, .05 * Math.sin(i * 1.7)]), banderas[i % banderas.length]]); } g.add(K.malla(l, { lado: 1 })); }
    let mt = null; if (focos) { const l = []; for (let i = 0; i < focos; i++) { const p = en((i + .5) / focos); l.push([K.bola(.042, 12), M(p[0], p[1] - .06, p[2]), '#ffffff']); } mt = new T.MeshBasicMaterial({ color: '#cbb98e', fog: false }); g.add(K.malla(l, { mat: mt, sombra: false, recibe: false })); }
    const f = new T.Color('#cbb98e'), p = new T.Color('#ffe7a6'); return { g, en, luz(k) { if (mt) mt.color.copy(f).lerp(p, lim(k, 0, 1)); } };
  }
  /** Una superficie con textura: la cara de arriba de una mesa, una estera, una cartulina. */
  const plano = (w, h, mapa, op = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial(Object.assign({ map: mapa }, op))); m.receiveShadow = true; return m; };
  return { cartel, pinta, madera, estera, papel, casa, cerro, cordel, plano, tono };
}
return { abrir, PI };
});

};
G["app/pizarra/sin-voz.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* Una lección que todavía no tiene grabación: del subtítulo salen los tiempos de cada palabra y la boca, al paso de quien habla con calma (docs/pizarra-viva.md).
   frases([[id, parte, cara, subtítulo, { pausa }], …], grabado) → lo mismo que trae el guion grabado: [{ id, p, cara, sub, dur, palabras, boca }]. Cuando hay grabación, se le pasa y manda ella. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.SinVoz = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PASO = .04, LETRA = .052, PALABRA = .15, PAUSA = { ',': .2, ':': .34, ';': .34, '.': .46, '?': .46, '!': .46 };
// Cómo suena lo que se escribe con cifras y signos, para que la palabra dure lo que dura al decirla.
const U = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(' '), D = [, , 'veinti', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'], C = [, 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
const numero = n => (n <= 20 ? U[n] : n < 30 ? 'veinti' + U[n - 20] : n < 100 ? D[n / 10 | 0] + (n % 10 ? ' y ' + U[n % 10] : '') : n === 100 ? 'cien' : n < 1000 ? C[n / 100 | 0] + (n % 100 ? ' ' + numero(n % 100) : '') : numero(n / 1000 | 0) + ' mil' + (n % 1000 ? ' ' + numero(n % 1000) : ''));
const SIGNO = { '+': 'más', '−': 'menos', '=': 'igual a', '×': 'por', '÷': 'entre', '<': 'menor que', '>': 'mayor que', '°': 'grados', '%': 'por ciento', '₂': 'dos', '₃': 'tres', H: 'hache', O: 'o', N: 'ene', x: 'equis', P: 'pe', C: 'ce', '√': 'raíz de' }, FORMA = { a: 2, á: 2, e: 3, é: 3, i: 3, í: 3, y: 3, o: 4, ó: 4, u: 5, ú: 5, m: 1, b: 1, p: 1, v: 1, f: 6, l: 7, r: 7 };
const signos = w => w.replace(/(\d),(\d)/g, '$1 coma $2').replace(/\d+/g, n => ` ${numero(+n)} `).replace(/[+−=×÷<>°%₂₃√]|(?<![a-záéíóúñA-Z])[HONxPC](?![a-záéíóúñ])|[HON](?=[₂₃HON])/g, c => ` ${SIGNO[c]} `);
const suena = w => signos(w).toLowerCase().replace(/[^a-záéíóúüñ ]/g, '').replace(/ +/g, ' ').trim();
function frase([id, p, cara, sub, mas]) {   // mas: { pausa } son los segundos callados al final, para que la idea se asiente
  const palabras = [], boca = []; let t = .3; const hasta = (T, c) => { while (boca.length * PASO < T - 1e-6) boca.push(c); }; hasta(t, 0);
  for (const w of sub.split(/\s+/)) { const s = suena(w), d = PALABRA + LETRA * s.length, a = t; [...s].forEach((c, i) => hasta(a + d * (i + 1) / s.length, FORMA[c] === undefined ? 6 : FORMA[c])); palabras.push([w.replace(/[¿?¡!.,:;«»]/g, ''), +a.toFixed(2), +(a + d).toFixed(2)]); t = a + d; const q = PAUSA[w.slice(-1)]; if (q) { t += q; hasta(t, 0); } }
  if (mas && mas.pausa) { t += mas.pausa; hasta(t, 0); }
  return Object.assign({ id, p, cara, sub, dur: +(t + .1).toFixed(2), palabras, boca: boca.join('') }, mas);
}
/** Con la grabación (guion-<lección>.js) el texto sigue siendo el de la lista, y los tiempos, la boca y el silencio del final son los de la voz. */
const frases = (l, grabado) => l.map(q => { const f = frase(q), g = (grabado || []).find(x => x.id === f.id); if (!g || g.sub !== f.sub) return f; const { dur, palabras, boca, aire } = g, o = Object.assign(f, { dur, palabras, boca }); delete o.pausa; return aire === undefined ? o : Object.assign(o, { aire }); });
return { suena, frase, frases };
});

};
G["herramientas/teoria-mundos/hablada.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* Una lección que nació con subtítulos y ya tiene su grabación.
     hablada(frases, tiempos) → las mismas frases, con los segundos de cada palabra y la boca que salen de la voz (guion-<lección>-voz.js, de voz-a-guion.py).
   La pausa que pedía el guion pasa a `aire`: lo que calla después de hablar. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.hablada = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
return (frases, tiempos) => Object.fromEntries(Object.entries(frases).map(([id, f]) => { if (!tiempos[id]) throw new Error(`${id}: falta su voz`); const { mudo, pausa, aire, ...r } = f; return [id, Object.assign(r, tiempos[id], pausa ? { aire: +(.45 + .6 * pausa).toFixed(2) } : {})]; }));
});

};
})(window.MundosApp || (window.MundosApp = {}));
