/*
 * Polares y complejos en 3D: la grúa vista desde arriba, el dron, las fotos, el caracol y la rueda con su reflector (docs/holograma.md, «Taller de geometría»). Los ángulos, los lados y los
 * números son los de la figura de siempre: aquí solo se dice qué objeto es cada cosa.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-traza.js')] : [root.Holo.plano, root.Holo.traza]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['trigonometria.coordenadas-polares-y-complejos'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, traza] = va();
  return plano(M, q, traza.de(q)).escena();
});
