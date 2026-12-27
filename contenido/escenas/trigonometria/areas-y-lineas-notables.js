/*
 * Áreas y líneas notables en 3D: la laptop abierta, el terreno con sus estacas, la plaza con su pileta, la chacra con su cerco y la cometa (docs/holograma.md, «Taller de geometría»). Los ángulos, los lados y los
 * números son los de la figura de siempre: aquí solo se dice qué objeto es cada cosa.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-traza.js')] : [root.Holo.plano, root.Holo.traza]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['trigonometria.areas-y-lineas-notables'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, traza] = va();
  return plano(M, q, traza.de(q)).escena();
});
