/*
 * Ordenamiento en 3D: la banca con los compañeros, el edificio, la fila por talla, los sobres y la mesa servida.
 * (docs/holograma.md, «Taller del fichero»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-fichero.js'), require('../../../app/sala/holo-patio.js')] : [root.Holo.plano, root.Holo.fichero, root.Holo.patio]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-matematico.ordenamiento-de-informacion'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, fichero, patio] = va();
  return plano(M, q, fichero.de(q, patio)).escena();
});
