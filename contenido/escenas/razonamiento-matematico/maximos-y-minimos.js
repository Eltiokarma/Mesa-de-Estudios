/*
 * Máximos y mínimos en 3D: el bote y el montacargas, la pizarra de los votos, el biohuerto con su malla, la boletería, el tablero con dominós y el río.
 * (docs/holograma.md, «Taller del patio»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-patio.js')] : [root.Holo.plano, root.Holo.patio]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-matematico.maximos-y-minimos'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, patio] = va();
  return plano(M, q, patio.de(q)).escena();
});
