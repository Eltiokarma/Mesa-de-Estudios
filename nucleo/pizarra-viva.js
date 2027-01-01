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
