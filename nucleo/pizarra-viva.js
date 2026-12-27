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
const lee = (v, V) => (typeof v === 'function' ? v(V) : v), PASO = .04;

// ---------- Las piezas ----------
// texto { t, x, y, alto, tinta, tintas, letras: [desde, hasta] para una parte del renglón } · trazo { de: [[[x, y]…]…] o V => …, tinta, g, velo: de resaltador }
// imagen { svg, w, h, en: V => [x, y, giro] } · granos { n, en: (i, V) => [x, y, tinta] } o, con formas: { tinta: svg }, [x, y, forma, giro de 1 a 0]

/** '[o:0,6] × [h:200 N]' → { t: '0,6 × 200 N', tintas: [por letra, sin contar espacios] }: en una misma cuenta, cada cantidad con su color. */
function conTinta(s) { let t = ''; const tintas = [], suma = (x, c) => { t += x; for (const q of x) if (q !== ' ') tintas.push(c); }; let i = 0; for (const m of s.matchAll(/\[(\w):([^\]]*)\]/g)) { suma(s.slice(i, m.index), undefined); suma(m[2], m[1]); i = m.index + m[0].length; } suma(s.slice(i), undefined); return { t, tintas }; }
/** Los trazos de una pieza, tal como está el dibujo. */
function trazosDe(p, V) {
  if (p.tipo === 'texto') { if (p._l && !p._v) return p._l; const o = {}; for (const k of ['x', 'y', 'alto', 'centro', 'fin']) o[k] = lee(p[k], V); const e = Letra.escribe(lee(p.t, V), o), n = e.letras; if (p.tintas) n.forEach((q, j) => { for (let i = q.i; i < (j + 1 < n.length ? n[j + 1].i : e.trazos.length); i++) if (p.tintas[j]) e.trazos[i].tinta = p.tintas[j]; }); const l = p.letras ? e.trazos.slice(n[p.letras[0]].i, p.letras[1] < n.length ? n[p.letras[1]].i : undefined) : e.trazos; p._l = l; p._v = ['x', 'y', 't'].some(k => typeof p[k] === 'function'); return l; }
  return p.tipo === 'trazo' ? lee(p.de, V) : [];
}
function cajaDe(def, id, V) {
  const p = def.piezas[id]; let l; if (p.tipo === 'imagen') { const [x, y] = p.en(V); return [x - p.w / 2, y, x + p.w / 2, y + p.h]; }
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
const UTIL = { escribe: 'plumon', dibuja: 'plumon', siembra: 'plumon', resalta: 'plumon', toca: 'plumon', recorre: 'plumon', borra: 'mota', mueve: 'mano', corre: 'mano' };
const MOTA = 9;
const copia = S => { const r = { V: Object.assign({}, S.V), u: Object.assign({}, S.u) }; if (S.c) r.c = S.c; return r; };
/** Prepara una acción sobre el dibujo como está: por dónde va la punta, cuánto tarda a gusto y cómo queda todo. */
function arma(def, S, a) {
  const V = S.V, P = def.piezas, h = a.haz, que = a.que, p = typeof que === 'string' ? P[que] : null; if (typeof que === 'string' && !p) throw new Error(`No hay una pieza «${que}»`);
  const r = { a, haz: h, util: UTIL[h], tinta: a.tinta || (p && lee(p.tinta, V)) || 't', S0: S, S1: copia(S) };
  if (!r.util) throw new Error(`La pizarra no sabe «${h}»`);
  if (h === 'escribe' || h === 'dibuja' || h === 'resalta') { const T = trazosDe(p, V); r.T = T; r.R = ruta(T, h === 'escribe' ? .5 : .32); const v = h === 'escribe' ? 52 * (p.alto || 7) / 7 : h === 'resalta' ? 58 : 92; r.gusto = r.R.w / v; r.poco = r.gusto * .6; r.S1.u[que] = 1; r.pinta = (s, u) => { s.u[que] = u; }; }
  else if (h === 'siembra') { const n = p.n, d = Math.round((S.u[que] || 0) * n), al = a.al === undefined ? n : a.al, l = []; for (let i = d; i < al; i++) { const q = p.en(i, V); if (q) l.push(q.slice(0, 2)); } r.R = ruta([l.length > 1 ? l : [l[0], [l[0][0] + .1, l[0][1]]]]); r.gusto = .1 * l.length + .2; r.poco = r.gusto * .6; r.S1.u[que] = al / n; r.pinta = (s, u) => { s.u[que] = (d + (al - d) * u) / n; }; }
  else if (h === 'borra') { const l = [].concat(que).filter(i => S.u[i] > 0); r.que = l; const c = a.caja || (l.length ? junta(l.map(i => cajaDe(def, i, V))) : [0, 0, 1, 1]), z = [c[0] - 1, c[1] - 1, c[2] + 1, c[3] + 1]; r.ancho = a.ancho || lim((z[3] - z[1]) * .9, 6, MOTA); r.trazos = vaiven(z, r.ancho, (z[0] + z[2]) / 2 < def.sitio ? 1 : -1); r.R = ruta(r.trazos); r.gusto = max(.35, r.R.w / 150); r.poco = r.gusto * .6; for (const i of l) r.S1.u[i] = 0; for (const [k, v] of Object.entries(a.luego || {})) r.S1.V[k] = v; r.pinta = () => {}; }
  else if (h === 'toca') { const q = lee(a.p, V) || (c => [(c[0] + c[2]) / 2, c[1] - 1])(cajaDe(def, que, V)); r.punta = () => ({ x: q[0], y: q[1], aire: 0 }); r.xs = [q]; r.gusto = a.dura || .5; r.poco = .3; r.pinta = () => {}; }
  else if (h === 'recorre') { const t = [Letra.curva(lee(a.camino, V).map(q => [q[0], q[1]]), 2)]; r.R = ruta(t); r.gusto = r.R.w / 45; r.poco = r.R.w / 90; r.aire = .22; r.pinta = () => {}; }
  else if (h === 'mueve') { const de = {}, a1 = a.V; for (const k in a1) de[k] = V[k]; const en = u => Object.assign({}, V, Object.fromEntries(Object.keys(a1).map(k => [k, mez(de[k], a1[k], u)]))); r.punta = u => { const q = lee(a.agarra, en(suave(u))); return { x: q[0], y: q[1], aire: 0 }; }; r.xs = Array.from({ length: 13 }, (_, i) => a.agarra(en(i / 12))); let l = 0; for (let i = 1; i < 13; i++) l += hypot(r.xs[i][0] - r.xs[i - 1][0], r.xs[i][1] - r.xs[i - 1][1]); r.gusto = a.dura || max(.5, l / 42); r.poco = a.dura ? a.dura * .75 : r.gusto * .6; Object.assign(r.S1.V, a1); Object.assign(r.S1.u, a.luego); r.pinta = (s, u) => { Object.assign(s.V, en(suave(u))); }; }
  else if (h === 'corre') { r.gusto = r.poco = a.dura; r.fijo = true; const q = a.agarra ? lee(a.agarra, V) : null; r.punta = u => (q ? { x: q[0], y: q[1], aire: lim(u * a.dura / .16, 0, 1) } : null); r.xs = q ? [q] : []; Object.assign(r.S1.V, a.V(a.dura)); Object.assign(r.S1.u, a.luego); r.pinta = (s, u) => { Object.assign(s.V, a.V(u * a.dura)); }; }
  if (a.rapidez) { r.gusto /= a.rapidez; r.poco /= a.rapidez; }
  if (h === 'borra') { const x = r.trazos.flat().map(q => q[0]), z = (max(...x) - min(...x) - 40) / 80; r.poco = max(r.poco, z); r.gusto = max(r.gusto, z); }   // lo muy ancho se borra caminando, y nadie camina más rápido que esto
  if (r.R) { const R = r.R, ai = r.aire || 0; r.punta = u => { const q = enRuta(R, u), o = { x: q.x, y: q.y, aire: max(ai, q.aire) }, c = r.T && r.T[q.i] && r.T[q.i].tinta; if (c) o.tinta = c; return o; }; r.xs = Array.from({ length: 17 }, (_, i) => { const q = enRuta(R, i / 16); return [q.x, q.y]; }); }
  return r;
}

// ---------- Dónde se para ----------
// De tres cuartos y a un costado de la punta, para que se le vean la cara y la mano. Lo normal es a la derecha ('I': la mano que queda del lado de la pizarra);
// si ahí taparía lo ya escrito, pasa al otro costado y usa la otra mano ('D'). Nunca se para encima de lo que hay que leer.
const CUERPO = { hombro: 47, brazo: { plumon: 56, mota: 48, mano: 46 }, cerca: 35, fondo: 8 };
const alcance = (y, util = 'plumon') => { const C = CUERPO, dy = max(0, abs(y - C.hombro) - 5); return max(20, .9 * sqrt(max(0, C.brazo[util] ** 2 - dy * dy - C.fondo ** 2))); };
const camina = (d, voltea) => (abs(d) < 5 && !voltea ? 0 : .36 + .0104 * abs(d));
/** El sitio donde espera, según de qué parte de la pizarra se esté hablando: def.sitios = [[hasta qué x, dónde se para], …] */
const casa = (def, x) => (def.sitios.find(q => x < q[0]) || def.sitios[def.sitios.length - 1])[1];
/** Cuánto de lo escrito le queda detrás si se para en x, en centímetros cuadrados. La cabeza tapa arriba y el cuerpo, abajo. */
const OJO = 130, LEJOS = 1.08, BULTO = [[21, 57, 99], [14, 14, 57]];
function tapado(cajas, x) { const c = OJO + (x - OJO) * LEJOS; let s = 0; for (const [a, b, d, e] of cajas) for (const [w, y0, y1] of BULTO) s += max(0, min(d, c + w) - max(a, c - w)) * max(0, min(e, y1) - max(b, y0)); return s; }
const escrito = (def, S) => Object.keys(def.piezas).filter(k => S.u[k] > 0 && /^(texto|granos)$/.test(def.piezas[k].tipo)).map(k => cajaDe(def, k, S.V)).filter(c => c[2] >= c[0]);
const TAPA = 40;           // más que esto, en centímetros cuadrados de letra, y se corre a un lado apenas deja de escribir
/** Dónde espera sin tapar: uno de sus sitios o, si la cámara está cerca, el hueco más a mano. */
const aparte = (def, S, x) => { const l = escrito(def, S), sit = def.sitios.map(q => q[1]), cerca = S.c && S.c !== 'todo', c = [...sit, ...Array.from({ length: 26 }, (_, i) => i * 10)].map(z => [z, tapado(l, z) + .3 * abs(z - x) + (sit.includes(z) ? 0 : cerca ? 15 : 400)]); return c.sort((p, q) => p[1] - q[1])[0][0]; };
/** Los sitios donde se para para hacer algo, de un costado: s = 1 a la derecha de la punta, -1 a la izquierda (las mismas cuentas, en espejo). */
function costado(r, X, def, cajas, s) { // → { st: [[u, x]…], tapa }
  const C = CUERPO, elige = (x, lo, hi) => { if (!cajas.length || hi - lo < 2) return x; let m = x, v = tapado(cajas, s * x); for (let i = 0; i <= 6; i++) { const q = lo + (hi - lo) * i / 6, w = tapado(cajas, s * q) + abs(q - x) * .6; if (w < v - 2) { v = w; m = q; } } return m; };
  const xs = r.xs.map(p => [s * p[0], p[1]]), x00 = s * X, sitio = s > 0 ? casa(def, xs.reduce((q, p) => q + p[0], 0) / xs.length) : 0, uno = (l, x0) => { let lo = -1e9, hi = 1e9; for (const [x, y] of l) { const a = alcance(y, r.util); lo = max(lo, x + min(C.cerca, a - 4)); hi = min(hi, x + a); } return lo <= hi ? [elige(lim(x0 >= lo && x0 <= hi ? x0 : sitio, lo, hi), lo, hi), 0] : [hi, lo - hi]; };
  const n = xs.length, [x, falta] = uno(xs, x00), st = []; if (falta <= 9 || n < 6) st.push([0, x]); else { let x1 = x00; const k = falta > 34 ? 4 : falta > 16 ? 3 : 2; for (let i = 0; i < k; i++) { const q = uno(xs.slice(Math.floor(i * n / k), Math.ceil((i + 1) * n / k)), x1); st.push([i / k, q[0]]); x1 = q[0]; } }
  for (const q of st) q[1] *= s; return { st, tapa: st.reduce((v, q) => v + tapado(cajas, q[1]), 0) / st.length };
}
function paradas(r, X, def, lado) { // → { st, lado }
  const c = escrito(def, r.S0), I = costado(r, X, def, c, 1); const x = r.xs.map(q => q[0]), largo = max(...x) - min(...x), propio = r.haz === 'escribe' ? max(0, min(largo, 70) - 29) * (def.piezas[r.a.que].alto || 6) : 0;      // con la zurda taparía el comienzo de su propio renglón
  const D = costado(r, X, def, c, -1); if (D.st.some(q => q[1] < -16)) return { st: I.st, lado: 'I' }; const cuesta = (q, l) => q.tapa + (l === 'D' ? propio : 0) + .7 * abs(q.st[0][1] - X) + (l === lado ? 0 : 60); return cuesta(D, 'D') < cuesta(I, 'I') ? { st: D.st, lado: 'D' } : { st: I.st, lado: 'I' };
}

// ---------- La cámara ----------
// { haz: 'camara', a: 'todo' | [x0, y0, x1, y1] | { pc: …, cel: … }, en, dura }: acerca la vista a una parte de la pizarra. No ocupa la mano: va mientras
// él habla o escribe. Sale medio segundo antes de la palabra que la llama, cuando ya terminó lo anterior, y lo que se escribe ahí espera a que haya llegado casi del todo.
const ACERCA = 1.25, mismo = (a, b) => JSON.stringify(a || 'todo') === JSON.stringify(b || 'todo');
/** { de, a, u }: entre qué dos vistas está en el segundo t. */
function camara(P, t, quieto) { let c = null; for (const q of P.cam) if (t >= q.t) c = q; if (!c) return { de: P.S0.c || 'todo', a: P.S0.c || 'todo', u: 1 }; const u = quieto ? 1 : lim((t - c.t) / c.dura, 0, 1); return { de: c.de, a: c.a, u: u * u * u * (u * (u * 6 - 15) + 10) }; }

// ---------- El plan de una frase ----------
const VUELVE = 1.5;           // si no tiene nada que hacer por más de esto, vuelve a su sitio y le habla al alumno
const vuela = (a, b) => (a ? lim(.14 + hypot(a.x - b.x, a.y - b.y) / 150, .16, .75) : .34);
/** acciones: [{ haz, que, en, hasta, … }] en el orden en que se hacen, o S => […] si dependen de cómo quedó la pizarra (lo que respondió el alumno). op.x: dónde se paró; op.real: dónde está de verdad, si todavía va caminando. */
function planear(def, S0, f, acciones = [], op = {}) {
  if (typeof acciones === 'function') acciones = acciones(S0);
  let S = S0, fin = 0, X = op.x === undefined ? def.sitios[0][1] : op.x, hace = op.x !== undefined && !!op.hace, real = op.real === undefined ? X : op.real, lado = op.lado || 'I', antes = null; const l = [], pasos = [], cam = [];
  for (const a of acciones) {
    if (a.haz === 'camara') { const u = cam[cam.length - 1], de = u ? u.a : S0.c || 'todo', dura = a.dura || ACERCA; if (!mismo(de, a.a)) cam.push({ t: max(u ? u.t + u.dura : 0, l.length ? fin - .15 : 0, a.en === undefined ? fin : cuando(f, a.en) - .5), dura, de, a: a.a }); continue; }
    const r = arma(def, S, a), p0 = r.punta(0); let t0 = a.en === undefined ? (l.length ? fin + .02 : 0) : cuando(f, a.en);
    const pa = r.xs.length ? paradas(r, X, def, lado) : { st: [], lado }, st = pa.st, cambia = pa.lado !== lado; r.lado = pa.lado; if (p0) { const w = st.length ? camina(st[0][1] - real, !hace || cambia) : 0; t0 = max(t0, fin + max(vuela(antes, p0), w * (antes && w < 1 ? .85 : 1.08))); } else t0 = max(t0, fin); { const c = cam[cam.length - 1]; if (c && c.t <= t0 + .4) t0 = max(t0, c.t + c.dura * .6); }
    const tarde = a.en === undefined ? 0 : max(0, t0 - cuando(f, a.en) - .3); let t1 = a.hasta === undefined ? t0 + max(r.poco, r.gusto - tarde) : max(t0 + r.poco, min(cuando(f, a.hasta, true), t0 + r.gusto * (a.lento || 2.2))); if (r.fijo) t1 = t0 + r.gusto;
    r.t0 = t0; r.t1 = t1; r.x = st.length ? st[st.length - 1][1] : null; r.u = r.fijo || r.haz === 'mueve' ? t => lim((t - t0) / (t1 - t0), 0, 1) : compas(f, t0, t1);
    // Si hubo un buen rato libre, en medio volvió a su sitio.
    if (l.length && (t0 - fin > VUELVE + .5 || t0 - fin > 1.3 && tapado(escrito(def, S), X) > TAPA)) { const v = aparte(def, S, X); pasos.push({ t: fin + .2, x: v, hace: false }); X = v; hace = false; }
    // Si lo que hace es largo, camina una sola vez, al paso de la mano.
    const va = u => { let t = t0; while (t < t1 && r.u(t) < u) t += .04; return t; }, ida = st.length > 1 && st.every((q, i) => i < 2 || (q[1] - st[i - 1][1]) * (st[1][1] - st[0][1]) >= 0);
    let anduvo = false; st.forEach(([u, x], i) => { if (abs(x - X) < 8 && hace && !(cambia && !i) || anduvo) return; if (i && ida) { anduvo = true; const z = st[st.length - 1], t = va(st[i][0] * .55); pasos.push({ t, x: z[1], hace: true, lado: r.lado, dur: max(.4, va(z[0] + (1 - z[0]) * .35) - t) }); X = z[1]; return; } pasos.push({ t: i ? va(u) - .3 : max(l.length ? fin : 0, t0 - camina(x - X, !hace || cambia) - .06), x, hace: true, lado: r.lado }); X = x; hace = true; });
    real = X; lado = r.lado; l.push(r); fin = t1; S = r.S1; antes = r.haz === 'corre' ? null : r.punta(1);
  }
  const zu = cam[cam.length - 1]; if (zu) { S = copia(S); S.c = zu.a; }
  const dur = max(f.dur || 0, fin + (l.length ? .12 : 0), zu ? zu.t + zu.dura : 0); if (l.length && (dur - fin > VUELVE || tapado(escrito(def, S), X) > TAPA)) { const v = aparte(def, S, X); if (abs(v - X) > 6 || dur - fin > VUELVE) pasos.push({ t: fin + .15, x: v, hace: false }); }
  return { f, l, pasos, cam, dur, S0, S1: S, fin, def, lado };
}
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
  const b = s && s.punta(0), a = r && r.punta(1), cual = q => ({ util: q.util, tinta: q.tinta, haz: q.haz, lado: q.lado });
  if (a && b && s.t0 - r.t1 < VUELVE + .5 && hypot(a.x - b.x, a.y - b.y) < 55 && r.lado === s.lado) { const d = vuela(a, b), i = max(r.t1, s.t0 - d - .05), u = lim((t - i) / (s.t0 - i || 1), 0, 1), e = suave(u); return Object.assign({ x: mez(a.x, b.x, e), y: mez(a.y, b.y, e), aire: max(mez(a.aire, b.aire, u), min(1, Math.sin(Math.PI * u) * lim(hypot(a.x - b.x, a.y - b.y) / 16, .25, 1) + (t < i ? .18 * suave((t - r.t1) / .15) : 0))) }, cual(u < .5 ? r : s)); }
  if (b && s.t0 - t < .42) { const u = suave(1 - (s.t0 - t) / .42); return Object.assign({ x: b.x, y: b.y, aire: max(b.aire, 1 - u) }, cual(s)); }
  if (a && t - r.t1 < .2) return Object.assign({ x: a.x, y: a.y, aire: max(a.aire, suave((t - r.t1) / .2)) }, cual(r)); return null;
}

