/*
 * Escenas 3D de Razones trigonométricas de ángulos agudos (Mesa 7, 22 dic 2026; docs/3d.md): un triángulo rectángulo
 * dentro de cinco objetos reales. Convierte los valores de la mesa «El triángulo escondido» en lo que dibuja la pieza
 * «trig-razones-3d» y en lo que miden su lectura y sus retos: la figura, la lectura y los retos usan el mismo número
 * (regla 1). Sin DOM: en el navegador es window.Razones3D y en Node, require('./razones3d.js').
 *
 *   escena({ caso, desde, g, k, t }) → { datos, co, ca, h, sen, cos, tan, angulo, letra, chico: { op, hip } }
 *     caso   'rampa' (rampa de patinaje) | 'escalera' | 'techo' (mitad de un techo a dos aguas) | 'cometa' | 'caja'
 *            (la diagonal de una caja: el triángulo está de pie sobre la diagonal del piso)
 *     desde  'abajo' (se mira θ, el ángulo del pie) | 'arriba' (se mira α = 90° − θ, el ángulo de la punta)
 *     g      θ en grados; k cuántas veces crece el objeto; la hipotenusa mide H0[caso] · k
 *     t      qué parte de la hipotenusa ya recorrió el viajero (patineta, gato, paloma, papel o cuenta), contada desde el
 *            ángulo que se mira. Con él se forma un triángulo más chico, semejante al entero: `chico`.
 * co, ca y h se nombran desde el ángulo que se mira: al pasar de θ a α, el opuesto y el adyacente se intercambian.
 * Coordenadas en unidades del caso (m; la caja, en cm): x a la derecha, y hacia arriba, z hacia el que mira.
 * A es el pie de la hipotenusa, C el ángulo recto y B la punta.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Razones3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const RAD = Math.PI / 180;
  const CASOS = ['rampa', 'escalera', 'techo', 'cometa', 'caja'];
  const H0 = { rampa: 2, escalera: 2.5, techo: 3, cometa: 5, caja: 50 };
  const UNIDAD = { rampa: 'm', escalera: 'm', techo: 'm', cometa: 'm', caja: 'cm' };
  const VIAJERO = { rampa: 'la patineta', escalera: 'el gato', techo: 'la paloma', cometa: 'el papel', caja: 'la cuenta' };
  const NOMBRE = { rampa: 'una rampa de patinaje', escalera: 'una escalera apoyada en la pared', techo: 'la mitad de un techo a dos aguas', cometa: 'una cometa con su hilo tenso', caja: 'una caja con una varilla en su diagonal' };
  // Qué cosa es cada lado del triángulo en cada objeto.
  const PARTE = {
    rampa: { base: 'el piso', alto: 'la altura de la rampa', hip: 'la superficie inclinada' },
    escalera: { base: 'el piso hasta la pared', alto: 'la pared', hip: 'la escalera' },
    techo: { base: 'media casa de ancho', alto: 'el poste del centro', hip: 'la caída del techo' },
    cometa: { base: 'el suelo hasta debajo de la cometa', alto: 'la altura de la cometa', hip: 'el hilo' },
    caja: { base: 'la diagonal del piso de la caja', alto: 'la arista vertical', hip: 'la varilla' },
  };
  const MURO = 2.2;            // alto de las paredes de la casa (m)
  const GIRO_CAJA = 40;        // la diagonal del piso de la caja forma 40° con su lado de adelante
  const VISTA = {
    rampa: { giro: 30, inclinacion: 18 }, escalera: { giro: 34, inclinacion: 14 }, techo: { giro: -26, inclinacion: 12 },
    cometa: { giro: -24, inclinacion: 10 }, caja: { giro: -28, inclinacion: 20 },   // de canto a propósito: el triángulo se descubre al girar
  };
  const f = (x, d = 2) => String(Number(x.toFixed(d))).replace('.', ',').replace('-', '−');
  const mas = (p, u, s) => [p[0] + u[0] * s, p[1] + u[1] * s, p[2] + u[2] * s];

  // Lo que hay que encuadrar (ancho y alto en unidades del caso) y su centro.
  function cuadro(caso, base, alto) {
    if (caso === 'techo') return { w: 2.05 * base + 0.9, h: alto + MURO + 0.3, c: [-0.2 * base, (alto + MURO) / 2, -0.8] };
    if (caso === 'escalera') return { w: base + 1.6, h: alto + 0.9, c: [0.1, (alto + 0.5) / 2, 0] };
    if (caso === 'cometa') return { w: base + 1.6, h: alto + 1.4, c: [0, (alto + 0.4) / 2, 0] };
    if (caso === 'caja') return { w: base * 1.5 + 8, h: alto * 1.15 + 16, c: [0, alto / 2, 0] };
    return { w: base + 1.3, h: alto + 1, c: [0, alto / 2, -0.3] };
  }
  // El encuadre (con la escala, para no perder el giro del alumno) sigue a la figura solo en parte: al crecer k, el
  // objeto también se ve más grande.
  function encuadre(caso, g, k) {
    const r = n => { const q = cuadro(caso, H0[caso] * n * Math.cos(g * RAD), H0[caso] * n * Math.sin(g * RAD)); return Math.max(q.w, q.h * 1.3); };
    return 0.6 * r(k) + 0.4 * r(2);
  }

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'rampa', arriba = val.desde === 'arriba';
    const g = Number(val.g), k = Number(val.k) || 1, s = Math.min(1, Math.max(0.2, Number(val.t) || 0.2));
    const h = H0[caso] * k, base = h * Math.cos(g * RAD), alto = h * Math.sin(g * RAD), un = UNIDAD[caso];
    const a = caso === 'caja' ? GIRO_CAJA * RAD : 0, u = [Math.cos(a), 0, Math.sin(a)];
    const y0 = caso === 'techo' ? MURO : 0;
    // En el techo, C queda justo al centro de la casa; en los demás, el triángulo queda centrado.
    const A = mas([0, y0, 0], u, caso === 'techo' ? -base : -base / 2), C = mas(A, u, base), B = [C[0], C[1] + alto, C[2]];
    const co = arriba ? base : alto, ca = arriba ? alto : base;
    const angulo = arriba ? 90 - g : g, letra = arriba ? 'α' : 'θ', V = arriba ? B : A, W = arriba ? A : B;
    const P = [0, 1, 2].map(i => V[i] + (W[i] - V[i]) * s);
    // El pie del viajero cae perpendicular sobre el cateto adyacente.
    const Q = arriba ? [C[0], P[1], C[2]] : [P[0], C[1], P[2]];
    const chico = { op: co * s, hip: h * s };
    const mide = x => `${f(x, caso === 'caja' ? 1 : 2)} ${un}`;
    const pt = PARTE[caso], q = cuadro(caso, base, alto), escala = 4.2 / encuadre(caso, g, k);
    const datos = {
      escena: caso, caso, arriba, k, g, u, A, B, C, base, alto, h, escala, centro: q.c, vista: VISTA[caso],
      lados: [
        { id: 'base', de: A, a: C, papel: arriba ? 'CO' : 'CA', color: arriba ? 'c-o' : 'c-i', rotulo: `${arriba ? 'CO' : 'CA'} = ${mide(base)}` },
        { id: 'alto', de: C, a: B, papel: arriba ? 'CA' : 'CO', color: arriba ? 'c-i' : 'c-o', rotulo: `${arriba ? 'CA' : 'CO'} = ${mide(alto)}` },
        { id: 'hip', de: A, a: B, papel: 'H', color: null, rotulo: `H = ${mide(h)}` },
      ],
      angulo: { en: V, letra, grados: angulo, rotulo: `${letra} = ${angulo}°` },
      viajero: { en: P, pie: Q, nombre: VIAJERO[caso] },
      alt: `${NOMBRE[caso][0].toUpperCase()}${NOMBRE[caso].slice(1)}. Desde ${letra} = ${angulo}°, el opuesto es ${arriba ? pt.base : pt.alto} (${mide(co)}), el adyacente es ${arriba ? pt.alto : pt.base} (${mide(ca)}) y la hipotenusa es ${pt.hip} (${mide(h)}).`,
    };
    return { datos, caso, arriba, co, ca, h, sen: co / h, cos: ca / h, tan: co / ca, angulo, letra, chico, unidad: un, viajero: VIAJERO[caso] };
  }
  return { escena, CASOS, H0, UNIDAD, VIAJERO, NOMBRE, PARTE, MURO, GIRO_CAJA, f };
});
