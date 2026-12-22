/*
 * Escenas 3D de «Ecuaciones de primer y segundo grado» (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la
 * mesa «Cuatro ecuaciones que se tocan» en lo que dibuja la pieza «alg-ecuacion-3d» y en lo que miden su lectura y sus
 * retos. Sin DOM: en el navegador es window.Ecuacion3D; en Node, require('./ecuacion3d.js').
 *
 *   escena({ caso, x, N, t }) → { izq, der, dif, cumple, raices, delta, datos, … }
 *     caso 'bandeja'  un cartón de x dm de lado al que se le cortan esquinas de 1 dm y se dobla: caben (x − 2)² litros,
 *                     y se le echan N litros                                                   (x − 2)² = N
 *          'chorro'   el chorro de una pileta sube x(8 − x) dm a x dm de la boquilla; una cinta está a N dm: x(8 − x) = N
 *          'balanza'  3 bolsas de x kg y 2 kg contra 1 bolsa y N kg                            3x + 2 = x + N
 *          'patio'    un cuadrado de x m y dos tiras de 1 m por x m, con N m² en total         x² + 2x = N
 *     t: de 0 a 1, el avance de la animación (doblar y llenar, la vuelta de las gotas, quitar lo mismo de los dos
 *        platillos, armar el cuadrado).
 * raices: todas las raíces reales, de menor a mayor. Medidas de `datos` en la unidad de cada caso (dm, m), y hacia arriba.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Ecuacion3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['bandeja', 'chorro', 'balanza', 'patio'];
  const EPS = 1e-9;
  // Coeficientes de ax² + bx + c = 0 de cada caso, con todo pasado al lado izquierdo.
  const COEF = { bandeja: N => [1, -4, 4 - N], chorro: N => [1, -8, N], balanza: N => [0, 2, 2 - N], patio: N => [1, 2, -N] };
  const IZQ = { bandeja: x => (x - 2) * (x - 2), chorro: x => x * (8 - x), balanza: x => 3 * x + 2, patio: x => x * x + 2 * x };
  // Avance suave de un tramo de t, de 0 a 1.
  const tramo = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  const altura = x => x * (8 - x);
  function resolver([a, b, c]) {
    if (!a) return { delta: null, raices: [-c / b] };
    const delta = b * b - 4 * a * c;
    if (delta < 0) return { delta, raices: [] };
    const s = Math.sqrt(delta);
    return { delta, raices: s ? [(-b - s) / (2 * a), (-b + s) / (2 * a)] : [-b / (2 * a)] };
  }
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : CASOS[0], { x, N } = val, t = val.t || 0;
    const izq = IZQ[caso](x), der = caso === 'balanza' ? x + N : N, dif = izq - der, sol = resolver(COEF[caso](N));
    // Con x de 2 dm o menos, al cortar las esquinas no queda base: la bandeja no existe.
    const sirve = caso !== 'bandeja' || x > 2;
    const cumple = sirve && Math.abs(dif) < EPS;
    const g = {};
    if (caso === 'bandeja') {
      g.base = Math.max(0, x - 2); g.doblez = sirve ? 90 * tramo(t, 0.05, 0.35) : 0;
      g.echado = sirve ? N * tramo(t, 0.4, 0.8) : 0;
      g.nivel = sirve ? Math.min(1, g.echado / izq) : 0; g.derrame = sirve ? Math.max(0, g.echado - izq) : 0; g.tanque = (N - g.echado) / 4;
    } else if (caso === 'chorro') {
      g.alto = altura(x);
      g.gotas = Array.from({ length: 14 }, (_, i) => { const q = 8 * ((i / 14 + t) % 1); return [q, altura(q)]; });
    } else if (caso === 'balanza') {
      g.angulo = Math.max(-14, Math.min(14, dif * 2)); g.quitaBolsa = tramo(t, 0.2, 0.45); g.quitaPesa = tramo(t, 0.55, 0.8);
    } else {
      g.gira = tramo(t, 0.12, 0.5); g.baja = tramo(t, 0.6, 0.85); g.ladoPedido = Math.sqrt(N + 1);
    }
    return Object.assign({ caso, x, N, t, izq, der, dif, sirve, cumple }, sol, { datos: Object.assign({ caso, x, N, cumple, dif, sirve }, g) });
  }
  return { escena, resolver, altura, tramo, CASOS };
});
