/*
 * Motor «angulos3d» (Mesa 8, 22 dic 2026): un ángulo que gira en el espacio y su sombra en una pared. Sin DOM.
 * La luz llega perpendicular a la pared (la pared es el plano z = PARED): la sombra de (x, y, z) es (x, y).
 *
 * escena({ caso, a, g }): `a`, el ángulo de cada caso (de A_MIN a A_MAX); `g`, el giro (de 0° a G_MAX: con 90° un lado
 * quedaría de punta a la pared y su sombra podría ser un punto).
 *   laptop    un lado, el teclado, es horizontal; la pantalla se abre a°. La laptop entera gira g° sobre la mesa.
 *   grua      un lado, la torre, es vertical; el brazo se abre a° desde la torre. La grúa entera gira g°.
 *   letreros  un poste vertical y dos letreros que forman a° con él. El de arriba gira g° alrededor del poste: sigue
 *             formando a°, pero ya no está en el plano del otro y no es paralelo a él.
 *   mampara   dos hojas de vidrio y una cinta que cruza la bisagra con a°. Una hoja se dobla g°: la cinta sigue formando a°
 *             con la bisagra en cada hoja, pero en el espacio hace un quiebre.
 * Devuelve { caso, a, g, O, u1, u2, real, sombra, … }: u1 y u2, los lados (unitarios) del ángulo `real`, en grados;
 * `sombra`, lo que mide el ángulo en la pared.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Angulos3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['laptop', 'grua', 'letreros', 'mampara'];
  const A_MIN = 40, A_MAX = 140, G_MAX = 75, PARED = -3;
  const rad = x => x * Math.PI / 180, gra = x => x * 180 / Math.PI;
  const suma = (p, q) => p.map((x, i) => x + q[i]), por = (p, k) => p.map(x => x * k), punto = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0);
  const unit = p => por(p, 1 / Math.hypot(...p));
  const cruz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const angulo = (p, q) => gra(Math.acos(Math.max(-1, Math.min(1, punto(unit(p), unit(q))))));
  const proy = p => [p[0], p[1], 0];                    // la sombra de una dirección
  const enPared = p => [p[0], p[1], PARED];             // la sombra de un punto
  // La horizontal que forma g° con la pared, hacia la luz; y una dirección a `a` grados de la vertical, en ese plano.
  const horiz = g => [Math.cos(rad(g)), 0, Math.sin(rad(g))];
  const desdeArriba = (a, g) => suma([0, Math.cos(rad(a)), 0], por(horiz(g), Math.sin(rad(a))));

  function escena(v) {
    const { caso, a, g } = v, h = horiz(g), r = { caso, a, g, h };
    if (caso === 'laptop') Object.assign(r, { O: [-0.75, 0.09, 0.5], u1: h, u2: suma(por(h, Math.cos(rad(a))), [0, Math.sin(rad(a)), 0]), largo: 1.75 });
    else if (caso === 'grua') Object.assign(r, { O: [-0.7, 2.7, 0], u1: [0, -1, 0], u2: desdeArriba(180 - a, g), largo: 2.3 });
    else if (caso === 'letreros') {
      const b = desdeArriba(a, 0), c = desdeArriba(a, g);
      Object.assign(r, { O: [-0.5, 3.2, 0], u1: [0, 1, 0], u2: c, largo: 1.75, abajo: { O: [-0.5, 1.75, 0], u1: [0, 1, 0], u2: b }, paralelos: angulo(b, c) < 1e-6, entre: angulo(b, c) });
    } else {
      const u1 = desdeArriba(180 - a, 180).map(x => x + 0), u2 = desdeArriba(a, g), ancho = 1.9, alto = 3.2;
      r.hoja = { ancho, alto };
      // La cinta llega hasta el borde de cada hoja.
      Object.assign(r, { O: [0, 1.75, 0], u1, u2, largo: Math.min(ancho / Math.sin(rad(a)), alto / 2 / Math.max(1e-9, Math.abs(Math.cos(rad(a))))) });
    }
    r.real = angulo(r.u1, r.u2); r.sombra = angulo(proy(r.u1), proy(r.u2));
    return r;
  }
  // Un número de grados como se lee en la mesa: entero, con «≈» si está redondeado.
  const grados = x => (Math.abs(x - Math.round(x)) < 1e-6 ? '' : '≈ ') + Math.round(x) + '°';

  // Contorno convexo de unos puntos vistos desde la luz: la sombra de una pieza convexa.
  function contorno(pts) {
    const p = pts.map(q => [q[0], q[1]]).sort((s, t) => s[0] - t[0] || s[1] - t[1]);
    const giro = (o, s, t) => (s[0] - o[0]) * (t[1] - o[1]) - (s[1] - o[1]) * (t[0] - o[0]);
    const media = l => { const o = []; for (const q of l) { while (o.length > 1 && giro(o[o.length - 2], o[o.length - 1], q) <= 1e-9) o.pop(); o.push(q); } o.pop(); return o; };
    return media(p).concat(media(p.slice().reverse()));
  }
  // Puntos de un arco de radio r con centro en O, que sale de u hacia w y avanza t grados en su plano.
  function enArco(O, u, w, r, t) {
    const e = unit(u), n = suma(w, por(e, -punto(w, e))), k = Math.hypot(...n) > 1e-6 ? unit(n) : unit(cruz([0, 0, 1], e));
    return suma(O, suma(por(e, r * Math.cos(rad(t))), por(k, r * Math.sin(rad(t)))));
  }
  return { CASOS, A_MIN, A_MAX, G_MAX, PARED, escena, grados, angulo, proy, enPared, horiz, desdeArriba, contorno, enArco, suma, por, punto, unit, cruz };
});
