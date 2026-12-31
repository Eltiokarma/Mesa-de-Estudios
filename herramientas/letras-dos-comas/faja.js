/* Cómo viaja cada bulto por la faja, en metros y segundos. Sin dibujo. Quién va lo dice motor.js; aquí solo pasa.
   viaje(cuántos, van) → { fin, en(t) → { cosas: [{ x, y, z }], v, compuerta: 0 cerrada a 1 abierta, empuja, luz } }
     van = todos: corren de largo, y se quedan todos en el camión. van = algunos: la puerta los revisa uno por uno; el que no pasa va a la mesa de al lado.
     unoPorUno: la puerta revisa aunque al final pasen todos.
     van = null: la nota no se entiende. El primero topa con el letrero caído y la faja se detiene. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Faja = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const M = { alto: .72, puerta: -.35, revisa: -1.02, paso: .7, v: 1.25, v2: 1.9, mesa: -1.25, tam: .52 };
const cola = i => M.revisa - .2 - i * M.paso, sitio = k => 5.62 - k * .64, lado = k => -4.1 + k * .7;
/** Llega frenando en los últimos 30 cm, sin pasarse. */
const llega = (r, e, d = .3) => (r < e - d ? r : e - d * Math.exp(-(r - e + d) / d));
function viaje(n, van, unoPorUno) {
  const todos = van && van.length === n && !unoPorUno, A = .5, arranca = t => (t <= 0 ? 0 : t < A ? t * t / (2 * A) : t - A / 2);
  if (todos) { const fin = A / 2 + (sitio(n - 1, n) - cola(n - 1) + 1.1) / M.v; return { fin, orden: van, en(t) { const p = M.v * arranca(t); return { cosas: Array.from({ length: n }, (_, i) => ({ x: llega(cola(i) + p, sitio(i, n)), y: 0, z: 0 })), v: t > 0 && t < fin ? M.v : 0, corre: p, compuerta: 1, empuja: 0, luz: 'verde' }; } }; }
  if (!van) { const d = .2 + .07, T = A / 2 + d / M.v, fin = T + 1.1; return { fin, orden: [], en(t) { const u = Math.max(0, t - T), p = t < T ? M.v * arranca(t) : d - .05 * (1 - Math.exp(-u * 9)); return { cosas: Array.from({ length: n }, (_, i) => ({ x: cola(i) + (i ? Math.min(p, d - .05) : p), y: 0, z: 0, g: i || t < T ? 0 : .06 * Math.exp(-u * 6) * Math.sin(u * 22) })), v: t > 0 && t < T ? M.v : 0, corre: Math.min(p, d), compuerta: 0, empuja: 0, luz: t > T ? 'roja' : 'verde', topa: t >= T }; } }; }
  // Uno por uno: llega, la puerta lo mira, y pasa o lo aparta el brazo.
  const D = .5, E = .5, ev = []; let t0 = .35, van1 = 0, fuera = 0; for (let i = 0; i < n; i++) { const L = t0 + (i ? M.paso : .2) / M.v * 1.25, si = van.includes(i), d = L + D; ev.push({ sale: t0, llega: L, decide: d, si, k: si ? van1++ : fuera++ }); t0 = d + (si ? .4 : E * .75); }
  const u1 = ev[n - 1], fin = Math.max(...ev.map((q, i) => q.decide + (q.si ? A / 2 + (sitio(q.k, van.length) - M.revisa + .8) / M.v2 : E + Math.abs(M.revisa - lado(q.k)) / 1.9 + .5))); void u1;
  const avance = t => { let p = 0; ev.forEach((q, i) => { p += (i ? M.paso : .2) * suave((t - q.sale) / (q.llega - q.sale)); }); return p; };
  return { fin, orden: van, en(t) {
    const p = avance(t); let comp = 0, emp = 0, mira = -1; const cosas = ev.map((q, i) => {
      if (t < q.decide) { if (t >= q.llega) mira = i; return { x: Math.min(cola(i) + p, M.revisa), y: 0, z: 0 }; } const s = t - q.decide;
      if (q.si) { comp = Math.max(comp, 1 - suave((s - .84) / .22)); return { x: llega(M.revisa + M.v2 * arranca(s), sitio(q.k, van.length)), y: 0, z: 0 }; }
      emp = Math.max(emp, s < E ? suave(s / E) : 1 - suave((s - E) / .3)); return { x: s < E ? M.revisa : (() => { const e = lado(q.k); return -llega(-M.revisa + 1.9 * arranca(s - E), -e, .25); })(), y: 0, z: M.mesa * suave(s / E) };
    });
    if (mira >= 0 && ev[mira].si) comp = Math.max(comp, suave((t - ev[mira].llega - .18) / (D - .2)));
    const mueve = ev.some(q => t > q.sale && t < q.llega); return { cosas, v: mueve ? M.v : 0, corre: p, corre2: Math.max(0, t) * M.v2, compuerta: comp, empuja: emp, mira, luz: mira >= 0 ? (ev[mira].si ? 'verde' : 'ambar') : 'verde' };
  }, llega: i => ev[i].llega, decide: i => ev[i].decide };
}
/** Los que se quedaron en la mesa vuelven a la faja, ya sin puerta, y suben detrás de los que estaban arriba. */
function resto(n, van) {
  const fuera = Array.from({ length: n }, (_, i) => i).filter(i => !van.includes(i)), ev = fuera.map((i, k) => ({ i, k })).reverse().map((q, j) => { const s = .1 + j * .62, a = s + (M.revisa - lado(q.k)) / 1.7 + .2, b = a + .55; return Object.assign(q, { s, a, b, slot: van.length + j }); }), fin = Math.max(...ev.map(q => q.b + A2(sitio(q.slot, n) - M.revisa + .8)));
  return { fin, en(t) { const cosas = []; van.forEach((i, k) => { cosas[i] = { x: sitio(k, n), y: 0, z: 0 }; }); for (const q of ev) { const x0 = lado(q.k); cosas[q.i] = t < q.b ? { x: x0 + (M.revisa - x0) * suave((t - q.s) / (q.a - q.s)), y: 0, z: M.mesa * (1 - suave((t - q.a) / (q.b - q.a))) } : { x: llega(M.revisa + M.v2 * ((t - q.b) < .5 ? (t - q.b) ** 2 : t - q.b - .25), sitio(q.slot, n)), y: 0, z: 0 }; } return { cosas, v: t > 0 && t < fin ? M.v2 : 0, corre: 0, corre2: Math.max(0, Math.min(t, fin)) * M.v2, compuerta: 1, empuja: 0, luz: 'verde' }; } };
}
const A2 = d => .25 + d / M.v2;
return { M, viaje, resto, cola, sitio, lado };
});
