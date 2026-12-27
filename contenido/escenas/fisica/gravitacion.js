/*
 * Gravitación en 3D (docs/holograma.md, «Taller del cielo»): los planetas, la sonda, las órbitas,
 * los sectores y las flechas salen de Holo.cielo, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-cielo.js') : root.Holo.cielo); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['fisica.gravitacion'] = f(va); })(typeof self !== 'undefined' ? self : this, va => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  return va()(M, q).escena();
});
