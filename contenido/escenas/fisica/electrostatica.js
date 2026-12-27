/*
 * Electrostática en 3D (docs/holograma.md, «Taller de la electricidad»): la chompa y el globo, las esferas sobre su regla,
 * las placas y los condensadores salen de Holo.electro, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-electro.js') : root.Holo.electro); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['fisica.electrostatica'] = f(va); })(typeof self !== 'undefined' ? self : this, va => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  return va()(M, q).escena();
});
