/*
 * Corriente y circuitos en 3D (docs/holograma.md, «Taller de circuitos»): la mesa con sus aparatos, la hoja con los símbolos,
 * los alambres y las placas salen de Holo.circuito, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-circuito.js') : root.Holo.circuito); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['fisica.corriente-y-circuitos'] = f(va); })(typeof self !== 'undefined' ? self : this, va => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  return va()(M, q).escena();
});
