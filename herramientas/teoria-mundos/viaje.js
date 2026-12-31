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
