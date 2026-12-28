/*
 * Frecuencia de sucesos en 3D: la repisa con la campana, las pastillas, las combis y el altavoz, y la cinta de lo que suena en la radio.
 * (docs/holograma.md, «Taller del patio»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-patio.js')] : [root.Holo.plano, root.Holo.patio]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-matematico.frecuencia-de-sucesos'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, patio] = va();
  return plano(M, q, patio.de(q)).escena();
});