// ---------- El cuerpo ----------
const G = Math.PI / 180, FRENTE = -14, PERFIL = -57;
/* Une el plan con el actor. op: { mundo(x, y, z) → [X, Y, Z] del salón, alumno(), quieto(), z: a cuánto de la pizarra se para }
   Devuelve en cada cuadro lo mismo que en(): la página pinta con eso la pizarra, y con `util` pone lo que lleva en la mano. */
function director(actor, def, op = {}) {
  const quieto = () => !!op.quieto && !!op.quieto(), mundo = op.mundo, Z = op.z === undefined ? .25 : op.z;
  let P = null, S = op.S || { V: Object.assign({}, def.inicio), u: {} }, k = 0, antes = 0, X = def.sitios[0][1], hace = false, cola = [], kg = 0, fijo = false, viendo = '', util = null, cual = -2, lado = 'I';
  // De perfil, pero siempre con la cara a la vista de quien mira, esté donde esté parado.
  const ponte = (x, q, ya, dura, l) => { if (l) lado = l; const PE = lado === 'D' ? -PERFIL : PERFIL; const p = mundo(x, 0, Z), o = op.alumno(), g = q ? PE * G + .7 * Math.atan2(o[0] - p[0], o[2])   : (x < 60 ? -FRENTE : FRENTE) * G; if (ya || quieto()) actor.poner(p[0], p[2], g); else actor.andar([[p[0], p[2]]], { giro: g, frente: true, prisa: dura ? lim(dura / (.44 * max(1, abs(x - X) / 27) + .5), .4, 1.3) : .62 }); X = x; hace = q; };
  const mira = (a, x, y) => { if (a === 'alumno') { if (viendo !== a) actor.mirar(op.alumno()); } else actor.mirar(mundo(x, y, Z + .2)); viendo = a; };   // hacia la punta, sin darle la espalda al alumno
  const aqui = () => { const o = mundo(0, 0, 0); return (actor.lugar.x - o[0]) / (mundo(1, 0, 0)[0] - o[0]); };
  const suelta = () => { if (fijo) { fijo = false; actor.soltar(); } };
  /** El brazo llega con lo que lleva en la mano: la punta queda justo donde nace el trazo. */
  function brazo(p) {
    if (!p) { actor.toca('I', null); actor.toca('D', null); actor.postura(null); util = null; return; } const M = p.lado || 'I'; actor.toca(M === 'I' ? 'D' : 'I', null); lado = M;
    const T = mundo(p.x, p.y, .012 + p.aire * .06), l = actor.lugar, h0 = actor.info.hombro[M], C = Math.cos(l.g), s = Math.sin(l.g), h = [l.x + h0[0] * C + h0[2] * s, h0[1], l.z - h0[0] * s + h0[2] * C], D = [h[0] - T[0], h[1] - T[1], h[2] - T[2]], d = hypot(...D) || 1;
    // El plumón se toma como para escribir: la cola asoma por encima de la mano, y por debajo si el trazo queda muy alto. La mota y las cosas, con la palma.
    const lap = p.util === 'plumon', sube = mez(.6, -.5, lim((T[1] - .66) / .32, 0, 1)), eje = lap ? [D[0] / d * .8, sube, D[2] / d * .5 + .42] : [D[0] / d, D[1] / d, D[2] / d + .25], n = hypot(...eje), g = eje.map((x, i) => T[i] + x / n * (lap ? .145 : p.util === 'mota' ? .045 : .02)), r = [h[0] - g[0], h[1] - g[1], h[2] - g[2]], m = hypot(...r) || 1, W = g.map((x, i) => x + r[i] / m * (lap ? .085 : .075)); W[2] = max(.05, W[2]);
    actor.toca(M, W, lap ? 1 : p.util === 'mota' ? .55 : p.aire > .3 ? .2 : .45); const falta = lim((hypot(W[0] - h[0], W[1] - h[1], W[2] - h[2]) - .24) / .1, 0, 1.3), alto = lim((T[1] - .86) / .2, 0, 1), bajo = lim((.52 - T[1]) / .2, 0, 1);
    actor.postura({ cz: .045 * falta, ci: 9 * falta - 4 * alto + 8 * bajo, hi: -7 * falta - 6 * bajo, cy: .022 * alto - .05 * bajo, est: .035 * alto, pi: 3 * bajo }); util = { T, W, tinta: p.tinta, que: p.util, aire: p.aire, lado: M };
  }
  function empieza(plan) { // un plan ya hecho
    P = plan; k = 0; kg = 0; antes = 0; const f = P.f, c = (Guion.CARAS[f.cara] || Guion.CARAS.calma); actor.expresion(c[0]);
    // Las manos que acompañan solo salen cuando no está haciendo nada en la pizarra.
    const libre = (t, h) => !P.l.some(r => t < r.t1 + .5 && t + h > r.t0 - .7); fijo = false; actor.soltar(); cual = -2; cola = f.boca ? Guion.plan(f, []).filter(a => a.haz === 'gesto' && libre(a.t, 1.2)) : []; if (!f.mudo) mira('alumno');
  }
  return {
    get S() { return S; }, set S(v) { S = v; }, get x() { return X; }, get plan() { return P; }, get util() { return util; }, get lado() { return lado; },
    frase(f, acciones, S0) { if (S0) S = S0; empieza(planear(def, S, f, acciones, { x: X, hace, lado, real: aqui() })); return P; },
    en(t) {
      if (!P) return { S, activa: null, punta: null }; const q = quieto(), salto = t < antes - .25 || t > antes + 1; if (t < antes - .25) { k = 0; kg = 0; suelta(); } antes = t;
      const e = en(P, t, q); let ps = null; while (k < P.pasos.length && P.pasos[k].t <= t) ps = P.pasos[k++];
      // Con movimiento reducido no camina: aparece donde termina cada cosa.
      if (q) { if (e.k !== cual) { cual = e.k; if (e.hecha && e.hecha.x !== null) ponte(e.hecha.x, true, false, 0, e.hecha.lado); } } else if (ps) ponte(ps.x, ps.hace, salto, ps.dur, ps.lado);
      S = e.S; const p = e.punta; if (p) suelta(); brazo(p);
      const r = e.activa || e.hecha, sig = P.l[e.k + 1], libre = !p || (!e.activa && e.hecha && t > e.hecha.t1 + .12 && (!sig || sig.t0 - t > .5));
      if (libre || (r && r.a.mira === 'alumno')) mira('alumno'); else mira('punta', p.x, p.y);
      while (kg < cola.length && cola[kg].t <= t) { const a = cola[kg++]; if (t - a.t > .6 || p || q && !a.sostiene) continue; fijo = !!a.sostiene; actor.gesto(a.gesto, { sostiene: a.sostiene, lado: lado === 'I' ? 'D' : 'I' }); }
      actor.hablar(P.f.boca && t < P.f.dur ? +(P.f.boca[Math.floor((t + PASO) / PASO)] || 0) : P.f.boca ? 0 : null); return e;
    },
    calla() { actor.hablar(null); },
    /** Mientras calla, va caminando a donde empieza lo que sigue. */
    prepara(f, acciones, S1) { const q = planear(def, S1 || S, f, acciones, { x: X, hace, lado }), a = q.pasos[0], r = q.l[0]; if (!a || !r || quieto() || r.t0 - a.t > 2.6 || a.t > .9) return; ponte(a.x, a.hace, false, 0, a.lado); },
    termina() { if (P) S = P.S1; brazo(null); actor.hablar(null); },
    espera(cara) { P = null; brazo(null); actor.hablar(null); actor.expresion((Guion.CARAS[cara || 'escucha'] || ['E1'])[0]); { const v = aparte(def, S, X); if (abs(X - v) > 4 || hace) ponte(v, false); } mira('alumno'); if (!fijo) { fijo = true; actor.gesto('espera', { sostiene: true, lado: lado === 'I' ? 'D' : 'I' }); } },
    cara(c, gesto) { P = null; brazo(null); suelta(); actor.hablar(null); actor.expresion((Guion.CARAS[c] || Guion.CARAS.calma)[0]); mira('alumno'); if (gesto) actor.gesto(gesto, { lado: lado === 'I' ? 'D' : 'I' }); },
    ponte, mira,
  };
}

