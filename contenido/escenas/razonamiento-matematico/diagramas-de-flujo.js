/*
 * Diagramas de flujo en 3D: la pizarra con fichas imantadas, la balanza, el frasco, la libreta, la máquina de tarjetas y la perilla.
 * (docs/holograma.md, «Taller del fichero»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-fichero.js'), require('../../../app/sala/holo-patio.js')] : [root.Holo.plano, root.Holo.fichero, root.Holo.patio]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-matematico.diagramas-de-flujo'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, fichero, patio] = va();
  return plano(M, q, fichero.de(q, patio)).escena();
});
