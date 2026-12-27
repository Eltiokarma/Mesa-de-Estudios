/*
 * Probabilidades en 3D (docs/holograma.md, «Taller de la tienda»): los dados, las bolsas, el tarjetero, la caja de cuadernos y la ruleta
 * salen de Holo.azar, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-azar.js')] : [root.Holo.tienda, root.Holo.azar]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.probabilidades'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [tienda, bloques] = va();
  return tienda(M, q, { bloques }).escena();
});