/** Cuánto de lo escrito tapa en el segundo t, de 0 a 1, contando solo lo que deja ver la ventana [x0, y0, x1, y1]. Es la medida que cuida la prueba de cada lección. */
function cubierto(P, t, ventana, x0) {
  let x = x0, k = 0; const q = P.pasos; for (; k < q.length && q[k].t <= t; k++) { const v = min(1, (t - q[k].t) / max(.01, camina(q[k].x - x, true))); x = mez(x, q[k].x, k + 1 < q.length && q[k + 1].t <= t ? 1 : v); }
  const r = [...P.l].reverse().find(z => z.t0 <= t), S = r ? (t < r.t1 ? r.S0 : r.S1) : P.S0, w = ventana || [-99, -99, 999, 999], c = escrito(P.def, S).map(b => [max(b[0], w[0]), max(b[1], w[1]), min(b[2], w[2]), min(b[3], w[3])]).filter(b => b[2] > b[0] && b[3] > b[1]), T = c.reduce((s, b) => s + (b[2] - b[0]) * (b[3] - b[1]), 0); return T ? min(1, tapado(c, x) / T) : 0;
}

return { planear, en, camara, cubierto, aparte, conTinta, tapado, escrito, director, trazosDe, cajaDe, ruta, enRuta, hasta, vaiven, cuando, compas, arma, alcance, MOTA };
});
