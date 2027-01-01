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
