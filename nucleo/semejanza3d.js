/*
 * Escenas 3D de Proporcionalidad y semejanza (Mesa 7, 22 dic 2026; docs/3d.md): cinco lugares donde aparecen dos
 * triángulos rectángulos semejantes. Convierte los valores de la mesa «Triángulos semejantes en el espacio» en lo que
 * dibuja la pieza «geo-semejanza-3d» y en lo que miden su lectura y sus retos (regla 1). Sin DOM: en el navegador es
 * window.Semejanza3D y en Node, require('./semejanza3d.js').
 *
 *   escena({ caso, k, d, t }) → { datos, caso, k, d, chico, grande, factorArea, angulo }
 *     caso  'sombra'    una persona de 1,6 m y un ciprés al sol, con sus sombras (rayos paralelos)
 *           'linterna'  una linterna, un gato de cartón de 0,8 m y su sombra en la pared
 *           'camara'    una caja con un hueco: la casita de afuera se forma de cabeza en el papel del fondo
 *           'espejo'    una persona (ojo a 1,6 m) ve en un espejo del suelo la punta de un edificio
 *           'maqueta'   la maqueta de un edificio (1,6 m de alto) y el edificio
 *     k     razón de semejanza: cada lado del triángulo grande entre su homólogo del chico
 *     d     base del triángulo chico (m); t, avance de 0 a 1 (la luz que viaja o las fachadas que se colocan)
 *   chico y grande = { base, alto, hip, area, V, B, P }: V, el vértice del ángulo marcado; B, el ángulo recto; P, la punta.
 *
 * Coordenadas en metros: x a la derecha, y hacia arriba, z hacia el que mira (las de three.js).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Semejanza3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['sombra', 'linterna', 'camara', 'espejo', 'maqueta'];
  const ALTO = { sombra: 1.6, linterna: 0.8, camara: 0.8, espejo: 1.6, maqueta: 1.6 };
  const K_MAX = 3, D_MAX = 2;
  const EJE = 1;                               // altura del eje de la linterna y del hueco de la cámara (m)
  const f = (x, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace('-', '−').replace('.', ',');
  const M_ = x => `${f(x)} m`;
  // Dónde va cada triángulo: su ángulo recto B, hacia dónde queda V (sx) y hacia dónde la punta P (sy).
  const LUGAR = {
    sombra: () => ({ ch: { B: [0, 0, 1.3], sx: 1, sy: 1 }, gr: { B: [0, 0, -1.1], sx: 1, sy: 1 } }),
    linterna: (k, d) => ({ ch: { B: [d, EJE, 0], sx: -1, sy: 1 }, gr: { B: [k * d, EJE, 0], sx: -1, sy: 1 } }),
    camara: (k, d) => ({ ch: { B: [d, EJE, 0], sx: -1, sy: -1 }, gr: { B: [-k * d, EJE, 0], sx: 1, sy: 1 } }),
    espejo: (k, d) => ({ ch: { B: [-d, 0, 0], sx: 1, sy: 1 }, gr: { B: [k * d, 0, 0], sx: -1, sy: 1 } }),
    maqueta: () => ({ ch: { B: [-1.3, 0, 2.2], sx: 1, sy: 1 }, gr: { B: [0, 0, -0.6], sx: 1, sy: 1 } }),
  };
  function triangulo(l, base, alto) {
    const B = l.B, V = [B[0] + l.sx * base, B[1], B[2]], P = [B[0], B[1] + l.sy * alto, B[2]];
    return { base, alto, hip: Math.hypot(base, alto), area: base * alto / 2, V, B, P };
  }
  // Extremos de la escena en x, y: de aquí salen el centro y la escala del cuadro.
  function marco(caso, k, d) {
    const H = ALTO[caso];
    if (caso === 'sombra') return { x: [-1, k * d + 0.3], y: [0, Math.max(1.8, k * H)] };
    if (caso === 'linterna') return { x: [-0.6, k * d + 0.1], y: [0, EJE + 1.16 * k * H] };
    if (caso === 'camara') return { x: [-k * d - 0.5, d + 0.6], y: [0, EJE + k * H] };
    if (caso === 'espejo') return { x: [-d - 0.3, k * d + 1], y: [0, k * H] };
    return { x: [-1.7, k * d + 0.3], y: [0, k * H] };
  }
  const ancho = m => Math.max(m.x[1] - m.x[0], (m.y[1] - m.y[0]) * 1.1);
  const VISTA = {
    sombra: { giro: -24, inclinacion: 20 }, linterna: { giro: 44, inclinacion: 12 }, camara: { giro: -46, inclinacion: 14 },
    espejo: { giro: 30, inclinacion: 14 }, maqueta: { giro: -20, inclinacion: 16 },
  };
  // Un punto a la fracción s (0 a 1) del recorrido de una línea quebrada.
  function sobreCamino(pts, s) {
    const L = pts.slice(1).map((p, i) => Math.hypot(...p.map((x, j) => x - pts[i][j]))), tot = L.reduce((a, b) => a + b, 0);
    let q = Math.max(0, Math.min(1, s)) * tot;
    for (let i = 0; i < L.length; i++) {
      if (q <= L[i] || i === L.length - 1) { const u = L[i] ? Math.min(1, q / L[i]) : 0; return pts[i].map((x, j) => x + (pts[i + 1][j] - x) * u); }
      q -= L[i];
    }
    return pts[0].slice();
  }
  // Por dónde viaja la luz en cada caso.
  function caminos(caso, ch, gr) {
    if (caso === 'sombra') return [ch, gr].map(q => { const u = [q.P[0] - q.V[0], q.P[1] - q.V[1]].map(x => x / q.hip); return [[q.P[0] + u[0] * 0.9, q.P[1] + u[1] * 0.9, q.P[2]], q.V]; });
    if (caso === 'linterna') return [[gr.V, gr.P], [gr.V, gr.B]];
    if (caso === 'camara') return [[gr.P, gr.V, ch.P], [gr.B, gr.V, ch.B]];
    if (caso === 'espejo') return [[gr.P, gr.V, ch.P]];
    return [];
  }
  // La fachada de la maqueta repetida sobre la del edificio: [x, y, ancho, alto], recortada en el borde. Suma k² fachadas.
  function fachadas(k, d, H) {
    const out = [];
    for (let j = 0; j < k - 1e-9; j++) for (let i = 0; i < k - 1e-9; i++) out.push([i * d, j * H, Math.min(1, k - i) * d, Math.min(1, k - j) * H]);
    return out;
  }
  const QUE = {
    sombra: (c, g) => `Una persona de ${M_(c.alto)} da una sombra de ${M_(c.base)}; el ciprés de ${M_(g.alto)}, una de ${M_(g.base)}.`,
    linterna: (c, g) => `Un gato de cartón de ${M_(c.alto)} está a ${M_(c.base)} de la linterna; su sombra en la pared, a ${M_(g.base)}, mide ${M_(g.alto)}.`,
    camara: (c, g) => `Una casita de ${M_(g.alto)} a ${M_(g.base)} del hueco forma una imagen de cabeza de ${M_(c.alto)} en el papel, a ${M_(c.base)}.`,
    espejo: (c, g) => `Una persona con los ojos a ${M_(c.alto)} está a ${M_(c.base)} del espejo; ve la punta del edificio de ${M_(g.alto)}, que está a ${M_(g.base)}.`,
    maqueta: (c, g) => `La maqueta mide ${M_(c.base)} por ${M_(c.alto)} y el edificio, ${M_(g.base)} por ${M_(g.alto)}.`,
  };
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'sombra', k = val.k, d = val.d, t = val.t || 0, H = ALTO[caso];
    const l = LUGAR[caso](k, d), chico = triangulo(l.ch, d, H), grande = triangulo(l.gr, k * d, k * H);
    const m = marco(caso, k, d), W = (ancho(m) + ancho(marco(caso, K_MAX, D_MAX))) / 2;   // el cuadro acompaña a medias
    const rayos = caminos(caso, chico, grande), paneles = caso === 'maqueta' ? fachadas(k, d, H) : [];
    const angulo = Math.atan2(H, d) * 180 / Math.PI;
    const datos = {
      escena: `semejanza-${caso}`, caso, k, d, alto: H, eje: EJE, chico, grande, vista: VISTA[caso],
      escala: ({ sombra: 4.35, maqueta: 4.2 }[caso] || 4.5) / W, centro: [(m.x[0] + m.x[1]) / 2, (m.y[0] + m.y[1]) / 2, 0],
      rayos, luces: rayos.map(r => sobreCamino(r, t)), paneles, puestos: Math.min(paneles.length, Math.floor(t * 1.25 * paneles.length + 1e-9)),
      rotulos: { baseCh: M_(chico.base), altoCh: M_(chico.alto), baseGr: M_(grande.base), altoGr: M_(grande.alto) },
      alt: `${QUE[caso](chico, grande)} Los dos triángulos son semejantes, con k = ${f(k)}.`,
    };
    return { datos, caso, k, d, chico, grande, factorArea: grande.area / chico.area, angulo };
  }
  return { escena, CASOS, ALTO, K_MAX, D_MAX, sobreCamino, fachadas };
});
