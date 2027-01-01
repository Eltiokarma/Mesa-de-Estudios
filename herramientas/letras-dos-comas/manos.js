/* Las dos manos de Iris: cuál lleva cada cosa y qué hace con el libro. Solo cuentas, sin dibujo.
   Es lo mismo que usan la pizarra y los mundos (nucleo/pizarra-magica.js, `reparte`, `guarda` y `diestra`). Va aparte porque esta lección no usa
   pizarra, y cargarla entera pesaría más que la lección. dos-comas.test.js compara las dos: si allá cambia, aquí avisa.
     ManosComas.reparte(puntos, hombros, antes) → { r: ['I', 'D', …], b: { I, D }, gira }      ManosComas.libres(ficha)      ManosComas.libro(malla, P) */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.ManosComas = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const { max, min, hypot } = Math, lim = (x, a, b) => max(a, min(b, x)), mez = (a, b, u) => a + (b - a) * u, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
/** Dónde queda la muñeca para señalar q desde el hombro h. Hacia su lado se estira; si cruza por delante va corta, y si apunta alto se abre, para no taparse la cara. */
function brazo(l, h, q, r = .28) { const s = l === 'I' ? -1 : 1, dx = q[0] - h[0], dy = q[1] - h[1], n = hypot(dx, dy) || 1, c = s * dx / n, y = lim(dy / n, -.55, .8), x = mez(c > 0 ? max(c, .3) : .42 * c, .62, suave((y - .2) / .4)), w = hypot(x, y, .42); return [h[0] + s * r * x / w, h[1] + r * y / w - (y < 0 ? 0 : .02), h[2] + r * .42 / w]; }
const cruzan = (a, b, c, d) => { const g = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return g(a, b, c) * g(a, b, d) < 0 && g(c, d, a) * g(c, d, b) < 0; };
/** Cada cosa, con la mano que le queda más cerca; si son dos, trabajan las dos y sus luces no se cruzan. Si todas quedan al mismo lado, se voltea hacia allá. */
function reparte(qs, h, antes = []) {
  const n = qs.length, xs = qs.map(q => q[0]), gira = n > 1 ? (max(...xs) < .12 ? -1 : min(...xs) > -.12 ? 1 : 0) : 0, cerca = gira < 0 ? 'I' : 'D'; let r = [], b = { I: null, D: null }, menos = Infinity;
  const pone = (l, qs) => { const m = brazo(l, h[l], [0, 1].map(i => qs.reduce((a, q) => a + q[i], 0) / qs.length)), o = h[cerca]; return !gira ? m : l === cerca ? [m[0], max(m[1] + .03, o[1] + .05), m[2]] : [gira * .07, o[1] - .17, o[2] + .27]; };
  for (let k = 0; n && k < 1 << n; k++) {
    const p = qs.map((_, i) => 'ID'[k >> i & 1]), de = l => qs.filter((_, i) => p[i] === l), A = de('I'), B = de('D'); if (n > 1 && (!A.length || !B.length) || A.length > 2 || B.length > 2) continue; const c = { I: A.length ? pone('I', A) : null, D: B.length ? pone('D', B) : null }; let t = 0;
    qs.forEach((q, i) => { const m = c[p[i]]; t += hypot(q[0] - m[0], q[1] - m[1]) - (antes[i] === p[i] ? .05 : 0); }); for (const q of A) for (const w of B) if (cruzan(c.I, q, c.D, w)) t += 9; if (t < menos - 1e-9) { menos = t; r = p; b = c; }
  } return { r, b, gira };
}
/** El libro va bajo el ala, colgado de la cadera, y las dos manos quedan libres. El cuerpo de la app no cambia: se hace al abrir la malla. */
const libres = (f, P) => (f.reposo && f.reposo.eI ? Object.assign({}, f, { reposo: P.espejo(f.reposo) }) : f);
function libro(m, P) {
  const es = i => P.N.manI === m.hue[4 * i] && /^(140,63,58|243,234,214|224,180,90)$/.test([m.col[4 * i], m.col[4 * i + 1], m.col[4 * i + 2]].join()), va = new Uint8Array(m.n);
  for (let i = 0; i < m.n; i++) if (es(i)) { va[i] = 1; m.pos[3 * i] = -m.pos[3 * i] - .035; m.pos[3 * i + 1] += .03; m.pos[3 * i + 2] -= .02; m.nor[3 * i] *= -1; for (let k = 0; k < 4; k++) m.hue[4 * i + k] = P.N.cadera; }
  for (let i = 0; i + 2 < m.ix.length; i += 3) if (va[m.ix[i]]) { const t = m.ix[i + 1]; m.ix[i + 1] = m.ix[i + 2]; m.ix[i + 2] = t; } return m;
}
return { reparte, libres, libro };
});
