/*
 * Cortes y pesadas en 3D: la soga y el aro, la guillotina con su cartulina y la balanza de la bodega con fruta, sacos y pesas.
 * (docs/holograma.md, «Taller del recreo»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-recreo.js')] : [root.Holo.plano, root.Holo.recreo]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-matematico.cortes-y-pesadas'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, recreo] = va();
  return plano(M, q, recreo.de(q)).escena();
});
