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
