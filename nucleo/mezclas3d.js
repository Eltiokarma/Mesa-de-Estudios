/*
 * Escenas 3D de Mezclas y aleaciones (Mesa 7, 22 dic 2026; docs/3d.md): la media como balanza en equilibrio. Una regla sin
 * peso va del valor P₁ al valor P₂; en cada punta se apilan las C₁ y C₂ unidades de cada ingrediente. El apoyo que la deja
 * a nivel está en la media ponderada: C₁ · (Pm − P₁) = C₂ · (P₂ − Pm). Sin DOM: window.Mezclas3D o require.
 *
 *   escena({ caso, C1, C2, t }) → { datos, media, frac, total, c1, c2, nivel }
 *     t de 0 a 1: el apoyo parte del medio de la regla (el promedio simple), camina entre 0,2 y 0,6 y se queda en la media.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Mezclas3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const X = 1.7, GRADOS = 24;             // media regla; grados de inclinación si todo el peso queda a un lado
  const num = v => String(Math.round(v * 100) / 100).replace('.', ',');
  const sol = v => { const r = Math.round(v * 100) / 100; return 'S/ ' + (Number.isInteger(r) ? r : r.toFixed(2).replace('.', ',')); };
  // «Pintura» junta dos concentraciones intermedias (22 dic 2026, auditoría del laboratorio): ninguna de las dos pinturas está
  // al 0 % ni al 100 % de azul, que es la forma que más cae en el examen. El refresco se queda con los extremos (agua y zumo).
  const CASOS = {
    cafe: { P1: 24, P2: 36, uni: 'kg', val: sol, divisiones: 12, n1: 'café corriente', n2: 'café de altura' },
    jugo: { P1: 0, P2: 100, uni: 'L', val: v => num(v) + '\u00a0%', divisiones: 10, n1: 'agua', n2: 'zumo de mango' },
    pintura: { P1: 20, P2: 50, uni: 'L', val: v => num(v) + '\u00a0%', divisiones: 6, n1: 'pintura celeste', n2: 'pintura azul' },
    oro: { P1: 12, P2: 24, uni: 'g', val: v => num(v) + ' quilates', divisiones: 12, n1: 'aleación de oro', n2: 'oro puro' },
  };
  const cant = (v, dflt) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(9, Math.max(1, n)) : dflt; };
  function escena(val) {
    const caso = CASOS[val.caso] ? val.caso : 'cafe', k = CASOS[caso];
    const c1 = cant(val.C1, 2), c2 = cant(val.C2, 6), total = c1 + c2, t = Math.min(1, Math.max(0, Number(val.t) || 0));
    const media = (c1 * k.P1 + c2 * k.P2) / total, frac = (media - k.P1) / (k.P2 - k.P1);
    const xMedia = -X + 2 * X * frac, u = Math.min(1, Math.max(0, (t - 0.2) / 0.4)), s = u * u * (3 - 2 * u);
    const apoyo = xMedia * s;
    // Giro de la regla (grados, positivo: baja la izquierda), según el giro neto que dan las dos pilas sobre el apoyo.
    const tilt = GRADOS * (c1 * (apoyo + X) - c2 * (X - apoyo)) / (total * 2 * X), nivel = Math.abs(tilt) < 1e-9;
    const alt = `Una regla sobre un apoyo: a la izquierda, ${c1} ${k.uni} de ${k.n1} (${k.val(k.P1)}); a la derecha, ${c2} ${k.uni} de ${k.n2} (${k.val(k.P2)}). `
      + (nivel ? `Queda a nivel con el apoyo en ${k.val(media)}.` : `El apoyo todavía no está en su sitio: la regla cae hacia la ${tilt > 0 ? 'izquierda' : 'derecha'}.`);
    const datos = { caso, c1, c2, frac, apoyo, tilt, nivel, divisiones: k.divisiones, X, alt,
      rotulos: { c1: `${c1} ${k.uni}`, c2: `${c2} ${k.uni}`, p1: k.val(k.P1), p2: k.val(k.P2), media: nivel ? k.val(media) : '?' } };
    return { datos, caso, c1, c2, total, media, frac, nivel, tilt, apoyo, valor: k.val(media), uni: k.uni };
  }
  return { escena, CASOS, X };
});
