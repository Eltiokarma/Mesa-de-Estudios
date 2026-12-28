/*
 * Planteo de ecuaciones en 3D: el tanque con sus llaves, las bancas del patio, las edades, la carretera y el estante.
 * (docs/holograma.md, «Taller del fichero»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-fichero.js'), require('../../../app/sala/holo-patio.js')] : [root.Holo.plano, root.Holo.fichero, root.Holo.patio]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-matematico.planteo-de-ecuaciones'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, fichero, patio] = va();
  return plano(M, q, fichero.de(q, patio)).escena();
});
