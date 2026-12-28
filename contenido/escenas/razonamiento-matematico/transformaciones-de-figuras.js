/*
 * Movimiento de figuras en 3D: la escuadra sobre la mesa, la lámina con su chinche, el espejo de pie, la foto, la moneda que rueda y la caja que se tumba.
 * (docs/holograma.md, «Taller del patio»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-patio.js')] : [root.Holo.plano, root.Holo.patio]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-matematico.transformaciones-de-figuras'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, patio] = va();
  return plano(M, q, patio.de(q)).escena();
});
