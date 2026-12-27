/*
 * Magnitudes y unidades en 3D (docs/holograma.md, «Taller de las medidas»): el poste con sus reglas, las losetas,
 * el cubo y la balanza salen de Holo.medida, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-medida.js') : root.Holo.medida); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['fisica.magnitudes-y-vectores'] = f(va); })(typeof self !== 'undefined' ? self : this, va => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  return va()(M, q).escena();
});
