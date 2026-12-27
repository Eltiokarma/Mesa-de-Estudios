/*
 * Oscilaciones en 3D (docs/holograma.md, «Taller del vaivén»): el carrito con su resorte, la pesa colgada, los péndulos y la
 * rueda con su sombra salen de Holo.vaiven, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-vaiven.js') : root.Holo.vaiven); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['fisica.oscilaciones'] = f(va); })(typeof self !== 'undefined' ? self : this, va => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  return va()(M, q).escena();
});
