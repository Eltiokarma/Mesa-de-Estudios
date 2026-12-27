/* Las dos pistas de «El carrito sin motor» y cómo se mueve algo en ellas. Sin DOM y sin dibujo: corre en el navegador y en Node.
   La única física es la de la unidad: v² = 2·g·(altura de salida − altura), con g = 10 m/s², desde el reposo y sin nada que frene.
     Pista.PARQUE, Pista.CURVAS     → { en(s) → { p, d, n }, alto(s), largo }     s: metros de riel recorridos; p, el punto; d, hacia dónde va
     Pista.suelta(pista, s0)        → { en(t) → { s, v, alto, bajo }, fin, sube } el viaje de un carrito que parte quieto en s0
     Pista.cae(alto)                → { en(t) → { y, v }, fin }                   la gota */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Pista = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const G = 10, PI = Math.PI, lim = (x, a, b) => Math.max(a, Math.min(b, x));
/** Una pista se da como un punto por cada u, de 0 a 1; aquí se mide por metros de riel. */
function pista(f, n = 2400) {
  const P = [], S = [0]; for (let i = 0; i <= n; i++) { P.push(f(i / n)); if (i) { const a = P[i - 1], b = P[i]; S.push(S[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); } }
  const largo = S[n], punto = s => { s = lim(s, 0, largo); let a = 0, b = n; while (b - a > 1) { const m = a + b >> 1; if (S[m] <= s) a = m; else b = m; } const k = (s - S[a]) / (S[b] - S[a] || 1); return [0, 1, 2].map(j => P[a][j] + (P[b][j] - P[a][j]) * k); };
  const uni = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  return { largo, alto: s => punto(s)[1], punto, en(s) { const a = punto(s - .35), b = punto(s + .35), q = punto(s - 2.2), r = punto(s + 2.2), p = punto(s), d = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), c = [r[0] + q[0] - 2 * p[0], 0, r[2] + q[2] - 2 * p[2]]; return { p, d, c }; },      // c: hacia dónde dobla en planta (para el peralte)
    /** El primer punto del riel, desde `s0`, que está a esa altura. */
    busca(h, s0 = 0, paso = .05) { let a = punto(s0)[1] - h; for (let s = s0 + paso; s <= largo; s += paso) { const b = punto(s)[1] - h; if (a === 0 || a * b <= 0) { let x = s - paso, y = s; for (let k = 0; k < 40; k++) { const m = (x + y) / 2; if ((punto(m)[1] - h) * a > 0) x = m; else y = m; } return (x + y) / 2; } a = b; } return null; } };
}
const onda = (a, b, u) => a + (b - a) * (1 - Math.cos(PI * u)) / 2;
/** El perfil del parque: cuesta del motor, cima de 20,35 m, valle a 0 m, loma de 15 m y llegada. En metros, x a la derecha. */
const TRAMOS = [[0, 6, 0, 0], [6, 32, 0, 20.35], [32, 64, 20.35, 0], [64, 94, 0, 15], [94, 122, 15, 0], [122, 134, 0, 0]], altoEn = x => { const t = TRAMOS.find(q => x <= q[1]) || TRAMOS[TRAMOS.length - 1]; return onda(t[2], t[3], lim((x - t[0]) / (t[1] - t[0]), 0, 1)); };
const PARQUE = pista(u => { const x = 134 * u; return [x, altoEn(x), -.0024 * (x - 66) ** 2]; });
PARQUE.salida = PARQUE.busca(20, PARQUE.busca(20.3)+ 1.5); PARQUE.cima = PARQUE.busca(20.349); PARQUE.valle = PARQUE.busca(.004, PARQUE.salida); PARQUE.loma = 15; PARQUE.cresta = (() => { let m = 0, q = 0; for (let s = PARQUE.valle; s < PARQUE.largo; s += .02) { const h = PARQUE.alto(s); if (h > m) { m = h; q = s; } } return q; })();
/** La pista de la cascada: los mismos 20 m, con curvas a los lados. */
const CURVAS = pista(u => { const y = 20 * (1 - u) + 1.1 * Math.sin(2 * PI * u) * (1 - u) * u * 2; const w = 2.5 * 2 * PI * u; return [5.2 * Math.sin(w) * Math.min(1, u * 5) * (1 - .25 * u), Math.max(0, y), 13 * u + 1.2 * (1 - Math.cos(w)) * .5]; });

/** Un carrito que parte quieto en s0. Avanza hasta el final o hasta que se le acaba la rapidez; ahí regresa por donde vino. */
function suelta(R, s0, op = {}) {
  const h0 = R.alto(s0), ds = .02, ida = [{ t: 0, s: s0, v: 0 }], fin = op.hasta || R.largo; let sube = false;
  for (let s = s0 + ds; s <= fin + 1e-9; s += ds) { const a = ida[ida.length - 1], v2 = 2 * G * (h0 - R.alto(s)); if (v2 <= 1e-6) { sube = true; break; } const v = Math.sqrt(v2); ida.push({ t: a.t + 2 * (s - a.s) / (a.v + v), s, v }); }
  const T = ida[ida.length - 1].t, en = t => { if (t <= 0) return ida[0]; let a = 0, b = ida.length - 1; if (t >= T) return ida[b]; while (b - a > 1) { const m = a + b >> 1; if (ida[m].t <= t) a = m; else b = m; } const p = ida[a], q = ida[b], k = (t - p.t) / (q.t - p.t || 1); return { t, s: p.s + (q.s - p.s) * k, v: p.v + (q.v - p.v) * k }; };
  const cuando = s => { let a = 0, b = ida.length - 1; if (s <= s0) return 0; if (s >= ida[b].s) return T; while (b - a > 1) { const m = a + b >> 1; if (ida[m].s <= s) a = m; else b = m; } return ida[a].t + (ida[b].t - ida[a].t) * (s - ida[a].s) / (ida[b].s - ida[a].s || 1); };
  // Si regresa, el viaje de vuelta es el mismo al revés: nada frena.
  return { h0, sube, fin: T, cuando, en(t) { const q = sube && t > T ? en(Math.abs(((t - T) % (2 * T)) - 0) <= T ? T - (t - T) % (2 * T) : (t - T) % (2 * T) - T) : en(t), alto = R.alto(q.s); return { s: q.s, v: Math.sqrt(Math.max(0, 2 * G * (h0 - alto))), alto, bajo: h0 - alto }; } };
}
const cae = alto => { const T = Math.sqrt(2 * alto / G); return { fin: T, en(t) { t = lim(t, 0, T); return { y: alto - G * t * t / 2, v: G * t }; } }; };
return { G, PARQUE, CURVAS, suelta, cae, pista, altoEn };
});
